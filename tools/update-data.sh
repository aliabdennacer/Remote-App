#!/bin/bash
# Rebuilds the remote database and the AC tables from their upstream projects. Run from the repo root.
set -e; mkdir -p data build/ac build/o
[ -d data/flipper ] || git clone --depth 1 https://github.com/Lucaslhm/Flipper-IRDB data/flipper
[ -d data/esp ] || git clone --depth 1 https://github.com/crankyoldgit/IRremoteESP8266 data/esp
python3 tools/builddb.py
rm -rf build/src; cp -r data/esp/src build/src; cp data/esp/test/IRsend_test.h data/esp/test/IRrecv_test.h build/src/
python3 - <<'P'
p='build/src/IRsend_test.h';s=open(p).read()
s=s.replace('class IRsendTest :','extern std::vector<uint32_t> G; extern uint32_t GF; static uint32_t _IRsendF=0; inline void gm(bool m,uint32_t u){ if(!u)return; if(m&&_IRsendF)GF=_IRsendF; bool last=G.size()&1; if(m==last&&G.size())G.back()+=u; else if(!m&&G.empty())return; else G.push_back(u);}\nclass IRsendTest :',1)
s=s.replace('#include <string>','#include <string>\n#include <vector>',1)
s=s.replace('uint16_t mark(uint16_t usec) {\n','uint16_t mark(uint16_t usec) {\n    _IRsendF=_freq_unittest; gm(true,usec);\n',1)
s=s.replace('void space(uint32_t time) {\n','void space(uint32_t time) {\n    gm(false,time);\n',1)
open(p,'w').write(s)
P
F="-std=gnu++11 -O1 -w -DUNIT_TEST -D_IR_LOCALE_=en-AU -Ibuild/src -include vector"
ls build/src/*.cpp | xargs -P4 -I{} sh -c "g++ $F -c {} -o build/o/\$(basename {} .cpp).o"
g++ $F tools/gen.cpp build/o/*.o -o build/gen
build/gen; rm -f build/ac/YORK.txt; mkdir -p app/assets/acdb; cp build/ac/*.txt app/assets/acdb/
python3 tools/verify.py   # compares generated AC signals with real recordings (needs numpy)
