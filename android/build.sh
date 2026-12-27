#!/bin/sh
# Builds Fibfloor.apk from ../index.html, without Gradle.
# Needs: ANDROID_HOME (platforms;android-36 and build-tools;36.0.0) and JAVA_HOME (JDK 17).
set -eu
cd "$(dirname "$0")"
: "${ANDROID_HOME:=$HOME/Library/Android/sdk}"
: "${JAVA_HOME:=$(brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home}"
export JAVA_HOME PATH="$JAVA_HOME/bin:$PATH"
TOOLS="$ANDROID_HOME/build-tools/36.0.0"
JAR="$ANDROID_HOME/platforms/android-36/android.jar"
KEY="$HOME/.android/fibfloor.keystore"
rm -rf build && mkdir -p build/assets build/classes build/dex
python3 -I pack.py ../index.html build/assets
"$TOOLS/aapt2" compile --dir res -o build/res.zip
"$TOOLS/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A build/assets --version-code 3 --version-name 1.2 -o build/unsigned.apk build/res.zip
javac --release 8 -classpath "$JAR" -d build/classes java/io/github/dakidinesh/fibfloor/*.java
"$TOOLS/d8" --release --lib "$JAR" --min-api 26 --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$TOOLS/zipalign" -f 4 build/unsigned.apk build/aligned.apk
# The same key every time, so a new build installs over the old one and keeps progress.
if [ ! -f "$KEY" ]; then
  mkdir -p "$(dirname "$KEY")"
  keytool -genkeypair -keystore "$KEY" -storepass fibfloor -keypass fibfloor -alias fibfloor -keyalg RSA -keysize 2048 -validity 10000 -dname CN=Fibfloor
fi
"$TOOLS/apksigner" sign --ks "$KEY" --ks-pass pass:fibfloor --out Fibfloor.apk build/aligned.apk
"$TOOLS/apksigner" verify Fibfloor.apk && echo "Built $(pwd)/Fibfloor.apk"
