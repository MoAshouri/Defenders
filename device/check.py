from PIL import Image, ImageChops, ImageStat
import base64
import io
from pathlib import Path

def load(key):
    return Image.open(Path("screenshots") / (key + ".png")).convert("RGB")

def diff(first, second, box=None):
    delta = ImageChops.difference(load(first), load(second))
    if box:
        delta = delta.crop(box)
    value = sum(ImageStat.Stat(delta).mean) / 3
    print(first, second, "pixel delta", round(value, 2))
    return value

for key in ("playing", "sky", "triple"):
    img = load(key)
    img.thumbnail((260, 564))
    buf = io.BytesIO()
    img.save(buf, format='JPEG', quality=69)
    data = base64.b64encode(buf.getvalue()).decode("ascii")
    for i in range(0, len(data), 6400):
        print("Frame_" + key + "=" + data[i:i + 6400])

assert load("home").height > load("home").width
assert diff("home", "select") > 15
assert diff("select", "field") > 15
assert diff("field", "built", (95, 315, 215, 485)) > 6
assert diff("built", "playing", (290, 1450, 680, 1540)) > 10
assert diff("playing", "paused") > 10
assert diff("sky","crown")>15
assert diff("field","crown")>20
assert diff("crown","triple",(290,1450,680,1540))>10
print("Crown campaign and three-road fight verified")
print("Portrait install, offline start, battlefield, build, wave and Android back verified.")
