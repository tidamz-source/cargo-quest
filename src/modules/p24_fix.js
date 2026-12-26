/* ================= CORRECTIFS : bouton contextuel, pirates, abandon ================= */
// --- accostage : si on touche le bouton trop vite, on freine et l'accostage se fait tout seul
let dockWant=0;
const _ctxA2=ctxAction;ctxAction=function(){const s0=state;_ctxA2();if(s0==='fly'&&state==='fly'){const nb=nearBay();if(nb&&nb.d<140&&!P.justUndocked)dockWant=6;}};
// --- colis : récupération automatique au passage tout près
setInterval(()=>{if(state!=='fly')return;
  if(dockWant>0){dockWant-=0.2;const nb=nearBay();if(nb&&nb.d<140&&!P.justUndocked){P.throttle=0;P.boosting=false;if(P.speed<30){dockWant=0;startDockAnim(nb.x);}}else dockWant=0;}
  for(const m of P.missions){if(m.type!=='recup'||m.stage==='deliver'||m.zsys!==P.sys||!m.box)continue;if(ship.position.distanceTo(new V3(...m.box))<22){ctxExtra();break;}}},200);
// bouton plus grand et toujours au-dessus des commandes tactiles
(()=>{const st=document.createElement('style');st.textContent='#ctx{z-index:30;min-height:48px;touch-action:none}body.touch #ctx{min-width:200px;font-size:18px}';document.head.appendChild(st);})();

// --- pirates : vitesse calée sur la tienne, et combats devant toi plutôt que dans ton dos
const _spP2=spawnPirate;spawnPirate=function(kind){_spP2(kind);const e=enemies[enemies.length-1];if(!e)return;
  const f=new V3(0,0,-1).applyQuaternion(ship.quaternion);f.y*=0.3;f.normalize();f.applyAxisAngle(UP,rnd(-0.9,0.9));
  e.root.position.copy(ship.position).addScaledVector(f,rnd(340,430)).add(new V3(0,rnd(-25,25),0));lookFrom(e.root,e.root.position,ship.position);if(e.marker)e.marker.pos=e.root.position;e.side=Math.random()<0.5?-1:1;};
const _ef=new V3(),_es=new V3(),_ea=new V3();
updEnemies=function(dt){const vmax=Math.max(60,maxSpd());
  _ef.set(0,0,-1).applyQuaternion(ship.quaternion);_es.set(1,0,0).applyQuaternion(ship.quaternion);
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],p=e.root.position;_v.copy(ship.position).sub(p);const d=_v.length();
    let aim=ship.position,spd=60,turn=1.3;
    if(e.state==='leave'){aim=_v2.copy(p).multiplyScalar(2).sub(ship.position);spd=95;e.leave+=dt;if(e.leave>7||d>900){removeEnemy(e);continue;}}
    else if(e.kind==='fight'){const k=Math.min(1.08,e.spdK||1),side=e.side||1,pv=Math.max(15,P.speed);
      const front=-_v.dot(_ef)/Math.max(1,d);// >0 : le pirate est devant toi
      const decoy=window.DECOY&&DECOY.t>0&&DECOY.p.distanceTo(p)<420;
      // point d'ancrage devant le joueur, décalé sur le côté : le pirate repasse toujours dans ton champ de vision
      _ea.copy(ship.position).addScaledVector(_ef,e.arch==='tireur'?210:150).addScaledVector(_es,side*(55+30*Math.sin(T*0.6+(e.ph||0)))).y+=Math.sin(T*0.9+(e.ph||0))*14;
      if(decoy){aim=_v2.copy(DECOY.p);spd=vmax*0.8;}
      else if(d>340){aim=_v2.copy(ship.position).addScaledVector(vel,d/170);spd=vmax*1.08;}
      else if(front<0.15){aim=_v2.copy(_ea).addScaledVector(_es,side*70);spd=Math.min(vmax*1.12,pv+35);}// derrière : il te double par le côté
      else{aim=_v2.copy(ship.position).addScaledVector(vel,d/200);
        if(d<110){_e.set(0,1,0).cross(_v).normalize();_v2.addScaledVector(_e,Math.sin(T*1.4+(e.ph||0))*16);}
        spd=Math.min(vmax*0.75,pv*0.7+(d>120?28:12));if(d<55){aim=_v2.copy(_ea);spd=Math.min(vmax*0.85,pv+20);}}// trop près : il dégage devant toi
      if(e.arch==='chargeur')spd*=1.08;else if(e.arch==='tireur'&&d<200&&front>0.15){aim=_v2.copy(_ea);spd=Math.min(vmax*0.6,pv+10);}
      spd*=k;turn=1.35*k;e.cd-=dt;let rng=170,tol=0.22,cdK=1,dK=1;
      if(e.arch==='tireur'){rng=280;tol=0.12;cdK=1.7;dK=1.45;}else if(e.arch==='chargeur'){rng=130;cdK=0.8;dK=0.85;}else if(e.arch==='saboteur')rng=150;
      if(front<-0.3)cdK*=1.8;// tirs dans le dos plus rares
      if(d<rng){_f.set(0,0,-1).applyQuaternion(e.root.quaternion);if(_f.angleTo(_v)<tol&&e.cd<=0){_e.set(0,0,-3.5).applyQuaternion(e.root.quaternion).add(p);_v2.set(0,0,-1).applyQuaternion(e.root.quaternion).multiplyScalar(e.speed);const bb=shoot(_e,e.root.quaternion,_v2,'e',(e.dmg||7)*dK);if(bb)bb.sab=e.arch==='saboteur';e.cd=rnd(0.55,1.05)*cdK/(e.rof||1);sfx.elaser();}}}
    else{spd=Math.min(74,vmax*0.95);
      if(e.state==='chase'&&d<50){e.state='demand';e.timer=10;e.demand=e.recov&&P.debt?Math.min(P.debt.inst,Math.max(50,P.credits)):r10(150+P.credits*0.12);showComms(e);sfx.alert();if(window.racketDialog)racketDialog(e);}
      else if(e.state==='demand'){if(!sheetOpen)e.timer-=dt;if(d>150){e.lost+=dt;if(e.lost>1.5){toast('Racketteur semé !','good');e.state='leave';hideComms();}}else e.lost=0;
        if(e.state==='demand'&&e.timer<=0){if(d<130)steal();e.state='leave';hideComms();}}}
    _mL.lookAt(p,aim,UP);_q.setFromRotationMatrix(_mL);e.root.quaternion.rotateTowards(_q,turn*dt);
    e.speed+=(spd-e.speed)*Math.min(1,dt*1.5);_f.set(0,0,-1).applyQuaternion(e.root.quaternion);p.addScaledVector(_f,e.speed*dt);
    _e.set(0,0.3,2.9).applyQuaternion(e.root.quaternion).add(p);emit(_e.x,_e.y,_e.z,-_f.x*8,-_f.y*8,-_f.z*8,e.kind==='fight'?0xff4d4d:0xc8ff6b,0.5,0.3);
    if(e.hp<=0){killEnemy(e);continue;}
    if(d>1600)removeEnemy(e);}};

// --- abandon : quêtes secondaires abandonnables, quête principale protégée, confirmation en deux appuis
const _abX=abandon;let abArm=null;abandon=function(id){const m=P.missions.find(x=>x.id===id);if(!m)return;
  if(m.qs!=null||m.type==='quest'){toast('Mission de la quête principale : elle ne peut pas être abandonnée','bad');return;}
  const btn=document.querySelector(`[data-act=abandon][data-id="${id}"]`);
  if(abArm!==id){abArm=id;if(btn){btn.textContent='Confirmer l\'abandon';btn.classList.add('arm');}setTimeout(()=>{if(abArm===id){abArm=null;if(btn&&btn.isConnected){btn.textContent='Abandonner';btn.classList.remove('arm');}}},3500);return;}
  abArm=null;
  if(m.sq){P.missions=P.missions.filter(x=>x!==m);if(P.tracked===id)P.tracked=P.missions[0]?P.missions[0].id:null;toast(`Quête mise de côté : retourne voir ${CHARS[m.sq].name} pour la reprendre`);renderDock();return;}
  _abX(id);if(P.missions.includes(m)){P.missions=P.missions.filter(x=>x!==m);if(P.tracked===id)P.tracked=P.missions[0]?P.missions[0].id:null;toast('Mission abandonnée');renderDock();}};
const _adrF=afterDockRender;afterDockRender=function(){_adrF();
  document.querySelectorAll('#dockbox [data-act=abandon]').forEach(b=>{const m=P.missions.find(x=>x.id===+b.dataset.id);if(m&&(m.qs!=null||m.type==='quest')){const t=document.createElement('span');t.className='tag t-quest';t.textContent='Quête principale';b.replaceWith(t);}});};
(()=>{const st=document.createElement('style');st.textContent='[data-act=abandon].arm{background:rgba(255,77,94,.2)!important;color:#fff!important;box-shadow:inset 0 0 0 1px #ff4d5e!important}';document.head.appendChild(st);})();
