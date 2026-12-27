/* ===== p53 · HANGAR DE LA FORGE ROUILLE (Ombra), d'après la planche de Damien =====
   __TRI__ triangles (uniquement ceux que la caméra de l'escale peut voir), fusionnés : parois, sol, feux, ciel, champ de force = 5 appels de dessin.
   La couleur finale (lumière blanche, métal en fusion, matières, rendu tonal) est précalculée dans une seule image : aucune lampe, aucune ombre en temps réel.
   Il remplace le décor « rust » à Ombra ; Cité d'Aval garde l'ancien. Même contrat que p51 : HG.s, HG.shipC, HG.ext, HG.hs, HG.hp, HG.hr servent aux robots (p49).
   Sources : src/hangars/forge/. Reflet du sol coupé en graphismes « Bas ». */
(function(){
const TETE=__TETE__;
let GEO='__GEO__',ATLAS='data:image/webp;base64,__ATLAS__',CIEL='data:image/webp;base64,__CIEL__',GRAIN='data:image/webp;base64,__GRAIN__';
const ENVERGURE=20;// place du vaisseau, en mètres du modèle (cercle de 32)
HGT.forge=HGT.rust;SYS_HGT.ombra='forge';
const bas=()=>typeof gfxLevel!=='undefined'&&gfxLevel==='low',FG={};window.__forge=FG;

/* ---------- textures ---------- */
const prete=t=>{t.needsUpdate=true;try{renderer.initTexture(t);}catch(_){}};
function image(src,f){const i=new Image();i.onload=()=>{try{f(i);}catch(e){console.warn('hangar de la Forge',e);}};i.src=src;}
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function textures(){const U=FG.U;
 // couleur cuite : 2048 px, ramenée à 1024 en graphismes « Bas »
 image(ATLAS,i=>{const t=new THREE.Texture(i);if(bas()){const c=toile(1024,1024);c.getContext('2d').drawImage(i,0,0,1024,1024);t.image=c;}t.flipY=false;t.format=THREE.RGBFormat;t.anisotropy=bas()?1:4;prete(t);U.tA.value=t;U.pret.value=1;FG.pret=true;});
 // grain : tôle, sol et métal en fusion, rangés dans les trois canaux d'une même texture répétée
 image(GRAIN,i=>{const n=i.height,c=toile(n*3,n),x=c.getContext('2d');x.drawImage(i,0,0);const s=x.getImageData(0,0,n*3,n).data,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let k=0;k<n;k++){const o=(y*n+k)*4,l=y*n*3*4;d[o]=s[l+k*4];d[o+1]=s[l+(k+n)*4];d[o+2]=s[l+(k+2*n)*4];d[o+3]=255;}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=bas()?1:4;prete(t);U.tG.value=t;});
 image(CIEL,i=>{const t=new THREE.Texture(i);t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;prete(t);FG.ciel.map=t;FG.ciel.color.set(0xffffff);FG.ciel.needsUpdate=true;});
 ATLAS=CIEL=GRAIN=null;}

/* ---------- matières ---------- */
function matieres(){const gris=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat);gris.needsUpdate=true;const brun=new THREE.DataTexture(new Uint8Array([58,44,36,255]),1,1,THREE.RGBAFormat);brun.needsUpdate=true;
 const U=FG.U={tA:{value:brun},tG:{value:gris},pret:{value:0},t:{value:0},env:{value:null},refl:{value:0},cam:{value:new V3()},om:{value:new THREE.Vector4(0,1,6,9)}};
 const E=(TETE.e).toFixed(4);
 // parois : une lecture de la couleur cuite, une lecture du grain projeté selon l'axe de la face
 const paroi=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 q;varying vec2 u;varying vec3 d;void main(){u=uv;vec3 p=q.xyz*${E};float a=floor(q.w*8.+.5);d=vec3((a<.5?p.zy:a<1.5?p.xz:p.xy)*.125,a<2.5?1.:0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:'uniform sampler2D tA,tG;varying vec2 u;varying vec3 d;void main(){vec3 c=texture2D(tA,u).rgb;gl_FragColor=vec4(c*mix(1.,texture2D(tG,d.xy).r*2.,d.z)*.94,1.);}'});
 // sol : couleur cuite, joints nets, ombre de contact du vaisseau, reflet du hangar
 const sol=new THREE.ShaderMaterial({uniforms:U,extensions:{derivatives:true},vertexShader:`attribute vec4 q;varying vec2 u;varying vec3 p;void main(){u=uv;p=q.xyz*${E};gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D tA,tG;uniform samplerCube env;uniform float refl;uniform vec3 cam;uniform vec4 om;varying vec2 u;varying vec3 p;
   float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
   void main(){vec2 k=p.xz/6.,f=abs(fract(k-.5)-.5)*6.,a=max(fwidth(k)*6.,vec2(1e-4)),l=(1.-smoothstep(vec2(.03),vec2(.03)+a*1.2,f))*min(vec2(1.),vec2(.09)/a);float j=1.-.58*max(l.x,l.y),n=h(floor(k)+7.);
    float g=texture2D(tG,(n>.5?p.xz:p.zx)/12.+n).g*2.;vec3 c=texture2D(tA,u).rgb*g*(.80+.14*n)*j;
    vec2 q=vec2(p.x*om.x+p.z*om.y,p.z*om.x-p.x*om.y)/om.zw;float o=1.-smoothstep(.2,1.15,length(q));c*=1.-.74*o;
    if(refl>0.){vec3 v=normalize(p-cam),r=vec3(v.x,-v.y,v.z),m=max((vec3(31.,23.6,47.4)-p)/r,(vec3(-31.,0.,-47.4)-p)/r),d=p+r*min(min(m.x,m.y),m.z)-vec3(0.,7.,0.);
     float w=.05+.62*pow(1.-clamp(-v.y,0.,1.),4.);c=mix(c,textureCube(env,d,2.2+g).rgb,w*refl*(1.35-.45*g)*(1.-.5*o)*j);}
    gl_FragColor=vec4(c,1.);}`});
 // feux : 0 canal, 1 foyer et coulée, 2 filet, 3 plafonnier, 4 paroi du foyer, 5 vitre du poste
 const VF=`attribute vec4 q;varying vec2 u;varying float k;uniform float t;void main(){vec3 p=q.xyz*${E};k=floor(q.w*8.+.5);if(k<.5)u=p.xz/6.+vec2(sin(t*.11)*.03,t*.006);else if(k<1.5){vec2 c=vec2(p.z-sign(p.z)*42.45,p.y-4.95)/7.;if(p.y<2.4&&abs(p.x)<30.5)c.y=c.y*.5+t*.012;u=c;}else u=p.zy/6.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  FF=`uniform sampler2D tG;uniform float t;varying vec2 u;varying float k;vec3 r(float v){return v<.5?mix(vec3(.52,.10,.01),vec3(1.,.50,.12),v*2.):mix(vec3(1.,.50,.12),vec3(1.,.93,.66),v*2.-1.);}
   vec3 feu(){if(k>4.5)return vec3(.03,.06,.09);if(k>3.5)return r(texture2D(tG,u).b*.62);if(k>2.5)return vec3(.95,.98,1.);if(k>1.5)return vec3(1.,.84,.56);
    if(k>.5){float d=length(u),a=1.6*exp(-d*3.)-t*.05,s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*u;return r(clamp(texture2D(tG,q*.9+.5).b*.75+.42-d*.55,0.,1.));}
    return r(texture2D(tG,u).b);}`;
 const feux=new THREE.ShaderMaterial({uniforms:U,vertexShader:VF,fragmentShader:FF+'void main(){gl_FragColor=vec4(feu(),1.);}'});
 feux.userData.fxg=new THREE.ShaderMaterial({uniforms:U,vertexShader:VF,fragmentShader:FF+'void main(){vec3 c=feu();gl_FragColor=vec4(k>4.5?vec3(0.):k>2.5&&k<3.5?c*.34:k>1.5&&k<2.5?vec3(.80,.36,.08):c*c*.62,1.);}'});
 // champ de force : voile orangé qui se densifie vers le cadre
 const champ=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 p;void main(){p=position.xy+vec2(0.,8.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t;varying vec2 p;void main(){float x=abs(p.x),d=min(min(20.-x,16.-p.y),min((33.-x-p.y)*.7071,(p.y+17.-x)*.7071));if(d<0.)discard;d=min(d,p.y+.6);gl_FragColor=vec4(vec3(1.,.36,.09)*(exp(-d*1.3)*.42+exp(-d*.4)*.09+.012+.010*sin(p.y*7.-t*1.1)),1.);}'});
 champ.userData.fxg=null;paroi.userData.fxg=sol.userData.fxg=BLACK;
 const ciel=FG.ciel=new THREE.MeshBasicMaterial({color:0x05070c,side:THREE.DoubleSide,toneMapped:false,depthWrite:false,fog:false});ciel.userData.fxg=null;
 return{paroi,sol,feux,champ,ciel};}

/* ---------- géométrie : sommets de 12 octets (position et genre sur 16 bits, atlas sur 16 bits) ---------- */
function maillages(){const b=Uint8Array.from(atob(GEO),c=>c.charCodeAt(0)).buffer;GEO=null;let o=0;const lit=(T,n)=>{const a=new T(b,o,n);o+=n*T.BYTES_PER_ELEMENT;return a;};
 const R=TETE.n.map(n=>({q:new THREE.BufferAttribute(lit(Int16Array,n[0]*4),4,true),n})).map(g=>(g.u=g.n[2]?new THREE.BufferAttribute(lit(Uint16Array,g.n[0]*2),2,true):null,g)).map(g=>(g.i=new THREE.BufferAttribute(lit(Uint16Array,g.n[1]),1),g));
 return R.map(({q,u,i})=>{const g=new THREE.BufferGeometry();g.setAttribute('position',q);g.setAttribute('q',q);if(u)g.setAttribute('uv',u);g.setIndex(i);g.boundingSphere=new THREE.Sphere(new V3(),2);return g;});}
// panorama : portion de sphère, de -115 à 45 degrés d'azimut et de -30 à 30 degrés de hauteur
function panorama(m){const A=28,B=8,p=[],u=[],x=[],K=Math.PI/180,r=460;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=(-115+160*i/A)*K,e=(-30+60*j/B)*K;p.push(Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r,-Math.cos(a)*Math.cos(e)*r);u.push(i/A,j/B);if(i<A&&j<B){const k=j*(A+1)+i;x.push(k,k+1,k+A+2,k,k+A+2,k+A+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(x);const o=new THREE.Mesh(g,m);o.position.y=8;o.renderOrder=2;return o;}// le ciel passe en dernier : seuls les pixels vus par les baies sont calculés

function construire(){const M=matieres(),[gp,gs,gf]=maillages(),g=new THREE.Group(),parois=new THREE.Mesh(gp,M.paroi),sol=new THREE.Mesh(gs,M.sol),feux=new THREE.Mesh(gf,M.feux),champ=new THREE.Mesh(new THREE.PlaneGeometry(40,16),M.champ);
 champ.position.set(0,8,-48.3);champ.renderOrder=3;sol.renderOrder=1;for(const o of[parois,sol,feux,champ])o.frustumCulled=false;g.add(panorama(M.ciel),parois,feux,sol,champ);
 g.userData.field=champ;g.position.copy(HG.pos);g.visible=false;scene.add(g);HG.byT.forge=g;Object.assign(FG,{g,sol});textures();return g;}
// hangar sur mesure : le grand hangar (p47b) lui laisse Ombra ; en cas d'échec, il reprend la place
HG.surMesure=Object.assign(Object.create(HG.surMesure||null),{forge:1});
const pret=()=>{if(SYS_HGT.ombra==='forge'&&!HG.byT.forge)try{construire();}catch(e){console.warn('hangar de la Forge indisponible',e);SYS_HGT.ombra='rust';}};
const _bh=buildHangar;buildHangar=function(thm){if(thm==='forge'){HG.g=HG.byT.forge;HG.thm='forge';HG.field=HG.g.userData.field;return;}_bh(thm);};
// préparation pendant le vol, pour ne pas figer l'image à l'accostage
const _ls=loadSystem;loadSystem=function(){const r=_ls.apply(this,arguments);if(P.sys==='ombra'&&!HG.byT.forge)setTimeout(()=>{if(P.sys==='ombra')pret();},1200);return r;};

/* ---------- mise en place à l'accostage : vaisseau posé au centre du cercle ---------- */
const _hp=hangarPlace;window.hangarPlace=hangarPlace=function(){if(P.sys==='ombra')pret();_hp();if(HG.thm!=='forge'||!HG.g||!PS.body)return;
 PS.body.rotation.z=0;ship.position.set(0,0,0);ship.quaternion.identity();ship.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(PS.body),z=b.getSize(new V3()),e=Math.max(z.x,z.z,6),s=HG.s=Math.max(.45,e/ENVERGURE);
 HG.g.scale.setScalar(s);const c=HG.pos.clone().add(new V3(0,.05*s-b.min.y,0));ship.position.copy(c);lookFrom(ship,c,c.clone().add(new V3(-.62,0,.78)));vel.set(0,0,0);P.speed=0;
 HG.hs=.05;HG.hp=15.5;HG.hr=26;HG.ext=e;HG.haut=z.y;HG.shipC=c.clone().add(new V3(0,(b.min.y+b.max.y)/2,0));HG.g.visible=state==='docked';
 const d=new V3(0,0,-1).applyQuaternion(ship.quaternion),l=Math.hypot(d.x,d.z)||1;FG.U.om.value.set(-d.z/l,d.x/l,Math.max(2,z.x*.5/s),Math.max(2,z.z*.55/s));
 // siège de la compagnie : enseigne sur le caisson du portail, flotte garée le long des murs
 if(HG.co&&!HG.co.userData.cale){HG.co.userData.cale=true;HG.co.children.forEach((o,i)=>{if(!i){o.position.set(0,20.9,-46.1);o.scale.setScalar(.56);}else{const q=[[-13,-33],[13,-33],[-13,30]][i-1]||[13,30];o.scale.multiplyScalar(1.5);o.position.set(q[0],3,q[1]);}});}};

/* ---------- caméra : même cadrage que le grand hangar ---------- */
// décor lumineux : panneaux de l'escale un peu plus denses, pour garder les textes lisibles
{const c=document.createElement('style');c.textContent='.hgforge #dock.hub .hubL{background:linear-gradient(90deg,rgba(9,6,4,.82),rgba(9,6,4,.60))}.hgforge #dock.hub .hubR{background:linear-gradient(270deg,rgba(9,6,4,.84),rgba(9,6,4,.66))}';document.head.append(c);}
const AMB=amb.intensity;let ambO=null,ici=false;const _c=new V3();
// lumière d'ambiance rendue avant que les autres hangars ne lisent la leur : aucun réglage ne traîne d'une escale à l'autre
const estIci=()=>HG.thm==='forge'&&state==='docked'&&!!HG.g,eteint=()=>{if(!ambO)return;amb.intensity=AMB;if(ambO[1]===P.sys)amb.color.copy(ambO[0]);ambO=null;};
const _fc=fxCam;window.fxCam=fxCam=function(dt){if(!estIci())eteint();_fc(dt);const on=estIci();if(on!==ici){ici=on;document.body.classList.toggle('hgforge',on);}if(FG.g&&!on)FG.g.visible=false;
 if(on&&!ambO){ambO=[amb.color.clone(),P.sys];amb.intensity=AMB*1.55;amb.color.lerp(new THREE.Color(1,.80,.62),.35);}
 if(!on||window.SCN_ON||!HG.shipC)return;const e=HG.ext,s=HG.s,large=innerWidth/Math.max(1,innerHeight)>=1.2,ang=.5+Math.sin(HG.a*.12)*.08,d=Math.min(e*(large?1.62:2.35)*(dockTab==='escale'?1:1.08),43*s),h=HG.shipC.y-HG.pos.y;
 _c.set(Math.min(27*s,Math.sin(ang)*d),Math.min(18*s,h+e*(large?.3:.42)),Math.cos(ang)*d);camera.position.copy(HG.pos).add(_c);camera.lookAt(HG.shipC.x,HG.shipC.y+e*(large?.07:.04),HG.shipC.z-e*.1);camera.fov=large?50:54;camera.updateProjectionMatrix();
 const U=FG.U;U.t.value=HG.a%3600;U.cam.value.copy(_c).multiplyScalar(1/s);if(FG.pret&&!FG.env&&!bas())reflets();U.refl.value=FG.env&&!bas()?1:0;};
// reflets du sol : le hangar se photographie une seule fois, sans le vaisseau
function reflets(){const g=FG.g,rt=FG.env=new THREE.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),k=new THREE.CubeCamera(.05,4000,rt);k.position.copy(g.position).add(new V3(0,7,0).multiplyScalar(g.scale.x));
 const v=[],m=scene.background;for(const o of scene.children)if(o!==g&&o.visible){v.push(o);o.visible=false;}scene.background=null;FG.sol.visible=true;FG.U.refl.value=0;k.update(renderer,scene);for(const o of v)o.visible=true;scene.background=m;FG.U.env.value=rt.texture;}
// partie ouverte directement à quai à Ombra
if(state==='docked'&&P.sys==='ombra')try{hangarPlace();}catch(e){console.warn(e);}
})();
