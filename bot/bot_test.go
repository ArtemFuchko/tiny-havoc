package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"
)

const token = "123:secret"

// fakeTelegram gives out the prepared answers to getUpdates one after another and remembers every other call.
type fakeTelegram struct {
	mu      sync.Mutex
	polls   []string
	offsets []float64
	calls   map[string][]map[string]any
	done    func()
}

func (f *fakeTelegram) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()
	var body map[string]any
	_ = json.NewDecoder(r.Body).Decode(&body)
	method := strings.TrimPrefix(r.URL.Path, "/bot"+token+"/")
	if method != "getUpdates" {
		f.calls[method] = append(f.calls[method], body)
		_, _ = w.Write([]byte(`{"ok":true,"result":true}`))
		return
	}
	f.offsets = append(f.offsets, body["offset"].(float64))
	if len(f.polls) == 0 {
		f.done()
		_, _ = w.Write([]byte(`{"ok":true,"result":[]}`))
		return
	}
	_, _ = w.Write([]byte(f.polls[0]))
	f.polls = f.polls[1:]
}

func run(t *testing.T, polls ...string) *fakeTelegram {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	fake := &fakeTelegram{polls: polls, calls: map[string][]map[string]any{}, done: cancel}
	server := httptest.NewServer(fake)
	defer server.Close()
	Run(ctx, NewTelegram(server.URL, token), time.Millisecond)
	return fake
}

func TestStartGetsTheGame(t *testing.T) {
	fake := run(t, `{"ok":true,"result":[{"update_id":7,"message":{"chat":{"id":42,"type":"private"},"from":{"language_code":"uk"},"text":"/start"}}]}`)
	sent := fake.calls["sendPhoto"]
	if len(sent) != 1 {
		t.Fatalf("want one answer, got %d", len(sent))
	}
	if sent[0]["chat_id"].(float64) != 42 || sent[0]["caption"] != texts["uk"].greeting || sent[0]["photo"] != coverURL {
		t.Errorf("wrong answer: %v", sent[0])
	}
	raw, _ := json.Marshal(sent[0]["reply_markup"])
	if !strings.Contains(string(raw), `"web_app":{"url":"`+gameURL+`"}`) {
		t.Errorf("no button with the game: %s", raw)
	}
	if last := fake.offsets[len(fake.offsets)-1]; last != 8 {
		t.Errorf("the message would be answered again, offset is %v", last)
	}
}

func TestGroupsAreLeftAlone(t *testing.T) {
	fake := run(t, `{"ok":true,"result":[{"update_id":1,"message":{"chat":{"id":-5,"type":"supergroup"}}},{"update_id":2}]}`)
	if len(fake.calls["sendPhoto"]) != 0 {
		t.Error("answered in a group")
	}
}

func TestGoesOnAfterAnError(t *testing.T) {
	fake := run(t, `{"ok":false,"description":"Bad Gateway"}`, `<html>`,
		`{"ok":true,"result":[{"update_id":3,"message":{"chat":{"id":1,"type":"private"}}}]}`)
	sent := fake.calls["sendPhoto"]
	if len(sent) != 1 || sent[0]["caption"] != texts["en"].greeting {
		t.Errorf("want one English answer after the errors, got %v", sent)
	}
}

func TestTokenStaysOutOfErrors(t *testing.T) {
	err := NewTelegram("http://127.0.0.1:1", token).Call(context.Background(), "getMe", params{}, nil)
	if err == nil || strings.Contains(err.Error(), "secret") {
		t.Errorf("want an error without the token, got: %v", err)
	}
}

func TestPauseIsTakenFromTelegram(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte(`{"ok":false,"description":"Too Many Requests","parameters":{"retry_after":9}}`))
	}))
	defer server.Close()
	err := NewTelegram(server.URL, token).Call(context.Background(), "sendPhoto", params{}, nil)
	if err != (RetryError{After: 9 * time.Second}) {
		t.Errorf("got %v", err)
	}
}

func TestTextsFitTelegram(t *testing.T) {
	for code, text := range texts {
		if n := len([]rune(text.about)); n > 512 {
			t.Errorf("%s: description is %d characters long", code, n)
		}
		if n := len([]rune(text.short)); n > 120 {
			t.Errorf("%s: short description is %d characters long", code, n)
		}
	}
}
