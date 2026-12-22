#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
mkdir -p screenshots
adb start-server
emulator -accel-check
emulator -avd DefendersTest -no-snapshot -no-window -no-boot-anim -no-audio \
    -gpu swiftshader -port 5554 -memory 3072 -cores 2 -camera-back none -camera-front none \
    > /tmp/avd.log 2>&1 &
pid=$!
cleanup() {
  head -25 /tmp/avd.log
  tail -30 /tmp/avd.log
  timeout 8s adb logcat -d -s AndroidRuntime:E chromium:E | tail -40 || true
  timeout 8s adb emu kill || true
}
trap cleanup EXIT
export ANDROID_SERIAL=emulator-5554
for i in $(seq 1 85); do
  if ! kill -0 "$pid"; then exit 1; fi
  if [ "$(timeout 4s adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; then break; fi
  if (( i % 10 == 0 )); then adb devices; tail -2 /tmp/avd.log; fi
  sleep 2
done
timeout 6s adb shell getprop ro.build.version.release
adb shell wm size 720x1560
adb shell wm density 320
adb shell input keyevent 82
# This clean test device has never entered immersive mode.
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell svc wifi disable
adb shell svc data disable
timeout 50s adb install Defenders.apk
adb shell am start -W -n com.moashouri.defenders/.MainActivity
sleep 9
snap() {
  timeout 15s adb exec-out screencap -p > "screenshots/$1.png"
}
tap() {
  adb shell input tap "$1" "$2"
  sleep 2
}
tap 552 400
snap home
tap 360 1306
# On cold WebViews the thumbnails may still be rendering after the first tap.
# Wait for the campaign header to replace the home illustration. Never re-tap.
for attempt in $(seq 1 8); do
  snap select
  if python3 - <<'PYTHON'
from PIL import Image, ImageChops, ImageStat
from pathlib import Path
def header(name):
    with Image.open(Path("screenshots") / (name + ".png")) as im:
        return im.convert("RGB").crop((0, 0, 720, 245))
delta = ImageStat.Stat(ImageChops.difference(header("home"), header("select")))
raise SystemExit(0 if sum(delta.mean)/3 > 35 else 1)
PYTHON
  then break; fi
  if [ "$attempt" -eq 8 ]; then echo "Campaign header did not appear"; exit 1; fi
  sleep 1
done
# Let the short entrance transition finish before checking the full frame.
sleep 1
snap select
tap 175 550
snap field
tap 154 445
tap 79 1368
snap built
tap 490 1496
sleep 1
snap playing
adb shell input keyevent 4
sleep 2
snap paused
# Save and exit, choose realm 6, accept replacement of the emulator-only save.
tap 360 1065
tap 442 1445
tap 620 1497
snap sky
tap 530 1112
tap 502 880
snap crown
tap 490 1496
sleep 3
snap triple
adb shell pidof com.moashouri.defenders
python3 device/check.py
