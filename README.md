<div align="center">
  <img alt="Defenders" src="store/feature.jpg" width="680"><br>
  <img alt="Jade Forest campaign" src="docs/atlas.jpg" width="182">
  <img alt="Nightfall" src="docs/gameplay.jpg" width="182">
  <img alt="Shattered Crown" src="docs/crown.jpg" width="182">
</div>

# Defenders 2.0 • Shattered Crown

[Download Defenders.apk](https://github.com/MoAshouri/Defenders/releases/latest/download/Defenders.apk) · [Releases and SHA-256 checksums](https://github.com/MoAshouri/Defenders/releases) · [Android build](https://github.com/MoAshouri/Defenders/actions/workflows/android.yml)

<div dir="rtl">

## شروع بازی

بازی را روی گوشی اندرویدی به حالت عمودی اجرا کن. هر ۲۳ مرحله از ابتدا باز است. با دکمه‌های شماره‌دار یا کشیدن صفحه بین شش سرزمین حرکت کن. برای امتحان کردن سه جاده و دو قلعه، سرزمین ششم و مرحله‌ی ۲۳ «تاج شکسته» را انتخاب کن. مراقب هر دو قلعه باش، چون سقوط هرکدام به شکست منجر می‌شود. برای بار اول «دره‌ی زمرد» را انتخاب کن. روی علامت + کنار راه بزن و یک برج از پایین صفحه انتخاب کن. می‌توانی کارت برج را هم به محل ساخت بکشی. با زدن «شروع موج» حمله آغاز می‌شود.

- توپ را کنار پیچ‌ها بساز تا چند دشمن را با هم بزند. برج یخ فرصت بیشتری برای شلیک به آن می‌دهد.
- روی برج بزن تا بردش را ببینی، ارتقای آن را بخری، اولویت هدف را عوض کنی یا با بازگشت ۷۵ درصد هزینه‌اش آن را بفروشی.
- دکمه‌ی برف همه‌ی مهاجمان را برای مدتی منجمد می‌کند. برای شهاب، اول دکمه‌ی نارنجی و بعد محل فرود را لمس کن.
- از منوی توقف می‌توانی بازی را ذخیره کنی و به صفحه‌ی اصلی بروی. زبان، صدا و موسیقی هم از همان‌جا قابل تغییر هستند.
- با رسیدن ارباب دوزخ به قلعه، نبرد تمام می‌شود. پس از پیروزی می‌توانی وارد حالت بی‌پایان شوی.

</div>

[سیاست حریم خصوصی](PRIVACY.md) · [راهنمای ناشر](store/Readme-FA.txt)

## Campaign

A single-player, offline, portrait tower defense game with Persian and English UI. The APK contains every map, sprite, sound generator and script. It has no network permission, ads or account requirements.

| Realm | Stages | Campaign waves |
| --- | ---: | ---: |
| The Crownlands | 1–3 | 36 |
| Jade Forest | 4–7 | 44 |
| Lost Empire | 8–11 | 48 |
| Coral Isles | 12–15 | 50 |
| Nightfall | 16–19 | 54 |
| Sky Citadel | 20–23 | 55 |

The 23 battlefields have 287 campaign waves. Ten of the new battles have two routes and ten have three. Eleven defend two independent castles. Each route has a fixed destination. Junctions create overlapping fields of fire, and targeting prioritizes remaining distance to a gate across all routes. Clearing a battlefield unlocks endless play for that run.

Tap a site and a card, or drag directly from the deck. Tap a tower to upgrade twice or cycle between first, strongest and last targets. Archers fire quickly, mortars break armor, frost spires slow groups, storm towers chain between enemies, and ember towers burn through armor. Move from 1× to 2× speed at any time.

Stop wolves, armored orcs, healing warlocks, goblins, golems and the Dreadlord. Pick a royal gift at milestones, then defend against endless waves after winning. Keep all 20 hearts for three stars, or at least 12 for two. Best waves, stars, preferences and one active battle stay on the device.

## Android

Download the APK from the latest release and open it on the phone. Minimum SDK 26 (Android 8.0), target SDK 35. Use a current Android System WebView. The application ID is `com.moashouri.defenders`. The store release has version code 200. Uninstalling an older test APK is necessary when its certificate differs, and removes local progress. Store updates must use the same release certificate and a higher version code.

SHA-256 of the public certificate

```
52604f6e2d473c577039866209a707f4b468ac39611a314788fcd26c54152aab
```

The signing key stays outside this repository. The build workflow prepares an unsigned, aligned APK. The device workflow checks the 2.0.0 release hash and certificate, installs the file on an Android 14 emulator, disables networking and plays both a classic and a three-route battlefield. The one-time binary patch in `release/` contains the public signing differences for the exact archived 2.0.0 build only. Download the signed APK from Releases to repeat the device test. A new build requires a new signature from the private keystore.

## Build and test

Use Linux, JDK 17, Node.js 20+, zip, unzip and an Android SDK with platforms/android-35 and build-tools/35.0.0. Set ANDROID_HOME and run from the repository root.

```sh
node tests/simulation.cjs
bash tools/build.sh
```

The result is `out/Defenders.apk`. The shell script calls aapt2, javac, D8, zipalign and apksigner. It creates a disposable key under the ignored out directory for local tests. To create an unsigned package, use `UNSIGNED_ONLY=1 bash tools/build.sh`. Pick the next version code with the VERSION_CODE environment variable. To sign locally with your own key, set DEFENDERS_KEYSTORE to an absolute keystore path and DEFENDERS_PASSWORD to its password in your environment before running the script. Use the same password for the key entry and keystore.

After a build, serve the packaged assets with `python3 -m http.server 8080 --directory out/assets --bind 127.0.0.1`. For real-browser checks, install Chrome and run the following.

```sh
npm install --no-save --ignore-scripts playwright-core@1.51.1
node tests/preview.cjs
```

- `app/assets/world.js` contains road geometry, wave schedules, economy, tower targeting and fixed-step combat.
- `app/assets/game.js` draws the canvas and handles gestures, local saves and menus.
- `app/assets/sound.js` plays the bundled original score and synthesizes effects with Web Audio. The editable composition is in `tools/score.py`.
- `app/MainActivity.java` serves bundled assets through a local WebView origin and handles Android lifecycle events.
- `art/` contains the original generated title illustration, launcher icon, terrain art and transparent tower and monster atlas.
- `app/assets/terrain.js` bakes new roads, gates and keep art directly from lane geometry. `atlas.js` renders the chapter selector.
- `tests/` covers winning and losing runs, economics, save round-trips, touch controls, enemy sprites and responsive layouts. The eight store captures use scripted play with the normal gold and upgrade rules.
- `device/` checks the published 2.0.0 APK on an Android emulator. Run **Check installed APK** from Actions to repeat the device test.
