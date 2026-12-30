import glob,collections,json,numpy as np
G=collections.defaultdict(list) # len-> (proto,key,vec)
for f in glob.glob('build/ac/*.txt'):
    L=open(f).read().split('\n');h=list(map(int,L[0].split(',')))[1:];p=f.split('/')[-1][:-4]
    for l in L[1:]:
        if ' ' not in l:continue
        k,s=l.split(' ',1)
        if s[0]=='=' and len(s)<9:continue
        G[len(s)].append((p,k,np.array([h[ord(c)-35] for c in s])))
G={n:([a[:2] for a in v],np.stack([a[2] for a in v])) for n,v in G.items()}
res=collections.defaultdict(lambda:collections.Counter());ex={}
tot=0;hit=0
for f in glob.glob('data/flipper/ACs/**/*.ir',recursive=True):
    name=None
    for l in open(f,errors='replace'):
        if l.startswith('name:'):name=l[5:].strip()
        if l.startswith('data:'):
            d=np.array(list(map(int,l[5:].split())))
            if len(d)<50:continue
            tot+=1;ok=set();cand=[]
            for n in (len(d),len(d)-1):
                cand.append((n,d[:n]))
            # also first frame(s) of repeats: prefixes ending at gap
            for i in range(1,len(d),2):
                if d[i]>9000 or i==len(d)-1: cand.append((i,d[:i]))
            for n,v in cand:
                if n in G:
                    ks,m=G[n]; r=np.abs(m-v)<=np.maximum(260,0.28*m); r[:, :]|=(m>4800)&(v>4800)
                    for i in np.where(r.all(1))[0]:ok.add(ks[i])
            # generated containing longer repeats: compare prefix
            if not ok:
                for n,(ks,m) in G.items():
                    if n>len(d)>=50 and len(d)%2==1 and n>=2*len(d)-9:
                        q=m[:,:len(d)];r=np.abs(q-d)<=np.maximum(260,0.28*q);r|=(q>4800)&(d>4800)
                        for i in np.where(r.all(1))[0]:ok.add(ks[i])
            if ok:
                hit+=1;b=f.split('/')[3]
                for p in {a for a,_ in ok}:res[b][p]+=1
                ex.setdefault(b,[]).append((name,sorted(ok)[:3]))
print(tot,hit)
for b in sorted(res):print(b,dict(res[b]));print('    ',ex[b][:4])
