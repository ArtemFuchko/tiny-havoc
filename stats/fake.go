package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"math"
	"math/rand/v2"
	"os"
	"slices"
	"time"
)

// Makes up plays, to look at the panel before the first real player comes. Every line says that it is a test, and the panel says it too.
// It only writes into an empty folder, so that nothing invented gets between real numbers.

func fake(args []string) error {
	flags := flag.NewFlagSet("fake", flag.ExitOnError)
	dir := flags.String("into", "data-test", "an empty folder")
	days := flags.Int("days", 45, "how many days, today is the last one")
	many := flags.Int("many", 120, "new players on a day")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if inside, _ := os.ReadDir(*dir); len(inside) > 0 {
		return fmt.Errorf("%s is not empty, test numbers never go to real ones", *dir)
	}
	batches := invent(time.Now(), *days, *many)
	store, err := OpenStore(*dir, 1, 1<<40, time.Now)
	if err != nil {
		return err
	}
	defer store.Close()
	for _, batch := range batches {
		if err := store.Add(batch); err != nil {
			return err
		}
	}
	fmt.Printf("%d made up batches are in %s\n", len(batches), *dir)
	return nil
}

var (
	tracks  = []string{"First Snow", "Frozen River", "Gift Run", "Double Loop", "Blizzard Cup", "Tyre Alley", "Scrap Loop", "Rusty Wall", "Oil Pit", "Wrench Cup", "Mushroom Hop", "Monkey Toll"}
	modes   = []string{"race", "hunt", "ghost", "knockout"}
	cars    = []string{"Speedster", "Tank", "Nightrider", "Drifter", "Pirate", "Cute", "Rebel", "Military"}
	langs   = []string{"en", "en", "en", "de", "es", "es", "pt", "pt", "fr", "tr", "pl", "uk", "it", "ja", "id"}
	kinds   = []string{"computer", "computer", "computer", "phone", "phone", "tablet"}
	homes   = []string{"crazygames", "crazygames", "crazygames", "crazygames", "github", "telegram"}
	screens = []string{"home", "cars", "style", "town", "hall"}
	wares   = []Buy{{"sticker", "flames", 300}, {"sticker", "stars", 150}, {"garage", "walls", 100}, {"garage", "gate", 150}, {"thing", "bench", 80}, {"thing", "swing", 220}, {"shop", "shop_cocoa", 300}, {"brush", "path", 120}}
)

func pick[T any](r *rand.Rand, all []T) T { return all[r.IntN(len(all))] }

// somebody is one made up player. A real one is never known like this.
type somebody struct {
	met                string
	lang, device, home string
	races              int
}

func invent(now time.Time, days, many int) []Batch {
	r := rand.New(rand.NewPCG(7, 2026))
	first := now.UTC().Truncate(24*time.Hour).AddDate(0, 0, 1-days)
	var all []Batch
	for d := range days {
		for range int(float64(many) * (0.6 + 0.5*r.Float64() + 0.5*float64(d)/float64(days))) {
			who := &somebody{first.AddDate(0, 0, d).Format(time.DateOnly), pick(r, langs), pick(r, kinds), pick(r, homes), 0}
			for n := 0; d+n < days; n++ {
				if n == 0 || r.Float64() < 0.085/math.Pow(float64(n), 0.55) {
					for turn := 0; turn == 0 || r.Float64() < 0.18; turn++ {
						at := first.AddDate(0, 0, d+n).Add(time.Duration(6*3600+r.IntN(15*3600)) * time.Second)
						one := &visit{r: r, who: who, day: n, first: turn == 0, at: at, id: fmt.Sprintf("test%x", r.Uint64()&0xffffffffff)}
						all = append(all, one.play()...)
					}
				}
			}
		}
	}
	slices.SortStableFunc(all, func(a, b Batch) int { return int(a.At - b.At) })
	return slices.DeleteFunc(all, func(b Batch) bool { return b.At > now.Unix() })
}

type visit struct {
	r     *rand.Rand
	who   *somebody
	day   int
	first bool
	at    time.Time
	id    string
	notes []any
	since float64  // seconds that are not told yet
	done  float64  // all seconds of play
	seen  []string // places of the menu
	sent  []Batch
}

type about map[string]any

func (v *visit) note(what string, a about) { v.notes = append(v.notes, []any{what, a}) }

// send goes the same way as a real request: it is put into words, read and cleaned.
func (v *visit) send() {
	line, _ := json.Marshal(about{"play": v.id, "met": v.who.met, "day": v.day, "first": v.first, "lang": v.who.lang, "device": v.who.device, "notes": v.notes})
	var batch Batch
	if json.Unmarshal(line, &batch) == nil && batch.Clean(v.at) {
		batch.Site, batch.Test = v.who.home, true
		v.sent = append(v.sent, batch)
	}
	v.notes = nil
}

func (v *visit) wait(seconds float64) {
	for v.since+seconds >= 30 {
		step := 30 - v.since
		v.at, v.done, seconds = v.at.Add(time.Duration(step*1e9)), v.done+step, seconds-step
		v.note("pulse", about{"s": 30})
		v.send()
		v.since = 0
	}
	v.at, v.done, v.since = v.at.Add(time.Duration(seconds*1e9)), v.done+seconds, v.since+seconds
}

func (v *visit) play() []Batch {
	r, phone := v.r, v.who.device != "computer"
	v.note("load", about{"ms": 300 + r.IntN(2500), "reload": r.Float64() < 0.04, "back": false})
	v.send()
	size := 19 + 4*r.Float64()
	slow := 5000 * math.Exp(r.NormFloat64()*0.6)
	if phone {
		slow *= 1.6
	}
	if r.Float64() < 0.05+slow/60000 {
		return v.sent // closed while it was loading
	}
	v.at = v.at.Add(time.Duration(slow) * time.Millisecond)
	v.note("ready", about{"ms": slow, "mb": size, "size": size})
	v.note("open", about{"place": "cars"})
	v.seen = []string{"cars"}
	v.send()
	patience := 330 * math.Exp(r.NormFloat64()*1.1) // seconds this player will stay
	if v.day > 0 {
		patience *= 1.8
	}
	v.wait(3 + 12*r.Float64())
	for v.done < patience {
		v.race(patience)
	}
	v.note("pulse", about{"s": math.Round(v.since)})
	v.send()
	return v.sent
}

func (v *visit) race(patience float64) {
	r, n := v.r, v.who.races+1
	far := min(len(tracks)-1, n/3)
	drive := func(more about) about {
		all := about{"n": n, "track": tracks[far], "mode": modes[(n-1)%4], "car": cars[(n/2+len(v.who.lang)*3+int(v.who.met[9]))%8]}
		for key, value := range more {
			all[key] = value
		}
		return all
	}
	v.note("race", drive(about{"since": math.Round(v.done)}))
	whole := 70 + 30*r.Float64()
	if v.done+whole > patience || r.Float64() < 0.07 {
		part := r.Float64() * r.Float64()
		v.wait(whole * part)
		if r.Float64() < 0.7 {
			v.note("leave", drive(about{"metre": math.Round(9000 * part), "way": math.Round(100 * part), "s": math.Round(whole * part)}))
		}
		v.wait(6)
		return
	}
	v.wait(whole)
	v.who.races++
	place := 1 + int(math.Abs(r.NormFloat64())*2.2)%8
	if n%4 == 3 {
		place = 0 // the ghost drives alone
	}
	v.note("finish", drive(about{"place": place, "hits": r.IntN(7), "s": math.Round(whole)}))
	for range r.IntN(3) {
		v.note("medal", drive(about{"goal": "cup"}))
	}
	fps := 58.0 - 6*r.Float64()
	if v.who.device != "computer" {
		fps = 24 + 34*r.Float64()
	}
	v.note("picture", about{"fps": math.Round(fps), "slow": math.Round(60 - fps), "quality": pick(r, []string{"high", "high", "auto"}), "pixels": 2})
	if n == 1 {
		v.note("gift", about{"n": 1})
	}
	if r.Float64() < 0.03 {
		v.note("duel", about{"step": pick(r, []string{"sent", "sent", "opened", "won", "lost"})})
		v.note("photo", about{"step": pick(r, []string{"taken", "taken", "sent"})})
	}
	if n == 9 {
		v.note("world", about{"id": "yard"})
	}
	if r.Float64() < 0.02 {
		v.note("error", about{"text": "TypeError: test mistake number " + string(rune('A'+r.IntN(4))), "at": "index.js:1:200"})
	}
	v.wait(5 + 10*r.Float64())
	v.note("tap", about{"button": pick(r, []string{"next", "next", "next", "again", "menu"})})
	if r.Float64() < 0.35 {
		if place := pick(r, screens); !slices.Contains(v.seen, place) {
			v.seen = append(v.seen, place)
			v.note("open", about{"place": place})
		}
		if r.Float64() < 0.4 {
			ware := pick(r, wares)
			v.note("buy", about{"what": ware.What, "id": ware.ID, "price": ware.Price})
		}
		if r.Float64() < 0.2 {
			prize := pick(r, []string{"coins", "flames"})
			v.note("video", about{"step": "asked", "prize": prize})
			v.wait(20)
			if r.Float64() < 0.8 {
				v.note("video", about{"step": "watched", "prize": prize})
			}
		}
		v.wait(25 * r.Float64())
	}
}
