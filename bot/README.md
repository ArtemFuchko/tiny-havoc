# Telegram bot

Answers every private message with the cover and a button that opens the game inside Telegram. It asks Telegram for new messages by itself (long polling), so it needs no domain, no open port and no webhook. One bot, one running copy.

The avatar, the PLAY button beside the message field and the English description are set in BotFather. The Ukrainian and Italian descriptions are set by the bot at every start.

## Start it on a server with Docker

```bash
docker build -t tiny-havoc-bot "https://github.com/ArtemFuchko/tiny-havoc.git#main:bot"
read -rsp "Token: " BOT_TOKEN && export BOT_TOKEN
docker run -d --name tiny-havoc-bot --restart unless-stopped --memory 64m -e BOT_TOKEN tiny-havoc-bot
docker logs tiny-havoc-bot
```

The token comes from BotFather. It never goes into the repository, a chat or a command line. For a new version build again, `docker rm -f tiny-havoc-bot` and run again.

## Change it

`go vet ./... && go test ./...` in this folder. Texts are in `bot.go`.
