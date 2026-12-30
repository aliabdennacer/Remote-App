# Walks through the app's screens with a stand-in for the Android side. Run from the repo root; needs playwright.
from playwright.sync_api import sync_playwright
import os,json,zlib,base64,shutil,sys
R=os.getcwd();A=R+'/app/assets/';OUT=R+'/build/shots';shutil.rmtree(R+'/build/qr',ignore_errors=True)
for d in(OUT,R+'/build/qr'):os.makedirs(d,exist_ok=True)
files={f'{d}/{f}':open(A+d+'/'+f).read() for d in('db','acdb') for f in os.listdir(A+d)}
STUB='window.LOG=[];var F='+json.dumps(files)+''';window.Native={hasIr:()=>true,tx:(f,c)=>LOG.push(["tx",f,c]),asset:p=>F[p],load:k=>localStorage.s||"",save:(k,v)=>{localStorage.s=v},locale:()=>"en",vibrate:()=>{},volKeys:o=>{window._vk=o},bars:()=>{},setTimer:(...a)=>LOG.push(["timer",...a]),cancelTimer:i=>LOG.push(["cancel",i]),widget:j=>LOG.push(["widget",j]),importFile:()=>{},exportFile:(n,t)=>LOG.push(["export",n,t]),
maker:()=>"Xiaomi",tvScan:()=>setTimeout(()=>onTvs([{k:"atv",ip:"192.168.1.20",name:"Living room TV"},{k:"samsung",ip:"192.168.1.31",name:"Samsung Q80"}]),200),tvPair:(...a)=>{LOG.push(["pair",...a]);setTimeout(()=>onPair(a[1]=="atv"?"code":"ok"),300)},tvCode:c=>setTimeout(()=>onPair(c=="A1B2C3"?"ok":"wrong"),100),tvForget:i=>LOG.push(["forget",i]),schedules:j=>LOG.push(["sched",j]),fired:()=>JSON.stringify(window._f||{}),listen:(l,p)=>LOG.push(["listen",l]),pin:o=>LOG.push(["pin",o]),scan:()=>LOG.push(["scan"]),zip:t=>_zip(t),unzip:t=>_unz(t)};'''
def zp(t):c=zlib.compressobj(9,8,-15);return base64.b64encode(c.compress(t.encode())+c.flush()).decode()
def ok(c,m):
    print('ok  ' if c else 'FAIL',m)
    if not c:sys.exit(1)
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':390,'height':844});pg=cx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    # zip must answer immediately, as the Android bridge does, so it runs in the page with precomputed results
    open('build/stub.js','w').write(STUB+'window.Z={};window.U={};function _zip(t){if(!Z[t])throw "zip "+t;return Z[t]}function _unz(t){return U[t]||""}');pg.add_init_script(path='build/stub.js')
    pg.goto('file://'+A+'index.html');pg.wait_for_timeout(300);E=pg.evaluate;pg.set_default_timeout(5000);c=lambda t:pg.locator('button,.cta',has_text=t).first.click()
    def shot(n):pg.wait_for_timeout(200);pg.screenshot(path=f'{OUT}/{n}.png')
    last=lambda:E('LOG.at(-1)')
    E("""async()=>{const add=async(c,b,id,n,r)=>{const m=mk({x:(await cands(c,b))[0],b,c,i:0});S.remotes.push(Object.assign(m,{id,name:n,room:r}))};await add('tv','Samsung','t','Samsung TV','Living room');await add('ac','LG','a','LG AC','Bedroom');save();draw()}""")
    # Wi-Fi TV
    pg.locator('.top .ib').last.click();shot('w1_add');c('Smart TV over Wi-Fi');pg.wait_for_selector('.row >> text=Living room TV');shot('w2_found');pg.locator('.row',has_text='Living room TV').click();pg.wait_for_selector('#cd');pg.fill('#cd','ffffff');c('Connect');pg.wait_for_timeout(250);ok(pg.input_value('#cd')=='','wrong TV code asks again');shot('w3_code');pg.fill('#cd','a1b2c3');E("Native.tvCode=c=>setTimeout(()=>onPair('ok'),50)");c('Connect');pg.wait_for_selector('#nm');pg.locator('#sheet .cta').click();shot('w4_remote')
    pg.locator('.dpad .ok').click();ok(last()[1]==0 and last()[2].endswith('|OK'),'Wi-Fi key '+str(last()));c('Netflix');ok(last()[2].endswith('|NETFLIX'),'Netflix key')
    E('onVol(1)');ok(last()[2].endswith('|VU'),'volume key reaches the Wi-Fi TV')
    E("back()")
    # schedule
    E("tab('timers')");c('New schedule');pg.select_option('#ds','a');pg.select_option('#as','t22');pg.fill('#ti','06:00');c('Fri');c('Sat');shot('s1_form');c('Save schedule');pg.wait_for_timeout(300);j=json.loads(last()[1]);ok(j[0]['d']==0b0011111 and j[0]['h']==6 and j[0]['on'],'schedule Sun-Thu 06:00 stored');ok(j[0]['p']==E("acT('LG2-2').then(t=>(t.get('+c2200')||t.get('c2200')).p.join(','))"),'schedule sends AC on at 22');shot('s2_list')
    E("S.remotes[1].ac.st.on=false;window._f={['fired'+S.scheds[0].id]:Date.now()};onShow()");ok(E("S.remotes[1].ac.st.on&&S.remotes[1].ac.st.t")==22,'app shows the AC as on after the schedule ran')
    pg.locator('.sch .go').click();ok(pg.input_value('#as')=='t22' and pg.input_value('#ti')=='06:00','schedule reopens for editing');E('back()')
    # voice
    E("tab('devices')");pg.locator('[aria-label="Voice command"]').click();shot('v1');c('Speak in English');ok(last()==['listen','en-US'],'English listening')
    n=E('LOG.length');E("onVoice(['turn off the air conditioner'])");pg.wait_for_timeout(200);ok(E("LOG.at(-1)[2]===undefined?0:1")and not E("S.remotes[1].ac.st.on"),'voice turns the AC off');pg.wait_for_timeout(900)
    E("onVoice(['المكيف على ثلاثة وعشرين'])");pg.wait_for_timeout(200);ok(E("S.remotes[1].ac.st.on&&S.remotes[1].ac.st.t")==23,'Arabic voice sets 23');pg.wait_for_timeout(900)
    n=E('LOG.length');E("onVoice(['turn up the volume on the Samsung'])");pg.wait_for_timeout(1300);ok(E('LOG.length')-n==3,'voice volume presses 3 times');pg.wait_for_timeout(500)
    E("onVoice(['turn on the TV'])");shot('v2_which');ok(pg.locator('#sheet .row').count()==2,'asks which TV');E('back()');E("onVoice(['blah blah'])");shot('v3_none');E('back()')
    # lock
    pg.locator('[aria-label="Child lock"]').click();shot('l1');pg.locator('#sheet .cta').click();shot('l2');ok(E("onBack()")is True and E('_vk'),'back and volume keys are held while locked');n=E('LOG.length');E('onVol(1)');ok(E('LOG.length')==n,'volume does nothing while locked')
    pg.reload();pg.wait_for_timeout(300);ok(pg.locator('#lock .hold').is_visible(),'still locked after restart')
    def unlock(right):
        bx=pg.locator('.hold').bounding_box();pg.mouse.move(bx['x']+60,bx['y']+60);pg.mouse.down();pg.wait_for_timeout(1800);pg.mouse.up();w=E("$('#lock h1').textContent").replace('Tap ','').split(', ');N=['zero','one','two','three','four','five','six','seven','eight','nine']
        shot('l3');d=[N.index(x) for x in w];d=d if right else [d[0]%9+1]
        for x in d:pg.locator(f'[data-n="{x}"]').click()
    unlock(False);ok(E('S.lock')==1,'wrong number stays locked');unlock(True);ok(E('S.lock')==0 and not pg.locator('#lock').is_visible(),'unlocks with the right numbers')
    # sharing
    def share(id):
        t=E(f"JSON.stringify([S.remotes.find(r=>r.id=='{id}')].map(r=>{{var o={{name:r.name,room:r.room,cat:r.cat,brand:r.brand}};if(r.ac)o.ac=r.ac;else if(r.wifi)o.wifi={{k:r.wifi.k,ip:r.wifi.ip}};else o.keys=r.keys;return o}}))");z=zp(t);E("([t,z])=>{Z[t]=z;U[z]=t}",[t,z]);E(f"go('share',{{rs:[S.remotes.find(r=>r.id=='{id}')]}})");return t,z
    t,z=share('a');shot('q1_ac');ok('Part' not in pg.locator('#sp').inner_text(),'an AC fits in one code');E('back()')
    # the biggest raw remote in the database, as several codes photographed one by one
    E("""async()=>{let best;for(const r of await db('ac')){const n=JSON.stringify(r.k).length;if(n<14000&&(!best||n>JSON.stringify(best.k).length))best=r}S.remotes.push({id:'big',name:'مكيف كبير',room:'المجلس',cat:'ac',brand:best.b,keys:best.k})}""")
    t,z=share('big');open('build/qr.txt','w').write(t);seen={}
    for _ in range(200):
        k=pg.locator('#sp').inner_text()
        if k not in seen:seen[k]=1;pg.locator('.qr').screenshot(path=f'build/qr/{len(seen):02}.png');
        pg.wait_for_timeout(200)
        if 'of '+str(len(seen))+'.' in k:break
    shot('q2_big');c('They don’t have the app');shot('q3_app');E('back()')
    n=E('S.remotes.length');E("z=>onScan('1'+z)",z);ok(pg.input_value('#nm')=='مكيف كبير','scanned remote is ready to save');pg.locator('#sheet .cta').click();ok(E('S.remotes.length')==n+1 and E("JSON.stringify(S.remotes.at(-1).keys)===JSON.stringify(S.remotes.find(r=>r.id=='big').keys)"),'shared remote arrives identical')
    E("""onScan('0'+encodeURIComponent(JSON.stringify([{cat:'tv',name:'<img src=x onerror=alert(1)>',keys:[['a','javascript:1'],['b','w|x|OK']]}])))""");ok(E('S.remotes.length')==n+1,'malformed code is refused')
    E("S.lang='ar';S.theme=2")
    for v,nm in(("tab('devices')",'ar1'),("tab('timers')",'ar2'),("go('kind')",'ar3'),("go('sched',{s:S.scheds[0],old:1})",'ar4')):
        E(v);shot(nm);ok(E("$('#app').scrollWidth<=$('#app').clientWidth"),nm+' fits the screen')
    ok(not errs,'no script errors '+str(errs[:3]));b.close()
