# On a cold Android WebView the loading splash and the main menu can span
# several seconds. Wait for the illustrated header AND the campaign button.
for attempt in $(seq 1 32); do
  snap home
  if python3 - <<'PY'
from PIL import Image, ImageStat
with Image.open('screenshots/home.png') as frame:
    im = frame.convert('RGB')
    spread = sum(ImageStat.Stat(im.crop((80, 120, 640, 450))).stddev) / 3
    r, g, b = ImageStat.Stat(im.crop((220, 1270, 500, 1355))).mean
    ready = spread > 25 and r > 110 and r > b * 1.3 and g > 65
    raise SystemExit(0 if ready else 1)
PY
  then
    echo "Home ready on sample $attempt, observed after $(( $(date +%s%3N) - started )) ms including launch and sampling"
    break
  fi
  if [ "$attempt" -eq 32 ]; then echo "Timed out waiting for the campaign button"; exit 1; fi
  sleep 1
done
