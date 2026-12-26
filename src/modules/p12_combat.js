/* ================= COMBAT : surchauffe, armes secondaires, archétypes pirates ================= */
const WEP={missile:{n:'Missiles',max:8,price:90,col:0xff7a1a},mine:{n:'Mines',max:6,price:60,col:0xffd36b},leurre:{n:'Leurres',max:4,price:50,col:0x9ff3ff}};
const WEPK=Object.keys(WEP);
function ensureCombat(){if(!P.ammo)P.ammo={missile:4,mine:3,leurre:2};if(!P.wep)P.wep='missile';if(P.heat==null)P.heat=0;}
ensureCombat();
// ---- surchauffe du laser
let heatHold=0;
function heatBlock(){return !!P.ovh;}
function heatAdd(){ensureCombat();P.heat=Math.min(100,P.heat+5.5/(1+MS('laser')*0.15));heatHold=0.35;if(P.heat>=100&&!P.ovh){P.ovh=true;toast('Laser en surchauffe : attends qu\'il refroidisse','bad');beep(300,120,0.35,'sawtooth',0.05);}}
window.heatBlock=heatBlock;window.heatAdd=heatAdd;
// ---- HUD armes
{const w=document.createElement('div');w.id='wep';w.className='panel';w.innerHTML='<div class="wrow"><span>Laser</span><div class="bar heat"><i id="wHeat"></i></div></div><div class="wrow"><b id="wName"></b><span id="wAmmo"></span></div><div class="hint" id="wHint">X tirer · C changer d\'arme</div>';$('#hud').appendChild(w);
 const tb2=$('#tbtns');if(tb2){for(const [t,l] of[['alt','Arme'],['cyc','⇄']]){const b=document.createElement('button');b.className='tb '+(t==='alt'?'alt':'cyc');b.dataset.t=t;b.textContent=l;tb2.appendChild(b);
   const on=e=>{e.preventDefault();ac();tb[t]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId);}catch(_){}},off=()=>{tb[t]=false;b.classList.remove('on');};
   b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);}}}
function updWepHud(){ensureCombat();const h=$('#wHeat');if(!h)return;h.style.width=P.heat+'%';h.parentNode.classList.toggle('ovh',!!P.ovh);const W=WEP[P.wep];$('#wName').textContent=W.n;$('#wAmmo').textContent=P.ammo[P.wep]+' / '+W.max;$('#wName').style.color='#'+W.col.toString(16).padStart(6,'0');
  $('#wHint').textContent=TOUCH?'Arme · ⇄ changer':(GP.on?'L3 tirer · croix ◄ ► changer':'X tirer · C changer d\'arme');}
// ---- projectiles secondaires
const SEC=[];const _sq=new THREE.Quaternion(),_sv=new V3(),_sw=new V3();
const missileGeo=new THREE.ConeGeometry(0.35,1.8,8);missileGeo.rotateX(-Math.PI/2);
function nearestEnemyAhead(){let best=null,bs=1e9;_sv.set(0,0,-1).applyQuaternion(ship.quaternion);for(const e of enemies){if(e.state==='leave')continue;_sw.copy(e.root.position).sub(ship.position);const d=_sw.length();if(d>650)continue;const a=_sv.angleTo(_sw);const sc=d*(1+a*3);if(a<1.1&&sc<bs){bs=sc;best=e;}}return best;}
function fireSecondary(){ensureCombat();const k=P.wep;if(P.ammo[k]<=0){toast(`Plus de ${WEP[k].n.toLowerCase()} : recharge en station (Atelier)`,'bad');beep(200,180,0.12,'square',0.03);return;}
  P.ammo[k]--;const len=PS.body.userData.len||7;
  if(k==='missile'){const m=new THREE.Mesh(missileGeo,new THREE.MeshBasicMaterial({color:0xffe0b0}));m.position.copy(ship.position).add(_sv.set(0,-0.6,-len*0.4).applyQuaternion(ship.quaternion));m.quaternion.copy(ship.quaternion);scene.add(m);
    const tg=nearestEnemyAhead();SEC.push({k,m,v:new V3(0,0,-1).applyQuaternion(ship.quaternion).multiplyScalar(P.speed+60),tg,life:6,arm:0.15});beep(260,900,0.35,'sawtooth',0.05);if(!tg)toast('Missile tiré sans cible verrouillée');}
  else if(k==='mine'){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,0),toon(0x3a3f48));g.add(b);for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(0.25,0.9,5),toon(0x8a909a));const d=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][i];s.position.set(d[0]*1.1,d[1]*1.1,d[2]*1.1);s.lookAt(d[0]*5,d[1]*5,d[2]*5);s.rotateX(Math.PI/2);g.add(s);}
    const l=new THREE.Mesh(new THREE.SphereGeometry(0.4,8,6),new THREE.MeshBasicMaterial({color:0xff3b4a}));g.add(l);g.position.copy(ship.position).add(_sv.set(0,0,len*0.7).applyQuaternion(ship.quaternion));scene.add(g);
    SEC.push({k,m:g,light:l,v:vel.clone().multiplyScalar(0.15),life:60,arm:1.2});beep(140,90,0.2,'square',0.05);}
  else{const p=ship.position.clone().add(_sv.set(0,0,len*0.6).applyQuaternion(ship.quaternion));window.DECOY={p,t:4.5,v:vel.clone().multiplyScalar(0.3).add(_sw.set(rnd(-6,6),rnd(-3,6),rnd(-6,6)))};
    flashAt(p,0x9ff3ff,14,0.4);beep(1600,400,0.4,'triangle',0.04);toast('Leurre largué : les pirates le prennent pour cible');}
  updWepHud();}
function boomAt(p,dmg,R,col){flashAt(p,0xffffff,10,0.12);flashAt(p,col||0xff9a3a,16,0.35);fireball(p,0xffe066,3.5,0.45);fireball(p,0xff6a1a,5,0.6,0.05);ringAt(p,0xffd08a,10,0.45);sfx.boom();
  for(const e of enemies.slice()){const d=e.root.position.distanceTo(p);if(d<R){const k=dmg*(1-0.5*d/R);e.hp-=k;fxHit(e.root.position.clone(),e,Math.round(k*10)/10);if(e.marker)e.marker.el.style.setProperty('--hp',Math.max(0,e.hp/(e.hpMax||1))*100+'%');
      if(e.kind==='racket'&&e.state!=='leave'){e.kind='fight';e.state='chase';if(comms===e)hideComms();}if(e.hp<=0)killEnemy(e);}}
  const dp=ship.position.distanceTo(p);if(dp<R*0.6)hurt(dmg*0.4,'mine');else if(dp<120)shake=Math.min(1.2,shake+0.3);}
function updSecondary(dt){
  for(let i=SEC.length-1;i>=0;i--){const s=SEC[i];s.life-=dt;s.arm-=dt;let dead=s.life<=0;
    if(s.k==='missile'){if(s.tg&&!enemies.includes(s.tg))s.tg=null;if(s.tg){_sv.copy(s.tg.root.position).sub(s.m.position).normalize();_sw.copy(s.v).normalize().lerp(_sv,Math.min(1,dt*3.2)).normalize();s.v.copy(_sw).multiplyScalar(Math.min(210,s.v.length()+dt*120));}
      s.m.position.addScaledVector(s.v,dt);s.m.quaternion.setFromUnitVectors(new V3(0,0,-1),_sw.copy(s.v).normalize());
      puff(s.m.position,_sv.copy(s.v).multiplyScalar(-0.05),0.7,0.8,0.55);emit(s.m.position.x,s.m.position.y,s.m.position.z,-s.v.x*0.1,-s.v.y*0.1,-s.v.z*0.1,0xffb347,0.5,0.18);
      if(s.arm<=0)for(const e of enemies){if(e.root.position.distanceTo(s.m.position)<5.5){boomAt(s.m.position.clone(),9,14,0xff7a1a);dead=true;break;}}
      if(!dead)for(const a of asts){if(a.alive&&a.p.distanceTo(s.m.position)<a.r){boomAt(s.m.position.clone(),9,14);dead=true;break;}}}
    else if(s.k==='mine'){s.m.position.addScaledVector(s.v,dt);s.m.rotation.y+=dt*0.8;s.m.rotation.x+=dt*0.4;s.light.visible=s.arm>0?Math.sin(T*20)>0:Math.sin(T*6)>-0.2;
      if(s.arm<=0)for(const e of enemies){if(e.root.position.distanceTo(s.m.position)<11){boomAt(s.m.position.clone(),12,20,0xffd36b);dead=true;break;}}}
    if(dead){scene.remove(s.m);SEC.splice(i,1);}}
  const D=window.DECOY;if(D&&D.t>0){D.t-=dt;D.p.addScaledVector(D.v,dt);if(Math.random()<0.8)emit(D.p.x,D.p.y,D.p.z,rnd(-5,5),rnd(-5,5),rnd(-5,5),pick([0x9ff3ff,0xffffff]),rnd(0.4,0.8),0.4);if(Math.random()<0.25)flashAt(D.p,0x9ff3ff,rnd(5,9),0.15);}}
// ---- archétypes de pirates
const ARCH={chargeur:{n:'Chargeur',hp:0.9,spd:1.15,col:'#ff7a1a'},tireur:{n:'Tireur',hp:0.85,spd:1,col:'#c66bff'},saboteur:{n:'Saboteur',hp:1,spd:1.05,col:'#6bffd8'}};
const _spawnP=spawnPirate;spawnPirate=function(kind){_spawnP(kind);const e=enemies[enemies.length-1];if(!e||kind!=='fight')return;const a=pick(['chargeur','chargeur','tireur','saboteur']);e.arch=a;const A=ARCH[a];
  e.hp=e.hpMax=Math.round(e.hpMax*A.hp);e.spdK=(e.spdK||1)*A.spd;try{const lab=e.marker.el.querySelector('.lab');lab.childNodes[0].textContent=`Pirate · ${A.n} `;e.marker.el.style.setProperty('--mc',A.col);}catch(_){}};
// moteurs touchés par un saboteur
const _hurt2=hurt;hurt=function(n,src){_hurt2(n,src);if(src==='sab'&&P.hull>0){if(!(P.engHit>0))toast('Moteurs touchés : vitesse réduite quelques secondes','bad');P.engHit=6;}};
// ---- boucle
let altWas=false,cycWas=false,padAltWas=false,padCycWas=0;
function cycleWep(d){const i=WEPK.indexOf(P.wep);P.wep=WEPK[(i+d+WEPK.length)%WEPK.length];sfx.click();updWepHud();}
addEventListener('keydown',e=>{if(state!=='fly'||e.repeat||mapOpen||helpOpen)return;if(e.code==='KeyX')fireSecondary();else if(e.code==='KeyC')cycleWep(1);});
function combatTick(dt){ensureCombat();
  if(heatHold>0)heatHold-=dt;else P.heat=Math.max(0,P.heat-dt*(P.ovh?34:46));if(P.ovh&&P.heat<30){P.ovh=false;beep(600,900,0.12,'triangle',0.04);}
  if(state==='fly'){if(tb.alt&&!altWas)fireSecondary();if(tb.cyc&&!cycWas)cycleWep(1);
    const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;if(gp){const a=!!(gp.buttons[10]&&gp.buttons[10].pressed||gp.buttons[12]&&gp.buttons[12].pressed);if(a&&!padAltWas)fireSecondary();padAltWas=a;
      const c=gp.buttons[15]&&gp.buttons[15].pressed?1:gp.buttons[14]&&gp.buttons[14].pressed?-1:0;if(c&&c!==padCycWas)cycleWep(c);padCycWas=c;}}
  altWas=!!tb.alt;cycWas=!!tb.cyc;
  if(P.engHit>0){P.engHit-=dt;if(state==='fly'){P.speed=Math.min(P.speed,maxSpd()*0.62);P.boosting=false;if(Math.random()<0.5){_sv.set(rnd(-0.5,0.5),0,(PS.body.userData.len||7)*0.5).applyQuaternion(ship.quaternion).add(ship.position);emit(_sv.x,_sv.y,_sv.z,rnd(-4,4),rnd(-4,4),rnd(-4,4),pick([0x6bffd8,0xffffff]),0.35,0.25);}}}
  updSecondary(dt);}
let wepHudT=0;
const _fxTick1=fxTick;window.fxTick=fxTick=function(dt,run){_fxTick1(dt,run);if(run&&(state==='fly'||state==='jump'))combatTick(dt);wepHudT-=dt;if(wepHudT<=0){wepHudT=0.15;updWepHud();}};
// nettoyage au saut / à l'accostage
const _ldS=loadSystem;loadSystem=function(sid){for(const s of SEC)scene.remove(s.m);SEC.length=0;window.DECOY=null;_ldS(sid);};
// ---- recharge en station (Atelier · Services)
function ammoCost(){ensureCombat();return WEPK.reduce((a,k)=>a+(WEP[k].max-P.ammo[k])*WEP[k].price,0);}
function ammoHTML(){const c=ammoCost();return `<article class="card"><div><b>Munitions</b><p class="sub">${WEPK.map(k=>`${WEP[k].n} ${P.ammo[k]}/${WEP[k].max}`).join(' · ')} · X pour tirer, C pour changer</p></div><div class="right"><button class="btn sm" data-act="ammo" ${c?'':'disabled'}>${c?`Recharger · ${fmt(c)} cr`:'Plein fait'}</button></div></article>`;}
const _shopTabC=shopTab;shopTab=function(){let h=_shopTabC();const i=h.indexOf('<h3>Services</h3>');return i>=0?h.slice(0,i+17)+ammoHTML()+h.slice(i+17):h+'<h3>Services</h3>'+ammoHTML();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="ammo"]');if(!b)return;e.stopPropagation();ensureCombat();let c=ammoCost();
  if(P.credits<c){for(const k of WEPK)while(P.ammo[k]<WEP[k].max&&P.credits>=WEP[k].price){P.credits-=WEP[k].price;P.ammo[k]++;}toast('Recharge partielle : crédits insuffisants','bad');}else{P.credits-=c;for(const k of WEPK)P.ammo[k]=WEP[k].max;toast('Munitions rechargées','good');}sfx.cash();renderDock();},true);
