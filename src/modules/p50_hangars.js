/* ===== p50 · HANGARS MODÉLISÉS =====
   Un hangar d'escale peut venir d'un modèle 3D préparé hors du jeu (données dans hg_*.js) au lieu du décor en blocs.
   Lumière cuite dans les couleurs de sommets et dans la texture du sol : aucune lampe ni ombre en temps réel, une dizaine d'appels de dessin.
   Repère du modèle : mètres, avant vers -Z, sol à y=0. L'échelle suit le vaisseau (il occupe environ 21 m sur les 32 du cercle).
   Chargé avant les drones (p48) et les robots (p49), qui se calent sur l'échelle et la caméra posées ici.
   Ajouter un hangar : déposer ses données et compléter HG_MODELES avec la clé de thème (voir HGT dans p22). */
(function(){
const HG_MODELES={ice:typeof HG_GIVRE!=='undefined'?HG_GIVRE:null};
HG.surMesure=HG_MODELES;// le grand hangar (p47b) laisse la place à ces thèmes
const ENVERGURE=21;
const bas=()=>typeof gfxLevel!=='undefined'&&gfxLevel==='low';
const octets=b=>{const s=atob(b),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);return u.buffer;};
// positions en 16 bits, couleurs en 8 bits, déjà dans l'espace de l'écran : pas de retouche par le jeu
function maille(d,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Uint16Array(octets(d.p)),3,true));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(octets(d.c)),3,true));
  g.setIndex(new THREE.BufferAttribute(d.n>65535?new Uint32Array(octets(d.i)):new Uint16Array(octets(d.i)),1));g.boundingSphere=new THREE.Sphere(new V3(0.5,0.5,0.5),0.9);
  const o=new THREE.Mesh(g,mat);o.position.set(d.mn[0],d.mn[1],d.mn[2]);o.scale.setScalar(d.e);o.frustumCulled=false;return o;}
const cuit=(glow)=>{const m=new THREE.MeshBasicMaterial({vertexColors:true,color:glow?0xffffff:0xeaeaea,fog:false});m.toneMapped=false;m.userData.fxg=glow||BLACK;return m;};

function construire(thm){const D=HG_MODELES[thm],g=new THREE.Group(),TH=HGT[thm],M=g.userData.hgm={thm};
  g.add(maille(D.solide,cuit()));
  {const lueur=new THREE.MeshBasicMaterial({vertexColors:true,color:0x6a6a6a,fog:false});lueur.toneMapped=false;g.add(maille(D.lumiere,cuit(lueur)));}
  if(D.plaine){const o=maille(D.plaine,cuit());g.add(o);}
  // sol : une image, les reflets du hangar et l'ombre du vaisseau dans le même matériau
  const sol=M.sol=new THREE.ShaderMaterial({uniforms:{tex:{value:null},env:{value:null},pret:{value:0},refl:{value:0},cam:{value:new V3()},om:{value:new THREE.Vector4(0,1,0,0)},ol:{value:new THREE.Vector2(6,9)}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform sampler2D tex;uniform samplerCube env;uniform float pret,refl;uniform vec3 cam;uniform vec4 om;uniform vec2 ol;varying vec3 p;
    void main(){vec3 c=mix(vec3(0.70,0.75,0.78),texture2D(tex,vec2(p.x/64.0+0.5,0.5-p.z/96.0)).rgb,pret)*0.92;
     vec3 v=normalize(p-cam),r=vec3(v.x,-v.y,v.z);
     vec2 q=vec2(p.x*om.x+p.z*om.y,p.z*om.x-p.x*om.y)/ol;float o=1.0-smoothstep(0.2,1.15,length(q));c*=1.0-0.72*o;
     if(refl>0.0){vec3 m=max((vec3(30.4,23.0,47.0)-p)/r,(vec3(-30.4,0.0,-47.0)-p)/r);vec3 d=p+r*min(min(m.x,m.y),m.z)-vec3(0.0,7.0,4.0);
      float f=0.03+0.72*pow(1.0-clamp(-v.y,0.0,1.0),4.5);c=mix(c,textureCube(env,d,2.4).rgb,f*refl*(1.0-0.5*o));}
     gl_FragColor=vec4(c,1.0);}`});
  sol.userData.fxg=BLACK;
  {const P=[],b=(x0,x1)=>{P.push(x0,0,-47, x0,0,47, x1,0,-47, x1,0,-47, x0,0,47, x1,0,47);};b(-31.2,-23.24);b(-20.66,20.66);b(23.24,31.2);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));const o=new THREE.Mesh(q,sol);o.frustumCulled=false;g.add(o);}
  // champ de force : contour franc, centre presque clair, balayage lent
  const ch=M.champ=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{c:{value:new THREE.Color(TH.ac)},t:{value:0}},
    vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform vec3 c;uniform float t;varying vec2 p;void main(){float x=abs(p.x),d=max(max(x-20.0,p.y-16.0),max((x+p.y-32.4)*0.7071,(x-p.y*0.952-18.0)*0.724));if(d>0.0)discard;
     float a=0.08+0.05*(0.5+0.5*sin(p.y*9.0+t*1.3))*(0.5+0.5*sin(p.x*0.31+p.y*0.2-t*0.6))+0.34*exp(d*0.5)+0.45*exp(d*3.0);gl_FragColor=vec4(c*a+0.4*exp(d*3.0),clamp(a*0.75,0.0,1.0));}`});
  ch.userData.fxg=null;{const o=new THREE.Mesh(new THREE.PlaneGeometry(40,16),ch);o.position.set(0,8,-47.54);o.geometry.translate(0,8,0);o.position.y=0;o.renderOrder=3;g.add(o);g.userData.field=o;}
  // halos des tubes : une seule géométrie additive
  if(D.halos){const P=[],Q=[],S2=[],C=[],b=new THREE.Color(0x5f8791),l=new THREE.Color(TH.ac).multiplyScalar(0.38);for(const [p,y,z,k,a,h] of D.halos){const Y=new V3(...y),Z=new V3(...z),X=new V3().crossVectors(Y,Z),c=k?l:b;
      const pt=(i,j)=>{P.push(p[0]+X.x*i*a+Y.x*j*h,p[1]+X.y*i*a+Y.y*j*h,p[2]+X.z*i*a+Y.z*j*h);Q.push(i,j);S2.push(a,h);C.push(c.r,c.g,c.b);};pt(-1,-1);pt(1,-1);pt(-1,1);pt(-1,1);pt(1,-1);pt(1,1);}
    const q=new THREE.BufferGeometry();for(const [n,a,k] of[['position',P,3],['q',Q,2],['dim',S2,2],['co',C,3]])q.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,
      vertexShader:'attribute vec2 q,dim;attribute vec3 co;varying vec2 vq,vs;varying vec3 vc;void main(){vq=q;vs=dim;vc=co;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'varying vec2 vq,vs;varying vec3 vc;void main(){vec2 p=abs(vq)*vs;float d=clamp(1.0-length(max(p-vec2(0.0,vs.y-vs.x),0.0))/vs.x,0.0,1.0);gl_FragColor=vec4(vc*d*d*d,1.0);}'});
    m.userData.fxg=null;const o=M.halos=new THREE.Mesh(q,m);o.frustumCulled=false;o.renderOrder=4;g.add(o);}
  // planète et soleil, loin derrière les vitres
  const images=[],charge=(src,f)=>images.push(new Promise(ok=>{new THREE.TextureLoader().load(src,t=>{f(t);ok();},undefined,()=>ok());}));
  const disque=(d,R,taille,mat)=>{const z=new V3(...d).negate(),x=new V3().crossVectors(UP,z).normalize(),y=new V3().crossVectors(z,x),o=new THREE.Mesh(new THREE.CircleGeometry(1,48),mat);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));o.position.set(...d).multiplyScalar(R);o.scale.setScalar(R*taille);o.frustumCulled=false;g.add(o);return o;};
  if(D.astre&&D.planete){const m=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});m.toneMapped=false;m.userData.fxg=BLACK;M.planete=disque(D.astre.d,1500,Math.tan(D.astre.r)*0.995,m);M.planete.visible=false;charge(D.planete,t=>{t.anisotropy=4;m.map=t;m.needsUpdate=true;M.planete.visible=true;});
    const s=new THREE.MeshBasicMaterial({map:glowTex(),color:0xcfeaff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});s.toneMapped=false;s.userData.fxg=null;disque(D.astre.s,1480,0.08,s).renderOrder=1;const n=s.clone();n.toneMapped=false;n.userData.fxg=null;n.color.set(0xffffff);disque(D.astre.s,1470,0.026,n).renderOrder=1;}
  charge(D.sol,t=>{t.anisotropy=bas()?2:8;sol.uniforms.tex.value=t;sol.uniforms.pret.value=1;});
  Promise.all(images).then(()=>{M.pret=true;});
  g.position.copy(HG.pos);g.visible=false;scene.add(g);HG.byT[thm]=g;return g;}

// reflets du sol : le hangar se photographie une fois, sans le vaisseau
function reflets(g){const M=g.userData.hgm;M.fait=true;const rt=new THREE.WebGLCubeRenderTarget(bas()?128:256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),k=new THREE.CubeCamera(0.05,4000,rt);
  k.position.copy(g.position).add(new V3(0,7,4).multiplyScalar(g.scale.x));const v=ship.visible,co=HG.co&&HG.co.visible;ship.visible=false;if(HG.co)HG.co.visible=false;if(M.halos)M.halos.visible=false;M.sol.uniforms.refl.value=0;M.sol.uniforms.env.value=null;
  k.update(renderer,scene);ship.visible=v;if(HG.co)HG.co.visible=co;if(M.halos)M.halos.visible=true;M.sol.uniforms.env.value=rt.texture;}

const _bh=buildHangar;buildHangar=function(thm){thm=thm||'neon';if(HG_MODELES[thm])try{HG.g=construire(thm);HG.thm=thm;return;}catch(e){console.warn('hangar modélisé indisponible',e);HG_MODELES[thm]=null;}_bh(thm);};

// mise en place : vaisseau posé au centre du cercle, enseigne et flotte du siège ramenées dans le volume
const _hp=hangarPlace;hangarPlace=function(){_hp();const g=HG.g;if(!g||!g.userData.hgm||!PS.body||!HG.shipC)return;
  const e=HG.ext,s0=Math.max(0.7,e/11),s=HG.s=e/ENVERGURE,bas0=HG.pos.y+1.62*s0-ship.position.y,dy=HG.pos.y+0.02*s-bas0-ship.position.y;
  g.scale.setScalar(s);ship.position.y+=dy;HG.shipC.y+=dy;
  const u=g.userData.hgm.sol.uniforms,d=new V3(0,0,-1).applyQuaternion(ship.quaternion),l=Math.hypot(d.x,d.z)||1;
  const q=ship.quaternion.clone(),p=ship.position.clone();ship.quaternion.identity();ship.position.set(0,0,0);ship.updateMatrixWorld(true);const z=new THREE.Box3().setFromObject(PS.body).getSize(new V3());ship.quaternion.copy(q);ship.position.copy(p);ship.updateMatrixWorld(true);
  u.om.value.set(-d.z/l,d.x/l,0,0);u.ol.value.set(Math.max(2,z.x*0.5/s),Math.max(2,z.z*0.55/s));
  if(HG.co&&!HG.co.userData.cale){HG.co.userData.cale=true;HG.co.children.forEach((o,i)=>{if(!i){o.position.set(0,20.85,-46.7);o.scale.setScalar(0.56);}else{const pl=[[-13,-33],[13,-33],[-13,34]][i-1];o.scale.multiplyScalar(1.55);o.position.set(pl[0],3,pl[1]);}});}};

// caméra : même cadrage que les autres hangars, un peu plus bas, et toujours à l'intérieur
const _pc=new V3();let ambO=null,clair=false;
// décor clair : panneaux de l'escale un peu plus denses, pour garder les textes gris lisibles
{const c=document.createElement('style');c.textContent='.hgclair #dock.hub .hubL{background:linear-gradient(90deg,rgba(5,7,11,.84),rgba(5,7,11,.62))}.hgclair #dock.hub .hubR{background:linear-gradient(270deg,rgba(5,7,11,.84),rgba(5,7,11,.66))}';document.head.append(c);}
const _fc=fxCam;window.fxCam=fxCam=function(dt){_fc(dt);const g=HG.g,M=g&&g.userData.hgm,on=!!M&&state==='docked';
  if(on!==clair){clair=on;document.body.classList.toggle('hgclair',!!on);}
  if(on&&ambO===null){ambO=amb.intensity;amb.intensity=ambO*1.6;}else if(!on&&ambO!==null){amb.intensity=ambO;ambO=null;}
  if(!on||window.SCN_ON||!HG.shipC)return;
  const s=HG.s,e=HG.ext,wide=innerWidth/Math.max(1,innerHeight),hub=dockTab==='escale',ang=0.5+Math.sin(HG.a*0.12)*0.07,dist=e*(wide<1.2?2.9:1.8)*(hub?1:1.1);
  const h=HG.shipC.y-HG.pos.y;_pc.set(Math.sin(ang)*dist,h+e*0.36,Math.cos(ang)*dist);
  _pc.y=Math.min(_pc.y,19.5*s);_pc.z=Math.min(_pc.z,45*s);const mx=Math.min(27.5*s,33.5*s-_pc.y);_pc.x=Math.max(-mx,Math.min(mx,_pc.x));
  const reel=Math.hypot(_pc.x,_pc.y-h,_pc.z),k=Math.max(1,dist*1.05/reel);
  camera.position.copy(HG.pos).add(_pc);camera.lookAt(HG.shipC.x,HG.shipC.y+e*0.03,HG.shipC.z-e*0.1);
  camera.fov=Math.min(80,2*Math.atan(Math.tan(23*Math.PI/180)*k)*180/Math.PI);camera.updateProjectionMatrix();
  M.champ.uniforms.t.value=HG.a;M.sol.uniforms.cam.value.copy(_pc).multiplyScalar(1/s);
  if(M.pret&&!M.fait&&!bas())reflets(g);M.sol.uniforms.refl.value=M.fait&&!bas()?1:0;};

// préparation pendant le vol, pour ne pas figer l'image à l'accostage
const _ls=loadSystem;loadSystem=function(){const r=_ls.apply(this,arguments),thm=SYS_HGT[P.sys];if(HG_MODELES[thm]&&!HG.byT[thm])setTimeout(()=>{if(SYS_HGT[P.sys]===thm&&HG_MODELES[thm]&&!HG.byT[thm])try{construire(thm);}catch(e){console.warn(e);HG_MODELES[thm]=null;}},1200);return r;};
})();
