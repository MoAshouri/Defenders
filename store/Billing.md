# Royal Store

نسخهٔ مستقیم ۳.۶.۰۹ را روی ۳.۴.۰۹ نصب کنید تا پیشرفت قبلی حفظ شود. برای فروش واقعی، کلید عمومی پرداخت همان برنامه را از هر فروشگاه جداگانه بگیرید. این کلید ارتباطی با فایل خصوصی امضای اندروید ندارد. شانزده محصول دائمی و غیرمصرفی زیر را با همین شناسه‌ها ثبت کنید. قیمت از فروشگاه خوانده می‌شود.

| Product ID | عنوان | Effect |
| --- | --- | --- |
| `founders_banner` | نشان بنیان‌گذار | Gold banner on home and keeps |
| `aurora_heroes` | شفق قطبی | Aurora skin for sixteen heroes |
| `ember_towers` | آتش سلطنتی | Copper finish on all towers |
| `royal_court` | دربار زرین | Gilded wings and seals on constructed town buildings |
| `pass_yule` | شب کریسمس | Permanent Christmas pass |
| `pass_nowruz` | شکوفه‌های نوروز | Permanent Nowruz pass |
| `pass_sun` | جشن آفتاب | Permanent Solstice pass |
| `pass_moon` | ماه هالووین | Permanent Halloween pass |
| `royal_bundle` | گنجینهٔ سلطنتی | Four original skins together |
| `supporter_pack` | حامی قلمرو | Winged commander frame with a crown |
| `season_bundle` | سال افسانه‌ها | All four passes and their legendary chapters |
| `hero_epic` | گارد سرخ | All 16 Epic outfits, also earned per hero in chapter three |
| `hero_legendary` | سپاه آسمان | All 16 Legendary outfits, also earned individually at level 60 |
| `hero_voices` | فریاد نبرد | 16 synthesized English ultimate calls, also earned in chapter two |
| `hero_fx` | مهر ستارگان | 16 ultimate effects, also earned per hero by winning a duo battle |
| `hero_saga` | پس‌گفتارها | All epilogues after their core stories, also available individually for 24 shards |

The hero packs provide account-wide access on receipt restoration. Free progress is stored separately for each hero on this device. A fully earned pack is blocked from checkout. A partially earned pack displays the amount earned and the full price. Confirm product IDs, prices, test purchases and restoration in each vendor’s test channel before publication.

The UI suppresses a bundle purchase when even one component is owned. The store must supply all comparable prices, in micros and the same currency, before a percentage saving appears. Shard cosmetics, pets and earned tier keepsakes have no marketplace identifiers. The direct build can spend shards and has no payment bridge.

Individual seasonal premium tracks appear in Profile → Battle pass. Each product enables the premium rewards and three Legendary story variants for its matching season only. The store supplies the localized price.

## Build channels

The default build is direct and has no billing permission or billing configuration. Both store builds use the Android billing v3 Binder contract. The manifest includes only the selected store. Use a single-line Base64 X.509 RSA public key from the appropriate developer account. Use the original release signing identity and a version code above the last release. Keep all private signing materials outside the checkout. Build one channel at a time and copy its APK before starting the next.

```sh
: "${DEFENDERS_KEYSTORE:?release keystore path required}"
: "${DEFENDERS_PASSWORD:?supply through the local signing environment}"
export DEFENDERS_KEYSTORE DEFENDERS_PASSWORD
MARKET=bazaar MARKET_PUBLIC_KEY="$BAZAAR_PUBLIC_KEY" bash tools/build.sh
cp out/Defenders.apk out/Defenders-Bazaar.apk
MARKET=myket MARKET_PUBLIC_KEY="$MYKET_PUBLIC_KEY" bash tools/build.sh
cp out/Defenders.apk out/Defenders-Myket.apk
```

## Before enabling sales

Use the marketplace test account on an Android device with the corresponding store installed. Check product names and prices, purchase, cancellation, restoration on a fresh profile, declined payment, interruption during checkout and an offline restart. Only a successful query of signed owned items can grant access. Failed queries preserve the last verified inventory on the device. No consumables or transfers between marketplaces are supported. Local checks cannot provide server-backed fraud protection. The v3 binding depends on a compatible installed store. Live billing and store approval require separate verification.

References: [Bazaar](https://github.com/cafebazaar/Poolakey) · [Myket](https://github.com/myketstore/myket-billing-client)
