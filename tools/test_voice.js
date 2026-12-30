const V=require('../app/assets/voice.js'),assert=require('assert');
const R=[{id:'tv',name:'Samsung TV',room:'Living room',cat:'tv',brand:'Samsung',keys:{power:0,vu:1,vd:2,mute:3,cu:4,cd:5,1:6,play:7,pause:8,home:9}},
{id:'lg',name:'مكيف LG',room:'غرفة النوم',cat:'ac',brand:'LG',ac:1},{id:'gr',name:'Gree AC',room:'المجلس',cat:'ac',brand:'Gree',ac:1},
{id:'fan',name:'Fan',room:'Office',cat:'fan',brand:'Honeywell',keys:{on:0,off:1}},{id:'wt',name:'Stick',room:'Kids’ room',cat:'tv',brand:'Google TV',keys:{power:0,youtube:1,netflix:2,vu:3,mute:4}}];
const one=R.filter(r=>r.id!=='gr'&&r.id!=='wt');let n=0,bad=0;
function t(s,want,rs,open){const g=V.parse(s,rs||one,[{id:'s1',name:'Movie night'},{id:'s2',name:'وقت النوم'}],open,r=>r.keys||{});const f=x=>x.scene?'scene '+x.scene:x.none?'none '+x.none:x.choose?'choose '+x.choose.join()+' '+JSON.stringify(x.a):x.acts.map(y=>y.id+' '+Object.values(y.a).join(' ')).join(' + ')+(x.skipped&&x.skipped.length?' skip '+x.skipped:'');n++;if(f(g)!==want){bad++;console.log('FAIL',s,'\n   got ',f(g),'\n   want',want,V.norm(s));}}
t('Turn on AC','lg power on');t('turn the A.C. off','lg power off');t('شغّل المكيف','lg power on');t('طفي المكيف','lg power off');t('أطفئ التلفاز','tv power off');t('شغل التلفزيون','tv power on');
t('Set the AC to 23 degrees','lg temp 23');t('turn on the AC at 22','lg temp 22');t('خلي المكيف على ٢٢','lg temp 22');t('المكيف على ثلاثة وعشرين','lg temp 23');t('درجة الحرارة 24','lg temp 24');t('make it cooler','lg tempd -1');t('زيد الحرارة','lg tempd 1');t('نقص المكيف','lg tempd -1');t('make it warmer','lg tempd 1');
t('خدم الكليما','lg power on');t('طفي الكليما','lg power off');t('set AC to dry mode','lg mode d');t('حط المكيف على تبريد','lg mode c');t('fan speed high','lg fan 3');t('سرعة المروحة منخفضة','lg fan 1');
t('volume up','tv role vu 3');t('turn up the volume','tv role vu 3');t('ارفع الصوت','tv role vu 3');t('وطي الصوت','tv role vd 3');t('turn the volume down 5','tv role vd 5');t('mute the TV','tv role mute 1');t('اكتم الصوت','tv role mute 1');
t('channel 12','tv digits 12');t('القناة 5','tv digits 5');t('next channel','tv role cu 1');t('pause','tv role pause 1');t('turn on the fan','fan power on');t('طفي المروحة','fan power off');
t('Turn off everything','lg power off + fan power off skip tv');t('اطفئ كل شيء','lg power off + fan power off skip tv');
t('start movie night','scene s1');t('وقت النوم','scene s2');t('turn on the projector','none device');t('hello there','none heard');t('شغل','choose tv,lg,fan {"t":"power","v":"on"}');
t('شغل المكيف','choose lg,gr {"t":"power","v":"on"}',R);t('شغل مكيف غرفة النوم','lg power on',R);t('turn on the Gree AC','gr power on',R);t('شغل مكيف المجلس','gr power on',R);t('شغل مكيف جري','gr power on',R);t('شغل المكيف','gr power on',R,'gr');t('افتح يوتيوب','wt app youtube',R);t('open Netflix','wt app netflix',R);t('living room TV off','tv power off',R);t('شغل مكيف ال جي','lg power on',R);
console.log(n+' phrases, '+bad+' wrong');process.exit(bad?1:0);
