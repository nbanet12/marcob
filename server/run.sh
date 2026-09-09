#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$DIR/.." && pwd)"

# .env 를 source 하지 않음. JDBC URL의 & 가 셸 백그라운드로 해석되는 것을 막는다.
load_env_file() {
  local file="$1"
  local line key val
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    [[ -z "${line//[[:space:]]/}" || "$line" =~ ^[[:space:]]*# ]] && continue
    if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
      key="${BASH_REMATCH[1]}"
      val="${BASH_REMATCH[2]}"
      if [[ "$val" =~ ^\"(.*)\"$ ]]; then
        val="${BASH_REMATCH[1]}"
      elif [[ "$val" =~ ^\'(.*)\'$ ]]; then
        val="${BASH_REMATCH[1]}"
      fi
      export "${key}=${val}"
    fi
  done < "$file"
}

if [[ -f "$REPO_ROOT/.env" ]]; then
  load_env_file "$REPO_ROOT/.env"
fi

if [[ "${USE_LOCAL_DB:-}" == "true" ]]; then
  export SPRING_PROFILES_ACTIVE="local"
  echo "▶ 로컬 H2 DB 사용 (USE_LOCAL_DB=true)"
else
  export SPRING_PROFILES_ACTIVE="${SPRING_PROFILES_ACTIVE:-dev}"
  echo "▶ AWS RDS MySQL 사용 (profile=${SPRING_PROFILES_ACTIVE})"
  if [[ -z "${SPRING_DATASOURCE_URL:-}" ]]; then
    echo "오류: .env에 SPRING_DATASOURCE_URL 이 필요합니다." >&2
    echo "  RDS 없이 먼저 띄우려면 USE_LOCAL_DB=true" >&2
    exit 1
  fi
fi

cd "$DIR"
chmod +x ./gradlew
exec ./gradlew bootRun --no-daemon
