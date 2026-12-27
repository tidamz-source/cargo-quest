/* ===== p34b · vaisseaux texturés : VX-2 Clepsydre, MG-6 Margrave Mk I et Mk II, AV-1 Aube, capsule EXT-04 =====
   Modèles fabriqués en code (src/vaisseaux/), moins de 10 000 triangles chacun. Une texture couleur, une de brillance,
   une de lumière (et une de relief pour les Margrave). Trois maillages par pièce : h coque (couleur 1), a accents (couleur 2), f le reste. */
/*DONNEES*/
const VXK=(function(){const T=THREE,C={};
 const dec=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer);};
 // texture chargée à la première utilisation du modèle
 const tex=src=>{const t=new T.Texture(),im=new Image();t.flipY=false;t.anisotropy=TOUCH?4:8;t.minFilter=T.LinearMipmapLinearFilter;im.onload=()=>{t.image=im;t.format=T.RGBFormat;t.needsUpdate=true;};im.src=src;return t;};
 function load(id,D){if(C[id])return C[id];const o={g:{},c:tex(D.c),s:tex(D.s),e:tex(D.e),n:D.n?tex(D.n):null};
  for(const k in D.parts){const P=D.parts[k];o.g[k]={};for(const q in P.g){const [v,n,u,i]=P.g[q],V=dec(v,Int16Array),N=dec(n,Int8Array),U=dec(u,Uint16Array),p=new Float32Array(V.length),nn=new Float32Array(N.length),uv=new Float32Array(U.length);
    for(let j=0;j<V.length;j++){p[j]=V[j]/32767*D.R;nn[j]=N[j]/127;}for(let j=0;j<U.length;j++)uv[j]=U[j]/65535;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(dec(i,Uint16Array),1));o.g[k][q]=g;}}
  return C[id]=o;}
 const mat=(o,slot,col,grad)=>{const m=new T.MeshToonMaterial({color:col,map:o.c,gradientMap:grad||null});m.userData={vx:o,slot,f:1};return m;};
 // pose un modèle dans un groupe ; renvoie les pièces par nom
 function pose(id,D,par,c1,c2,grad){const o=load(id,D),M={h:mat(o,1,c1,grad),a:mat(o,2,c2,grad),f:mat(o,0,0xffffff,grad)},R={};for(const k in D.parts){const P=D.parts[k],g=new T.Group();g.position.set(...P.piv);g.userData.vx=P;par.add(g);R[k]=g;for(const q in o.g[k])g.add(new T.Mesh(o.g[k][q],M[q]));}return R;}
 // rendu réaliste : brillance, lumière et relief viennent des textures
 const _ro=realOf;realOf=function(m,mesh,pv){const o=m.userData&&m.userData.vx;if(!o)return _ro(m,mesh,pv);const key=pv?'realPv':'real';if(m.userData[key])return m.userData[key];
  const r=new T.MeshPhongMaterial({color:m.color.clone(),map:o.c,specular:0x8c8f94,specularMap:o.s,shininess:46,emissive:0xffffff,emissiveMap:o.e,normalMap:o.n,envMap:pv?null:ENV,reflectivity:.5,combine:T.MixOperation,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite});
  if(o.n)r.normalScale=new T.Vector2(1,1);r.userData={realK:1,slot:m.userData.slot,f:1};r.userData.fxg=glowOf(r);m.userData[key]=r;return r;};
 return{pose};})();
(function(){const SH=SHIPKIT.SHIPS,V3=THREE.Vector3,Y=new V3();
 // le Margrave Mk I est aussi large que long : réduit de 15 % pour garder le gabarit des autres cargos
 const def=(id,D)=>{Object.assign(SH[id],{c1:0xffffff,c2:D.c2,len:D.len/(id==='margrave'?.85:1),eng:D.engines.map(e=>({p:e.p,w:e.w*1.35,h:e.h*1.35})),build(K){const R=VXK.pose(id,D,K.root,K.M.hull.color,K.M.acc.color,K.M.hull.gradientMap);
   // anneau et couronne tournent, les cartouches montent et descendent
   for(const k in R){const g=R[k],p=g.position.clone(),x=g.userData.vx.x,n=x.normale&&new V3(...x.normale);
    if(k==='anneau')K.anim.cranes.push(st=>{g.rotation.z=(st.t||0)*.22;});else if(k==='maitresse')K.anim.cranes.push(st=>{g.quaternion.setFromAxisAngle(n,(st.t||0)*.35);});
    else if(n){const i=+k.split('_')[1];K.anim.cranes.push(st=>{g.position.copy(p).addScaledVector(n,D.len*.009*(.5-.5*Math.cos((st.t||0)*.9+i*1.2)));});}}
   for(const e of D.engines)K.flame(e.p[0],e.p[1],e.p[2]-.02,e.w*1.12,e.h*1.12,true);}});MKC[id]=[[0xffffff,D.c2]];};
 def('clepsydre',VX_CLEPSYDRE);def('margrave',VX_MARGRAVE);def('margrave2',VX_MARGRAVE2);def('aube',VX_AUBE);})();
// capsule d'extraction (4 m), balise verte à part pour la faire clignoter
function capsuleMesh(){const g=new THREE.Group(),R=VXK.pose('capsule',VX_CAPSULE,g,0xffffff,0xffffff);g.userData.l=R.balise;return g;}
