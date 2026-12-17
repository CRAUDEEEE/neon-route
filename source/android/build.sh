#!/bin/sh
set -e
BT=/tmp/and/bt36/android-16; AJ=/tmp/and/android-34/android.jar; cd /tmp/apk
# html do APK = jogo publicado (com hashes) + ponte do controle
python3 - <<'PY'
s=open('/home/user/rota/dist-apk/index.html').read();i=s.index('<head>')+6;j=s.index('</style>',i)+8;shim=s[i:j]
f=open('/mnt/project-files/rota-neon/full/index.html').read();k=f.index('<head>')+6
open('/tmp/apk/assets/index.html','w').write(f[:k]+shim+f[k:])
PY
rm -rf out && mkdir -p out/c out/cls
$BT/aapt2 compile --dir res -o out/c/res.zip
$BT/aapt2 link -o out/base.apk -I $AJ --manifest AndroidManifest.xml -A assets out/c/res.zip --min-sdk-version 24 --target-sdk-version 34 --version-code ${VC:-1} --version-name ${VN:-1.0}
javac -source 8 -target 8 -g:none -bootclasspath $AJ -classpath $AJ -d out/cls src/com/rotaneon/game/MainActivity.java 2>&1 | grep -v "warning\|^Note" || true
$BT/d8 --lib $AJ --min-api 24 --output out $(find out/cls -name '*.class')
cd out && cp base.apk unsigned.apk && zip -q -j unsigned.apk classes.dex && cd ..
$BT/zipalign -f -p 4 out/unsigned.apk out/aligned.apk
[ -f rotaneon.jks ] || keytool -genkeypair -keystore rotaneon.jks -alias rotaneon -keyalg RSA -keysize 2048 -validity 10000 -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=Rota Neon" >/dev/null 2>&1
$BT/apksigner sign --ks rotaneon.jks --ks-pass env:KS_PASS --key-pass env:KS_PASS --out out/Rota-Neon-Android.apk out/aligned.apk
$BT/apksigner verify --print-certs out/Rota-Neon-Android.apk | head -2
ls -la out/Rota-Neon-Android.apk
