# tri.py : aplatit hl2.glb en triangles, dans le repère du jeu (portail vers -Z, donc Z inversé)
import json,struct,numpy as np
b=open('hl2.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];d={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']];return np.frombuffer(B,d,a['count']*k,v['byteOffset']+a.get('byteOffset',0)).reshape(-1,k)
P,U,M,A=[],[],[],[]
for nd in g['nodes']:
    if 'mesh' not in nd:continue
    T=np.array(nd.get('translation',[0,0,0]))
    for p in g['meshes'][nd['mesh']]['primitives']:
        m=g['materials'][p['material']]['name']
        if m in('coque','champ','verre'):continue
        ix=acc(p['indices']).ravel().astype(int);q=acc(p['attributes']['POSITION'])[ix]+T;u=acc(p['attributes']['TEXCOORD_1'])[ix]/65535. if 'TEXCOORD_1' in p['attributes'] else np.zeros((len(ix),2))
        q=(q*[1,1,-1]).reshape(-1,3,3)[:,::-1];P.append(q);U.append(u.reshape(-1,3,2)[:,::-1]);M+=[m]*len(q);A+=[nd['name']]*len(q)
P=np.concatenate(P).astype('f4');U=np.concatenate(U).astype('f4');np.savez('jeu/tri.npz',P=P,U=U,M=np.array(M),A=np.array(A));P.tofile('jeu/pos.f32');print(len(P),'triangles',P.reshape(-1,3).min(0),P.reshape(-1,3).max(0))
