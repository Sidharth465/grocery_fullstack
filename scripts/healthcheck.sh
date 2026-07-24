#!/usr/bin/env bash
set -euo pipefail
BASE="${1:-http://127.0.0.1:4000}"

echo "Checking gateway health at $BASE/api/v1/health"
curl -sf "$BASE/api/v1/health" | grep -q '"success":true'
echo "OK: gateway healthy"

for path in \
  http://127.0.0.1:4001/health \
  http://127.0.0.1:4002/health \
  http://127.0.0.1:4003/health \
  http://127.0.0.1:4004/health
do
  echo "Checking $path"
  curl -sf "$path" | grep -q '"success":true'
done

echo "All health checks passed"
