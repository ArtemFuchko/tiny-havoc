package main

import (
	"encoding/json"
	"errors"
	"math"
	"regexp"
	"strings"
	"time"
	"unicode"
)

// What the game may tell. Everything that is not in this list is thrown away before it reaches a file.
// The game has the same list in src/platform/statsEvents.ts, a test compares them.

type field struct {
	kind byte    // 'n' number, 'b' yes or no, 'w' a word, 't' the text of a mistake
	max  float64 // of a number
}

var (
	yes  = field{kind: 'b'}
	word = field{kind: 'w'}
	text = field{kind: 't'}
)

func upTo(max float64) field { return field{'n', max} }

func drive(more map[string]field) map[string]field {
	all := map[string]field{"n": upTo(100000), "track": word, "mode": word, "car": word}
	for name, f := range more {
		all[name] = f
	}
	return all
}

var events = map[string]map[string]field{
	"load":    {"ms": upTo(600000), "reload": yes, "back": yes},
	"ready":   {"ms": upTo(600000), "mb": upTo(500), "size": upTo(500)},
	"pulse":   {"s": upTo(40), "metre": upTo(100000)},
	"race":    drive(map[string]field{"since": upTo(86400)}),
	"finish":  drive(map[string]field{"place": upTo(8), "hits": upTo(500), "s": upTo(3600)}),
	"leave":   drive(map[string]field{"metre": upTo(100000), "way": upTo(100), "s": upTo(3600)}),
	"tap":     {"button": word},
	"medal":   drive(map[string]field{"goal": word}),
	"world":   {"id": word},
	"gift":    {"n": upTo(20)},
	"buy":     {"what": word, "id": word, "price": upTo(1000000)},
	"open":    {"place": word},
	"video":   {"step": word, "prize": word},
	"duel":    {"step": word},
	"photo":   {"step": word},
	"picture": {"fps": upTo(500), "slow": upTo(100), "quality": word, "pixels": upTo(10)},
	"error":   {"text": text, "at": text},
}

// Note is one event. In a file it looks like ["race",{"n":1}].
type Note struct {
	What  string
	About map[string]any
}

func (n Note) MarshalJSON() ([]byte, error) { return json.Marshal([]any{n.What, n.About}) }

func (n *Note) UnmarshalJSON(data []byte) error {
	var pair []json.RawMessage
	if err := json.Unmarshal(data, &pair); err != nil || len(pair) != 2 {
		return errors.New("a note is a pair")
	}
	if err := json.Unmarshal(pair[0], &n.What); err != nil {
		return err
	}
	return json.Unmarshal(pair[1], &n.About)
}

func (n Note) num(name string) float64 { f, _ := n.About[name].(float64); return f }
func (n Note) int(name string) int     { return int(n.num(name)) }
func (n Note) str(name string) string  { s, _ := n.About[name].(string); return s }
func (n Note) yes(name string) bool    { b, _ := n.About[name].(bool); return b }

// Batch is what the game sends at once, and one line of a file. There is no address and no kind of browser in it, and no name but the nickname in the game.
type Batch struct {
	At       int64  `json:"at"`             // seconds, by the clock of the server
	Site     string `json:"site"`           // where the game was opened
	Test     bool   `json:"test,omitempty"` // made up by `fake`, never by a request
	Play     string `json:"play"`           // a number by chance that lives as long as the page
	Met      string `json:"met"`            // the day of the first play
	Day      int    `json:"day"`            // which day since then, -1 is not known
	First    bool   `json:"first"`          // the first play of that day
	Lang     string `json:"lang"`
	Device   string `json:"device"`
	Telegram bool   `json:"telegram,omitempty"`
	Nick     string `json:"nick,omitempty"` // made by the game, two words and a number: TurboFox 47
	Own      string `json:"own,omitempty"`  // the nickname that the player has chosen instead
	Notes    []Note `json:"notes"`
}

const (
	mostNotes = 100
	dayLength = 86400
)

var (
	aPlay   = regexp.MustCompile(`^[a-z0-9]{6,20}$`)
	aWord   = regexp.MustCompile(`^[\p{L}\p{N} .'_-]{1,40}$`)
	aNick   = regexp.MustCompile(`^\p{Lu}\p{Ll}{1,8}\p{Lu}\p{Ll}{1,11} [1-9][0-9]$`)
	anOwn   = regexp.MustCompile(`^[\p{L}\p{M}\p{N} ._-]{1,20}$`) // as many letters as the game lets him type
	aLang   = regexp.MustCompile(`^[a-z]{2}$`)
	address = regexp.MustCompile(`(https?|blob|file)://\S+|\S+@\S+`)
	devices = map[string]bool{"phone": true, "tablet": true, "computer": true}
)

// Clean keeps only what is allowed and tells whether anything is left.
func (b *Batch) Clean(at time.Time) bool {
	b.At, b.Test = at.Unix(), false
	if !aPlay.MatchString(b.Play) {
		return false
	}
	if !aLang.MatchString(b.Lang) {
		b.Lang = "?"
	}
	if !devices[b.Device] {
		b.Device = "?"
	}
	if !aNick.MatchString(b.Nick) {
		b.Nick = ""
	}
	if b.Own = strings.TrimSpace(b.Own); b.Nick == "" || !anOwn.MatchString(b.Own) {
		b.Own = ""
	}
	b.checkDays()
	if len(b.Notes) > mostNotes {
		b.Notes = b.Notes[:mostNotes]
	}
	kept := b.Notes[:0]
	for _, note := range b.Notes {
		if fields, known := events[note.What]; known {
			kept = append(kept, Note{note.What, tidy(note.About, fields)})
		}
	}
	b.Notes = kept
	return len(kept) > 0
}

// checkDays forgets days that cannot be true. A play may go on over midnight, that is one day more.
func (b *Batch) checkDays() {
	met, err := time.Parse(time.DateOnly, b.Met)
	late := int(b.At/dayLength - met.Unix()/dayLength - int64(b.Day))
	if err != nil || b.Day < 0 || late < 0 || late > 1 {
		b.Met, b.Day, b.First = "", -1, false
	}
}

func tidy(about map[string]any, fields map[string]field) map[string]any {
	clean := make(map[string]any, len(fields))
	for name, f := range fields {
		switch value := about[name].(type) {
		case float64:
			if f.kind == 'n' && value >= 0 {
				clean[name] = math.Min(value, f.max)
			}
		case bool:
			if f.kind == 'b' {
				clean[name] = value
			}
		case string:
			if f.kind == 'w' && aWord.MatchString(value) {
				clean[name] = value
			} else if f.kind == 't' {
				clean[name] = plain(value)
			}
		}
	}
	return clean
}

// plain takes addresses and unreadable signs out of the text of a mistake.
func plain(value string) string {
	value = strings.Map(func(r rune) rune {
		if unicode.IsPrint(r) {
			return r
		}
		return ' '
	}, address.ReplaceAllString(value, "(address)"))
	if signs := []rune(value); len(signs) > 200 {
		return string(signs[:200])
	}
	return value
}
