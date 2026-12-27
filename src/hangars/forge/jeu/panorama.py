import numpy as np,cv2
A0,A1,E0,E1=-115,45,-30,30;W,H=1536,576;a=np.radians(A0+(np.arange(W)+.5)/W*(A1-A0))[None];e=np.radians(E1-(np.arange(H)+.5)/H*(E1-E0))[:,None]
d=np.stack([np.sin(a)*np.cos(e),np.sin(e)*np.ones_like(a),np.cos(a)*np.cos(e)],-1);out=np.zeros((H,W,3),np.float32);w=np.zeros((H,W,1),np.float32);f=600/np.tan(np.radians(33))
for k in range(6):
    im=cv2.imread(f'jeu/ciel{k}.jpg').astype(np.float32);y=np.radians(-105+30*k);F=np.array([np.sin(y),0,np.cos(y)]);R=np.array([-np.cos(y),0,np.sin(y)]);z=d@F;x=d@R;u=600+f*x/z;v=600-f*d[...,1]/z
    m=(z>.2)&(u>3)&(u<1196)&(v>3)&(v<1196);g=np.clip(1-np.abs(x/z)/.6,0,1)[...,None]**2*m[...,None];out+=cv2.remap(im,u.astype(np.float32),v.astype(np.float32),cv2.INTER_AREA)*g;w+=g
out/=np.maximum(w,1e-6);cv2.imwrite('jeu/ciel.png',np.clip(out,0,255).astype(np.uint8));cv2.imwrite('p.png',np.clip(out,0,255).astype(np.uint8))
