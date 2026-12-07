# froggy

Froggy Summit — 100-level frog climbing game (web + Android app with live OTA updates).

## Two index files

| File | Where it runs | Buttons |
|------|---------------|---------|
| `index.html` | Website (`https://froggy.somatium.cc.cd/`) | **📱 DOWNLOAD APK** |
| `ota/index.html` | Live Android app (shipped in `updates/bundle-*.zip`) | **🎉 INVITE FRIEND · +🪙500** (no download button) |

- `ota/index.html` + `ota/ota.js` are the source of the OTA bundle. The app checks
  `updates/latest.json` and swaps in the newer bundle automatically.
- `app-release.apk` is what the website's download button serves.

## Invite friends — 500 coins per download

1. In the app menu, tap **🎉 INVITE FRIEND** to get your 6-character code and share
   link: `https://froggy.somatium.cc.cd/?ref=CODE`.
2. When a friend opens that link and taps **📱 DOWNLOAD APK** on the website, a row is
   written to the Supabase `referrals` table (`reward = 500`, one per friend device).
3. Your app polls for unclaimed rows every 30 seconds, credits **🪙 500 per download**
   to your coin balance, and marks them claimed.

Backend: Supabase project `qobptakyzvqptweubrfi`, table `public.referrals`, client uses
the publishable key embedded in both index files.

## Releasing an OTA update

```bash
# 1. edit ota/index.html (and ota/ota.js if needed)
cd ota && zip -X -9 ../updates/bundle-x.y.z.zip index.html ota.js && cd ..
sha256sum updates/bundle-x.y.z.zip   # 2. checksum
# 3. update updates/latest.json: version, url, checksum, notes
```

The app downloads the new bundle on next launch; if it fails to boot, the native
watchdog rolls back to the last healthy bundle.
