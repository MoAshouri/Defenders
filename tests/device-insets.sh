# The emulator can reserve system gesture strips even in immersive mode.
# Measure the solid frame surrounding the WebView before replaying gestures.
read -r safe_top safe_bottom < <(python3 - <<'PY'
from PIL import Image
with Image.open('screenshots/home.png') as im:
    assert im.size==(720,1560)
    def inset(rows):
        for i,y in enumerate(rows):
            if any(im.getpixel((x,y))[:3]!=(5,23,43) for x in range(12,720,24)):
                return i
    print(inset(range(1560)),inset(range(1559,-1,-1)))
PY
)
echo "WebView gesture insets top=$safe_top bottom=$safe_bottom"
((safe_top<=120 && safe_bottom<=150))
export safe_top safe_bottom
# Top, bottom and centered controls have different anchors.
tap() {
  local x="$1" y="$2"
  case "$y" in
    1060|1306|1152|1368|1496|1445|1497) y=$((y-safe_bottom));;
    302) y=$((y+safe_top));;
    428|562|625) y=$((y+safe_top-(safe_top+safe_bottom)*28/100));;
    630|774|880|1065|1154) y=$((y+(safe_top-safe_bottom)/2));;
  esac
  adb shell input tap "$x" "$y"
  sleep 2
}
# Keep all archived pixel assertions, moving the wave ROI with the lower HUD.
check_safe_frame() {
  local region="(290,$((1450-safe_bottom)),680,$((1540-safe_bottom)))"
  sed -E "s/\(290, *1450, *680, *1540\)/$region/g" device/check.py | python3 -
}
