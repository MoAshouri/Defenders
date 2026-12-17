<div align="center">
  <img alt="Defenders title art" src="art/cover.png" width="228">
  <img alt="A battle in Emerald Glen" src="docs/gameplay.jpg" width="182">
</div>

# Defenders

[Download Defenders.apk](https://github.com/MoAshouri/Defenders/releases/latest/download/Defenders.apk) · [Releases and SHA-256 checksums](https://github.com/MoAshouri/Defenders/releases) · [Android build](https://github.com/MoAshouri/Defenders/actions/workflows/android.yml)

<div dir="rtl">

## شروع بازی

بازی را روی گوشی اندرویدی به حالت عمودی اجرا کن. هر سه نقشه از ابتدا باز هستند. برای بار اول «دره‌ی زمرد» را انتخاب کن. روی علامت + کنار راه بزن و یک برج از پایین صفحه انتخاب کن. می‌توانی کارت برج را هم به محل ساخت بکشی. با زدن «شروع موج» حمله آغاز می‌شود.

- توپ را کنار پیچ‌ها بساز تا چند دشمن را با هم بزند. برج یخ فرصت بیشتری برای شلیک به آن می‌دهد.
- روی برج بزن تا بردش را ببینی، ارتقای آن را بخری، اولویت هدف را عوض کنی یا با بازگشت ۷۵ درصد هزینه‌اش آن را بفروشی.
- دکمه‌ی برف همه‌ی مهاجمان را برای مدتی منجمد می‌کند. برای شهاب، اول دکمه‌ی نارنجی و بعد محل فرود را لمس کن.
- از منوی توقف می‌توانی بازی را ذخیره کنی و به صفحه‌ی اصلی بروی. زبان، صدا و موسیقی هم از همان‌جا قابل تغییر هستند.
- با رسیدن ارباب دوزخ به قلعه، نبرد تمام می‌شود. پس از پیروزی می‌توانی وارد حالت بی‌پایان شوی.

</div>

## Campaign

A single-player, offline, portrait tower defense game with Persian and English UI. The APK contains every map, sprite, sound generator and script. It has no network permission, ads or account requirements.

| Realm | Waves | Starting gold | Terrain |
| --- | ---: | ---: | --- |
| Emerald Glen | 10 | 260 | Long switchbacks |
| Frostmoon Pass | 12 | 290 | Tight frost valley |
| Emberfall Keep | 14 | 320 | Short volcanic approach |

Each battlefield has 13 tower sites. Tap a site and a card, or drag directly from the deck. Tap a tower to upgrade twice or cycle between first, strongest and last targets. Archers fire quickly, mortars break armor, frost spires slow groups, storm towers chain between enemies, and ember towers burn through armor. Move from 1× to 2× speed at any time.

Stop wolves, armored orcs, healing warlocks, goblins, golems and the Dreadlord. Pick a royal gift at milestones, then defend against endless waves after winning. Keep all 20 hearts for three stars, or at least 12 for two. Best waves, stars, preferences and one active battle stay on the device.

## Android

Download the APK from the latest release and open it on the phone. Minimum SDK 26 (Android 8.0), target SDK 35. Use a current Android System WebView. The application ID is `com.moashouri.defenders`. This is a sideloadable test build. CI generates a fresh signing key on each clean runner and never publishes private keys. Builds with different certificates require uninstalling the previous package, which clears local progress. Use a persistent private keystore for your own update channel.

## Build and test

Use Linux, JDK 17, Node.js 20+, zip, unzip and an Android SDK with platforms/android-35 and build-tools/35.0.0. Set ANDROID_HOME and run from the repository root.

```sh
node tests/simulation.cjs
bash tools/build.sh
```

The result is `out/Defenders.apk`. The shell script calls aapt2, javac, D8, zipalign and apksigner. It creates a disposable key under the ignored out directory for local tests. To sign with your own key, set DEFENDERS_KEYSTORE to an absolute keystore path and DEFENDERS_PASSWORD to its password in your environment before running the script. Use the same password for the key entry and keystore.

After a build, serve the packaged assets with `python3 -m http.server 8080 --directory out/assets --bind 127.0.0.1`. For real-browser checks, install Chrome and run the following.

```sh
npm install --no-save --ignore-scripts playwright-core@1.51.1
node tests/preview.cjs
```

- `app/assets/world.js` contains road geometry, wave schedules, economy, tower targeting and fixed-step combat.
- `app/assets/game.js` draws the canvas and handles gestures, local saves and menus.
- `app/assets/sound.js` synthesizes music and effects with Web Audio.
- `app/MainActivity.java` serves bundled assets through a local WebView origin and handles Android lifecycle events.
- `art/` contains the original generated title illustration, three maps and the transparent tower and monster atlas. The launcher crest is extracted from the atlas during packaging.
- `tests/` covers winning and losing runs, economics, save round-trips, touch controls, enemy sprites and responsive layouts. The release screenshot uses an in-engine demonstration layout.
- `device/` checks the latest published APK on an Android emulator. Run **Check installed APK** from Actions to repeat the device test.
