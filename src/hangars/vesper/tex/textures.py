import numpy as np, cv2
W,H=128,256;A=np.zeros((512,512,3),np.float32);rng=np.random.default_rng(4)
v,u=np.mgrid[0:H,0:W].astype(np.float32);u=(u+.5)/W;v=1-(v+.5)/H;x=np.abs(u-.5)*2
hexa=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def mix(a,b,t):t=np.clip(t,0,1)[...,None];return a*(1-t)+b*t
def feuille(base,pointe,nerv,bord,freq,pente,fn,fb,lb=.12):
    c=mix(hexa(base),hexa(pointe),v**1.2);ph=(v-x*pente)*freq;s=.5+.5*np.cos(ph*2*np.pi);c=mix(c,hexa(nerv),(s**14)*fn*(1-x*.6));c=c*(1-.13*(1-s)[...,None])
    c=mix(c,hexa(bord),np.clip((x-(1-lb))/lb,0,1)*fb);c=mix(c,hexa(nerv),np.exp(-(x/.055)**2)*.85);c=c*(.68+.32*np.clip(v*4,0,1))[...,None];return c
T=[feuille('#2f6a34','#5f9b46','#b9d488','#24522b',17,.38,.55,.4),feuille('#4f8a35','#c9b83e','#efe08a','#e2c750',9,.45,.7,.75,.3),feuille('#3b7049','#6c9a63','#9dbf90','#cfd9a4',2,.0,.0,.8,.14),feuille('#3f7d33','#86b04c','#c3d98a','#4f8a3a',12,.4,.45,.3),
   feuille('#6f8f4a','#5f8c42','#7ea354','#5f8c42',1,0,0,0),feuille('#8f2a78','#e573c6','#ffd0ef','#d94fae',5,.6,.4,.35),feuille('#c4553a','#f3a583','#ffe3c4','#e87d63',5,.6,.4,.35),feuille('#6b4e35','#7d6247','#8c7355','#5a4230',3,0,0,0)]
for k,t in enumerate(T):A[(k>>2)*H:(k>>2)*H+H,(k%4)*W:(k%4)*W+W]=t*(1+rng.normal(0,.012,(H,W,1)))
cv2.imwrite('feuilles.png',(np.clip(A,0,1)*255+.5).astype(np.uint8)[:,:,::-1])
g=np.linspace(0,1,256);a=(np.exp(-g*4.4)-np.exp(-4.4))/(1-np.exp(-4.4));D=np.full((4,256,4),255,np.uint8);D[...,3]=(a*235+.5).astype(np.uint8);cv2.imwrite('degrade.png',D)
