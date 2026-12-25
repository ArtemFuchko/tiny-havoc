package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"time"
)

// Telegram is a small client of the Bot API. The token is a part of every address, so no error may show an address.
type Telegram struct {
	base string // https://api.telegram.org/bot<token>
	http *http.Client
}

func NewTelegram(api, token string) *Telegram {
	return &Telegram{base: api + "/bot" + token, http: &http.Client{Timeout: 70 * time.Second}}
}

// RetryError says that Telegram wants a pause before the next call.
type RetryError struct{ After time.Duration }

func (e RetryError) Error() string { return fmt.Sprintf("too many requests, wait %s", e.After) }

type reply struct {
	OK          bool            `json:"ok"`
	Result      json.RawMessage `json:"result"`
	Description string          `json:"description"`
	Parameters  struct {
		RetryAfter int `json:"retry_after"`
	} `json:"parameters"`
}

// Call sends one request and reads its result into out, which may be nil.
func (t *Telegram) Call(ctx context.Context, method string, params, out any) error {
	body, err := json.Marshal(params)
	if err != nil {
		return fmt.Errorf("%s: %w", method, err)
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, t.base+"/"+method, bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("%s: bad address", method)
	}
	req.Header.Set("Content-Type", "application/json")
	res, err := t.http.Do(req)
	if err != nil {
		var hidden *url.Error // its text holds the address with the token
		if errors.As(err, &hidden) {
			err = hidden.Err
		}
		return fmt.Errorf("%s: %w", method, err)
	}
	defer res.Body.Close()
	var answer reply
	if err := json.NewDecoder(res.Body).Decode(&answer); err != nil {
		return fmt.Errorf("%s: status %d, unreadable answer", method, res.StatusCode)
	}
	if answer.Parameters.RetryAfter > 0 {
		return RetryError{After: time.Duration(answer.Parameters.RetryAfter) * time.Second}
	}
	if !answer.OK {
		return fmt.Errorf("%s: %s", method, answer.Description)
	}
	if out == nil {
		return nil
	}
	return json.Unmarshal(answer.Result, out)
}
