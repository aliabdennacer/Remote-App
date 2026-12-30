const fs=require('fs'),IR=require('../app/assets/ir.js');let n=0,bad=0,protos={};
const idx=JSON.parse(fs.readFileSync('app/assets/db/index.json'));
for(const c in idx)for(const r of JSON.parse(fs.readFileSync(`app/assets/db/${c}.json`)))for(const[k,code]of r.k){n++;const e=IR.encode(code);protos[code[0]]=(protos[code[0]]||0)+1;
 const s=e&&e.p.reduce((a,b)=>a+b,0);if(!e||e.p.length%2==0||e.p.some(x=>!(x>0))||s>2e6){bad++;if(bad<5)console.log(c,r.b,k,code.slice(0,80),s)}}
console.log({n,bad,protos});
const assert=require('assert');assert.equal(bad,0);
// Published codes, most significant bit first: LG TV power, Samsung TV power, Sony TV power
const hex=p=>{let b='';for(let i=2;i+1<p.length;i+=2)b+=p[i+1]>1000?1:0;return parseInt(b,2).toString(16)};
assert.equal(hex(IR.encode('N4.8').p),'20df10ef');assert.equal(hex(IR.encode('S7.2').p),'e0e040bf');
let s=IR.encode('a1.15').p.slice(0,25),b='';for(let i=2;i<25;i+=2)b+=s[i]>900?1:0;assert.equal(parseInt(b,2).toString(16),'a90');
let ac=0;for(const f of fs.readdirSync('app/assets/acdb')){const t=new IR.AcTable(fs.readFileSync('app/assets/acdb/'+f,'utf8'));
 for(const k of['c2400','off']){const g=t.get(k);assert(g&&g.p.length%2&&g.p.every(x=>x>0),f+' '+k)}ac++}
console.log('AC profiles',ac,'OK');
