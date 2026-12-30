#include "IRac.h"
#include "IRsend_test.h"
#include "IRutils.h"
#include <map>
#include <cstdio>
#include <set>
std::vector<uint32_t> G; uint32_t GF;
using namespace stdAc;
typedef std::vector<uint32_t> V;
struct P{decode_type_t t;int m;};
IRac ac(4);
V go(state_t d, state_t p){G.clear(); if(!ac.sendAc(d,&p))return V(); V r=G; if(!(r.size()&1)&&r.size())r.pop_back(); return r;}
int main(){
 std::vector<P> ps;
 for(int i=1;i<=kLastDecodeType;i++){decode_type_t t=(decode_type_t)i; if(!IRac::isProtocolSupported(t))continue;
  int a=-1,b=-1;
  switch(t){case GREE:a=1;b=3;break;case FUJITSU_AC:a=1;b=6;break;case HAIER_AC176:case HITACHI_AC1:case MIRAGE:case TCL112AC:case WHIRLPOOL_AC:a=1;b=2;break;
   case ARGO:a=1;b=2;break;case PANASONIC_AC:a=1;b=6;break;case SHARP_AC:a=1;b=3;break;case LG:a=1;b=1;ps.push_back({t,5});break;case LG2:a=2;b=4;break;case TOSHIBA_AC:a=0;b=1;break;case VOLTAS:a=0;b=1;break;default:;}
  for(int m=a;m<=b;m++)ps.push_back({t,m});}
 opmode_t M[]={opmode_t::kCool,opmode_t::kHeat,opmode_t::kAuto,opmode_t::kDry,opmode_t::kFan}; const char*mn="chadf";
 fanspeed_t F[]={fanspeed_t::kAuto,fanspeed_t::kLow,fanspeed_t::kMedium,fanspeed_t::kHigh};
 for(auto&p:ps){
  std::string id=typeToString(p.t).c_str(); if(p.m>=0)id+="-"+std::to_string(p.m);
  std::vector<std::pair<std::string,V>> out; 
  auto mk=[&](bool pw,int m,int t,int f,int s){state_t x;x.protocol=p.t;x.model=p.m;x.power=pw;x.mode=M[m];x.degrees=t;x.fanspeed=F[f];x.swingv=s?swingv_t::kAuto:swingv_t::kOff;x.light=true;return x;};
  for(int m=0;m<5;m++)for(int t=16;t<=32;t++){ if(m>2&&t!=24)continue; for(int f=0;f<4;f++)for(int s=0;s<2;s++){
    state_t d=mk(1,m,t,f,s); std::string k=std::string(1,mn[m])+std::to_string(t)+std::to_string(f)+std::to_string(s);
    V v=go(d,d); if(v.empty())continue; out.push_back({k,v});
    state_t q=d;q.power=false; V w=go(d,q); if(w!=v&&!s)out.push_back({"+"+k,w});
  }}
  state_t d=mk(1,0,24,0,0),o=mk(0,0,24,0,0); out.push_back({"off",go(o,d)});
  state_t e=mk(1,0,24,0,1); if(go(e,d)!=go(e,e))out.push_back({"swt",go(e,d)});
  std::map<uint32_t,int> ix;std::vector<uint32_t> du;size_t mx=0;uint64_t md=0;
  for(auto&o:out){mx=std::max(mx,o.second.size());uint64_t su=0;for(auto u:o.second){su+=u;if(!ix.count(u)){ix[u]=du.size();du.push_back(u);}}md=std::max(md,su);}
  fprintf(stderr,"%s freq=%u states=%zu durs=%zu maxlen=%zu maxus=%lu\n",id.c_str(),GF,out.size(),du.size(),mx,(unsigned long)md);
  FILE*fp=fopen(("build/ac/"+id+".txt").c_str(),"w");fprintf(fp,"%u",GF);for(auto u:du)fprintf(fp,",%u",u);fprintf(fp,"\n");
  std::map<std::string,std::string> seen;
  for(auto&o:out){std::string s;for(auto u:o.second)s+=(char)(35+ix[u]); 
   if(seen.count(s))fprintf(fp,"%s =%s\n",o.first.c_str(),seen[s].c_str()); else{seen[s]=o.first;fprintf(fp,"%s %s\n",o.first.c_str(),s.c_str());}}
  fclose(fp);
 }}
