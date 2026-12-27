import numpy as np,json,base64,io,sys
from PIL import Image
d='geoj/';TW,TH=1024,1024
I=json.load(open(d+'info.json'));T=I['tons'];nm=[t['n'] for t in T]
P=np.fromfile(d+'pos.f32','f4').reshape(-1,3,3);UV=np.fromfile(d+'uv.f32','f4').reshape(-1,3,2)/[TW,TH];ton=np.fromfile(d+'ton.i32','i4');E=np.fromfile(d+'irr.f32','f4').reshape(TH,TW,3)
lin=lambda h:np.array([((v/255+.055)/1.055)**2.4 if v/255>.04045 else v/255/12.92 for v in(int(h[i:i+2],16) for i in(1,3,5))])
W=np.ones(3);C=lambda n:lin(next(t for t in T if t['n']==n)['c']);F=json.load(open('force.json'))
# memes couleurs de lumiere que la visionneuse
c1=(C('cyan')*.62+W*.38)*F[0];c2=(C('magenta')*.8+W*.2)*F[1];c3=C('blanc')*[.80,.97,1.16]*F[2]
L=E[...,0:1]*c1+E[...,1:2]*c2+E[...,2:3]*c3;mx=[float(np.percentile(L[...,i][L[...,i]>0],99.8)) for i in range(3)]
im=Image.fromarray(np.round(255*np.sqrt(np.clip(L/mx,0,1))).astype('u1'));b=io.BytesIO();im.save(b,'WEBP',quality=84,method=6);lum=b.getvalue();im.save('geoj/lum.png')
em={'cyan':('#3ccfff',1),'magenta':('#ef4dff',1),'faisceau':('#ef4dff',1),'blanc':('#fbf7f2',.85),'veille':('#c4d2de',.25),'cabine':('#5c93c4',.04)}
alb={t['n']:lin(t['c'])*(1-.65*t.get('m',0))/np.pi*1.12 for t in T};A=max(v.max() for k,v in alb.items() if k not in em)
u8=lambda v:[int(round(x)) for x in v]
pal=[u8(255*np.sqrt(np.clip(alb[n]/A,0,1))) for n in nm];hx=lambda h:[int(h[i:i+2],16) for i in(1,3,5)]
neons=[hx(em[n][0])+[int(em[n][1]*255)] if n in em else [0,0,0,0] for n in nm]
e=float(np.abs(P).max())*1.0001
def paquet(s,uv):
  p=np.round(P[s].reshape(-1,3)/e*32767).astype('i2');u=np.round(UV[s].reshape(-1,2)*65535).astype('u2');c=np.repeat(ton[s],3).astype('u1')
  K=np.c_[p.astype('i4'),u.astype('i4') if uv else np.zeros_like(u,'i4'),c.astype('i4')];_,i,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
  # ordre d'apparition : meilleur cache et meilleure compression
  o=np.argsort(i);r=np.empty_like(o);r[o]=np.arange(len(o));assert len(i)<65536;return p[i[o]],u[i[o]],c[i[o]],r[inv].astype('u2')
sol=np.array([nm[t]=='sol' for t in ton]);ne=np.array([nm[t] in em for t in ton])
p,u,c,ix=paquet(~sol&~ne,True);pn,_,cn,inn=paquet(ne,False)
B=p.tobytes()+u.tobytes()+ix.tobytes()+pn.tobytes()+inn.tobytes()+c.tobytes()+cn.tobytes()
q=np.unique(np.round(np.c_[P[sol].reshape(-1,3),UV[sol].reshape(-1,2)],5),axis=0);ii=[int(np.where((np.abs(q[:,:3]-v)<1e-3).all(1))[0][0]) for v in P[sol].reshape(-1,3)]
te={'n':[len(p),len(ix),len(pn),len(inn)],'e':round(e,5),'max':[round(v,4) for v in mx],'alb':round(float(A),5),'pal':pal,'neons':neons,'sol':[round(float(v)*2.1,5) for v in alb['sol']],'dalle':{'p':[round(float(v),3) for v in q[:,:3].reshape(-1)],'u':[round(float(v),5) for v in q[:,3:].reshape(-1)],'i':ii}}
s=open('jeu/p51_modele.js').read().replace('__TRI__',f'{len(ton):,}'.replace(',',' ')).replace('__TETE__',json.dumps(te,separators=(',',':'))).replace('__GEO__',base64.b64encode(B).decode()).replace('__LUM__',base64.b64encode(lum).decode()).replace('__CIEL__',base64.b64encode(open('ciel.webp','rb').read()).decode())
open(sys.argv[1],'w').write(s);print(len(ton),'triangles |',len(p)+len(pn),'sommets | geo',len(B)//1024,'Ko | lumiere',len(lum)//1024,'Ko | module',len(s)//1024,'Ko | max',np.round(mx,1))
