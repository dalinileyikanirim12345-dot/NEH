#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-/opt/android-sdk}}"
BT="$SDK/build-tools/34.0.0"
AAPT2="${AAPT2:-$BT/aapt2}"
PLATFORM="$SDK/platforms/android-34/android.jar"
OUT="$ROOT/dist/android"
WORK="$OUT/work"
rm -rf "$WORK" "$OUT/ogrenci-hayati-debug.apk" "$OUT/ogrenci-hayati-unsigned.apk" "$ROOT/ogrenci-hayati-debug.apk"
mkdir -p "$WORK/classes" "$WORK/dex" "$WORK/res" "$WORK/assets" "$OUT"
if [ ! -f "$ROOT/dist/public/index.html" ]; then
  echo "Önce VITE_BASE_PATH=./ pnpm build:static çalıştırılmalı." >&2
  exit 1
fi
MODEL="$ROOT/dist/public/models/Qwen3_1.7B.litertlm"
MODEL_SHA256="53f248c53e44605f6df2f950bc2de91dd971beaa1f02bda07d32d8c935a18f42"
if [ ! -f "$MODEL" ] || [ "$(stat -c %s "$MODEL")" -ne 1754890240 ]; then
  echo "Qwen3-1.7B INT8 (1.75 GB) model dosyası yok veya eksik: $MODEL" >&2
  exit 1
fi
echo "$MODEL_SHA256  $MODEL" | sha256sum --check --status || { echo "Android model SHA-256 doğrulaması başarısız." >&2; exit 1; }
cp -R "$ROOT/dist/public/." "$WORK/assets/"
"$AAPT2" compile --dir "$ROOT/packaging/android/res" -o "$WORK/res.zip"
"$AAPT2" link --auto-add-overlay --min-sdk-version 23 --target-sdk-version 34 --version-code 2 --version-name 1.1.0 \
  -I "$PLATFORM" --manifest "$ROOT/packaging/android/AndroidManifest.xml" \
  -R "$WORK/res.zip" -o "$OUT/ogrenci-hayati-unsigned.apk"
javac -source 8 -target 8 -classpath "$PLATFORM" -d "$WORK/classes" "$ROOT/packaging/android/src/com/neh/ogrencihayati/MainActivity.java"
"$BT/d8" --min-api 23 --output "$WORK/dex" "$WORK/classes/com/neh/ogrencihayati/MainActivity.class"
cp "$WORK/dex/classes.dex" "$WORK/classes.dex"
(cd "$WORK" && zip -q -0 -r "$OUT/ogrenci-hayati-unsigned.apk" assets classes.dex)
KEY="$OUT/debug.keystore"
if [ ! -f "$KEY" ]; then keytool -genkeypair -keystore "$KEY" -storepass android -alias androiddebugkey -keypass android -dname 'CN=Android Debug,O=Android,C=US' -keyalg RSA -keysize 2048 -validity 10000 >/dev/null 2>&1; fi
"$BT/apksigner" sign --ks "$KEY" --ks-pass pass:android --ks-key-alias androiddebugkey --key-pass pass:android \
  --out "$OUT/ogrenci-hayati-debug.apk" "$OUT/ogrenci-hayati-unsigned.apk"
"$BT/apksigner" verify --verbose "$OUT/ogrenci-hayati-debug.apk" >/dev/null
cp "$OUT/ogrenci-hayati-debug.apk" "$ROOT/ogrenci-hayati-debug.apk"
printf 'APK hazır: %s\n' "$ROOT/ogrenci-hayati-debug.apk"
