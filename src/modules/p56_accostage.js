/* ===== p56 · ACCOSTAGE : virage d'approche, alignement sur l'axe, balisage de piste =====
   Le vaisseau décrit une courbe (Bézier cubique) qui le pose dans l'axe de la baie, s'incline dans le virage,
   corrige avec ses propulseurs latéraux, freine au nez, puis glisse dans la baie pendant que le balisage
   court vers l'entrée. Plus de faisceau tracteur. */
(function(){
const DUR=3.8;
// ---------- balisage : deux rangées de feux qui défilent vers la baie
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.25,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t;})();
const NL=9,LIGHTS=[];const lg=new THREE.Group();lg.visible=false;scene.add(lg);
for(let i=0;i<NL*2;i++){const m=new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});const s=new THREE.Sprite(m);lg.add(s);LIGHTS.push(s);}
// anneau d'entrée : une onde qui part du cadre de la baie quand le vaisseau passe le seuil
const ringM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const ring=new THREE.Mesh(new THREE.RingGeometry(0.86,1,48),ringM);ring.visible=false;scene.add(ring);
const _a=new V3(),_b=new V3(),_c=new V3(),_t=new V3(),_s=new V3(),_u=new V3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion();
const bez=(o,p0,p1,p2,p3,t)=>{const u=1-t;return o.set(0,0,0).addScaledVector(p0,u*u*u).addScaledVector(p1,3*u*u*t).addScaledVector(p2,3*u*t*t).addScaledVector(p3,t*t*t);};
const bezD=(o,p0,p1,p2,p3,t)=>{const u=1-t;return o.set(0,0,0).addScaledVector(p1.clone().sub(p0),3*u*u).addScaledVector(p2.clone().sub(p1),6*u*t).addScaledVector(p3.clone().sub(p2),3*t*t);};
// la courbe : virage d'approche jusqu'à la porte d'axe, puis glissade droite jusqu'au point d'arrêt
startDockAnim=function(x){if(state!=='fly')return;state='dockanim';const st=x.st,main=st.main;
  const to=st.pos.clone().addScaledVector(st.bay,main?24:16).add(new V3(0,main?6:3,0));
  const gate=x.bayPos.clone().addScaledVector(st.bay,main?46:32).add(new V3(0,main?6:3,0));
  const from=ship.position.clone(),fwd=new V3(0,0,-1).applyQuaternion(ship.quaternion);
  // si on arrive par l'arrière ou de travers, on élargit le virage par le côté le plus proche
  const side=new V3().crossVectors(st.bay,UP).normalize();const off=from.clone().sub(st.pos),sd=Math.sign(off.dot(side))||1,behind=off.dot(st.bay)<(main?30:20);
  const d=Math.max(40,from.distanceTo(gate));
  const p1=from.clone().addScaledVector(fwd,Math.min(60,d*0.35)).addScaledVector(side,behind?sd*d*0.5:0);
  const p2=gate.clone().addScaledVector(st.bay,d*0.55).addScaledVector(side,behind?sd*d*0.35:0);
  dockAnim={t:0,x,from,to,gate,p1,p2,side,v2:1,roll:0,camFrom:camera.position.clone(),camQ:camera.quaternion.clone(),ring:0};
  const c=new THREE.Color(S[P.sys].col3||0x9ff3ff);for(let i=0;i<LIGHTS.length;i++){const row=i<NL?-1:1,j=i%NL;LIGHTS[i].material.color.copy(c);
    LIGHTS[i].position.copy(x.bayPos).addScaledVector(st.bay,6+j*(main?9:6.5)).addScaledVector(side,row*(main?9:6)).add(new V3(0,main?-2:-1,0));LIGHTS[i].scale.setScalar(main?3.2:2.4);}
  lg.visible=true;ring.visible=false;ringM.color.copy(c);
  $('#hud').classList.add('hidden');$('#touch').classList.add('hidden');hideComms();sfx.click();if(window.voice)voice(`Accostage autorisé, ${st.name}. Alignez-vous sur le balisage.`);};
const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
updDockAnim=function(dt){const a=dockAnim;if(!a.v2)return;a.t+=dt/DUR;const t=Math.min(1,a.t),st=a.x.st,main=st.main;
  // 0 → 0,68 : virage jusqu'à la porte ; 0,68 → 1 : glissade dans la baie
  const S1=0.68;let pos=_a,tan=_t;
  if(t<S1){const k=ease(t/S1)*0.92+(t/S1)*0.08;bez(pos,a.from,a.p1,a.p2,a.gate,k);bezD(tan,a.from,a.p1,a.p2,a.gate,Math.max(0.001,k));}
  else{const k=(t-S1)/(1-S1),e=1-Math.pow(1-k,2.2);pos.lerpVectors(a.gate,a.to,e);tan.copy(a.to).sub(a.gate);}
  tan.normalize();ship.position.copy(pos);
  // cap selon la trajectoire, inclinaison selon le virage
  const prev=a.tan||tan.clone();const turn=new V3().crossVectors(prev,tan).dot(UP)/Math.max(dt,1e-3);a.tan=tan.clone();
  const tgtRoll=t<S1?THREE.MathUtils.clamp(-turn*0.9,-0.7,0.7):0;a.roll+=(tgtRoll-a.roll)*(1-Math.exp(-dt*4));
  _b.copy(pos).add(tan);_m.lookAt(pos,_b,UP);_q.setFromRotationMatrix(_m);ship.quaternion.slerp(_q,1-Math.exp(-dt*9));
  if(PS.body)PS.body.rotation.z=a.roll;
  // propulseurs : jets latéraux pendant le virage, rétrofusées au nez pendant la glissade
  const half=(PS.body&&PS.body.userData.half)||3,front=(PS.body&&PS.body.userData.front)||4;
  if(t<S1&&Math.abs(a.roll)>0.12&&Math.random()<0.7){const sgn=a.roll>0?1:-1;_c.set(sgn*half*1.05,0,rnd(-front*0.3,front*0.3)).applyQuaternion(ship.quaternion).add(pos);_u.set(sgn*rnd(6,12),rnd(-1,1),0).applyQuaternion(ship.quaternion);
    emit(_c.x,_c.y,_c.z,_u.x,_u.y,_u.z,0xdff6ff,0.5,0.35);}
  if(t>=S1-0.04&&t<0.97&&Math.random()<0.85){for(const sx of[-0.35,0.35]){_c.set(sx*half,0,-front*0.55).applyQuaternion(ship.quaternion).add(pos);_u.copy(tan).multiplyScalar(rnd(14,24)).add(_s.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)));
    emit(_c.x,_c.y,_c.z,_u.x,_u.y,_u.z,0xffe2b0,0.55,0.3);}}
  // balisage : une vague de lumière qui court vers la baie, plus vive à mesure qu'on s'aligne
  const al=THREE.MathUtils.clamp((t-0.2)/0.5,0,1),ph=(a.t*2.2)%1;
  for(let i=0;i<LIGHTS.length;i++){const j=i%NL,w=1-((j/NL)+ph)%1,pulse=Math.pow(Math.max(0,1-Math.abs(w-0.5)*5),2);LIGHTS[i].material.opacity=(0.18+0.25*al+0.7*pulse*al)*(t>0.96?(1-t)/0.04:1);}
  // seuil franchi : une onde part du cadre de la baie
  if(t>0.8&&!a.ring){a.ring=1;ring.visible=true;ring.position.copy(a.x.bayPos);_b.copy(a.x.bayPos).add(st.bay);ring.lookAt(_b);try{sfx.click();}catch(_){}}
  if(a.ring){const r=(t-0.8)/0.2;ring.scale.setScalar((main?10:7)*(1+r*1.6));ringM.opacity=Math.max(0,0.85*(1-r));}
  if(a.t>=1){const id=st.id;dockAnim=null;lg.visible=false;ring.visible=false;if(PS.body)PS.body.rotation.z=0;dock(null,id);}};
// caméra : part derrière le vaisseau, glisse sur le côté de la porte pour montrer le virage, puis suit l'entrée
const _fc=fxCam;fxCam=function(dt){const a=dockAnim;if(!(state==='dockanim'&&a&&a.v2))return _fc(dt);
  const st=a.x.st,main=st.main,t=Math.min(1,a.t),k=ease(Math.min(1,t/0.75));
  const sd=Math.sign(new V3().copy(a.from).sub(st.pos).dot(a.side))||1;
  _c.copy(a.gate).addScaledVector(a.side,sd*(main?36:25)).addScaledVector(st.bay,main?4:3).add(_s.set(0,main?10:7,0));
  _b.copy(ship.position).addScaledVector(new V3(0,0,1).applyQuaternion(ship.quaternion),main?30:22).add(_s.set(0,main?9:6,0));
  camera.position.copy(a.camFrom).lerp(_b,Math.min(1,t*3)*(1-k)).lerp(_c,k);
  _u.copy(ship.position).lerp(a.x.bayPos,0.1+0.25*k);_m.lookAt(camera.position,_u,UP);_q.setFromRotationMatrix(_m);camera.quaternion.slerp(_q,1-Math.exp(-dt*6));
  camera.fov=70-14*k;camera.updateProjectionMatrix();};
// plus de faisceau tracteur pendant l'accostage
const _fx=fxTick;fxTick=function(dt,run){_fx(dt,run);if(state==='dockanim'&&typeof beam!=='undefined')beam.visible=false;};
})();
