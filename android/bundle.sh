#!/bin/sh
# Builds Fibfloor.aab, the file Google Play takes, signed with the private upload key.
# Needs what build.sh needs, plus bundletool.jar (github.com/google/bundletool).
set -eu
cd "$(dirname "$0")"
: "${ANDROID_HOME:=$HOME/Library/Android/sdk}"
: "${JAVA_HOME:=$(brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home}"
: "${BUNDLETOOL:=$HOME/Library/Android/bundletool/bundletool.jar}"
export JAVA_HOME PATH="$JAVA_HOME/bin:$PATH"
KEY="$HOME/.android/fibfloor-upload.keystore"
PASS="$HOME/.android/fibfloor-upload.pass"   # never in the repository

./build.sh >/dev/null    # compiles the code and resources
VERSIONS=$(grep -o -- '--version-code [0-9]* --version-name [0-9.]*' build.sh)
"$ANDROID_HOME/build-tools/36.0.0/aapt2" link --proto-format -I "$ANDROID_HOME/platforms/android-36/android.jar" \
  --manifest AndroidManifest.xml -A build/assets $VERSIONS -o build/proto.apk build/res.zip
mkdir -p build/module/manifest build/module/dex
unzip -q build/proto.apk -d build/module
mv build/module/AndroidManifest.xml build/module/manifest/
cp build/dex/classes.dex build/module/dex/
(cd build/module && zip -qr ../base.zip .)
java -jar "$BUNDLETOOL" build-bundle --modules=build/base.zip --output=build/unsigned.aab

if [ ! -f "$KEY" ]; then
  if [ -f "$PASS" ]; then echo "$PASS exists but $KEY is missing: restore the key or remove the password file." >&2; exit 1; fi
  mkdir -p "$(dirname "$KEY")"
  (umask 077; openssl rand -hex 24 > "$PASS")
  keytool -genkeypair -keystore "$KEY" -storepass:file "$PASS" -alias upload -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Fibfloor upload"
  chmod 600 "$KEY"
fi
jarsigner -keystore "$KEY" -storepass:file "$PASS" -sigalg SHA256withRSA -digestalg SHA-256 -signedjar Fibfloor.aab build/unsigned.aab upload >/dev/null
jarsigner -verify Fibfloor.aab >/dev/null && java -jar "$BUNDLETOOL" validate --bundle=Fibfloor.aab >/dev/null && echo "Built $(pwd)/Fibfloor.aab"
