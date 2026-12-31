# Run after the inset check, while Wi-Fi and mobile data are disabled.
tap 356 "$((971-safe_bottom))"
for surface in gallery prologue;do
  for attempt in $(seq 1 15);do
    snap "story-$surface"
    if python3 - "$surface" <<'PY'
import sys,os
from PIL import Image,ImageStat
s=sys.argv[1]
a,b=int(os.environ['safe_top']),int(os.environ['safe_bottom'])
with Image.open('screenshots/story-'+s+'.png') as im:
    rgb=im.convert('RGB')
    def mean(x,y,w,h):
        return ImageStat.Stat(rgb.crop((x,y,x+w,y+h))).mean
    def orange(x,y,w,h):
        r,g,b=mean(x,y,w,h)
        return r>138 and r>1.35*b and g>71
    def contrast(x,y,w,h):
        return sum(ImageStat.Stat(rgb.crop((x,y,x+w,y+h))).stddev)>83
    if s=='gallery':
        ok=orange(200,1459-b,320,52) and contrast(390,155+a,276,164) and contrast(55,155+a,255,164)
    else:
        ok=orange(43,1460-b,138,48) and not orange(270,1460-b,167,42) and contrast(90,418+a,525,390)
    raise SystemExit(0 if ok else 1)
PY
    then echo "Offline Kingdoms $surface verified, sample $attempt";break;fi
    if [ "$attempt" = 15 ];then echo "No offline $surface";exit 1;fi
    sleep 1
  done
  if [ "$surface" = gallery ]; then tap 528 "$((245+safe_top))";fi
done
for step in 1 2;do adb shell input keyevent 4;sleep 2;done
source tests/wait-home.sh
