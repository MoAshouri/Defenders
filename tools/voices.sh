#!/usr/bin/env bash
# Original deployment calls, mixed offline in eight 2.5-second slots.
set -euo pipefail
cd "$(dirname "$0")/.."
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
calls=("My arrows are yours" "Stand behind my shield" "Let the fire rise" "Winter is here" "Rise from the shadows" "Take to the skies" "They will never see me" "I call the storm")
voices=(slt rms awb slt rms kal16 awb rms)
pitch=(1.03 .93 1.08 .95 .78 1.02 .96 .85)
for i in "${!calls[@]}"; do
  ffmpeg -loglevel error -f lavfi -i "flite=text='${calls[i]}':voice=${voices[i]}" \
   -af "aresample=24000,asetrate=24000*${pitch[i]},aresample=24000,highpass=f=90,aecho=0.8:0.73:86:0.22,apad,atrim=duration=2.5,afade=t=out:st=2.3:d=0.2" \
   -ar 24000 -ac 1 -f s16le "$temp/$i.raw"
done
cat "$temp"/*.raw | ffmpeg -loglevel error -y -f s16le -ar 24000 -ac 1 -i pipe:0 -c:a libvorbis -q:a 4 app/assets/voices.ogg
