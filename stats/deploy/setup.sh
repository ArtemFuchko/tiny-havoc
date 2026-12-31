#!/bin/sh
# Ставить статистику TINY HAVOC або оновлює її до найновішої. Без sudo, інших ігор на сервері не чіпає. Запускати можна скільки завгодно разів.
set -eu
FROM=https://raw.githubusercontent.com/ArtemFuchko/tiny-havoc/main/stats/deploy
IMAGE=https://github.com/ArtemFuchko/tiny-havoc/releases/download/stats/tiny-havoc-stats.tar.gz
export CADDY_NETWORK="${CADDY_NETWORK:-server_default}"
cd "$(dirname "$0")"

stop() { echo "СТОП: $1" >&2; exit 1; }
docker network inspect "$CADDY_NETWORK" >/dev/null 2>&1 || stop "немає мережі $CADDY_NETWORK. Покажи Клоду, що каже: docker network ls"
[ "$(df -Pk . | awk 'NR == 2 { print $4 }')" -gt 300000 ] || stop "на диску менше 300 МБ"

if [ ! -s .env ]; then
  [ -t 0 ] || stop "потрібен справжній термінал, щоб вписати пароль: ssh -t"
  printf 'Вигадай пароль для панелі, від 10 знаків (на екрані його не видно): '
  trap 'stty echo' EXIT INT TERM
  stty -echo; read -r password; stty echo; echo
  [ "${#password}" -ge 10 ] || stop "коротше за 10 знаків, спробуй ще раз"
  case $password in *\'*) stop "без знака ' будь ласка" ;; esac
  (umask 077; printf "STATS_PASSWORD='%s'\n" "$password" > .env)
fi

curl -fsSL -o compose.yml "$FROM/compose.yml"
curl -fL --progress-bar -o image.tar.gz "$IMAGE"
old=$(docker image inspect -f '{{.Id}}' tiny-havoc-stats 2>/dev/null || true)
docker load -q < image.tar.gz
rm -f image.tar.gz
docker compose up -d
new=$(docker image inspect -f '{{.Id}}' tiny-havoc-stats)
if [ -n "$old" ] && [ "$old" != "$new" ]; then docker rmi "$old" >/dev/null 2>&1 || true; fi # лише власна стара версія

sleep 2
[ "$(docker inspect -f '{{.State.Running}}' tiny-havoc-stats)" = true ] || { docker logs --tail 20 tiny-havoc-stats; stop "не запустилась"; }
docker logs --tail 3 tiny-havoc-stats
echo "ГОТОВО: статистика працює."
