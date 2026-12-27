#!/usr/bin/env bash
# Usage: deploy.sh <commit>. Starts this version, or goes back to the last one.
set -euo pipefail
cd "$(dirname "$0")"

tag="${SSH_ORIGINAL_COMMAND:-${1:-}}"
if [[ ! "$tag" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Usage: deploy.sh <commit>" >&2
  exit 1
fi

previous="$(sed -n 's/^TAG=//p' .env)"

start() {
  sed -i "s/^TAG=.*/TAG=$1/" .env
  docker compose pull --quiet app
  docker compose up --detach --wait app
}

if start "$tag"; then
  echo "Running $tag"
else
  echo "$tag does not work, going back to $previous" >&2
  docker compose logs --tail 20 app migrate >&2
  start "$previous"
  exit 1
fi
