#!/usr/bin/env bash
set -euo pipefail

# Pull latest code, rebuild image with latest yt-dlp, and restart service
git pull --ff-only
docker compose build --no-cache
docker compose up -d --remove-orphans
docker image prune -f
