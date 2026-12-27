/* ===== p51 · HANGAR DE LA STATION HALO (Néon Prime), d'après la planche de Damien =====
   __TRI__ triangles fusionnés en 3 maillages, lumière des néons précalculée dans une seule texture : aucune lampe ajoutée.
   Il remplace le décor « neon » à Néon Prime ; Lumen garde l'ancien. Le vaisseau, les drones et la caméra de l'escale ne changent pas de logique.
   Chargé avant les drones (p48) et les robots (p49), comme les hangars de p50.
   Reflet du sol : rendu miroir en graphismes « Haut », simple reflet des néons en « Moyen » et « Bas ». */
(function(){
const TETE=__TETE__;
const GEO='__GEO__',LUM='data:image/webp;base64,__LUM__',CIEL='data:image/webp;base64,__CIEL__';
const K=.8,SOL=.72;                        // taille du modèle dans le repère du hangar, hauteur du sol (= dessus de l'ancien pont)
HGT.halo=HGT.neon;SYS_HGT.prime='halo';

/* ---------- textures ---------- */
const image=(src,o)=>{const t=new THREE.Texture(),i=new Image();t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;Object.assign(t,o||{});i.onload=()=>{t.image=i;t.needsUpdate=true;};i.src=src;return t;};
const degrade=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.data.set(f((i+.5)/w*2-1,(j+.5)/h*2-1),(j*w+i)*4);x.putImageData(d,0,0);return new THREE.CanvasTexture(c);};

/* ---------- matières : la lumière cuite donne la couleur finale, sans passer par l'éclairage du jeu ---------- */
const TON=`vec3 rendu(vec3 c){c*=1.45;c=c*c/(c+.011);float p=max(c.r,max(c.g,c.b));c*=mix(vec3(.90,1.03,1.05),vec3(1.),smoothstep(0.,.30,p));if(p>.7){float n=1.-.09/(p-.4);c*=n/p;c=mix(c,vec3(n),1.-1./(.16*(p-n)+1.));}
 return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}`;
const uL={value:null},uT={value:0},uN={value:0},uR={value:null},uRM={value:new THREE.Matrix4()},uV={value:0};
const NOIR=new THREE.MeshBasicMaterial({color:0});
function matieres(){uL.value=image(LUM);
 const paroi=new THREE.ShaderMaterial({uniforms:{tL:uL,uE:{value:new V3(...TETE.max)},uA:{value:TETE.alb}},vertexShader:'attribute vec3 teinte;varying vec2 u;varying vec3 c;void main(){u=uv;c=teinte;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tL;uniform vec3 uE;uniform float uA;varying vec2 u;varying vec3 c;'+TON+'void main(){vec3 e=texture2D(tL,u).rgb;gl_FragColor=vec4(rendu(c*c*uA*e*e*uE),1.);}'});
 const sol=new THREE.ShaderMaterial({extensions:{derivatives:true},uniforms:{tL:uL,uE:{value:new V3(...TETE.max)},uB:{value:new V3(...TETE.sol)},tR:uR,uRM,uV},
  vertexShader:'uniform mat4 uRM;varying vec2 u;varying vec3 p,w;varying vec4 r;void main(){u=uv;p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;r=uRM*q;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:'uniform sampler2D tL,tR;uniform vec3 uE,uB;uniform float uV;varying vec2 u;varying vec3 p,w;varying vec4 r;'+TON+`
   float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
   float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec3 e=texture2D(tL,u).rgb;vec2 q=p.xz/6.,f=abs(fract(q-.5)-.5)*6.,a=max(fwidth(q)*6.,vec2(1e-4));vec2 l=(1.-smoothstep(vec2(.03),vec2(.03)+a*1.3,f))*min(vec2(1.),vec2(.09)/a);float j=1.-.85*max(l.x,l.y);
    float g=smoothstep(.2,.8,vn(p.xz*.19)*.65+vn(p.zx*vec2(.9,.33)+4.)*.35);g*=.86+.28*h(floor(q)+3.);vec3 c=rendu(uB*e*e*uE)*j;
    if(uV>.5){vec3 V=normalize(cameraPosition-w);vec2 t=r.xy/r.w;float b=mix(3.2,1.8,g),s=mix(.020,.009,g),k=0.;vec3 m=vec3(0.);for(int i=-3;i<=3;i++){float z=float(i),n=exp(-z*z*.16);m+=texture2D(tR,t+vec2(z*.0012,z*s*.5),b).rgb*n;k+=n;}m/=k;
     float F=.11+.89*pow(1.-clamp(V.y,0.,1.),3.4);c+=m*F*mix(.55,1.1,g)*.95*j;}
    gl_FragColor=vec4(c,1.);}`});
 // la dalle marque le tampon stencil : le reflet simple ne se dessine que là où le sol est vraiment visible
 sol.stencilWrite=true;sol.stencilRef=7;sol.stencilZPass=THREE.ReplaceStencilOp;
 const VN='attribute vec4 lueur;varying vec4 c;varying vec3 w;void main(){c=lueur;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';
 const neon=new THREE.ShaderMaterial({uniforms:{},vertexShader:VN,fragmentShader:'varying vec4 c;void main(){gl_FragColor=vec4(mix(c.rgb,vec3(1.),.40*c.a),1.);}'});
 neon.userData.fxg=new THREE.ShaderMaterial({vertexShader:VN,fragmentShader:'varying vec4 c;void main(){gl_FragColor=vec4(c.rgb*c.a*.62,1.);}'});
 const miroir=new THREE.ShaderMaterial({uniforms:{uS:{value:0}},vertexShader:VN,fragmentShader:'uniform float uS;varying vec4 c;varying vec3 w;void main(){vec3 V=normalize(cameraPosition-w);float F=.06+.94*pow(1.-clamp(abs(V.y),0.,1.),3.2);gl_FragColor=vec4(c.rgb*(.35+.65*c.a)*F*.95*exp((w.y-uS)*.13),1.);}',transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending});
 miroir.stencilWrite=true;miroir.stencilRef=7;miroir.stencilFunc=THREE.EqualStencilFunc;miroir.userData.fxg=null;
 paroi.userData.fxg=NOIR;sol.userData.fxg=NOIR;return{paroi,sol,neon,miroir};}

/* ---------- géométrie ---------- */
function maillages(){const b=Uint8Array.from(atob(GEO),c=>c.charCodeAt(0)).buffer;let o=0;const lit=(T,n)=>{const a=new T(b,o,n);o+=n*T.BYTES_PER_ELEMENT;return a;};
 const [np,ip,nn,ins]=TETE.n,E=TETE.e/32767,F=a=>Float32Array.from(a,v=>v*E);
 const P=lit(Int16Array,np*3),UP_=lit(Uint16Array,np*2),IP=lit(Uint16Array,ip),PN=lit(Int16Array,nn*3),IN=lit(Uint16Array,ins),CP=lit(Uint8Array,np),CN=lit(Uint8Array,nn);
 const pal=(C,n,k,L)=>{const r=new Uint8Array(n*k);for(let i=0;i<n;i++)r.set(L[C[i]],i*k);return r;};
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(F(P),3));g.setAttribute('uv',new THREE.BufferAttribute(UP_.slice(),2,true));g.setAttribute('teinte',new THREE.BufferAttribute(pal(CP,np,3,TETE.pal),3,true));g.setIndex(new THREE.BufferAttribute(IP.slice(),1));
 const l=new THREE.BufferGeometry();l.setAttribute('position',new THREE.BufferAttribute(F(PN),3));l.setAttribute('lueur',new THREE.BufferAttribute(pal(CN,nn,4,TETE.neons),4,true));l.setIndex(new THREE.BufferAttribute(IN.slice(),1));
 const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(TETE.dalle.p),3));s.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(TETE.dalle.u),2));s.setIndex(TETE.dalle.i);
 return{g,l,s};}
// panorama : portion de sphère, de -112 à 38 degrés d'azimut et de -32 à 28 degrés de hauteur
function panorama(){const A=30,B=12,p=[],u=[],ix=[],R=Math.PI/180,r=460;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=(-112+150*i/A)*R,e=(-32+60*j/B)*R;p.push(Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r,-Math.cos(a)*Math.cos(e)*r);u.push(i/A,1-j/B);if(i<A&&j<B){const k=j*(A+1)+i;ix.push(k,k+1,k+A+2,k,k+A+2,k+A+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
 const m=new THREE.MeshBasicMaterial({map:image(CIEL),side:THREE.DoubleSide,toneMapped:false,depthWrite:false});m.userData.fxg=null;const o=new THREE.Mesh(g,m);o.position.y=8;o.renderOrder=-5;return o;}

const HALO={};
function construire(){const M=matieres(),G=maillages(),g=new THREE.Group(),c=new THREE.Group();c.scale.setScalar(K);c.position.y=SOL;g.add(c);
 const murs=new THREE.Mesh(G.g,M.paroi),sol=new THREE.Mesh(G.s,M.sol),neon=new THREE.Mesh(G.l,M.neon),mir=new THREE.Mesh(G.l,M.miroir);sol.renderOrder=5;mir.scale.y=-1;mir.renderOrder=-1;c.add(murs,sol,neon,mir,panorama());
 // champ de force : lueur sur les bords, presque rien au centre (l'escale fait respirer son opacité)
 const fm=new THREE.MeshBasicMaterial({map:degrade(128,64,(x,y)=>{const X=Math.abs(x)*20,Y=Math.abs(y)*8.75,d=Math.max(X-20,Y-8.75,(X+Y-26.4)*.707);if(d>.05)return[0,0,0,255];const v=Math.exp(d*.75)*.30+Math.exp(d*3)*.55+.035;return[70*v,205*v,255*v,255];}),color:new THREE.Color(13,13,13),transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});fm.userData.fxg=null;
 const field=new THREE.Mesh(new THREE.PlaneGeometry(40,17.5),fm);field.position.set(0,8.75,-47.4);c.add(field);
 // ombre de contact sous le vaisseau
 const om=new THREE.MeshBasicMaterial({map:degrade(64,64,(x,y)=>{const a=Math.min(1,Math.max(0,(1-Math.hypot(x,y))/.72));return[0,0,0,255*a*a*(3-2*a)];}),transparent:true,opacity:.82,depthWrite:false,toneMapped:false});om.userData.fxg=null;
 const ombre=new THREE.Mesh(new THREE.PlaneGeometry(2,2),om);ombre.rotation.order='YXZ';ombre.rotation.x=-Math.PI/2;ombre.position.y=SOL+.03;ombre.renderOrder=-2;g.add(ombre);
 g.userData.field=field;g.position.copy(HG.pos);g.visible=false;scene.add(g);HG.byT.halo=g;Object.assign(HALO,{g,sol,mir,field,ombre,M});return g;}
// hangar sur mesure : le grand hangar (p47b) lui laisse Néon Prime ; en cas d'échec, il reprend la place
HG.surMesure=Object.assign(Object.create(HG.surMesure||null),{halo:1});
const pret=()=>{if(SYS_HGT.prime==='halo'&&!HG.byT.halo)try{construire();}catch(e){console.warn('hangar Halo indisponible',e);SYS_HGT.prime='neon';}};
const _bh=buildHangar;buildHangar=function(thm){if(thm==='halo'){HG.g=HG.byT.halo;HG.thm='halo';HG.field=HG.g.userData.field;return;}_bh(thm);};
// préparation pendant le vol, pour ne pas figer l'image à l'accostage
const _ls=loadSystem;loadSystem=function(){const r=_ls.apply(this,arguments);if(P.sys==='prime'&&!HG.byT.halo)setTimeout(()=>{if(P.sys==='prime')pret();},1200);return r;};

/* ---------- mise en place à l'accostage ---------- */
const _hp=hangarPlace;hangarPlace=function(){if((P.sys||'prime')==='prime')pret();_hp();if(HG.thm!=='halo'||!HG.shipC||!PS.body)return;const s=HG.s;
 // plus de pont surélevé : le vaisseau repose sur la dalle, au centre du cercle
 ship.position.y-=.88*s;HG.shipC.y-=.88*s;
 const q=ship.quaternion.clone();ship.quaternion.identity();ship.updateMatrixWorld(true);const t=new THREE.Box3().setFromObject(PS.body).getSize(new V3());ship.quaternion.copy(q);ship.updateMatrixWorld(true);
 HALO.ombre.scale.set(Math.max(1.5,t.x*.62)/s,Math.max(1.5,t.z*.60)/s,1);HALO.ombre.rotation.y=Math.atan2(-.62,.78);HALO.M.miroir.uniforms.uS.value=HG.pos.y+SOL*s;
 // siège de la compagnie : enseigne suspendue sous le plafond et flotte rangée entre les arceaux
 if(HG.co){const [e,...f]=HG.co.children;e.scale.setScalar(.42);e.position.set(0,13.6,-21);f.forEach((m,i)=>m.position.set([-15.5,15.5,-16][i],SOL+1.7,[-17,-17,4][i]));}};

/* ---------- caméra : un peu plus basse et plus large, pour voir les arceaux et l'ouverture ---------- */
let ambO=null;
const _fc=fxCam;window.fxCam=fxCam=function(dt){_fc(dt);const on=HG.thm==='halo'&&state==='docked';
 // un peu plus d'ambiance sur le vaisseau, éclairé par les néons
 if(on&&ambO===null){ambO=amb.intensity;amb.intensity=ambO*1.6;}else if(!on&&ambO!==null){amb.intensity=ambO;ambO=null;}
 if(!on||window.SCN_ON||!HG.shipC||!HG.g||!HG.g.visible)return;
 const e=HG.ext,c=HG.shipC;camera.position.set(c.x+(camera.position.x-c.x)*.92,c.y+e*.39,c.z+(camera.position.z-c.z)*.92);camera.lookAt(c.x,c.y+e*.06,c.z-e*.1);camera.fov=50;camera.updateProjectionMatrix();};

/* ---------- reflet du sol en graphismes « Haut » ---------- */
let RT=null;const mc=new THREE.PerspectiveCamera(),mp=new V3(),mt=new V3(),mu=new V3();
function reflet(){const vrai=gfxLevel==='high'&&renderer.capabilities.isWebGL2;uV.value=vrai?1:0;HALO.mir.visible=!vrai;if(!vrai){if(RT){RT.dispose();RT=null;uR.value=null;}return;}
 const w=Math.max(256,Math.min(1152,Math.round(512*camera.aspect)));if(!RT||RT.width!==w){if(RT)RT.dispose();RT=new THREE.WebGLRenderTarget(w,512,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});uR.value=RT.texture;}
 const y=HG.pos.y+SOL*HG.s;camera.updateMatrixWorld();mp.setFromMatrixPosition(camera.matrixWorld);camera.getWorldDirection(mt).add(mp);mu.set(0,1,0).transformDirection(camera.matrixWorld);mp.y=2*y-mp.y;mt.y=2*y-mt.y;mu.y*=-1;
 mc.up.copy(mu);mc.position.copy(mp);mc.lookAt(mt);mc.updateMatrixWorld();mc.projectionMatrix.copy(camera.projectionMatrix);mc.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
 uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
 const L=[HALO.sol,HALO.ombre,HALO.field];L.forEach(o=>o.visible=false);const bg=scene.background,cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();scene.background=null;renderer.setClearColor(0,1);
 renderer.setRenderTarget(RT);renderer.clear();renderer.render(scene,mc);renderer.setRenderTarget(null);scene.background=bg;renderer.setClearColor(cc,ca);L.forEach(o=>o.visible=true);}
const _fr=fxRender;window.fxRender=fxRender=function(){if(HALO.g&&HALO.g.visible)try{reflet();}catch(e){uV.value=0;HALO.mir.visible=true;if(!HALO.err){HALO.err=1;console.warn('hangar Halo',e);}}_fr();};
window.__halo=HALO;
// partie ouverte directement à quai à Néon Prime
if(state==='docked'&&P.sys==='prime')try{hangarPlace();}catch(e){console.warn(e);}
})();
