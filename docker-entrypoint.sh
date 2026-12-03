#!/bin/sh
set -e

if [ -n "${DB_FILE:-}" ]; then
  mkdir -p "$(dirname "$DB_FILE")"
fi

exec "$@"
