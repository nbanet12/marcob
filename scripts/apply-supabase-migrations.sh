#!/usr/bin/env bash
# Supabase Postgres에 supabase/migrations/*.sql 순서대로 적용
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT/.env"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "오류: $ENV_FILE 없음" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "$ENV_FILE"
set +a

if [[ -z "${SUPABASE_DB_PASSWORD:-}" || -z "${SUPABASE_DB_USER:-}" ]]; then
  echo "오류: SUPABASE_DB_PASSWORD, SUPABASE_DB_USER 필요" >&2
  exit 1
fi

# jdbc:postgresql://host:port/db?... → psql 연결
if [[ "${SUPABASE_DB_URL:-}" =~ jdbc:postgresql://([^:/]+):([0-9]+)/([^?]+) ]]; then
  PGHOST="${BASH_REMATCH[1]}"
  PGPORT="${BASH_REMATCH[2]}"
  PGDATABASE="${BASH_REMATCH[3]}"
else
  echo "오류: SUPABASE_DB_URL 형식을 인식할 수 없습니다." >&2
  exit 1
fi

export PGPASSWORD="$SUPABASE_DB_PASSWORD"

for f in "$ROOT"/supabase/migrations/*.sql; do
  echo "▶ $(basename "$f")"
  psql "host=$PGHOST port=$PGPORT dbname=$PGDATABASE user=$SUPABASE_DB_USER sslmode=require" \
    -v ON_ERROR_STOP=1 -f "$f"
done

echo "✓ 마이그레이션 완료"
