#!/usr/bin/env bash

set -u

cd -- "$(dirname -- "$0")" || exit 1

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 was not found. Install Python 3.9 or newer, then try again." >&2
  exit 1
fi

exec python3 server.py "$@"
