/* ================= PORTAILS : anneau industriel détaillé + mode maintenance avec drones ================= */
function pTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return {t,c};}
const PORT_HAZ=pTex(256,32,(c,w,h)=>{c.fillStyle='#14161b';c.fillRect(0,0,w,h);c.fillStyle='#f2b632';for(let i=-h;i<w;i+=32){c.beginPath();c.moveTo(i,h);c.lineTo(i+16,h);c.lineTo(i+16+h,0);c.lineTo(i+h,0);c.fill();}}).t;
PORT_HAZ.wrapS=THREE.RepeatWrapping;
const PORT_GLOW=pTex(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.25,'rgba(255,200,120,.8)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}).t;
function portalSign(g,txt,sub,col,warn){const u=g.userData;if(u.signKey===txt+sub+warn)return;u.signKey=txt+sub+warn;const c=u.signC,x=c.getContext('2d'),w=c.width,h=c.height;
  x.clearRect(0,0,w,h);x.fillStyle='rgba(8,10,14,.92)';x.fillRect(0,0,w,h);x.fillStyle=warn?'#f2b632':col;x.fillRect(0,0,w,14);x.fillRect(0,h-14,w,14);
  x.textAlign='center';x.fillStyle=warn?'#ffd27a':'#ffffff';let fs=150;x.font=`700 ${fs}px "Chakra Petch",Barlow,sans-serif`;while(x.measureText(txt).width>w-60&&fs>40){fs-=6;x.font=`700 ${fs}px "Chakra Petch",Barlow,sans-serif`;}x.fillText(txt,w/2,175);
  x.font='600 68px Barlow,sans-serif';x.fillStyle=warn?'#ff9b6b':col;x.fillText(sub,w/2,268);u.signT.needsUpdate=true;}
buildPortal=function(col){
  const g=new THREE.Group(),C=new THREE.Color(col),dark=toon(0x2b3038,0x07080a),steel=toon(0x4a515c,0x0b0c10),hz=new THREE.MeshToonMaterial({color:0xffffff,map:PORT_HAZ,gradientMap:grad,emissive:0x111111});
  const st=new THREE.Group();g.add(st);const add=(geo,m,x,y,z,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);if(rz)o.rotation.z=rz;st.add(o);return o;};
  // anneau principal en 16 segments, avec rainures et capots
  const R=22.5;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const seg=add(new THREE.BoxGeometry(8.4,5.4,6),i%2?dark:steel,Math.cos(a)*R,Math.sin(a)*R,0,a+Math.PI/2);
    add(new THREE.BoxGeometry(2.2,1.4,6.6),dark,Math.cos(a)*(R+2.9),Math.sin(a)*(R+2.9),0,a+Math.PI/2);
    if(i%4===2)add(new THREE.BoxGeometry(5,1,6.4),hz,Math.cos(a)*(R-2.8),Math.sin(a)*(R-2.8),0,a+Math.PI/2);}
  add(new THREE.TorusGeometry(R,0.5,6,64),steel,0,0,3.4);add(new THREE.TorusGeometry(R,0.5,6,64),steel,0,0,-3.4);
  add(new THREE.TorusGeometry(R+5.2,0.35,5,64),dark,0,0,0);
  // 4 pylônes émetteurs avec têtes tournées vers le centre
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,cx=Math.cos(a),cy=Math.sin(a);
    add(new THREE.BoxGeometry(4.6,11,4.6),dark,cx*29,cy*29,0,a+Math.PI/2);add(new THREE.BoxGeometry(6,2,6),steel,cx*34,cy*34,0,a+Math.PI/2);
    const h=add(new THREE.ConeGeometry(2.4,5,8),steel,cx*24.5,cy*24.5,0,a+Math.PI/2);
    add(new THREE.CylinderGeometry(0.25,0.25,10,5),dark,cx*29+cy*3,cy*29-cx*3,0,a);add(new THREE.CylinderGeometry(0.25,0.25,10,5),dark,cx*29-cy*3,cy*29+cx*3,0,a);}
  // bouées d'approche (côté centre du système = +z)
  const buoys=[];for(const z of[45,80,115])for(const s of[-1,1]){add(new THREE.CylinderGeometry(0.9,1.3,4,8),dark,s*17,-6,z).rotation.x=0;buoys.push(new V3(s*17,-3.6,z));}
  if(typeof mergeTree==='function')try{mergeTree(st,[]);}catch(_){}
  // liseré intérieur lumineux
  const rimM=new THREE.MeshBasicMaterial({color:col});const rim=new THREE.Mesh(new THREE.TorusGeometry(19.9,0.4,6,80),rimM);g.add(rim);
  // vortex
  const mat=new THREE.ShaderMaterial({uniforms:{t:{value:0},col:{value:C.clone()},on:{value:1}},transparent:true,side:THREE.DoubleSide,depthWrite:false,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform float t,on;uniform vec3 col;varying vec2 vU;
    void main(){vec2 p=vU-0.5;float r=length(p)*2.0;float a=atan(p.y,p.x);
      float sw=sin(a*4.0+r*14.0-t*3.2+sin(r*6.0-t*1.3)*1.6);float fine=sin(a*11.0-t*5.0+r*26.0)*0.5+0.5;
      vec3 c=mix(col*0.12,col*1.05,smoothstep(-0.3,0.9,sw))+col*fine*0.18;
      c+=vec3(1.0)*smoothstep(0.38,0.0,r)*0.85+col*smoothstep(0.72,0.98,r)*0.9;
      float al=(1.0-smoothstep(0.95,1.0,r))*(0.55+0.3*smoothstep(0.6,0.0,r));
      vec3 off=vec3(0.03,0.035,0.05)+vec3(0.5,0.22,0.05)*fine*0.12*smoothstep(1.0,0.4,r);
      gl_FragColor=vec4(mix(off,c,on),al*mix(0.55,1.0,on));}`});
  portalMats.push(mat);const vx=new THREE.Mesh(new THREE.CircleGeometry(20,64),mat);g.add(vx);
  // feux de balisage (une seule instance pour tous)
  const LN=24+buoys.length,lights=new THREE.InstancedMesh(new THREE.SphereGeometry(0.55,6,4),new THREE.MeshBasicMaterial({color:0xffffff}),LN),_m=new THREE.Matrix4();
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;_m.makeTranslation(Math.cos(a)*(R+3.2),Math.sin(a)*(R+3.2),3.3);lights.setMatrixAt(i,_m);}
  buoys.forEach((b,j)=>{_m.makeTranslation(b.x,b.y,b.z);lights.setMatrixAt(24+j,_m);});
  for(let i=0;i<LN;i++)lights.setColorAt(i,C);g.add(lights);
  // panneau de destination au-dessus de l'anneau
  const sc=document.createElement('canvas');sc.width=1024;sc.height=310;const stx=new THREE.CanvasTexture(sc);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(26,7.9),new THREE.MeshBasicMaterial({map:stx,transparent:true,side:THREE.DoubleSide,color:0xbfbfbf}));sign.position.set(0,38.5,2);g.add(sign);
  add(new THREE.BoxGeometry(0.6,6,0.6),dark,-5,32,1);add(new THREE.BoxGeometry(0.6,6,0.6),dark,5,32,1);
  // chantier de maintenance (caché tant que le portail fonctionne)
  const mt=new THREE.Group();mt.visible=false;g.add(mt);
  const scaf=new THREE.Group();for(const s of[-1,1]){for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.4,16,0.4),steel);b.position.set(s*(24+(k%2)*3),-4+((k>>1)*0),k<2?4:-4);scaf.add(b);}
    for(let y=-11;y<=5;y+=4){const b=new THREE.Mesh(new THREE.BoxGeometry(3.4,0.3,8.4),hz);b.position.set(s*25.5,y,0);scaf.add(b);}}
  mt.add(scaf);
  for(const a of[0.62,-0.62]){const bar=new THREE.Mesh(new THREE.BoxGeometry(44,1.6,0.4),hz);bar.rotation.z=a;bar.position.z=4;mt.add(bar);}
  const tape=new THREE.Mesh(new THREE.BoxGeometry(40,1.1,0.3),hz);tape.position.set(0,-6,4.4);mt.add(tape);
  // drones de maintenance
  const drones=[];const dB=toon(0xd8dde4,0x101216),dA=toon(0x3a3f48,0x07080a),eye=new THREE.MeshBasicMaterial({color:0xffa640});
  for(let i=0;i<5;i++){const d=new THREE.Group();d.scale.setScalar(1.7);const body=new THREE.Mesh(new THREE.SphereGeometry(1.1,10,8),dB);d.add(body);
    const band=new THREE.Mesh(new THREE.TorusGeometry(1.15,0.18,4,16),dA);band.rotation.x=Math.PI/2;d.add(band);
    for(const s of[-1,1]){const arm=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.25,1.6),dA);arm.position.set(s*0.8,-0.5,-0.9);arm.rotation.x=0.5;d.add(arm);}
    const e=new THREE.Mesh(new THREE.SphereGeometry(0.32,6,4),eye);e.position.set(0,0.2,-1);d.add(e);
    const flash=new THREE.Sprite(new THREE.SpriteMaterial({map:PORT_GLOW,color:0xffe2b0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));flash.scale.setScalar(3);flash.position.set(0,-0.9,-1.9);d.add(flash);
    const ang=-Math.PI/2+(i-2)*0.55+(i>2?Math.PI:0);d.userData={ang,home:new V3(Math.cos(ang)*(R+1),Math.sin(ang)*(R+1),5.5),ph:Math.random()*6,flash,cur:new V3()};
    d.position.copy(d.userData.home);d.userData.cur.copy(d.position);mt.add(d);drones.push(d);}
  g.userData={vx,mat,rim,rimM,col:C,lights,LN,sign,signC:sc,signT:stx,mt,drones,maint:false,blk:0};
  return g;};
function portalSetMaint(p,on){const u=p.g.userData;if(!u.mt||u.maint===on)return;u.maint=on;u.mt.visible=on;u.mat.uniforms.on.value=on?0:1;u.rimM.color.set(on?0x5a3a14:u.col);}
const _plSys=loadSystem;loadSystem=function(sid){const r=_plSys.apply(this,arguments);for(const p of portals){const u=p.g.userData;if(!u.mt)continue;u.maint=null;portalSetMaint(p,linkClosed(P.sys,p.dest));}return r;};
const _pw=new V3(),_pc2=new THREE.Color(),_pm=new THREE.Matrix4(),_pl=new V3();
function portalEv(p){return EVENTS.find(e=>e.type==='fermeture'&&((e.a===P.sys&&e.b===p.dest)||(e.b===P.sys&&e.a===p.dest)));}
const _fxTickP=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickP(dt,run);if(!portals.length)return;
  for(const p of portals){const u=p.g.userData;if(!u.mt)continue;const closed=linkClosed(P.sys,p.dest);if(closed!==u.maint)portalSetMaint(p,closed);
    const near=camera.position.distanceTo(p.pos)<1400;if(!near)continue;
    // feux : chenillard couleur destination, ou orange clignotant en maintenance
    for(let i=0;i<u.LN;i++){let k;if(u.maint)k=(Math.sin(T*5+(i%2)*Math.PI)>0)?1:0.15;else k=i<24?0.25+0.75*Math.max(0,Math.cos((i/24*Math.PI*2)-T*2.4))**6:(Math.sin(T*3+i)>0.4?1:0.2);
      _pc2.copy(u.maint?_pc2.set(0xff8a1a):u.col).multiplyScalar(k);u.lights.setColorAt(i,_pc2);}u.lights.instanceColor.needsUpdate=true;
    // panneau
    if(u.maint){const ev=portalEv(p),mn=ev?Math.max(1,Math.ceil((ev.until-flightClock)/60)):1;portalSign(p.g,'FERMÉ · MAINTENANCE',`Réouverture dans ${mn} min`,'#f2b632',true);}
    else portalSign(p.g,S[p.dest].name.toUpperCase(),`Saut · ${Math.round(window.jumpCost?jumpCost(P.sys,p.dest):jf())} carburant`,'#'+u.col.getHexString(),false);
    if(!u.maint)continue;
    // drones : travaillent sur l'anneau, ou font barrage si tu t'approches
    const dl=p.g.worldToLocal(_pl.copy(ship.position)),dist=ship.position.distanceTo(p.pos),block=state==='fly'&&dist<150&&dl.z>-5;
    u.drones.forEach((d,i)=>{const du=d.userData;let tgt;
      if(block){const bx=clamp(dl.x,-14,14),by=clamp(dl.y,-14,14);tgt=_pw.set(bx+(i-2)*5,by+Math.sin(T*3+i)*0.6,Math.min(Math.max(dl.z-22,10),55));}
      else{const a=du.ang+Math.sin(T*0.25+du.ph)*0.12;tgt=_pw.set(Math.cos(a)*(22.5+1.5),Math.sin(a)*(22.5+1.5),5.2+Math.sin(T*1.1+du.ph)*0.5);}
      du.cur.lerp(tgt,Math.min(1,dt*(block?5:1.2)));d.position.copy(du.cur);
      if(block)d.lookAt(p.g.localToWorld(_pl.copy(dl)));else d.lookAt(p.g.localToWorld(_pl.set(Math.cos(du.ang)*22.5,Math.sin(du.ang)*22.5,0)));
      const weld=!block&&Math.sin(T*2.2+du.ph*3)>0.35;du.flash.visible=weld&&Math.random()<0.8;du.flash.scale.setScalar(weld?2+Math.random()*2.2:0.01);
      if(weld&&Math.random()<0.45){d.localToWorld(_pw.set(0,-0.9,-1.9));emit(_pw.x,_pw.y,_pw.z,rnd(-6,6),rnd(-9,2),rnd(-6,6),Math.random()<0.5?0xffd27a:0xff8a1a,0.35,0.5);}
      if(block&&Math.random()<0.05){d.localToWorld(_pw.set(0,0,-1));emit(_pw.x,_pw.y,_pw.z,0,0,0,0xff8a1a,0.6,0.25);}});
    // barrage : les drones t'arrêtent avant l'entrée
    if(block&&dist<75&&dl.z>-2&&state==='fly'){const out=_pw.copy(ship.position).sub(p.pos).normalize();
      const vin=-vel.dot(out);if(vin>0){vel.addScaledVector(out,vin*1.6);P.speed*=0.3;}ship.position.copy(p.pos).addScaledVector(out,Math.max(dist,74));
      u.blk-=dt;if(u.blk<=0){u.blk=3;const ev=portalEv(p),mn=ev?Math.max(1,Math.ceil((ev.until-flightClock)/60)):1;toast(`Les drones de maintenance te barrent la route · réouverture dans ${mn} min`,'bad');if(typeof sfx!=='undefined'&&sfx.alert)sfx.alert();}}
  }};
// reconstruit les portails du système déjà chargé au démarrage
function portalsRebuild(){for(const p of portals){if(p.g&&p.g.userData.mt)continue;const par=p.g.parent||world;par.remove(p.g);const g=buildPortal(S[p.dest].col);g.position.copy(p.pos);g.lookAt(0,0,0);par.add(g);p.g=g;g.userData.maint=null;portalSetMaint(p,linkClosed(P.sys,p.dest));}}
portalsRebuild();
