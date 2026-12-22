#!/usr/bin/env bash
# Reuse the device setup and in-battle gestures of the archived APK check.
# The new world map has a stage briefing before each encounter.
set -euo pipefail
script="$(mktemp)"
trap 'rm -f "$script"' EXIT
sed -e 's/^tap 175 550$/tap 206 1232\ntap 460 1154/' \
    -e 's/^tap 530 1112$/tap 153 302\ntap 460 1154/' device/smoke.sh > "$script"
bash "$script"
