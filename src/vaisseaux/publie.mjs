import fs from 'fs';import {glb,navig} from './fab.mjs';import {execSync} from 'child_process';
fs.mkdirSync('site',{recursive:true});fs.mkdirSync('livre',{recursive:true});const N={aube:'AV-1_Aube',capsule:'Capsule_extraction',vx2:'VX-2_Clepsydre',mk2:'MG-6_Margrave_MkII',mk1:'MG-6_Margrave_MkI'},out=[];
const BR={glowE:1,vertG:1,cyan:1,vert:1};
for(const n in N){const M=await import('./'+n+'.mjs'),m=M.default(),r=await glb(m,M.def),[a,z]=m.bbox();fs.writeFileSync(`site/${n}.glb`,r.data);fs.writeFileSync(`livre/${N[n]}.glb`,r.data);
 // foyers lumineux : amas de triangles émissifs
 const A=[],R=Math.hypot(z[0]-a[0],z[1]-a[1],z[2]-a[2])*.022;for(const k in m.parts)for(const g in m.parts[k].g){const t=g.replace('+','');if(!BR[t])continue;const V=m.parts[k].g[g];for(let i=0;i<V.length;i+=3){const c=[0,1,2].map(j=>(V[i][j]+V[i+1][j]+V[i+2][j])/3);let q=A.find(q=>q.t===t&&Math.hypot(...c.map((v,j)=>v-q.s[j]/q.n))<R*1.6);if(!q)A.push(q={t,s:[0,0,0],n:0});c.forEach((v,j)=>q.s[j]+=v);q.n++;}}
 out.push({id:n,nom:M.def.nom,sous:M.def.sous,fichier:N[n]+'.glb',tris:r.tris,som:r.verts,mat:r.nmat,ko:Math.round(r.data.length/1024),dim:[z[2]-a[2],z[0]-a[0],z[1]-a[1]].map(v=>+v.toFixed(1)),vue:[M.vues.h.az,M.vues.h.el],halos:A.map(q=>[...q.s.map(v=>+(v/q.n).toFixed(3)),+(R*(q.t==='vert'?.7:q.t==='vertG'?2.6:q.t==='cyan'?1.5:2.2)).toFixed(3),M.def.tons[q.t].c])});}
await(await navig()).close();fs.writeFileSync('site/donnees.json',JSON.stringify(out));console.log(out.map(o=>[o.id,o.tris,o.ko,o.dim,o.halos.length].join(' ')).join('\n'));
