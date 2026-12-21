#!/bin/sh
# Nạp bí mật từ compose secret (/run/secrets/server_env = server/.env.docker) vào
# môi trường của RIÊNG tiến trình này, rồi exec lệnh chính (node / pnpm).
# Không qua env_file/environment nên bí mật không hiện trong `docker inspect`,
# `docker compose config` hay `docker exec ... printenv`.
# Không có file (CI, docker run trần) thì chạy tiếp như cũ.
set -e

SECRETS_FILE="${SECRETS_FILE:-/run/secrets/server_env}"

if [ -f "$SECRETS_FILE" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    line=$(printf '%s' "$line" | tr -d '\r') # file sửa trên Windows có CRLF
    case "$line" in '' | '#'*) continue ;; esac
    key=${line%%=*}
    value=${line#*=}
    case "$key" in '' | *[!A-Za-z0-9_]*) continue ;; esac
    case "$value" in
      \"*\") value=${value#\"}; value=${value%\"} ;;
      \'*\') value=${value#\'}; value=${value%\'} ;;
    esac
    export "$key=$value"
  done < "$SECRETS_FILE"
fi

exec "$@"
