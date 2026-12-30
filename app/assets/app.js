'use strict';
var N=window.Native||null,$=function(s){return document.querySelector(s);};
var S={lang:'',theme:0,hap:1,volk:1,twice:0,remotes:[],scenes:[],timers:[],wid:[]};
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
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',dots:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.500"/>',up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',mute:'<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',volup:'<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>',play:'<path d="M7 5l12 7-12 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',playpause:'<path d="M4 6l8 6-8 6zM16 6v12M20 6v12"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="1"/>',rew:'<path d="M11 6l-7 6 7 6zM20 6l-7 6 7 6z"/>',ff:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',prev:'<path d="M18 6l-9 6 9 6zM6 6v12"/>',next:'<path d="M6 6l9 6-9 6zM18 6v12"/>',rec:'<circle cx="12" cy="12" r="6"/>',home:'<path d="M4 11l8-7 8 7v9H4z"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',ret:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 0 0-10"/>',source:'<path d="M14 4h6v16h-6M3 12h11M10 8l4 4-4 4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',scene:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',c:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/>',h:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',a:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',d:'<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>',swing:'<path d="M3 5h18M6 9l-2 10M12 9v11M18 9l2 10"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'};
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
function tx(sig,quiet){if(!sig)return;var p=sig.p;if(S.twice&&p.length>1){var s=p.reduce(function(a,b){return a+b;},0);if(s<900000)p=p.concat([Math.max(45000,110000-s)],p);}
 wave(sig.p);if(N){if(S.hap&&!quiet)N.vibrate();if(hasIr)N.tx(sig.f,p.join(','));}
 if(!hasIr&&!warned){warned=1;toast(T(N?'noir':'demo'));}}
window.onTxFail=function(){toast(T('fail'));};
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
function back(){closeAuto();if(!$('#sheet').hidden){hideSheet();return true;}if(stack.length>1){stack.pop();draw();return true;}if(stack[0].v!=='devices'){stack=[{v:'devices'}];draw();return true;}return false;}
window.onBack=back;
function tab(v){stack=[{v:v}];draw();}
function draw(){var c=stack[stack.length-1],dark=S.theme===2||(!S.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
 document.documentElement.className=dark?'dark':'';document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';if(N)N.bars(dark);
 $('#nav').innerHTML=[['devices','tv'],['scenes','scene'],['timers','clock'],['settings','gear']].map(function(x){return '<button data-tab="'+x[0]+'"'+(stack[0].v===x[0]?' aria-current="page"':'')+'>'+ic(x[1])+T(x[0])+'</button>';}).join('');
 $('#nav').hidden=stack.length>1;$('#app').scrollTop=0;if(N)N.volKeys(false);acts={};V[c.v](c);}
var acts={},an=0;function on(f){var k='x'+(an++);acts[k]=f;return ' data-x="'+k+'"';}
function put(s){$('#app').innerHTML=s;}
function top_(t,sub,menu){return '<div class="top sub"><button class="ib flip"'+on(back)+' aria-label="'+T('back')+'">'+ic('back')+'</button><h1>'+h(t)+(sub?'<small>'+h(sub)+'</small>':'')+'</h1>'+(menu||'')+'</div>';}
function row(t,s,f,i,end){return '<button class="row"'+on(f)+'>'+(i?ic(i):'')+'<span>'+h(t)+(s?'<small>'+h(s)+'</small>':'')+'</span>'+(end||'')+'</button>';}
function sheet(s){$('#sheet').innerHTML='<div role="dialog">'+s+'</div>';$('#sheet').hidden=false;}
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
 var s='<div class="top"><h1>'+T('devices')+'</h1><button class="ib"'+on(function(){go('kind');})+' aria-label="'+T('add')+'">'+ic('plus')+'</button></div>';
 if(!hasIr)s+='<div class="note">'+T(N?'noir':'demo')+'</div>';
 if(!S.remotes.length)return put(s+'<div class="empty"><h1>'+T('none_t')+'</h1><p>'+T('none_p')+'</p><button class="cta"'+on(function(){go('kind');})+'>'+T('add')+'</button></div>');
 var g={};S.remotes.forEach(function(r){(g[r.room]=g[r.room]||[]).push(r);});
 for(var k in g)s+='<h2>'+h(k)+'</h2>'+g[k].map(function(r){return '<div class="dev"><button class="go"'+on(function(){go('remote',{id:r.id});})+'>'+ic(r.cat)+'<span><b>'+h(r.name)+'</b><small>'+(r.ac?(r.ac.st.on?T('ison')+' '+r.ac.st.t+'°':T('off')):h(C(r.cat)))+'</small></span></button>'+
  (r.ac||pwKey(r.keys)!==undefined?'<button class="k pw" aria-label="'+T('power')+' '+h(r.name)+'"'+kb(function(){quick(r);})+'>'+ic('power')+'</button>':'')+'</div>';}).join('');
 put(s);
};
function quick(r){if(r.ac){var o=!r.ac.st.on;r.ac.st.on=o;save();sigs(r,o?'on':'off').then(tx);setTimeout(function(){if(stack[stack.length-1].v==='devices')V.devices();},160);}else sigs(r,pwKey(r.keys)).then(tx);}

/* add flow */
V.kind=function(){asset('db/index.json').then(function(t){var ix=JSON.parse(t);
 put(top_(T('kind'))+'<div class="cats">'+Object.keys(TX.C).map(function(c){var n=ix[c].length;if(c==='ac')n=acBrands(ix).length;return '<button'+on(function(){go('brand',{c:c});})+'>'+ic(c)+'<span>'+C(c)+'<small style="display:block;font-weight:400;color:var(--soft);font-size:12px">'+T('brands',{n:n})+'</small></span></button>';}).join('')+'</div><h2></h2>'+row(T('imp'),T('imp_p'),function(){pick('ir');},'list'));});};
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
 var m='<button class="ib"'+on(function(){c.edit?(c.edit=0,V.remote(c)):sheet(row(T('sleep'),'',function(){hideSheet();timerSheet(r.id);},'clock')+(r.ac?'':row(T('edit'),'',function(){hideSheet();c.edit=1;V.remote(c);},'gear'))+(r.ac?row(T('towid'),T('power'),function(){hideSheet();acWid(r);},'plus'):'')+row(T('rename'),'',function(){nameSheet(r);},'home')+row(T('dele'),'',function(){confirm_(T('delq',{n:r.name}),function(){S.remotes=S.remotes.filter(function(x){return x!==r;});S.scenes.forEach(function(s){s.steps=s.steps.filter(function(p){return p.id!==r.id;});});save();stack=[{v:'devices'}];draw();});},'trash'));})+' aria-label="'+T(c.edit?'done':'menu')+'">'+(c.edit?'<b>'+T('done')+'</b>':ic('dots'))+'</button>';
 body(r,function(b){put(top_(r.name,r.room,m)+(c.edit?'<div class="note">'+T('editp')+'</div>':'')+'<div class="'+(c.edit?'edit':'')+'">'+b+'</div>');},c);
 if(N&&S.volk&&r.keys){var q=roles(r.keys);if(q.vu!==undefined&&q.vd!==undefined){N.volKeys(true);window.onVol=function(d){tx(IR.encode(r.keys[d>0?q.vu:q.vd][1]),true);};}}};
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
function keySheet(r,i,c){var k=r.keys[i];sheet('<h1>'+h(k[0])+'</h1>'+row(T('towid'),'',function(){hideSheet();addWid(r.name+' '+pretty(k[0]),[IR.encode(k[1]),IR.encode(k[1])]);},'plus')+'<label class="f">'+T('name')+'<input type="text" id="kn" maxlength="24" value="'+h(k[0])+'"></label><div class="two"><button class="cta alt del"'+on(function(){r.keys.splice(i,1);S.scenes.forEach(function(s){s.steps=s.steps.filter(function(p){return !(p.id===r.id&&p.act===i);});s.steps.forEach(function(p){if(p.id===r.id&&p.act>i)p.act--;});});save();hideSheet();V.remote(c);})+'>'+T('rmkey')+'</button><button class="cta"'+on(function(){k[0]=$('#kn').value.trim()||k[0];save();hideSheet();V.remote(c);})+'>'+T('done')+'</button></div>');}
function addWid(l,ps){if(S.wid.length>=4)return toast(T('widfull'));S.wid.push({l:l,s:ps});save();pushWid();toast(T('widok'));}
function acWid(r){Promise.all([sigs(r,'on'),sigs(r,'off')]).then(function(a){addWid(r.name+' '+r.ac.st.t+'°/'+T('off'),a);});}
function pushWid(){if(N)N.widget(JSON.stringify(S.wid.map(function(w){return {l:w.l,s:w.s.map(function(x){return {f:x.f,p:x.p.join(',')};})};})));}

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

function prune(){var n=Date.now(),l=S.timers.length;S.timers=S.timers.filter(function(t){if(t.at>n)return true;var r=S.remotes.find(function(q){return q.id===t.rid;});if(r&&r.ac){if(t.act==='off')r.ac.st.on=false;else if(t.act&&t.act.m)r.ac.st=t.act;}return false;});if(l!==S.timers.length)save();}
window.onShow=function(){prune();if(stack.length===1&&$('#sheet').hidden)draw();};
V.timers=function(){prune();
 var s='<div class="top"><h1>'+T('timers')+'</h1><button class="ib" aria-label="'+T('newtm')+'"'+on(nw)+'>'+ic('plus')+'</button></div>';function nw(){timerSheet();}
 if(!S.timers.length)return put(s+'<div class="empty"><h1>'+T('tm_t')+'</h1><p>'+T('tm_p')+'</p><button class="cta"'+on(nw)+'>'+T('newtm')+'</button></div>');
 put(s+S.timers.map(function(t){return '<div class="dev"><div class="go">'+ic('clock')+'<span><b>'+h(t.n)+'</b><small>'+h(t.a)+' '+T('at',{t:new Date(t.at).toLocaleTimeString(S.lang==='ar'?'ar-QA':'en',{hour:'numeric',minute:'2-digit'})})+'</small></span></div><button class="ib" aria-label="'+T('del')+'"'+on(function(){if(N)N.cancelTimer(t.id);S.timers=S.timers.filter(function(x){return x!==t;});save();V.timers();})+'>'+ic('trash')+'</button></div>';}).join('')+'<p style="font-size:14px">'+T('tm_p')+'</p>');};
function timerSheet(id){if(!S.remotes.length)return toast(T('needdev'));
 sheet('<h1>'+T('newtm')+'</h1>'+devSel(id)+'<label class="f">'+T('after')+'<input type="number" id="mn" min="1" max="1440" value="60" inputmode="numeric"></label><div class="chips" style="margin-bottom:20px">'+[15,30,60,90,120].map(function(m){return '<button'+on(function(){$('#mn').value=m;})+'>'+m+'</button>';}).join('')+'</div><button class="cta"'+on(function(){
  var p=rd(),r=S.remotes.find(function(q){return q.id===p.id;}),m=Math.max(1,Math.min(1440,+$('#mn').value||60)),t={rid:p.id,act:p.act,id:Math.floor(Math.random()*1e9),n:r.name,a:actName(p),at:Date.now()+m*60000};
  sigs(r,p.act).then(function(g){if(N)N.setTimer(t.id,String(t.at),t.n+': '+t.a,g.f,g.p.join(','));S.timers.push(t);save();hideSheet();toast(T('started'));if(stack[stack.length-1].v==='timers')V.timers();});})+'>'+T('start')+'</button>');var rd=wireSel();}

V.settings=function(){function sw(k,t,s){return '<button class="row" role="switch" aria-checked="'+!!S[k]+'"'+on(function(){S[k]=S[k]?0:1;save();V.settings();})+'><span>'+T(t)+(s?'<small>'+T(s)+'</small>':'')+'</span><i class="sw"></i></button>';}
 put('<div class="top"><h1>'+T('settings')+'</h1></div><h2>'+T('lang')+'</h2><div class="chips">'+[['en','English'],['ar','العربية']].map(function(l){return '<button aria-pressed="'+(S.lang===l[0])+'"'+on(function(){S.lang=l[0];save();draw();})+'>'+l[1]+'</button>';}).join('')+'</div><h2>'+T('theme')+'</h2><div class="chips">'+T_('th').map(function(l,i){return '<button aria-pressed="'+(S.theme===i)+'"'+on(function(){S.theme=i;save();draw();})+'>'+l+'</button>';}).join('')+'</div><h2></h2>'+sw('hap','hap')+sw('volk','volk')+sw('twice','twice','twice_p')+
 '<h2>'+T('wid')+'</h2><p style="font-size:14px;padding:0 4px">'+T('wid_p')+'</p>'+S.wid.map(function(w,i){return '<div class="row"><span>'+h(w.l)+'</span><button class="ib" aria-label="'+T('del')+'"'+on(function(){S.wid.splice(i,1);save();pushWid();V.settings();})+'>'+ic('trash')+'</button></div>';}).join('')+
 '<h2></h2>'+row(T('imp'),T('imp_p'),function(){pick('ir');})+row(T('bak'),'',function(){var d=JSON.stringify({jihaz:1,remotes:S.remotes,scenes:S.scenes});if(N)N.exportFile('jihaz-backup.json',d);else{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download='jihaz-backup.json';a.click();}})+row(T('res'),'',function(){pick('bak');})+'<h2>'+T('about')+'</h2><p style="font-size:13px;padding:0 4px">'+T('about_p')+'</p>');};
var pk='';
function pick(k){pk=k;if(N)return N.importFile();var i=document.createElement('input');i.type='file';i.onchange=function(){var f=i.files[0],r=new FileReader();r.onload=function(){window.onImport(r.result,f.name);};r.readAsText(f);};i.click();}
window.onImport=function(t,name){try{
 if(pk==='bak'){var d=JSON.parse(t);if(!d.jihaz||!Array.isArray(d.remotes))throw 0;d.remotes=d.remotes.filter(function(r){return r.id&&r.cat in TX.C&&(r.ac||Array.isArray(r.keys));});var ids={};S.remotes.forEach(function(r){ids[r.id]=1;});d.remotes.forEach(function(r){if(!ids[r.id])S.remotes.push(r);});ids={};S.scenes.forEach(function(r){ids[r.id]=1;});(d.scenes||[]).forEach(function(r){if(!ids[r.id])S.scenes.push(r);});save();toast(T('resok'));tab('devices');return;}
 var k=IR.parseIr(t);if(!k.length)throw 0;nameSheet({cat:'other',brand:'Generic',name:(name||'Remote').replace(/\.ir$/i,'').replace(/_/g,' ').slice(0,40),keys:k},true);}catch(e){toast(T('badf'));}};
window.onExported=function(){toast(T('bakok'));};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',draw);
load();prune();draw();
