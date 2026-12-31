package main

import (
	"bufio"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"
)

// Store writes every batch into the file of its day and keeps the plays of the last days in the memory, ready to be counted.
// It never deletes a file, older ones just are not read any more, unless All says how much place there is for all of them.
type Store struct {
	mu    sync.RWMutex
	dir   string
	days  int   // so many days are kept in the memory
	most  int64 // bytes of one day, a flood stops here
	All   int64 // bytes of all days together, the oldest ones go when a new one needs their place; 0 keeps everything
	now   func() time.Time
	file  *os.File
	name  string
	size  int64
	plays map[string]*Play
	words map[string]string
	swept int
}

func dayOf(t int64) int      { return int(t / dayLength) }
func nameOf(day int) string  { return time.Unix(int64(day)*dayLength, 0).UTC().Format(time.DateOnly) }
func (s *Store) today() int  { return dayOf(s.now().Unix()) }
func (s *Store) oldest() int { return s.today() - s.days + 1 }
func (s *Store) word(w string) string { // the same few words come again and again
	if known, ok := s.words[w]; ok {
		return known
	}
	if len(s.words) < 20000 {
		s.words[w] = w
	}
	return w
}

func OpenStore(dir string, days int, most int64, now func() time.Time) (*Store, error) {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, err
	}
	s := &Store{dir: dir, days: days, most: most, now: now, plays: map[string]*Play{}, words: map[string]string{}}
	files, err := filepath.Glob(filepath.Join(dir, "*.jsonl"))
	if err != nil {
		return nil, err
	}
	sort.Strings(files)
	for _, file := range files {
		if strings.TrimSuffix(filepath.Base(file), ".jsonl") < nameOf(s.oldest()) {
			continue
		}
		if err := s.read(file); err != nil {
			return nil, err
		}
	}
	return s, nil
}

func (s *Store) read(name string) error {
	file, err := os.Open(name)
	if err != nil {
		return err
	}
	defer file.Close()
	lines := bufio.NewScanner(file)
	lines.Buffer(nil, 1<<20)
	for lines.Scan() {
		var batch Batch
		if json.Unmarshal(lines.Bytes(), &batch) == nil { // half a line stays behind when the power fails
			s.count(batch)
		}
	}
	return lines.Err()
}

// Add writes a clean batch down and counts it.
func (s *Store) Add(batch Batch) error {
	line, err := json.Marshal(batch)
	if err != nil {
		return err
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.open(nameOf(dayOf(batch.At))); err != nil {
		return err
	}
	if s.size += int64(len(line)) + 1; s.size > s.most {
		return fmt.Errorf("%s is full, see STATS_DAY_MB", s.name)
	}
	if _, err := s.file.Write(append(line, '\n')); err != nil {
		return err
	}
	s.count(batch)
	return nil
}

func (s *Store) open(name string) error {
	if s.name == name {
		return nil
	}
	if s.file != nil {
		s.file.Close()
	}
	s.name, s.size = "", 0
	file, err := os.OpenFile(filepath.Join(s.dir, name+".jsonl"), os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	info, err := file.Stat()
	if err != nil {
		return errors.Join(err, file.Close())
	}
	s.file, s.name, s.size = file, name, info.Size()
	return s.makeRoom()
}

// makeRoom throws the oldest days away until a whole new one fits, on the disk and in the memory.
func (s *Store) makeRoom() error {
	if s.All == 0 {
		return nil
	}
	files, err := filepath.Glob(filepath.Join(s.dir, "*.jsonl"))
	if err != nil {
		return err
	}
	sort.Sort(sort.Reverse(sort.StringSlice(files)))
	left, full := s.All-s.most, false // the day that begins may grow to its limit
	for _, file := range files {
		name := strings.TrimSuffix(filepath.Base(file), ".jsonl")
		if name == s.name {
			continue
		}
		info, err := os.Stat(file)
		if err != nil {
			return err
		}
		left -= info.Size()
		if full = full || left < 0; !full {
			continue
		}
		if err := os.Remove(file); err != nil {
			return err
		}
		for id, play := range s.plays {
			if nameOf(play.Date) == name {
				delete(s.plays, id)
			}
		}
	}
	return nil
}

func (s *Store) count(batch Batch) {
	if today := s.today(); today != s.swept {
		for id, play := range s.plays {
			if play.Date < s.oldest() {
				delete(s.plays, id)
			}
		}
		s.swept = today
	}
	play := s.plays[batch.Play]
	if play == nil {
		play = &Play{Date: dayOf(batch.At), At: batch.At, Site: s.word(batch.Site), Test: batch.Test, Day: batch.Day, First: batch.First}
		s.plays[batch.Play] = play
	}
	play.add(batch, s.word)
}

// Plays calls `each` for all plays, in no order.
func (s *Store) Plays(each func(*Play)) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	for _, play := range s.plays {
		each(play)
	}
}

func (s *Store) Close() {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.file != nil {
		s.file.Close()
	}
	s.file, s.name = nil, ""
}
