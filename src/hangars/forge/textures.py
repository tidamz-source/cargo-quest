import numpy as np,cv2,os
os.makedirs('tex',exist_ok=True);rng=np.random.default_rng(7)
def bruit(n,beta,ax=1.,ay=1.,seed=0,lo=0):
    r=np.random.default_rng(seed);fx=np.fft.rfftfreq(n)*n*ax;fy=np.fft.fftfreq(n)[:,None]*n*ay;f=np.sqrt(fx*fx+fy*fy);f[0,0]=1
    A=f**(-beta/2)*(f>=lo);A[0,0]=0;S=A*np.exp(2j*np.pi*r.random(A.shape));z=np.fft.irfft2(S,s=(n,n)).astype(np.float32);return z/z.std()
def sm(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rayures(n,k,seed,lmin,lmax,horiz=False):
    r=np.random.default_rng(seed);I=np.zeros((n,n),np.float32)
    for _ in range(k):
        x,y=r.random(2)*n;a=r.normal(0,.12)+(0 if horiz else r.choice([0,np.pi/2,.6]));l=r.uniform(lmin,lmax);p=(int(x),int(y));q=(int(x+np.cos(a)*l),int(y+np.sin(a)*l));L=np.zeros((n,n),np.uint8);cv2.line(L,p,q,255,1,cv2.LINE_AA);I=np.maximum(I,L.astype(np.float32)/255*r.uniform(.2,1))
    return I
def ecrit(nom,alb,rough,metal=None):
    cv2.imwrite(f'tex/{nom}.jpg',np.clip(alb[...,::-1]*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,84])
    o=np.zeros(rough.shape+(3,),np.float32);o[...,1]=rough;o[...,0]=1;o[...,2]=1;cv2.imwrite(f'tex/{nom}_orm.jpg',cv2.resize(np.clip(o*255,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,86])
# tôle : lisse, teinte et brillance varient (coulures verticales, salissures, quelques éclats), 8 m
n=2048;g=bruit(n,3.4,seed=1);f=bruit(n,2.7,seed=2,lo=7);c=bruit(n,3.,ax=.5,ay=7,seed=3);c2=bruit(n,2.5,ax=.6,ay=16,seed=4,lo=6)
sale=sm(g*.8+f*.35,.2,2.2);coul=sm(c*.8+c2*.35+g*.4,.5,2.4);rouil=sm(g*.55+f*.5+c2*.35,1.6,2.6);ecl=sm(bruit(n,2.2,seed=9,lo=30)+g*.5,2.7,3.1);ray=rayures(n,90,5,30,260)
L=.86+.045*g+.03*f;L=L*(1-.3*sale)*(1-.3*coul)+.10*ecl+.05*ray
alb=np.stack([L,L*.985,L*.965],-1);alb=alb*(1-rouil[...,None]*.6)+np.array([.66,.40,.25],np.float32)*rouil[...,None]*.6*(.8+.1*f[...,None])
ro=.80+.05*g+.05*f+.14*sale+.12*coul+.16*rouil-.16*ecl-.10*ray
ecrit('tole',np.clip(alb,.1,1),np.clip(ro,.45,1))
# sol : acier foncé, zones polies par le passage, traces ; 12 m
n=2048;g=bruit(n,3.2,seed=11);f=bruit(n,2.6,seed=12,lo=10);h=bruit(n,2.9,ax=5,ay=1,seed=13)
poli=sm(g*.8+h*.5,.1,1.7);tache=sm(bruit(n,3.,seed=14)+f*.35,1.2,2.4);ray=rayures(n,190,15,40,460);
L=.80+.05*g+.045*f+.07*poli-.22*tache+.05*ray;alb=np.stack([L*1.0,L*.985,L*.965],-1)
ro=.98-.42*poli+.06*f+.10*tache-.12*ray;ecrit('sol',np.clip(alb,.1,1),np.clip(ro,.35,1))
# métal en fusion : croûte sombre et veines vives, 6 m (canaux) ; tourbillon (four)
n=512;yy,xx=np.mgrid[0:n,0:n].astype(np.float32);
def rampe(v):
    P=np.array([0,.25,.5,.75,1.]);C=np.array([[.30,.035,.0],[.85,.16,.01],[1.,.36,.04],[1.,.62,.16],[1.,.90,.52]]);return np.stack([np.interp(v,P,C[:,i]) for i in range(3)],-1)
a=bruit(n,3.4,seed=21);b=bruit(n,3.1,seed=22,lo=4);b2=bruit(n,3.,seed=23,lo=9);v=np.clip(.60+.13*a+.10*b2-.42*sm(1-np.abs(b+a*.2)*3.4,.1,1)*sm(a*-1+.6*b2,-.6,1.2),0,1)
lin=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
cv2.imwrite('tex/lave.jpg',(lin(rampe(v))[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
u=(xx/n-.5)*2;w=(yy/n-.5)*2;r=np.hypot(u,w);ang=1.9*np.exp(-r*1.1);uu=u*np.cos(ang)-w*np.sin(ang);ww=u*np.sin(ang)+w*np.cos(ang)
q=bruit(n,3.5,seed=31)+.6*bruit(n,3.2,seed=32,lo=4);q=cv2.remap(q,((uu*.45+.5)*n).astype(np.float32),((ww*.9+.5)*n).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
v=np.clip(.80+.15*q-.42*sm(r+.08*q,.35,1.05),0.12,1);cv2.imwrite('tex/fusion.jpg',(lin(rampe(v))[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
