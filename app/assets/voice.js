/* Turns a spoken sentence, in Arabic or English, into actions on saved devices. */
(function(root){
'use strict';
function norm(t){t=String(t).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ء/g,'').replace(/a\.\s?c\.?/g,'ac')
 .replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632;}).replace(/[^a-z0-9\u0621-\u064a]+/g,' ').replace(/\ba c\b/g,'ac').replace(/\bt v\b/g,'tv');
 return ' '+words(t.trim())+' ';}
var ONE={'واحد':1,'اثنين':2,'اثنان':2,'تنين':2,'جوج':2,'زوج':2,'ثلاثه':3,'تلاته':3,'اربعه':4,'ربعه':4,'خمسه':5,'سته':6,'ستا':6,'سبعه':7,'ثمانيه':8,'تمانيه':8,'تمنيه':8,'تسعه':9,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};
var TEN={'سته عشر':16,'ستطعش':16,'سطاش':16,'سبعه عشر':17,'سبعطعش':17,'سبعطاش':17,'ثمانيه عشر':18,'ثمنطعش':18,'تمنطاش':18,'تسعه عشر':19,'تسعطعش':19,'تسعطاش':19,'عشره':10,'ثلاثين':30,'ثلاثون':30,'تلاتين':30,'عشرين':20,'عشرون':20,sixteen:16,seventeen:17,eighteen:18,nineteen:19,ten:10,twenty:20,thirty:30};
function words(t){t=' '+t+' ';
 for(var a in ONE){t=t.replace(new RegExp(' '+a+' و ?(عشرين|عشرون) ','g'),' '+(20+ONE[a])+' ');t=t.replace(new RegExp(' twenty '+a+' ','g'),' '+(20+ONE[a])+' ');}
 for(var b in TEN)t=t.replace(new RegExp(' '+b+' ','g'),' '+TEN[b]+' ');
 for(var c in ONE)t=t.replace(new RegExp(' '+c+' ','g'),' '+ONE[c]+' ');return t.trim();}
var A='(?: |^)(?:و|ف)?(?:ال|لل|بال|عال|ل|ب)?';
function w(en,ar){return new RegExp((en?'\\b(?:'+en+')\\b':'')+(en&&ar?'|':'')+(ar?A+'(?:'+ar+')':''));}
var CAT={ac:w('acs?|air ?con(?:ditioner|ditioning)?s?','مكيف|تكييف|كليماتيزور|كليما|كلما |ايسي|اي سي'),box:w('receiver|tv box|set top box|decoder','رسيفر|ريسيفر|ريسيبتور|الاستقبال|جهاز الاستقبال'),tv:w('tvs?|television|telly','تلفاز|تلفزيون|تلفزه|تيليفزيون|تي في|تيفي|شاشه'),proj:w('projector','بروجكتور|بروجيكتور|بروجكتر|جهاز العرض|داتاشو'),sound:w('sound ?bar|speakers?','ساوند ?بار|سماعه|سماعات|مكبر'),light:w('lights?|lamps?','نور|انوار|ضوء|ضو |اضواء|اضاءه|لمبه|لمبات|ليت|بولا'),heat:w('heater|fireplace','دفايه|مدفاه|سخان'),air:w('purifier|humidifier','منقي|مرطب|فواحه'),vac:w('vacuum|robot','مكنسه|روبوت'),disc:w('dvd|blu ?ray','دي في دي|بلوراي'),cam:w('camera','كاميرا'),fan:w('fans?','مروحه|مراوح')};
/* brands as Arabic speech recognition writes them */
var BR={lg:'ال جي|إل جي|الجي',samsung:'سامسونج|سامسونغ',sony:'سوني',gree:'جري|قري|غري',midea:'ميديا',panasonic:'باناسونيك|بناسونيك',daikin:'دايكن|دايكين',toshiba:'توشيبا',hisense:'هايسنس',tcl:'تي سي ال',haier:'هاير|هايير',sharp:'شارب',hitachi:'هيتاشي',xiaomi:'شاومي',carrier:'كاريير|كارير',mitsubishi:'ميتسوبيشي',epson:'ابسون',bose:'بوز'};
var RE={off:w('off|shut|stop|kill','طف|اطف|سكر|سد|اغلق|غلق|اقفل|قفل|وقف|اوقف|بند'),on:w('on|start|open','شغل|شعل|اشعل|افتح|فتح|ولع|خدم|دور|علق'),
 all:w('everything|all(?: the)? devices|all','كل شي|كلشي|كل الاجهزه|جميع الاجهزه|الاجهزه كلها|كل الاجهزه|الكل '),
 up:w('up|raise|increase|louder|warmer|hotter|higher|more','ارفع|رفع|زيد|زود|اعلي|طلع|اكثر'),down:w('down|lower|decrease|reduce|quieter|cooler|colder|less','نقص|نقصي|خفض|اخفض|قلل|وطي|وط|نزل|قصر|اقل'),
 vol:w('volume|sound(?! ?bar)|louder|quieter','صوت'),ch:w('channel|channels','قناه|قنوات|محطه'),mute:w('mute|unmute|silence','اكتم|كتم|صامت|سكت'),
 temp:w('temperature|temp|degrees?|warmer|hotter|cooler|colder','حراره|درجه|درجات'),
 cool:w('cool|cooling|cold','تبريد|برد'),heat:w('heat|heating','تدفيه|تسخين|دفي'),dry:w('dry','تجفيف|جفف'),auto:w('auto|automatic','اوتو|تلقاي'),fanm:w('fan mode|fan only','وضع المروحه|مروحه فقط'),
 speed:w('fan speed|speed','سرعه'),low:w('low|slow|minimum','منخفض|بطي|ادني|واطي|ضعيف'),med:w('medium|middle','متوسط|وسط'),high:w('high|fast|maximum|max','عالي|سريع|اقصي|قوي'),
 swing:w('swing','تارجح|سوينج|سوينق'),home:w('home','ريسيه|هوم'),src:w('source|input|hdmi','مصدر|المدخل'),play:w('play|resume|continue','تشغيل الفيديو|كمل|اكمل'),pause:w('pause','ايقاف موقت|بوز '),yt:w('youtube','يوتيوب'),nf:w('netflix','نتفليكس|نيتفليكس|نتفلكس')};
function has(t,k){return RE[k].test(t);}
/* returns {scene}, {acts:[{id,a}], skipped?}, {choose:[ids],a}, {none:reason} */
function parse(text,remotes,scenes,openId,canon){
 var t=norm(text);if(t.trim().length<2)return {none:'heard'};
 var sc=(scenes||[]).filter(function(s){var n=norm(s.name).trim();return n.length>1&&t.indexOf(' '+n+' ')>=0;})[0];if(sc)return {scene:sc.id};
 // what the sentence talks about: named device, brand, room, type
 var pool=remotes.slice(),named=pool.filter(function(r){return t.indexOf(norm(r.name))>=0;});
 var cat='';for(var c in CAT)if(CAT[c].test(t)){if(c==='fan'&&(has(t,'speed')||has(t,'fanm')||(cat&&cat!=='fan')))continue;if(!cat)cat=c;}
 if(cat==='tv'&&/\btv box\b/.test(t))cat='box';
 var num=/ (\d{1,4}) /.exec(t),n=num?+num[1]:null,off=has(t,'off'),on_=has(t,'on'),up=has(t,'up'),down=has(t,'down'),a=null,topic=cat;
 if(has(t,'all')&&off&&!cat){var acts=[],sk=[];pool.forEach(function(r){if(r.ac)acts.push({id:r.id,a:{t:'power',v:'off'}});else if(canon(r).off!==undefined)acts.push({id:r.id,a:{t:'power',v:'off'}});else sk.push(r.id);});return acts.length?{acts:acts,skipped:sk}:{none:'toggle'};}
 var tempish=n!==null&&n>=15&&n<=32&&!has(t,'ch')&&!has(t,'vol')&&(cat==='ac'||has(t,'temp')||(!cat&&!up&&!down));
 if(has(t,'mute'))a={t:'role',v:'mute',n:1};
 else if(has(t,'yt'))a={t:'app',v:'youtube'};else if(has(t,'nf'))a={t:'app',v:'netflix'};
 else if(has(t,'ch')&&n!==null)a={t:'digits',v:String(n)};
 else if(has(t,'ch')&&(up||/\bnext\b|التالي|الجاي/.test(t)))a={t:'role',v:'cu',n:1};else if(has(t,'ch')&&(down||/\bprevious\b|السابق/.test(t)))a={t:'role',v:'cd',n:1};
 else if(has(t,'vol')&&(up||down))a={t:'role',v:up?'vu':'vd',n:Math.min(n||3,20)};
 else if(has(t,'vol')&&off)a={t:'role',v:'mute',n:1};
 else if(has(t,'speed')&&(has(t,'low')||has(t,'med')||has(t,'high')||has(t,'auto'))){a={t:'fan',v:has(t,'low')?1:has(t,'med')?2:has(t,'high')?3:0};topic=cat&&cat!=='fan'?cat:'ac';}
 else if(off&&!tempish)a={t:'power',v:'off'};
 else if(tempish){a={t:'temp',v:n};topic='ac';if(has(t,'heat'))a.m='h';else if(has(t,'cool'))a.m='c';}
 else if((up||down)&&(has(t,'temp')||cat==='ac')){a={t:'tempd',v:(/warmer|hotter/.test(t)||(up&&!/cooler|colder/.test(t))?1:-1)*(n&&n<10?n:1)};topic='ac';}
 else if((up||down)&&(cat==='tv'||cat==='sound'||cat==='box'))a={t:'role',v:up?'vu':'vd',n:Math.min(n||3,20)};
 else if(has(t,'fanm')&&(!cat||cat==='ac')){a={t:'mode',v:'f'};topic='ac';}
 else if((!cat||cat==='ac')&&(has(t,'cool')||has(t,'heat')||has(t,'dry')||(has(t,'auto')&&cat==='ac'))){a={t:'mode',v:has(t,'dry')?'d':has(t,'heat')?'h':has(t,'cool')?'c':'a'};topic='ac';}
 else if(has(t,'swing')){a={t:'swing'};topic=topic||'ac';}
 else if(has(t,'pause'))a={t:'role',v:'pause',n:1};
 else if(on_)a={t:'power',v:'on'};
 else if(has(t,'play'))a={t:'role',v:'play',n:1};else if(has(t,'src'))a={t:'role',v:'source',n:1};else if(has(t,'home'))a={t:'role',v:'home',n:1};
 if(!a)return {none:'heard'};
 if(/^(temp|tempd|mode|fan)$/.test(a.t)){pool=pool.filter(function(r){return r.ac;});named=named.filter(function(r){return r.ac;});if(!pool.length)return {none:'device',cat:'ac'};}
 var hit=named.length?named:pool;
 if(!named.length){
  var br=pool.filter(function(r){var b=(r.brand||'').toLowerCase();return b&&b!=='generic'&&(t.indexOf(' '+norm(b).trim()+' ')>=0||(BR[b]&&new RegExp(A+'(?:'+norm(BR[b].replace(/\|/g,' xx ')).trim().replace(/ xx /g,'|')+')(?: |$)').test(t)));});
  if(br.length)hit=br;
  if(topic){var bc=hit.filter(function(r){return r.cat===topic;});if(!bc.length&&!br.length)return {none:'device',cat:topic};if(bc.length)hit=bc;}
  else if(!br.length){
   if(a.t==='power')return pool.length===1?{acts:[{id:pool[0].id,a:a}]}:{choose:pool.map(function(r){return r.id;}),a:a};
   var able=pool.filter(function(r){var q=r.ac?{}:canon(r);return a.t==='digits'?q['1']!==undefined:a.t==='app'?q[a.v]!==undefined:q[a.v]!==undefined;});
   var cur=able.filter(function(r){return r.id===openId;});var tv=able.filter(function(r){return r.cat==='tv';});hit=cur.length?cur:tv.length?tv:able;
   if(!hit.length)return {none:'button'};
  }
  var rm=hit.filter(function(r){var x=norm(r.room||'').trim();return x.length>1&&(t.indexOf(x)>=0||t.indexOf(x.replace(/(^| )ال/g,'$1'))>=0);});if(rm.length)hit=rm;
 }
 if(hit.length>1){var o=hit.filter(function(r){return r.id===openId;});if(o.length===1)hit=o;}
 return hit.length===1?{acts:[{id:hit[0].id,a:a}]}:{choose:hit.map(function(r){return r.id;}),a:a};
}
var api={parse:parse,norm:norm};if(typeof module!=='undefined')module.exports=api;else root.Voice=api;
})(this);
