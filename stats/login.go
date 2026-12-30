package main

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"
)

// Door lets the owner in. One password, and a cookie that only this running server can write: after a restart one has to log in again.
type Door struct {
	password [32]byte
	key      []byte
}

const (
	cookieName = "tiny-havoc-stats"
	openFor    = 30 * 24 * time.Hour
)

func NewDoor(password string) *Door {
	key := make([]byte, 32)
	_, _ = rand.Read(key) // never fails
	return &Door{sha256.Sum256([]byte(password)), key}
}

func (d *Door) sign(until string) string {
	mac := hmac.New(sha256.New, d.key)
	mac.Write([]byte(until))
	return hex.EncodeToString(mac.Sum(nil))
}

func (d *Door) Ticket(now time.Time) string {
	until := strconv.FormatInt(now.Add(openFor).Unix(), 10)
	return until + "." + d.sign(until)
}

func (d *Door) Valid(ticket string, now time.Time) bool {
	until, sign, _ := strings.Cut(ticket, ".")
	at, err := strconv.ParseInt(until, 10, 64)
	return err == nil && hmac.Equal([]byte(sign), []byte(d.sign(until))) && now.Unix() < at
}

func (d *Door) Knows(password string) bool {
	given := sha256.Sum256([]byte(password))
	return hmac.Equal(given[:], d.password[:])
}

func (s *Site) inside(r *http.Request) bool {
	cookie, err := r.Cookie(cookieName)
	return err == nil && s.Door.Valid(cookie.Value, s.Now())
}

func (s *Site) cookie(r *http.Request, value string, age time.Duration) *http.Cookie {
	secure := r.TLS != nil || s.Proxy && r.Header.Get("X-Forwarded-Proto") == "https"
	return &http.Cookie{Name: cookieName, Value: value, Path: "/", MaxAge: int(age.Seconds()), HttpOnly: true, Secure: secure, SameSite: http.SameSiteStrictMode}
}

func (s *Site) login(w http.ResponseWriter, r *http.Request) {
	if !s.knocks.Allow(s.addressOf(r)) {
		http.Error(w, "too often", http.StatusTooManyRequests)
		return
	}
	var asked struct{ Password string }
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<10)).Decode(&asked); err != nil || !s.Door.Knows(asked.Password) {
		http.Error(w, "wrong password", http.StatusUnauthorized)
		return
	}
	http.SetCookie(w, s.cookie(r, s.Door.Ticket(s.Now()), openFor))
	fmt.Fprint(w, "{}")
}

func (s *Site) logout(w http.ResponseWriter, r *http.Request) {
	http.SetCookie(w, s.cookie(r, "", -time.Second))
	fmt.Fprint(w, "{}")
}
