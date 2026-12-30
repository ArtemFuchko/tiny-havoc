package main

// Play is everything that is known about one play: from the moment a page begins to load until it is closed, or left for half an hour.
type Play struct {
	Date         int // days since 1970, of its beginning
	Day          int // since the first play of this player, -1 is not known
	First        bool
	Site         string
	Lang, Device string
	Test         bool
	Load, Ready  bool
	Back         bool // to an open page, nothing was loaded
	Reload       bool
	LoadMs       float64
	MB, Size     float64
	Seconds      int
	Races        []Race
	Worlds       []string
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

type Race struct {
	N                  int
	Track, Mode, Car   string
	Since              int
	End                int
	Place, Hits, S     int
	Metre, Way, Medals int
	Tap                string
}
type Buy struct {
	What, ID string
	Price    int
}
type Video struct{ Step, Prize string }
type Picture struct {
	FPS, Slow float64
	Quality   string
}
type Mistake struct{ Text, At string }

const most = 500 // races and purchases of one play, nobody needs more

func (p *Play) add(batch Batch, word func(string) string) {
	p.Lang, p.Device = word(batch.Lang), word(batch.Device) // the language can change while somebody plays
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
				race.Metre = max(race.Metre, n.int("metre"))
			}
		case "race":
			p.Races = append(p.Races, Race{N: n.int("n"), Track: str("track"), Mode: str("mode"), Car: str("car"), Since: n.int("since")})
		case "finish":
			if race := p.last(); race != nil && race.End == open {
				race.End, race.Place, race.Hits, race.S, race.Way = finished, n.int("place"), n.int("hits"), n.int("s"), 100
			}
		case "leave":
			if race := p.last(); race != nil && race.End == open {
				race.End, race.Metre, race.Way, race.S = left, n.int("metre"), n.int("way"), n.int("s")
			}
		case "medal":
			if race := p.last(); race != nil {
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
		case "picture":
			p.Pictures = append(p.Pictures, Picture{n.num("fps"), n.num("slow"), str("quality")})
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
