# The campaign and imported-map checks above run without any network.
# Enable only the emulator Wi-Fi for a real room socket and invitation.
adb shell am force-stop com.moashouri.defenders
adb shell svc wifi enable
adb shell am start -W -n com.moashouri.defenders/.MainActivity
sleep 3
source tests/wait-home.sh
tap 105 "$((971-safe_bottom))"
for phase in lobby invite;do
  for sample in $(seq 1 20);do
    snap "duo-$phase"
    if python3 - "$phase" <<'PY'
import sys,os
from PIL import Image
s=sys.argv[1]
a=int(os.environ['safe_top'])
with Image.open('screenshots/duo-'+s+'.png') as im:
    rgb=im.convert('RGB')
    def ratio(x,y,w,h,test):
        region=rgb.crop((x,y+a,x+w,y+a+h))
        return sum(test(*region.getpixel((i,j))) for i in range(0,w,4) for j in range(0,h,4))/(w*h/16)
    if s=='lobby':
        ok=ratio(90,728,120,39,lambda r,g,b:r>186 and g>108 and r>b*1.29)>.55
    else:
        white=ratio(175,238,370,410,lambda r,g,b:min(r,g,b)>218)
        navy=ratio(175,238,370,410,lambda r,g,b:max(r,g,b)<75)
        ok=white>.27 and navy>.21
    raise SystemExit(0 if ok else 1)
PY
    then echo "Local Android $phase ready, sample $sample";break;fi
    if [ "$sample" = 20 ];then echo "No local $phase";exit 1;fi
    sleep 1
  done
  if [ "$phase" = lobby ];then tap 357 "$((751+safe_top))";fi
done
adb shell input keyevent 4
sleep 1
adb shell pidof com.moashouri.defenders
