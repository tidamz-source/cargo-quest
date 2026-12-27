# couleur.py : couleur finale des parois (lumière blanche + feu, matière, rendu tonal de la visionneuse) dans l'atlas UV1 d'origine
import numpy as np,cv2,json,struct
src=open('coder_leger.py').read();exec(src[:src.index('R={};ks=')])
cf=np.load('t_couleur.npy');mc=cf[...,3]>.5;N=4096
def lumiere(n):
    d=np.load(f't_{n}.npy');m=d[...,3]>.5;a=bouche(np.minimum(np.nan_to_num(d[...,:3]),60),m);a=np.maximum(debruite(a),0);a=cv2.resize(a,(N,N),interpolation=cv2.INTER_LINEAR) if a.shape[0]!=N else a;return a,m
DB,DF=1.7,.64;b,m=lumiere('blanc');f,_=lumiere('feu')
C=bouche(cf[...,:3],mc)            # couleur de la version fine (linéaire), nuance de chaque tôle comprise
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
T=lin(cv2.imread('tex/tole.jpg')[...,::-1].astype(np.float32)/255).reshape(-1,3).mean(0);print('moyenne tôle',T)
rad=(b*DB+f*DF+np.array([.0040,.0036,.0033])*11.7*DB)*C*.84*T*1.28   # .84 : part diffuse moyenne ; 1.28 : reflets que la visionneuse ajoute
# rendu tonal AgX de three.js, exposition 1.6, puis étalonnage de la visionneuse
def agx(c):
    A=np.array([[.856627153315983,.137318972929847,.11189821299995],[.0951212405381588,.761241990602591,.0767994186031903],[.0482516061458583,.101439036467562,.811302368396859]])
    O=np.array([[1.1271005818144368,-.1413297634984383,-.14132976349843826],[-.11060664309660323,1.157823702216272,-.11060664309660294],[-.016493938717834573,-.016493938717834257,1.2519364065950405]])
    S=np.array([[.6274,.0691,.0164],[.3293,.9195,.0880],[.0433,.0113,.8956]]);R=np.array([[1.6605,-.1246,-.0182],[-.5876,1.1329,-.1006],[-.0728,-.0083,1.1187]])
    c=c@S;c=c@A;c=np.clip((np.log2(np.maximum(c,1e-10))+12.47393)/(4.026069+12.47393),0,1);x=c;x2=x*x;x4=x2*x2
    c=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;c=c@O;c=np.maximum(c,0)**2.2;return np.clip(c@R,0,1)
out=np.empty_like(rad,np.float32)
for i in range(0,N,512):
    c=srgb(agx(rad[i:i+512]*1.6));l=(c@np.array([.2126,.7152,.0722]))[...,None];c=l+(c-l)*1.22;c=np.clip(c,0,1);c=c+(c*c*(3-2*c)-c)*.5;out[i:i+512]=np.clip(c,0,1)
np.save('jeu/couleur.npy',(out*255+.5).astype(np.uint8));np.save('jeu/masque.npy',m);print(out[m].mean(0))
cv2.imwrite('p.png',cv2.resize((out[...,::-1]*255).astype(np.uint8),(1200,1200),interpolation=cv2.INTER_AREA))
