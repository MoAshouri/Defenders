# First-run town check on the offline 720x1560 emulator. Build the gold mine.
tap 360 1060
for attempt in $(seq 1 12); do
  snap town
  if python3 - <<'PY'
from PIL import Image, ImageStat
import os
top_inset=int(os.environ.get("safe_top",0))
with Image.open('screenshots/town.png') as frame:
    im = frame.convert('RGB')
    # Both castle action columns share the blue enamel and have an upper gold edge.
    top = ImageStat.Stat(im.crop((180, 15+top_inset, 510, 82+top_inset))).mean
    def navy(x):
        line = [im.getpixel((x,y+top_inset)) for y in range(212,390)]
        return sum(b>r+27 and b>g+12 and b<178 for r,g,b in line)>60
    raise SystemExit(0 if navy(46) and navy(675) and top[2]>top[0] else 1)
PY
  then break; fi
  if [ "$attempt" -eq 12 ]; then echo "Town not ready"; exit 1; fi
  sleep 1
done
tap 161 562
snap mine
tap 360 774
snap built-mine
python3 - <<'PY'
from PIL import Image, ImageChops, ImageStat
with Image.open('screenshots/mine.png') as a, Image.open('screenshots/built-mine.png') as b:
    diff = ImageChops.difference(a.convert('RGB'),b.convert('RGB'))
    assert sum(ImageStat.Stat(diff.crop((102,740,615,808))).mean)>60, 'Mine construction did not change the action button'
print('Offline town opened and Gold Mine constructed')
PY
adb shell input keyevent 4
sleep 1
adb shell input keyevent 4
sleep 2
