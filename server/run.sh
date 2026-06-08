#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$DIR/.." && pwd)"

if [[ -f "$REPO_ROOT/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$REPO_ROOT/.env"
  set +a
  # .env에 없으면 셸 export 잔존값 무시 → Supabase Postgres 사용
  if ! grep -qE '^[[:space:]]*USE_LOCAL_DB=' "$REPO_ROOT/.env"; then
    unset USE_LOCAL_DB
  fi
fi

if [[ "${USE_LOCAL_DB:-}" == "true" ]]; then
  export SPRING_PROFILES_ACTIVE="local"
  echo "▶ 로컬 H2 DB 사용 (USE_LOCAL_DB=true). Supabase Postgres는 쓰지 않습니다."
else
  export SPRING_PROFILES_ACTIVE="${SPRING_PROFILES_ACTIVE:-dev}"
  echo "▶ Supabase Postgres 사용 (profile=${SPRING_PROFILES_ACTIVE})"
  if [[ -z "${SUPABASE_DB_PASSWORD:-}" ]]; then
    echo "오류: .env에 SUPABASE_DB_PASSWORD가 필요합니다." >&2
    echo "  (Supabase Dashboard → Settings → Database → Database password)" >&2
    echo "  DB 없이 먼저 띄우려면 .env에 USE_LOCAL_DB=true 추가" >&2
    exit 1
  fi
  if [[ "${SUPABASE_DB_USER:-postgres}" != "postgres" && ! "${SUPABASE_DB_USER:-}" =~ ^postgres\. ]]; then
    echo "경고: SUPABASE_DB_USER — Direct 연결은 postgres, Pooler는 postgres.프로젝트ID 입니다." >&2
  fi
fi

cd "$DIR"
chmod +x ./gradlew
exec ./gradlew bootRun --no-daemon
