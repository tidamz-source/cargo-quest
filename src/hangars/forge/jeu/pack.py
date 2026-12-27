# pack.py : assemble le module p53_forge.js (géométrie, couleur cuite, panorama, grain)
import numpy as np,json,base64,io,sys,cv2
from PIL import Image
z=np.load('jeu/pret.npz');P,UV,M,ax,PE,ME=[z[k] for k in('P','UV','M','axe','PE','ME')];K={'lave':0,'fusion':1,'lueur':2,'lumiere':3,'braise':4,'vitre':5};E=float(max(np.abs(P).max(),np.abs(PE).max()))*1.0001
def paquet(p,g,uv):
    q=np.round(p.reshape(-1,3)/E*32767).astype('i4');g=np.repeat(np.round(np.asarray(g)/8*32767).astype('i4'),3)[:,None];c=[q,g]
    if uv is not None:c.append(np.round(np.clip(uv.reshape(-1,2),0,1)*65535).astype('i4'))
    C=np.hstack(c);_,i,inv=np.unique(C,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();o=np.argsort(i);r=np.empty_like(o);r[o]=np.arange(len(o));C=C[i[o]];ix=r[inv]
    t=ix.reshape(-1,3);t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];assert len(C)<65536;return C[:,:4].astype('<i2'),C[:,4:].astype('<u2') if uv is not None else None,t.ravel().astype('<u2')
s=M=='sol';sans=np.isin(M,['cadre','gris','ambre']);g=np.where(sans,3,ax)
L=[paquet(P[~s],g[~s],UV[~s]),paquet(P[s],g[s],UV[s]),paquet(PE,[K[m] for m in ME],None)]
B=b''.join(q.tobytes() for q,_,_ in L)+b''.join(u.tobytes() for _,u,_ in L if u is not None)+b''.join(i.tobytes() for *_,i in L)
def webp(im,q):b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return b.getvalue()
atlas=webp(Image.open('jeu/atlas.png').convert('RGB'),80);ciel=webp(Image.open('jeu/ciel.png').convert('RGB'),74)
# grain : écart à la moyenne, 128 = neutre ; le métal en fusion est stocké tel quel
n=512;gr=lambda f:cv2.cvtColor(cv2.resize(cv2.imread(f'tex/{f}.jpg'),(n,n),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)
def ecart(a,k):return np.clip(128*(1+(a/a.mean()-1)*k),0,255)
v=gr('lave');v=np.clip((v-np.percentile(v,1))/(np.percentile(v,99)-np.percentile(v,1)),0,1)*255
grain=webp(Image.fromarray(np.hstack([ecart(gr('tole'),1.25),ecart(gr('sol'),1.2),v]).astype(np.uint8)),72)
tri=sum(len(i)//3 for *_,i in L);b64=lambda b:base64.b64encode(b).decode();te={'e':round(E,5),'n':[[len(q),len(i),int(u is not None)] for q,u,i in L]}
t=open('jeu/p53_modele.js').read().replace('__TRI__',f'{tri:,}'.replace(',',' ')).replace('__TETE__',json.dumps(te,separators=(',',':'))).replace('__GEO__',b64(B)).replace('__ATLAS__',b64(atlas)).replace('__CIEL__',b64(ciel)).replace('__GRAIN__',b64(grain))
open(sys.argv[1],'w').write(t);print(tri,'triangles |',sum(len(q) for q,*_ in L),'sommets | géométrie',len(B)//1024,'Ko | couleur',len(atlas)//1024,'| ciel',len(ciel)//1024,'| grain',len(grain)//1024,'| module',len(t)//1024,'Ko')
