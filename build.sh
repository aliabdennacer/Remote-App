#!/bin/bash
# Builds and signs Jihaz.apk. Needs a JDK plus: aapt zipalign apksigner dalvik-exchange libandroid-23-java
# Uses jihaz.keystore if present, otherwise creates a throwaway key. Set JIHAZ_KEY_PASS to its password.
set -e; PW=${JIHAZ_KEY_PASS:-local-dev-key}; cd "$(dirname "$0")"
J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; unset _JAVA_OPTIONS JAVA_TOOL_OPTIONS
rm -rf out; mkdir -p out/gen out/cls
aapt package -f -m -J out/gen -M app/AndroidManifest.xml -S app/res -I "$J"
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$J" -d out/cls $(find app/java app/third_party out/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/cls
aapt package -f -M app/AndroidManifest.xml -S app/res -A app/assets -I "$J" -F out/u.apk
(cd out && aapt add u.apk classes.dex >/dev/null); zipalign -f 4 out/u.apk out/a.apk
[ -f jihaz.keystore ] || keytool -genkeypair -keystore jihaz.keystore -storepass "$PW" -alias jihaz -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Jihaz" 2>/dev/null
apksigner sign --ks jihaz.keystore --ks-pass pass:"$PW" --out Jihaz.apk out/a.apk
apksigner verify --print-certs Jihaz.apk | head -2; ls -la Jihaz.apk
