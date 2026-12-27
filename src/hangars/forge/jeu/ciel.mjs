// ciel.mjs : photographie l'espace de la visionneuse en tuiles, pour le panorama du jeu
import fs from 'fs';let s=fs.readFileSync('essai.mjs','utf8');
s=s.replace(/for\(const v of \(vues[\s\S]*$/,`await p.evaluate(()=>{for(const n in __k.P)__k.P[n].parent&&__k.P[n].parent.remove(__k.P[n]);__k.bloom.strength=.12;__k.S.traverse(o=>{if(o.isGroup&&o.children.some(c=>c.name==='seuil'))o.children.length=0;});});
for(let k=0;k<6;k++){const a=-105+30*k,d=await p.evaluate(a=>__vue(null,0,0,{p:[0,8,0],a:[a,0,10],fov:66}),a);fs.writeFileSync('jeu/ciel'+k+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
await b.close();`);fs.writeFileSync('_c.mjs',s);
