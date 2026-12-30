package main

import (
	"math"
	"slices"
)

// Asked is what the panel wants to see: some days and, if it likes, only a part of the plays.
type Asked struct {
	From, To           int // days since 1970, both count
	Lang, Device, Site string
	Who                string // new or back
}

// fits tells whether a play belongs to the answer. What was tried out on localhost stays aside until somebody asks for it.
func (a Asked) fits(p *Play) bool {
	if a.Site == "" && p.Site == "local" || a.Site != "" && a.Site != p.Site {
		return false
	}
	return (a.Lang == "" || a.Lang == p.Lang) && (a.Device == "" || a.Device == p.Device)
}

// whose leaves only new players, or only those who have come back.
func whose(who string, p *Play) bool {
	return who == "" || who == "new" && p.Day == 0 || who == "back" && p.Day > 0
}

// Main is the row of numbers that CrazyGames looks at, for any group of plays. A share is nil as long as there is nothing to divide by.
type Main struct {
	Visits     int      `json:"visits"`  // loading has begun
	Plays      int      `json:"plays"`   // the menu was there
	Players    int      `json:"players"` // of every day, added up
	New        int      `json:"new"`
	Seconds    *float64 `json:"seconds"` // average time of a play
	Median     *float64 `json:"median"`
	Conversion *float64 `json:"conversion"` // visits with a minute of play
	Loaded     *float64 `json:"loaded"`     // visits that have seen the menu
	LoadMs     *float64 `json:"loadMs"`     // the middle one
	Size       *float64 `json:"size"`       // megabytes until the menu
	D1         *float64 `json:"d1"`
	D7         *float64 `json:"d7"`
	Known1     int      `json:"known1"` // new players whose next day is over
	Known7     int      `json:"known7"`
	Races      *float64 `json:"races"` // of one play
	FirstRace  *float64 `json:"firstRace"`
	Reloads    *float64 `json:"reloads"`
	Broken     *float64 `json:"broken"` // plays with a mistake
	Videos     *float64 `json:"videos"` // watched in one play
}

func share(a, b float64) *float64 {
	if b == 0 {
		return nil
	}
	x := a / b
	return &x
}

func middle(all []float64) *float64 {
	if len(all) == 0 {
		return nil
	}
	slices.Sort(all)
	x := (all[(len(all)-1)/2] + all[len(all)/2]) / 2
	return &x
}

// mainOf counts the plays that began between two days. `all` also has the later ones and those of other players: they tell who has come back.
func mainOf(all []*Play, who string, from, to, today int) Main {
	var m Main
	var seconds, races, videos, converted, loaded, reloads, broken float64
	var times, loads, sizes, firsts []float64
	for _, p := range all {
		if p.Date < from || p.Date > to || !whose(who, p) {
			continue
		}
		if p.Visit() {
			m.Visits++
			if p.Ready {
				loaded++
				loads, sizes = append(loads, p.LoadMs), append(sizes, p.Size)
			}
			if p.Seconds >= 60 {
				converted++
			}
			if p.Reload {
				reloads++
			}
		}
		if !p.Ready {
			continue
		}
		m.Plays++
		if p.Player() {
			m.Players++
		}
		if p.New() {
			m.New++
		}
		seconds, races = seconds+float64(p.Seconds), races+float64(len(p.Races))
		times = append(times, float64(p.Seconds))
		if len(p.Races) > 0 && p.New() {
			firsts = append(firsts, float64(p.Races[0].Since))
		}
		if len(p.Mistakes) > 0 {
			broken++
		}
		for _, v := range p.Videos {
			if v.Step == "watched" {
				videos++
			}
		}
	}
	plays, visits := float64(m.Plays), float64(m.Visits)
	m.Seconds, m.Median = share(seconds, plays), middle(times)
	m.Conversion, m.Loaded, m.Reloads = share(converted, visits), share(loaded, visits), share(reloads, visits)
	m.LoadMs, m.Size, m.FirstRace = middle(loads), middle(sizes), middle(firsts)
	m.Races, m.Videos, m.Broken = share(races, plays), share(videos, plays), share(broken, plays)
	m.Known1, m.D1 = returned(all, from, to, today, 1)
	m.Known7, m.D7 = returned(all, from, to, today, 7)
	return m
}

// returned is the retention of CrazyGames: of everybody whose first play was between these days, who has played again exactly `after` days later.
// Players whose day is not over yet are left out, otherwise the newest ones would always pull the number down.
func returned(all []*Play, from, to, today, after int) (int, *float64) {
	known, back := 0, 0.0
	for _, p := range all {
		met := p.Date - p.Day
		if !p.Player() || met < from || met > to || met+after >= today {
			continue
		}
		if p.Day == 0 {
			known++
		} else if p.Day == after {
			back++
		}
	}
	return known, share(math.Min(back, float64(known)), float64(known))
}
