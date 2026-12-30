#!/usr/bin/env bash
# Original deployment calls, mixed offline in sixteen deployment and sixteen ultimate slots of 2.5 seconds each.
set -euo pipefail
cd "$(dirname "$0")/.."
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
calls=("My arrows are yours" "Stand behind my shield" "Let the fire rise" "Winter is here" "Rise from the shadows" "Take to the skies" "They will never see me" "I call the storm"
 "March into the light" "The mixture is ready" "All hands on deck" "I am the mountain"
 "Follow the melody" "Powder dry and ready" "The moon sees all" "I rise from ashes"
 "Darken the sky" "Restore these walls" "Burn like the sun" "Freeze them all"
 "Answer my call" "Spread your wings" "No second chances" "Thunder strike"
 "Dawn breaks now" "A drop is enough" "Ride the wave" "Split the earth"
 "Hear the song of life" "Fire at will" "Swallow the sun" "My flame returns")
voices=(slt rms awb slt rms kal16 awb rms slt awb slt rms slt kal16 slt awb)
pitch=(1.03 .93 1.08 .95 .78 1.02 .96 .85 .99 1.14 .91 .76 1.10 .92 .87 .98)
for i in "${!calls[@]}"; do
  printf -v slot "%03d" "$i"
  j=$(( i % 16 ))
  wet=0.18
  if ((i >= 16));then wet=0.32;fi
  ffmpeg -loglevel error -f lavfi -i "flite=text='${calls[i]}':voice=${voices[j]}" \
   -af "aresample=24000,asetrate=24000*${pitch[j]},aresample=24000,highpass=f=90,aecho=0.8:0.73:86:$wet,loudnorm=I=-20:TP=-4:LRA=6,aresample=24000,apad,atrim=duration=2.5,afade=t=out:st=2.3:d=0.2" \
   -ar 24000 -ac 1 -f s16le "$temp/$slot.raw"
done
cat "$temp"/*.raw | ffmpeg -loglevel error -y -f s16le -ar 24000 -ac 1 -i pipe:0 -c:a libvorbis -q:a 4 app/assets/voices.ogg
