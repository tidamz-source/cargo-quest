/* ===== p42 · RENDU RÉALISTE UNIQUE, ALLÉGÉ POUR TÉLÉPHONE =====
   Le cel shading est abandonné : tout passe en matériaux réalistes. Les traits d'encre et les contours
   des modèles relevés sont retirés, les reflets suivent le réglage Graphismes. */
(function(){
gfxStyle='real';try{localStorage.setItem(STYLE_KEY,'real');}catch(_){}
{const r=document.getElementById('styleSel');if(r&&r.closest('.gfxrow'))r.closest('.gfxrow').remove();}
setStyle=function(){};
const LOW=()=>typeof gfxLevel!=='undefined'&&(gfxLevel==='low'||(gfxLevel==='auto'&&GQ&&GQ.px<=1));
// encre et contours : inutiles en réaliste, et ce sont des appels de dessin en plus
const INKC=0x14171d;
function strip(root){const rm=[];root.traverse(o=>{if(o.userData&&o.userData.outline){rm.push(o);return;}
  if(o.isLineSegments&&o.material&&o.material.color&&o.material.color.getHex()===INKC)rm.push(o);
  if(o.isMesh&&o.material&&o.material.isShaderMaterial&&o.material.side===THREE.BackSide&&!o.material.uniforms.c1)rm.push(o);});
  for(const o of rm)if(o.parent)o.parent.remove(o);return root;}
// matériaux : conversion dès la création, pas en balayant toute la scène
const _real=realOf;realOf=function(m,mesh,pv){const fresh=!m.userData[pv?'realPv':'real'];const r=_real(m,mesh,pv);
  // livrée : le matériau réaliste garde sa place (coque ou accents) et son assombrissement, pour que setColors puisse le repeindre
  if(fresh&&m.userData.slot&&!r.userData.slot){const a=Math.max(m.color.r,m.color.g,m.color.b),b=Math.max(r.color.r,r.color.g,r.color.b);r.userData.slot=m.userData.slot;r.userData.f=(m.userData.f||1)*(a>.004?b/a:.75);}
  if(fresh&&mesh&&mesh.isInstancedMesh){const h={};r.color.getHSL(h);r.color.setHSL(h.h,h.s*0.35,Math.min(h.l,0.42));}if(LOW()&&!r.userData.lowK){r.normalMap=null;r.specularMap=null;r.envMap=null;r.userData.lowK=1;r.needsUpdate=true;}return r;};
const prep=(g,pv)=>{if(!g)return g;strip(g);convertTree(g,!!pv);return g;};
const _mk=makeShipModel;makeShipModel=function(id,seed){return prep(_mk(id,seed));};
const _bs=buildStationFor;buildStationFor=function(st,col){return prep(_bs(st,col));};
// balayage de secours plus rare (particules, décor ajouté plus tard)
let scanT=0;const _ft=fxTick;window.fxTick=fxTick=function(dt,run){scanT-=dt;if(scanT<=0){scanT=1.6;strip(scene);}
  const s=styT;_ft(dt,run);if(s-dt<=0)styT=1.6;};
// aperçus (garage, atelier) : même traitement
if(typeof pvShow==='function'){const _pv=pvShow;pvShow=function(...a){const r=_pv.apply(this,a);if(typeof pvScene!=='undefined'&&pvScene)prep(pvScene,true);return r;};window.pvShow=pvShow;}
// ciel : nébuleuse en volutes douces, bande galactique, poussière sombre (calculé une fois par système)
skyMat.fragmentShader=`uniform vec3 c1,c2,c3;uniform float uReal;varying vec3 vD;
float h3(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.0,a=0.5;for(int i=0;i<6;i++){v+=a*n3(p);p=p*2.07+vec3(1.7,9.2,3.1);a*=0.5;}return v;}
vec3 desat(vec3 c,float k){float l=dot(c,vec3(0.299,0.587,0.114));return mix(vec3(l),c,k);}
void main(){vec3 d=normalize(vD);vec3 ax=normalize(vec3(0.35,0.18,0.92));float lat=dot(d,ax);
 float band=exp(-lat*lat*9.0);
 vec3 q=d*1.6+vec3(fbm(d*1.1),fbm(d*1.1+4.3),fbm(d*1.1+8.1))*1.6;float w=fbm(q*1.7);float wisp=fbm(q*4.3+2.0);
 float gas=smoothstep(0.38,0.85,w*(0.55+0.75*band))*(0.55+0.45*wisp);
 vec3 a=desat(c1,0.7),b=desat(c3,0.7),base=desat(c2,0.5);
 vec3 col=base*0.035;
 col+=mix(a,b,smoothstep(0.35,0.7,wisp))*gas*0.5;
 col+=vec3(0.75,0.72,0.68)*band*0.05*(0.6+0.8*fbm(d*14.0));
 float dust=smoothstep(0.5,0.72,fbm(d*3.4+7.0))*smoothstep(0.15,0.9,band+gas);col*=1.0-dust*0.72;
 float st=pow(h3(floor(d*900.0)),60.0)*band*0.9;col+=vec3(st);
 gl_FragColor=vec4(col,1.0);}`;
skyMat.needsUpdate=true;if(typeof bakeSky==='function'){const _l=loadSystem;bakeSky();}
// étalonnage un peu plus doux sur téléphone : moins de surexposition sur petits écrans très lumineux
renderer.toneMappingExposure=TOUCH?1.1:1.18;
strip(scene);applyStyle();
})();
