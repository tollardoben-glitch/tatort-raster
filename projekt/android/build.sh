#!/bin/bash
# Baut die signierte APK. Braucht: aapt zipalign apksigner dalvik-exchange libandroid-23-java, JDK
set -e; cd "$(dirname "$0")"
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar; B=$(mktemp -d); mkdir -p $B/cls $B/assets
cp ../tatort-raster.html $B/assets/index.html
javac -nowarn -source 8 -target 8 -bootclasspath $SDK -d $B/cls $(find java -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/cls
aapt package -f -M AndroidManifest.xml -S res -A $B/assets -I $SDK -F $B/a.apk
(cd $B && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 $B/a.apk $B/b.apk
if [ ! -f signing.jks ]; then (umask 077; openssl rand -hex 16 > signing-passwort.txt); keytool -genkeypair -keystore signing.jks -storepass:file signing-passwort.txt -alias tatort -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Tatort-Raster"; fi
apksigner sign --ks signing.jks --ks-pass file:signing-passwort.txt --out ../tatort-raster.apk $B/b.apk
rm -f ../tatort-raster.apk.idsig; rm -r "$B"
