package main

import (
	"sync"
	"time"
)

// Limiter lets everybody knock `burst` times at once and `perSecond` times after that. It forgets whoever has been quiet.
type Limiter struct {
	mu        sync.Mutex
	perSecond float64
	burst     float64
	now       func() time.Time
	known     map[string]*bucket
	swept     time.Time
}

type bucket struct {
	left float64
	at   time.Time
}

const mostKnown = 50000 // addresses at the same time, everybody else has to wait

func NewLimiter(perSecond, burst float64, now func() time.Time) *Limiter {
	return &Limiter{perSecond: perSecond, burst: burst, now: now, known: map[string]*bucket{}, swept: now()}
}

func (l *Limiter) Allow(who string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := l.now()
	if now.Sub(l.swept) > time.Minute {
		full := time.Duration(l.burst / l.perSecond * float64(time.Second))
		for key, b := range l.known {
			if now.Sub(b.at) > full {
				delete(l.known, key)
			}
		}
		l.swept = now
	}
	b := l.known[who]
	if b == nil {
		if len(l.known) >= mostKnown {
			return false
		}
		b = &bucket{l.burst, now}
		l.known[who] = b
	}
	b.left = min(l.burst, b.left+now.Sub(b.at).Seconds()*l.perSecond)
	b.at = now
	if b.left < 1 {
		return false
	}
	b.left--
	return true
}
