#!/usr/bin/env bash
# Passive sampling only. Use a connected test device and play continuously.
set -eu
pkg=com.moashouri.defenders
adb get-state >/dev/null
folder="out/soak-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$folder"
adb shell getprop ro.product.model >"$folder/model.txt"
echo 'sec,battery_deci_C,total_pss_kb,frames,janky_frames' >"$folder/timeseries.csv"
start=$SECONDS
for ((i=0;i<=40;i++));do
  target=$((start+30*i))
  if ((target>SECONDS));then sleep $((target-SECONDS));fi
  case "$i" in
    0) echo 'Low graphics, 30 FPS, battle at 1x';;
    10) echo 'Switch to 4x for five minutes';;
    20) echo 'Background for 15 seconds. Resume at 1x with reduced motion';;
    30) echo 'Switch to 4x, keep reduced motion enabled';;
  esac
  ts=$((SECONDS-start))
  heat=$(adb shell dumpsys battery | awk '/temperature:/{print $2;exit}' | tr -d '\r')
  mem=$(adb shell dumpsys meminfo "$pkg" | awk '/TOTAL PSS:/{print $3;exit}' | tr -d '\r')
  adb shell dumpsys gfxinfo "$pkg" framestats >"$folder/gfx-$i.txt"
  adb shell dumpsys thermalservice >"$folder/thermal-$i.txt"
  frames=$(awk '/Total frames rendered/{print $4;exit}' "$folder/gfx-$i.txt" | tr -d '\r')
  jank=$(awk '/Janky frames:/{print $3;exit}' "$folder/gfx-$i.txt" | tr -d '\r')
  echo "$ts,$heat,$mem,$frames,$jank" >>"$folder/timeseries.csv"
done
echo "Inspect raw frame timestamps and thermal logs in $folder. Empty fields mean unavailable."