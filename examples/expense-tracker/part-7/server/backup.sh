#!/usr/bin/env bash
# Writes a backup, proves that it can be restored, and keeps two weeks.
set -euo pipefail
cd "$(dirname "$0")"

mkdir -p backups
file="backups/$(date +%F).dump"
db() { docker compose exec -T db "$@"; }
count() { db psql -U powa -d "$1" -Atc "select count(*) from expenses"; }

db pg_dump -U powa --format=custom powa > "$file.part"

db dropdb -U powa --if-exists restore_check
db createdb -U powa restore_check
db pg_restore -U powa -d restore_check --exit-on-error < "$file.part"

original="$(count powa)"
restored="$(count restore_check)"
db dropdb -U powa restore_check

if ((original > 0 && restored == 0)); then
  echo "The backup has $restored expenses, the database $original" >&2
  exit 1
fi

mv "$file.part" "$file"
find backups -name "*.dump" -mtime +14 -delete
echo "$file: $restored expenses, $(du -h "$file" | cut -f1)"
