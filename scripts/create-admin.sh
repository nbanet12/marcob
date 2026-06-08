#!/usr/bin/env bash
# Supabase Auth + app_users 에 ADMIN 계정 생성 (또는 기존 계정 ADMIN 승격)
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "❌ .env 파일이 없습니다."
  exit 1
fi
set -a && source .env && set +a

EMAIL_RAW="${1:-admin}"
PASSWORD="${2:-qwer1234}"
NAME="${3:-admin}"
DOMAIN="${AUTH_EMAIL_DOMAIN:-marcob.studio}"

if [[ "$EMAIL_RAW" != *@* ]]; then
  EMAIL="${EMAIL_RAW}@${DOMAIN}"
else
  EMAIL="$EMAIL_RAW"
fi
EMAIL="$(echo "$EMAIL" | tr '[:upper:]' '[:lower:]')"

if [[ -z "${VITE_SUPABASE_URL:-}" || -z "${VITE_SUPABASE_SECRET_KEY:-}" ]]; then
  echo "❌ VITE_SUPABASE_URL, VITE_SUPABASE_SECRET_KEY 가 .env 에 필요합니다."
  exit 1
fi

echo "→ ADMIN 계정: $EMAIL"

RESP="$(curl -sS -X POST "${VITE_SUPABASE_URL}/auth/v1/admin/users" \
  -H "apikey: ${VITE_SUPABASE_SECRET_KEY}" \
  -H "Authorization: Bearer ${VITE_SUPABASE_SECRET_KEY}" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASSWORD}\",\"email_confirm\":true,\"user_metadata\":{\"name\":\"${NAME}\"}}")"

USER_ID="$(python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('id',''))" <<<"$RESP" 2>/dev/null || true)"

if [[ -z "$USER_ID" ]]; then
  MSG="$(python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('msg', d.get('message','')))" <<<"$RESP" 2>/dev/null || echo "$RESP")"
  if [[ "$MSG" == *"already"* || "$MSG" == *"registered"* || "$MSG" == *"exists"* ]]; then
    echo "  Supabase에 이미 존재 — 비밀번호만 갱신합니다."
    LIST_RESP="$(curl -sS -G "${VITE_SUPABASE_URL}/auth/v1/admin/users" \
      --data-urlencode "email=${EMAIL}" \
      -H "apikey: ${VITE_SUPABASE_SECRET_KEY}" \
      -H "Authorization: Bearer ${VITE_SUPABASE_SECRET_KEY}")"
    USER_ID="$(python3 -c "
import json, sys
data = json.load(sys.stdin)
users = data.get('users') or []
print(users[0]['id'] if users else '')
" <<<"$LIST_RESP")"
    if [[ -z "$USER_ID" ]]; then
      echo "❌ Supabase에서 사용자를 찾지 못했습니다: $MSG"
      exit 1
    fi
    curl -sS -X PUT "${VITE_SUPABASE_URL}/auth/v1/admin/users/${USER_ID}" \
      -H "apikey: ${VITE_SUPABASE_SECRET_KEY}" \
      -H "Authorization: Bearer ${VITE_SUPABASE_SECRET_KEY}" \
      -H "Content-Type: application/json" \
      -d "{\"password\":\"${PASSWORD}\",\"email_confirm\":true}" > /dev/null
  else
    echo "❌ Supabase 사용자 생성 실패: $MSG"
    exit 1
  fi
else
  echo "  Supabase 사용자 생성: $USER_ID"
fi

if [[ "${SUPABASE_DB_URL:-}" =~ jdbc:postgresql://([^:/]+):([0-9]+)/([^?]+) ]]; then
  PGHOST="${BASH_REMATCH[1]}"
  PGPORT="${BASH_REMATCH[2]}"
  PGDATABASE="${BASH_REMATCH[3]}"
else
  echo "❌ SUPABASE_DB_URL 형식을 인식할 수 없습니다."
  exit 1
fi

PGPASSWORD="${SUPABASE_DB_PASSWORD}" psql \
  "host=${PGHOST} port=${PGPORT} dbname=${PGDATABASE} user=${SUPABASE_DB_USER} sslmode=require" \
  -v ON_ERROR_STOP=1 \
  -c "INSERT INTO public.app_users (id, email, name, role)
      VALUES ('${USER_ID}'::uuid, '${EMAIL}', '${NAME}', 'ADMIN')
      ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email, name = EXCLUDED.name, role = 'ADMIN';"

echo "✅ 완료 — 로그인: 이메일 '${EMAIL_RAW}' 또는 '${EMAIL}', 비밀번호 '${PASSWORD}'"
