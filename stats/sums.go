package main

import "slices"

type DayRow struct {
	Name string `json:"name"`
	Main
}
type Return struct {
	Day   int      `json:"day"`
	Known int      `json:"known"`
	Share *float64 `json:"share"`
}
type Step struct {
	Name  string `json:"name"`
	Count int    `json:"count"`
}

// Sums is everything the panel shows.
type Sums struct {
	From     string    `json:"from"`
	To       string    `json:"to"`
	Today    string    `json:"today"`
	Oldest   string    `json:"oldest"`
	Test     int       `json:"test"` // plays that `fake` has made up
	Main     Main      `json:"main"`
	Before   Main      `json:"before"` // as many days before
	Days     []DayRow  `json:"days"`
	Returns  []Return  `json:"returns"`
	Minutes  []Step    `json:"minutes"`
	Langs    []DayRow  `json:"langs"`
	Devices  []DayRow  `json:"devices"`
	Sites    []DayRow  `json:"sites"`
	Numbers  []RaceRow `json:"numbers"` // by the number of the race in the life of a player
	Tracks   []RaceRow `json:"tracks"`
	Modes    []RaceRow `json:"modes"`
	Cars     []RaceRow `json:"cars"`
	Pairs    []RaceRow `json:"pairs"` // track and mode
	Places   []Thing   `json:"places"`
	Buys     []Thing   `json:"buys"`
	Videos   []Thing   `json:"videos"`
	Worlds   []Thing   `json:"worlds"`
	Friends  []Thing   `json:"friends"`
	Pictures []Fluent  `json:"pictures"`
	Mistakes []Thing   `json:"mistakes"`
	People   []Person  `json:"people"`
}

var steps = []struct {
	name    string
	seconds int
}{{"1", 60}, {"3", 180}, {"5", 300}, {"10", 600}, {"20", 1200}}

// minutes is the funnel from the opened page to the tenth minute.
func minutes(plays []*Play) []Step {
	funnel := []Step{{Name: "load"}, {Name: "ready"}}
	for _, s := range steps {
		funnel = append(funnel, Step{Name: s.name})
	}
	for _, p := range plays {
		if !p.Visit() {
			continue
		}
		funnel[0].Count++
		if !p.Ready {
			continue
		}
		funnel[1].Count++
		for i, s := range steps {
			if p.Seconds >= s.seconds {
				funnel[i+2].Count++
			}
		}
	}
	return funnel
}

func (s *Store) Sums(a Asked) Sums {
	today, length := s.today(), a.To-a.From+1
	var all, now []*Play // everything that can be needed, and only what was asked for
	langs, devices, sites := map[string][]*Play{}, map[string][]*Play{}, map[string][]*Play{}
	sums := Sums{From: nameOf(a.From), To: nameOf(a.To), Today: nameOf(today), Oldest: nameOf(s.oldest()), Days: []DayRow{}}
	s.mu.RLock()
	defer s.mu.RUnlock()
	for _, p := range s.plays {
		if !a.fits(p) || p.Date < a.From-length {
			continue
		}
		all = append(all, p)
		langs[p.Lang], devices[p.Device], sites[p.Site] = append(langs[p.Lang], p), append(devices[p.Device], p), append(sites[p.Site], p)
		if p.Date >= a.From && p.Date <= a.To && whose(a.Who, p) {
			now = append(now, p)
			if p.Test {
				sums.Test++
			}
		}
	}
	sums.Main, sums.Before = mainOf(all, a.Who, a.From, a.To, today), mainOf(all, a.Who, a.From-length, a.From-1, today)
	for day := a.From; day <= a.To; day++ {
		sums.Days = append(sums.Days, DayRow{nameOf(day), mainOf(all, a.Who, day, day, today)})
	}
	for _, after := range []int{1, 2, 3, 4, 5, 6, 7, 14, 30} {
		known, part := returned(all, a.From, a.To, today, after)
		sums.Returns = append(sums.Returns, Return{after, known, part})
	}
	sums.Minutes = minutes(now)
	sums.Langs, sums.Devices, sums.Sites = rows(langs, a, today), rows(devices, a, today), rows(sites, a, today)
	sums.addRaces(now)
	sums.addThings(now)
	sums.People = people(now)
	return sums
}

func rows(groups map[string][]*Play, a Asked, today int) []DayRow {
	all := []DayRow{}
	for name, plays := range groups {
		if m := mainOf(plays, a.Who, a.From, a.To, today); m.Visits+m.Plays > 0 {
			all = append(all, DayRow{name, m})
		}
	}
	slices.SortFunc(all, func(a, b DayRow) int { return b.Visits - a.Visits })
	return all
}
