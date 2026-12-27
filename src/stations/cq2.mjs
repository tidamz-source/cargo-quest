// Modèle du kit -> format CQ2 du jeu (sommets int16 / R, index par ton, arêtes)
import {pathToFileURL} from 'url';import path from 'path';import fs from 'fs';
const [,,f,out,scale='1',oy='0',nom='CQ2_VOILE']=process.argv;const K=+scale,OY=+oy;
const M=await import(pathToFileURL(path.resolve(f)).href),m=M.default(),def=M.def;
const dbl=new Set(Object.entries(def.tons).filter(([k,t])=>t.d).map(([k])=>k));
let R=0;for(const k in m.parts){const P=m.parts[k];for(const n in P.g)for(const p of P.g[n])p.forEach((v,i)=>R=Math.max(R,Math.abs((v-(i===1?OY:0))*K)));for(const p of P.l)p.forEach((v,i)=>R=Math.max(R,Math.abs((v-(i===1?OY:0))*K)));}
R*=1.0005;const q=(v,i)=>Math.max(-32767,Math.min(32767,Math.round((v-(i===1?OY:0))*K/R*32767)));
const b64=a=>Buffer.from(a.buffer).toString('base64');const parts={};let tris=0;
for(const k in m.parts){const P=m.parts[k],V=[],map=new Map(),idx=p=>{const key=p.map(q).join();let i=map.get(key);if(i==null){i=V.length/3;V.push(...p.map(q));map.set(key,i);}return i;},g={};
  for(const n in P.g){let pts=P.g[n];const base=n.replace('+','');if(dbl.has(base)){const r=[];for(let i=0;i<pts.length;i+=3)r.push(pts[i],pts[i+2],pts[i+1]);pts=pts.concat(r);}
    const I=[];for(const p of pts)I.push(idx(p));tris+=I.length/3;g[n]=I;}
  const big=V.length/3>65535;const G={};for(const n in g)G[n]=b64(big?Uint32Array.from(g[n]):Uint16Array.from(g[n]));
  const L=[];for(const p of P.l)L.push(...p.map(q));
  parts[k]={piv:P.piv.map(v=>v*K),meta:P.meta||{},v:b64(Int16Array.from(V)),g:G,l:b64(Int16Array.from(L))};}
const data={R:+R.toFixed(5),parts,engines:[]};
fs.writeFileSync(out,`window.${nom}=${JSON.stringify(data)};\n`);
console.log('R',R.toFixed(1),'triangles (avec doubles faces)',tris,'taille',(fs.statSync(out).size/1024|0)+' Ko');
