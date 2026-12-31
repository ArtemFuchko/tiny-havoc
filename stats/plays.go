package main

// Play is everything that is known about one play: from the moment a page begins to load until it is closed, or left for half an hour.
type Play struct {
	Date         int // days since 1970, of its beginning
	Day          int // since the first play of this player, -1 is not known
	First        bool
	Site         string
	Lang, Device string
	Nick, Own    string
	At           int64 // seconds, of its beginning
	Test         bool
	Load, Ready  bool
	Back         bool // to an open page, nothing was loaded
	Reload       bool
	LoadMs       float64
	MB, Size     float64
	Seconds      int
	Races        []Race
	Worlds       []string
	Friends      []string // duels and photos: what and how far it went
	Gifts        int
	Places       []string
	Buys         []Buy
	Videos       []Video
	Pictures     []Picture
	Mistakes     []Mistake
}

// How a race ended. When a phone closes the page nobody says goodbye, such a race stays open.
const (
	open = iota
	finished
	left
)

type Race struct { // there are very many of them in the memory, so the numbers are small ones
	Track, Mode, Car, Tap string
	N, Since, Metre       int32
	S, Hits               int16
	End, Place, Way       int8
	Medals                int8
}
type Buy struct {
	What, ID string
	Price    int
}
type Video struct{ Step, Prize string }
type Picture struct {
	Quality   string
	FPS, Slow float32
}
type Mistake struct{ Text, At string }

const most = 500 // races and purchases of one play, nobody needs more

func (p *Play) add(batch Batch, word func(string) string) {
	p.Lang, p.Device = word(batch.Lang), word(batch.Device) // the language can change while somebody plays
	if batch.Nick != "" {
		p.Nick, p.Own = word(batch.Nick), word(batch.Own)
	}
	for _, n := range batch.Notes {
		if len(p.Races) >= most || len(p.Buys) >= most || len(p.Videos) >= most || len(p.Pictures) >= most || len(p.Mistakes) >= most {
			return
		}
		str := func(name string) string { return word(n.str(name)) }
		switch n.What {
		case "load":
			p.Load, p.Back, p.Reload = true, n.yes("back"), n.yes("reload")
		case "ready":
			p.Ready, p.LoadMs, p.MB, p.Size = true, n.num("ms"), n.num("mb"), n.num("size")
		case "pulse":
			p.Seconds += n.int("s")
			if race := p.last(); race != nil && race.End == open {
				race.Metre = max(race.Metre, int32(n.int("metre")))
			}
		case "race":
			p.Races = append(p.Races, Race{N: int32(n.int("n")), Track: str("track"), Mode: str("mode"), Car: str("car"), Since: int32(n.int("since"))})
		case "finish":
			if race := p.last(); race != nil && race.End == open {
				race.End, race.Place, race.Hits, race.S, race.Way = finished, int8(n.int("place")), int16(n.int("hits")), int16(n.int("s")), 100
			}
		case "leave":
			if race := p.last(); race != nil && race.End == open {
				race.End, race.Metre, race.Way, race.S = left, int32(n.int("metre")), int8(n.int("way")), int16(n.int("s"))
			}
		case "medal":
			if race := p.last(); race != nil && race.Medals < 3 {
				race.Medals++
			}
		case "tap":
			if race := p.last(); race != nil && race.End == finished {
				race.Tap = str("button")
			}
		case "world":
			p.Worlds = append(p.Worlds, str("id"))
		case "gift":
			p.Gifts += n.int("n")
		case "open":
			if len(p.Places) < 20 {
				p.Places = append(p.Places, str("place"))
			}
		case "buy":
			p.Buys = append(p.Buys, Buy{str("what"), str("id"), n.int("price")})
		case "video":
			p.Videos = append(p.Videos, Video{str("step"), str("prize")})
		case "duel", "photo":
			if len(p.Friends) < 200 {
				p.Friends = append(p.Friends, n.What+" "+str("step"))
			}
		case "picture":
			p.Pictures = append(p.Pictures, Picture{str("quality"), float32(n.num("fps")), float32(n.num("slow"))})
		case "error":
			p.Mistakes = append(p.Mistakes, Mistake{str("text"), str("at")})
		}
	}
}

func (p *Play) last() *Race {
	if len(p.Races) == 0 {
		return nil
	}
	return &p.Races[len(p.Races)-1]
}

// Visit: a page that was opened. Whoever comes back to an open page has not opened one.
func (p *Play) Visit() bool { return !p.Back && (p.Load || p.Ready) }

// Player: the first play of somebody on that day. A page that was closed too early does not count.
func (p *Play) Player() bool { return p.Ready && p.First }
func (p *Play) New() bool    { return p.Player() && p.Day == 0 }
