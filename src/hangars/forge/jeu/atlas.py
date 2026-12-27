# atlas.py : garde les triangles vus, refait un atlas 2048 dont la finesse suit la taille à l'écran, y reporte la couleur cuite
import numpy as np,cv2,json,xatlas
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
z=np.load('jeu/tri.npz');P,U,M=z['P'],z['U'],z['M'];vu=np.array(json.load(open('jeu/vus.json')));EMI={'lave':0,'fusion':1,'lueur':2,'lumiere':3,'braise':4,'vitre':5}
k=vu>0;P,U,M,vu=P[k],U[k],M[k],vu[k];em=np.array([m in EMI for m in M]);N=2048;S=2
q=P[~em];u=U[~em];m=M[~em];v=vu[~em];n=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);aire=np.linalg.norm(n,axis=1)/2;axe=np.abs(n).argmax(1)
_,w=np.unique(np.round(q.reshape(-1,3)*2000).astype(int),axis=0,return_inverse=True);w=w.reshape(-1,3);nv=w.max()+1
comp=connected_components(coo_matrix((np.ones(len(w)*2),(np.r_[w[:,0],w[:,1]],np.r_[w[:,1],w[:,2]])),(nv,nv)),False)[1][w[:,0]]
d=np.sqrt(v/np.maximum(aire,1e-6));den=np.empty(len(q))
for c in np.unique(comp):
    i=np.where(comp==c)[0];o=i[np.argsort(d[i])];a=np.cumsum(aire[o]);den[i]=np.clip(d[o[np.searchsorted(a,a[-1]*.7)]],3.5,17)
den[m=='sol']=17
pos=(q*den[:,None,None]).reshape(-1,3).astype(np.float32)
# sommets soudés par composante et par matière, pour des îlots continus
K=np.c_[np.round(pos*50).astype(int),np.repeat(comp,3)];_,i0,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();V=pos[i0]
def atlas(d):
    A=xatlas.Atlas();A.add_mesh(V,inv.reshape(-1,3).astype(np.uint32));co=xatlas.ChartOptions();co.max_cost=5.;co.normal_deviation_weight=1.;co.roundness_weight=.01;co.straightness_weight=3.;co.normal_seam_weight=1.;co.max_iterations=2;po=xatlas.PackOptions();po.padding=3;po.bilinear=True;po.texels_per_unit=d;po.resolution=N;po.bruteForce=True;A.generate(co,po);return A
bas,haut,A,s=.6,1.0,None,0     # plus grande échelle qui tient dans une seule page
for _ in range(7):
    e=(bas+haut)/2;Q=atlas(e);print('échelle',round(e,3),Q.width,Q.height,'pages',Q.atlas_count,'îlots',Q.chart_count)
    if Q.atlas_count==1:bas,A,s=e,Q,e
    else:haut=e
vm,ix,uv=A[0];uv=(uv*[A.width,A.height])[ix]   # pixels, par triangle
print('texels par mètre : sol',round(17*s,1),'| médiane',round(float(np.median(den))*s,1),'| max',round(den.max()*s,1))
src=np.load('jeu/couleur.npy');NS=N*S;mx=np.zeros((NS,NS,2),np.float32)-1
for dil in(5.,0.):
    for t in range(len(uv)):
        a=uv[t]*S;b=u[t]*4096
        e1,e2=a[1]-a[0],a[2]-a[0];D=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(D)<1e-6:continue
        x0,y0=np.floor(a.min(0)-dil).astype(int);x1,y1=np.ceil(a.max(0)+dil).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,NS),min(y1,NS)
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);X-=a[0,0];Y-=a[0,1];l1=(X*e2[1]-Y*e2[0])/D;l2=(e1[0]*Y-e1[1]*X)/D;l0=1-l1-l2
        h=[abs(D)/max(np.hypot(*(a[(j+2)%3]-a[(j+1)%3])),1e-6) for j in range(3)];ok=(l0*h[0]>=-dil-.01)&(l1*h[1]>=-dil-.01)&(l2*h[2]>=-dil-.01)
        if dil:ok&=mx[y0:y1,x0:x1,0]<0
        L0,L1,L2=np.clip(l0,0,1),np.clip(l1,0,1),np.clip(l2,0,1);sm=L0+L1+L2;o=(L0[...,None]*b[0]+L1[...,None]*b[1]+L2[...,None]*b[2])/sm[...,None]-.5;mx[y0:y1,x0:x1][ok]=o[ok]
im=cv2.remap(src[...,::-1],mx[...,0],mx[...,1],cv2.INTER_LINEAR);ma=(mx[...,0]>=0)
# bourrage des vides par moyennes, utile aux mipmaps et à la compression
ex=open('coder.py').read();exec(ex[ex.index('def bouche'):ex.index('R=json.load')])
f=bouche(im.astype(np.float32),ma);f=cv2.resize(f,(N,N),interpolation=cv2.INTER_AREA);cv2.imwrite('jeu/atlas.png',np.clip(f+.5,0,255).astype(np.uint8));print('rempli',ma.mean().round(3))
np.savez('jeu/pret.npz',P=q,UV=uv/N,M=m,axe=axe,PE=P[em],ME=M[em]);print(len(q),'triangles éclairés,',int(em.sum()),'lumineux')
