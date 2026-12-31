#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${sdk:?Set ANDROID_HOME to your Android SDK}"
bt="$sdk/build-tools/35.0.0"
android="$sdk/platforms/android-35/android.jar"
test -s "$android"
node tests/simulation.cjs
node tests/reborn.cjs
node tests/legends.cjs
node tests/rewards.cjs
node tests/tactics.cjs
node tests/chronicle.cjs
node tests/polish.cjs
node tests/frontiers.cjs
node tests/kingdom.cjs
node tests/capital.cjs
node tests/trials.cjs
node tests/commander.cjs
node tests/phase.cjs
node tests/interface.cjs
node tests/maps.cjs
node tests/duo.cjs
node tests/kingdoms.cjs
node tests/vanguard.cjs
node tests/saga-balance.cjs
node tests/projection.cjs
node tests/regions.cjs >/dev/null
for js in app/assets/*.js;do node --check "$js";done
rm -rf out/{assets,classes,dex,res,package.apk,res.zip,aligned.apk}
mkdir -p out/{assets,classes,dex,res/drawable-nodpi}
cp -r app/assets/. out/assets/
cp -r art out/assets/
rm -f out/assets/art/cover.png # retained in source for historic store screenshots
cp app/AndroidManifest.xml out/AndroidManifest.xml
case "${MARKET:-direct}" in
  direct) ;;
  bazaar) package=com.farsitel.bazaar; permission=com.farsitel.bazaar.permission.PAY_THROUGH_BAZAAR ;;
  myket) package=ir.mservices.market; permission=ir.mservices.market.BILLING ;;
  *) echo "Invalid MARKET"; exit 1 ;;
esac
if [[ "${MARKET:-direct}" != direct ]]; then
  : "${MARKET_PUBLIC_KEY:?Set the store-specific Base64 RSA public key}"
  printf '%s' "$MARKET_PUBLIC_KEY" | base64 -d | openssl pkey -pubin -inform DER -noout
  printf '%s\n%s\n' "$MARKET" "$(printf '%s' "$MARKET_PUBLIC_KEY" | tr -d '[:space:]')" > out/assets/market.cfg
  sed -i "/<application /i\    <uses-permission android:name=\"$permission\"/>\n    <queries><package android:name=\"$package\"/></queries>" out/AndroidManifest.xml
fi
"$bt/aidl" -p"$sdk/platforms/android-35/framework.aidl" -Iapp/aidl app/aidl/com/android/vending/billing/IInAppBillingService.aidl out/IInAppBillingService.java
cp art/crest.png out/res/drawable-nodpi/crest.png
"$bt/aapt2" compile --dir out/res -o out/res.zip
"$bt/aapt2" link --manifest out/AndroidManifest.xml -I "$android" -A out/assets \
    --min-sdk-version 26 --target-sdk-version 35 --version-code "${VERSION_CODE:-1009}" \
    -o out/package.apk out/res.zip
zxing=out/zxing-core-3.5.3.jar
if ! test -s "$zxing";then
    curl --fail --location --retry 3 --max-time 90 https://repo.maven.apache.org/maven2/com/google/zxing/core/3.5.3/core-3.5.3.jar -o "$zxing.tmp"
    mv "$zxing.tmp" "$zxing"
fi
echo "8d8064c1636fdaef7189dd9055c7d59950a8940a12f2293956446ec3c109fd82  $zxing" | sha256sum --check
javac -encoding UTF-8 --release 8 -classpath "$android:$zxing" -d out/classes app/*.java out/IInAppBillingService.java
mkdir -p out/room-tests
javac -encoding UTF-8 --release 8 -classpath "out/classes:$zxing" -d out/room-tests tests/RoomHarness.java tests/DialTest.java
jar cf out/classes.jar -C out/classes .
"$bt/d8" --min-api 26 --lib "$android" --output out/dex out/classes.jar "$zxing"
zip -qj out/package.apk out/dex/classes.dex
"$bt/zipalign" -f 4 out/package.apk out/aligned.apk
if [ "${UNSIGNED_ONLY:-0}" = "1" ]; then
  "$bt/zipalign" -c 4 out/aligned.apk
  "$bt/aapt" dump badging out/aligned.apk
  exit 0
fi
if [ -z "${DEFENDERS_KEYSTORE:-}" ]; then
  DEFENDERS_KEYSTORE=out/local.p12
  export DEFENDERS_PASSWORD=android
  if [ ! -f "$DEFENDERS_KEYSTORE" ]; then
    keytool -genkeypair -keystore "$DEFENDERS_KEYSTORE" -storetype PKCS12 \
      -storepass:env DEFENDERS_PASSWORD -keypass:env DEFENDERS_PASSWORD \
      -alias defenders -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Defenders Test Build"
  fi
fi
"$bt/apksigner" sign --ks "$DEFENDERS_KEYSTORE" --ks-pass env:DEFENDERS_PASSWORD \
  --out out/Defenders.apk out/aligned.apk
"$bt/apksigner" verify --verbose --print-certs out/Defenders.apk
"$bt/zipalign" -c 4 out/Defenders.apk
"$bt/aapt" dump badging out/Defenders.apk
unzip -tq out/Defenders.apk
sha256sum out/Defenders.apk
