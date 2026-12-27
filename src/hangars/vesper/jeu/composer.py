import json,numpy as np,cv2,sys,base64
EXPO=float(sys.argv[1]) if len(sys.argv)>1 else 1.9
P=np.load('plan.npz');Q=json.load(open('plan.json'));J=json.load(open('leger.json'));O=np.fromfile('lumiere.bin',np.float32).reshape(-1,9);W,HP,FW,FH,K=[int(P[k]) for k in('W','HP','FW','FH','K')];nA,nF,nV,nP=[int(P[k]) for k in('nA','nF','nV','nP')]
def agx(c):  # même courbe que la visionneuse
    c=np.maximum(c,0)*EXPO*np.array([.97,1.,1.05])
    M=np.array([[.6274,.3293,.0433],[.0691,.9195,.0113],[.0164,.0880,.8956]]);I=np.array([[.856627153315983,.0951212405381588,.0482516061458583],[.137318972929847,.761241990602591,.101439036467562],[.11189821299995,.0767994186031903,.811302368396859]])
    Oo=np.array([[1.1271005818144368,-.11060664309660323,-.016493938717834573],[-.1413297634984383,1.157823702216272,-.016493938717834257],[-.14132976349843826,-.11060664309660294,1.2519364065950405]]);R=np.array([[1.6605,-.5876,-.0728],[-.1246,1.1329,-.0083],[-.0182,-.1006,1.1187]])
    x=np.log2(np.maximum(c@M.T@I.T,1e-10));x=np.clip((x+12.47393)/(4.026069+12.47393),0,1);x2=x*x;x4=x2*x2;x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232
    x=np.maximum(x@Oo.T,0)**2.2;x=np.clip(x@R.T,0,1);x=np.clip(x,0,1);return np.where(x<=.0031308,x*12.92,1.055*np.power(x,1/2.4)-.055)
def lisse(E,mask,s,k):  # flou borné à la face
    n=mask.astype(np.float32);b=cv2.GaussianBlur(E*n[...,None],(0,0),s,borderType=cv2.BORDER_CONSTANT);w=cv2.GaussianBlur(n,(0,0),s,borderType=cv2.BORDER_CONSTANT);return b/np.maximum(w,1e-4)[...,None]
AT=np.zeros((HP,W,3),np.float32)
for k,(o,x,y,a,b) in enumerate(P['ptr']):
    d=O[o:o+a*b].reshape(b,a,9);E=d[...,6:9].copy();m=(d[...,3:6].sum(-1)>0)
    if a*b>60 and m.any():
        # écrête les points chauds puis lisse, en gardant les changements de matière
        med=np.median(E[m],0)*4+.05;E=np.minimum(E,med);E=lisse(E,m,1.6 if min(a,b)<30 else 2.6,0)
    elif m.any():E[:]=E[m].mean(0)
    L=d[...,:3]+d[...,3:6]*E;AT[y:y+b,x:x+a]=L
AI=agx(AT.reshape(-1,3)).reshape(HP,W,3)
F=O[nF:nF+FW*FH].reshape(FH,FW,9);nG,GW,GH=[int(P[k]) for k in('nG','GW','GH')];g=O[nG:nG+GW*GH].reshape(GH,GW,9);m=(g[...,3:6].sum(-1)>0);gi=np.minimum(g[...,6:9],np.median(g[...,6:9][m],0)*4);gi=lisse(gi,m,1.3,0);E=cv2.resize(gi,(FW,FH),interpolation=cv2.INTER_CUBIC)
L=F[...,:3]+F[...,3:6]*E
FI=agx(L.reshape(-1,3)).reshape(FH,FW,3)
# lueur des néons posée sur le sol (la lumière rasante d'un néon à fleur de sol ne se calcule pas)
xx,zz=np.meshgrid((np.arange(FW)+.5)/FW*95.8-48.6,(np.arange(FH)+.5)/FH*62.8-31.4);r=np.hypot(xx,zz);px=.062
cov=lambda d,w:np.clip((w-d)/px+.5,0,1)      # couverture d'un trait de demi-largeur w, bords adoucis
fl=np.maximum(cov(np.abs(r-14.6),.05),cov(np.abs(np.abs(xx)-31.6),.05)*(np.abs(zz)<17.5)*(np.abs(zz)>.5))[...,None]*.75;FI=FI*(1-fl)+np.clip(FI*1.5+.22,0,.9)*fl
dl=np.minimum(np.abs(np.abs(zz)-18),np.abs(r-16));dl=np.minimum(dl,np.where((np.abs(xx)>16)&(xx<46.4),np.abs(zz),99));tr=cov(dl,.13)[...,None];FI=FI*(1-tr)+np.array([1,.66,.86])*tr
g=np.exp(-np.maximum(dl-.1,0)/.55)*.42+np.exp(-np.maximum(dl-.1,0)/1.9)*.10;gp=np.where(np.abs(zz)<20,np.exp(-(xx+47.3)/2.6),0)*.5;g=np.clip(g+gp,0,.8)[...,None]*np.array([1.,.45,.78]);FI=1-(1-FI)*(1-g*.8)
AI8=(np.clip(AI,0,1)*255+.5).astype(np.uint8);FI8=(np.clip(FI,0,1)*255+.5).astype(np.uint8);cv2.imwrite('planche.png',AI8[:,:,::-1]);cv2.imwrite('sol.png',FI8[:,:,::-1])
# --- couleurs des petites pièces
V=O[nV:nP].reshape(-1,4,K,9);cv=agx((V[...,:3]+V[...,3:6]*np.minimum(V[...,6:9],3)).mean(2).reshape(-1,3)).reshape(-1,4,3)
# --- végétation : facteur appliqué à la texture de feuille, borné à 2
def lin(c):return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
tx=cv2.imread('../tex/feuilles.png')[:,:,::-1].astype(np.float32)/255;o=nP;PC=[]
for pl in J['PL']:
    v=np.array(pl['v']);uv=v[:,3:5];col=tx[np.clip((uv[:,1]*512).astype(int),0,511),np.clip((uv[:,0]*512).astype(int),0,511)];col=np.maximum(col*.7+.3*np.array([.34,.5,.26]),.04)
    for po in pl['poses']:
        E=O[o:o+len(v),6:9];o+=len(v);PC.append(np.clip(agx(lin(col)*E)/col,0,1.99))
json.dump(1,open('ok.json','w'));np.savez('couleurs.npz',cv=cv,**{f'pc{i}':c for i,c in enumerate(PC)})
print('moyennes planche',AI.mean((0,1)).round(2),'sol',FI.mean((0,1)).round(2),'feuilles',np.mean([c.mean() for c in PC]).round(2))
