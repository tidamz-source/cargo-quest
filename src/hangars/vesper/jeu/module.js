/* ===== p52 · HANGAR DE JARDIN VESPER, d'après la planche de Damien =====
   Hangar-serre sur mesure pour Jardin Vesper et la Serre Orbitale ; le grand hangar (p47b) lui laisse la place, comme à Port Givre (p50) et à la Station Halo (p51).
   Chargé avant les drones (p48) et les robots (p49).
   Version légère : __TRIS__ triangles et 8 appels de dessin. La lumière (soleil, ciel, néons, rebonds) et les détails des
   panneaux sont calculés hors du jeu sur le modèle complet, puis rangés dans deux images : aucun éclairage à calculer ici.
   Le sol est à la hauteur de l'ancien pont (0,72 × l'échelle), repère par défaut des drones. */
(function(){
const D=__DATA__;
const ECH=11/16;                     // le vaisseau occupe le cercle de 32 : 16 unités du hangar pour sa plus grande dimension
HGT.serre=HGT.green;SYS_HGT.vesper='serre';              // pour le mettre ailleurs : SYS_HGT.<système>='serre'
const oct=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const attr=(a,n,norm)=>new THREE.BufferAttribute(a,n,!!norm);
let avant=null,G=null,sol=null,champ=null,cube=null,US=null,pret=0,photo=false;
const fxg=(m,g)=>{m.userData.fxg=g;return m;};
function image(d,mip){const t=new THREE.TextureLoader().load('data:image/webp;base64,'+d,()=>{pret++;});t.flipY=false;t.anisotropy=mip?4:1;if(!mip){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;}return t;}
const pos=(s,k)=>{const a=oct(s,Int16Array),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/k;return f;};
function geo(o){const g=new THREE.BufferGeometry();for(const k in o)if(k!=='i')g.setAttribute(k,o[k]);if(o.i)g.setIndex(attr(o.i,1));g.computeBoundingSphere();return g;}

function construis(){const g=new THREE.Group(),met=(ge,m,o)=>{const x=new THREE.Mesh(ge,m);if(o)x.renderOrder=o;g.add(x);return x;};
  // structure : une seule pièce, une seule image
  const A=image(D.planche,true);met(geo({position:attr(pos(D.sp,500),3),uv:attr(oct(D.su,Uint16Array),2,true),color:attr(oct(D.sc,Uint8Array),3,true),i:oct(D.si,Uint16Array)}),fxg(new THREE.MeshBasicMaterial({map:A,vertexColors:true,toneMapped:false}),BLACK));
  // végétation : 3 bacs modèles posés 12 fois, avec la lumière propre à chaque place
  {const P=[],U=[],C=[],I=[];for(const p of D.pl){const v=pos(p.p,2000),u=oct(p.u,Uint16Array),ix=oct(p.i,Uint16Array),n=v.length/3;p.at.forEach(([x,z,s],k)=>{const o=P.length/3,c=oct(p.c[k],Uint8Array);
     for(let i=0;i<n;i++){P.push(v[i*3]*s+x,v[i*3+1],v[i*3+2]*s+z);U.push(u[i*2]/65535,u[i*2+1]/65535);C.push(c[i*3]/127.5,c[i*3+1]/127.5,c[i*3+2]/127.5);}for(const i of ix)I.push(i+o);});}
   met(geo({position:attr(new Float32Array(P),3),uv:attr(new Float32Array(U),2),color:attr(new Float32Array(C),3),i:new Uint16Array(I)}),fxg(new THREE.MeshBasicMaterial({map:image(D.feuilles,true),vertexColors:true,side:THREE.DoubleSide,toneMapped:false}),BLACK));}
  // bandeaux et néons
  for(const [k,c] of[['led',0xffefcf],['rose',0xffa6da]])met(geo({position:attr(pos(D[k],500),3)}),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));
  // sol : image + reflets de la salle + ombre du vaisseau
  sol=met(geo({position:attr(new Float32Array([-31.4,0,-48.6,-31.4,0,47.2,31.4,0,47.2,31.4,0,-48.6]),3),uv:attr(new Float32Array([0,0,1,0,1,1,0,1]),2),i:new Uint16Array([0,1,2,0,2,3])}),
   fxg(new THREE.ShaderMaterial({uniforms:{map:{value:image(D.sol,true)},cube:{value:null},kR:{value:0},oeil:{value:new V3()},nav:{value:new THREE.Vector4(0,0,1,0)},dim:{value:new THREE.Vector2(4,8)}},
    vertexShader:'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D map;uniform samplerCube cube;uniform float kR;uniform vec3 oeil;uniform vec4 nav;uniform vec2 dim;varying vec2 u;varying vec3 p;
void main(){vec3 c=texture2D(map,u).rgb;vec2 q=p.xz-nav.xy;q=vec2(q.x*nav.z-q.y*nav.w,q.x*nav.w+q.y*nav.z)/dim;float om=exp(-dot(q,q)*1.7);c*=1.-.62*om;
 if(kR>0.){vec3 v=normalize(p-oeil),r=vec3(v.x,-v.y,v.z);vec3 b=(mix(vec3(-31.,0.,-47.4),vec3(31.,23.,47.2),step(vec3(0.),r))-p)/r;vec3 d=p+r*min(min(b.x,b.y),b.z)-vec3(0.,8.,0.);
  float f=kR*(.05+.62*pow(1.-clamp(r.y,0.,1.),3.2))*(abs(p.x)<20.?1.:.45)*(1.-.75*om);vec3 e=textureCube(cube,d,1.6).rgb*.6+textureCube(cube,d,3.2).rgb*.4;c=c*(1.-f*.55)+e*f;}
 gl_FragColor=vec4(c,1.);}`}),null));   // absent de la passe de halo : rien de lumineux n'est dessous
  const o=(US=sol.material.uniforms).oeil.value;sol.onBeforeRender=(r,s,cam)=>{o.setFromMatrixPosition(cam.matrixWorld);sol.worldToLocal(o);};
  // champ de force de la porte : rose au bord, clair au centre
  champ=met(geo({position:attr(pos(D.chp,500),3),k:attr(oct(D.chk,Uint8Array),1,true)}),new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'attribute float k;varying float a;varying vec3 p;void main(){a=k;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;varying float a;varying vec3 p;void main(){float e=(exp(-a*4.6)-.01)*.9,o=.5+.5*sin(p.y*1.3-t*1.6+sin(p.x*.25+t*.5)*1.4);gl_FragColor=vec4(1.,.47,.77,clamp(e*(.94+.06*sin(t*1.7))+.028+.03*o*(1.-a),0.,1.));}'}),3);
  // dehors : ciel de Vesper vu par la porte et les verrières (une boîte, direction calculée au pixel)
  const S=image(D.ciel,false);S.wrapS=THREE.RepeatWrapping;const dome=met(new THREE.BoxGeometry(700,700,700),fxg(new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{c1:{value:0},map:{value:S}},
    vertexShader:'varying vec3 d;void main(){vec4 w=modelMatrix*vec4(position,1.);d=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D map;varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=vec4(texture2D(map,vec2(atan(n.x,-n.z)*.1591549+.5,(.5-asin(clamp(n.y,-1.,1.))*.3183099)*1.5)).rgb,1.);}'}),null),-5);dome.frustumCulled=false;
  g.userData.field=null;return g;}

/* le hangar est photographié une fois depuis son centre : c'est ce que reflète la piste */
function photographie(){photo=true;const bas=gfxLevel==='low';if(bas)return;const rt=cube=new THREE.WebGLCubeRenderTarget(gfxLevel==='high'?256:128,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),cc=new THREE.CubeCamera(.1,3000,rt),sc=new THREE.Scene(),pa=G.parent,vis=G.visible;
  G.visible=true;sc.add(G);G.updateMatrixWorld(true);cc.position.set(0,8,0).applyMatrix4(G.matrixWorld);cc.update(renderer,sc);pa.add(G);G.visible=vis;US.cube.value=rt.texture;US.kR.value=1;}

HG.surMesure=Object.assign(Object.create(HG.surMesure||null),{serre:1});
const pretG=()=>{if(SYS_HGT.vesper==='serre'&&!HG.byT.serre)try{G=construis();G.position.copy(HG.pos);G.visible=false;scene.add(G);HG.byT.serre=G;}catch(e){console.warn('hangar de Vesper indisponible',e);SYS_HGT.vesper='green';}};
const _bh=buildHangar;buildHangar=function(thm){if(thm!=='serre')return _bh(thm);HG.g=HG.byT.serre;HG.thm='serre';HG.field=null;};
// préparation pendant le vol, pour ne pas figer l'image à l'accostage
const _ls=loadSystem;loadSystem=function(){const r=_ls.apply(this,arguments);if(SYS_HGT[P.sys]==='serre'&&!HG.byT.serre)setTimeout(()=>{if(SYS_HGT[P.sys]==='serre')pretG();},1200);return r;};

/* pose : vaisseau au sol, au centre du cercle ; enseigne et vaisseaux du siège de compagnie replacés */
const _hp=hangarPlace;hangarPlace=function(){if(SYS_HGT[P.sys]==='serre')pretG();_hp();if(HG.thm!=='serre'||!G||!HG.shipC||!PS.body){eclaire(false);return;}const s=HG.s;HG.hr=20;ship.position.y-=.88*s;HG.shipC.y-=.88*s;G.scale.setScalar(s*ECH);G.position.set(HG.pos.x,HG.pos.y+.72*s,HG.pos.z);G.updateMatrixWorld(true);
  if(HG.shipC&&PS.body){const c=HG.shipC.clone();G.worldToLocal(c);const b=new THREE.Box3().setFromObject(PS.body.children[0]||PS.body),z=new V3(0,0,1).applyQuaternion(ship.quaternion),u=US;u.nav.value.set(c.x,c.z,z.z,z.x);const sz=b.getSize(new V3()),l=16*.5,w=Math.max(2.2,Math.min(l,Math.min(sz.x,sz.z)/(s*ECH)*.5));u.dim.value.set(w,l);}
  if(HG.co&&HG.co.parent===G)HG.co.children.forEach((o,i)=>{if(!i){o.position.set(5,13.7,-45.9);o.scale.setScalar(.46);return;}const p=[[-14,-27],[14,-27],[-21,-7]][i-1]||[0,-30];o.position.set(p[0],3.1,p[1]);o.scale.multiplyScalar(1/ECH);});};

/* lumière du vaisseau : même soleil que le hangar, ombres plus claires ; tout est remis en partant */
{const st=document.createElement('style');st.textContent=`/* décor clair : panneaux d'escale plus opaques */
body.serre #dock.esc.hub{background:linear-gradient(0deg,rgba(4,5,9,.9) 0,rgba(4,5,9,0) 22%),linear-gradient(180deg,rgba(4,5,9,.92) 0,rgba(4,5,9,.55) 9%,rgba(4,5,9,0) 24%)}
body.serre #dock.esc:not(.hub){background:rgba(4,5,9,.72)}
body.serre .hubL,body.serre .hubR{background:rgba(6,9,13,.86)}`;document.head.appendChild(st);}
function eclaire(on){if(on===!!avant)return;document.body.classList.toggle('serre',on);if(on){avant={a:amb.intensity,s:sunL.intensity};amb.intensity=.72;amb.color.setHex(0xe9efe6);sunL.intensity=1.75;sunL.color.setHex(0xfff0d6);sunL.position.set(-66,56,-20);return;}
  amb.intensity=avant.a;sunL.intensity=avant.s;avant=null;const s=S[P.sys];if(!s)return;sunL.position.set(...s.sunDir).normalize().multiplyScalar(100);sunL.color.setHex(s.sun).lerp(new THREE.Color(0xffffff),.5);amb.color.setHex(s.col).lerp(new THREE.Color(0xffffff),.55);}
const _fc=fxCam;window.fxCam=fxCam=function(dt){_fc(dt);const on=!!G&&HG.g===G&&G.visible&&state==='docked';eclaire(on);if(!on)return;champ.material.uniforms.t.value+=dt;
  // caméra un peu plus basse et plus large que dans l'ancien décor : on voit les portiques et l'horizon
  if(!window.SCN_ON&&HG.shipC){const e=HG.ext,c=HG.shipC;camera.position.set(c.x+(camera.position.x-c.x)*.95,c.y+e*.42,c.z+(camera.position.z-c.z)*.95);camera.lookAt(c.x,c.y+e*.05,c.z-e*.1);camera.fov=innerWidth/Math.max(1,innerHeight)<1.2?52:49;camera.updateProjectionMatrix();}
  if(!photo&&pret>=4)try{photographie();}catch(e){console.warn('hangar',e);}};
window.__serre={g:()=>G,pret:()=>pret,photo:()=>photo};
// partie déjà à quai à Vesper au chargement
try{if(state==='docked'&&P.sys==='vesper')placeDocked();}catch(e){console.warn(e);}
})();
