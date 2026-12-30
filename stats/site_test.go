package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
	"time"
)

const good = `{"play":"abc123","met":"2026-03-20","day":0,"first":true,"lang":"uk","device":"phone","telegram":false,"notes":[["load",{"ms":5}],["ready",{"ms":900,"mb":3,"size":20,"name":"Sava"}],["spy",{"x":1}]]}`

func newSite(t *testing.T) (*Site, http.Handler) {
	s := newTester(t)
	site := &Site{Store: s.store, Door: NewDoor("a long password"), Panel: t.TempDir(), Now: func() time.Time { return noon }}
	return site, site.Routes()
}

func call(h http.Handler, method, path, origin, body string, more ...func(*http.Request)) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	if origin != "" {
		r.Header.Set("Origin", origin)
	}
	for _, change := range more {
		change(r)
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

func TestWhoMaySend(t *testing.T) {
	_, h := newSite(t)
	for origin, want := range map[string]int{
		"https://artemfuchko.github.io":                204,
		"https://tiny-havoc.game-files.crazygames.com": 204,
		"http://localhost:5173":                        204,
		"https://evil-crazygames.com":                  403,
		"http://www.crazygames.com":                    403,
		"https://artemfuchko.github.io.evil.com":       403,
		"null":                                         403,
		"":                                             403,
	} {
		w := call(h, "POST", "/in", origin, good)
		if w.Code != want {
			t.Errorf("%q: want %d, have %d", origin, want, w.Code)
		}
		if want == 204 && w.Header().Get("Access-Control-Allow-Origin") != origin {
			t.Errorf("%q may not read the answer", origin)
		}
	}
	if w := call(h, "OPTIONS", "/in", "http://localhost:5173", ""); w.Code != 204 {
		t.Errorf("a question before: %d", w.Code)
	}
}

func TestOnlyKnownThingsAreKept(t *testing.T) {
	site, h := newSite(t)
	call(h, "POST", "/in", "https://artemfuchko.github.io", good)
	kept, err := os.ReadFile(filepath.Join(site.Store.dir, "2026-03-20.jsonl"))
	if err != nil {
		t.Fatal(err)
	}
	for _, never := range []string{"Sava", "spy", "192.0.2", "test"} { // 192.0.2.1 is the address of the request
		if strings.Contains(string(kept), never) {
			t.Errorf("%q is in the file: %s", never, kept)
		}
	}
	if !strings.Contains(string(kept), `"size":20`) {
		t.Errorf("the numbers are missing: %s", kept)
	}
}

func TestBadBatches(t *testing.T) {
	_, h := newSite(t)
	for _, body := range []string{"", "{", `{"play":"x"}`, `{"play":"abc123","notes":[]}`, strings.Repeat(" ", mostBytes) + good} {
		if w := call(h, "POST", "/in", "http://localhost", body); w.Code != 400 {
			t.Errorf("%.20q: %d", body, w.Code)
		}
	}
}

func TestTooOften(t *testing.T) {
	_, h := newSite(t)
	last := 0
	for range 201 {
		last = call(h, "POST", "/in", "http://localhost", good).Code
	}
	if last != 429 {
		t.Errorf("the 201st at once: %d", last)
	}
}

func TestAFullDayStops(t *testing.T) {
	site, h := newSite(t)
	site.Store.most = 100
	if w := call(h, "POST", "/in", "http://localhost", good); w.Code != 507 {
		t.Errorf("%d", w.Code)
	}
}

func TestDaysThatCannotBeTrue(t *testing.T) {
	for _, one := range []struct {
		met  string
		day  int
		want int
	}{{"2026-03-20", 0, 0}, {"2026-03-19", 0, 0}, {"2026-03-10", 10, 10}, {"2026-03-10", 3, -1}, {"2026-03-25", 0, -1}, {"yesterday", 0, -1}, {"", -1, -1}} {
		b := Batch{Play: "abc123", Met: one.met, Day: one.day, First: true, Notes: []Note{{"load", nil}}}
		b.Clean(noon)
		if b.Day != one.want || b.First != (one.want >= 0) {
			t.Errorf("%s, day %d: have %d %v", one.met, one.day, b.Day, b.First)
		}
	}
}

func TestMistakesLoseAddresses(t *testing.T) {
	if have := plain("no https://a.b/c?name=Sava\nfor sava@home.ua"); have != "no (address) for (address)" {
		t.Error(have)
	}
}

func TestDoor(t *testing.T) {
	_, h := newSite(t)
	if w := call(h, "GET", "/api/sums", "", ""); w.Code != 401 || strings.Contains(w.Body.String(), "{") {
		t.Fatalf("open for everybody: %d", w.Code)
	}
	if w := call(h, "POST", "/api/login", "", `{"password":"guess"}`); w.Code != 401 || len(w.Result().Cookies()) > 0 {
		t.Fatalf("a wrong password: %d", w.Code)
	}
	w := call(h, "POST", "/api/login", "", `{"password":"a long password"}`)
	if w.Code != 200 || len(w.Result().Cookies()) != 1 {
		t.Fatalf("the right password: %d", w.Code)
	}
	cookie := w.Result().Cookies()[0]
	if !cookie.HttpOnly || cookie.SameSite != http.SameSiteStrictMode {
		t.Error("the cookie is not safe")
	}
	if w := call(h, "GET", "/api/sums?from=2026-03-01", "", "", func(r *http.Request) { r.AddCookie(cookie) }); w.Code != 200 {
		t.Errorf("inside: %d", w.Code)
	}
	cookie.Value = "9999999999." + strings.Repeat("0", 64)
	if w := call(h, "GET", "/api/sums", "", "", func(r *http.Request) { r.AddCookie(cookie) }); w.Code != 401 {
		t.Errorf("a made up ticket: %d", w.Code)
	}
	last := 0
	for range 6 {
		last = call(h, "POST", "/api/login", "", `{"password":"guess"}`).Code
	}
	if last != 429 {
		t.Errorf("guessing goes on: %d", last)
	}
}

func TestThePanelStaysInItsFolder(t *testing.T) {
	site, h := newSite(t)
	if err := os.WriteFile(filepath.Join(site.Panel, "index.html"), []byte("panel"), 0o600); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{"/", "/races", "/%2e%2e/%2e%2e/etc/passwd"} {
		if w := call(h, "GET", path, "", ""); strings.Contains(w.Body.String(), "root:") || w.Code == 200 && w.Body.String() != "panel" {
			t.Errorf("%s: %d %s", path, w.Code, w.Body)
		}
	}
}

// The game and the server have to agree about every event and every field.
func TestTheGameKnowsTheSameEvents(t *testing.T) {
	file, err := os.Open("../src/platform/statsEvents.ts")
	if err != nil {
		t.Skip("the game is not here")
	}
	defer file.Close()
	source, err := io.ReadAll(file)
	if err != nil {
		t.Fatal(err)
	}
	_, list, _ := strings.Cut(string(source), "interface Events {")
	seen := 0
	for _, line := range regexp.MustCompile(`(?m)^  (\w+): (Drive & )?\{ ?(.*?) ?\};`).FindAllStringSubmatch(list, -1) {
		seen++
		fields := regexp.MustCompile(`(\w+)\??:`).FindAllStringSubmatch(line[3], -1)
		if line[2] != "" {
			for _, name := range []string{"n", "track", "mode", "car"} {
				fields = append(fields, []string{"", name})
			}
		}
		known, ok := events[line[1]]
		if !ok || len(known) != len(fields) {
			t.Errorf("%s: the game tells %d fields, the server knows %d", line[1], len(fields), len(known))
		}
		for _, f := range fields {
			if _, ok := known[f[1]]; !ok {
				t.Errorf("%s.%s is unknown to the server", line[1], f[1])
			}
		}
	}
	if seen != len(events) {
		t.Errorf("the game tells %d events, the server knows %d", seen, len(events))
	}
}
