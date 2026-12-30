'use strict';
var N=window.Native||null,$=function(s){return document.querySelector(s);};
var S={lang:'',theme:0,hap:1,volk:1,twice:0,remotes:[],scenes:[],timers:[],wid:[],scheds:[],lock:0,seen:{}};
function load(){try{var t=N?N.load('state'):localStorage.getItem('jihaz');if(t)Object.assign(S,JSON.parse(t));}catch(e){}
 if(!S.lang)S.lang=(N?N.locale():navigator.language).slice(0,2)==='ar'?'ar':'en';}
function save(){var t=JSON.stringify(S);try{N?N.save('state',t):localStorage.setItem('jihaz',t);}catch(e){}}
function T(k,v){var a=TX[k],s=Array.isArray(a)?a[S.lang==='ar'?1:0]:k;if(v)for(var x in v)s=s.replace('{'+x+'}',v[x]);return s;}
function C(c){return TX.C[c][S.lang==='ar'?1:0];}
function h(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function uid(){return Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);}
var hasIr=N?N.hasIr():false,cache={};
function asset(p){if(cache[p])return Promise.resolve(cache[p]);
 if(N)return new Promise(function(r){setTimeout(function(){r(cache[p]=N.asset(p));},0);});
 return fetch(p).then(function(r){return r.text();}).then(function(t){return cache[p]=t;});}
var dbc={};function db(c){return dbc[c]?Promise.resolve(dbc[c]):asset('db/'+c+'.json').then(function(t){delete cache['db/'+c+'.json'];return dbc[c]=JSON.parse(t);});}
var tabs={};function acT(p){return tabs[p]?Promise.resolve(tabs[p]):asset('acdb/'+p+'.txt').then(function(t){return tabs[p]=new IR.AcTable(t);});}

/* icons */
var I={
power:'<path d="M12 3v9M6.3 7a8 8 0 1 0 11.4 0"/>',tv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',ac:'<rect x="2" y="4" width="20" height="9" rx="2"/><path d="M6 9.5h12M7 17v2M12 17v4M17 17v2"/>',box:'<rect x="2" y="9" width="20" height="8" rx="2"/><path d="M6 13h.01M10 13h4M12 9V4"/>',proj:'<rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="15" cy="12" r="3"/><path d="M6 12h2M6 17v3M18 17v3"/>',sound:'<rect x="2" y="9" width="20" height="7" rx="3"/><path d="M6.5 12.5h.01M17.5 12.5h.01M10 12.5h4"/>',fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10c-3-4-1-7 1-7s4 3-1 7M13.7 13c5-.6 6.600 2.500 5.600 4.200s-4.700 1.800-5.600-4.200M10.300 13c-2 4.600-5.500 4.500-6.500 2.800s.700-4.900 6.500-2.800"/>',light:'<path d="M9 18h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0V18h-7z"/>',avr:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="17" cy="12" r="2.500"/><path d="M6 10h5M6 14h3"/>',disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/>',heat:'<path d="M12 21c-4 0-6-2.600-6-5.700C6 11 10 9.500 10 4c4 2 8 6.500 8 11.300 0 3.100-2 5.700-6 5.700z"/>',air:'<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6"/>',vac:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="2.500"/><path d="M7 16h10"/>',screen:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5M8 21h8"/>',cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>','switch':'<rect x="3" y="9" width="18" height="7" rx="2"/><path d="M7 12.500h2M15 12.500h2M12 16v4M12 9V4"/>',other:'<circle cx="6" cy="6" r="2.500"/><circle cx="18" cy="6" r="2.500"/><circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="18" r="2.500"/>',
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',dots:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.500"/>',up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',mute:'<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',volup:'<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>',play:'<path d="M7 5l12 7-12 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',playpause:'<path d="M4 6l8 6-8 6zM16 6v12M20 6v12"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',wifi:'<path d="M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M10 16.500a3 3 0 0 1 4 0M12 20h.01"/>',qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',week:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="1"/>',rew:'<path d="M11 6l-7 6 7 6zM20 6l-7 6 7 6z"/>',ff:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',prev:'<path d="M18 6l-9 6 9 6zM6 6v12"/>',next:'<path d="M6 6l9 6-9 6zM18 6v12"/>',rec:'<circle cx="12" cy="12" r="6"/>',home:'<path d="M4 11l8-7 8 7v9H4z"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',ret:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 0 0-10"/>',source:'<path d="M14 4h6v16h-6M3 12h11M10 8l4 4-4 4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',scene:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',c:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/>',h:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',a:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',d:'<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>',swing:'<path d="M3 5h18M6 9l-2 10M12 9v11M18 9l2 10"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'};
I.f=I.fan;
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(I[n]||I.other)+'</svg>';}

/* infrared window: draws the real signal that was sent */
var cv=$('#wave'),last=null,raf=0;
function wave(p){last=p;cancelAnimationFrame(raf);var t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 var dpr=window.devicePixelRatio||1,W=cv.width=cv.clientWidth*dpr,H=cv.height=cv.clientHeight*dpr,g=cv.getContext('2d'),q=p.slice(0,140).map(function(x){return Math.min(x,4500);});
 var sum=q.reduce(function(a,b){return a+b;},0),col=getComputedStyle(document.documentElement).getPropertyValue('--beam'),pad=18*dpr;
 (function f(){var e=performance.now()-t0,r=still?1:Math.min(1,e/220),x=pad,k=(W-2*pad)/sum;g.clearRect(0,0,W,H);g.fillStyle=col;g.globalAlpha=e<600?1:Math.max(.35,1-(e-600)/900);
  for(var i=0;i<q.length&&x<pad+(W-2*pad)*r;i++){if(!(i&1))g.fillRect(x,H*.26,Math.max(dpr,q[i]*k),H*.48);x+=q[i]*k;}
  if(e<1700&&!still)raf=requestAnimationFrame(f);})();}
window.addEventListener('resize',function(){if(last)wave(last);});

/* sending */
var warned=0;
function sp(sig){return typeof sig.p==='string'?sig.p:sig.p.join(',');}
function tx(sig,quiet){if(!sig)return;var net=typeof sig.p==='string';if(N&&S.hap&&!quiet)N.vibrate();
 if(net){wave([600,600,900,600,1200,600,1500,600,1200,600,900,600,600]);if(N)N.tx(0,sig.p);return;}
 var p=sig.p;if(S.twice&&p.length>1){var s=p.reduce(function(a,b){return a+b;},0);if(s<900000)p=p.concat([Math.max(45000,110000-s)],p);}
 wave(sig.p);if(N&&hasIr)N.tx(sig.f,p.join(','));
 if(!hasIr&&!warned){warned=1;toast(T(N?'noir':'demo'));}}
window.onTxFail=function(net){toast(T(net?'wlost':'fail'));};
function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on');},3200);}

/* button names to roles */
var R=[['power',/^(power|pwr|poweronoff|onoff|powertoggle|togglepower|standby|poweroffon|offon|tvpower|onstandby)$/],['on',/^(poweron|on|pwron)$/],['off',/^(poweroff|off|pwroff)$/],
['vu',/^(vol(ume)?(\+|up|plus|inc)|v\+)$/],['vd',/^(vol(ume)?(-|dn|dwn|down|minus|dec)|v-)$/],['cu',/^(ch(n|an(nel)?)?(\+|up|next|plus)|p\+|prog(ram)?(\+|up))$/],['cd',/^(ch(n|an(nel)?)?(-|dn|dwn|down|prev|minus)|p-|prog(ram)?(-|dn|dwn|down))$/],
['mute',/^(mute|muting|volmute|audiomute)$/],['up',/^(arrow|cursor|nav|dpad)?up(arrow)?$/],['down',/^(arrow|cursor|nav|dpad)?(down|dn)(arrow)?$/],['left',/^(arrow|cursor|nav|dpad)?left(arrow)?$/],['right',/^(arrow|cursor|nav|dpad)?right(arrow)?$/],['ok',/^(ok|enter|select|center|okenter|enterok|selectok|confirm)$/],
['menu',/^(menu|mainmenu|setup|settings|setting)$/],['home',/^(home|smart|smarthub|smarttv)$/],['ret',/^(back|return|exit|backreturn|last)$/],['source',/^(source|input|inputs|sources|inputsource|inputselect|tvinput|tvav|avtv)$/],['info',/^(info|display|information)$/],
['play',/^play$/],['pause',/^pause$/],['playpause',/^(playpause|pauseplay)$/],['stop',/^stop$/],['rew',/^(rewind|rew|fastba|fastbackward|fastback|frwd|rwd)$/],['ff',/^(ff|fwd|forward|fastfo|fastforward|ffwd)$/],['prev',/^(prev|previous|skipback|skipprev|previoustrack)$/],['next',/^(next|skip|skipforward|skipnext|nexttrack)$/],['rec',/^(rec|record)$/],
['red',/^(red|a?red)$/],['green',/^green$/],['yellow',/^yellow$/],['blue',/^blue$/]];
function role(l){var s=l.toLowerCase().replace(/[^a-z0-9+\-]/g,'').replace(/^-|(?<=[a-z]{4})-(?=[a-z])/g,'');if(/^(num|digit|key|btn|button)?\d$/.test(s))return s.slice(-1);if(/^\d+$/.test(s))return '';for(var i=0;i<R.length;i++)if(R[i][1].test(s))return R[i][0];return '';}
function roles(keys){var o={};keys.forEach(function(k,i){var r=role(k[0]);if(r&&o[r]===undefined)o[r]=i;});return o;}
function pwKey(keys){var r=roles(keys),i=r.power!==undefined?r.power:r.off!==undefined?r.off:r.on;return i;}
function pretty(l){return l.length>3&&l===l.toUpperCase()?l[0]+l.slice(1).toLowerCase():l;}

/* AC */
var FN=['autom','low','med','high'],MN={c:'cool',h:'heat',a:'autom',d:'dry',f:'fan'};
var OEM='COOLIX MIDEA GREE-1 GREE-2 GREE-3 KELVINATOR ELECTRA_AC TCL112AC-1 TCL112AC-2 HAIER_AC HAIER_AC_YRW02 HAIER_AC160 HAIER_AC176-1 HAIER_AC176-2 KELON WHIRLPOOL_AC-2 BOSCH144 GOODWEATHER NEOCLIMA MIRAGE-1 MIRAGE-2 TOSHIBA_AC-0 TECO VESTEL_AC EUROM TROTEC TROTEC_3550 CARRIER_AC64 VOLTAS-1 AIRTON'.split(' ');
var AB={LG:'LG2-2 LG2-3 LG2-4 LG-1 LG-5',Samsung:'SAMSUNG_AC',Gree:'GREE-1 GREE-2 GREE-3 KELVINATOR',Midea:'COOLIX MIDEA BOSCH144',Panasonic:'PANASONIC_AC-1 PANASONIC_AC-2 PANASONIC_AC-3 PANASONIC_AC-4 PANASONIC_AC-5 PANASONIC_AC-6 PANASONIC_AC32',Daikin:'DAIKIN DAIKIN2 DAIKIN216 DAIKIN160 DAIKIN176 DAIKIN128 DAIKIN152 DAIKIN64 DAIKIN312',
Fujitsu:'FUJITSU_AC-1 FUJITSU_AC-2 FUJITSU_AC-3 FUJITSU_AC-4 FUJITSU_AC-5 FUJITSU_AC-6','O General':'FUJITSU_AC-1 FUJITSU_AC-2 FUJITSU_AC-3 FUJITSU_AC-4 FUJITSU_AC-5 FUJITSU_AC-6','Mitsubishi Electric':'MITSUBISHI_AC MITSUBISHI136 MITSUBISHI112','Mitsubishi Heavy':'MITSUBISHI_HEAVY_152 MITSUBISHI_HEAVY_88',Mitsubishi:'MITSUBISHI_AC MITSUBISHI136 MITSUBISHI112 MITSUBISHI_HEAVY_152 MITSUBISHI_HEAVY_88',
Toshiba:'TOSHIBA_AC-0 TOSHIBA_AC-1',Carrier:'COOLIX MIDEA CARRIER_AC64 TOSHIBA_AC-0 TOSHIBA_AC-1 GREE-1',Hisense:'KELON WHIRLPOOL_AC-2 WHIRLPOOL_AC-1',Kelon:'KELON WHIRLPOOL_AC-2',Haier:'HAIER_AC HAIER_AC_YRW02 HAIER_AC160 HAIER_AC176-1 HAIER_AC176-2',Hitachi:'HITACHI_AC344 HITACHI_AC424 HITACHI_AC264 HITACHI_AC296 HITACHI_AC1-1 HITACHI_AC1-2 HITACHI_AC',Sharp:'SHARP_AC-1 SHARP_AC-2 SHARP_AC-3 KELVINATOR',TCL:'TCL112AC-1 TCL112AC-2 TEKNOPOINT',Whirlpool:'WHIRLPOOL_AC-1 WHIRLPOOL_AC-2',
Electrolux:'ELECTRA_AC TCL112AC-1 COOLIX',Frigidaire:'ELECTRA_AC COOLIX',AUX:'ELECTRA_AC',Electra:'ELECTRA_AC',Kelvinator:'KELVINATOR',Sanyo:'SANYO_AC SANYO_AC88',Bosch:'BOSCH144',Voltas:'VOLTAS-1 VOLTAS-0',York:'COOLIX GREE-1',Airwell:'AIRWELL ELECTRA_AC',Argo:'ARGO-1 ARGO-2',Corona:'CORONA_AC',DeLonghi:'DELONGHI_AC',Eurom:'EUROM',GE:'LG-1 LG-5',Goodweather:'GOODWEATHER',Maxell:'MIRAGE-1 MIRAGE-2',Mirage:'MIRAGE-1 MIRAGE-2',Neoclima:'NEOCLIMA',Rhoss:'RHOSS',Technibel:'TECHNIBEL_AC',Teknopoint:'TEKNOPOINT TCL112AC-2',Teco:'TECO',Transcold:'TRANSCOLD',Trotec:'TROTEC TROTEC_3550 MIDEA',Truma:'TRUMA',Vestel:'VESTEL_AC',Amcor:'AMCOR',Airton:'AIRTON',Ecoclim:'ECOCLIM',Daewoo:'TCL112AC-1',Lennox:'MIDEA',Danby:'MIDEA',Comfee:'MIDEA COOLIX',Beko:'COOLIX',Tosot:'GREE-2 GREE-3 GREE-1',Osaka:'GREE-2 GREE-3',Windfree:'SAMSUNG_AC',Friedrich:'LG2-2 LG2-3','Cooper & Hunter':'GREE-1',SoleusAir:'GREE-3 NEOCLIMA',
'Super General':'','Zamil':'',Nikai:'',Geepas:'',Skyworth:'',Akai:'',Westpoint:'',Trane:'',Bompani:'',Crafft:'',Candy:'',Unionaire:'',Hoover:'',Changhong:'',Wansa:'',Aftron:'',Dora:''};
var POP={ac:['LG','Samsung','Gree','Midea','Panasonic','Daikin','O General','Carrier','Mitsubishi Electric','Toshiba','Hisense','TCL','Haier','Sharp','Hitachi','York'],tv:['Samsung','LG','Sony','TCL','Hisense','Panasonic','Toshiba','Sharp','Philips','Xiaomi','Haier'],proj:['Epson','BenQ','Optoma','ViewSonic','Xiaomi','Wanbo','Anker','Sony'],sound:['Samsung','LG','Sony','Bose','JBL','Yamaha','Polk']};
/* signal for an action on a saved remote. act: number = key index, 'off', 'on', or a full AC state */
function sigs(r,act){if(!r.ac)return Promise.resolve(r.keys[act]?IR.encode(r.keys[act][1]):null);
 return acT(r.ac.p).then(function(t){if(act==='off')return t.get('off');var s=act&&act.m?act:r.ac.st,k=t.key(s);return (act==='on'||act&&act.m)&&t.has('+'+k)?t.get('+'+k):t.get(k);});}

/* navigation */
var stack=[{v:'devices'}];
function go(v,a){stack.push(Object.assign({v:v},a));draw();}
function back(){if(S.lock)return true;closeAuto();if(!$('#sheet').hidden){hideSheet();return true;}if(stack.length>1){stack.pop();draw();return true;}if(stack[0].v!=='devices'){stack=[{v:'devices'}];draw();return true;}return false;}
window.onBack=back;
function tab(v){stack=[{v:v}];draw();}
var shareT=0;
function draw(){var c=stack[stack.length-1],dark=S.theme===2||(!S.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
 document.documentElement.className=dark?'dark':'';document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';if(N)N.bars(dark);
 $('#nav').innerHTML=[['devices','tv'],['scenes','scene'],['timers','clock'],['settings','gear']].map(function(x){return '<button data-tab="'+x[0]+'"'+(stack[0].v===x[0]?' aria-current="page"':'')+'>'+ic(x[1])+T(x[0])+'</button>';}).join('');
 $('#nav').hidden=stack.length>1;$('#app').scrollTop=0;clearInterval(shareT);if(N)N.volKeys(!!S.lock);acts={};V[c.v](c);}
var acts={},an=0;function on(f){var k='x'+(an++);acts[k]=f;return ' data-x="'+k+'"';}
function put(s){$('#app').innerHTML=s;}
function top_(t,sub,menu){return '<div class="top sub"><button class="ib flip"'+on(back)+' aria-label="'+T('back')+'">'+ic('back')+'</button><h1>'+h(t)+(sub?'<small>'+h(sub)+'</small>':'')+'</h1>'+(menu||'')+'</div>';}
function row(t,s,f,i,end){return '<button class="row"'+on(f)+'>'+(i?ic(i):'')+'<span>'+h(t)+(s?'<small>'+h(s)+'</small>':'')+'</span>'+(end||'')+'</button>';}
function sheet(s){$('#toast').classList.remove('on');$('#sheet').innerHTML='<div role="dialog">'+s+'</div>';$('#sheet').hidden=false;}
function hideSheet(){$('#sheet').hidden=true;$('#sheet').innerHTML='';}
document.addEventListener('click',function(e){if(e.target.id==='sheet')return hideSheet();var b=e.target.closest('[data-x],[data-tab]');if(!b)return;if(b.dataset.tab)return tab(b.dataset.tab);var f=acts[b.dataset.x];if(f)f(b);});
/* keys fire on touch-down and repeat while held */
var hold=0;
document.addEventListener('pointerdown',function(e){var b=e.target.closest('[data-k]');if(!b)return;clearTimeout(hold);var f=keyf[b.dataset.k];if(!f)return;if(f.tap)return;b._sx=e.clientX;b._sy=e.clientY;b._sc=$('#app').scrollTop;
 if(f.rep){f.go();var again=function(){f.go(true);hold=setTimeout(again,f.rep);};hold=setTimeout(again,450);}});
['pointerup','pointercancel','pointerleave','blur'].forEach(function(n){window.addEventListener(n,function(){clearTimeout(hold);});});
document.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;var f=keyf[b.dataset.k];if(!f)return;if(!f.rep||e.detail===0)f.go();b.classList.add('hit');setTimeout(function(){b.classList.remove('hit');},120);});
document.addEventListener('contextmenu',function(e){e.preventDefault();});
var keyf={},kn=0;function kb(f,rep){var k='k'+(kn++);keyf[k]={go:f,rep:rep||0};return ' data-k="'+k+'"';}

var V={};
V.devices=function(){
 var s='<div class="top"><h1>'+T('devices')+'</h1>'+(S.remotes.length?'<button class="ib" aria-label="'+T('lock')+'"'+on(lockSheet)+'>'+ic('lock')+'</button><button class="ib" aria-label="'+T('voice')+'"'+on(voiceSheet)+'>'+ic('mic')+'</button>':'')+'<button class="ib"'+on(function(){go('kind');})+' aria-label="'+T('add')+'">'+ic('plus')+'</button></div>';
 if(!hasIr)s+='<div class="note">'+T(N?'noir':'demo')+'</div>';
 if(!S.remotes.length)return put(s+'<div class="empty"><h1>'+T('none_t')+'</h1><p>'+T('none_p')+'</p><button class="cta"'+on(function(){go('kind');})+'>'+T('add')+'</button></div>');
 var g={};S.remotes.forEach(function(r){(g[r.room]=g[r.room]||[]).push(r);});
 for(var k in g)s+='<h2>'+h(k)+'</h2>'+g[k].map(function(r){return '<div class="dev"><button class="go"'+on(function(){go('remote',{id:r.id});})+'>'+ic(r.wifi?'wifi':r.cat)+'<span><b>'+h(r.name)+'</b><small>'+(r.ac?(r.ac.st.on?T('ison')+' '+r.ac.st.t+'°':T('off')):h(C(r.cat)))+'</small></span></button>'+
  (r.ac||pwKey(r.keys)!==undefined?'<button class="k pw" aria-label="'+T('power')+' '+h(r.name)+'"'+kb(function(){quick(r);})+'>'+ic('power')+'</button>':'')+'</div>';}).join('');
 put(s);
};
function quick(r){if(r.ac){var o=!r.ac.st.on;r.ac.st.on=o;save();sigs(r,o?'on':'off').then(tx);setTimeout(function(){if(stack[stack.length-1].v==='devices')V.devices();},160);}else sigs(r,pwKey(r.keys)).then(tx);}

/* add flow */
V.kind=function(){asset('db/index.json').then(function(t){var ix=JSON.parse(t);
 put(top_(T('kind'))+'<div class="dev"><button class="go"'+on(function(){go('wifi');})+'>'+ic('wifi')+'<span><b>'+T('wifi')+'</b><small>'+T('wifi_s')+'</small></span></button></div><div class="cats">'+Object.keys(TX.C).map(function(c){var n=ix[c].length;if(c==='ac')n=acBrands(ix).length;return '<button'+on(function(){go('brand',{c:c});})+'>'+ic(c)+'<span>'+C(c)+'<small style="display:block;font-weight:400;color:var(--soft);font-size:12px">'+T('brands',{n:n})+'</small></span></button>';}).join('')+'</div><h2></h2>'+row(T('scan'),T('scan_p'),scan,'qr')+row(T('imp'),T('imp_p'),function(){pick('ir');},'list'));});};
function acBrands(ix){var m={};ix.ac.forEach(function(b){m[b[0]]=1;});Object.keys(AB).forEach(function(b){m[b]=1;});return Object.keys(m).sort(function(a,b){return a.localeCompare(b,'en',{sensitivity:'base'});});}
V.brand=function(c){asset('db/index.json').then(function(t){var ix=JSON.parse(t),all=c.c==='ac'?acBrands(ix):ix[c.c].map(function(b){return b[0];}),pop=(POP[c.c]||[]).filter(function(b){return all.indexOf(b)>=0;});
 put(top_(C(c.c),T('brands',{n:all.length}))+'<input type="search" id="q" placeholder="'+T('search')+'" aria-label="'+T('search')+'"><div id="bl"></div>');
 function r(b){return row(b,'',function(){go('find',{c:c.c,b:b});});}
 function f(){var q=$('#q').value.trim().toLowerCase(),l=all.filter(function(b){return b.toLowerCase().replace(/[^a-z0-9 ]/g,'').indexOf(q.replace(/[^a-z0-9 ]/g,''))>=0||b.toLowerCase().indexOf(q)>=0;});
  $('#bl').innerHTML=(q?(l.length?'':'<p style="padding:18px 4px">'+T('nores')+'</p>')+l.map(r).join(''):(pop.length?'<h2>'+T('popular')+'</h2>'+pop.map(r).join('')+'<h2>'+T('allb')+'</h2>':'')+all.map(r).join(''))+row(T('nob'),T('nob_p',{c:C(c.c)}),function(){go('find',{c:c.c,b:''});},'other');}
 $('#q').oninput=f;f();});};

function cands(c,b){return db(c).then(function(l){var o=[],by={};
 if(c==='ac'){var a=b?(AB[b]||'').split(' ').filter(Boolean):[];(a.length?a:[]).concat(OEM).forEach(function(p){if(!by[p]){by[p]=1;o.push({ac:p});}});if(!b)Object.keys(AB).forEach(function(k){if(k==='Fujitsu'||k==='O General')return;AB[k].split(' ').forEach(function(p){if(p&&!by[p]){by[p]=1;o.push({ac:p});}});});
  var own=[];l.forEach(function(r){if(!b||r.b===b||(b.indexOf('Mitsubishi')===0&&r.b==='Mitsubishi')){var i=pwKey(r.k),k=r.k[i===undefined?0:i];if(!by[k[1]]){by[k[1]]=1;own.push({rs:[r],k:k});}}});
  if(a.length)o.splice.apply(o,[a.length,0].concat(own));else o=b?own.concat(o):o.concat(own);return o;}
 l.forEach(function(r){if(b&&r.b!==b)return;var i=pwKey(r.k),k=r.k[i===undefined?0:i];if(by[k[1]])by[k[1]].rs.push(r);else o.push(by[k[1]]={rs:[r],k:k});});
 o.forEach(function(x){x.rs.sort(function(p,q){return q.k.length-p.k.length;});});if(!b)o.sort(function(p,q){return q.rs.length-p.rs.length;});return o;});}
var autoT=0;function closeAuto(){clearInterval(autoT);autoT=0;}
V.find=function(c){if(!c.l){put(top_(c.b||C(c.c)));return cands(c.c,c.b).then(function(l){c.l=l;c.i=0;if(stack[stack.length-1]===c)V.find(c);});}
 var l=c.l,x=l[c.i];acts={};
 function fire(){var y=l[c.i];if(y.ac)acT(y.ac).then(function(t){tx(t.get(t.has('+c2400')?'+c2400':'c2400')||t.get('c2400'));});else tx(IR.encode(y.k[1]));}
 function step(d){c.i=Math.max(0,Math.min(l.length-1,c.i+d));V.find(c);}
 var s=top_(c.b||C(c.c),C(c.c))+'<div class="find"><p>'+T('find_p')+'</p><button class="k pw" aria-label="'+T('power')+'"'+kb(fire)+'>'+ic('power')+'</button><div class="cnt" aria-live="polite">'+T('code',{a:c.i+1,b:l.length})+'</div>'+
 '<p>'+(x.ac?T('acfull'):h(pretty(x.k[0])))+'</p>';
 if(autoT)s+='<div style="margin:14px 0"><button class="cta"'+on(function(){closeAuto();V.find(c);})+'>'+T('stop')+'</button></div><p>'+T('auto_p')+'</p>';
 else{s+='<div class="two"><button class="cta alt"'+on(function(){if(c.i===l.length-1)return toast(T('end'));step(1);fire();})+'>'+T('noreact')+'</button><button class="cta"'+on(function(){go('try',{c:c.c,b:c.b,x:l[c.i],i:0});})+'>'+T('react')+'</button></div>';
  s+='<div class="chips" style="justify-content:center">'+(c.i?'<button'+on(function(){step(-1);fire();})+'>'+T('prev')+'</button>':'')+(l.length>3?'<button'+on(function(){autoT=1;fire();autoT=setInterval(function(){if(c.i>=l.length-1){closeAuto();toast(T('end'));V.find(c);return;}step(1);fire();},1500);V.find(c);})+'>'+T('auto')+'</button>':'')+'</div></div>';
  if(c.b)s+='<h2>'+T('list')+'</h2>'+[].concat.apply([],l.map(function(y,i){return y.ac?[row(y.ac.replace(/_AC/,'').replace(/_/g,' '),T('acfull'),function(){go('try',{c:c.c,b:c.b,x:y,i:0});})]:y.rs.map(function(r,j){return row(r.m,T('keys',{n:r.k.length}),function(){go('try',{c:c.c,b:c.b,x:y,i:j});});});})).join('');}
 put(s);};
function mk(c){var x=c.x,b=c.b;if(x.ac)return {cat:'ac',brand:b,ac:{p:x.ac,st:{on:true,m:'c',t:24,f:0,s:0}}};var r=x.rs[c.i];return {cat:c.c,brand:r.b,keys:r.k.map(function(k){return k.slice();})};}
V.try=function(c){var r=c.r||(c.r=mk(c)),n=c.x.rs?c.x.rs.length:1;
 body(r,function(b){put(top_(c.b||r.brand||C(c.c),n>1?T('code',{a:c.i+1,b:n}):C(c.c))+b+'<div class="bar"><p>'+T('check')+'</p><div class="two" style="margin:0"><button class="cta alt"'+on(function(){if(c.i<n-1){c.i++;c.r=null;V.try(c);}else back();})+'>'+T('wrong')+'</button><button class="cta"'+on(function(){nameSheet(r,true);})+'>'+T('save')+'</button></div></div>');},c);};
function nameSheet(r,isNew){var rooms=T_('rooms').slice();S.remotes.forEach(function(x){if(rooms.indexOf(x.room)<0)rooms.push(x.room);});var sel=r.room||(S.remotes.length?S.remotes[S.remotes.length-1].room:rooms[0]),b=r.brand==='Generic'?'':r.brand;
 function chips(){return rooms.map(function(x){return '<button aria-pressed="'+(x===sel)+'"'+on(function(){sel=x;$('#rc').innerHTML=chips();})+'>'+h(x)+'</button>';}).join('')+'<button'+on(function(){$('#rn').hidden=false;$('#rn').focus();})+'>'+T('other')+'</button>';}
 sheet('<h1>'+T(isNew?'save':'rename')+'</h1><label class="f">'+T('name')+'<input type="text" id="nm" maxlength="40" value="'+h(r.name||((b?b+' ':'')+(r.cat==='ac'&&S.lang==='en'?'AC':C(r.cat))))+'"></label><label class="f">'+T('room')+'</label><div class="chips" id="rc">'+chips()+'</div><input type="text" id="rn" hidden style="margin-top:10px" maxlength="30" aria-label="'+T('room')+'"><div style="height:18px"></div><button class="cta"'+on(function(){
  r.name=$('#nm').value.trim()||C(r.cat);r.room=$('#rn').value.trim()||sel;if(isNew){r.id=uid();if(r.ac)r.ac.st.on=true;S.remotes.push(r);stack=[{v:'devices'},{v:'remote',id:r.id}];toast(T('saved'));}save();hideSheet();draw();})+'>'+T('save')+'</button>');}
function T_(k){return TX[k][S.lang==='ar'?1:0];}

/* remote */
V.remote=function(c){var r=S.remotes.find(function(x){return x.id===c.id;});if(!r)return tab('devices');
 var m='<button class="ib"'+on(function(){c.edit?(c.edit=0,V.remote(c)):sheet(row(T('sleep'),'',function(){hideSheet();timerSheet(r.id);},'clock')+(r.ac?'':row(T('edit'),'',function(){hideSheet();c.edit=1;V.remote(c);},'gear'))+row(T('share'),'',function(){hideSheet();go('share',{rs:[r]});},'qr')+row(T('lock'),'',function(){hideSheet();lockSheet();},'lock')+(r.wifi?row(T('wre'),'',function(){hideSheet();go('wifi',{re:r.id});},'wifi'):'')+(r.ac?row(T('towid'),T('power'),function(){hideSheet();acWid(r);},'plus'):'')+row(T('rename'),'',function(){nameSheet(r);},'home')+row(T('dele'),'',function(){confirm_(T('delq',{n:r.name}),function(){S.remotes=S.remotes.filter(function(x){return x!==r;});if(r.wifi&&N)N.tvForget(r.wifi.id);S.scheds=S.scheds.filter(function(p){return p.rid!==r.id;});pushSched();S.scenes.forEach(function(s){s.steps=s.steps.filter(function(p){return p.id!==r.id;});});save();stack=[{v:'devices'}];draw();});},'trash'));})+' aria-label="'+T(c.edit?'done':'menu')+'">'+(c.edit?'<b>'+T('done')+'</b>':ic('dots'))+'</button>';
 body(r,function(b){put(top_(r.name,r.room,m)+(c.edit?'<div class="note">'+T('editp')+'</div>':'')+'<div class="'+(c.edit?'edit':'')+'">'+b+'</div>');},c);
 if(N&&S.volk&&r.keys){var q=roles(r.keys);if(q.vu!==undefined&&q.vd!==undefined){N.volKeys(true);window.onVol=function(d){if(!S.lock)tx(IR.encode(r.keys[d>0?q.vu:q.vd][1]),true);};}}};
function confirm_(t,f){sheet('<h1>'+h(t)+'</h1><div class="two"><button class="cta alt"'+on(hideSheet)+'>'+T('cancel')+'</button><button class="cta"'+on(function(){hideSheet();f();})+'>'+T('del')+'</button></div>');}
function body(r,cb,c){r.ac?acT(r.ac.p).then(function(t){cb(acBody(r,t,c));}):cb(keyBody(r,c));}
var LBL={power:'Power',on:'on',off:'off'};
function keyBody(r,c){var ks=r.keys,q=roles(ks),used={};
 function press(i){return function(rep){if(c.edit){if(!rep)keySheet(r,i,c);return;}tx(IR.encode(ks[i][1]),rep);};}
 function a(n,rep){used[q[n]]=1;return kb(press(q[n]),c.edit?0:rep)+' aria-label="'+h(ks[q[n]][0])+'"';}
 function has(){return [].slice.call(arguments).every(function(n){return q[n]!==undefined;});}
 function key(n,icon,cls){return has(n)?'<button class="k '+(cls||'')+'"'+a(n)+'>'+(icon?ic(icon):/^\d$/.test(n)?n:h(pretty(ks[q[n]][0])))+'</button>':'';}
 var s='',hd=key('source','source')+key('power','power','pw')+(has('power')?'':key('on')+key('off','power','pw'))+key('mute','mute');
 if(hd)s+='<div class="head ltr">'+hd+'</div>';
 var d=has('up','down','left','right'),vr=has('vu','vd'),cr=has('cu','cd');
 function rock(u,l,w){return '<div class="rock"><button'+a(u,170)+'>'+ic('plus')+'</button><span>'+T(w)+'</span><button'+a(l,170)+'>'+ic('minus')+'</button></div>';}
 if(d||vr||cr)s+='<div class="mid ltr"><div>'+(vr?rock('vu','vd','vol'):'')+'</div><div>'+(d?'<div class="dpad">'+['up','left','ok','right','down'].map(function(n){return has(n)?'<button class="'+n+'"'+a(n,n==='ok'?0:200)+'>'+(n==='ok'?'OK':ic(n))+'</button>':'';}).join('')+'</div>':'')+'</div><div>'+(cr?rock('cu','cd','ch'):'')+'</div></div>';
 var nv=key('ret','ret')+key('home','home')+key('menu','menu')+key('info','info');if(nv)s+='<div class="pad g4 ltr">'+nv+'</div>';
 var md=['prev','rew','play','pause','playpause','ff','next','stop','rec'].map(function(n){return key(n,n);}).join('');if(md)s+='<div class="pad g4 ltr">'+md+'</div>';
 var cl=['red','green','yellow','blue'];if(has('red','green','yellow','blue')){var cc=['#d5324a','#2b9a57','#e2b01c','#3a6fd8'];s+='<div class="pad g4 ltr">'+cl.map(function(n,i){return '<button class="k col"'+a(n)+'><i style="background:'+cc[i]+'"></i></button>';}).join('')+'</div>';}
 if(has('1','2','3','4','5','6','7','8','9'))s+='<div class="pad g3 ltr">'+'123456789'.split('').map(function(n){return key(n,'','n');}).join('')+(has('0')?'<span></span>'+key('0','','n')+'<span></span>':'')+'</div>';
 var o=ks.map(function(k,i){return used[i]?'':'<button class="k"'+kb(press(i))+'>'+h(pretty(k[0]))+'</button>';}).join('');
 if(o)s+=(s?'<h2>'+T('more')+'</h2>':'')+'<div class="pad g3">'+o+'</div>';return s;}
function keySheet(r,i,c){var k=r.keys[i];sheet('<h1>'+h(k[0])+'</h1>'+row(T('towid'),'',function(){hideSheet();addWid(r.name+' '+pretty(k[0]),[IR.encode(k[1]),IR.encode(k[1])]);},'plus')+'<label class="f">'+T('name')+'<input type="text" id="kn" maxlength="24" value="'+h(k[0])+'"></label><div class="two"><button class="cta alt del"'+on(function(){r.keys.splice(i,1);S.scenes.forEach(function(s){s.steps=s.steps.filter(function(p){return !(p.id===r.id&&p.act===i);});s.steps.forEach(function(p){if(p.id===r.id&&p.act>i)p.act--;});});S.scheds=S.scheds.filter(function(p){return !(p.rid===r.id&&p.act===i);});S.scheds.forEach(function(p){if(p.rid===r.id&&p.act>i)p.act--;});save();pushSched();hideSheet();V.remote(c);})+'>'+T('rmkey')+'</button><button class="cta"'+on(function(){k[0]=$('#kn').value.trim()||k[0];save();hideSheet();V.remote(c);})+'>'+T('done')+'</button></div>');}
function addWid(l,ps){if(S.wid.length>=4)return toast(T('widfull'));S.wid.push({l:l,s:ps});save();pushWid();toast(T('widok'));}
function acWid(r){Promise.all([sigs(r,'on'),sigs(r,'off')]).then(function(a){addWid(r.name+' '+r.ac.st.t+'°/'+T('off'),a);});}
function pushWid(){if(N)N.widget(JSON.stringify(S.wid.map(function(w){return {l:w.l,s:w.s.map(function(x){return {f:x.f,p:sp(x)};})};})));}

function acBody(r,t,c){var s=r.ac.st,tb=!(s.m==='d'||s.m==='f');
 if(t.modes.indexOf(s.m)<0)s.m='c';s.t=Math.max(t.min,Math.min(t.max,s.t));
 function re(){if(r.id)save();if(c===stack[stack.length-1])V[c.v](c);}
 function ch(f,slow){return function(){f();re();if(s.on){clearTimeout(acBody.d);acBody.d=setTimeout(function(){tx(t.get(t.key(s)));},slow?380:0);}};}
 var o='<div class="ac'+(s.on?'':' off')+'" data-m="'+s.m+'"><div class="temp ltr"><button class="k dot" aria-label="-"'+kb(ch(function(){if(tb&&s.t>t.min)s.t--;},1))+'>'+ic('minus')+'</button><output>'+(tb?s.t+'<sup>°</sup>':'––')+'</output><button class="k dot" aria-label="+"'+kb(ch(function(){if(tb&&s.t<t.max)s.t++;},1))+'>'+ic('plus')+'</button></div>';
 if(tb){o+='<div class="scale ltr">';for(var i=t.min;i<=t.max;i++)(function(i){o+='<button aria-label="'+i+'°"'+(i===s.t?' class="on"':'')+on(ch(function(){s.t=i;},1))+'><i></i></button>';})(i);o+='</div>';}
 o+='<p class="acs">'+(s.on?(tb?T('ison'):T('notemp')):T('isoff'))+'</p><div class="head" style="justify-content:center"><button class="k pw" style="width:76px;height:76px" aria-label="'+T('power')+'"'+kb(function(){s.on=!s.on;re();var k=t.key(s);tx(s.on?t.get(t.has('+'+k)?'+'+k:k):t.get('off'));})+'>'+ic('power')+'</button></div>';
 o+='<div class="seg">'+t.modes.map(function(m){return '<button aria-pressed="'+(s.m===m)+'"'+on(ch(function(){s.m=m;}))+'>'+ic(m)+T(MN[m])+'</button>';}).join('')+'</div>';
 o+='<h2>'+T('fanspeed')+'</h2><div class="seg">'+t.fans.map(function(f){return '<button style="min-height:52px;font-size:13px" aria-pressed="'+(s.f===f)+'"'+on(ch(function(){s.f=f;}))+'>'+T(FN[f])+'</button>';}).join('')+'</div>';
 if(t.swing)o+='<button class="k wide" style="gap:10px"'+(t.swing==='state'?' aria-pressed="'+!!s.s+'"':'')+kb(function(){if(t.swing==='toggle')return tx(t.get('swt'));ch(function(){s.s=s.s?0:1;})();})+'>'+ic('swing')+T('swing')+(t.swing==='state'?' '+(s.s?T('on'):T('off')).toLowerCase():'')+'</button>';
 return o+'</div>';}

/* actions shared by scenes and timers */
function actName(p){var r=S.remotes.find(function(x){return x.id===p.id;});if(!r)return '';return p.act==='off'?T('turnoff'):p.act&&p.act.m?T('turnon',{t:p.act.t}):pretty((r.keys[p.act]||[''])[0]);}
function actOpts(r){if(r.ac)return '<option value="off">'+T('turnoff')+'</option>'+[r.ac.st.t].concat([18,20,22,23,24,25,26].filter(function(x){return x!==r.ac.st.t;})).map(function(t){return '<option value="t'+t+'">'+T('turnon',{t:t})+'</option>';}).join('');var d=pwKey(r.keys);return r.keys.map(function(k,i){return '<option value="'+i+'"'+(i===d?' selected':'')+'>'+h(pretty(k[0]))+'</option>';}).join('');}
function readAct(r,v){if(v==='off')return v;if(v[0]==='t')return Object.assign({},r.ac.st,{t:+v.slice(1),on:true});return +v;}
function devSel(id){return '<label class="f">'+T('dev')+'<select id="ds">'+S.remotes.map(function(r){return '<option value="'+r.id+'"'+(r.id===id?' selected':'')+'>'+h(r.name)+' ('+h(r.room)+')</option>';}).join('')+'</select></label><label class="f">'+T('act')+'<select id="as"></select></label>';}
function wireSel(){function f(){$('#as').innerHTML=actOpts(cur());}function cur(){return S.remotes.find(function(r){return r.id===$('#ds').value;});}$('#ds').onchange=f;f();return function(){var r=cur();return {id:r.id,act:readAct(r,$('#as').value)};};}

V.scenes=function(){var s='<div class="top"><h1>'+T('scenes')+'</h1><button class="ib" aria-label="'+T('newsc')+'"'+on(nw)+'>'+ic('plus')+'</button></div>';function nw(){if(!S.remotes.length)return toast(T('needdev'));go('scene',{s:{name:'',steps:[]}});}
 if(!S.scenes.length)return put(s+'<div class="empty"><h1>'+T('sc_t')+'</h1><p>'+T('sc_p')+'</p><button class="cta"'+on(nw)+'>'+T('newsc')+'</button></div>');
 put(s+S.scenes.map(function(x){return '<div class="dev"><button class="go"'+on(function(){go('scene',{s:JSON.parse(JSON.stringify(x)),id:x.id});})+'><span><b>'+h(x.name)+'</b><small>'+T('nsteps',{n:x.steps.length})+'</small></span></button><button class="k pw" aria-label="'+h(x.name)+'"'+kb(function(){runScene(x);})+'>'+ic('play')+'</button></div>';}).join(''));};
function runScene(x){toast(T('running',{n:x.name}));var i=0;(function n(){var p=x.steps[i++];if(!p){if(stack.length===1&&stack[0].v==='devices')draw();return;}var r=S.remotes.find(function(q){return q.id===p.id;});if(!r)return n();sigs(r,p.act).then(function(g){tx(g);if(r.ac){if(p.act==='off')r.ac.st.on=false;else r.ac.st=Object.assign({},p.act);save();}setTimeout(n,900);});})();}
V.scene=function(c){var s=c.s;put(top_(c.id?s.name:T('newsc'))+'<label class="f">'+T('name')+'<input type="text" id="sn" maxlength="30" value="'+h(s.name)+'"></label><h2>'+T('steps')+'</h2>'+s.steps.map(function(p,i){var r=S.remotes.find(function(q){return q.id===p.id;});return r?'<div class="row">'+ic(r.cat)+'<span>'+h(r.name)+'<small>'+h(actName(p))+'</small></span><button class="ib" aria-label="'+T('del')+'"'+on(function(){keep();s.steps.splice(i,1);V.scene(c);})+'>'+ic('trash')+'</button></div>':'';}).join('')+
 row(T('addstep'),'',function(){keep();sheet('<h1>'+T('addstep')+'</h1>'+devSel()+'<button class="cta"'+on(function(){s.steps.push(rd());hideSheet();V.scene(c);})+'>'+T('addstep')+'</button>');var rd=wireSel();},'plus')+
 '<div style="height:22px"></div><button class="cta"'+on(function(){keep();if(!s.steps.length)return toast(T('needstep'));s.name=s.name||T('newsc');if(c.id)S.scenes=S.scenes.map(function(x){return x.id===c.id?s:x;});else{s.id=uid();S.scenes.push(s);}save();back();})+'>'+T('savesc')+'</button>'+(c.id?'<div style="height:10px"></div><button class="cta alt del"'+on(function(){S.scenes=S.scenes.filter(function(x){return x.id!==c.id;});save();back();})+'>'+T('delsc')+'</button>':''));
 function keep(){s.name=$('#sn').value.trim();}};

function prune(){var n=Date.now(),l=S.timers.length;S.timers=S.timers.filter(function(t){if(t.at>n)return true;var r=S.remotes.find(function(q){return q.id===t.rid;});if(r&&r.ac){if(t.act==='off')r.ac.st.on=false;else if(t.act&&t.act.m)r.ac.st=t.act;}return false;});if(N){var f={};try{f=JSON.parse(N.fired());}catch(e){}S.scheds.forEach(function(p){var at=f['fired'+p.id];if(at&&at>(S.seen[p.id]||0)){S.seen[p.id]=at;l=-1;var r=S.remotes.find(function(q){return q.id===p.rid;});if(r&&r.ac){if(p.act==='off')r.ac.st.on=false;else if(p.act&&p.act.m)r.ac.st=Object.assign({},p.act);}}});}if(l!==S.timers.length)save();}
window.onShow=function(){if(S.lock)return;prune();if(stack.length===1&&$('#sheet').hidden)draw();};
V.timers=function(){prune();
 var s='<div class="top"><h1>'+T('timers')+'</h1></div>',xi=N&&/xiaomi|redmi|poco/i.test(N.maker());
 function clock(d){return d.toLocaleTimeString(S.lang==='ar'?'ar-QA':'en',{hour:'numeric',minute:'2-digit'});}
 function newS(){if(!S.remotes.length)return toast(T('needdev'));go('sched',{s:{id:Math.floor(Math.random()*1e9)+1,rid:S.remotes[0].id,act:null,d:127,h:6,m:0,on:true}});}
 s+='<h2>'+T('sched')+'</h2>'+S.scheds.map(function(p){var r=S.remotes.find(function(q){return q.id===p.rid;});if(!r)return '';var d=new Date();d.setHours(p.h,p.m,0,0);
  return '<div class="dev sch"><button class="go"'+on(function(){go('sched',{s:JSON.parse(JSON.stringify(p)),old:1});})+'>'+ic('week')+'<span><b>'+clock(d)+'</b><small>'+h(r.name)+T('comma')+h(actName({id:p.rid,act:p.act}))+'</small><small>'+dayText(p.d)+'</small></span></button><button role="switch" aria-label="'+h(r.name)+'" aria-checked="'+!!p.on+'" style="padding:12px 4px"'+on(function(){p.on=!p.on;save();pushSched();V.timers();})+'><i class="sw" style="display:block"></i></button></div>';}).join('')+row(T('newsch'),'',newS,'plus')+(S.scheds.length?'<p style="font-size:14px;padding:10px 4px">'+T('sch_p')+'</p>'+(xi?'<div class="note" style="margin-top:6px">'+T('miui')+'</div>':''):'');
 s+='<h2>'+T('tmsub')+'</h2>'+S.timers.map(function(t){return '<div class="dev"><div class="go">'+ic('clock')+'<span><b>'+h(t.n)+'</b><small>'+h(t.a)+' '+T('at',{t:clock(new Date(t.at))})+'</small></span></div><button class="ib" aria-label="'+T('del')+'"'+on(function(){if(N)N.cancelTimer(t.id);S.timers=S.timers.filter(function(x){return x!==t;});save();V.timers();})+'>'+ic('trash')+'</button></div>';}).join('')+row(T('newtm'),'',function(){timerSheet();},'plus');put(s);};
function dayText(d){if(d===127)return T('every');return T_('dn').filter(function(x,i){return d>>i&1;}).join(T('comma'));}
function pushSched(){if(!N)return;Promise.all(S.scheds.map(function(p){var r=S.remotes.find(function(q){return q.id===p.rid;});return r?sigs(r,p.act).then(function(g){return g?{id:p.id,on:!!p.on,d:p.d,h:p.h,m:p.m,f:g.f,p:sp(g)}:null;}):null;})).then(function(l){N.schedules(JSON.stringify(l.filter(Boolean)));});}
V.sched=function(c){var p=c.s,z=function(n){return (n<10?'0':'')+n;};
 put(top_(T(c.old?'sched':'newsch'))+devSel(p.rid)+'<label class="f">'+T('time')+'<input type="time" id="ti" value="'+z(p.h)+':'+z(p.m)+'"></label><h2>'+T('days')+'</h2><div class="chips" id="dc"></div><p style="font-size:14px;margin:20px 0">'+T('sch_p')+'</p><button class="cta"'+on(function(){
  if(!p.d)return toast(T('needday'));var g=rd(),t=($('#ti').value||'6:0').split(':');p.rid=g.id;p.act=g.act;p.h=+t[0];p.m=+t[1];p.on=true;S.scheds=S.scheds.filter(function(x){return x.id!==p.id;}).concat([p]).sort(function(a,b){return a.h*60+a.m-b.h*60-b.m;});save();pushSched();toast(T('schok'));back();})+'>'+T('savesch')+'</button>'+
  (c.old?'<div style="height:10px"></div><button class="cta alt del"'+on(function(){S.scheds=S.scheds.filter(function(x){return x.id!==p.id;});save();pushSched();back();})+'>'+T('delsch')+'</button>':''));
 var rd=wireSel();if(c.old){var v=p.act==='off'?'off':p.act&&p.act.m?'t'+p.act.t:String(p.act);if(!$('#as').querySelector('option[value="'+v+'"]'))$('#as').insertAdjacentHTML('beforeend','<option value="'+h(v)+'">'+h(actName({id:p.rid,act:p.act}))+'</option>');$('#as').value=v;}
 (function dd(){$('#dc').innerHTML=T_('dn').map(function(n,i){return '<button aria-pressed="'+!!(p.d>>i&1)+'"'+on(function(){p.d^=1<<i;dd();})+'>'+n+'</button>';}).join('');})();};

/* child lock */
function lockSheet(){sheet('<h1>'+T('lock')+'</h1><p style="margin-bottom:18px">'+T('lock_p')+'</p><button class="cta"'+on(function(){hideSheet();S.lock=1;save();if(N){N.pin(true);N.volKeys(true);}showLock();})+'>'+ic('lock')+T('lock')+'</button>');}
var lockT=0;
function showLock(){var e=$('#lock');if(!S.lock){e.hidden=true;e.innerHTML='';return;}e.hidden=false;clearInterval(lockT);
 e.innerHTML='<h1>'+T('locked')+'</h1><button class="hold" aria-label="'+T('holdun')+'"><span>'+ic('lock')+'</span></button><p style="color:#b1acc9">'+T('holdun')+'</p>';
 var b=e.querySelector('.hold'),t0=0;function stop(){clearInterval(lockT);b.style.setProperty('--p','0%');}
 b.onpointerdown=function(){t0=Date.now();clearInterval(lockT);lockT=setInterval(function(){var q=(Date.now()-t0)/1500;b.style.setProperty('--p',Math.min(100,q*100)+'%');if(q>=1){stop();askNum();}},30);};b.onpointerup=b.onpointercancel=b.onpointerleave=stop;}
/* a toddler can hold a button, but can't read which numbers to tap */
function askNum(){var e=$('#lock'),want=[0,0,0].map(function(){return 1+Math.floor(Math.random()*9);}),got=[],w=T_('nums');
 e.innerHTML='<h1>'+T('tapnum',{n:want.map(function(n){return w[n];}).join(T('comma'))})+'</h1><div class="num">'+[1,2,3,4,5,6,7,8,9].map(function(n){return '<button data-n="'+n+'">'+n+'</button>';}).join('')+'</div>';
 lockT=setTimeout(showLock,12000);
 e.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){got.push(+b.dataset.n);if(got[got.length-1]!==want[got.length-1])return showLock();if(got.length===3){clearTimeout(lockT);S.lock=0;save();if(N)N.pin(false);showLock();draw();}};});}

/* voice */
function voiceSheet(){sheet('<h1>'+T('voice')+'</h1><p>'+T('voice_p')+'</p><ul class="ex">'+T_('vex').map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul><button class="cta" lang="'+S.lang+'"'+on(function(){listen(S.lang);})+'>'+ic('mic')+T('speak')+'</button><div style="height:10px"></div><button class="cta alt"'+on(function(){listen(S.lang==='ar'?'en':'ar');})+'>'+ic('mic')+TX.speak[S.lang==='ar'?0:1]+'</button>');}
function listen(l){hideSheet();if(N)N.listen(l==='ar'?'ar-QA':'en-US',TX.voice[l==='ar'?1:0]);else{var t=prompt('');if(t)onVoice([t]);}}
window.onVoiceFail=function(){toast(T('vfail'));};
window.onVoice=function(l){var o=stack[stack.length-1],open=o.v==='remote'?o.id:'',best=null,said=l[0]||'';
 for(var i=0;i<l.length;i++){var g=Voice.parse(l[i],S.remotes,S.scenes,open,canonKeys);if(!g.none){best=g;said=l[i];break;}if(!best||best.none==='heard')best=g;}
 if(!best)return;
 if(best.scene)return runScene(S.scenes.find(function(s){return s.id===best.scene;}));
 if(best.choose)return sheet('<h1>'+T('vwhich')+'</h1><p>'+h(T('vheard',{t:said}))+'</p>'+best.choose.map(function(id){var r=S.remotes.find(function(x){return x.id===id;});return row(r.name,r.room,function(){hideSheet();doVoice([{id:id,a:best.a}],said);},r.wifi?'wifi':r.cat);}).join(''));
 if(best.acts)return doVoice(best.acts,said,best.skipped);
 sheet('<h1>'+(best.none==='device'?T('vdev',{c:C(best.cat)}):T(best.none==='toggle'?'vtog':best.none==='button'?'vbtn':'vnone'))+'</h1><p style="margin-bottom:16px">'+h(T('vheard',{t:said}))+'</p><button class="cta"'+on(voiceSheet)+'>'+T('voice')+'</button>');};
function canonKeys(r){var q=roles(r.keys||[]);(r.keys||[]).forEach(function(k,i){var l=k[0].toLowerCase().replace(/[^a-z]/g,'');if(l==='youtube'||l==='netflix')q[l]=i;});return q;}
function doVoice(acts,said,sk){var i=0,done=[];(function nx(){var x=acts[i++];if(!x){var o=stack[stack.length-1];if(o.v==='devices'||o.v==='remote')draw();var m=done.join(T('comma'));if(sk&&sk.length)m+='. '+T('vskip',{n:sk.map(function(id){return S.remotes.find(function(r){return r.id===id;}).name;}).join(T('comma'))});toast(m);return;}
 var r=S.remotes.find(function(q){return q.id===x.id;}),a=x.a;
 if(r.ac)return acT(r.ac.p).then(function(t){var s=r.ac.st,was=s.on;
  if(a.t==='power'){s.on=a.v==='on';}else if(a.t==='temp'){s.on=true;s.t=Math.max(t.min,Math.min(t.max,a.v));if(a.m&&t.modes.indexOf(a.m)>=0)s.m=a.m;else if(s.m==='d'||s.m==='f')s.m='c';}
  else if(a.t==='tempd'){s.on=true;s.t=Math.max(t.min,Math.min(t.max,s.t+a.v));}else if(a.t==='mode'&&t.modes.indexOf(a.v)>=0){s.on=true;s.m=a.v;}else if(a.t==='fan'&&t.fans.indexOf(a.v)>=0){s.on=true;s.f=a.v;}
  else if(a.t==='swing'&&t.swing){if(t.swing==='toggle'){tx(t.get('swt'));done.push(r.name);return nx();}s.on=true;s.s=s.s?0:1;}else{toast(T('vcant',{n:r.name}));return;}
  save();var k=t.key(s);tx(!s.on?t.get('off'):(!was||a.t==='power')&&t.has('+'+k)?t.get('+'+k):t.get(k));done.push(r.name+': '+(s.on?T('ison')+' '+s.t+'°':T('off')));setTimeout(nx,900);});
 var q=canonKeys(r),seq=[],one=function(k){if(k!==undefined)seq.push(k);};
 if(a.t==='power')one(q[a.v]!==undefined?q[a.v]:q.power);else if(a.t==='digits'){var ds=a.v.split('');if(ds.every(function(d){return q[d]!==undefined;}))ds.forEach(function(d){one(q[d]);});}
 else if(a.t==='app')one(q[a.v]);else if(a.t==='role'){var k=q[a.v];if(k===undefined&&(a.v==='play'||a.v==='pause'))k=q.playpause;for(var j=0;j<a.n;j++)one(k);}
 if(!seq.length)return toast(T('vcant',{n:r.name}));
 (function go2(){var k=seq.shift();if(k===undefined){done.push(r.name);return setTimeout(nx,600);}tx(IR.encode(r.keys[k][1]),true);setTimeout(go2,a.t==='digits'?450:260);})();})();}

/* smart TVs on Wi-Fi */
var WK=[['Power','POWER'],['Mute','MUTE'],['Source','SOURCE'],['Vol up','VU'],['Vol down','VD'],['Ch up','CU'],['Ch down','CD'],['Up','UP'],['Down','DOWN'],['Left','LEFT'],['Right','RIGHT'],['Ok','OK'],['Back','RET'],['Home','HOME'],['Menu','MENU'],['Info','INFO'],['Prev','PREV'],['Rewind','REW'],['Play','PLAY'],['Pause','PAUSE'],['Play pause','PLAYPAUSE'],['Forward','FF'],['Next','NEXT'],['Stop','STOP'],['YouTube','YOUTUBE'],['Netflix','NETFLIX'],['Settings','SETTINGS'],['Red','RED'],['Green','GREEN'],['Yellow','YELLOW'],['Blue','BLUE']].concat('1234567890'.split('').map(function(d){return [d,d];}));
var WNO={atv:'PLAY PAUSE',samsung:'PLAY PAUSE PREV NEXT YOUTUBE NETFLIX SETTINGS',lg:'PLAYPAUSE PREV NEXT SETTINGS',roku:'MENU PREV NEXT PLAY PAUSE STOP SETTINGS RED GREEN YELLOW BLUE 1 2 3 4 5 6 7 8 9 0'},WN={atv:'Google TV',samsung:'Samsung',lg:'LG',roku:'Roku'};
function wkeys(k,id){var no=WNO[k].split(' ');return WK.filter(function(x){return no.indexOf(x[1])<0;}).map(function(x){return [x[0],'w|'+id+'|'+x[1]];});}
V.wifi=function(c){function pg(b){if(stack[stack.length-1]===c)put(top_(T('wifi'),T('wifi_s'))+b);}
 if(!N)return pg('<div class="note">'+T('wdemo')+'</div>');
 var btns=function(){return '<div style="height:14px"></div>'+row(T('wagain'),'',function(){c.tv=0;V.wifi(c);},'wifi')+row(T('wman'),T('wman_p'),man,'plus');};
 function man(){sheet('<h1>'+T('wman')+'</h1><label class="f">'+T('wkind')+'<select id="wk">'+Object.keys(WN).map(function(k){return '<option value="'+k+'">'+WN[k]+'</option>';}).join('')+'</select></label><label class="f">'+T('wip')+'<input type="text" id="wi" inputmode="decimal" dir="ltr" placeholder="192.168.1.20"></label><button class="cta"'+on(function(){var ip=$('#wi').value.trim(),k=$('#wk').value;if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip))return toast(T('wman_p'));hideSheet();pair({k:k,ip:ip,name:WN[k]+' TV'});})+'>'+T('wconn')+'</button>');}
 function pair(t){c.tv=t;c.id=c.re?S.remotes.find(function(r){return r.id===c.re;}).wifi.id:uid();pg('<div class="find"><div class="spin"></div><p>'+T('wbusy')+'</p></div>');
  window.onPair=function(r){if(stack[stack.length-1]!==c){if(r==='ok'&&!c.re)N.tvForget(c.id);return;}
   if(r==='code'||r==='wrong'){if(r==='wrong')toast(T('wwrong'));if($('#cd')){$('#cd').value='';return;}pg('<label class="f">'+T('wcode')+'<input type="text" id="cd" class="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="cta"'+on(function(){var v=$('#cd').value.trim();if(!/^[0-9a-f]{6}$/i.test(v))return toast(T('wwrong'));N.tvCode(v);})+'>'+T('wconn')+'</button>');$('#cd').focus();return;}
   if(r!=='ok'){pg('<div class="note">'+T('wfail')+'</div>'+btns());return;}
   toast(T('wok'));if(c.re){var o=S.remotes.find(function(x){return x.id===c.re;});o.wifi={k:t.k,id:c.id,ip:t.ip};o.keys=wkeys(t.k,c.id);save();return back();}
   pg('');nameSheet({cat:'tv',brand:WN[t.k],name:String(t.name).slice(0,40),wifi:{k:t.k,id:c.id,ip:t.ip},keys:wkeys(t.k,c.id)},true);};
  N.tvPair(c.id,t.k,t.ip);}
 if(c.tv)return pair(c.tv);
 pg('<div class="find"><div class="spin"></div><p>'+T('wscan')+'</p></div>');
 window.onTvs=function(l){if(stack[stack.length-1]!==c||c.tv)return;if(!l)return pg('<div class="note">'+T('wnonet')+'</div>'+btns());l=l.filter(function(t){return WN[t.k];});
  pg(l.length?'<h2>'+T('wfound')+'</h2>'+l.map(function(t){return row(t.name,WN[t.k]+' '+t.ip,function(){pair(t);},'tv');}).join('')+btns():'<div class="note">'+T('wnone')+'</div>'+btns());};
 N.tvScan();};

/* sharing */
var APK='https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk';
function qrSvg(t){var q=qrcode(0,'L');q.addData(t,'Byte');q.make();return q.createSvgTag({cellSize:4,margin:16,scalable:true});}
V.share=function(c){clearInterval(shareT);
 var j=JSON.stringify(c.rs.map(function(r){var o={name:r.name,room:r.room,cat:r.cat,brand:r.brand};if(r.ac)o.ac=r.ac;else if(r.wifi)o.wifi={k:r.wifi.k,ip:r.wifi.ip};else o.keys=r.keys;return o;})),z=N?N.zip(j):'',d=z?'1'+z:'0'+encodeURIComponent(j),n=Math.ceil(d.length/420),id=Math.floor(Math.random()*46655).toString(36),i=0;
 put(top_(c.rs.length===1?c.rs[0].name:T('shareall'),T('share'))+'<div class="qr" dir="ltr"></div><p id="sp" style="text-align:center;margin-bottom:18px"></p><button class="cta alt"'+on(function(){c.app=!c.app;V.share(c);})+'>'+T(c.app?'showrem':'getapp')+'</button>');
 if(c.app){$('.qr').innerHTML=qrSvg(APK);$('#sp').textContent=T('getapp_p');return;}
 function f(){$('.qr').innerHTML=qrSvg('JZ:'+id+':'+(i+1)+':'+n+':'+d.substr(i*420,420));$('#sp').textContent=T('share_p')+(n>1?' '+T('part',{a:i+1,b:n}):'');i=(i+1)%n;}
 f();if(n>1)shareT=setInterval(f,600);};
function scan(){if(N)N.scan();else toast(T('wdemo'));}
window.onScanFail=function(){toast(T('camfail'));};
/* only accept remotes with the expected shape, whether scanned or restored */
function clean(r){if(!r||typeof r!=='object'||!(r.cat in TX.C))return null;var s=function(v,n){return String(v==null?'':v).slice(0,n);},o={id:uid(),name:s(r.name,40)||C(r.cat),room:s(r.room,30)||T_('rooms')[0],cat:r.cat,brand:s(r.brand,40)};
 if(r.ac){if(!/^[A-Z0-9_]+(-\d)?$/.test(r.ac.p))return null;var t=r.ac.st||{};o.ac={p:r.ac.p,st:{on:!!t.on,m:/^[chadf]$/.test(t.m)?t.m:'c',t:Math.max(16,Math.min(32,+t.t||24)),f:[0,1,2,3].indexOf(t.f)>=0?t.f:0,s:t.s?1:0}};return o;}
 if(r.wifi){if(!WN[r.wifi.k]||!/^[\d.]{7,15}$/.test(r.wifi.ip))return null;o.wifi={k:r.wifi.k,ip:r.wifi.ip};return o;}
 if(!Array.isArray(r.keys))return null;o.keys=r.keys.filter(function(k){return Array.isArray(k)&&typeof k[1]==='string'&&/^([NXFSRPabcK567][0-9a-f]{1,8}\.[0-9a-f]{1,8}|r\d{5}(,\d{1,7}){3,2000})$/.test(k[1]);}).slice(0,300).map(function(k){return [s(k[0],40),k[1]];});return o.keys.length?o:null;}
window.onScan=function(t){var l;try{l=JSON.parse(t[0]==='1'?N.unzip(t.slice(1)):decodeURIComponent(t.slice(1))).map(clean).filter(Boolean);}catch(e){l=[];}
 if(!l.length)return toast(T('scanbad'));
 if(l.length===1){if(l[0].wifi){go('wifi',{tv:{k:l[0].wifi.k,ip:l[0].wifi.ip,name:l[0].name}});return;}return nameSheet(l[0],true);}
 l=l.filter(function(r){return !r.wifi;});l.forEach(function(r){S.remotes.push(r);});save();toast(T('added',{n:l.length}));tab('devices');};
function timerSheet(id){if(!S.remotes.length)return toast(T('needdev'));
 sheet('<h1>'+T('newtm')+'</h1>'+devSel(id)+'<label class="f">'+T('after')+'<input type="number" id="mn" min="1" max="1440" value="60" inputmode="numeric"></label><div class="chips" style="margin-bottom:20px">'+[15,30,60,90,120].map(function(m){return '<button'+on(function(){$('#mn').value=m;})+'>'+m+'</button>';}).join('')+'</div><button class="cta"'+on(function(){
  var p=rd(),r=S.remotes.find(function(q){return q.id===p.id;}),m=Math.max(1,Math.min(1440,+$('#mn').value||60)),t={rid:p.id,act:p.act,id:Math.floor(Math.random()*1e9),n:r.name,a:actName(p),at:Date.now()+m*60000};
  sigs(r,p.act).then(function(g){if(N)N.setTimer(t.id,String(t.at),t.n+': '+t.a,g.f,sp(g));S.timers.push(t);save();hideSheet();toast(T('started'));if(stack[stack.length-1].v==='timers')V.timers();});})+'>'+T('start')+'</button>');var rd=wireSel();}

V.settings=function(){function sw(k,t,s){return '<button class="row" role="switch" aria-checked="'+!!S[k]+'"'+on(function(){S[k]=S[k]?0:1;save();V.settings();})+'><span>'+T(t)+(s?'<small>'+T(s)+'</small>':'')+'</span><i class="sw"></i></button>';}
 put('<div class="top"><h1>'+T('settings')+'</h1></div><h2>'+T('lang')+'</h2><div class="chips">'+[['en','English'],['ar','العربية']].map(function(l){return '<button aria-pressed="'+(S.lang===l[0])+'"'+on(function(){S.lang=l[0];save();draw();})+'>'+l[1]+'</button>';}).join('')+'</div><h2>'+T('theme')+'</h2><div class="chips">'+T_('th').map(function(l,i){return '<button aria-pressed="'+(S.theme===i)+'"'+on(function(){S.theme=i;save();draw();})+'>'+l+'</button>';}).join('')+'</div><h2></h2>'+sw('hap','hap')+sw('volk','volk')+sw('twice','twice','twice_p')+
 '<h2>'+T('wid')+'</h2><p style="font-size:14px;padding:0 4px">'+T('wid_p')+'</p>'+S.wid.map(function(w,i){return '<div class="row"><span>'+h(w.l)+'</span><button class="ib" aria-label="'+T('del')+'"'+on(function(){S.wid.splice(i,1);save();pushWid();V.settings();})+'>'+ic('trash')+'</button></div>';}).join('')+
 '<h2></h2>'+row(T('imp'),T('imp_p'),function(){pick('ir');})+(S.remotes.length?row(T('shareall'),'',function(){go('share',{rs:S.remotes});}):'')+row(T('bak'),'',function(){var d=JSON.stringify({jihaz:1,remotes:S.remotes,scenes:S.scenes,scheds:S.scheds});if(N)N.exportFile('jihaz-backup.json',d);else{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download='jihaz-backup.json';a.click();}})+row(T('res'),'',function(){pick('bak');})+'<h2>'+T('about')+'</h2><p style="font-size:13px;padding:0 4px">'+T('about_p')+'</p>');};
var pk='';
function pick(k){pk=k;if(N)return N.importFile();var i=document.createElement('input');i.type='file';i.onchange=function(){var f=i.files[0],r=new FileReader();r.onload=function(){window.onImport(r.result,f.name);};r.readAsText(f);};i.click();}
window.onImport=function(t,name){try{
 if(pk==='bak'){var d=JSON.parse(t);if(!d.jihaz||!Array.isArray(d.remotes))throw 0;var ids={},mp={};S.remotes.forEach(function(r){ids[r.id]=1;});
  d.remotes.forEach(function(r){var o=clean(r);if(!o||o.wifi||ids[r.id])return;if(/^[a-z0-9]{1,24}$/.test(r.id))o.id=r.id;S.remotes.push(o);mp[r.id]=o.id;});
  function okAct(rid,a){var r=S.remotes.find(function(x){return x.id===rid;});return r&&(a==='off'?r.ac:a&&a.m?r.ac&&/^[chadf]$/.test(a.m)&&a.t>=16&&a.t<=32&&a.f>=0&&a.f<=3:Number.isInteger(a)&&r.keys&&r.keys[a]);}
  var have={};S.scenes.forEach(function(x){have[x.id]=1;});(d.scenes||[]).forEach(function(x){if(have[x.id]||!Array.isArray(x.steps))return;var st=x.steps.map(function(p){return {id:mp[p.id]||p.id,act:p.act};}).filter(function(p){return okAct(p.id,p.act);});if(st.length)S.scenes.push({id:uid(),name:String(x.name).slice(0,30),steps:st});});
  have={};S.scheds.forEach(function(x){have[x.id]=1;});(d.scheds||[]).forEach(function(x){var rid=mp[x.rid]||x.rid;if(have[x.id]||!Number.isInteger(x.id)||!okAct(rid,x.act))return;S.scheds.push({id:x.id,rid:rid,act:x.act,d:x.d&127,h:Math.min(23,x.h|0),m:Math.min(59,x.m|0),on:!!x.on});});pushSched();save();toast(T('resok'));tab('devices');return;}
 var k=IR.parseIr(t);if(!k.length)throw 0;nameSheet({cat:'other',brand:'Generic',name:(name||'Remote').replace(/\.ir$/i,'').replace(/_/g,' ').slice(0,40),keys:k},true);}catch(e){toast(T('badf'));}};
window.onExported=function(){toast(T('bakok'));};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',draw);
load();if(!S.scheds)S.scheds=[];prune();draw();showLock();if(S.lock&&N){N.pin(true);}
