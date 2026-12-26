/* ================= LOT 2 : lisibilité, verrouillage, nouveaux ennemis, fuir ou négocier ================= */
(()=>{const st=document.createElement('style');st.textContent=`
#threat{position:fixed;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:6}
#threat i{position:absolute;left:-70px;top:-70px;width:140px;height:140px;border-radius:50%;border:5px solid transparent;border-top-color:#ff4d5e;filter:drop-shadow(0 0 6px #ff4d5e);transition:opacity .25s;opacity:0}
.mk.locked .dia{outline:2px solid #ff4d5e;outline-offset:6px;animation:lockp 1s infinite}
@keyframes lockp{50%{outline-offset:10px}}
#lockbox{position:fixed;left:50%;top:calc(50% + 58px);transform:translateX(-50%);pointer-events:none;z-index:6;font:600 13px 'Chakra Petch',Barlow;color:#ffd0d5;text-align:center;text-shadow:0 1px 3px #000}
#lockbox i{display:block;width:120px;height:5px;margin:3px auto 0;background:rgba(0,0,0,.5)}#lockbox i b{display:block;height:100%;background:#ff4d5e}
#flee{position:fixed;right:calc(16px + var(--sr));top:calc(110px + var(--st));display:flex;flex-direction:column;gap:6px;z-index:7;transition:opacity .3s}
#flee button{min-height:44px;padding:0 14px;font:600 14px 'Chakra Petch',Barlow;background:rgba(10,12,18,.82);color:#e9ecef;border:1px solid #3a3f48;cursor:pointer;text-align:left}
#flee button.em{border-color:#ff4d5e;color:#ffd0d5}#flee button.jt{border-color:#f2b632;color:#ffe2a6}#flee button:disabled{opacity:.4}
#flee small{display:block;font:500 11px Barlow;color:#9aa3ae}
body.hcalm #flee{opacity:0;pointer-events:none}`;document.head.appendChild(st);
  const t=document.createElement('div');t.id='threat';for(let i=0;i<6;i++)t.appendChild(document.createElement('i'));document.body.appendChild(t);
  const l=document.createElement('div');l.id='lockbox';l.className='hidden';document.body.appendChild(l);
  const f=document.createElement('div');f.id='flee';f.style.display='none';f.innerHTML=`<button class="em" data-f="emj">Saut d'urgence <small>J · carburant ×1,5</small></button><button class="jt" data-f="jet">Larguer la cargaison <small>L · 30 % des marchandises</small></button>`;document.body.appendChild(f);
  f.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();b.dataset.f==='emj'?emergencyJump():jettison();});})();

// ---------- indicateur de menace autour du réticule ----------
const THR=[];const _tv=new V3();
function threatFrom(pos,k){_tv.copy(pos).project(camera);let x=_tv.x,y=_tv.y;if(_tv.z>1){x=-x;y=-y;}const onScreen=_tv.z<1&&Math.abs(x)<0.85&&Math.abs(y)<0.85;if(onScreen&&!k)return;
  const a=Math.atan2(-y,x);let s=THR.find(t=>Math.abs(t.a-a)<0.35);if(!s){s={a,t:0};THR.push(s);if(THR.length>6)THR.shift();}s.a=a;s.t=Math.max(s.t,k?1.6:1.1);}
function threatTick(dt){const els=$('#threat').children;for(let i=THR.length-1;i>=0;i--){THR[i].t-=dt;if(THR[i].t<=0)THR.splice(i,1);}
  for(let i=0;i<els.length;i++){const s=THR[i];if(!s||state!=='fly'){els[i].style.opacity=0;continue;}els[i].style.opacity=Math.min(1,s.t);els[i].style.transform=`rotate(${(s.a*180/Math.PI)+90}deg)`;}}
const _shootT=shoot;shoot=function(pos,quat,v,owner,dmg){const b=_shootT(pos,quat,v,owner,dmg);
  if(b&&owner==='e'&&state==='fly'&&pos.distanceTo(ship.position)<420)threatFrom(pos,0);
  if(b&&owner==='p'&&LOCK.e&&enemies.includes(LOCK.e)){const tp=LOCK.e.root.position,d=tp.distanceTo(pos),lead=_tv.copy(tp).addScaledVector(LOCK.e.vel||_tv.set(0,0,0),0);
    const fwd=new V3(0,0,-1).applyQuaternion(quat),to=new V3().copy(tp).sub(pos);const tt=d/240;_f.set(0,0,-1).applyQuaternion(LOCK.e.root.quaternion);to.addScaledVector(_f,(LOCK.e.speed||0)*tt).normalize();
    if(fwd.angleTo(to)<0.22){b.vel.copy(to).multiplyScalar(240).add(v);b.mesh.lookAt(b.mesh.position.clone().add(to));}}
  return b;};
const _hurtT=hurt;hurt=function(n,src){_hurtT(n,src);let best=null,bd=1e9;for(const e of enemies){const d=e.root.position.distanceTo(ship.position);if(d<bd){bd=d;best=e;}}if(best&&bd<450)threatFrom(best.root.position,1);};

// ---------- verrouillage de cible (toucher / clic sur un ennemi) ----------
const LOCK={e:null};
function setLock(e){if(LOCK.e&&LOCK.e.marker)LOCK.e.marker.el.classList.remove('locked');LOCK.e=e;if(e&&e.marker)e.marker.el.classList.add('locked');$('#lockbox').classList.toggle('hidden',!e);if(e){sfx.click&&sfx.click();}}
function lockAt(cx,cy){let best=null,bd=80;for(const e of enemies){_tv.copy(e.root.position).project(camera);if(_tv.z>1)continue;const sx=(_tv.x*0.5+0.5)*innerWidth,sy=(-_tv.y*0.5+0.5)*innerHeight,d=Math.hypot(sx-cx,sy-cy);if(d<bd){bd=d;best=e;}}
  if(best){setLock(best===LOCK.e?null:best);return true;}return false;}
document.addEventListener('pointerdown',e=>{if(state!=='fly'||!enemies.length)return;if(e.target.closest('button,.panel,#stick,#tbtns,#flee,.overlay,#ctx'))return;if(lockAt(e.clientX,e.clientY)){e.preventDefault();}},{capture:true});
addEventListener('keydown',e=>{if(state!=='fly')return;if(e.code==='KeyT'){let best=null,bd=1e9;_f.set(0,0,-1).applyQuaternion(ship.quaternion);for(const en of enemies){const to=en.root.position.clone().sub(ship.position);const sc=to.length()*(1.5-_f.dot(to.normalize()));if(sc<bd){bd=sc;best=en;}}setLock(best);}
  else if(e.code==='KeyJ')emergencyJump();else if(e.code==='KeyL')jettison();});
function lockTick(){if(LOCK.e&&!enemies.includes(LOCK.e))setLock(null);const lb=$('#lockbox');if(!LOCK.e||state!=='fly'){lb.classList.add('hidden');return;}lb.classList.remove('hidden');const e=LOCK.e,d=Math.round(e.root.position.distanceTo(ship.position));
  lb.innerHTML=`Cible verrouillée · ${esc(e.lockName||(e.arch?'Pirate · '+e.arch:'Pirate'))} · ${d} u<i><b style="width:${Math.max(0,e.hp/(e.hpMax||1))*100}%"></b></i>`;}

// ---------- nouveaux ennemis ----------
function mkEnemy(root,body,o,label){const e=Object.assign({root,body,kind:'fight',hp:10,hpMax:10,dmg:6,rof:1.2,spdK:1,ph:rnd(0,6),speed:50,cd:rnd(1,2),state:'chase',timer:0,lost:0,leave:0,demand:0},o);
  e.marker=addMarker(root.position,label,'enemy',null);scene.add(root);enemies.push(e);return e;}
function frontPoint(dist,spread){const f=new V3(0,0,-1).applyQuaternion(ship.quaternion);f.y*=0.3;f.normalize().applyAxisAngle(UP,rnd(-spread,spread));return ship.position.clone().addScaledVector(f,dist);}
function spawnSwarm(n){const lv=window.pilotLvl?pilotLvl():1,c=frontPoint(rnd(320,400),0.8);
  const bm=toon(0x2b2f38,0x0a0306),em=new THREE.MeshBasicMaterial({color:0xff4d5e});
  for(let i=0;i<n;i++){const root=new THREE.Group(),body=new THREE.Group();const core=new THREE.Mesh(new THREE.OctahedronGeometry(1.4,0),bm);core.scale.set(1,0.6,1.5);body.add(core);
    for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(2.6,0.12,0.8),bm);w.position.x=s*1.2;body.add(w);}const eye=new THREE.Mesh(new THREE.SphereGeometry(0.4,6,4),em);eye.position.z=-1.6;body.add(eye);
    root.add(body);root.position.copy(c).add(new V3(rnd(-25,25),rnd(-12,12),rnd(-25,25)));lookFrom(root,root.position,ship.position);
    const hp=Math.round(4*(1+lv*0.06));mkEnemy(root,body,{hp,hpMax:hp,dmg:3+Math.floor(lv/4),rof:1.8,spdK:1.05,arch:'essaim',lockName:'Drone d\'essaim'},'Drone');}
  toast(`Essaim de ${n} drones pirates en approche !`,'bad');sfx.alert();}
function spawnCruiser(){const lv=window.pilotLvl?pilotLvl():1,root=new THREE.Group();let body;try{body=makeShipModel('bastion',666);}catch(_){body=new THREE.Mesh(new THREE.BoxGeometry(6,3,14),toon(0x553040));}
  root.add(body);root.position.copy(frontPoint(rnd(420,500),0.5));lookFrom(root,root.position,ship.position);
  const tm=toon(0x3a3f48,0x0a0a0a),tl=new THREE.MeshBasicMaterial({color:0xff4d5e}),turrets=[];
  for(const [x,y,z] of[[-2,1.2,-1.3],[2,1.2,-1.3],[0,1.4,2.6]]){const t=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.4,1,8),tm);t.add(base);const gun=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.4,3),tm);gun.position.set(0,0.4,-1.4);t.add(gun);const l=new THREE.Mesh(new THREE.SphereGeometry(0.3,6,4),tl);l.position.set(0,0.8,0);t.add(l);t.position.set(x,y,z);t.scale.setScalar(0.45);root.add(t);turrets.push(t);}
  const hp=Math.round(90*(1+lv*0.1));root.scale.setScalar(2.3);const e=mkEnemy(root,body,{hp,hpMax:hp,dmg:7+Math.floor(lv/3),rof:0.6,spdK:0.42,arch:'croiseur',baseS:2.3,turrets,tcd:2,lockName:'Croiseur pirate'},'Croiseur pirate');
  e.marker.el.style.setProperty('--mc','#ff4d5e');toast('Un croiseur pirate à tourelles barre la zone !','bad');sfx.alert();return e;}
const _updE2=updEnemies;updEnemies=function(dt){_updE2(dt);
  for(const e of enemies){if(e.arch!=='croiseur'||!e.turrets)continue;const d=e.root.position.distanceTo(ship.position);e.tcd-=dt;
    if(d<140){const aw=e.root.position.clone().sub(ship.position).normalize();e.root.position.addScaledVector(aw,(140-d)*dt*1.2);}
    for(const t of e.turrets){const wp=t.getWorldPosition(new V3());t.lookAt(ship.position);}
    if(d<360&&e.tcd<=0&&state==='fly'){e.tcd=rnd(0.9,1.5);const t=pick(e.turrets),wp=t.getWorldPosition(new V3()),to=ship.position.clone().addScaledVector(vel,d/150).sub(wp).normalize();
      const q=new THREE.Quaternion().setFromUnitVectors(new V3(0,0,-1),to);shoot(wp.addScaledVector(to,2),q,new V3(),'e',e.dmg);sfx.elaser&&sfx.elaser();}}
  for(const e of enemies)if(e.arch==='essaim'){e.body.rotation.z=Math.sin(T*4+e.ph)*0.5;}};
// mines dérivantes
const MINES=[];const mineGeo=new THREE.IcosahedronGeometry(1.6,0),spikeGeo=new THREE.ConeGeometry(0.3,1.4,4);
function spawnMines(n,center,spread){const mm=toon(0x3a3238,0x0a0204),lm=new THREE.MeshBasicMaterial({color:0xff2b3a});
  for(let i=0;i<n;i++){const g=new THREE.Group();g.add(new THREE.Mesh(mineGeo,mm));for(let k=0;k<6;k++){const s=new THREE.Mesh(spikeGeo,mm);const d=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][k];s.position.set(d[0]*1.6,d[1]*1.6,d[2]*1.6);s.lookAt(d[0]*5,d[1]*5,d[2]*5);s.rotateX(Math.PI/2);g.add(s);}
    const l=new THREE.Mesh(new THREE.SphereGeometry(0.45,6,4),lm.clone());l.position.y=1.9;g.add(l);
    g.position.copy(center).add(new V3(rnd(-1,1),rnd(-0.3,0.3),rnd(-1,1)).multiplyScalar(spread));world.add(g);MINES.push({g,l,arm:0,ph:rnd(0,6),drift:new V3(rnd(-1,1),rnd(-0.3,0.3),rnd(-1,1)).multiplyScalar(1.5)});}}
function mineBoom(m){const p=m.g.getWorldPosition(new V3());burst(p,0xff4d1a,50,34,3.2);burst(p,0xffd27a,24,20,2);sfx.boom();if(p.distanceTo(ship.position)<32&&state==='fly'){hurt(Math.round(16*(1-p.distanceTo(ship.position)/40)+6),'mine');shake=Math.max(shake,0.8);}
  world.remove(m.g);MINES.splice(MINES.indexOf(m),1);}
function minesTick(dt){for(const m of MINES.slice()){m.g.position.addScaledVector(m.drift,dt);m.g.rotation.y+=dt*0.4;const p=m.g.getWorldPosition(_tv),d=p.distanceTo(ship.position);
    if(m.arm>0){m.arm-=dt;m.l.material.color.setHex(Math.sin(T*30)>0?0xffffff:0xff2b3a);if(m.arm<=0){mineBoom(m);continue;}}
    else{m.l.material.color.setHex(Math.sin(T*3+m.ph)>0.6?0xff2b3a:0x400608);if(d<26&&state==='fly'){m.arm=0.9;toast('Mine activée : dégage !','bad');sfx.alert();}}
    for(const b of bullets){if(!b.alive||b.owner!=='p')continue;if(b.mesh.position.distanceTo(p)<3.2){b.alive=false;b.mesh.visible=false;mineBoom(m);break;}}}}
function minesBuild(){MINES.length=0;const s=S[P.sys];if((s.danger||0)<0.25)return;const R=mulberry(400+s.i*17);
  const fields=s.danger>0.6?3:2;for(let f=0;f<fields;f++){const a=R()*6.28,d=300+R()*450;spawnMines(5+Math.floor(R()*4),new V3(Math.cos(a)*d,(R()-0.5)*60,Math.sin(a)*d),45);}}
// apparitions : essaims, croiseurs, embuscades dans les astéroïdes
let foeT=90,ambT=40;
function foeTick(dt){if(state!=='fly'||!SETTINGS.pirates)return;const s=S[P.sys],lv=window.pilotLvl?pilotLvl():1;
  foeT-=dt;if(foeT<=0){foeT=rnd(110,180);if(enemies.length<2&&Math.random()<(s.danger||0)*0.55){if(lv>=4&&Math.random()<0.28)spawnCruiser();else spawnSwarm(lv>=3?5:4);}}
  ambT-=dt;if(ambT<=0){ambT=rnd(25,40);if(asts.length&&enemies.length<2&&(s.danger||0)>=0.25){let near=0;for(const a of asts){if(a.alive&&a.p.distanceToSquared(ship.position)<170*170){near++;if(near>4)break;}}
      if(near>4&&Math.random()<0.4){const n=lv>=5?3:2;for(let i=0;i<n;i++){spawnPirate('fight');const e=enemies[enemies.length-1];if(e){e.root.position.copy(frontPoint(rnd(90,150),0.7));lookFrom(e.root,e.root.position,ship.position);}}
        toast('Embuscade ! Des pirates jaillissent des astéroïdes','bad');}}}}

// ---------- fuir ou négocier ----------
let emjCd=0;
function emergencyJump(){if(state!=='fly')return;if(emjCd>0){toast(`Saut d'urgence en recharge (${Math.ceil(emjCd)} s)`,'bad');return;}
  const cost=Math.ceil(jf()*1.5);if(P.fuel<cost){toast(`Pas assez de carburant pour un saut d'urgence (${cost} requis)`,'bad');return;}
  P.fuel-=cost;emjCd=75;let best=null,bs=-1;for(let k=0;k<12;k++){const a=rnd(0,6.28),d=rnd(450,800),p=new V3(Math.cos(a)*d,rnd(-40,40),Math.sin(a)*d);let m=1e9;for(const e of enemies)m=Math.min(m,e.root.position.distanceTo(p));if(m>bs){bs=m;best=p;}}
  burst(ship.position,0x9ad8ff,40,40,2.5);sfx.jump&&sfx.jump();$('#flash').style.opacity=0.8;setTimeout(()=>$('#flash').style.opacity=0,160);
  ship.position.copy(best);vel.multiplyScalar(0.2);P.speed*=0.2;P.hull=Math.max(1,P.hull-Math.round(maxHull()*0.08));
  for(const e of enemies.slice()){if(e.kind==='fight')e.state='leave';}setLock(null);toast(`Saut d'urgence ! −${cost} carburant, coque secouée. Les pirates perdent ta trace.`,'good');}
function jettison(){if(state!=='fly')return;const goods=Object.entries(P.cargo||{}).filter(([g,q])=>q>0);if(!goods.length){toast('Aucune marchandise à larguer','bad');return;}
  let n=0;for(const [g,q] of goods){const d=Math.max(1,Math.round(q*0.3));P.cargo[g]-=d;if(P.cargo[g]<=0)delete P.cargo[g];n+=d;}
  _f.set(0,0,1).applyQuaternion(ship.quaternion);const p=ship.position.clone().addScaledVector(_f,8);for(let i=0;i<Math.min(8,n);i++){const c=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.4,1.4),toon(0xc8641e));c.position.copy(p).add(new V3(rnd(-3,3),rnd(-2,2),rnd(-3,3)));world.add(c);setTimeout(()=>world.remove(c),25000);}
  let calmed=0;for(const e of enemies){if(e.arch==='croiseur')continue;if(e.kind==='racket'||Math.random()<0.7){e.state='leave';if(comms===e)hideComms();calmed++;}}
  toast(calmed?`${n} unités larguées : les pirates se jettent sur le butin`:`${n} unités larguées… mais personne ne mord`,calmed?'good':'bad');if(window.updHud)updHud();}
function fleeTick(dt){emjCd=Math.max(0,emjCd-dt);const f=$('#flee');const on=state==='fly'&&enemies.some(e=>e.state!=='leave'&&e.root.position.distanceTo(ship.position)<450);f.style.display=on?'flex':'none';
  if(on){f.children[0].disabled=emjCd>0;f.children[0].querySelector('small').textContent=emjCd>0?`recharge ${Math.ceil(emjCd)} s`:`J · ${Math.ceil(jf()*1.5)} carburant`;f.children[1].disabled=!Object.values(P.cargo||{}).some(q=>q>0);}}

const _lsC=loadSystem;loadSystem=function(){MINES.length=0;setLock(null);const r=_lsC.apply(this,arguments);try{minesBuild();}catch(e){console.warn(e);}foeT=rnd(80,140);return r;};
const _fxTickC=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickC(dt,run);if(!run||state==='start')return;try{threatTick(dt);lockTick();fleeTick(dt);if(state==='fly'){minesTick(dt);foeTick(dt);}}catch(e){if(!window.__cErr){window.__cErr=1;console.warn(e);}}};
if(world)try{minesBuild();}catch(_){}
