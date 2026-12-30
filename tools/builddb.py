import glob,os,re,json,collections
M={'tv':'TVs Universal_TV_Remotes','ac':'ACs','fan':'Fans','box':'Cable_Boxes DVB-T TV_Tuner Streaming_Devices','proj':'Projectors','sound':'SoundBars Speakers','avr':'Audio_and_Video_Receivers CD_Players MiniDisc Multimedia Head_Units Car_Multimedia','disc':'DVD_Players Blu-Ray VCR Laserdisc','light':'LED_Lighting','heat':'Heaters Fireplaces','air':'Air_Purifiers Humidifiers Dust_Collectors','vac':'Vacuum_Cleaners Window_cleaners','screen':'Monitors Digital_Signs Touchscreen_Displays Whiteboards Picture_Frames Videoconferencing','cam':'Cameras CCTV','switch':'Converters KVM KVMs Computers','other':'Toys Clocks Miscellaneous Consoles Bidet SuperSonic'}
D={d:k for k,v in M.items() for d in v.split()}
PR={'NEC':'N','NECext':'X','NEC42':'F','Samsung32':'S','RC5':'5','RC5X':'6','RC6':'7','SIRC':'a','SIRC15':'b','SIRC20':'c','Kaseikyo':'K','RCA':'R','Pioneer':'P'}
FIX={'gree':'Gree','general electric':'GE','ge':'GE','brandunknown':'Generic','brand unknown':'Generic','unknown':'Generic','insigna':'Insignia','onn lighting':'onn','hotels':'Generic','telecontrole':'Generic','remotesreplaced':'Generic','user created':'Generic','ehp':'Generic','unknown brand':'Generic','maytag':'Maytag','continentaledison':'Continental Edison','montgomeryward':'Montgomery Ward','blackanddecker':'Black & Decker','black and decker':'Black & Decker','panasonic':'Panasonic','xiaomi':'Xiaomi','directv':'DirecTV'}
def brand(s):
    s=s.replace('_',' ').strip();s=re.sub(r'\.ir$','',s);return FIX.get(s.lower(),s)
canon={}
out=collections.defaultdict(list);skip=collections.Counter()
for f in sorted(glob.glob('data/flipper/*/**/*.ir',recursive=True)):
    q=f.split('/')[2:]
    if q[0] not in D: skip[q[0]]+=1;continue
    if 'Experimental_unlock' in f: continue
    b=brand(q[1]) if len(q)>2 else ('Generic')
    b=canon.setdefault(re.sub(r'\W','',b.lower()),b)
    m=q[-1][:-3].replace('_',' ');m2=re.sub('^'+re.escape(b)+r'\s*','',m,flags=re.I).strip(' -') or m
    keys=[];cur={}
    def flush():
        if not cur.get('name'):return
        try:
            if cur.get('type')=='parsed':
                p=PR.get(cur.get('protocol'))
                if not p: skip['proto '+str(cur.get('protocol'))]+=1;return
                h=lambda s:int.from_bytes(bytes(int(x,16) for x in s.split()),'little')
                c=p+format(h(cur['address']),'x')+'.'+format(h(cur['command']),'x')
            else:
                d=[int(x) for x in cur['data'].split()]
                if len(d)%2==0:d=d[:-1]
                t=0;n=0
                for i,x in enumerate(d):
                    t+=x
                    if t>1900000:break
                    n=i+1
                if n%2==0:n-=1
                if n<5:skip['short']+=1;return
                d=d[:n]
                if len(d)<3 or min(d)<=0:skip['raw']+=1;return
                fr=int(float(cur.get('frequency','38000')))
                if not 20000<=fr<=60000: fr=38000;skip['freqfix']+=1
                c='r%d,%s'%(fr,','.join(map(str,d)))
            keys.append([cur['name'].replace('_',' ').strip(),c])
        except Exception as e: skip['err '+type(e).__name__]+=1
    for l in open(f,encoding='utf-8',errors='replace'):
        l=l.strip()
        if l.startswith('#') or ':' not in l:continue
        k,v=l.split(':',1);k=k.strip();v=v.strip()
        if k=='name':flush();cur={'name':v}
        elif k in('type','protocol','address','command','frequency','data'):cur[k]=v
    flush();cur={}
    if keys: out[D[q[0]]].append({'b':b,'m':m2[:60],'k':keys})
    else: skip['empty']+=1
os.makedirs('app/assets/db',exist_ok=True);idx={}
for c,r in out.items():
    json.dump(r,open(f'app/assets/db/{c}.json','w'),separators=(',',':'),ensure_ascii=False)
    n=collections.Counter(x['b'] for x in r);idx[c]=[[b,n[b]] for b in sorted(n,key=str.lower)]
json.dump(idx,open('app/assets/db/index.json','w'),separators=(',',':'),ensure_ascii=False)
print({c:(len(r),len(idx[c])) for c,r in out.items()},sum(len(r) for r in out.values()),len(canon),sum(len(x['k']) for r in out.values() for x in r));print(skip)
