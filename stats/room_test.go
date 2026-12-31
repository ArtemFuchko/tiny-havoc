package main

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

// The oldest days go when all days together need more than their place, and only then.
func TestOldDaysMakeRoom(t *testing.T) {
	s := newTester(t)
	clock := at(1)
	s.store.now = func() time.Time { return clock }
	old := func(day int, size int64) {
		name := filepath.Join(s.store.dir, at(day).Format(time.DateOnly)+".jsonl")
		if err := os.Truncate(name, size); err != nil {
			t.Fatal(err)
		}
	}
	for day := 1; day <= 4; day++ {
		clock = at(day)
		s.plays(day, day, true, 60)
		old(day, 1<<20)
	}
	days := func() (names []string, plays int) {
		files, _ := filepath.Glob(filepath.Join(s.store.dir, "*.jsonl"))
		for _, file := range files {
			names = append(names, filepath.Base(file)[8:10])
		}
		s.store.Plays(func(*Play) { plays++ })
		return names, plays
	}
	clock = at(5)
	s.plays(5, 5, true, 60)
	if names, plays := days(); len(names) != 5 || plays != 5 {
		t.Errorf("without a limit nothing goes: %v, %d plays", names, plays)
	}
	s.store.All = 3 << 20 // two old days and the new one
	clock = at(6)
	old(5, 1<<20)
	s.plays(6, 6, true, 60)
	if names, plays := days(); len(names) != 3 || names[0] != "04" || names[2] != "06" || plays != 3 {
		t.Errorf("only the last three days fit: %v, %d plays", names, plays)
	}
}
