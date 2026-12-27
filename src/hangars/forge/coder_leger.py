# coder_leger.py : lumière x couleur fine / couleur simple, relief ; écrit les images du jeu de cartes léger
import numpy as np,cv2,json,struct,os,sys,re
src=open('coder.py').read();exec(src[:src.index('R=json.load')])
def cat(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i,k,d):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];return np.frombuffer(B,d,a['count']*(1 if a['type']=='SCALAR' else k),v['byteOffset']+a.get('byteOffset',0)).reshape(-1,k)
    for m in g['meshes']:
        for p in m['primitives']:
            if 'TEXCOORD_1' in p['attributes']:yield g['materials'][p['material']],acc(p['attributes']['TEXCOORD_1'],2,np.uint16)/65535.,acc(p['indices'],3,{5123:np.uint16,5125:np.uint32}[g['accessors'][p['indices']]['componentType']])
def base(N):
    # couleur du matériau simple, rastérisée dans l'atlas avec un pixel de débord
    I=np.zeros((N,N,3),np.float32);M=np.zeros((N,N),np.uint8)
    for mat,uv,ix in cat('hl.glb'):
        c=mat['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1])[:3]
        for t in ix:
            q=np.round((uv[t]*N-.5)*256).astype(np.int32);cv2.fillConvexPoly(I,q,[float(x) for x in c],8,8);cv2.polylines(I,[q],True,[float(x) for x in c],2,8,8)
    return I
def srgb(v):return np.where(v<=.0031308,v*12.92,1.055*np.clip(v,0,None)**(1/2.4)-.055)
R={};ks=[k for k in('blanc','feu') if os.path.exists(f't_{k}.npy') and (len(sys.argv)<2 or k in sys.argv[1])]
cf=np.load('t_couleur.npy');mc=cf[...,3]>.5
for n in ks:
    d=np.load(f't_{n}.npy');N=d.shape[0];m=d[...,3]>.5;a=np.nan_to_num(d[...,:3]);a=bouche(np.minimum(a,60),m);a=np.maximum(debruite(a),0)
    c=bouche(cf[...,:3],mc);c=cv2.resize(c,(N,N),interpolation=cv2.INTER_AREA) if c.shape[0]!=N else c
    k=np.clip(c/np.maximum(base(N),.004),.05,3.);k=np.where(m[...,None],k,1);a=bouche(a*k,m);M=float(np.percentile(a[m].max(-1),99.93));print(n,'rempli',m.mean().round(3),'échelle',round(M,3))
    v=srgb(np.clip(a/M,0,1))*255+np.random.default_rng(1).random(a.shape,np.float32)-.5;I=np.clip(np.round(v),0,255).astype(np.uint8)[...,::-1];nom={'blanc':'lumiere-blanche','feu':'lumiere-feu'}[n]
    q=[cv2.IMWRITE_JPEG_QUALITY,88,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444];cv2.imwrite(f'site/{nom}.jpg',I,q);R[n]=M
    if N>2048:cv2.imwrite(f'site/{nom}-2k.jpg',cv2.resize(I,(2048,2048),interpolation=cv2.INTER_AREA),q)
    print(nom,os.path.getsize(f'site/{nom}.jpg')//1024,'Ko')
if len(R)==2:json.dump(R,open('lum.json','w'))
if os.path.exists('t_normale.npy'):
    d=np.load('t_normale.npy');m=d[...,3]>.5;a=d[...,:3].copy();a[~m]=[.5,.5,1];w=a*2-1;l=np.linalg.norm(w,axis=-1,keepdims=True);w=np.where(l>.3,w/np.maximum(l,1e-6),[0,0,1]);bad=(w[...,2]<.2);w[bad]=[0,0,1];a=bouche((w*.5+.5).astype(np.float32),m|bad)
    for s,f in((4096,'relief-4k'),(2048,'relief')):
        x=cv2.resize(a,(s,s),interpolation=cv2.INTER_AREA) if s!=a.shape[0] else a;cv2.imwrite(f'tex/{f}.jpg',np.clip(np.round(x*255),0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,88,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]);print(f,os.path.getsize(f'tex/{f}.jpg')//1024,'Ko')
