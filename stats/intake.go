package main

import (
	"encoding/json"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const mostBytes = 32 << 10 // of one request

// siteOf tells where a page may send from, "" when it may not. The game runs on GitHub Pages, inside CrazyGames and on the computer of the builder.
func siteOf(origin string, more []string) string {
	u, err := url.Parse(origin)
	if err != nil || u.Host == "" {
		return ""
	}
	host := u.Hostname()
	switch {
	case host == "localhost" || host == "127.0.0.1":
		return "local"
	case u.Scheme != "https":
		return ""
	case host == "artemfuchko.github.io":
		return "github"
	case host == "crazygames.com" || strings.HasSuffix(host, ".crazygames.com"):
		return "crazygames"
	}
	for _, one := range more {
		if one == origin {
			return host
		}
	}
	return ""
}

// take is the only door for the game. The address of the player is used for the limit, in the memory, and never written down.
func (s *Site) take(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	where := siteOf(origin, s.Origins)
	if where == "" {
		s.refuse(origin)
		http.Error(w, "not from here", http.StatusForbidden)
		return
	}
	w.Header().Set("Access-Control-Allow-Origin", origin)
	w.Header().Set("Access-Control-Allow-Credentials", "true") // a beacon always asks for it, no cookie is ever set here
	w.Header().Set("Vary", "Origin")
	if r.Method == http.MethodOptions {
		w.Header().Set("Access-Control-Allow-Methods", "POST")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if !s.often.Allow(s.addressOf(r)) {
		http.Error(w, "too often", http.StatusTooManyRequests)
		return
	}
	var batch Batch
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, mostBytes)).Decode(&batch); err != nil {
		http.Error(w, "not understood", http.StatusBadRequest)
		return
	}
	if batch.Site = where; batch.Telegram && where == "github" {
		batch.Site = "telegram"
	}
	batch.Telegram = false
	if !batch.Clean(s.Now()) {
		http.Error(w, "nothing in it", http.StatusBadRequest)
		return
	}
	if err := s.Store.Add(batch); err != nil {
		log.Print(err)
		http.Error(w, "not kept", http.StatusInsufficientStorage)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// refuse writes an unknown page into the log once, so that a new home of the game does not stay unseen.
func (s *Site) refuse(origin string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if len(origin) > 100 || len(s.refused) >= 50 || s.refused[origin] {
		return
	}
	s.refused[origin] = true
	log.Printf("numbers from %q are not taken, see STATS_ORIGINS in stats/README.md (%s)", origin, s.Now().Format(time.DateOnly))
}
