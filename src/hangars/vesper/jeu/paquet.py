import json,numpy as np,cv2,base64,io,sys
from PIL import Image
P=np.load('plan.npz');Q=json.load(open('plan.json'));J=json.load(open('leger.json'));CO=np.load('couleurs.npz');W,HP=int(P['W']),int(P['HP'])
b=lambda a:base64.b64encode(a.tobytes()).decode()
def webp(im,q,f=Image.LANCZOS,size=None):
    i=Image.fromarray(im[:,:,::-1]) if isinstance(im,np.ndarray) else im
    if size:i=i.resize(size,f)
    o=io.BytesIO();i.save(o,'WEBP',quality=q,method=6);return base64.b64encode(o.getvalue()).decode()
A=cv2.imread('planche.png');A[HP-8:,W-8:]=255                      # carré blanc pour les pièces colorées par sommet
sp,su,sc,si=[],[],[],[];wu=[(W-4)/W*65535,(HP-4)/HP*65535]
for k,(_,w,h,r) in enumerate(Q['C']):
    t=J['TEX'][k];x,y=Q['R'][str(k)];a,bb=(h,w) if r else (w,h);q=np.array(t['q']);o=len(sp)
    for s,v in t['v']:
        p=(q[0]*(1-s)+q[1]*s)*(1-v)+(q[3]*(1-s)+q[2]*s)*v;sp.append(p);u1,v1=(v,s) if r else (s,v);u1=min(max(u1,.4/a),1-.4/a);v1=min(max(v1,.4/bb),1-.4/bb);su.append([(x+1+u1*a)/W*65535,(y+1+v1*bb)/HP*65535]);sc.append([255]*3)
    si+= [i+o for i in t['i']]
for k,t in enumerate(J['VTX']):
    o=len(sp);sp+=t['q'];su+=[wu]*4;sc+=list(CO['cv'][k]*255);si+=[o,o+1,o+2,o,o+2,o+3]
assert len(sp)<65536
D=dict(sp=b(np.round(np.array(sp)*500).astype(np.int16)),su=b(np.round(np.array(su)).astype(np.uint16)),sc=b(np.round(np.array(sc)).astype(np.uint8)),si=b(np.array(si,np.uint16)))
for k in('led','rose'):D[k]=b(np.round(np.array(J['EMI'][k])*500).astype(np.int16))
ch=np.array(J['CH']);D['chp']=b(np.round(ch[:,:3]*500).astype(np.int16));D['chk']=b(np.round(ch[:,3]*255).astype(np.uint8))
n=0;D['pl']=[];nv=0
for pl in J['PL']:
    v=np.array(pl['v']);c=[]
    for po in pl['poses']:c.append(b(np.round(CO[f'pc{n}']*127.5).astype(np.uint8)));n+=1;nv+=len(v)
    D['pl'].append(dict(p=b(np.round(v[:,:3]*2000).astype(np.int16)),u=b(np.round(v[:,3:5]*65535).astype(np.uint16)),i=b(np.array(pl['i'],np.uint16)),at=[[po['p'][0],po['p'][2],-1 if po['ry'] else 1] for po in pl['poses']],c=c))
assert nv<65536,nv
D['planche']=webp(A,84);D['sol']=webp(cv2.imread('sol.png'),82);D['feuilles']=webp(cv2.imread('../tex/feuilles.png'),84)
ciel=np.fromfile('ciel.rgb',np.uint8).reshape(2048,4096,3)[:,:,::-1][:1366];D['ciel']=webp(ciel,80,size=(3072,1025))
tri=(len(si)+len(J['EMI']['led'])+len(J['EMI']['rose'])+len(J['CH']))//3+sum(len(p['i'])//3*len(p['poses']) for p in J['PL'])+2+12
s=open('module.js').read().replace('__TRIS__',f'{tri:,}'.replace(',',' ')).replace('__DATA__',json.dumps(D,separators=(',',':')));open('p52_vesper.js','w').write(s)
print('triangles',tri,'| sommets structure',len(sp),'plantes',nv,'| module %d Ko'%(len(s)//1024),{k:len(v)//1024 for k,v in D.items() if isinstance(v,str)})
