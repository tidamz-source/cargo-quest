// node preparer.mjs : hangar de Port Givre pour Cargo Quest (compiler cuit.c en « cuit » avant, et mettre planete.jpg dans sortie/). Donne sortie/hg_givre.json, à coller dans modules/hg_givre.js.
// Intérieur seul, lumière cuite dans les couleurs de sommets, sol en une texture, plaine et planète.
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const ici=path.dirname(fileURLToPath(import.meta.url)),T3=await import('/root/.cache/modelisation-3d/node_modules/three/build/three.module.js');
const {default:faire,def}=await import('./hangar.mjs');const m=faire(),tons=def.tons,SUN=[-1,.62,-.42],out=ici+'/sortie';fs.mkdirSync(out,{recursive:true});
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
const ALB={sol:.5,panneau:.62,panneau2:.55,coque:.32,portique:.26,cadre:.42,fonce:.08,lame:.2,joint:.03,acier:.4,cuve:.55,glace:.75,fumee:.05,vitre:0,blanc:.8,coeur:.8,lueur:.7,vert:.4,fondvert:.3,champ:0};
const dedans=p=>Math.abs(p[2])<47.36&&p[1]>-.13&&p[1]<23.32&&Math.abs(p[0])<31.32&&Math.abs(p[0])+p[1]<39.15;
const baie=p=>p[2]<-46.9&&p[2]>-48.5&&Math.abs(p[0])<20.2&&p[1]<16.1&&p[1]>-.12; // ébrasement de la porte
const fen=p=>Math.abs(p[0])+p[1]<39.62&&p[1]>9&&p[1]<21.6&&Math.abs(p[0])>17;   // ébrasement des fenêtres
/* ---- 1. deux maillages dans le même calcul : l'ancien sert d'obstacle, celui du jeu reçoit la lumière */
const V={P:[],N:[],n:0},T=[],alb=[],bloc=[],em=[],G=[];
function normales(tri){const M=new Map(),key=p=>p.map(v=>Math.round(v*1e4)).join(),fn=tri.map(([a,b,c])=>{const f=cr(sub(b,a),sub(c,a)),l=Math.hypot(...f);return[...f.map(v=>v/(l||1)),l];});tri.forEach((t,i)=>{for(let j=0;j<3;j++){const k=key(t[j]);(M.get(k)||M.set(k,[]).get(k)).push(i);}});const cs=Math.cos(32*Math.PI/180);
 return(p,i)=>{const f=fn[i],s=[0,0,0];for(const j of M.get(key(p))){const g=fn[j];if(f[0]*g[0]+f[1]*g[1]+f[2]*g[2]>=cs)for(let k=0;k<3;k++)s[k]+=g[k]*g[3];}return nz(s);};}
function decoupe(L,maxi,pose){const st=L.map(t=>[...t,0]);while(st.length){const [a,b,c,na,nb,nc,d]=st.pop(),f=maxi([0,1,2].map(i=>(a[i]+b[i]+c[i])/3)),e=[Math.hypot(...sub(a,b)),Math.hypot(...sub(b,c)),Math.hypot(...sub(c,a))],i=e.indexOf(Math.max(...e));
  if(d<14&&e[i]>f){const [x,y,z,nx,ny,nn]=i===0?[a,b,c,na,nb,nc]:i===1?[b,c,a,nb,nc,na]:[c,a,b,nc,na,nb],h=mid(x,y),nh=nz(mid(nx,ny));st.push([x,h,z,nx,nh,nn,d+1],[h,y,z,nh,ny,nn,d+1]);}else pose(a,b,c,na,nb,nc);}}
const reg=()=>{const ids=new Map();return(p,n)=>{const q=p.map(v=>v.toFixed(4)).join()+n.map(v=>v.toFixed(2)).join();let r=ids.get(q);if(r==null){r=V.n++;ids.set(q,r);V.P.push(...p);V.N.push(...n);}return r;};};
const EMI={blanc:1,coeur:1,lueur:1,vert:1,fondvert:1};
for(const pk in m.parts){const tri=[];for(const k in m.parts[pk].g){const L=m.parts[pk].g[k],kk=k.replace('+','');for(let i=0;i<L.length;i+=3)tri.push([L[i],L[i+1],L[i+2],kk]);}
 const no=normales(tri),par={};tri.forEach((t,i)=>{if(Math.hypot(...cr(sub(t[1],t[0]),sub(t[2],t[0])))<1e-9)return;(par[t[3]]??=[]).push([t[0],t[1],t[2],no(t[0],i),no(t[1],i),no(t[2],i)]);});
 for(const k in par){const id=reg(),fin={coque:6,panneau:2.7,panneau2:2.7,portique:3,cadre:4,sol:1.6,fonce:4,acier:4,joint:6}[k]??9;
  decoupe(par[k],g=>dedans(g)?fin:9,(a,b,c,na,nb,nc)=>{T.push(id(a,na),id(b,nb),id(c,nc));alb.push(ALB[k]??.4);bloc.push(k==='vitre'||k==='champ'?0:1);});
  if(tons[k].e){const emi=k==='vert'||k==='fondvert'?2:(k==='blanc'&&pk!=='marquage')?0:1,pui=k==='champ'?.17:k==='fondvert'?.5:1;decoupe(par[k],()=>k==='vert'||k==='champ'?3.2:2.4,(a,b,c)=>{const n=cr(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l>2e-3)em.push([(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3,n[0]/l,n[1]/l,n[2]/l,l/2*pui,emi,...sub(b,a),...sub(c,a)]);});}
  // --- maillage du jeu : intérieur visible seulement, sans dalles (texture), sans vitres ni champ
  if(k==='vitre'||k==='champ'||(pk==='sol'&&['sol','joint','coque','cadre'].includes(k)))continue;
  const garde=par[k].filter(([a,b,c])=>{const g=[0,1,2].map(i=>(a[i]+b[i]+c[i])/3);return dedans(g)||baie(g)||(pk.startsWith('mur_')&&(k==='cadre'||k==='fonce')&&fen(g));});if(!garde.length)continue;
  // la coque derrière les panneaux n'a pas besoin de finesse
  const id2=reg(),t0=T.length/3,f2={panneau:4.7,panneau2:5,portique:5.2,coque:12}[k]??14;decoupe(garde,()=>f2,(a,b,c,na,nb,nc)=>{T.push(id2(a,na),id2(b,nb),id2(c,nc));alb.push(0);bloc.push(0);});
  G.push({pk,k,t0,t1:T.length/3});}}
/* ---- 2. grille du sol : 8 points par mètre */
const gx=512,gz=768,v0=V.n;for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){V.P.push(-32+(i+.5)/8,0,-48+(j+.5)/8);V.N.push(0,1,0);V.n++;}
for(let j=0;j<gz-1;j++)for(let i=0;i<gx-1;i++){const a=v0+j*gx+i;T.push(a,a+gx,a+1,a+1,a+gx,a+gx+1);alb.push(0,0);bloc.push(0,0);}
console.log('calcul :',V.n,'sommets,',T.length/3,'triangles,',em.length,'sources');
fs.writeFileSync('/tmp/jeu.in',Buffer.concat([Int32Array.from([V.n,T.length/3,em.length]),Float32Array.from(V.P),Float32Array.from(V.N),Int32Array.from(T),Float32Array.from(alb),Int32Array.from(bloc),Float32Array.from(em.flat()),Float32Array.from(SUN)].map(a=>Buffer.from(a.buffer))));
execFileSync(ici+'/cuit',['/tmp/jeu.in','/tmp/jeu.out','81','20'],{stdio:'inherit'});
const R=fs.readFileSync('/tmp/jeu.out'),F=new Float32Array(R.buffer,R.byteOffset,V.n*6),E=i=>[F[i*4],F[i*4+1],F[i*4+2],F[i*4+3]],AO=i=>F[V.n*4+i],SK=i=>F[V.n*5+i];
/* ---- 3. couleur finale, comme dans la visionneuse : lumière x matière, puis rendu neutre */
const C=h=>{const c=new T3.Color(h);return[c.r,c.g,c.b];},LG=[['#f5f9fc',2.05*36],['#'+new T3.Color(tons.lueur.c).lerp(new T3.Color('#fff'),.3).getHexString(),.9*1.5*10],[tons.vert.c,.55*.9*11],['#e3ecf3',1.9*2.25]].map(([h,k])=>C(h).map(v=>v*k)),SOLEIL=C('#f3f8ff').map(v=>v*2.3);
const lisse=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},neutre=c=>{const x=Math.min(...c),o=x<.08?x-6.25*x*x:.04;c=c.map(v=>v-o);const p=Math.max(...c);if(p<.76)return c;const d=.24,np=1-d*d/(p+d-.76);c=c.map(v=>v*np/p);const g=1-1/(.15*(p-np)+1);return c.map(v=>v*(1-g)+np*g);},srgb=v=>{v=Math.min(1,Math.max(0,v));return v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;};
const teinte=(k,i,sol)=>{const t=tons[k],a=C(t.c),me=t.m||0,e=E(i),o=.66+.34*lisse(.25,.95,AO(i)),s=sol?SK(i):0;return neutre([0,1,2].map(q=>{const I=(e[0]*LG[0][q]+e[1]*LG[1][q]+e[2]*LG[2][q]+e[3]*LG[3][q])*o/Math.PI,D=s*SOLEIL[q]/Math.PI;return a[q]*(1-me)*(I+D)+(.04+(a[q]-.04)*me)*I*.9;})).map(srgb);};
const BR={blanc:C(tons.blanc.c).map(v=>v*1.76),coeur:C(tons.lueur.c).map(v=>(v+(1-v)*.82)*1.46),lueur:C(tons.lueur.c).map(v=>v*1.375),vert:C(tons.vert.c).map(v=>v*.56),fondvert:C(tons.vert.c).map((v,i)=>v*C('#93d2b9')[i]*.49)};
/* ---- 4. deux maillages : matières et lumières */
const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
function paquet(L){const ids=new Map(),P=[],Q=[],I=[];const mn=[1e9,1e9,1e9];let ech=0;for(const t of L)for(const [p] of t)for(let k=0;k<3;k++)mn[k]=Math.min(mn[k],p[k]);for(const t of L)for(const [p] of t)for(let k=0;k<3;k++)ech=Math.max(ech,p[k]-mn[k]);
 for(const t of L){const id=t.map(([p,c])=>{const q=p.map((v,k)=>Math.round((v-mn[k])/ech*65535)),d=c.map(v=>Math.round(v*255)),key=q.join()+'|'+d.map(v=>v>>2).join();let r=ids.get(key);if(r==null){r=P.length/3;ids.set(key,r);P.push(...q);Q.push(...d);}return r;});if(id[0]!==id[1]&&id[1]!==id[2]&&id[0]!==id[2])I.push(...id);}
 const n=P.length/3;return{n,t:I.length/3,mn:mn.map(v=>+v.toFixed(4)),e:+ech.toFixed(4),p:b64(Uint16Array.from(P)),c:b64(Uint8Array.from(Q)),i:b64(n>65535?Uint32Array.from(I):Uint16Array.from(I))};}
const sol=[],lum=[];for(const g of G)for(let t=g.t0;t<g.t1;t++){const id=[T[t*3],T[t*3+1],T[t*3+2]],p=id.map(i=>[V.P[i*3],V.P[i*3+1],V.P[i*3+2]]);const li=['blanc','coeur','lueur'].includes(g.k);const c=EMI[g.k]?id.map(()=>neutre(BR[g.k]).map(srgb)):id.map(i=>teinte(g.k,i,g.pk==='sol'||g.pk.startsWith('cuve')));(li?lum:sol).push(p.map((q,j)=>[q,c[j]]));}
const D={solide:paquet(sol),lumiere:paquet(lum)};
/* ---- 5. plaine de glace, vue par la porte : 44 x 34 mailles */
{const q=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);},b=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v;};
 const H=(x,z)=>{const r=Math.hypot(Math.max(0,Math.abs(x)-45),Math.max(0,Math.abs(z)-62)),k=Math.min(1,r/160),l=Math.min(1,Math.max(0,(-z-230)/420));return(b(x/38,z/38)*2.4+b(x/13,z/13)*.8-1.4)*k+l*(Math.pow(1-Math.abs(b(x/230+9,z/230)*2-1),2)*34+b(x/70,z/70)*9)-Math.max(0,-z-55)*.043-.62;};
 const nx=44,nzz=36,S=nz(SUN),pt=(i,j)=>{const v=j/nzz,z=-47.9-1350*v**1.9,w=70+Math.abs(z+48)*.75,x=(i/nx*2-1)*w;return[x,H(x,z),z];},co=p=>{const e=1+Math.abs(p[2])*.004,n=nz(cr(sub([p[0],H(p[0],p[2]+e),p[2]+e],p),sub([p[0]+e,H(p[0]+e,p[2]),p[2]],p))),v=.8+.16*b(p[0]/9,p[2]/26)+.1*b(p[0]/47+3,p[2]/60),L=Math.max(0,n[0]*S[0]+n[1]*S[1]+n[2]*S[2]),f=lisse(500,2300,Math.abs(p[2])),A=C('#f3f8fb'),Em=C('#7f9baa'),Fo=C('#33505d');return neutre([0,1,2].map(q=>(A[q]*v*L*2.3/Math.PI+Em[q]*.5)*(1-f)+Fo[q]*f)).map(srgb);};
 const L=[];for(let j=0;j<nzz;j++)for(let i=0;i<nx;i++){const a=pt(i,j),c=pt(i+1,j),d=pt(i,j+1),e=pt(i+1,j+1),k=[a,c,d,e].map(p=>[p,co(p)]);L.push([k[0],k[1],k[2]],[k[1],k[3],k[2]]);}D.plaine=paquet(L);}
/* ---- 6. texture du sol en 16 px par mètre, joints compris */
{const buf=Buffer.alloc(gx*gz*3);for(let i=0;i<gx*gz;i++){const c=teinte('sol',v0+i,true);for(let k=0;k<3;k++)buf[i*3+k]=Math.round(c[k]*255);}fs.writeFileSync(out+'/sol.rgb',buf);
 execFileSync('python3',['-c',`
from PIL import Image,ImageDraw,ImageFilter
o='${out}/'
a=Image.frombytes('RGB',(512,768),open(o+'sol.rgb','rb').read()).filter(ImageFilter.GaussianBlur(.6)).resize((1024,1536),Image.BICUBIC)
j=Image.new('L',(1024*2,1536*2),0);d=ImageDraw.Draw(j);P=lambda x,z:((x+32)*32,(z+48)*32)
X=[0,20/3,-20/3,40/3,-40/3];Z=[-47]+[-42+i*6 for i in range(15)]+[47]
for x in X:d.line([P(x,-47),P(x,47)],fill=205,width=2)
for z in Z:
  d.line([P(-20.7,z),P(20.7,z)],fill=205,width=2)
  for s in(1,-1):d.line([P(s*23.2,z),P(s*31.2,z)],fill=205,width=2)
j=j.resize((1024,1536),Image.LANCZOS)
a=Image.composite(Image.new('RGB',a.size,(38,46,52)),a,j)
a.save(o+'sol.jpg',quality=82,subsampling=0)
`]);D.sol='data:image/jpeg;base64,'+fs.readFileSync(out+'/sol.jpg').toString('base64');}
/* ---- 7. direction et taille apparente de la planète et du soleil, relevées sur la planche */
{const k=new T3.PerspectiveCamera(50.7,1540/696,1,9000);k.position.set(20.3,12.96,59.3);k.rotation.set(-.276,.418,0,'YXZ');k.updateMatrixWorld();k.setViewOffset(1540,696,770-835,348-466.5,1540,696);k.updateProjectionMatrix();const vers=(x,y)=>new T3.Vector3((x/1540)*2-1,1-(y/696)*2,.5).unproject(k).sub(k.position).normalize(),c=vers(462,345),r=vers(462,172).angleTo(c),s=vers(314,155);
 D.astre={d:c.toArray().map(v=>+v.toFixed(4)),r:+r.toFixed(4),s:s.toArray().map(v=>+v.toFixed(4))};console.log('planète',D.astre,'yaw',Math.atan2(-c.x,-c.z).toFixed(3),'pitch',Math.asin(c.y).toFixed(3));}
{const q2=Math.SQRT1_2,XI=31.2,YK=8.8-.8*Math.SQRT2,h=[],r=v=>+v.toFixed(3);
 for(const s of[1,-1]){for(const z of[-36,-24,-12,0,12,24,36])h.push([[s*(XI-(10.5+1.93)*q2),YK+(10.5-1.93)*q2,z],[-s*q2,q2,0],[-s*q2,-q2,0],0,1.15,9.2]);for(const z of[-42,-30,-18,-6,6,18,30,42])h.push([[s*12.25,23.2-.42,z],[0,0,1],[0,-1,0],0,1.5,Math.abs(z)===42?5.6:5.1]);}
 const w=[[19.3,0],[21.27,2],[21.27,12.93],[16.93,17.27],[-16.93,17.27],[-21.27,12.93],[-21.27,2],[-19.3,0]];for(let i=0;i<7;i++){const a=w[i],b=w[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);h.push([[(a[0]+b[0])/2,(a[1]+b[1])/2,-45.58],[(b[0]-a[0])/l,(b[1]-a[1])/l,0],[0,0,1],1,.9,l/2+.55]);}
 D.halos=h.map(([p,y,z,g,a,b])=>[p.map(r),y.map(r),z.map(r),g,a,r(b)]);}
if(fs.existsSync(out+'/planete.jpg'))D.planete='data:image/jpeg;base64,'+fs.readFileSync(out+'/planete.jpg').toString('base64');
for(const k of['solide','lumiere','plaine'])console.log(k,D[k].n,'sommets',D[k].t,'triangles');
fs.writeFileSync(out+'/hg_givre.json',JSON.stringify(D));console.log('données',(fs.statSync(out+'/hg_givre.json').size/1024).toFixed(0),'Ko');
