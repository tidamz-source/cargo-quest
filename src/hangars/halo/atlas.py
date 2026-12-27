import numpy as np,json,sys,subprocess,struct,io,base64,os,time
from collections import defaultdict
d=sys.argv[1];TW,TH=(int(v) for v in os.environ.get("ATLAS","2048,1024").split(","));NR=sys.argv[2] if len(sys.argv)>2 else '20';NG=sys.argv[3] if len(sys.argv)>3 else '100'
I=json.load(open(d+'/info.json'));T=I['tons'];Pc=I['pieces']
P=np.fromfile(d+'/pos.f32','f4').reshape(-1,3,3).astype('f8');N=np.fromfile(d+'/nor.f32','f4').reshape(-1,3,3);ton=np.fromfile(d+'/ton.i32','i4');pie=np.fromfile(d+'/pie.i32','i4');n=len(P)
nm=[t['n'] for t in T];lin=lambda h:np.array([((v/255+.055)/1.055)**2.4 if v/255>.04045 else v/255/12.92 for v in(int(h[i:i+2],16) for i in(1,3,5))])
f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ar=np.linalg.norm(f,axis=1)/2;fn=f/(2*ar[:,None]+1e-20)
sans={'cyan','magenta','blanc','veille','faisceau','champ','verre'};lum=np.array([nm[t] in sans for t in ton])
# --- paves : plats regroupes par plan, courbes par projection sur la face dominante
courbe=((N*fn[:,None]).sum(2).min(1)<.9995)&~lum
cle=lambda a:np.unique(np.round(a*500).astype('i8'),axis=0,return_inverse=True)[1].reshape(-1)
vid=cle(P.reshape(-1,3)).reshape(-1,3)
par=np.arange(vid.max()+1)
def rac(a):
  while par[a]!=a:par[a]=par[par[a]];a=par[a]
  return a
for t in np.where(courbe)[0]:
  a=rac(vid[t,0])
  for k in(1,2):par[rac(vid[t,k])]=a
groupes=defaultdict(list)
for t in np.where(~lum&(ar>1e-9))[0]:
  if courbe[t]:
    k=int(np.abs(fn[t]).argmax());groupes[('c',pie[t],rac(vid[t,0]),k,fn[t][k]>0)].append(t)
  else:
    q=np.round(fn[t]*60).astype(int);groupes[('p',pie[t],*q,int(round((fn[t]@P[t,0])*20)))].append(t)
charts=[]
def plan(ts,nr,dirn=None):
  u=dirn if dirn is not None else np.cross([0,1,0] if abs(nr[1])<.9 else [1,0,0],nr);u=u-nr*(u@nr);u=u/np.linalg.norm(u);v=np.cross(nr,u);q=P[ts]@np.stack([u,v]).T;m=q.reshape(-1,2).min(0);return q-m,(q.reshape(-1,2).max(0)-m)
def comps(q):
  lo=q.min(1)-.3;hi=q.max(1)+.3;k=len(q);lab=-np.ones(k,int);c=0
  for i in range(k):
    if lab[i]>=0:continue
    st=[i];lab[i]=c
    while st:
      j=st.pop();h=np.where((lab<0)&(lo<=hi[j]).all(1)&(hi>=lo[j]).all(1))[0];lab[h]=c;st+=list(h)
    c+=1
  return lab
def ajoute(ts,nr):
  ts=np.array(ts);q,s=plan(ts,nr);A=ar[ts].sum()
  if A>=.42*(s[0]+.4)*(s[1]+.4) or len(ts)<=1 or s.max()<1.2:charts.append((ts,q,s));return
  lab=comps(q)
  if lab.max()>0:
    for c in range(lab.max()+1):ajoute(ts[lab==c],nr)
    return
  # pave trop creux : decoupe par quadrilatere, chacun oriente sur sa plus longue arete
  i=0;ts=np.sort(ts)
  while i<len(ts):
    g=[ts[i]]
    if i+1<len(ts) and ts[i+1]==ts[i]+1 and len(np.intersect1d(vid[ts[i]],vid[ts[i+1]]))>=2:g.append(ts[i+1])
    i+=len(g);best=None
    for t in g:
      for k in range(3):
        e=P[t,(k+1)%3]-P[t,k]
        if np.linalg.norm(e)<1e-6:continue
        q,s=plan(g,nr,e);
        if best is None or s.prod()<best[2]:best=(q,s,s.prod())
    charts.append((np.array(g),best[0],best[1]))
for k,ts in groupes.items():
  if k[0]=='c':
    nr=np.zeros(3);nr[k[3]]=1 if k[4] else -1;q,s=plan(ts,nr);charts.append((np.array(ts),q,s))
  else:
    nr=fn[ts[0]];q,_=plan(np.array(ts),nr);lab=comps(q);ts=np.array(ts)
    for c in range(lab.max()+1):ajoute(ts[lab==c],nr)
print(len(charts),'paves, surface',round(ar[~lum].sum()),'boites',round(sum(c[2].prod() for c in charts)))
dens={'exterieur':.22,'joint':.6,'sol':1.45,'metal2':.9,'combi':1.3}
fd=np.array([dens.get(nm[ton[c[0][0]]],1.) for c in charts])
for i,c in enumerate(charts):
  if nm[ton[c[0][0]]]=='sombre' and c[2].min()>40:fd[i]=.1
def range_(k0):
  R=[(max(1,np.ceil(s[0]*k0*fd[i])),max(1,np.ceil(s[1]*k0*fd[i]))) for i,(_,_,s) in enumerate(charts)];o=sorted(range(len(R)),key=lambda i:(-min(R[i]) if 1 else 0,-max(R[i])));x=y=0;h=0;pos=[None]*len(R)
  for i in o:
    w,q=R[i];rot=w<q
    if rot:w,q=q,w
    w+=2;q+=2
    if x+w>TW:x=0;y+=h;h=0
    if w>TW or y+q>TH:return None
    pos[i]=(x+1,y+1,rot);x+=w;h=max(h,q)
  return pos
a,b=.5,12
for _ in range(14):
  k=(a+b)/2
  if range_(k):a=k
  else:b=k
k=a;pos=range_(k);print('densite',round(k,2),'texels/u')
UV=np.zeros((n,3,2),'f4');CH=-np.ones(n,'i4')
for i,(ts,q,s) in enumerate(charts):
  x,y,rot=pos[i];kk=k*fd[i];R=np.maximum(1,np.ceil(s*kk));q=(q*kk+(R-s*kk)/2);UV[ts]=(q[...,::-1] if rot else q)+[x,y];CH[ts]=i
# --- matieres pour la cuisson
alb=np.zeros(n,'f4');grp=np.zeros(n,'i4');rad=np.zeros(n,'f4');occ=np.ones(n,'i4');G={'cyan':(1,1),'magenta':(2,1),'blanc':(3,1),'faisceau':(2,.8),'champ':(1,.012),'cabine':(3,.02),'veille':(3,.2)}
A={}
for i,t in enumerate(T):
  c=lin(t['c'])*(1-.8*t.get('m',0));A[i]=c;s=ton==i;alb[s]=0 if t['n'] in sans else float(c@[.3,.5,.2])*1.6;occ[s]=t['n'] not in('verre','champ','faisceau')
  if t['n'] in G:grp[s],rad[s]=G[t['n']]
def ec(nom,a,ty):np.asarray(a,ty).tofile(f'{d}/{nom}')
ec('n.i32',[n],'i4');ec('uv.f32',UV,'f4');ec('alb.f32',alb,'f4');ec('grp.i32',grp,'i4');ec('rad.f32',rad,'f4');ec('occ.i32',occ,'i4');ec('chart.i32',CH,'i4')
t0=time.time();subprocess.run(['./cuisson',d,str(TW),str(TH),NR,NG,'.08'],check=True);print('cuisson',round(time.time()-t0),'s')

np.save(d+'/k.npy',k)
