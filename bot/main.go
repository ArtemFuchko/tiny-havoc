// The Telegram bot of TINY HAVOC: answers /start with the cover and a button that opens the game.
package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"
)

func main() {
	token := strings.TrimSpace(os.Getenv("BOT_TOKEN"))
	if token == "" {
		log.Fatal("BOT_TOKEN is empty, see bot/README.md")
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	tg := NewTelegram("https://api.telegram.org", token)
	if err := tg.Call(ctx, "getMe", params{}, nil); err != nil {
		log.Fatal(err) // a wrong token should be seen at once
	}
	introduce(ctx, tg)
	log.Print("the bot is listening")
	Run(ctx, tg, 5*time.Second)
	log.Print("bye")
}
