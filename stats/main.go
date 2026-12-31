// The statistics of TINY HAVOC: takes what the game tells, keeps it in one file per day and shows the numbers behind a password.
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"runtime/debug"
	"strconv"
	"strings"
	"syscall"
	"time"
)

func env(name, usual string) string {
	if value := strings.TrimSpace(os.Getenv(name)); value != "" {
		return value
	}
	return usual
}

func number(name string, usual int) int {
	n, err := strconv.Atoi(env(name, strconv.Itoa(usual)))
	if err != nil || n < 1 {
		log.Fatalf("%s has to be a number above 0", name)
	}
	return n
}

func main() {
	if len(os.Args) > 1 && os.Args[1] == "fake" {
		if err := fake(os.Args[2:]); err != nil {
			log.Fatal(err)
		}
		return
	}
	password := os.Getenv("STATS_PASSWORD")
	if len(password) < 10 {
		log.Fatal("STATS_PASSWORD is empty or shorter than 10 characters, see stats/README.md")
	}
	debug.SetGCPercent(40) // slower, but a small server has more time than memory
	store, err := OpenStore(env("STATS_DATA", "data"), number("STATS_DAYS", 90), int64(number("STATS_DAY_MB", 500))<<20, time.Now)
	if err != nil {
		log.Fatal(err)
	}
	if os.Getenv("STATS_ALL_MB") != "" { // without it nothing is ever thrown away
		store.All = int64(number("STATS_ALL_MB", 0)) << 20
	}
	site := Site{
		Store: store, Door: NewDoor(password), Origins: strings.Fields(strings.ReplaceAll(os.Getenv("STATS_ORIGINS"), ",", " ")),
		Proxy: os.Getenv("STATS_PROXY") == "1", Panel: env("STATS_PANEL", "web/dist"), Now: time.Now,
	}
	server := &http.Server{
		Addr: env("STATS_ADDR", "127.0.0.1:8090"), Handler: site.Routes(),
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 30 * time.Second, IdleTimeout: time.Minute,
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		<-ctx.Done()
		last, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = server.Shutdown(last)
	}()
	log.Printf("the statistics listen on %s", server.Addr)
	if err := server.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
	store.Close()
	log.Print("bye")
}
