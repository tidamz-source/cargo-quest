# habiller.py brut.glb sortie.glb taille_atlas : UV métriques + textures (UV0), atlas de lumière (UV1), teinte par tôle (COLOR_0)
import os,sys,json,struct,numpy as np,xatlas,time
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src,dst,N=sys.argv[1],sys.argv[2],int(sys.argv[3]);b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v['byteOffset']+a.get('byteOffset',0);k={'SCALAR':1,'VEC3':3}[a['type']];d={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']];return np.frombuffer(B,d,a['count']*k,o).reshape(-1,k) if k>1 else np.frombuffer(B,d,a['count'],o)
EMI={'lave','fusion','lueur','lumiere','braise','verre','vitre','champ'};SOL={'sol'};MURS={'mur','nervure','arete','sombre','coque','plafond','cadre','jaune','acier','four'}
rng=np.random.default_rng(3);P=[]  # morceaux : pièce, ton, pos, nor, uv0, col, idx
for nd in g['nodes'][1:]:
    T=np.array(nd.get('translation',[0,0,0]),np.float32)
    for pr in g['meshes'][nd['mesh']]['primitives']:
        if pr.get('mode',4)!=4:continue
        mat=g['materials'][pr['material']]['name'];p=acc(pr['attributes']['POSITION'])+T;q=acc(pr['attributes']['NORMAL']);I=acc(pr['indices']).astype(np.int64).reshape(-1,3)
        # composantes connexes par position : une tôle = une composante
        _,w=np.unique(np.round(p*2000).astype(np.int64),axis=0,return_inverse=True);w=w.ravel();m=w.max()+1;J=w[I];c=connected_components(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),(m,m)),False);comp=c[1][w];nc=c[0]
        tri=p[I];fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);ax=np.abs(fn).argmax(1)
        key=I*3+ax[:,None];u,inv=np.unique(key,return_inverse=True);I2=inv.reshape(-1,3);v=u//3;a=u%3;p,q,comp=p[v],q[v],comp[v]
        uv=np.where((a==0)[:,None],p[:,[2,1]],np.where((a==1)[:,None],p[:,[0,2]],p[:,[0,1]])).astype(np.float32)
        if mat in SOL:e=24.;off=np.zeros((nc,2))
        elif mat in MURS:e=8.;off=rng.random((nc,2))*1.
        elif mat=='lave':e=6.;off=np.zeros((nc,2))
        else:e=6.;off=np.zeros((nc,2))
        if mat=='fusion':  # centré sur chaque foyer : z ±42,45, y 4,95
            uv=np.stack([(p[:,2]-np.sign(p[:,2])*42.45)/6.6+.5,(p[:,1]-4.95)/6.6+.5],1).astype(np.float32);coul=p[:,1]<1.9;uv[coul]=np.stack([.5+(uv[coul,0]-.5)*.35,np.clip(.45+(p[coul,1])*.06,0,1)],1)
        else:uv=(uv/e+off[comp]).astype(np.float32)
        s={'sol':.10,'mur':.13,'nervure':.07,'plafond':.12}.get(mat,.05);tin=np.ones(nc)
        P.append(dict(part=nd['name'],mat=mat,pos=p,nor=q,uv=uv,tin=tin[comp].astype(np.float32),I=I2,T=T,lit=mat not in EMI))
# atlas : densité plus forte au sol, plus faible dehors et au plafond
t=time.time();K={'sol':1.15,'coque':.12,'sombre':.7,'plafond':.8,'acier':.7,'arete':1.,'mur':1.2,'four':1.2,'jaune':.9};L=[x for x in P if x['lit']];pos=np.concatenate([x['pos']*K.get(x['mat'],1.)*(.85 if x['part']=='toit' else 1) for x in L]);nor=np.concatenate([x['nor'] for x in L]);o=0;F=[]
for x in L:F.append(x['I']+o);x['o']=o;o+=len(x['pos'])
F=np.concatenate(F).astype(np.uint32)
def atlas(d,res):
    A=xatlas.Atlas();A.add_mesh(pos.astype(np.float32),F,nor.astype(np.float32));co=xatlas.ChartOptions();co.max_cost=5.;co.normal_deviation_weight=1.;co.roundness_weight=.01;co.straightness_weight=3.;co.normal_seam_weight=1.;co.max_iterations=2;po=xatlas.PackOptions();po.padding=2;po.bilinear=True;po.texels_per_unit=d;po.resolution=res;A.generate(co,po);return A
d=6.;A=atlas(d,0)
for _ in range(5):
    m=max(A.width,A.height);print('densité',round(d,2),A.width,A.height,'îlots',A.chart_count)
    if .965*N<m<=N:break
    d*=(N*.985-0)/m;A=atlas(d,0)
vm,ix,u1=A[0];W=max(A.width,A.height);assert W<=N;u1=u1*np.array([A.width,A.height])/N
# redistribue les faces
c=0
for x in L:
    k=len(x['I']);f=ix[c:c+k];c+=k;u,inv=np.unique(f,return_inverse=True);v=vm[u]-x['o'];x['I']=inv.reshape(-1,3);x['uv1']=u1[u].astype(np.float32)
    for q in('pos','nor','uv','tin'):x[q]=x[q][v]
# écriture
lm=json.load(open('lum.json'));import math
out=dict(asset={'version':'2.0','generator':'modelisation-3d-6-etapes','extras':{'unite':'m','axes':'X largeur, Y haut, Z longueur, portail vers +Z','lumiere':{'canal_uv':1,'encodage':'sRGB','flipY':False,'lightMapIntensity_blanche':round(lm['blanc']*math.pi,3),'lightMapIntensity_feu':round(lm['feu']*math.pi,3)}}},scene=0,scenes=[{'nodes':[0]}],nodes=[{'name':g['nodes'][0]['name'],'children':[]}],meshes=[],materials=[],accessors=[],bufferViews=[],textures=[],images=[],samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],extensionsUsed=['KHR_materials_emissive_strength','KHR_materials_clearcoat']);buf=bytearray()
def vue(a,t=None):
    r=a.tobytes() if hasattr(a,'tobytes') else a
    while len(buf)%4:buf.append(0)
    v={'buffer':0,'byteOffset':len(buf),'byteLength':len(r)}
    if t:v['target']=t
    buf.extend(r);out['bufferViews'].append(v);return len(out['bufferViews'])-1
def ac(a,ty,ct,t=34962,norm=False,mm=False):
    d={'bufferView':vue(a,t),'componentType':ct,'count':len(a),'type':ty}
    if norm:d['normalized']=True
    if mm:d['min']=[float(x) for x in a.min(0)];d['max']=[float(x) for x in a.max(0)]
    out['accessors'].append(d);return len(out['accessors'])-1
tex={}
def texture(n):
    if n not in tex:out['images'].append({'name':n,'mimeType':'image/jpeg','bufferView':vue(open(f'tex/{n}.jpg','rb').read())});out['textures'].append({'sampler':0,'source':len(out['images'])-1});tex[n]=len(out['textures'])-1
    return {'index':tex[n]}
mats={}
def materiau(n):
    if n in mats:return mats[n]
    m=json.loads(json.dumps(next(x for x in g['materials'] if x['name']==n)));r=m['pbrMetallicRoughness']
    if n in MURS or n in SOL:
        k='dalles' if n in SOL else 'tole';r.update({'baseColorTexture':texture(k)} if n!='cadre' else {});r['metallicRoughnessTexture']=texture(k+'_orm')
    if (n in MURS or n in SOL) and os.path.exists('tex/relief.jpg'):m['normalTexture']={**texture('relief'),'texCoord':1}
    if n in('lave','fusion','braise'):m['emissiveTexture']=texture('lave' if n=='braise' else n);m['emissiveFactor']=[1,1,1]
    out['materials'].append(m);mats[n]=len(out['materials'])-1;return mats[n]
parts={};tr=0
for x in P:
    i=parts.setdefault(x['part'],[]);u=(x['pos']-x['T']).astype(np.float32);col=np.empty((len(u),4),np.uint8);col[:,:3]=np.round(np.clip(x['tin'],0,1)*255)[:,None];col[:,3]=255
    at={'POSITION':ac(u,'VEC3',5126,mm=True),'NORMAL':ac(x['nor'].astype(np.float32),'VEC3',5126),'TEXCOORD_0':ac(x['uv'],'VEC2',5126)}
    if x['lit']:at['TEXCOORD_1']=ac(np.round(np.clip(x['uv1'],0,1)*65535).astype(np.uint16),'VEC2',5123,norm=True)
    I=x['I'].ravel();I=I.astype(np.uint16) if len(u)<65536 else I.astype(np.uint32);i.append({'attributes':at,'indices':ac(I,'SCALAR',5123 if I.dtype==np.uint16 else 5125,34963),'material':materiau(x['mat'])});tr+=len(I)//3
for nd in g['nodes'][1:]:
    if nd['name'] not in parts:continue
    out['meshes'].append({'name':nd['name'],'primitives':parts[nd['name']]});e={'name':nd['name'],'mesh':len(out['meshes'])-1,'translation':nd.get('translation',[0,0,0])}
    if nd.get('extras'):e['extras']=nd['extras']
    out['nodes'].append(e);out['nodes'][0]['children'].append(len(out['nodes'])-1)
while len(buf)%4:buf.append(0)
out['buffers']=[{'byteLength':len(buf)}];j=json.dumps(out,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(dst,'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(buf),0x004e4942)+buf)
print(dst,tr,'triangles',sum(len(x['pos']) for x in P),'sommets',round((28+len(j)+len(buf))/1e6,2),'Mo')
