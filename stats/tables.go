package main

import (
	"cmp"
	"fmt"
	"slices"
)

// RaceRow is one line of a table about races: a track, a mode, a car, or the first race of a player, the second and so on.
type RaceRow struct {
	Name     string   `json:"name"`
	Mode     string   `json:"mode,omitempty"`
	Began    int      `json:"began"`
	Finished int      `json:"finished"`
	Left     int      `json:"left"` // out of the race by the menu, a new start or a closed page
	Lost     int      `json:"lost"` // nobody knows, a phone has closed the page
	Place    *float64 `json:"place"`
	Hits     *float64 `json:"hits"`
	Seconds  *float64 `json:"seconds"`
	Medals   *float64 `json:"medals"` // of a finished race
	Next     *float64 `json:"next"`   // what the player pressed after the finish
	Again    *float64 `json:"again"`
	Menu     *float64 `json:"menu"`
	Metre    *float64 `json:"metre"` // where the middle one of those who left was
	Ways     [10]int  `json:"ways"`  // and all of them, by tenths of the race
	sums     struct{ place, placed, hits, seconds, medals, next, again, menu float64 }
	metres   []float64
}

func (row *RaceRow) add(race *Race) {
	row.Began++
	switch sum := &row.sums; race.End {
	case finished:
		row.Finished++
		if race.Place > 0 {
			sum.place, sum.placed = sum.place+float64(race.Place), sum.placed+1
		}
		sum.hits, sum.seconds, sum.medals = sum.hits+float64(race.Hits), sum.seconds+float64(race.S), sum.medals+float64(race.Medals)
		switch race.Tap {
		case "next":
			sum.next++
		case "again":
			sum.again++
		case "menu":
			sum.menu++
		}
	case left:
		row.Left++
		row.Ways[min(9, race.Way/10)]++
		row.metres = append(row.metres, float64(race.Metre))
	default:
		row.Lost++
		if race.Metre > 0 {
			row.metres = append(row.metres, float64(race.Metre))
		}
	}
}

func (row *RaceRow) finish() {
	all, sum := float64(row.Finished), row.sums
	row.Place, row.Hits, row.Seconds, row.Medals = share(sum.place, sum.placed), share(sum.hits, all), share(sum.seconds, all), share(sum.medals, all)
	row.Next, row.Again, row.Menu, row.Metre = share(sum.next, all), share(sum.again, all), share(sum.menu, all), middle(row.metres)
}

type table map[string]*RaceRow

func (t table) add(name, mode string, race *Race) {
	key := name + "|" + mode
	if t[key] == nil {
		t[key] = &RaceRow{Name: name, Mode: mode}
	}
	t[key].add(race)
}

const mostRows = 200

func (t table) rows(order func(a, b RaceRow) int) []RaceRow {
	all := make([]RaceRow, 0, len(t))
	for _, row := range t {
		row.finish()
		all = append(all, *row)
	}
	slices.SortFunc(all, order)
	return all[:min(len(all), mostRows)]
}

const firstRaces = 12 // of a player are worth a look one by one

func (s *Sums) addRaces(plays []*Play) {
	numbers, tracks, modes, cars, pairs := table{}, table{}, table{}, table{}, table{}
	for _, p := range plays {
		best := map[int32]*Race{} // whoever starts a race again has begun it only once
		for i := range p.Races {
			race := &p.Races[i]
			tracks.add(race.Track, "", race)
			modes.add(race.Mode, "", race)
			cars.add(race.Car, "", race)
			pairs.add(race.Track, race.Mode, race)
			if best[race.N] == nil || best[race.N].End != finished {
				best[race.N] = race
			}
		}
		for n, race := range best {
			if n >= 1 && n <= firstRaces {
				numbers.add(fmt.Sprintf("%02d", n), "", race)
			}
		}
	}
	often := func(a, b RaceRow) int { return cmp.Or(b.Began-a.Began, cmp.Compare(a.Name+a.Mode, b.Name+b.Mode)) }
	s.Numbers = numbers.rows(func(a, b RaceRow) int { return cmp.Compare(a.Name, b.Name) })
	s.Tracks, s.Modes, s.Cars, s.Pairs = tracks.rows(often), modes.rows(often), cars.rows(often), pairs.rows(often)
}

// Thing is one line about anything that is only counted.
type Thing struct {
	Name  string `json:"name"`
	Kind  string `json:"kind,omitempty"`
	Count int    `json:"count"`
	Plays int    `json:"plays"` // in so many plays
	Sum   int    `json:"sum"`   // stars that were paid, or videos watched to the end
	last  int
}
type counter map[[2]string]*Thing

func (c counter) add(play int, name, kind string, sum int) {
	key := [2]string{name, kind}
	one := c[key]
	if one == nil {
		one = &Thing{Name: name, Kind: kind, last: -1}
		c[key] = one
	}
	one.Count++
	one.Sum += sum
	if one.last != play {
		one.last = play
		one.Plays++
	}
}

func (c counter) rows() []Thing {
	all := make([]Thing, 0, len(c))
	for _, one := range c {
		all = append(all, *one)
	}
	slices.SortFunc(all, func(a, b Thing) int { return cmp.Or(b.Count-a.Count, cmp.Compare(a.Name+a.Kind, b.Name+b.Kind)) })
	return all[:min(len(all), mostRows)]
}

// Fluent tells how well the picture moves on one kind of device.
type Fluent struct {
	Name  string   `json:"name"`
	Races int      `json:"races"`
	FPS   *float64 `json:"fps"`  // the middle race
	Slow  *float64 `json:"slow"` // percent of slow frames
	Bad   *float64 `json:"bad"`  // races below 30 frames in a second
	Auto  *float64 `json:"auto"` // races with the simple picture allowed
}

func (s *Sums) addThings(plays []*Play) {
	places, buys, videos, worlds, friends, mistakes := counter{}, counter{}, counter{}, counter{}, counter{}, counter{}
	pictures := map[string][]Picture{}
	for i, p := range plays {
		for _, place := range p.Places {
			places.add(i, place, "", 0)
		}
		for _, b := range p.Buys {
			buys.add(i, b.ID, b.What, b.Price)
		}
		for _, v := range p.Videos {
			prize := "sticker"
			if v.Prize == "coins" {
				prize = "coins"
			}
			if v.Step == "asked" {
				videos.add(i, prize, "", 0)
			} else if one := videos[[2]string{prize, ""}]; one != nil && v.Step == "watched" {
				one.Sum++
			}
		}
		for _, world := range p.Worlds {
			worlds.add(i, world, "world", 0)
		}
		if p.Gifts > 0 {
			worlds.add(i, "gift", "gift", p.Gifts)
		}
		for _, step := range p.Friends {
			friends.add(i, step, "", 0)
		}
		for _, m := range p.Mistakes {
			mistakes.add(i, m.Text, m.At, 0)
		}
		pictures[p.Device] = append(pictures[p.Device], p.Pictures...)
	}
	s.Places, s.Buys, s.Videos, s.Worlds, s.Friends, s.Mistakes = places.rows(), buys.rows(), videos.rows(), worlds.rows(), friends.rows(), mistakes.rows()
	s.Pictures = []Fluent{}
	for device, all := range pictures {
		if len(all) > 0 {
			s.Pictures = append(s.Pictures, fluent(device, all))
		}
	}
	slices.SortFunc(s.Pictures, func(a, b Fluent) int { return b.Races - a.Races })
}

func fluent(device string, all []Picture) Fluent {
	var fps, slow []float64
	var bad, auto float64
	for _, one := range all {
		fps, slow = append(fps, float64(one.FPS)), append(slow, float64(one.Slow))
		if one.FPS < 30 {
			bad++
		}
		if one.Quality == "auto" {
			auto++
		}
	}
	n := float64(len(all))
	return Fluent{device, len(all), middle(fps), middle(slow), share(bad, n), share(auto, n)}
}
