#!/bin/sh
# ساخت APK روی اوبونتو/دبیان:
#   sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
#   sh tools/build-apk.sh
set -e
cd "$(dirname "$0")/.."
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT=dist/apk
KEY=${KEYSTORE:-$HOME/.delta-debug.keystore}
node tools/build.js
VER=$(sed -n 's/.*VERSION: *\([0-9]*\).*/\1/p' src/core.js)
rm -rf $OUT && mkdir -p $OUT/classes $OUT/assets
cp dist/delta-strike.html $OUT/assets/index.html
javac -nowarn --release 8 -classpath $JAR -d $OUT/classes android/src/ir/delta/strike/*.java
dalvik-exchange --dex --output=$OUT/classes.dex $OUT/classes
aapt package -f -M android/AndroidManifest.xml -S android/res -A $OUT/assets -I $JAR \
  --min-sdk-version 24 --target-sdk-version 34 --version-code $VER --version-name 0.$VER -F $OUT/unsigned.apk
(cd $OUT && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 $OUT/unsigned.apk $OUT/aligned.apk
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass android -keypass android -alias delta \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Delta Strike"
apksigner sign --ks "$KEY" --ks-pass pass:android --out dist/DeltaStrike.apk $OUT/aligned.apk
rm -rf $OUT dist/DeltaStrike.apk.idsig
echo dist/DeltaStrike.apk
