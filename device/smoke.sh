#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
mkdir -p screenshots
emulator -avd DefendersTest -no-snapshot -no-window -no-boot-anim -no-audio \
    -gpu swiftshader_indirect -memory 3072 -cores 2 -camera-back none -camera-front none \
    > /tmp/avd.log 2>&1 &
pid=$!
cleanup() {
  tail -25 /tmp/avd.log
  adb logcat -d -s AndroidRuntime:E chromium:E | tail -40 || true
  adb emu kill || true
}
trap cleanup EXIT
adb start-server
for i in $(seq 1 150); do
  if ! kill -0 "$pid"; then exit 1; fi
  if [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; then break; fi
  sleep 2
done
adb shell getprop ro.build.version.release
adb shell wm size 720x1560
adb shell wm density 320
adb shell input keyevent 82
adb shell svc wifi disable
adb shell svc data disable
adb install Defenders.apk
adb shell am start -W -n com.moashouri.defenders/.MainActivity
sleep 9
snap() {
  adb exec-out screencap -p > "screenshots/$1.png"
}
tap() {
  adb shell input tap "$1" "$2"
  sleep 2
}
snap home
tap 360 1378
snap select
tap 370 430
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
adb shell pidof com.moashouri.defenders
python3 device/check.py
