package main

import (
	"fmt"
	"math"
	"testing"
	"time"
)

var noon = time.Date(2026, 3, 20, 12, 0, 0, 0, time.UTC)

// at gives noon of a day in March 2026.
func at(day int) time.Time { return time.Date(2026, 3, day, 12, 0, 0, 0, time.UTC) }

type tester struct {
	*testing.T
	store *Store
	n     int
}

func newTester(t *testing.T) *tester {
	store, err := OpenStore(t.TempDir(), 60, 1<<20, func() time.Time { return noon })
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(store.Close)
	return &tester{T: t, store: store}
}

// plays adds one play of somebody who came first on `met`, with so many seconds; -1 closes the page while it is loading.
func (t *tester) plays(met, day int, first bool, seconds int, more ...Note) {
	t.Helper()
	t.n++
	batch := Batch{Play: fmt.Sprintf("play%04d", t.n), Met: at(met).Format(time.DateOnly), Day: day - met, First: first, Lang: "uk", Device: "phone"}
	batch.Notes = []Note{{"load", map[string]any{"ms": 100.0}}}
	if seconds >= 0 {
		batch.Notes = append(batch.Notes, Note{"ready", map[string]any{"ms": 4000.0, "size": 20.0}})
		for ; seconds > 0; seconds -= 30 {
			batch.Notes = append(batch.Notes, Note{"pulse", map[string]any{"s": float64(min(seconds, 30))}})
		}
	}
	batch.Notes = append(batch.Notes, more...)
	if !batch.Clean(at(day)) {
		t.Fatal("not clean")
	}
	batch.Site = "crazygames"
	if err := t.store.Add(batch); err != nil {
		t.Fatal(err)
	}
}

func (t *tester) sums(from, to int) Sums {
	return t.store.Sums(Asked{From: dayOf(at(from).Unix()), To: dayOf(at(to).Unix())})
}

func (t *tester) near(what string, have *float64, want float64) {
	t.Helper()
	if have == nil || math.Abs(*have-want) > 1e-9 {
		t.Errorf("%s: want %v, have %v", what, want, show(have))
	}
}
func show(x *float64) any {
	if x == nil {
		return "nothing"
	}
	return *x
}

func TestReturning(t *testing.T) {
	s := newTester(t)
	for range 10 {
		s.plays(10, 10, true, 90)
	}
	s.plays(10, 10, false, 90) // the same day again is no return
	s.plays(10, 11, true, 90)
	s.plays(10, 11, true, 90)
	s.plays(10, 11, false, 90) // twice on that day is still one player
	s.plays(10, 11, true, -1)  // closed too early
	s.plays(10, 12, true, 90)  // the day after is no first day
	s.plays(10, 17, true, 90)
	sums := s.sums(10, 10)
	s.near("D1", sums.Main.D1, 0.2)
	s.near("D7", sums.Main.D7, 0.1)
	if sums.Main.New != 10 || sums.Main.Players != 10 || sums.Main.Plays != 11 {
		t.Errorf("players %+v", sums.Main)
	}
	// The same when the days when they came back are not a part of the question, and for old players alone.
	old := s.store.Sums(Asked{From: dayOf(at(10).Unix()), To: dayOf(at(12).Unix()), Who: "back"})
	s.near("D1 of everybody", old.Main.D1, 0.2)
	if old.Main.Plays != 4 {
		t.Errorf("plays of old players: %d", old.Main.Plays)
	}
}

func TestReturningWaitsForTheDayToEnd(t *testing.T) {
	s := newTester(t)
	s.plays(18, 18, true, 90)
	s.plays(18, 19, true, 90)
	s.plays(19, 19, true, 90) // his next day is today
	sums := s.sums(18, 20)
	s.near("D1", sums.Main.D1, 1)
	if sums.Main.Known1 != 1 || sums.Main.D7 != nil {
		t.Errorf("known %d, D7 %v", sums.Main.Known1, show(sums.Main.D7))
	}
}

func TestConversionAndTime(t *testing.T) {
	s := newTester(t)
	s.plays(10, 10, true, -1)
	s.plays(10, 10, true, 59)
	s.plays(10, 10, true, 60)
	s.plays(10, 10, true, 601)
	main := s.sums(10, 10)
	s.near("conversion", main.Main.Conversion, 0.5)
	s.near("loaded", main.Main.Loaded, 0.75)
	s.near("average", main.Main.Seconds, 240)
	s.near("middle", main.Main.Median, 60)
	s.near("megabytes", main.Main.Size, 20)
	want := []int{4, 3, 2, 1, 1, 1, 0}
	for i, step := range main.Minutes {
		if step.Count != want[i] {
			t.Errorf("step %s: want %d, have %d", step.Name, want[i], step.Count)
		}
	}
}

func TestComingBackToAnOpenPageIsAPlayButNoVisit(t *testing.T) {
	s := newTester(t)
	s.plays(10, 10, true, 120)
	s.n = 100
	s.plays(10, 10, false, 120, Note{"load", map[string]any{"back": true}})
	main := s.sums(10, 10).Main
	if main.Visits != 1 || main.Plays != 2 {
		t.Errorf("%d visits, %d plays", main.Visits, main.Plays)
	}
	s.near("conversion", main.Conversion, 1)
}

func TestNothingIsNotZero(t *testing.T) {
	main := newTester(t).sums(1, 5).Main
	if main.Seconds != nil || main.Conversion != nil || main.D1 != nil {
		t.Error("there is nothing to divide by")
	}
}

func drove(what string, n int, more map[string]any) Note {
	about := map[string]any{"n": float64(n), "track": "First Snow", "mode": "race", "car": "Tank"}
	for key, value := range more {
		about[key] = value
	}
	return Note{what, about}
}

func TestRaces(t *testing.T) {
	s := newTester(t)
	s.plays(10, 10, true, 300,
		drove("race", 1, map[string]any{"since": 20.0}),
		drove("leave", 1, map[string]any{"metre": 500.0, "way": 12.0, "s": 9.0}),
		drove("race", 1, nil), // the first race again
		drove("finish", 1, map[string]any{"place": 3.0, "hits": 4.0, "s": 80.0}),
		drove("medal", 1, map[string]any{"goal": "target"}),
		Note{"tap", map[string]any{"button": "next"}},
		drove("race", 2, nil),
		Note{"pulse", map[string]any{"s": 30.0, "metre": 2000.0}}, // and the phone closes the page
	)
	sums := s.sums(10, 10)
	track := sums.Tracks[0]
	if track.Began != 3 || track.Finished != 1 || track.Left != 1 || track.Lost != 1 || track.Ways[1] != 1 {
		t.Errorf("%+v", track)
	}
	s.near("place", track.Place, 3)
	s.near("medals", track.Medals, 1)
	s.near("next", track.Next, 1)
	s.near("metre", track.Metre, 1250)
	s.near("time to the first race", sums.Main.FirstRace, 20)
	if first := sums.Numbers[0]; first.Began != 1 || first.Finished != 1 {
		t.Errorf("the first race counts once: %+v", first)
	}
}

func TestFilesAreReadAgain(t *testing.T) {
	s := newTester(t)
	s.plays(10, 10, true, 90)
	s.plays(10, 11, true, 90)
	again, err := OpenStore(s.store.dir, 60, 1<<20, func() time.Time { return noon })
	if err != nil {
		t.Fatal(err)
	}
	s.store = again
	s.near("D1", s.sums(10, 10).Main.D1, 1)
}

func TestMadeUpNumbersSaySo(t *testing.T) {
	s := newTester(t)
	for _, batch := range invent(noon, 10, 5) {
		if !batch.Test {
			t.Fatal("a made up batch without a sign")
		}
		if err := s.store.Add(batch); err != nil {
			t.Fatal(err)
		}
	}
	if sums := s.sums(12, 20); sums.Test == 0 || sums.Test != sums.Main.Visits {
		t.Errorf("%d of %d plays are marked", sums.Test, sums.Main.Visits)
	}
}
