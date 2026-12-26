/* ================= LOT 1 : hangars à thème, stations vivantes, météo visible, usure du vaisseau ================= */
// ---------- décor propre à chaque hangar ----------
window.hangarProps=function(g,thm,M){const pg=new THREE.Group(),B=(w,h,d,m,x,y,z,ry)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;pg.add(o);return o;};
  const R=mulberry(77+thm.length*13);
  if(thm==='ice'){const ice=new THREE.MeshToonMaterial({color:0xcfefff,gradientMap:grad,emissive:0x16303c,transparent:true,opacity:0.92});
    for(let i=0;i<26;i++){const x=-44+R()*88,z=-28+R()*56,h=1.5+R()*4;if(Math.abs(x)<14&&Math.abs(z)<14)continue;const c=new THREE.Mesh(new THREE.ConeGeometry(0.5+R()*0.8,h,5),ice);c.position.set(x,h/2,z);c.rotation.z=(R()-0.5)*0.4;pg.add(c);}
    for(let i=0;i<30;i++){const x=-46+R()*92,z=-29+R()*60,h=1+R()*3;const c=new THREE.Mesh(new THREE.ConeGeometry(0.25+R()*0.35,h,4),ice);c.rotation.x=Math.PI;c.position.set(x,27-h/2-0.8,z);pg.add(c);}
    for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(4+R()*4,5+R()*4,0.15,10),ice);m.position.set(-40+R()*80,0.08,-24+R()*48);pg.add(m);}}
  else if(thm==='rust'){const rust=toon(0x8a4a22,0x1a0a02),pipe=toon(0x6a4a34,0x100804);
    for(const s of[-1,1])for(let k=0;k<3;k++){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,70,8),pipe);p.rotation.x=Math.PI/2;p.position.set(s*44,6+k*5,4);pg.add(p);}
    for(let i=0;i<8;i++)B(3+R()*5,0.3,3+R()*5,rust,-40+R()*80,0.15,-24+R()*48,R()*3);
    for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,3,10),i%2?rust:pipe);b.position.set(18+R()*20,1.5,10+R()*14);pg.add(b);}
    B(10,7,6,rust,-34,3.5,10);B(10.2,0.6,6.2,M.ylB,-34,7.2,10);}
  else if(thm==='green'){const leaf=toon(0x3fae5a,0x062010),leaf2=toon(0x7ad85a,0x0a2a08),pot=toon(0x5a4632,0x0c0804),flw=new THREE.MeshBasicMaterial({color:0xff7ae5});
    for(let i=0;i<14;i++){const x=(i%2?1:-1)*(30+R()*12),z=-24+R()*52;B(4,2,4,pot,x,1,z);for(let k=0;k<4;k++){const l=new THREE.Mesh(new THREE.ConeGeometry(0.9+R(),3+R()*3,5),k%2?leaf:leaf2);l.position.set(x+(R()-0.5)*2.5,3+R(),z+(R()-0.5)*2.5);l.rotation.set((R()-0.5)*0.6,0,(R()-0.5)*0.6);pg.add(l);}
      if(R()<0.5){const f=new THREE.Mesh(new THREE.SphereGeometry(0.35,5,4),flw);f.position.set(x,5.5,z);pg.add(f);}}
    for(let i=0;i<16;i++){const v=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,6+R()*8,4),leaf);v.position.set(-46+R()*92,22-R()*4,-28);pg.add(v);}}
  else if(thm==='aqua'){const glass=new THREE.MeshBasicMaterial({color:0x3fc8ff,transparent:true,opacity:0.25,depthWrite:false}),frame=toon(0x2a4456,0x061018),fish=new THREE.MeshBasicMaterial({color:0xffb36b});
    for(const [x,z] of[[-34,-14],[34,8],[-34,12]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(4,4,12,14,1,true),glass);t.position.set(x,6,z);pg.add(t);B(9,0.8,9,frame,x,0.4,z);B(9,0.8,9,frame,x,12.2,z);
      for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(0.35,1.1,4),fish);f.rotation.z=Math.PI/2;f.position.set(x+(R()-0.5)*4,3+R()*7,z+(R()-0.5)*4);pg.add(f);}}}
  else if(thm==='dark'){const stone=toon(0x3a3348,0x0a0810),cand=new THREE.MeshBasicMaterial({color:0xffc870});
    for(let i=0;i<6;i++){const x=(i%2?1:-1)*36,z=-18+Math.floor(i/2)*18;B(3,9,3,stone,x,4.5,z);B(0.4,1.2,0.4,cand,x,9.6,z);}
    const ring=new THREE.Mesh(new THREE.TorusGeometry(10,0.4,6,48),new THREE.MeshBasicMaterial({color:0xb48cff}));ring.position.set(0,24,-29);pg.add(ring);}
  else{// néon : enseignes de marques
    for(const [x,txt,c] of[[-30,'NÉON COLA','#ff2bd6'],[30,'ORION LOGISTIQUE','#00f0ff']]){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const k=cv.getContext('2d');k.fillStyle='#0a0c12';k.fillRect(0,0,512,128);k.font='700 64px "Chakra Petch",Barlow';k.textAlign='center';k.fillStyle=c;k.shadowColor=c;k.shadowBlur=18;k.fillText(txt,256,86);
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(16,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));pl.position.set(x,17,-28.8);g.add(pl);}}
  if(typeof mergeTree==='function')try{mergeTree(pg,[]);}catch(_){}g.add(pg);};

// ---------- stations vivantes ----------
const LIFE={dock:[],ads:[],lights:[]};
const ADS=[['NÉON COLA','Le goût du vide','#ff2bd6'],['ORION LOGISTIQUE','On livre même Lumen','#00f0ff'],['KRAAL & FILS','Chasseurs de primes agréés','#ff4d5e'],['VINS DE VESPER','Millésime 2287','#7dffb0'],['ASSURANCE HALO','Votre coque, notre affaire','#f2b632'],['CAFÉ MARÉE','Ouvert 25 h sur 24','#7ff7ff']];
function adTex(a){const c=document.createElement('canvas');c.width=1024;c.height=256;const k=c.getContext('2d');k.fillStyle='#07090e';k.fillRect(0,0,1024,256);
  k.textAlign='center';k.shadowColor=a[2];k.shadowBlur=24;k.fillStyle=a[2];k.font='700 104px "Chakra Petch",Barlow';k.fillText(a[0],512,128);k.shadowBlur=0;k.fillStyle='#e9ecef';k.font='600 48px Barlow';k.fillText(a[1],512,206);
  k.fillStyle=a[2];k.fillRect(0,0,1024,10);k.fillRect(0,246,1024,10);return new THREE.CanvasTexture(c);}
function lifeBuild(){LIFE.dock.forEach(d=>d.m&&world.remove(d.m));LIFE.dock=[];LIFE.ads=[];LIFE.lights=[];
  const s=S[P.sys];const sun=new V3(...(s.sunDir||[0.5,0.4,-0.6])).normalize();
  stations.forEach((x,si)=>{const st=x.st,bay=st.bay;if(!bay||!bay.isVector3)return;const R=x.r||12;
    // feux d'approche le long de l'axe de la baie (plus vifs côté nuit)
    const night=st.pos.clone().normalize().dot(sun)<0.1;
    const lm=new THREE.MeshBasicMaterial({color:night?0xffd27a:0x8ad8ff}),ls=[];
    for(let k=1;k<=6;k++)for(const sd of[-1,1]){const side=new V3(0,1,0).cross(bay).normalize();const l=new THREE.Mesh(new THREE.SphereGeometry(0.28,6,4),lm.clone());l.position.copy(st.pos).addScaledVector(bay,R+14+k*12).addScaledVector(side,sd*(R*0.35+10)).y-=4;world.add(l);ls.push({m:l,k});}
    LIFE.lights.push({ls,night});
    if(night){const glow=new THREE.Mesh(new THREE.TorusGeometry(R*0.9,0.35,6,48),new THREE.MeshBasicMaterial({color:0xffc070}));glow.position.copy(st.pos);glow.lookAt(st.pos.clone().add(bay));world.add(glow);}
    // panneaux publicitaires animés (stations principales)
    if(st.main){for(let a=0;a<2;a++){const ad=ADS[(si*2+a+P.sys.length)%ADS.length],tex=adTex(ad);const side=new V3(0,1,0).cross(bay).normalize();
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(22,5.5),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,color:0xd8d8d8}));
      pl.position.copy(st.pos).addScaledVector(side,(a?1:-1)*(R+14)).addScaledVector(bay,R*0.4).y+=(a?6:-4);pl.lookAt(pl.position.clone().add(bay));world.add(pl);
      const post=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.6,R*0.9),toon(0x3a3f48));post.position.copy(pl.position).addScaledVector(side,(a?-1:1)*R*0.45);post.lookAt(st.pos);world.add(post);
      LIFE.ads.push({pl,ph:Math.random()*6,ads:[ad,ADS[(si*2+a+3)%ADS.length]],i:0,t:rnd(6,10)});}}
    // vaisseaux PNJ qui accostent / décollent
    const n=(GQ&&GQ.shuttles)?2:1;
    for(let i=0;i<n;i++){const id=pick(TRAFFIC_IDS);let m;try{m=makeShipModel(id,rnd(1,999)|0);}catch(_){continue;}m.scale.setScalar(0.85);world.add(m);
      LIFE.dock.push({m,x,bay,R,ph:'in',t:-rnd(0,12)-i*14,from:new V3(),dur:rnd(14,20),wait:rnd(6,14),side:Math.random()<0.5?-1:1});}});}
const _lifeLs=loadSystem;loadSystem=function(){const r=_lifeLs.apply(this,arguments);try{lifeBuild();}catch(e){console.warn(e);}return r;};
const _lv=new V3(),_lv2=new V3();
function lifeTick(dt){
  for(const L of LIFE.lights)for(const l of L.ls){const k=(Math.sin(T*3-l.k*0.7)+1)/2;l.m.material.opacity=1;l.m.scale.setScalar(0.5+k*(L.night?0.8:0.5));}
  for(const a of LIFE.ads){a.t-=dt;a.pl.material.color.setScalar(0.75+0.25*Math.sin(T*2+a.ph));if(a.t<=0){a.t=rnd(7,11);a.i=1-a.i;a.pl.material.map=adTex(a.ads[a.i]);a.pl.material.needsUpdate=true;}}
  for(const d of LIFE.dock){d.t+=dt;const st=d.x.st,side=_lv2.set(0,1,0).cross(d.bay).normalize();
    const mouth=_lv.copy(st.pos).addScaledVector(d.bay,d.R+4);
    if(d.t<0){d.m.visible=false;continue;}
    if(d.ph==='in'){if(!d.started){d.started=1;d.from.copy(st.pos).addScaledVector(d.bay,d.R+260).addScaledVector(side,d.side*rnd(60,120)).y+=rnd(-30,30);}
      const u=Math.min(1,d.t/d.dur),e=1-Math.pow(1-u,2.2);d.m.visible=true;const p=_lv2.copy(d.from).lerp(mouth,e);
      if(u>0.85){const v=(u-0.85)/0.15;p.lerp(st.pos,v*0.6);d.m.scale.setScalar(0.85*(1-v*0.9));}else d.m.scale.setScalar(0.85);
      const prev=d.m.position.clone();d.m.position.copy(p);if(prev.distanceToSquared(p)>1e-4)lookFrom(d.m,prev,p);
      if(u>=1){d.ph='wait';d.t=0;d.m.visible=false;}}
    else if(d.ph==='wait'){if(d.t>d.wait){d.ph='out';d.t=0;d.to=st.pos.clone().addScaledVector(d.bay,d.R+320).addScaledVector(side,-d.side*rnd(80,160));d.to.y+=rnd(-40,40);}}
    else{const u=Math.min(1,d.t/d.dur),e=u*u;d.m.visible=true;const p=_lv2.copy(mouth).lerp(d.to,e);if(u<0.15){d.m.scale.setScalar(0.85*(0.1+u/0.15*0.9));}else d.m.scale.setScalar(0.85);
      const prev=d.m.position.clone();d.m.position.copy(p);if(prev.distanceToSquared(p)>1e-4)lookFrom(d.m,prev,p);
      if(Math.random()<0.5){_lv.set(0,0,2.5).applyQuaternion(d.m.quaternion).add(d.m.position);emit(_lv.x,_lv.y,_lv.z,0,0,0,0x9ad8ff,0.45,0.35);}
      if(u>=1){d.ph='in';d.t=-rnd(4,12);d.started=0;d.side*=-1;}}}}

// ---------- météo spatiale visible ----------
scene.fog=new THREE.FogExp2(0x1a1030,0);
const WX={veil:null,flash:null,cur:0,col:new THREE.Color()};
(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const k=c.getContext('2d');for(let i=0;i<180;i++){const x=Math.random()*256,y=Math.random()*256,r=8+Math.random()*40;const g=k.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=g;k.fillRect(x-r,y-r,r*2,r*2);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const veil=new THREE.Mesh(new THREE.PlaneGeometry(40,24),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,depthTest:false,color:0xb48cff,fog:false}));veil.position.z=-8;veil.renderOrder=998;camera.add(veil);
  const veil2=veil.clone();veil2.material=veil.material.clone();veil2.material.map=t.clone();veil2.material.map.needsUpdate=true;veil2.position.z=-6;veil2.scale.setScalar(1.3);camera.add(veil2);
  WX.veil=[veil,veil2];
  const fl=document.createElement('div');fl.id='wxflash';fl.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 40%,rgba(220,200,255,.85),rgba(160,120,255,.25) 60%,transparent);opacity:0;z-index:5;transition:opacity .35s';document.body.appendChild(fl);WX.flash=fl;})();
let wxBolt=0;
function weatherTick(dt){let depth=0,type=null,fp=null;
  if(state==='fly'||state==='jump')for(const f of PHE){if(f.type!=='storm'&&f.type!=='nebula')continue;const d=ship.position.distanceTo(f.pos),k=clamp(1-(d-f.r*0.35)/(f.r*0.9),0,1);if(k>depth){depth=k;type=f.type;fp=f;}}
  WX.cur+=(depth-WX.cur)*Math.min(1,dt*1.5);const c=WX.cur;
  WX.col.set(type==='nebula'?0x4a1840:0x22163e);scene.fog.color.copy(WX.col);scene.fog.density=c*(type==='nebula'?0.0065:0.0045);
  WX.veil.forEach((v,i)=>{v.material.opacity=c*(i?0.35:0.5);v.material.color.set(type==='nebula'?0xff7ae0:0xb48cff);const m=v.material.map;m.offset.x+=dt*(0.04+P.speed*0.0012)*(i?1.6:1);m.offset.y+=dt*0.01*(i?-1:1);v.visible=c>0.01;});
  if(type==='storm'&&c>0.15){wxBolt-=dt;if(wxBolt<=0){wxBolt=rnd(1.2,4)/c;WX.flash.style.transition='none';WX.flash.style.opacity=String(0.25+0.45*c);requestAnimationFrame(()=>{WX.flash.style.transition='opacity .45s';WX.flash.style.opacity='0';});
    shake=Math.max(shake,0.25*c);if(fp){const p=fp.pos.clone().add(new V3(rnd(-1,1),rnd(-0.4,0.4),rnd(-1,1)).multiplyScalar(fp.r*0.7));if(p.distanceTo(camera.position)>60)for(let i=0;i<10;i++)emit(p.x+rnd(-4,4),p.y+rnd(-4,4),p.z+rnd(-4,4),rnd(-20,20),rnd(-20,20),rnd(-20,20),0xe8d8ff,1.6,0.35);}
    if(typeof sfx!=='undefined'&&sfx.boom)try{sfx.boom();}catch(_){}}}}

// ---------- usure du vaisseau ----------
const WEAR={lvl:-1,t:0},_burn=new THREE.Color(0x2a1a10);
function wearApply(w){if(!PS.body)return;PS.body.traverse(o=>{if(!o.isMesh||!o.material||o.material.isShaderMaterial)return;const m=o.material;if(!m.color||(m.isMeshBasicMaterial))return;
    if(!o.userData.wOwn||o.userData.wMat!==m){o.material=m.clone();o.userData.wMat=o.material;o.userData.wOwn=1;if(!o.userData.c0)o.userData.c0=m.color.clone();}
    o.material.color.copy(o.userData.c0).lerp(_burn,w*0.55);});}
function wearTick(dt){const h=P.hull/Math.max(1,maxHull()),w=clamp((0.75-h)/0.65,0,1);const lv=Math.round(w*8);
  if(lv!==WEAR.lvl){WEAR.lvl=lv;wearApply(lv/8);}
  WEAR.t+=dt;if(WEAR.t>0.5){WEAR.t=0;if(PS.body&&!PS.body.children.some(o=>o.isMesh&&o.userData.wMat===o.material)&&lv>0)wearApply(lv/8);}
  if(state!=='fly'||!PS.body)return;const len=PS.body.userData.len||7;
  if(h<0.5&&Math.random()<(0.5-h)*1.4){_lv.set(rnd(-0.6,0.6)*len*0.25,rnd(0.1,0.4),rnd(-0.2,0.1)*len).applyQuaternion(ship.quaternion).add(ship.position);emit(_lv.x,_lv.y,_lv.z,rnd(-1.5,1.5),rnd(2,5),rnd(-1.5,1.5),h<0.25?0x241c18:0x2a2826,0.5+(0.5-h)*0.8,1.0);}
  if(h<0.25&&Math.random()<0.25){_lv.set(rnd(-1,1)*len*0.3,rnd(-0.2,0.4),rnd(-0.4,0.4)*len).applyQuaternion(ship.quaternion).add(ship.position);for(let i=0;i<3;i++)emit(_lv.x,_lv.y,_lv.z,rnd(-10,10),rnd(-4,10),rnd(-10,10),i%2?0xffd27a:0xff8a1a,0.22,0.3);}}
const _setPS=setPlayerShip;setPlayerShip=function(){const r=_setPS.apply(this,arguments);WEAR.lvl=-1;return r;};

const _fxTickL=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickL(dt,run);if(!run||state==='start')return;try{lifeTick(dt);weatherTick(dt);wearTick(dt);}catch(e){if(!window.__lifeErr){window.__lifeErr=1;console.warn(e);}}};
if(world&&stations.length)try{lifeBuild();}catch(e){console.warn(e);}
