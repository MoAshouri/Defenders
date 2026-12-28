# Royal Store

نسخهٔ مستقیم ۳.۴.۰۹ را روی ۳.۳.۳۵ نصب کنید تا پیشرفت قبلی حفظ شود. برای فروش واقعی، کلید عمومی پرداخت همان برنامه را از هر فروشگاه جداگانه بگیرید. این کلید ارتباطی با فایل خصوصی امضای اندروید ندارد. یازده محصول دائمی و غیرمصرفی زیر را با همین شناسه‌ها ثبت کنید. قیمت از فروشگاه خوانده می‌شود.

| Product ID | عنوان | Effect |
| --- | --- | --- |
| `founders_banner` | نشان بنیان‌گذار | Gold banner on home and keeps |
| `aurora_heroes` | شفق قطبی | Aurora skin for eight heroes |
| `ember_towers` | آتش سلطنتی | Copper finish on all towers |
| `royal_court` | دربار زرین | Gilded wings and seals on constructed town buildings |
| `pass_yule` | شب کریسمس | Permanent Christmas pass |
| `pass_nowruz` | شکوفه‌های نوروز | Permanent Nowruz pass |
| `pass_sun` | جشن آفتاب | Permanent Solstice pass |
| `pass_moon` | ماه هالووین | Permanent Halloween pass |
| `royal_bundle` | گنجینهٔ سلطنتی | Four original skins together |
| `supporter_pack` | حامی قلمرو | Winged commander frame with a crown |
| `season_bundle` | سال افسانه‌ها | All four passes and their legendary chapters |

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
