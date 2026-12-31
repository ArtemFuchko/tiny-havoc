package main

import "slices"

// Person is one player: the game has made a funny name for him, by that he is known, and he may have chosen another one. What he did, race after race. Only the last ones are told.
type Person struct {
	Name    string   `json:"name"`
	Own     string   `json:"own"` // what he calls himself, if he has changed it
	Device  string   `json:"device"`
	Lang    string   `json:"lang"`
	Site    string   `json:"site"`
	Began   int64    `json:"began"` // seconds since 1970, of the first play that was asked for
	Last    int64    `json:"last"`  // ... and of the last one
	Plays   int      `json:"plays"`
	Seconds int      `json:"seconds"`
	LoadMs  *float64 `json:"loadMs"` // of the slowest time he waited for the menu
	FPS     *float64 `json:"fps"`    // of the slowest race
	Count   int      `json:"count"`  // of races
	Races   []Drive  `json:"races"`
	Places  []string `json:"places"` // of the menu that he has seen, in the order he found them
	Buys    int      `json:"buys"`
	Faults  int      `json:"faults"` // mistakes in the code
}
type Drive struct {
	Play   int    `json:"play"` // which play it was in
	Track  string `json:"track"`
	Mode   string `json:"mode"`
	Car    string `json:"car"`
	End    string `json:"end"` // finished, left, or lost: the page was closed
	Place  int    `json:"place"`
	Hits   int    `json:"hits"`
	Medals int    `json:"medals"`
	Way    int    `json:"way"` // percent of the race
	S      int    `json:"s"`
	Then   string `json:"then"` // the button after the race
}

const (
	mostPeople = 100
	mostDrives = 60 // of one player
)

func people(plays []*Play) []Person {
	groups := map[string][]*Play{}
	for _, p := range plays {
		if p.Nick != "" {
			groups[p.Nick] = append(groups[p.Nick], p)
		}
	}
	all := []Person{}
	for name, own := range groups {
		slices.SortFunc(own, func(a, b *Play) int { return int(a.At - b.At) })
		all = append(all, personOf(name, own))
	}
	slices.SortFunc(all, func(a, b Person) int { return int(b.Last - a.Last) })
	return all[:min(len(all), mostPeople)]
}

func personOf(name string, plays []*Play) Person {
	last := plays[len(plays)-1]
	one := Person{Name: name, Own: last.Own, Device: last.Device, Lang: last.Lang, Site: last.Site, Began: plays[0].At, Last: last.At, Races: []Drive{}, Places: []string{}}
	for _, p := range plays {
		if p.Ready {
			one.Plays++
		}
		if ms := p.LoadMs; p.Ready && !p.Back && (one.LoadMs == nil || ms > *one.LoadMs) {
			one.LoadMs = &ms
		}
		for _, picture := range p.Pictures {
			if fps := float64(picture.FPS); one.FPS == nil || fps < *one.FPS {
				one.FPS = &fps
			}
		}
		one.Seconds += p.Seconds
		one.Buys += len(p.Buys)
		one.Faults += len(p.Mistakes)
		for _, place := range p.Places {
			if !slices.Contains(one.Places, place) {
				one.Places = append(one.Places, place)
			}
		}
		for _, r := range p.Races {
			one.Races = append(one.Races, Drive{one.Plays, r.Track, r.Mode, r.Car, [...]string{"lost", "finished", "left"}[r.End], int(r.Place), int(r.Hits), int(r.Medals), int(r.Way), int(r.S), r.Tap})
		}
	}
	one.Count = len(one.Races)
	one.Races = one.Races[max(0, one.Count-mostDrives):]
	return one
}
