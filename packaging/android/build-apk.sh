#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-/opt/android-sdk}"
AAPT2="${AAPT2:-/usr/lib/android-sdk/build-tools/debian/aapt2}"
BT="$SDK/build-tools/34.0.0"
PLATFORM="$SDK/platforms/android-34/android.jar"
OUT="$ROOT/dist/android"
WORK="$OUT/work"
rm -rf "$WORK" "$OUT/ogrenci-hayati-debug.apk" "$OUT/ogrenci-hayati-unsigned.apk" "$ROOT/ogrenci-hayati-debug.apk"
mkdir -p "$WORK/classes" "$WORK/dex" "$WORK/res" "$WORK/assets" "$OUT"
cp "$ROOT/ogrenci-hayati-lgs.html" "$WORK/assets/index.html"
"$AAPT2" compile --dir "$ROOT/packaging/android/res" -o "$WORK/res.zip"
"$AAPT2" link --auto-add-overlay --min-sdk-version 23 --target-sdk-version 34 --version-code 2 --version-name 1.1.0 \
  -I "$PLATFORM" --manifest "$ROOT/packaging/android/AndroidManifest.xml" \
  -R "$WORK/res.zip" -o "$OUT/ogrenci-hayati-unsigned.apk"
javac -source 8 -target 8 -classpath "$PLATFORM" -d "$WORK/classes" "$ROOT/packaging/android/src/com/neh/ogrencihayati/MainActivity.java"
"$BT/d8" --min-api 23 --output "$WORK/dex" "$WORK/classes/com/neh/ogrencihayati/MainActivity.class"
cp "$WORK/dex/classes.dex" "$WORK/classes.dex"
(cd "$WORK" && zip -q -r "$OUT/ogrenci-hayati-unsigned.apk" assets classes.dex)
KEY="$OUT/debug.keystore"
if [ ! -f "$KEY" ]; then keytool -genkeypair -keystore "$KEY" -storepass android -alias androiddebugkey -keypass android -dname 'CN=Android Debug,O=Android,C=US' -keyalg RSA -keysize 2048 -validity 10000 >/dev/null 2>&1; fi
"$BT/apksigner" sign --ks "$KEY" --ks-pass pass:android --ks-key-alias androiddebugkey --key-pass pass:android \
  --out "$OUT/ogrenci-hayati-debug.apk" "$OUT/ogrenci-hayati-unsigned.apk"
"$BT/apksigner" verify --verbose "$OUT/ogrenci-hayati-debug.apk" >/dev/null
cp "$OUT/ogrenci-hayati-debug.apk" "$ROOT/ogrenci-hayati-debug.apk"
printf 'APK hazır: %s\n' "$ROOT/ogrenci-hayati-debug.apk"
