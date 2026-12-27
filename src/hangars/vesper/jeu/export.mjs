// hangar.mjs -> triangles posés dans le repère du hangar, pour le calcul de lumière puis pour le jeu
import fs from 'fs';import * as H from '../hangar.mjs';
const m=H.default(),def=H.def,rgb=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=v=>Math.hypot(...v);
const HORS=new Set(['halos','ombres','champ']),tris=[];           // tris : {p:[3 points], k ton, part, inst}
for(const k in m.parts){if(HORS.has(k))continue;const poses=def.poses[k]||[{p:[0,0,0],ry:0}];poses.forEach((q,ii)=>{const c=Math.round(Math.cos(q.ry*Math.PI/180)),s=Math.round(Math.sin(q.ry*Math.PI/180));const W=p=>{const w=[p[0]*c+p[2]*s+q.p[0],p[1]+q.p[1],p[2]*c-p[0]*s+q.p[2]];if(p.t)w.t=p.t;return w;};
  for(const g in m.parts[k].g){const ton=g.replace('+','');if(ton==='ombre'||ton==='halo')continue;const P=m.parts[k].g[g];for(let i=0;i<P.length;i+=3)tris.push({p:[W(P[i]),W(P[i+1]),W(P[i+2])],k:ton,part:k,inst:ii});}});}
// sol : la piste et les allées seront une image ; on garde seulement leur dessus pour le calcul
const out=[];let coupes=0;const MAX={};
for(const t of tris){const n=cr(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0]));if(len(n)<1e-7)continue;const st=[t.p],mx=MAX[t.k]||99;while(st.length){const [a,b,c]=st.pop(),L=[len(sub(a,b)),len(sub(b,c)),len(sub(c,a))],i=L.indexOf(Math.max(...L)),ar=len(cr(sub(b,a),sub(c,a)))/2;
   if(L[i]>mx&&ar>.35){const P=[a,b,c],u=P[i],v=P[(i+1)%3],w=P[(i+2)%3],h=u.map((x,j)=>(x+v[j])/2);if(u.t)h.t=[(u.t[0]+v.t[0])/2,(u.t[1]+v.t[1])/2];st.push([u,h,w],[h,v,w]);coupes++;}else out.push({...t,p:[a,b,c]});}}
// normales lissées sous 32 degrés
const M=new Map(),K=p=>Math.round(p[0]*1e4)+','+Math.round(p[1]*1e4)+','+Math.round(p[2]*1e4);out.forEach((t,i)=>{const n=cr(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0]));const l=len(n)||1;t.n=n.map(v=>v/l);t.a=l;for(const p of t.p){const k=K(p);(M.get(k)||M.set(k,[]).get(k)).push(i);}});
const COS=Math.cos(32*Math.PI/180),tons=Object.keys(def.tons);const F=new Float32Array(out.length*24),I=new Int32Array(out.length*4);
out.forEach((t,i)=>{t.p.forEach((p,j)=>{let s=[0,0,0];for(const q of M.get(K(p))){const g=out[q];if(g.k===t.k&&g.n[0]*t.n[0]+g.n[1]*t.n[1]+g.n[2]*t.n[2]>=COS)for(let k=0;k<3;k++)s[k]+=g.n[k]*g.a;}const l=len(s)||1;F.set(p,i*24+j*8);F.set(s.map(v=>v/l),i*24+j*8+3);F.set(p.t||[0,0],i*24+j*8+6);});I.set([tons.indexOf(t.k),Object.keys(m.parts).indexOf(t.part),t.inst,0],i*4);});
fs.writeFileSync('tris.f32',Buffer.from(F.buffer));fs.writeFileSync('tris.i32',Buffer.from(I.buffer));
fs.writeFileSync('mats.txt',tons.map(k=>{const t=def.tons[k],c=rgb(t.c);return [k,...c.map(v=>v.toFixed(5)),t.e||0,t.m||0].join(' ');}).join('\n')+'\n');fs.writeFileSync('meta.json',JSON.stringify({tons,parts:Object.keys(m.parts),poses:def.poses}));
console.log('triangles',tris.length,'après découpe',out.length);
