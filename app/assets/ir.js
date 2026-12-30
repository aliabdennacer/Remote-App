/* Turns stored codes into on/off timings (microseconds) for the IR LED. */
(function(root){
'use strict';
var tog=0;
function bitsLSB(v,n){var o=[];for(var i=0;i<n;i++){o.push(v%2);v=Math.floor(v/2);}return o;}
function pdm(hm,hs,bits,m0,s0,m1,s1,stop){var o=[hm,hs];bits.forEach(function(b){o.push(b?m1:m0,b?s1:s0);});if(stop)o.push(stop);else o.pop();return o;}
function inv(v,n){return Math.pow(2,n)-1-v;}
function levels(l){var o=[],i=0;while(i<l.length&&!l[i][0])i++;var cur=1,t=0;for(;i<l.length;i++){if(l[i][0]===cur)t+=l[i][1];else{o.push(t);cur=l[i][0];t=l[i][1];}}if(cur===1)o.push(t);return o;}
function rep(p,period,n){var s=p.reduce(function(a,b){return a+b;},0),o=[];for(var i=0;i<n;i++){if(i)o.push(Math.max(period-s,5000));o=o.concat(p);}return o;}
function encode(code){
  var k=code[0];
  if(k==='w')return {f:0,p:code}; // a TV on Wi-Fi: "w|TV id|BUTTON"
  if(k==='r'){var a=code.slice(1).split(',').map(Number);return {f:a[0],p:a.slice(1)};}
  var q=code.slice(1).split('.'),A=parseInt(q[0],16),C=parseInt(q[1],16),b,p;
  switch(k){
  case 'N':A&=255;C&=255;b=bitsLSB(A,8).concat(bitsLSB(inv(A,8),8),bitsLSB(C,8),bitsLSB(inv(C,8),8));return {f:38000,p:pdm(9000,4500,b,560,560,560,1690,560)};
  case 'X':b=bitsLSB(A&65535,16).concat(bitsLSB(C&65535,16));return {f:38000,p:pdm(9000,4500,b,560,560,560,1690,560)};
  case 'F':A&=8191;C&=255;b=bitsLSB(A,13).concat(bitsLSB(inv(A,13),13),bitsLSB(C,8),bitsLSB(inv(C,8),8));return {f:38000,p:pdm(9000,4500,b,560,560,560,1690,560)};
  case 'S':A&=255;C&=255;b=bitsLSB(A,8).concat(bitsLSB(A,8),bitsLSB(C,8),bitsLSB(inv(C,8),8));return {f:38000,p:pdm(4500,4500,b,550,550,550,1650,550)};
  case 'R':A&=15;C&=255;b=bitsLSB(A,4).concat(bitsLSB(C,8),bitsLSB(inv(A,4),4),bitsLSB(inv(C,8),8));return {f:38000,p:pdm(4000,4000,b,500,1000,500,2000,500)};
  case 'P':A&=255;C&=255;b=bitsLSB(A,8).concat(bitsLSB(inv(A,8),8),bitsLSB(C,8),bitsLSB(inv(C,8),8),[0]);p=pdm(8500,4225,b,500,500,500,1500,0);return {f:40000,p:p.concat([26000],p)};
  case 'a':case 'b':case 'c':var n=k==='a'?5:k==='b'?8:13;b=bitsLSB(C&127,7).concat(bitsLSB(A&(Math.pow(2,n)-1),n));return {f:40000,p:rep(pdm(2400,600,b,600,600,1200,600,0),45000,3)};
  case 'K':
    var id=Math.floor(A/16777216)&3,v=Math.floor(A/256)&65535,g1=(A>>4)&15,g2=A&15,d=[v&255,v>>8],vp=d[0]^d[1];
    vp=(vp&15)^(vp>>4);d[2]=(vp&15)|(g1<<4);d[3]=g2|((C&15)<<4);d[4]=(id<<6)|((C>>4)&63);d[5]=d[2]^d[3]^d[4];
    b=[];d.forEach(function(x){b=b.concat(bitsLSB(x,8));});return {f:38000,p:pdm(3456,1728,b,432,432,432,1296,432)};
  case '5':case '6':case '7':
    tog^=1;var L=[],ms=function(v,n){return bitsLSB(v,n).reverse();};
    if(k==='7'){L=[[1,2666],[0,889]];[1,0,0,0,tog].concat(ms(A&255,8),ms(C&255,8)).forEach(function(x,i){var u=i===4?888:444;L.push([x,u],[1-x,u]);});return {f:36000,p:levels(L)};}
    [1,k==='5'?1:0,tog].concat(ms(A&31,5),ms(C&63,6)).forEach(function(x){L.push([1-x,888],[x,888]);});return {f:36000,p:levels(L)};
  }
  return null;
}
/* Reads a Flipper-style .ir text file */
var PR={NEC:'N',NECext:'X',NEC42:'F',Samsung32:'S',RC5:'5',RC5X:'6',RC6:'7',SIRC:'a',SIRC15:'b',SIRC20:'c',Kaseikyo:'K',RCA:'R',Pioneer:'P'};
function parseIr(t){
  var out=[],c={};
  function le(s){return s.trim().split(/\s+/).reverse().join('').replace(/^0+(?=.)/,'').toLowerCase();}
  function flush(){if(!c.name)return;
    if(c.type==='parsed'&&PR[c.protocol]&&c.address&&c.command)out.push([c.name.replace(/_/g,' '),PR[c.protocol]+le(c.address)+'.'+le(c.command)]);
    else if(c.type==='raw'&&c.data){var d=c.data.trim().split(/\s+/).map(Number),n=0,s=0;while(n<d.length&&d[n]>0&&s+d[n]<1900000){s+=d[n];n++;}d=d.slice(0,n%2?n:n-1);
      var f=Math.round(+c.frequency)||38000;if(d.length>2)out.push([c.name.replace(/_/g,' '),'r'+(f>=20000&&f<=60000?f:38000)+','+d.join(',')]);}}
  t.split(/\r?\n/).forEach(function(l){var i=l.indexOf(':');if(l[0]==='#'||i<0)return;var k=l.slice(0,i).trim(),v=l.slice(i+1).trim();if(k==='name'){flush();c={name:v};}else c[k]=v;});flush();return out;
}
/* AC state tables: "c2410" = cool, 24 degrees, fan low, swing off */
function AcTable(txt){
  var L=txt.split('\n'),h=L[0].split(',').map(Number),m={};
  for(var i=1;i<L.length;i++){var s=L[i].indexOf(' ');if(s>0)m[L[i].slice(0,s)]=L[i].slice(s+1);}
  function raw(k){var v=m[k];if(v&&v[0]==='='&&m[v.slice(1)]!==undefined)v=m[v.slice(1)];return v;}
  this.raw=raw;this.has=function(k){return m[k]!==undefined;};
  this.get=function(k){var v=raw(k);if(!v)return null;var p=[];for(var j=0;j<v.length;j++)p.push(h[v.charCodeAt(j)-34]);return {f:h[0],p:p};};
  var lo=16,hi=32;for(var t=17;t<=32&&raw('c'+t+'00')===raw('c1600');t++)lo=t;for(t=31;t>=lo&&raw('c'+t+'00')===raw('c3200');t--)hi=t;
  this.min=lo;this.max=Math.max(hi,lo);
  var self=this;
  this.modes=['c','h','a','d','f'].filter(function(x,i){return i===0||(m[x+'2400']!==undefined&&raw(x+'2400')!==raw('c2400'));});
  var seen={};this.fans=[0,1,2,3].filter(function(f){var r=raw('c24'+f+'0');if(!r||seen[r])return false;return seen[r]=true;});
  this.swing=m.swt!==undefined?'toggle':raw('c2401')!==raw('c2400')?'state':'';
  this.key=function(s){var t=(s.m==='d'||s.m==='f')?24:Math.min(self.max,Math.max(self.min,s.t));return s.m+t+s.f+(self.swing==='state'&&s.s?1:0);};
}
var api={encode:encode,parseIr:parseIr,AcTable:AcTable};
if(typeof module!=='undefined')module.exports=api;else root.IR=api;
})(this);
