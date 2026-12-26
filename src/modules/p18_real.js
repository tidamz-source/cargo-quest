/* ================= STYLE DE RENDU : Cartoon / Réaliste ================= */
const STYLE_KEY='cargoQuest.style';let gfxStyle='toon';try{gfxStyle=localStorage.getItem(STYLE_KEY)||'toon';}catch(_){}
// ---- carte de relief procédurale (micro-panneaux, rivets, griffures)
const panelNormal=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,N,N);
  const R=mulberry(99);const line=(x0,y0,x1,y1,up)=>{x.strokeStyle=up?'rgb(150,150,255)':'rgb(106,106,255)';x.lineWidth=2;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();};
  for(let i=0;i<=N;i+=64){line(i,0,i,N,false);line(i+2,0,i+2,N,true);line(0,i,N,i,false);line(0,i+2,N,i+2,true);}
  for(let i=0;i<14;i++){const px=Math.floor(R()*4)*64,py=Math.floor(R()*4)*64,w=32*(1+Math.floor(R()*2)),h=32*(1+Math.floor(R()*2));x.strokeStyle='rgb(112,140,255)';x.lineWidth=1.5;x.strokeRect(px+6,py+6,w-12,h-12);}
  x.fillStyle='rgb(150,110,255)';for(let i=0;i<N;i+=16)for(const y of[8,72,136,200])x.fillRect(i+4,y,2,2);
  x.strokeStyle='rgba(140,116,255,.6)';x.lineWidth=1;for(let i=0;i<40;i++){const a=R()*N,b=R()*N,l=4+R()*14,t=R()*6;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;})();
const roughMap=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const img=x.createImageData(N,N);const R=mulberry(7);
  for(let i=0;i<N*N;i++){const v=150+R()*60+(R()<0.02?-80:0);img.data[i*4]=img.data[i*4+1]=img.data[i*4+2]=v;img.data[i*4+3]=255;}x.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t;})();
// ---- carte d'environnement (reflets) générée depuis le ciel du système
let ENV=null;const envRT=new THREE.WebGLCubeRenderTarget(64,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});const envCam=new THREE.CubeCamera(1,200,envRT);
function buildEnv(){const es=new THREE.Scene();const sky=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),skyMat);es.add(sky);
  const s=S[P.sys]||SYS[0],sd=new V3(...s.sunDir).normalize();const sun=new THREE.Mesh(new THREE.SphereGeometry(5,16,8),new THREE.MeshBasicMaterial({color:s.sun||0xffffff}));sun.position.copy(sd).multiplyScalar(40);es.add(sun);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(12,16,8),new THREE.MeshBasicMaterial({color:s.sun||0xffffff,transparent:true,opacity:0.35}));glow.position.copy(sun.position);es.add(glow);
  const tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;envCam.update(renderer,es);renderer.toneMapping=tm;es.remove(sky);ENV=envRT.texture;}
// ---- conversion des matériaux
const _c=new THREE.Color();
function realOf(m,mesh,pv){const key=pv?'realPv':'real';if(m.userData[key])return m.userData[key];
  const col=m.color||_c.set(0xffffff),hsl={};col.getHSL(hsl);const big=mesh&&mesh.geometry&&mesh.geometry.parameters&&(mesh.geometry.parameters.radius||0)>60;
  let metal=0.55,rough=0.38,nm=true,env=0.7;
  if(m.transparent&&m.opacity<0.6&&!m.alphaMap){metal=0.1;rough=0.06;nm=false;env=1.6;}
  else if(m.alphaMap){metal=0;rough=1;nm=false;env=0.2;}
  else if(big){metal=0;rough=0.92;nm=false;env=0.15;}
  else if(mesh&&mesh.isInstancedMesh){metal=0.05;rough=0.9;nm=false;env=0.25;}
  else if(hsl.s>0.45){metal=0.25;rough=0.42;env=0.55;}
  else if(hsl.l<0.25){metal=0.6;rough=0.55;}
  else if(hsl.l>0.6){metal=0.7;rough=0.32;env=0.8;}
  if(m.vertexColors){metal=0.35;rough=0.45;nm=false;env=0.45;}
  const spec=new THREE.Color().copy(col).lerp(new THREE.Color(0xffffff),1-metal).multiplyScalar(0.18+metal*0.55*(1-rough));
  const r=new THREE.MeshPhongMaterial({color:col.clone().multiplyScalar(1-metal*0.45),map:m.map||null,emissive:m.emissive?m.emissive.clone():new THREE.Color(0),emissiveMap:m.emissiveMap||null,emissiveIntensity:m.emissiveMap?1.3:1,
    transparent:m.transparent,opacity:m.opacity,alphaMap:m.alphaMap||null,side:m.side,depthWrite:m.depthWrite,specular:spec,shininess:Math.round(4+Math.pow(1-rough,2)*120),
    normalMap:nm?panelNormal:null,normalScale:new THREE.Vector2(0.35,0.35),specularMap:nm?roughMap:null,envMap:pv?null:ENV,reflectivity:Math.min(0.85,metal*0.55*env+0.04),combine:THREE.MixOperation});
  r.userData.realK=1;if(m.vertexColors)r.vertexColors=true;if(m.polygonOffset){r.polygonOffset=true;r.polygonOffsetFactor=m.polygonOffsetFactor;r.polygonOffsetUnits=m.polygonOffsetUnits;}
  r.userData.fxg=m.userData.fxg!==undefined&&m.userData.fxg!==BLACK?m.userData.fxg:undefined;if(m.emissiveMap)r.userData.fxg=glowOf(m);
  m.userData[key]=r;return r;}
function convertTree(root,pv){root.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh))return;const m=o.material;if(!m||Array.isArray(m))return;
  if(gfxStyle==='real'){if(m.isMeshToonMaterial){o.userData.toonM=m;o.material=realOf(m,o,pv);}else if(m.userData.realK&&!pv&&m.envMap!==ENV&&o.userData.toonM){m.envMap=ENV;m.needsUpdate=true;}}
  else if(o.userData.toonM){o.material=o.userData.toonM;}});}
// ---- éclairage et étalonnage
const LT={amb:amb.intensity,sun:sunL.intensity};
function applyStyle(){const real=gfxStyle==='real';
  renderer.toneMapping=real?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;renderer.toneMappingExposure=real?1.18:1;
  amb.intensity=real?0.3:LT.amb;sunL.intensity=real?1.7:LT.sun;
  skyMat.uniforms.uReal.value=real?1:0;
  if(real&&!ENV)buildEnv();
  convertTree(scene,false);if(typeof pvScene!=='undefined'&&pvScene)convertTree(pvScene,true);
  if(typeof pvR!=='undefined'&&pvR){pvR.toneMapping=renderer.toneMapping;pvR.toneMappingExposure=renderer.toneMappingExposure;}
  document.querySelectorAll('#styleSel button').forEach(b=>b.classList.toggle('on',b.dataset.s===gfxStyle));
  document.body.classList.toggle('real',real);}
function setStyle(v){gfxStyle=v;try{localStorage.setItem(STYLE_KEY,v);}catch(_){}applyStyle();toast(v==='real'?'Rendu réaliste activé':'Rendu cartoon activé');}
// ---- ciel : nébuleuse douce en mode réaliste
skyMat.uniforms.uReal={value:0};
skyMat.fragmentShader=skyMat.fragmentShader.replace('uniform vec3 c1,c2,c3;','uniform vec3 c1,c2,c3;uniform float uReal;')
  .replace('float l1=smoothstep(0.42,0.44,neb),l2=smoothstep(0.55,0.57,neb),l3=smoothstep(0.68,0.695,neb),l4=smoothstep(0.8,0.81,neb);',
   'float W=uReal*0.14;float l1=smoothstep(0.42-W,0.44+W,neb),l2=smoothstep(0.55-W,0.57+W,neb),l3=smoothstep(0.68-W,0.695+W,neb),l4=smoothstep(0.8-W,0.81+W,neb);');
skyMat.needsUpdate=true;
// ---- réglages
{const row=document.createElement('div');row.className='gfxrow';row.innerHTML='<span>Style de rendu</span><div id="styleSel"><button data-s="toon">Cartoon</button><button data-s="real">Réaliste</button></div><small>Le réaliste est plus lourd sur téléphone</small>';
 const g=document.querySelector('.gfxrow');if(g)g.after(row);row.addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b){e.stopPropagation();setStyle(b.dataset.s);}});}
// ---- maintien : nouveaux objets convertis, reflets refaits à chaque système
let styT=0;
const _fxTickR=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickR(dt,run);if(gfxStyle!=='real')return;styT-=dt;if(styT<=0){styT=0.35;convertTree(scene,false);}};
const _ldR=loadSystem;loadSystem=function(sid){_ldR(sid);if(gfxStyle==='real'){buildEnv();convertTree(scene,false);}};
const _pvRender=pvShow;
if(_pvRender){pvShow=function(...a){const r=_pvRender.apply(this,a);if(gfxStyle==='real'&&typeof pvScene!=='undefined'){convertTree(pvScene,true);if(pvR){pvR.toneMapping=renderer.toneMapping;pvR.toneMappingExposure=renderer.toneMappingExposure;}}return r;};window.pvShow=pvShow;}
applyStyle();
