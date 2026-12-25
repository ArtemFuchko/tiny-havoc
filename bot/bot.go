package main

import (
	"context"
	"errors"
	"log"
	"time"
)

const (
	gameURL  = "https://artemfuchko.github.io/tiny-havoc/"
	coverURL = gameURL + "icons/cover.jpg"
	pollFor  = 50 // seconds that Telegram holds a request open while nothing happens
)

type user struct {
	Language string `json:"language_code"`
}
type chat struct {
	ID   int64  `json:"id"`
	Type string `json:"type"`
}
type message struct {
	Chat chat  `json:"chat"`
	From *user `json:"from"`
}
type update struct {
	ID      int64    `json:"update_id"`
	Message *message `json:"message"`
}

// text in one language. The game itself is in English, so that is the fallback.
type text struct{ greeting, button, about, short string }

var texts = map[string]text{
	"en": {
		greeting: "Eight toy cars, eight weapons, one winner. Tap PLAY and turn your phone sideways!",
		button:   "🏁 PLAY",
	},
	"uk": {
		greeting: "Вісім іграшкових машинок, вісім видів зброї, один переможець. Тисни «Грати» і поверни телефон набік!",
		button:   "🏁 Грати",
		about:    "Вісім машинок, у кожної своя зброя, і три гігантські карти: гараж, засніжена вулиця та письмовий стіл школяра. Ухиляйся, стріляй, заряджай суперудар і приїжджай першим. Тисни PLAY і поверни телефон набік!",
		short:    "Крихітні машинки, велика зброя. Тисни PLAY і прорвися на перше місце.",
	},
	"it": {
		greeting: "Otto macchinine, otto armi, un solo vincitore. Premi GIOCA e gira il telefono in orizzontale!",
		button:   "🏁 GIOCA",
		about:    "Otto macchinine, ognuna con la sua arma, e tre piste giganti: un'officina, una strada innevata e una scrivania di scuola. Schiva, spara, carica il super attacco e arriva primo. Premi PLAY e gira il telefono in orizzontale!",
		short:    "Macchinine minuscole, armi enormi. Premi PLAY e conquista il primo posto.",
	},
}

func textFor(from *user) text {
	if from != nil && len(from.Language) >= 2 {
		if t, ok := texts[from.Language[:2]]; ok {
			return t
		}
	}
	return texts["en"]
}

type params = map[string]any

// invite answers with the cover and a button that opens the game inside Telegram.
func invite(ctx context.Context, tg *Telegram, m *message) error {
	t := textFor(m.From)
	button := params{"text": t.button, "web_app": params{"url": gameURL}}
	return tg.Call(ctx, "sendPhoto", params{
		"chat_id":      m.Chat.ID,
		"photo":        coverURL,
		"caption":      t.greeting,
		"reply_markup": params{"inline_keyboard": [][]params{{button}}},
	}, nil)
}

// introduce sets the description of the bot in every language except English, which was set in BotFather.
func introduce(ctx context.Context, tg *Telegram) {
	for code, t := range texts {
		if t.about == "" {
			continue
		}
		if err := tg.Call(ctx, "setMyDescription", params{"description": t.about, "language_code": code}, nil); err != nil {
			log.Print(err)
		}
		if err := tg.Call(ctx, "setMyShortDescription", params{"short_description": t.short, "language_code": code}, nil); err != nil {
			log.Print(err)
		}
	}
}

func pause(ctx context.Context, d time.Duration) {
	select {
	case <-ctx.Done():
	case <-time.After(d):
	}
}

// Run waits for messages until ctx is cancelled. Whatever a player writes, the answer is the game.
func Run(ctx context.Context, tg *Telegram, rest time.Duration) {
	var next int64
	for ctx.Err() == nil {
		var updates []update
		err := tg.Call(ctx, "getUpdates", params{"offset": next, "timeout": pollFor, "allowed_updates": []string{"message"}}, &updates)
		if err != nil {
			if ctx.Err() != nil {
				return
			}
			log.Print(err)
			wait := rest
			var slow RetryError
			if errors.As(err, &slow) {
				wait = slow.After
			}
			pause(ctx, wait)
			continue
		}
		for _, u := range updates {
			next = u.ID + 1
			if u.Message == nil || u.Message.Chat.Type != "private" { // the button works only in private chats
				continue
			}
			if err := invite(ctx, tg, u.Message); err != nil {
				log.Print(err)
			}
		}
	}
}
