# Include diagnostics from the actual Android renderer, separate from CPU game tests.
app=com.moashouri.defenders
timeout 8s adb shell dumpsys meminfo "$app" | grep -E 'TOTAL PSS|TOTAL RSS|Graphics:' || true
timeout 8s adb shell dumpsys gfxinfo "$app" | grep -E 'percentile:|Total frames rendered|Janky frames:' || true
adb shell input keyevent 3
sleep 1
adb shell am start -W -n "$app/.MainActivity"
sleep 3
snap returned
adb shell pidof "$app"
