#!/bin/bash
# Tests Wi-Fi TV control against simulated TVs. Run from the repo root.
# Needs: pip install androidtvremote2 websockets cryptography pyopenssl; apt install libandroid-json-org-java
set -e; mkdir -p build/tvcls; J=/usr/share/java/json-android.jar
javac -nowarn -Xlint:-options -d build/tvcls -cp $J app/java/com/ali/jihaz/{Cert,Ws,TvLink,TvScan}.java tools/tvtest/TvTest.java
python3 tools/tvtest/fake_tvs.py > build/ready 2>build/tv.err & S=$!; trap "kill $S" EXIT
for i in $(seq 30); do grep -q ready build/ready && break; sleep .3; done
java -cp build/tvcls:$J com.ali.jihaz.TvTest; echo; cat build/tv.log
