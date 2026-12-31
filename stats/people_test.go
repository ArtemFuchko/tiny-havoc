package main

import (
	"strconv"
	"strings"
	"testing"
)

// Players are told apart by the name that the game has made; the one that somebody has typed is shown beside it, if it is a name at all.
func TestPeople(t *testing.T) {
	site, h := newSite(t)
	send := func(play, nick, notes string) {
		body := strings.Replace(strings.Replace(good, `"play":"abc123"`, `"play":"`+play+`","nick":"`+nick+`"`, 1), `["spy",{"x":1}]`, notes, 1)
		if w := call(h, "POST", "/in", "https://artemfuchko.github.io", body); w.Code != 204 {
			t.Fatalf("%s: %d", nick, w.Code)
		}
	}
	race := `["race",{"n":1,"track":"First Snow","mode":"race","car":"Tank","since":9}]`
	send("play001", "ТурбоЄнот 47", race+`,["finish",{"n":1,"track":"First Snow","mode":"race","car":"Tank","place":3,"hits":2,"s":75}],["tap",{"button":"next"}]`)
	send("play002", "ТурбоЄнот 47", race+`,["leave",{"n":1,"track":"First Snow","mode":"race","car":"Tank","metre":900,"way":20,"s":14}]`)
	send("play003", "TurboFox 12", race)
	for i, typed := range []string{"Сава", "Sava Fuchko 7", "<b>TurboFox 12</b>", "sava@mail.com", "TurboFox 1234"} {
		send("play10"+string(rune('0'+i)), typed, race)
	}
	all := site.Store.Sums(Asked{From: dayOf(noon.Unix()), To: dayOf(noon.Unix())}).People
	if len(all) != 2 {
		t.Fatalf("two names, have %+v", all)
	}
	one := all[0]
	if one.Name != "ТурбоЄнот 47" {
		one = all[1]
	}
	if one.Plays != 2 || one.Count != 2 || one.Races[0].Place+one.Races[1].Place != 3 || *one.LoadMs != 900 {
		t.Errorf("%+v", one)
	}
	number := 32
	for typed, want := range map[string]string{"Вовчик_7": "Вовчик_7", " Іра ": "Іра", "<b>x</b>": "", "me@mail.com": "", "https://x.y/z": "", strings.Repeat("a", 21): ""} {
		number++
		nick := "NeonDuck " + strconv.Itoa(number)
		send("play"+strconv.Itoa(200+number), nick, race+"],\"own\":\""+typed+"\",\"x\":[0")
		for _, p := range site.Store.Sums(Asked{From: dayOf(noon.Unix()), To: dayOf(noon.Unix())}).People {
			if p.Name == nick && p.Own != want {
				t.Errorf("%q became %q", typed, p.Own)
			}
		}
	}
	ends := one.Races[0].End + " " + one.Races[1].End
	if ends != "finished left" && ends != "left finished" {
		t.Errorf("ends: %s", ends)
	}
}
