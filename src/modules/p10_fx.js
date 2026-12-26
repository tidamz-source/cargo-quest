/* ================= FX : bloom, ciel, liseré, vitesse, impacts, explosions, planètes, vie des stations, titre, qualité ================= */
/* ---------- qualité ---------- */
const GFX_KEY='cargoQuest.gfx';
const GFXQ={low:{label:'Bas',px:1,bloom:0,dust:140,shuttles:0,clouds:false,smoke:60},med:{label:'Moyen',px:1.25,bloom:0.25,dust:220,shuttles:1,clouds:true,smoke:120},high:{label:'Haut',px:2,bloom:0.5,dust:320,shuttles:2,clouds:true,smoke:160}};
let gfxPref='auto';try{gfxPref=localStorage.getItem(GFX_KEY)||'auto';}catch(_){}
function gfxAuto(){const mem=navigator.deviceMemory||8,cores=navigator.hardwareConcurrency||8;if(!TOUCH)return mem<=4||cores<=4?'med':'high';return mem<=3||cores<=4?'low':'med';}
let gfxLevel=gfxPref==='auto'?gfxAuto():gfxPref,GQ=GFXQ[gfxLevel];
function applyGfx(){GQ=GFXQ[gfxLevel];renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,GQ.px));resize();bloomResize();dustRebuild();
  document.querySelectorAll('#gfxSel button').forEach(b=>b.classList.toggle('on',b.dataset.g===gfxPref));const l=$('#gfxNow');if(l)l.textContent=gfxPref==='auto'?'auto · '+GQ.label:'';}
function setGfx(v){gfxPref=v;try{localStorage.setItem(GFX_KEY,v);}catch(_){}gfxLevel=v==='auto'?gfxAuto():v;fpsLog.length=0;applyGfx();}
// rétrogradation automatique si le jeu rame
const fpsLog=[];let fpsAcc=0,fpsN=0,fpsDowned=false;
function fpsWatch(dt){if(gfxPref!=='auto'||state!=='fly'||document.hidden)return;fpsAcc+=dt;fpsN++;if(fpsAcc<4)return;const fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;
  if(fps<36&&gfxLevel!=='low'){gfxLevel=gfxLevel==='high'?'med':'low';applyGfx();toast('Graphismes réduits automatiquement ('+GQ.label+') pour garder la fluidité');}}
{const box=document.querySelector('.startbox');if(box){const d=document.createElement('div');d.className='gfxrow';d.innerHTML=`<span>Graphismes</span><div id="gfxSel">${[['auto','Auto'],['low','Bas'],['med','Moyen'],['high','Haut']].map(([k,l])=>`<button data-g="${k}">${l}</button>`).join('')}</div><small id="gfxNow"></small>`;
  const notes=box.querySelectorAll('.note');box.insertBefore(d,notes.length?notes[notes.length-1]:null);d.addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(b){e.stopPropagation();setGfx(b.dataset.g);}});}}

/* ---------- liseré de lumière (rim) sur tous les matériaux toon ---------- */
{const L='vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';
 THREE.ShaderLib.toon.fragmentShader=THREE.ShaderLib.toon.fragmentShader.replace(L,L+`
#if NUM_DIR_LIGHTS > 0
 { vec3 rv=normalize(vViewPosition);float fr=1.0-clamp(dot(normal,rv),0.0,1.0);float sd=dot(normal,directionalLights[0].direction);
   float rim=smoothstep(0.6,0.66,fr)*smoothstep(-0.2,0.3,sd);outgoingLight+=directionalLights[0].color*(diffuseColor.rgb*0.55+0.22)*rim; }
#endif`);}

/* ---------- ciel peint ---------- */
skyMat.fragmentShader=`uniform vec3 c1,c2,c3;varying vec3 vD;
float h3(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.0,a=0.5;for(int i=0;i<5;i++){v+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=0.5;}return v;}
void main(){vec3 d=normalize(vD);float h=d.y*0.5+0.5;vec3 col=mix(c2*0.1,c2*0.26,smoothstep(0.0,1.0,h));
 float w=fbm(d*2.2+fbm(d*1.3)*1.4);float band=exp(-pow(dot(d,normalize(vec3(0.35,0.18,0.92)))*2.6,2.0));
 float neb=w*(0.45+0.9*band);
 float l1=smoothstep(0.42,0.44,neb),l2=smoothstep(0.55,0.57,neb),l3=smoothstep(0.68,0.695,neb),l4=smoothstep(0.8,0.81,neb);
 col=mix(col,c1*0.22,l1*0.7);col=mix(col,c3*0.26,l2*0.6);col=mix(col,mix(c1,c3,0.5)*0.4,l3*0.55);col=mix(col,c3*0.55+0.08,l4*0.3);
 float dark=smoothstep(0.62,0.64,fbm(d*5.0+3.0))*l1;col*=1.0-dark*0.35;
 gl_FragColor=vec4(col,1.0);}`;
skyMat.needsUpdate=true;
// galaxie lointaine + étoiles brillantes
function galaxyTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);
  for(let i=0;i<2600;i++){const arm=i%2,t=Math.random()*4.2,r=8+t*26+Math.random()*10,a=t*1.15+arm*Math.PI+Math.random()*0.5;const px=Math.cos(a)*r,py=Math.sin(a)*r*0.45,s=Math.random()*1.6+0.4;
    x.fillStyle=`rgba(255,255,255,${(0.75-t/6)*Math.random()})`;x.fillRect(px,py,s,s);}
  const g=x.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'rgba(255,245,220,1)');g.addColorStop(1,'rgba(255,245,220,0)');x.fillStyle=g;x.beginPath();x.ellipse(0,0,40,20,0,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);return t;}
const galaxy=new THREE.Sprite(new THREE.SpriteMaterial({map:galaxyTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.8}));galaxy.scale.set(900,900,1);skyG.add(galaxy);
const bstars=(()=>{const n=140,pos=new Float32Array(n*3),col=new Float32Array(n*3),c=new THREE.Color();for(let i=0;i<n;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(4300);pos.set([v.x,v.y,v.z],i*3);c.setHex(pick([0xffffff,0xbfd9ff,0xffe2b0,0xffc6e0]));col.set([c.r,c.g,c.b],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.PointsMaterial({size:46,map:glowTex(),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});m.userData.glow=true;const p=new THREE.Points(g,m);p.frustumCulled=false;skyG.add(p);return p;})();
halo.material.userData.noGlow=true;

/* ---------- bloom sélectif (seuls les éléments lumineux brillent) ---------- */
const FS={cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene:new THREE.Scene(),quad:new THREE.Mesh(new THREE.PlaneGeometry(2,2))};FS.scene.add(FS.quad);FS.quad.frustumCulled=false;
const fsV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
const blurM=new THREE.ShaderMaterial({uniforms:{tex:{value:null},dir:{value:new THREE.Vector2()}},vertexShader:fsV,depthTest:false,depthWrite:false,
  fragmentShader:'uniform sampler2D tex;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(tex,vUv).rgb*0.227;c+=(texture2D(tex,vUv+dir*1.384).rgb+texture2D(tex,vUv-dir*1.384).rgb)*0.316;c+=(texture2D(tex,vUv+dir*3.23).rgb+texture2D(tex,vUv-dir*3.23).rgb)*0.07;gl_FragColor=vec4(c,1.0);}'});
const compM=new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:1.15}},vertexShader:fsV,depthTest:false,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
  fragmentShader:'uniform sampler2D a,b;uniform float k;varying vec2 vUv;void main(){vec3 c=texture2D(a,vUv).rgb*0.55+texture2D(b,vUv).rgb*0.95;gl_FragColor=vec4(c*k,1.0);}'});
let BRT=null;
function bloomResize(){if(BRT){for(const r of BRT)r.dispose();BRT=null;}if(!GQ.bloom)return;const v=renderer.getDrawingBufferSize(new THREE.Vector2()),o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true};
  const w=Math.max(16,Math.round(v.x*GQ.bloom)),h=Math.max(16,Math.round(v.y*GQ.bloom));BRT=[new THREE.WebGLRenderTarget(w,h,o),new THREE.WebGLRenderTarget(w,h,o),new THREE.WebGLRenderTarget(w>>1,h>>1,o),new THREE.WebGLRenderTarget(w>>1,h>>1,o)];}
addEventListener('resize',()=>setTimeout(bloomResize,50));
const BLACK=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide});
function glowOf(m){if(!m||Array.isArray(m))return BLACK;if(m.userData.fxg!==undefined)return m.userData.fxg;let g=BLACK;
  if(m===OUT||m.userData.noGlow||m===skyMat)g=null;
  else if(m.isMeshBasicMaterial||m.isLineBasicMaterial||m.isSpriteMaterial||m.isShaderMaterial)g=m;
  else if(m.isPointsMaterial)g=m.userData.glow?m:null;
  else if(m.emissiveMap)g=new THREE.MeshBasicMaterial({map:m.emissiveMap,color:m.emissive,transparent:m.transparent,opacity:m.opacity});
  m.userData.fxg=g;return g;}
const _swap=[];
function blit(m,src,dst){FS.quad.material=m;renderer.setRenderTarget(dst);renderer.render(FS.scene,FS.cam);}
function fxRender(){
  if(!GQ.bloom||!BRT){renderer.render(scene,camera);return;}
  _swap.length=0;
  scene.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;const g=glowOf(o.material);if(g===o.material)return;_swap.push(o,o.material);if(g===null)o.visible=false;else o.material=g;});
  const cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),bg=scene.background;scene.background=null;renderer.setClearColor(0x000000,1);
  renderer.setRenderTarget(BRT[0]);renderer.clear();renderer.render(scene,camera);
  for(let i=0;i<_swap.length;i+=2){const o=_swap[i],m=_swap[i+1];if(o.visible===false&&glowOf(m)===null)o.visible=true;o.material=m;}
  scene.background=bg;renderer.setClearColor(cc,ca);
  const w=BRT[0].width,h=BRT[0].height;
  blurM.uniforms.tex.value=BRT[0].texture;blurM.uniforms.dir.value.set(1/w,0);blit(blurM,0,BRT[1]);blurM.uniforms.tex.value=BRT[1].texture;blurM.uniforms.dir.value.set(0,1/h);blit(blurM,0,BRT[0]);
  blurM.uniforms.tex.value=BRT[0].texture;blurM.uniforms.dir.value.set(2/(w>>1),0);blit(blurM,0,BRT[2]);blurM.uniforms.tex.value=BRT[2].texture;blurM.uniforms.dir.value.set(0,2/(h>>1));blit(blurM,0,BRT[3]);
  blurM.uniforms.tex.value=BRT[3].texture;blurM.uniforms.dir.value.set(3/(w>>1),0);blit(blurM,0,BRT[2]);blurM.uniforms.tex.value=BRT[2].texture;blurM.uniforms.dir.value.set(0,3/(h>>1));blit(blurM,0,BRT[3]);
  renderer.setRenderTarget(null);renderer.render(scene,camera);
  compM.uniforms.a.value=BRT[0].texture;compM.uniforms.b.value=BRT[3].texture;compM.uniforms.k.value=state==='docked'?0.6:0.9;
  renderer.autoClear=false;FS.quad.material=compM;renderer.render(FS.scene,FS.cam);renderer.autoClear=true;}

/* ---------- poussière en traînées (vitesse) ---------- */
dust.visible=false;
let DS=null;
function dustRebuild(){if(DS){scene.remove(DS.mesh);DS.mesh.geometry.dispose();}const n=GQ.dust,pos=new Float32Array(n*6),col=new Float32Array(n*6),base=new Float32Array(n*3);
  for(let i=0;i<n*3;i++)base[i]=rnd(-90,90);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mesh=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));mesh.frustumCulled=false;scene.add(mesh);DS={mesh,base,n,c:new THREE.Color(0xffffff)};}
const _dv=new V3();
function updDustFx(){if(!DS)return;const cp=camera.position,b=DS.base,pa=DS.mesh.geometry.attributes.position.array,ca=DS.mesh.geometry.attributes.color.array;
  const sp=state==='jump'?900:(state==='fly'||state==='dockanim'||state==='start')?P.speed:0;_dv.copy(vel).lengthSq()>1?_dv.normalize():_dv.set(0,0,-1).applyQuaternion(ship.quaternion);
  const len=Math.min(state==='jump'?60:14,0.25+sp*(P.boosting?0.08:0.045)),cc=DS.c,a=state==='docked'?0:Math.min(1,0.25+sp/120);
  for(let i=0;i<DS.n;i++){const j=i*3;for(let k=0;k<3;k++){const c=k?k===1?cp.y:cp.z:cp.x;let d=b[j+k]-c;if(d>90)b[j+k]-=180;else if(d<-90)b[j+k]+=180;}
    const x=b[j],y=b[j+1],z=b[j+2],q=i*6;pa[q]=x;pa[q+1]=y;pa[q+2]=z;pa[q+3]=x-_dv.x*len;pa[q+4]=y-_dv.y*len;pa[q+5]=z-_dv.z*len;
    const dd=Math.abs(x-cp.x)+Math.abs(y-cp.y)+Math.abs(z-cp.z),f=a*Math.max(0,1-dd/170);ca[q]=cc.r*f;ca[q+1]=cc.g*f;ca[q+2]=cc.b*f;ca[q+3]=ca[q+4]=ca[q+5]=0;}
  DS.mesh.geometry.attributes.position.needsUpdate=DS.mesh.geometry.attributes.color.needsUpdate=true;}

/* ---------- fumée (mélange normal) ---------- */
const SM_N=180,smP=new Float32Array(SM_N*3),smV=new Float32Array(SM_N*3),smL=new Float32Array(SM_N),smM=new Float32Array(SM_N).fill(1),smS=new Float32Array(SM_N),smA=new Float32Array(SM_N),smC=new Float32Array(SM_N);let smI=0;
const smG=new THREE.BufferGeometry();smG.setAttribute('position',new THREE.BufferAttribute(smP,3));smG.setAttribute('aS',new THREE.BufferAttribute(smS,1));smG.setAttribute('aA',new THREE.BufferAttribute(smA,1));smG.setAttribute('aC',new THREE.BufferAttribute(smC,1));
const smoke=new THREE.Points(smG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute float aS,aA,aC;varying float vA,vC;void main(){vA=aA;vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=min(aS*(420.0/max(-mv.z,0.1)),220.0);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying float vA,vC;void main(){if(vA<=0.0)discard;vec2 q=gl_PointCoord-0.5;float d=length(q);if(d>0.5)discard;float sh=step(0.0,q.x+q.y*0.6)*0.18;vec3 c=vec3(vC)*(0.85+sh);gl_FragColor=vec4(c,vA*(d<0.36?0.85:0.55));}'}));
smoke.material.userData.fxg=null;smoke.frustumCulled=false;scene.add(smoke);
function puff(p,v,size,life,shade){const i=smI;smI=(smI+1)%SM_N;smP.set([p.x,p.y,p.z],i*3);smV.set([v.x,v.y,v.z],i*3);smL[i]=life;smM[i]=life;smS[i]=size;smC[i]=shade==null?0.22:shade;}
function updSmoke(dt){for(let i=0;i<SM_N;i++){if(smL[i]<=0){smA[i]=0;continue;}smL[i]-=dt;const k=Math.max(0,smL[i]/smM[i]);for(let a=0;a<3;a++){smP[i*3+a]+=smV[i*3+a]*dt;smV[i*3+a]*=0.97;}smA[i]=k*0.9;smS[i]*=1+dt*0.9;}
  smG.attributes.position.needsUpdate=smG.attributes.aS.needsUpdate=smG.attributes.aA.needsUpdate=smG.attributes.aC.needsUpdate=true;}

/* ---------- éclairs d'impact, chiffres de dégâts, explosions ---------- */
const GT=glowTex();
const flashes=[];
function flashAt(p,col,size,life){let f=flashes.find(x=>x.l<=0);if(!f){if(flashes.length>40)return;f={s:new THREE.Sprite(new THREE.SpriteMaterial({map:GT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})),l:0};scene.add(f.s);flashes.push(f);}
  f.s.visible=true;f.s.position.copy(p);f.s.material.color.setHex(col);f.l=life;f.m=life;f.z=size;f.s.scale.setScalar(size);}
const rings3=[];
function ringAt(p,col,size,life){let r=rings3.find(x=>x.l<=0);if(!r){if(rings3.length>16)return;r={m:new THREE.Mesh(new THREE.RingGeometry(0.82,1,48),new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending})),l:0};scene.add(r.m);rings3.push(r);}
  r.m.visible=true;r.m.position.copy(p);r.m.lookAt(camera.position);r.m.material.color.setHex(col);r.l=life;r.mx=life;r.z=size;}
const balls=[],FBG=new THREE.IcosahedronGeometry(1,1);
function fireball(p,col,size,life,delay){let b=balls.find(x=>x.l<=0&&!x.wait);if(!b){if(balls.length>30)return;b={m:new THREE.Mesh(FBG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false})),l:0};scene.add(b.m);balls.push(b);}
  b.m.position.copy(p).add(new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(size*0.3));b.m.material.color.setHex(col);b.l=life;b.mx=life;b.z=size;b.wait=delay||0;b.m.visible=!b.wait;b.m.rotation.set(rnd(0,6),rnd(0,6),0);}
const debris=[],DBG=new THREE.BoxGeometry(1,0.5,1.4);
function debrisAt(p,n,col){for(let i=0;i<n;i++){let d=debris.find(x=>x.l<=0);if(!d){if(debris.length>60)break;d={m:new THREE.Mesh(DBG,toon(0x5a606b)),l:0,v:new V3(),s:new V3()};scene.add(d.m);debris.push(d);}
  d.m.material.color.setHex(i%3?0x4a4f58:col);d.m.visible=true;d.m.position.copy(p);d.v.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(10,32));d.s.set(rnd(-6,6),rnd(-6,6),rnd(-6,6));const z=rnd(0.3,1.1);d.m.scale.set(z,z,z);d.z=z;d.l=d.mx=rnd(1.2,2.2);}}
// chiffres de dégâts
const dmgLayer=document.createElement('div');dmgLayer.id='dmgLayer';document.body.appendChild(dmgLayer);
const dnums=[];const _pj=new V3();
function dmgNum(p,txt,cls){const el=document.createElement('div');el.className='dnum '+(cls||'');el.textContent=txt;dmgLayer.appendChild(el);dnums.push({el,p:p.clone(),t:0});if(dnums.length>14){const o=dnums.shift();o.el.remove();}}
function updDnums(dt){for(let i=dnums.length-1;i>=0;i--){const d=dnums[i];d.t+=dt;if(d.t>0.9){d.el.remove();dnums.splice(i,1);continue;}_pj.copy(d.p).project(camera);
  if(_pj.z>1){d.el.style.opacity=0;continue;}const x=(_pj.x*0.5+0.5)*innerWidth,y=(-_pj.y*0.5+0.5)*innerHeight-d.t*46;d.el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${1+Math.max(0,0.25-d.t)*2})`;d.el.style.opacity=d.t<0.6?1:1-(d.t-0.6)/0.3;}}
// impacts sur les vaisseaux ennemis (bien visibles)
function fxHit(p,e,dmg){flashAt(p,0xffffff,5.5,0.12);flashAt(p,0xff7a3a,9,0.22);ringAt(p,0xffc46b,3.2,0.28);
  for(let i=0;i<10;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(14,34));emit(p.x,p.y,p.z,v.x,v.y,v.z,pick([0xffd08a,0xffffff,0xff9a3a]),rnd(0.35,0.7),rnd(0.25,0.5));}
  puff(p,new V3(rnd(-2,2),rnd(-2,2),rnd(-2,2)),1.6,0.7,0.3);e.fxHitT=0.14;dmgNum(p,'-'+(Math.round(dmg*10)/10),'hitN');
  const c=$('#cross');if(c){c.classList.remove('hitm');void c.offsetWidth;c.classList.add('hitm');}}
// explosion stylisée
function fxExplode(p,big){const s=big?1.5:1;flashAt(p,0xffffff,18*s,0.1);flashAt(p,0xffb347,14*s,0.45);
  fireball(p,0xffffff,4*s,0.35);fireball(p,0xffe066,7*s,0.6,0.03);fireball(p,0xff8a1a,9*s,0.8,0.08);fireball(p,0xd8341f,10.5*s,0.95,0.14);
  ringAt(p,0xffd08a,13*s,0.6);ringAt(p,0xff5a2a,8*s,0.45);debrisAt(p,big?14:9,0xb0b6c0);
  for(let i=0;i<10;i++)puff(p.clone().add(new V3(rnd(-3,3),rnd(-3,3),rnd(-3,3))),new V3(rnd(-6,6),rnd(-6,6),rnd(-6,6)),rnd(3,6)*s,rnd(1.4,2.4),rnd(0.12,0.28));
  const d=p.distanceTo(ship.position);if(d<140)shake=Math.min(1.4,shake+(1-d/140)*0.9);}
const _killE=killEnemy;killEnemy=function(e){fxExplode(e.root.position.clone(),!!e.bounty);_killE(e);};
// coups reçus : bouclier hexagonal, vignette rouge
function hexTex(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=3;const R=12;
  for(let j=-1;j<8;j++)for(let i=-1;i<14;i++){const cx=i*R*1.8+(j%2?R*0.9:0),cy=j*R*1.56;x.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);}x.closePath();x.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,2);return t;}
const shieldM=new THREE.MeshBasicMaterial({map:hexTex(),color:0x5ad8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const shieldS=new THREE.Mesh(new THREE.SphereGeometry(1,32,18),shieldM);shieldS.visible=false;scene.add(shieldS);let shieldT=0;
const vig=document.createElement('div');vig.id='dmgVig';document.body.appendChild(vig);
const _hurt=hurt;hurt=function(n,src){const s0=P.shield||0,h0=P.hull;_hurt(n,src);
  if((P.shield||0)<s0){shieldT=0.5;const len=(PS.body.userData.len||7);shieldS.scale.set(len*0.55,len*0.4,len*0.75);}
  if(P.hull<h0){vig.classList.remove('on');void vig.offsetWidth;vig.classList.add('on');const p=ship.position.clone().add(new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)));flashAt(p,0xff5a3a,5,0.16);
    for(let i=0;i<8;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(10,24));emit(p.x,p.y,p.z,v.x,v.y,v.z,pick([0xffd08a,0xffffff]),0.4,0.35);}}};

/* ---------- planètes : texture, atmosphère, nuages, ceinture ---------- */
function planetTex(s){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');const R=mulberry(77+s.i*13);
  const gas=['kest','thal','lumen'].includes(s.id)?0:['ombra','corvus','veil'].includes(s.id)?1:R()<0.5?0:1;
  x.fillStyle='#ffffff';x.fillRect(0,0,512,256);
  if(gas===0){let y=0;while(y<256){const h=6+R()*26;x.fillStyle=`rgba(0,0,0,${0.05+R()*0.22})`;x.fillRect(0,y,512,h);y+=h+R()*10;}
    x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(330,150,36,16,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(326,148,22,8,0,0,7);x.fill();}
  else{for(let i=0;i<22;i++){x.fillStyle=`rgba(0,0,0,${0.12+R()*0.2})`;x.beginPath();const cx=R()*512,cy=40+R()*176;for(let k=0;k<9;k++){const a=k/9*Math.PI*2,r=20+R()*40;x.lineTo(cx+Math.cos(a)*r*1.4,cy+Math.sin(a)*r*0.7);}x.fill();}
    for(let i=0;i<60;i++){x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(R()*512,R()*256,1+R()*5,0,7);x.fill();}
    x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,512,14);x.fillRect(0,242,512,14);}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t;}
function cloudTex(seed){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');const R=mulberry(seed);
  for(let i=0;i<70;i++){const cx=R()*512,cy=30+R()*196,w=30+R()*90,h=6+R()*16;x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(cx,cy,w,h,0,0,7);x.fill();if(cx+w>512){x.beginPath();x.ellipse(cx-512,cy,w,h,0,0,7);x.fill();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t;}
let PX={};
function fxSystem(s){PX={};if(!planet||!world)return;
  world.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.radius===planet.r&&o.material.isMeshToonMaterial&&!PX.surf){PX.surf=o;o.material=o.material.clone();o.material.map=planetTex(s);o.material.needsUpdate=true;}});
  const ac=new THREE.Color(s.planetCol).lerp(new THREE.Color(s.col3),0.5).lerp(new THREE.Color(0xffffff),0.25);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(planet.r*1.09,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,uniforms:{c:{value:ac},sd:{value:new V3(...s.sunDir).normalize()}},
    vertexShader:'varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform vec3 c,sd;varying vec3 vN,vW;void main(){vec3 v=normalize(cameraPosition-vW);float f=pow(1.0-abs(dot(vN,v)),2.0);float lit=0.35+0.65*smoothstep(-0.3,0.5,dot(-vN,sd));float a=smoothstep(0.35,0.85,f)*(1.0-smoothstep(0.9,1.0,f));gl_FragColor=vec4(c*a*lit*0.55,1.0);}'}));
  atm.material.userData.fxg=null;atm.position.copy(planet.pos);world.add(atm);PX.atm=atm;
  if(GQ.clouds&&!['corvus','ombra'].includes(s.id)){const cl=new THREE.Mesh(new THREE.SphereGeometry(planet.r*1.018,48,32),new THREE.MeshToonMaterial({map:cloudTex(31+s.i),gradientMap:grad,transparent:true,alphaMap:cloudTex(31+s.i),depthWrite:false,color:0xffffff}));
    cl.position.copy(planet.pos);world.add(cl);PX.clouds=cl;}
  if(!s.ring){const n=TOUCH?160:300,im=new THREE.InstancedMesh(astGeo,toon(s.astCol||0x7a6f66),n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3(),R=mulberry(5+s.i);
    for(let i=0;i<n;i++){const a=R()*Math.PI*2,r=planet.r*(1.45+R()*0.35);q.setFromEuler(new THREE.Euler(R()*6,R()*6,R()*6));const z=1+R()*3.5;sc.set(z,z*0.8,z);m.compose(new V3(Math.cos(a)*r,(R()-0.5)*8,Math.sin(a)*r),q,sc);im.setMatrixAt(i,m);}
    const g=new THREE.Group();g.position.copy(planet.pos);g.rotation.set(0.35+s.i*0.07,0,0.2);g.add(im);world.add(g);PX.belt=g;}
  buildShuttles(s);buildComet(s);buildWreckField(s);
  const gd=new V3(Math.sin(s.i*2.1+1),0.25+0.2*Math.cos(s.i),Math.cos(s.i*2.1+1)).normalize().multiplyScalar(4200);galaxy.position.copy(gd);galaxy.material.color.setHex(s.col3).lerp(new THREE.Color(0xffffff),0.55);galaxy.material.rotation=s.i*0.7;
  DS&&DS.c.setHex(s.col3).lerp(new THREE.Color(0xffffff),0.55);}
/* ---------- vie des stations : navettes, feux, faisceau d'accostage ---------- */
let SHUT=[];
function shuttleModel(col){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.55,3.2,10),toon(0xd8dbe0));b.rotation.x=Math.PI/2;g.add(b);
  const w=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.2,1),toon(col));w.position.z=0.4;g.add(w);const e=new THREE.Mesh(new THREE.SphereGeometry(0.45,8,6),new THREE.MeshBasicMaterial({color:0xffc46b}));e.position.z=1.7;g.add(e);
  const c=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.3,0.6),new THREE.MeshBasicMaterial({color:0x9ff3ff}));c.position.set(0,0.45,-0.9);g.add(c);return g;}
function buildShuttles(s){SHUT=[];if(!GQ.shuttles)return;for(const x of stations){for(let i=0;i<GQ.shuttles+(x.st.main?1:0);i++){const m=shuttleModel(s.col);world.add(m);SHUT.push({m,x,a:rnd(0,6.28),sp:rnd(0.12,0.22)*(i%2?-1:1),R:(x.r||14)*rnd(1.5,2.3),h:rnd(-8,8),ph:rnd(0,6)});}}}
const _sh1=new V3(),_sh2=new V3();
function updShuttles(dt){for(const s of SHUT){s.a+=s.sp*dt;const c=s.x.st.pos,R=s.R*(1+0.25*Math.sin(s.a*2+s.ph));_sh1.set(c.x+Math.cos(s.a)*R,c.y+s.h+Math.sin(s.a*1.5+s.ph)*4,c.z+Math.sin(s.a)*R);
  _sh2.set(c.x+Math.cos(s.a+0.05*Math.sign(s.sp))*R,_sh1.y,c.z+Math.sin(s.a+0.05*Math.sign(s.sp))*R);s.m.position.copy(_sh1);s.m.lookAt(_sh2);s.m.rotateY(Math.PI);}}
const beamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:{value:0},c:{value:new THREE.Color(0x9ff3ff)},o:{value:0}},
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform float t,o;uniform vec3 c;varying vec2 vU;void main(){float s=step(0.6,fract(vU.y*10.0-t*2.5));float e=pow(1.0-abs(vU.x-0.5)*2.0,0.6);gl_FragColor=vec4(c*(0.25+0.75*s)*e*o,1.0);}'});
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1,3.2,1,24,1,true),beamM);beam.visible=false;scene.add(beam);
/* ---------- comètes et champs d'épaves ---------- */
let COMET=null;
function buildComet(s){COMET=null;const R=mulberry(310+s.i);if(R()<0.25)return;const g=new THREE.Group();const head=new THREE.Sprite(new THREE.SpriteMaterial({map:GT,color:0xdff6ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));head.scale.setScalar(40);g.add(head);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(5,0),toon(0x9aa3ae));g.add(core);
  const tail=new THREE.Mesh(new THREE.ConeGeometry(16,260,24,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(s.col3).lerp(new THREE.Color(0xffffff),0.5)}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 c;varying vec2 vU;void main(){float a=pow(vU.y,1.6)*(0.5+0.5*sin(vU.x*40.0));gl_FragColor=vec4(c*a*0.7,1.0);}'}));
  tail.position.y=-130;const tg=new THREE.Group();tg.add(tail);g.add(tg);world.add(g);
  const a=R()*6.28,b=a+1.2+R()*1.2,r=1500+R()*600;COMET={g,tg,from:new V3(Math.cos(a)*r,(R()-0.5)*500,Math.sin(a)*r),to:new V3(Math.cos(b)*r,(R()-0.5)*500,Math.sin(b)*r),t:R(),sd:new V3(...s.sunDir).normalize()};}
function updComet(dt){if(!COMET)return;COMET.t=(COMET.t+dt*0.004)%1;COMET.g.position.lerpVectors(COMET.from,COMET.to,COMET.t);COMET.tg.quaternion.setFromUnitVectors(new V3(0,-1,0),COMET.sd.clone().negate());}
function buildWreckField(s){for(const w of wrecks){const c=w.root.position,R=mulberry(Math.round(c.x*7+c.z));
  for(let k=0;k<3;k++){const box=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(3,2.2,5),toon(pick([0xd8a02a,0x3f6fb5,0xb53f4a])));box.add(m);for(const z of[-2,0,2]){const r=new THREE.Mesh(new THREE.BoxGeometry(3.15,2.35,0.25),toon(0x2a2d33));r.position.z=z;box.add(r);}
    const l=new THREE.Mesh(new THREE.SphereGeometry(0.35,8,6),new THREE.MeshBasicMaterial({color:0xff3b4a}));l.position.y=1.4;box.add(l);box.userData.blink=l;
    box.position.copy(c).add(new V3((R()-0.5)*40,(R()-0.5)*16,(R()-0.5)*40));box.rotation.set(R()*6,R()*6,R()*6);world.add(box);(w.boxes=w.boxes||[]).push(box);}
  const dm=toon(0x34373e);for(let k=0;k<18;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.4+R()*2.4,0.1+R()*0.4,0.4+R()*3),dm);b.position.copy(c).add(new V3((R()-0.5)*60,(R()-0.5)*20,(R()-0.5)*60));b.rotation.set(R()*6,R()*6,R()*6);world.add(b);}}}

/* ---------- loadSystem enrichi ---------- */
const _lsys=loadSystem;loadSystem=function(sid){_lsys(sid);fxSystem(S[sid]);};

/* ---------- boucle FX ---------- */
let boostWas=false,jumpBurst=false;
function fxTick(dt,run){fpsWatch(dt);updDustFx();updDnums(dt);
  if(!run)return;updSmoke(dt);
  for(const f of flashes)if(f.l>0){f.l-=dt;const k=Math.max(0,f.l/f.m);f.s.material.opacity=k;f.s.scale.setScalar(f.z*(1.25-0.25*k));if(f.l<=0)f.s.visible=false;}
  for(const r of rings3)if(r.l>0){r.l-=dt;const k=1-Math.max(0,r.l/r.mx);r.m.scale.setScalar(0.2+r.z*(1-Math.pow(1-k,3)));r.m.material.opacity=1-k;r.m.lookAt(camera.position);if(r.l<=0)r.m.visible=false;}
  for(const b of balls){if(b.wait>0){b.wait-=dt;if(b.wait<=0){b.wait=0;b.m.visible=true;}continue;}if(b.l<=0)continue;b.l-=dt;const k=1-Math.max(0,b.l/b.mx);b.m.scale.setScalar(b.z*(0.3+0.7*(1-Math.pow(1-k,2.5))));b.m.material.opacity=k<0.55?1:1-(k-0.55)/0.45;b.m.rotation.y+=dt;if(b.l<=0)b.m.visible=false;}
  for(const d of debris)if(d.l>0){d.l-=dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.s.x*dt;d.m.rotation.y+=d.s.y*dt;const k=Math.max(0,d.l/d.mx);d.m.scale.setScalar(d.z*Math.min(1,k*2.5));if(Math.random()<0.25)puff(d.m.position,new V3(),0.9,0.6,0.25);if(d.l<=0)d.m.visible=false;}
  // ennemis touchés : sursaut + rougeoiement
  for(const e of enemies){const bs=e.baseS||1;if(e.fxHitT>0){e.fxHitT-=dt;const k=Math.max(0,e.fxHitT/0.14);e.root.scale.setScalar(bs*(1+0.12*k));}else if(e.root.scale.x!==bs)e.root.scale.setScalar(bs);
    if(e.hpMax&&e.hp/e.hpMax<0.45&&Math.random()<0.3){const p=e.root.position;puff(p,new V3(rnd(-2,2),rnd(1,3),rnd(-2,2)),1.4,1,0.2);if(Math.random()<0.2)emit(p.x,p.y,p.z,rnd(-6,6),rnd(-6,6),rnd(-6,6),0xffa64d,0.5,0.3);}}
  // bouclier
  if(shieldT>0){shieldT-=dt;shieldS.visible=true;shieldS.position.copy(ship.position);shieldS.quaternion.copy(ship.quaternion);shieldM.opacity=Math.max(0,shieldT/0.5)*0.85;shieldM.map.offset.y+=dt*0.6;}else shieldS.visible=false;
  // fumée quand la coque est basse
  if((state==='fly'||state==='dockanim')&&P.hull<maxHull()*0.35){const k=1-P.hull/(maxHull()*0.35);if(Math.random()<0.35+k*0.5){_dv.set(rnd(-0.6,0.6),rnd(-0.3,0.5),0.5*(PS.body.userData.len||7)/2).applyQuaternion(ship.quaternion).add(ship.position);puff(_dv,new V3(rnd(-2,2),rnd(0,3),rnd(-2,2)).addScaledVector(vel,0.2),1.2+k,1.2,0.2);}
    if(Math.random()<0.06+k*0.1){const p=ship.position;for(let i=0;i<5;i++)emit(p.x+rnd(-1,1),p.y+rnd(-0.5,0.5),p.z+rnd(-1,1),rnd(-9,9),rnd(-4,9),rnd(-9,9),pick([0xffd08a,0xffffff]),0.35,0.3);}}
  // boost : à-coup de départ
  if(P.boosting&&!boostWas&&state==='fly'){shake=Math.max(shake,0.28);flashAt(ship.position.clone().add(_dv.set(0,0,(PS.body.userData.len||7)*0.6).applyQuaternion(ship.quaternion)),0x9ff3ff,10,0.25);}boostWas=!!P.boosting;
  // saut : anneaux et sortie colorée
  if(state==='jump'&&jump){if(jump.t>1.6&&!jumpBurst){jumpBurst=true;const c=S[jump.dest].col,p=ship.position;ringAt(p,c,60,0.8);ringAt(p,0xffffff,34,0.5);flashAt(p,c,60,0.4);for(let i=0;i<50;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(20,60));_dv.set(0,0,-1).applyQuaternion(ship.quaternion);emit(p.x+_dv.x*30,p.y+_dv.y*30,p.z+_dv.z*30,v.x,v.y,v.z,pick([c,0xffffff]),rnd(0.15,0.3),rnd(0.5,1));}}}else jumpBurst=false;
  // stations : feux clignotants
  for(const x of stations){const M=x.g.userData.mats;if(!M)continue;const on=Math.sin(T*3.2+x.st.pos.x)>0.2;M.r.color.setHex(on?0xff3b4a:0x3a0a0e);M.v.color.setHex(on?0x1a3a24:0x4dff9a);M.y.color.setHex(Math.sin(T*2+x.st.pos.z)>-0.2?0xffd08a:0x6a5630);}
  updShuttles(dt);updComet(dt);
  for(const w of wrecks)if(w.boxes)for(const b of w.boxes){b.rotation.y+=dt*0.1;b.userData.blink.visible=Math.sin(T*5+b.position.x)>0.4;}
  if(PX.clouds)PX.clouds.rotation.y+=dt*0.006;if(PX.belt)PX.belt.rotation.y+=dt*0.004;if(PX.surf)PX.surf.rotation.y+=dt*0.002;
  galaxy.material.opacity=0.55+0.1*Math.sin(T*0.3);
  // faisceau d'accostage
  if(state==='dockanim'&&dockAnim){const b=dockAnim.x.bayPos,s=ship.position,L=b.distanceTo(s);beam.visible=L>2;beam.position.lerpVectors(b,s,0.5);beam.scale.set(1,L,1);beam.quaternion.setFromUnitVectors(new V3(0,1,0),_dv.copy(s).sub(b).normalize());
    beamM.uniforms.t.value=T;beamM.uniforms.o.value=Math.min(1,dockAnim.t*4);beamM.uniforms.c.value.setHex(S[P.sys].col3);}else beam.visible=false;
}
/* ---------- caméras : arrivée en station et écran titre ---------- */
let titleA=0;const _cp=new V3(),_cl=new V3();
function fxCam(dt){
  if(state==='dockanim'&&dockAnim){const a=dockAnim,k=a.t<1?(1-Math.cos(Math.PI*Math.min(1,a.t*1.3)))/2:1,st=a.x.st,side=_cl.crossVectors(st.bay,UP).normalize();
    _cp.copy(a.x.bayPos).addScaledVector(side,(st.main?46:30)).addScaledVector(st.bay,st.main?34:22).add(_dv.set(0,st.main?14:9,0));camera.position.lerp(_cp,k);
    const m=new THREE.Matrix4().lookAt(camera.position,ship.position.clone().lerp(a.x.bayPos,0.45),UP);const q=new THREE.Quaternion().setFromRotationMatrix(m);camera.quaternion.slerp(q,k);camera.fov=70-8*k;camera.updateProjectionMatrix();}
  else if(state==='start'&&station){titleA+=dt;const st=stations.find(x=>x.st.main)||stations[0];if(!st)return;const c=st.st.pos,r=Math.max(16,st.r||18);
    const D=_cl.set(...S[P.sys].sunDir).setY(0).normalize().applyAxisAngle(UP,0.75+Math.sin(titleA*0.04)*0.15),L=new V3().crossVectors(D,UP).normalize();
    const f=(titleA/16)%1;ship.position.copy(c).addScaledVector(D,-r*3.2).addScaledVector(L,-170+340*f).add(_dv.set(0,r*0.7+Math.sin(titleA*0.5)*3,0));
    lookFrom(ship,ship.position,_cp.copy(ship.position).add(L));PS.body.rotation.z=-0.25;P.speed=maxSpd()*0.7;vel.copy(L).multiplyScalar(P.speed*3);
    camera.position.copy(c).addScaledVector(D,r*2.25).add(_dv.set(0,r*0.32,0));camera.lookAt(c.x,c.y+r*0.15,c.z);camera.rotateY(innerWidth>innerHeight?0.42:0.15);camera.rotateX(0.06);camera.fov=58;camera.updateProjectionMatrix();}
}
const _startG=startGame;startGame=function(c){PS.body.rotation.z=0;P.speed=0;vel.set(0,0,0);_startG(c);};
window.fxTick=fxTick;window.fxCam=fxCam;window.fxRender=fxRender;window.fxHit=fxHit;
applyGfx();fxSystem(S[P.sys]);
