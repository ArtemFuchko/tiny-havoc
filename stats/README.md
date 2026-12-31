# Статистика TINY HAVOC

Гра розповідає, як у неї грають, твій сервер це рахує, а панель показує. Які числа і що вони означають: [METRICS.md](METRICS.md). Хто грає, ми не знаємо і не питаємо.

Поки в грі немає адреси сервера, вона нічого не рахує й нічого не шле.

**Перед увімкненням** прочитай розділ «Приватність» у METRICS.md: там одне рішення за тобою.

## Що потрібно

- сервер з Linux, вистачить найменшого;
- імʼя для нього, наприклад `stats.твій-сайт.com`. Без імені не буде HTTPS, а без HTTPS браузер не дасть грі нічого послати;
- пароль для панелі, щонайменше 10 знаків.

## Поруч з іншою грою на одному сервері

Так стоїть у нас: на сервері вже працює гра «Кубічні історії» зі своїм Caddy. Статистика TINY HAVOC живе окремо: папка `~/tiny-havoc-stats`, контейнер `tiny-havoc-stats`, числа у сховищі `tiny-havoc-stats_data`. Жодного порту сервера вона не займає: Caddy бачить її за імʼям усередині спільної мережі Docker.

На сервері нічого не збирається. Готову програму збирає GitHub (`.github/workflows/stats.yml`), сервер її скачує. Поставити й потім оновлювати тією самою командою, з компʼютера:

```bash
ssh -t cube 'mkdir -p ~/tiny-havoc-stats && cd ~/tiny-havoc-stats && curl -fsSLO https://raw.githubusercontent.com/ArtemFuchko/tiny-havoc/main/stats/deploy/setup.sh && sh setup.sh'
```

Перший раз вона спитає пароль для панелі. Адресу дає `Caddyfile` тієї гри:

```
stats.{$DOMAIN} {
	encode gzip
	reverse_proxy tiny-havoc-stats:8090
}
```

Копія чисел: `docker cp tiny-havoc-stats:/data ./копія`. Усі дні разом займають до 400 МБ, далі зникають найстаріші. Прибрати все: `cd ~/tiny-havoc-stats && docker compose down`, числа при цьому лишаються.

## Поставити з Docker

```bash
docker build -t tiny-havoc-stats "https://github.com/ArtemFuchko/tiny-havoc.git#main:stats"
read -rsp "Пароль для панелі: " STATS_PASSWORD && export STATS_PASSWORD
docker run -d --name tiny-havoc-stats --restart unless-stopped --memory 512m \
  -p 127.0.0.1:8090:8090 -v tiny-havoc-stats:/data \
  -e STATS_PASSWORD -e STATS_PROXY=1 tiny-havoc-stats
docker logs tiny-havoc-stats
```

Нова версія: ще раз `docker build`, потім `docker rm -f tiny-havoc-stats` і ще раз `docker run`. Числа лежать окремо в `tiny-havoc-stats:/data` і нікуди не зникають.

## Поставити без Docker

Потрібні Go від 1.24 і Node від 22, лише щоб зібрати.

```bash
cd stats
(cd web && npm ci && npm run build)
go build -o tiny-havoc-stats .
read -rsp "Пароль для панелі: " STATS_PASSWORD && export STATS_PASSWORD
STATS_PROXY=1 ./tiny-havoc-stats
```

Щоб сервер сам вставав після перезапуску, зроби для нього службу systemd. Пароль поклади у файл, який читає лише root, і вкажи його в `EnvironmentFile=`.

## HTTPS

Найпростіше через [Caddy](https://caddyserver.com): він сам бере сертифікат і сам його поновлює. Увесь `Caddyfile`:

```
stats.твій-сайт.com {
    reverse_proxy 127.0.0.1:8090
}
```

Для nginx:

```
location / {
    proxy_pass http://127.0.0.1:8090;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    access_log off;
}
```

`access_log off` важливий: інакше nginx запише IP кожного гравця. Caddy без рядка `log` нічого не записує.

Перевірка: `https://stats.твій-сайт.com/health` має відповісти `ok`, а сама адреса показати вхід.

## Увімкнути в грі

Адреса потрапляє в гру під час збирання, без скісної риски в кінці:

- **сайт на GitHub Pages і Telegram:** у репозиторії Settings, Secrets and variables, Actions, вкладка Variables, нова змінна `VITE_STATS_URL` зі значенням `https://stats.твій-сайт.com`. Запрацює з наступним викладанням;
- **CrazyGames:** збери гру так: `VITE_STATS_URL=https://stats.твій-сайт.com npm run build`, і завантаж `dist`.

Щоб вимкнути, прибери змінну й збери ще раз.

## Змінні сервера

| Змінна | Що робить | Якщо не вказати |
| --- | --- | --- |
| `STATS_PASSWORD` | пароль панелі. Без нього сервер не стартує | обовʼязкова |
| `STATS_PROXY` | `1`, коли попереду стоїть Caddy чи nginx. Без нього не став, інакше обмеження можна обдурити | вимкнено |
| `STATS_ADDR` | де слухати | `127.0.0.1:8090`, у Docker `0.0.0.0:8090` |
| `STATS_DATA` | папка з числами | `data`, у Docker `/data` |
| `STATS_DAYS` | скільки останніх днів видно в панелі. Вони лежать у памʼяті | `90` |
| `STATS_DAY_MB` | скільки мегабайтів на день, далі сервер не записує | `500` |
| `STATS_ALL_MB` | скільки мегабайтів на всі дні разом. Коли місця не лишається, зникають найстаріші дні. `0`: нічого не стирати | `0` |
| `STATS_ORIGINS` | ще сайти, з яких можна грати, через кому: `https://мій-сайт.com` | лише GitHub Pages, CrazyGames і localhost |
| `STATS_PANEL` | папка зібраної панелі | `web/dist`, у Docker `/panel` |

## Де лежать числа

Один файл на день, `2026-12-30.jsonl`, у кожному рядку одна звістка від гри. Без `STATS_ALL_MB` сервер ніколи їх не стирає: старі можна просто видалити або забрати собі. Копія папки й є резервною копією. Один візит займає близько 7 КБ на диску й 4 КБ у памʼяті: 1000 візитів на день за 90 днів це приблизно 400 МБ памʼяті. Коли стане більше, постав `STATS_DAYS` меншим або підніми `--memory`.

Після перезапуску сервер кілька секунд читає файли, а в панель треба увійти ще раз.

## Подивитись на панель без гравців

```bash
go run . fake                       # вигадає 45 днів у папку data-test
STATS_PASSWORD=проба-проба STATS_DATA=data-test go run .
```

Угорі панелі буде жовтий напис «ТЕСТОВІ ДАНІ». У папку, де вже щось є, команда не пише, тож справжні числа вона не зіпсує.

## Змінити

`go vet ./... && go test ./...` у цій папці, `npm run build` у `web`. Нова подія: рядок у `src/platform/statsEvents.ts` гри й такий самий у `events.go`, тест порівнює обидва списки. Далі `plays.go` (що памʼятати про гру), `numbers.go` (головні числа), `tables.go` (таблиці).
