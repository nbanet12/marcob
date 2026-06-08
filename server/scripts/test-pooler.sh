#!/usr/bin/env bash
set -uo pipefail

pass="${SUPABASE_DB_PASSWORD:?set SUPABASE_DB_PASSWORD}"
ref="${SUPABASE_PROJECT_REF:-ocagrynggpvzlkuqcvnm}"

regions=(
  ap-northeast-1 ap-northeast-2 ap-northeast-3
  ap-southeast-1 ap-southeast-2
  us-east-1 us-east-2 us-west-1 us-west-2
  eu-central-1 eu-west-1 eu-west-2 eu-west-3
)

for region in "${regions[@]}"; do
  for shard in 0 1; do
    host="aws-${shard}-${region}.pooler.supabase.com"
    for port in 5432 6543; do
      out=$(PGPASSWORD="$pass" psql "postgresql://postgres.${ref}@${host}:${port}/postgres?sslmode=require" -c "select 1" 2>&1) || true
      if echo "$out" | grep -q "1 row"; then
        echo "OK host=$host port=$port"
        exit 0
      fi
      if echo "$out" | grep -qv "could not translate host name"; then
        echo "TRY host=$host port=$port -> $(echo "$out" | head -1)"
      fi
    done
  done
done

exit 1
