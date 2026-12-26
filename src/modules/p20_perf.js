/* ================= PERFORMANCES : fusion des modèles + ciel pré-calculé ================= */
// Les vaisseaux comptaient 300 à 1 300 pièces chacune (rivets, hublots, panneaux) : une pièce = un appel de dessin.
// On fusionne toutes les pièces fixes qui partagent un matériau en un seul maillage.
const _mI=new THREE.Matrix4(),_mM=new THREE.Matrix4(),_mN=new THREE.Matrix3();
function mergeTree(root,keepList){root.updateMatrixWorld(true);_mI.copy(root.matrixWorld).invert();const keep=new Set();
  for(const k of keepList||[])if(k&&k.traverse)k.traverse(o=>keep.add(o));
  const groups=new Map(),rm=[];
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;if(o.material===OUT){rm.push(o);return;}if(keep.has(o)||Array.isArray(o.material)||!o.visible)return;
    const g=o.geometry;if(!g||!g.attributes.position||!g.attributes.normal)return;const mt=o.material,key=[mt.type,mt.color&&mt.color.getHex(),mt.emissive&&mt.emissive.getHex(),mt.map&&mt.map.uuid,mt.emissiveMap&&mt.emissiveMap.uuid,mt.transparent,mt.opacity,mt.side,mt.gradientMap&&mt.gradientMap.uuid,mt.visible].join('|');let gr=groups.get(key);if(!gr){gr=[];gr.mat=mt;groups.set(key,gr);}
    gr.push({g,m:new THREE.Matrix4().multiplyMatrices(_mI,o.matrixWorld)});rm.push(o);});
  for(const [key,parts] of groups){const mat=parts.mat;if(parts.length<2&&!rm.length)continue;let n=0;const ng=[];
    for(const p of parts){let g=p.g.index?p.g.toNonIndexed():p.g.clone();g.applyMatrix4(p.m);
      if(p.m.determinant()<0){for(const name of['position','normal','uv']){const a=g.attributes[name];if(!a)continue;const s=a.itemSize,arr=a.array;for(let i=0;i<arr.length;i+=s*3)for(let c=0;c<s;c++){const t=arr[i+s+c];arr[i+s+c]=arr[i+2*s+c];arr[i+2*s+c]=t;}}}
      ng.push(g);n+=g.attributes.position.count;}
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
    for(const g of ng){const c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);o+=c;g.dispose();}
    const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(pos,3));mg.setAttribute('normal',new THREE.BufferAttribute(nor,3));mg.setAttribute('uv',new THREE.BufferAttribute(uv,2));mg.computeBoundingSphere();
    const mesh=new THREE.Mesh(mg,mat);mesh.userData.merged=true;root.add(mesh);}
  for(const o of rm)if(o.parent)o.parent.remove(o);
  root.matrixAutoUpdate=true;return root;}
// vaisseaux : on garde à part les feux clignotants (animés)
const _msm=makeShipModel;makeShipModel=function(id,seed){const body=_msm(id,seed);const model=body.children[0];if(model)mergeTree(model,body.userData.lights);return body;};
// stations : tout le décor fixe tourne d'un bloc
const _bsf=buildStationFor;buildStationFor=function(st,col){const g=_bsf(st,col);const inner=g.userData.spin&&g.userData.spin.children[0];if(inner)mergeTree(inner,[]);return g;};
// ---- ciel pré-calculé : la nébuleuse n'est plus recalculée à chaque pixel et à chaque image
const skyRT=new THREE.WebGLCubeRenderTarget(TOUCH?512:1024,{generateMipmaps:false,minFilter:THREE.LinearFilter});const skyCam=new THREE.CubeCamera(1,100,skyRT);
const skyBakeMesh=new THREE.Mesh(new THREE.SphereGeometry(50,48,24),skyMat);const skyScene=new THREE.Scene();skyScene.add(skyBakeMesh);
function bakeSky(){const tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;skyCam.update(renderer,skyScene);renderer.toneMapping=tm;scene.background=skyRT.texture;sky.visible=false;}
const _ldP=loadSystem;loadSystem=function(sid){_ldP(sid);bakeSky();};
if(typeof setStyle==='function'){const _ss=setStyle;setStyle=function(v){_ss(v);bakeSky();};}
function mergeWorldShips(){if(!world)return;const bodies=[];world.traverse(o=>{if(o.userData&&o.userData.engines&&o.children[0]&&!o.userData.mergedOK)bodies.push(o);});for(const b of bodies){b.userData.mergedOK=1;let n=0;b.children[0].traverse(x=>{if(x.isMesh)n++;});if(n>40)mergeTree(b.children[0],b.userData.lights);}}
// ---- fusion des modèles déjà présents (vaisseau du joueur, stations du système courant)
{const m=PS.body&&PS.body.children[0];if(m)mergeTree(m,PS.body.userData.lights);for(const x of stations){const inner=x.g.userData.spin&&x.g.userData.spin.children[0];if(inner)mergeTree(inner,[]);}
 mergeWorldShips();bakeSky();}
// ---- qualité auto plus prudente sur téléphone
if(TOUCH&&gfxPref==='auto'){const mem=navigator.deviceMemory||4;if(gfxLevel==='med'&&mem<=4){gfxLevel='low';applyGfx();}}
