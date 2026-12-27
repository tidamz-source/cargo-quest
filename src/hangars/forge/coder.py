# coder.py : débruite (OIDN RTLightmap), bouche les trous, encode en JPEG sRGB avec une échelle
import ctypes as ct,numpy as np,cv2,json,glob,os,sys
L=glob.glob('/usr/local/lib/python3.13/dist-packages/bpy/lib/')[0];[ct.CDLL(p,ct.RTLD_GLOBAL) for p in sorted(glob.glob(L+'libtbb*.so*'))[:4]]
o=ct.CDLL(L+'libOpenImageDenoise.so.2',ct.RTLD_GLOBAL);V=ct.c_void_p
for f,r,a in(('oidnNewDevice',V,[ct.c_int]),('oidnCommitDevice',None,[V]),('oidnNewFilter',V,[V,ct.c_char_p]),('oidnSetSharedFilterImage',None,[V,ct.c_char_p,V,ct.c_int]+[ct.c_size_t]*5),('oidnSetFilterBool',None,[V,ct.c_char_p,ct.c_bool]),('oidnSetFilterInt',None,[V,ct.c_char_p,ct.c_int]),('oidnCommitFilter',None,[V]),('oidnExecuteFilter',None,[V]),('oidnGetDeviceError',ct.c_int,[V,ct.POINTER(ct.c_char_p)])):
    q=getattr(o,f);q.restype=r;q.argtypes=a
def debruite(a):
    a=np.ascontiguousarray(a.astype(np.float32));b=np.zeros_like(a);h,w,_=a.shape;d=o.oidnNewDevice(1);o.oidnCommitDevice(d);f=o.oidnNewFilter(d,b'RT');o.oidnSetFilterBool(f,b'hdr',True)
    o.oidnSetSharedFilterImage(f,b'color',a.ctypes.data,3,w,h,0,0,0);o.oidnSetSharedFilterImage(f,b'output',b.ctypes.data,3,w,h,0,0,0);o.oidnSetFilterInt(f,b'maxMemoryMB',2500);o.oidnCommitFilter(f);o.oidnExecuteFilter(f);m=ct.c_char_p();e=o.oidnGetDeviceError(d,ct.byref(m));print('oidn',e,m.value);return b
def bouche(a,m):
    # remplit hors des îlots par moyennes successives (évite les liserés noirs aux coutures et en mipmap)
    P=[(a*m[...,None],m.astype(np.float32))]
    while P[-1][1].shape[0]>4:
        x,w=P[-1];s=x.shape[0]//2;P.append((cv2.resize(x,(s,s),interpolation=cv2.INTER_AREA),cv2.resize(w,(s,s),interpolation=cv2.INTER_AREA)))
    y=P[-1][0]/np.maximum(P[-1][1],1e-6)[...,None]
    for x,w in P[-2::-1]:y=cv2.resize(y,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_LINEAR);k=np.clip(w,0,1)[...,None];y=np.where(k>1e-3,x/np.maximum(k,1e-3),y)
    return y
R=json.load(open('lum.json')) if os.path.exists('lum.json') else {}
for n in sys.argv[1:]:
    d=np.load(n+'.npy');m=d[...,3]>.5;a=np.nan_to_num(d[...,:3]);print(n,a.shape,'rempli',m.mean().round(3),'centiles',np.percentile(a[m].max(-1),[50,90,99,99.9]).round(3))
    a=bouche(np.minimum(a,60),m);a=debruite(a);a=bouche(np.maximum(a,0),m);M=float(np.percentile(a[m].max(-1),99.93))
    v=np.clip(a/M,0,1);v=np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055);N=v.shape[0]
    # tramage léger contre les paliers dans les zones sombres
    v=v*255+np.random.default_rng(1).random(v.shape,np.float32)-.5;I=np.clip(np.round(v),0,255).astype(np.uint8)[...,::-1];nom={'blanc':'lumiere-blanche','feu':'lumiere-feu'}[n]
    cv2.imwrite(f'site/{nom}.jpg',I,[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]);cv2.imwrite(f'site/{nom}-2k.jpg',cv2.resize(I,(2048,2048),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]) if N>2048 else None;R[n]=M;print(nom,'échelle',round(M,3),os.path.getsize(f'site/{nom}.jpg')//1024,'Ko')
json.dump(R,open('lum.json','w'))
