package main

import (
	"encoding/json"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

// Site is the server: one door for the game, one for the owner, and the panel.
type Site struct {
	Store   *Store
	Door    *Door
	Origins []string // more places the game may be opened at
	Proxy   bool     // a proxy of our own stands in front and tells the address of the visitor
	Panel   string   // folder of the built panel
	Now     func() time.Time

	often, knocks *Limiter
	mu            sync.Mutex
	refused       map[string]bool
}

func (s *Site) Routes() http.Handler {
	s.often = NewLimiter(5, 200, s.Now) // a whole school may sit behind one address
	s.knocks = NewLimiter(1.0/30, 6, s.Now)
	s.refused = map[string]bool{}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /in", s.take)
	mux.HandleFunc("OPTIONS /in", s.take)
	mux.HandleFunc("POST /api/login", s.login)
	mux.HandleFunc("POST /api/logout", s.logout)
	mux.HandleFunc("GET /api/sums", s.sums)
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) { _, _ = w.Write([]byte("ok\n")) })
	mux.HandleFunc("GET /", s.panel)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		head := w.Header()
		head.Set("X-Content-Type-Options", "nosniff")
		head.Set("Referrer-Policy", "no-referrer")
		head.Set("X-Robots-Tag", "noindex")
		head.Set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'")
		if strings.HasPrefix(r.URL.Path, "/api/") {
			head.Set("Content-Type", "application/json")
			head.Set("Cache-Control", "no-store")
		}
		mux.ServeHTTP(w, r)
	})
}

// addressOf is only good for the limits. Behind a proxy the last address in the list is the one it has seen itself, the others may be made up.
func (s *Site) addressOf(r *http.Request) string {
	if s.Proxy {
		list := strings.Split(r.Header.Get("X-Forwarded-For"), ",")
		if last := strings.TrimSpace(list[len(list)-1]); last != "" {
			return last
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func (s *Site) sums(w http.ResponseWriter, r *http.Request) {
	if !s.inside(r) {
		http.Error(w, "log in", http.StatusUnauthorized)
		return
	}
	ask := r.URL.Query()
	today := dayOf(s.Now().Unix())
	a := Asked{From: dayFrom(ask.Get("from"), today-27), To: dayFrom(ask.Get("to"), today), Lang: ask.Get("lang"), Device: ask.Get("device"), Site: ask.Get("site"), Who: ask.Get("who")}
	a.To = min(a.To, today)
	a.From = max(min(a.From, a.To), a.To-399)
	if err := json.NewEncoder(w).Encode(s.Store.Sums(a)); err != nil {
		log.Print(err)
	}
}

func dayFrom(name string, usual int) int {
	day, err := time.Parse(time.DateOnly, name)
	if err != nil {
		return usual
	}
	return dayOf(day.Unix())
}

// panel serves the built files. Every other address is the panel itself.
func (s *Site) panel(w http.ResponseWriter, r *http.Request) {
	name := filepath.Join(s.Panel, filepath.FromSlash(filepath.Clean("/"+r.URL.Path)))
	if info, err := os.Stat(name); err != nil || info.IsDir() {
		name = filepath.Join(s.Panel, "index.html")
	}
	if strings.HasPrefix(r.URL.Path, "/assets/") {
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	} else {
		w.Header().Set("Cache-Control", "no-cache")
	}
	file, err := os.Open(name)
	if err != nil {
		http.Error(w, "the panel is not built, see stats/README.md", http.StatusNotFound)
		return
	}
	defer file.Close()
	http.ServeContent(w, r, name, time.Time{}, file)
}
