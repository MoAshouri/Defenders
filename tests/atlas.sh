#!/usr/bin/env bash
# Reuse the device setup and in-battle gestures of the archived APK check.
# The new world map has a stage briefing before each encounter.
set -euo pipefail
script="$(mktemp)"
trap 'rm -f "$script"' EXIT
# Keep legacy device gestures aligned with the dedicated battle info strip.
sed -e '/^adb shell am start -W/i started=$(date +%s%3N)' \
    -e 's/^sleep 9$/sleep 1/' \
    -e '/^snap triple$/r tests/device-report.sh' \
    -e '/^snap home$/r tests/wait-home.sh' -e 's/^tap 620 1497$/tap 80 1497/' -e 's/^tap 154 445$/tap 154 428/' -e 's/^tap 175 550$/tap 206 1152\ntap 460 1154/' \
    -e 's/^tap 530 1112$/tap 153 674\ntap 460 1154/' device/smoke.sh > "$script"
sed -i '/^tap 360 1306$/i source tests/device-insets.sh\nsource tests/device-story.sh\nsource tests/device-city.sh' "$script"
sed -i 's|^python3 device/check.py$|check_safe_frame\nsource tests/device-maps.sh\nsource tests/device-lan.sh|' "$script"
bash "$script"
