// variante jeu : interieur seul, sol en une dalle, champ et sol a part
import fs from 'fs';import * as K from '/root/skill3d/scripts/construire.mjs';import * as M from '/root/modele/hangar.mjs';
const m=M.default(),tons={...K.TONS,...M.def.tons},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const pos=[],nor=[],ton=[],pie=[],tn=[],pn=[];const id=n=>{let t=tn.indexOf(n);if(t<0)t=tn.push(n)-1;return t;};
const add=(a,b,c,t,p)=>{const f=cr(sub(b,a),sub(c,a)),l=Math.hypot(...f);if(l<1e-7)return;const n=f.map(v=>v/l);pos.push(...a,...b,...c);nor.push(...n,...n,...n);ton.push(id(t));pie.push(p);};
const dans=p=>Math.abs(p[2])<=48.9&&Math.abs(p[0])<=31.8;
for(const k in m.parts){if(k==='sol'||k==='champ_de_force')continue;const p=pn.push({n:k})-1,g=m.parts[k].g;for(const n in g){if(['exterieur','verre'].includes(n))continue;for(let i=0;i<g[n].length;i+=3){const T=[g[n][i],g[n][i+1],g[n][i+2]];if(!T.every(dans)&&n!=='joint')continue;add(...T,n,p);}}}
{const p=pn.push({n:'sol'})-1,a=[-29.6,0,46.9],b=[29.6,0,46.9],c=[29.6,0,-48.4],d=[-29.6,0,-48.4];add(a,b,c,'sol',p);add(a,c,d,'sol',p);}
fs.mkdirSync('geoj',{recursive:true});fs.writeFileSync('geoj/pos.f32',Float32Array.from(pos));fs.writeFileSync('geoj/nor.f32',Float32Array.from(nor));fs.writeFileSync('geoj/ton.i32',Int32Array.from(ton));fs.writeFileSync('geoj/pie.i32',Int32Array.from(pie));fs.writeFileSync('geoj/info.json',JSON.stringify({tons:tn.map(n=>({n,...tons[n]})),pieces:pn,def:M.def}));console.log(ton.length,'triangles',tn.join());
