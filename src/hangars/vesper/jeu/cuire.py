import json,numpy as np,cv2,subprocess,sys,time
D=float(sys.argv[1]) if len(sys.argv)>1 else 9;SPP=sys.argv[2] if len(sys.argv)>2 else '48';W=2048
J=json.load(open('leger.json'));cv2.imread('../tex/feuilles.png')[:,:,::-1].tofile('feuilles.rgb')
# --- rangement des faces dans la planche de textures
C=[]
for k,t in enumerate(J['TEX']):
    q=np.array(t['q'],float);u=max(np.linalg.norm(q[1]-q[0]),np.linalg.norm(q[2]-q[3]));v=max(np.linalg.norm(q[3]-q[0]),np.linalg.norm(q[2]-q[1]));d=D*t['d'];w,h=max(3,int(np.ceil(u*d))),max(3,int(np.ceil(v*d)));C.append([k,w,h,h>w])
def range_(C):
    o=sorted(C,key=lambda c:(-min(c[1],c[2]),-max(c[1],c[2])));x=y=H=0;R={}
    # étagères remplies au plus juste
    et=[]
    for k,w,h,r in o:
        a,b=(h,w) if r else (w,h);a+=2;b+=2
        for e in et:
            if e[1]>=b and W-e[2]>=a:R[k]=(e[2],e[0]);e[2]+=a;break
        else:et.append([H,b,a]);R[k]=(0,H);H+=b
    return R,H
R,H=range_(C);print('planche',W,'x',H);HP=1024 if H<=1024 else 2048
SMP=[];chart=np.full((HP,W),-1,np.int32);ptr=[];n0=0
for k,w,h,r in C:
    t=J['TEX'][k];x,y=R[k];a,b=(h,w) if r else (w,h);yy,xx=np.mgrid[0:b+2,0:a+2];s=(xx-.5)/a;tt=(yy-.5)/b
    if r:s,tt=tt,s
    s=np.clip(s,.5/w,1-.5/w).ravel()[:,None];tt=np.clip(tt,.5/h,1-.5/h).ravel()[:,None];q=np.array(t['q'],float);p=(q[0]*(1-s)+q[1]*s)*(1-tt)+(q[3]*(1-s)+q[2]*s)*tt
    S=np.zeros((len(p),8),np.float32);S[:,:3]=p;S[:,3:6]=t['n'];S[:,6]=t['h'];SMP.append(S);chart[y:y+b+2,x:x+a+2]=k;ptr.append((n0,x,y,a+2,b+2));n0+=len(p)
nA=n0
# --- sol : image à part
FX,FZ=(-31.4,31.4),(-48.6,47.2);FW,FH=1536,1024;zz,xx=np.mgrid[0:FH,0:FW];S=np.zeros((FW*FH,8),np.float32);S[:,2]=(FZ[0]+(xx.ravel()+.5)/FW*(FZ[1]-FZ[0]));S[:,0]=FX[0]+(zz.ravel()+.5)/FH*(FX[1]-FX[0]);S[:,1]=.03;S[:,4]=1;S[:,6]=.06;S[:,7]=-1;SMP.append(S);nF=n0;n0+=len(S)
GW,GH=384,256;zz,xx=np.mgrid[0:GH,0:GW];S=np.zeros((GW*GH,8),np.float32);S[:,2]=(FZ[0]+(xx.ravel()+.5)/GW*(FZ[1]-FZ[0]));S[:,0]=FX[0]+(zz.ravel()+.5)/GH*(FX[1]-FX[0]);S[:,1]=.03;S[:,4]=1;S[:,6]=.06;S[:,7]=-2;SMP.append(S);nG=n0;n0+=len(S)
# --- petites pièces : moyenne de quelques points près de chaque coin
VQ=J['VTX'];K=6;rng=np.random.default_rng(1);S=np.zeros((len(VQ)*4*K,8),np.float32);i=0
for t in VQ:
    q=np.array(t['q'],float)
    for c in range(4):
        s=rng.random((K,1))*.42+.04;u=rng.random((K,1))*.5+.1
        if c in(1,2):s=1-s
        if c in(2,3):u=1-u
        S[i:i+K,:3]=(q[0]*(1-s)+q[1]*s)*(1-u)+(q[3]*(1-s)+q[2]*s)*u;S[i:i+K,3:6]=t['n'];S[i:i+K,6]=min(t['h'],.12);i+=K
SMP.append(S);nV=n0;n0+=len(S)
# --- feuilles : un éclairement par sommet et par bac
nP=n0;PI=[]
for pl in J['PL']:
    v=np.array(pl['v']);ix=np.array(pl['i']).reshape(-1,3);nn=np.zeros((len(v),3));fn=np.cross(v[ix[:,1],:3]-v[ix[:,0],:3],v[ix[:,2],:3]-v[ix[:,0],:3]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12;fn[fn[:,1]<0]*=-1
    for c in range(3):np.add.at(nn,ix[:,c],fn)
    nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9
    for po in pl['poses']:
        s=-1 if po['ry'] else 1;S=np.zeros((len(v),8),np.float32);S[:,:3]=v[:,:3]*[s,1,s]+po['p'];S[:,3:6]=nn*[s,1,s];S[:,7]=1;SMP.append(S);n0+=len(S)
A=np.concatenate(SMP);A.tofile('points.bin');t=time.time();subprocess.run(['./cuisson','points.bin','lumiere.bin',SPP],check=True);print('calcul %.0f s'%(time.time()-t))
np.savez('plan.npz',ptr=np.array(ptr),chart=chart,nA=nA,nF=nF,nG=nG,GW=GW,GH=GH,nV=nV,nP=nP,FW=FW,FH=FH,K=K,HP=HP,W=W);json.dump({'C':[[int(a),int(b),int(c),bool(d)] for a,b,c,d in C],'R':{str(k):v for k,v in R.items()}},open('plan.json','w'))
