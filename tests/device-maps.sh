# Offline handoff, equivalent to a messaging app sending a text invitation.
# Stop only this test instance so WebView must also handle a cold delivery.
code=$(node -e 'const k=require("./app/assets/mapkit"),f=require("./app/assets/world").makePath;process.stdout.write(k.pack(k.template(3,f),f))')
adb shell am force-stop com.moashouri.defenders
adb shell am start -W -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT "$code" -n com.moashouri.defenders/.MainActivity
for phase in preview details battle; do
  for attempt in $(seq 1 21); do
    snap "forge-$phase"
    if python3 - "$phase" <<'PY'
import os, sys
from PIL import Image
stage=sys.argv[1]
top=int(os.environ.get("safe_top",0))
bottom=int(os.environ.get("safe_bottom",0))
with Image.open('screenshots/forge-'+stage+'.png') as frame:
    im=frame.convert('RGB')
    def samples(x,y,w,h,check):
        a=list(im.crop((x,y,x+w,y+h)).getdata())
        return sum(check(*p) for p in a)>len(a)*.53
    sea=lambda r,g,b:g>150 and g>r*1.45 and b>95
    sun=lambda r,g,b:r>198 and g>115 and r>b*1.33
    green=lambda r,g,b:g>93 and r>40 and g>b*1.3
    ready=(samples(92,top+950,100,40,sea) if stage=='preview' else
           samples(393,top+899,76,42,sun) if stage=='details' else
           samples(425,1458-bottom,67,46,green))
    raise SystemExit(0 if ready else 1)
PY
    then echo "Offline Map Forge $phase ready on sample $attempt";break; fi
    if [ "$attempt" -eq 21 ];then echo "Missing Map Forge $phase"; exit 1;fi
    sleep 1
  done
  case "$phase" in
    preview) tap 360 "$((974+safe_top))";;
    details) tap 530 "$((920+safe_top))";;
  esac
done
