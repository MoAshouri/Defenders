# On a cold Android WebView the loading splash and the main menu can span
# several seconds. Wait for the illustrated header AND the campaign button.
for attempt in $(seq 1 32); do
  snap home
  if python3 - <<'PY'
from PIL import Image, ImageStat
with Image.open('screenshots/home.png') as frame:
    im = frame.convert('RGB')
    spread = sum(ImageStat.Stat(im.crop((80, 120, 640, 450))).stddev) / 3
    # Locate the same bottom anchor used by the campaign tap. The Android
    # navigation strip can shift this entire button by up to 150 pixels.
    bottom = next((i for i, y in enumerate(range(im.height - 1, -1, -1))
                   if any(im.getpixel((x, y)) != (5, 23, 43)
                          for x in range(12, im.width, 24))), im.height)
    if bottom > 150:
        raise SystemExit(1)
    r, g, b = ImageStat.Stat(im.crop((220, 1270-bottom, 500, 1355-bottom))).mean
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
