// .glb des vaisseaux -> module du jeu (three r128, matériaux Phong) : p34b_vaisseaux.js
// node jeu.mjs sortie.js
import fs from 'fs';import {createRequire} from 'module';import {execSync} from 'child_process';
const sharp=createRequire(import.meta.url)(execSync('npm root -g').toString().trim()+'/sharp');
const srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055,clamp=v=>Math.max(0,Math.min(1,v));
// accents : tons repeints par la couleur 2 du chantier, le premier donne la couleur d'usine
const CONF={
 clepsydre:{f:'vx2',acc:['gris'],coque:['lisse'],glow:0x6fdcf0},
 margrave:{f:'mk1',acc:['or'],glow:0xffb765},
 margrave2:{f:'mk2',acc:['bronze'],glow:0xffb765},
 aube:{f:'aube',acc:['gris'],coque:['coqueU'],glow:0x9fcaff},
 capsule:{f:'capsule',acc:[],glow:0x35ff72,sep:{vertG:'balise'}}};
const TW=+process.env.TW||2048,out={};
for(const id in CONF){const C=CONF[id],B=fs.readFileSync(`site/${C.f}.glb`),jl=B.readUInt32LE(12),J=JSON.parse(B.slice(20,20+jl)),bin=B.slice(28+jl),bv=i=>{const v=J.bufferViews[i];return bin.slice(v.byteOffset,v.byteOffset+v.byteLength);},acc=i=>{const a=J.accessors[i],b=Buffer.from(bv(a.bufferView)),n=a.count*({SCALAR:1,VEC2:2,VEC3:3})[a.type];return a.componentType===5126?new Float32Array(b.buffer,b.byteOffset,n):new Uint16Array(b.buffer,b.byteOffset,n);};
 const im=n=>{const t=J.images.findIndex(x=>x.name.endsWith('_'+n));return t<0?null:bv(J.images[t].bufferView);};
 const meta=await sharp(im('c')).metadata(),W0=meta.width,H0=meta.height,k=Math.min(1,TW/W0),W=Math.round(W0*k),H=Math.round(H0*k),SW=32,HT=H+SW;
 const raw=async(b)=>sharp(b).resize(W,H,{fit:'fill'}).removeAlpha().raw().toBuffer();const c=await raw(im('c')),o=await raw(im('o')),e=await raw(im('e'));const ext=J.materials.find(m=>m.emissiveTexture)?.extensions?.KHR_materials_emissive_strength?.emissiveStrength||0;
 const col=Buffer.alloc(W*HT*3),spe=Buffer.alloc(W*HT*3),emi=Buffer.alloc(W*HT*3);
 const sp=(r,m)=>clamp((1-r)**1.6*(.55+.75*m)+.03),dif=(v,m)=>v*(1-.08*m);
 for(let i=0;i<W*H;i++){const r=o[i*3+1]/255,m=o[i*3+2]/255,s=sp(r,m)*255;for(let j=0;j<3;j++){col[i*3+j]=dif(c[i*3+j],m);spe[i*3+j]=s;emi[i*3+j]=ext?Math.min(255,e[i*3+j]*Math.min(1.15,.55+ext*.3)):0;}}
 // pastilles des tons unis
 const tons=J.materials.filter(m=>!m.pbrMetallicRoughness.baseColorTexture),hexs={};const acR=C.acc.length?J.materials.find(m=>m.name===C.acc[0]).pbrMetallicRoughness.baseColorFactor.slice(0,3).map(srgb):null;
 tons.forEach((m,i)=>{const p=m.pbrMetallicRoughness,E=m.emissiveFactor,cl=m.extensions?.KHR_materials_clearcoat?.clearcoatFactor||0;let rgb=p.baseColorFactor.slice(0,3).map(srgb).map(v=>dif(v,p.metallicFactor));if(C.acc.includes(m.name))rgb=p.baseColorFactor.slice(0,3).map(srgb).map((v,j)=>clamp(v/acR[j]));const s=clamp(sp(p.roughnessFactor,p.metallicFactor)+cl*.25);hexs[m.name]=i;
  for(let y=H;y<HT;y++)for(let x=i*SW;x<(i+1)*SW;x++)for(let j=0;j<3;j++){const q=(y*W+x)*3+j;col[q]=E?20:rgb[j]*255;spe[q]=E?0:s*255;emi[q]=E?Math.min(255,srgb(E[j])*255):0;}});
 const R=Math.max(...J.accessors.filter(a=>a.min).flatMap(a=>[...a.min,...a.max].map(Math.abs)))*1.2,parts={};
 J.nodes.slice(1).forEach(n=>{const me=J.meshes[n.mesh];for(const p of me.primitives){const mt=J.materials[p.material],tx=!!mt.pbrMetallicRoughness.baseColorTexture,key=tx||C.coque?.includes(mt.name)?'h':C.acc.includes(mt.name)?'a':'f',nom=C.sep?.[mt.name]||n.name,P=parts[nom]??={piv:n.translation.map(v=>+v.toFixed(4)),x:n.extras||{},g:{}},g=P.g[key]??={v:[],n:[],u:[],i:[]},A=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),U=tx?acc(p.attributes.TEXCOORD_0):null,I=acc(p.indices),b=g.v.length/3;
   for(let i=0;i<A.length;i++)g.v.push(Math.round(A[i]/R*32767));for(let i=0;i<N.length;i++)g.n.push(Math.round(N[i]*127));
   for(let i=0;i<A.length/3;i++){const uv=tx?[U[i*2],U[i*2+1]*H/HT]:[(hexs[mt.name]+.5)*SW/W,(H+SW/2)/HT];g.u.push(Math.round(clamp(uv[0])*65535),Math.round(clamp(uv[1])*65535));}for(const q of I)g.i.push(q+b);}});
 const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');let tris=0;for(const k in parts)for(const q in parts[k].g){const g=parts[k].g[q];tris+=g.i.length/3;if(g.v.length/3>65535)throw 1;parts[k].g[q]=[b64(Int16Array.from(g.v)),b64(Int8Array.from(g.n)),b64(Uint16Array.from(g.u)),b64(Uint16Array.from(g.i))];}
 const S={raw:{width:W,height:HT,channels:3}},web=async(b,q,w)=>'data:image/webp;base64,'+(await (w?sharp(b,S).resize(w,Math.round(HT*w/W),{fit:'fill',kernel:'lanczos3'}):sharp(b,S)).webp({quality:q,effort:6,smartSubsample:true}).toBuffer()).toString('base64');
 const D={R:+R.toFixed(5),parts,c:await web(col,82),s:await web(spe,60,W>>1),e:await web(emi,70,W>>1)};
 if(im('h')){const h=await raw(im('h')),n=Buffer.alloc(W*HT*3);h.copy(n);for(let i=W*H*3;i<n.length;i+=3){n[i]=n[i+1]=128;n[i+2]=255;}D.n=await web(n,80,W>>1);}
 // foyers des réacteurs
 const M=JSON.parse(fs.readFileSync('site/donnees.json')).find(x=>x.id===C.f);D.engines=[];
 const G=J.materials.findIndex(m=>m.name==='glowE');if(G>=0)J.nodes.slice(1).forEach(n=>J.meshes[n.mesh].primitives.filter(p=>p.material===G).forEach(p=>{const A=acc(p.attributes.POSITION),cl=[];for(let i=0;i<A.length;i+=3){const q=[A[i],A[i+1],A[i+2]];let g=cl.find(g=>Math.hypot(g.c[0]/g.n-q[0],g.c[1]/g.n-q[1])<1.1&&Math.abs(g.c[2]/g.n-q[2])<1.5);if(!g)cl.push(g={c:[0,0,0],n:0,p:[]});q.forEach((v,j)=>g.c[j]+=v);g.n++;g.p.push(q);}
   for(const g of cl){const x=g.p.map(q=>q[0]),y=g.p.map(q=>q[1]),z=g.p.map(q=>q[2]),m=a=>(Math.min(...a)+Math.max(...a))/2,w=a=>Math.max(...a)-Math.min(...a);D.engines.push({p:[m(x),m(y),Math.max(...z)].map(v=>+v.toFixed(3)),w:+w(x).toFixed(3),h:+w(y).toFixed(3)});}}));
 const sz=J.accessors.length&&M.dim;D.len=sz[0];D.c2=acR?acR.reduce((a,v)=>a*256+Math.round(v*255),0):0xffffff;D.tris=tris;out[id]=D;console.log(id,W+'x'+HT,tris,'tris',(JSON.stringify(D).length/1024|0)+'Ko','tex',[D.c,D.s,D.e,D.n||''].map(x=>x.length/1024|0).join('/'),JSON.stringify(D.engines),D.len);}
fs.writeFileSync('jeu/donnees.js',Object.entries(out).map(([k,v])=>`const VX_${k.toUpperCase()}=${JSON.stringify(v)};`).join('\n')+'\n');
