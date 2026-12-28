/* ===== p46 · ESPIONNAGE : prototypes, arbre de recherche, opérations en vol, contrats du Cadastre, confiance =====
   Actif dans la campagne « Hors des cartes » (P.camp==='esp'). */
function espOn(){return !!(P&&P.camp==='esp');}
function espS(){if(!P.esp)P.esp={};const E=P.esp;
  E.proto=E.proto||{camo:0,jam:0,bug:0,grap:0,charge:0};E.res=E.res||{};E.intel=E.intel||0;E.parts=E.parts||0;
  E.trust=E.trust||{mado:50,roy:45,iris:40,nour:25,holm:20};E.opOK=E.opOK||{};E.fails=E.fails||{};E.thr=E.thr||{};E.done=E.done||{};E.ev=E.ev||{};
  E.stats=E.stats||{ops:0,contracts:0};return E;}
const PROTO={
  camo:{name:'Camouflage optique',short:'Camouflage',key:'C',ic:'◐',buy:9000,lv:['','8 s · recharge 30 s','12 s · recharge 22 s','16 s · recharge 15 s'],dur:[0,8,12,16],cd:[0,30,22,15],
    desc:'Ton vaisseau devient presque invisible : les capteurs ne te voient plus le temps de l\'effet.'},
  jam:{name:'Brouilleur de scans',short:'Brouilleur',key:'J',ic:'≋',buy:6000,lv:['','détection ×0,4 · 14 s','détection ×0,25 · 20 s','détection ×0,1 · 28 s'],dur:[0,14,20,28],cd:[0,28,22,16],k:[1,0.4,0.25,0.1],
    desc:'Les capteurs ennemis te repèrent beaucoup plus lentement. Réduit aussi le risque de scan douanier.'},
  bug:{name:'Lanceur de mouchards',short:'Mouchard',ic:'⌖',buy:5000,lv:['','portée 110 u','portée 150 u','portée 200 u'],range:[0,110,150,200],
    desc:'Plante un traceur sur une cible pour écouter ses communications. Nécessaire pour les poses de mouchard.'},
  grap:{name:'Grappin magnétique',short:'Grappin',ic:'⚓',buy:5000,lv:['','portée 70 u','portée 100 u','portée 140 u · remorquage sans perte de vitesse'],range:[0,70,100,140],
    desc:'Arrime une capsule ou un conteneur. Nécessaire pour les extractions.'},
  charge:{name:'Charges de sabotage',short:'Charge',ic:'✸',buy:7000,lv:['','mèche 14 s','mèche 18 s','mèche 22 s · souffle doublé'],fuse:[0,14,18,22],
    desc:'Explosif à retardement à poser sur une cible. Nécessaire pour les sabotages.'}};
const PROTO_FOR={extraction:'grap',mouchard:'bug',sabotage:'charge'};
const PROTO_LVL={grap:1,bug:2,jam:3,camo:4,charge:5};
// arbre de recherche : niveaux 2 et 3 des prototypes + trois aptitudes passives
const RTREE=[
  ...['camo','jam','bug','grap','charge'].flatMap(k=>[
    {id:k+'2',proto:k,lvl:2,name:PROTO[k].short+' II',desc:PROTO[k].lv[2],cost:{intel:4,cr:6000,parts:0},where:'any',plv:PROTO_LVL[k]+3},
    {id:k+'3',proto:k,lvl:3,name:PROTO[k].short+' III',desc:PROTO[k].lv[3],cost:{intel:9,cr:15000,parts:2},where:'sablier',iris:50,plv:PROTO_LVL[k]+7}]),
  {id:'ghost',name:'Signature fantôme',desc:'Rayon de détection des capteurs ennemis −20 %. Moins de pirates sur ta route.',cost:{intel:6,cr:9000,parts:1},where:'any',plv:5},
  {id:'deep',name:'Capteurs profonds',desc:'Les zones de détection ennemies s\'affichent même hors de portée, avec leur rayon exact.',cost:{intel:5,cr:7000,parts:0},where:'any',plv:4},
  {id:'brief',name:'Réseau d\'informateurs',desc:'Contrats du Cadastre mieux payés (+25 %) et un contrat de plus par station.',cost:{intel:8,cr:12000,parts:1},where:'any',plv:6},
  {id:'ghost2',name:'Coque silencieuse',desc:'Rayon de détection encore −15 %, la jauge redescend deux fois plus vite.',cost:{intel:12,cr:22000,parts:3},where:'sablier',iris:60,need:'ghost',plv:10}];
const pLv=k=>espS().proto[k]||0, hasR=id=>!!espS().res[id];
// ---------- confiance ----------
const TRUSTN={mado:'Mado Ferrière',roy:'le Directeur Roy',iris:'Iris Vantal',nour:'Nour',holm:'Dray Holm'};
function trust(k){return espS().trust[k]||0;}
function trustAdd(k,d,why){const E=espS(),o=E.trust[k]||0;E.trust[k]=clamp(o+d,0,100);if(d)toast(`Confiance de ${TRUSTN[k]} ${d>0?'+':'−'}${Math.abs(d)}${why?' · '+why:''}`,d>0?'good':'bad');if(why)logE(`${TRUSTN[k]} : ${why} (confiance ${d>0?'+':''}${d})`);}
function trustTxt(v){return v>=75?'loyal':v>=55?'confiant':v>=35?'prudent':v>=15?'méfiant':'hostile';}
// ---------- opérations : définitions ----------
const OPK={filature:{n:'Filature',ic:'◎',col:0x5ad8ff},infiltration:{n:'Infiltration',ic:'◇',col:0xb04dff},extraction:{n:'Extraction',ic:'⇪',col:0x8fe36b},
  mouchard:{n:'Pose de mouchard',ic:'⌖',col:0xf2b632},sabotage:{n:'Sabotage',ic:'✸',col:0xff7a1a},rdv:{n:'Rendez-vous secret',ic:'◌',col:0xff7ae5}};
window.OPK=OPK;
const OPHELP={filature:'Suis la cible sans t\'approcher à moins de 90 u, et sans la perdre au-delà de 420 u. Quand elle vérifie ses arrières, recule ou passe en camouflage.',
  infiltration:'Atteins le point central sans être repéré par les patrouilles (cercles violets), reste dessus pendant le téléchargement, puis ressors de la zone.',
  extraction:'Rejoins la capsule, ralentis et arrime-la au grappin, puis quitte la zone ou saute vers un autre système. Des intercepteurs arrivent dès l\'arrimage.',
  mouchard:'La cible voit devant elle (cône orange) et tout autour d\'elle de très près (cercle jaune) : arrive par l\'arrière, dans son angle mort, à portée de ton lanceur, tire le mouchard, puis écoute à moins de 650 u : reste dans son sillage, ou au large, au-delà des escorteurs qui tournent autour d\'elle.',
  sabotage:'Pose la charge sur la cible (à moins de 40 u), puis éloigne-toi au-delà de 240 u avant l\'explosion. Les gardes réagissent ensuite.',
  rdv:'Rejoins le point de rendez-vous, arrête-toi et attends le contact sans te faire voir des drones de surveillance.'};
function opReq(op){const r=[],s=op.stars||1,pk=PROTO_FOR[op.kind];
  if(pk&&pLv(pk)<1)r.push(`prototype ${PROTO[pk].name} (atelier du Cadastre, Station Halo · ${fmt(PROTO[pk].buy)} cr)`);
  if(op.kind==='filature'&&maxSpd()<op.spd*1.12)r.push(`vitesse ${Math.ceil(op.spd*1.12)} (toi : ${Math.round(maxSpd())})`);
  if(op.kind==='extraction'&&s>=2&&cabins()<1)r.push('1 cabine pour le transfuge');
  if((op.kind==='extraction'||op.kind==='sabotage')&&s>=3&&armRating()<s*1.6)r.push(`armement ${(s*1.6).toFixed(1).replace('.0','')} (toi : ${armRating()})`);
  if((op.kind==='extraction'||op.kind==='sabotage')&&s>=2&&maxHull()<60+s*30)r.push(`coque ${60+s*30} (toi : ${maxHull()})`);
  return r;}
function opMake(kind,sys,stars,extra){const s=stars||1;return Object.assign({kind,sys,stars:s,zc:zonePoint(sys),spd:[0,26,30,34,38,44][s],n:[0,1,1,2,2,3][s],R:[0,80,85,90,95,105][s],
  wait:6+s,listen:8+s*2,down:3+Math.ceil(s/2)},extra||{});}
// ---------- capacités actives ----------
const AB={camo:{until:0,cd:0},jam:{until:0,cd:0}};
const abOn=k=>flightClock<AB[k].until;
function useAb(k){if(k==='pas'){if(window.pasSheet)pasSheet();return;}if(!espOn()||state!=='fly'||pLv(k)<1)return;const a=AB[k],L=pLv(k),p=PROTO[k];if(flightClock<a.cd){toast(`${p.short} en recharge : ${Math.ceil(a.cd-flightClock)} s`,'bad');return;}
  a.until=flightClock+p.dur[L];a.cd=a.until+p.cd[L];sfx.ok();toast(`${p.short} actif · ${p.dur[L]} s`,'good');if(k==='camo')camoFx(true);abDraw(true);}
let camoMats=null;
function camoFx(on){if(!PS.body)return;if(on){if(camoMats)return;camoMats=[];PS.body.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material;camoMats.push([m,m.transparent,m.opacity,m.depthWrite]);m.transparent=true;m.opacity=0.22;m.depthWrite=false;m.needsUpdate=true;});}
  else if(camoMats){for(const [m,t,op,dw] of camoMats){m.transparent=t;m.opacity=op;m.depthWrite=dw;m.needsUpdate=true;}camoMats=null;}}
function detK(){let k=1;if(hasR('ghost'))k*=0.8;if(hasR('ghost2'))k*=0.85;k*=Math.max(0.5,1-MS('stealth'));return k;}
// ---------- opérations : en vol ----------
const OPR={};const _ftmp=new V3();
window.OPR_LIVE=()=>Object.values(OPR).some(r=>r&&r.op&&r.op.sys===P.sys&&r.phase!=='ok'&&r.phase!=='fail');
window.OPR_RESET=()=>{for(const k of Object.keys(OPR))rtClear(k);};let opHud=null,abBox=null;
function storyOp(s){const E=espS(),q=QS[s];if(!q||!q.op)return null;E.opz=E.opz||{};let o=E.opz[s];if(!o||o.kind!==q.op.kind||o.sys!==q.op.sys){o=E.opz[s]=opMake(q.op.kind,q.op.sys,q.op.stars,{ship:q.op.ship});}return o;}
function opList(){if(!espOn())return [];const L=[],q=qStep();
  if(q&&q.op&&!espS().opOK[P.q.s])L.push({key:'q'+P.q.s,op:storyOp(P.q.s),story:P.q.s,label:qLabel(q)});
  for(const m of P.missions)if(m.op&&!m.killed)L.push({key:'c'+m.id,op:m.op,m,label:m.target});return L;}
function trackedOp(){const tm=tracked();if(!tm)return null;if(tm.op&&!tm.killed)return opList().find(x=>x.m===tm)||null;if(tm.type==='quest')return opList().find(x=>x.story===P.q.s)||null;return null;}
function shipMesh(id,sc){if(!SC[id])id='caboteur';const b=makeShipModel(id,331);const g=new THREE.Group();g.add(b);if(sc)g.scale.setScalar(sc);return g;}
function ringMesh(R,col){const g=new THREE.Mesh(new THREE.RingGeometry(R-1.2,R,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false}));g.rotation.x=-Math.PI/2;g.userData.noGlow=1;return g;}
function podMesh(col){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,4,14),new THREE.MeshPhongMaterial({color:0xd8dde3,shininess:60}));b.rotation.x=Math.PI/2;g.add(b);
  const l=new THREE.Mesh(new THREE.SphereGeometry(0.7,10,8),new THREE.MeshBasicMaterial({color:col}));l.position.set(0,1.5,0);g.add(l);g.userData.l=l;return g;}
function rtClear(k){const r=OPR[k];if(!r)return;for(const o of r.objs)if(o.parent)o.parent.remove(o);for(const m of r.mks)try{removeMarker(m);}catch(_){}delete OPR[k];}
function rtMk(r,pos,name,col,kind){const m=addMarker(pos,name,kind||'zone',null,col);r.mks.push(m);return m;}
function rtAdd(r,o){world.add(o);r.objs.push(o);return o;}
function orbit(r,n,R0,R1,model,sc){const L=[];for(let i=0;i<n;i++){const g=rtAdd(r,shipMesh(model||'pinson',sc||0.75));const s={g,a:rnd(0,6.28),R:rnd(R0,R1),w:rnd(0.12,0.22)*(Math.random()<0.5?-1:1),y:rnd(-15,15),ring:null};
    s.ring=rtAdd(r,ringMesh(r.op.R*detK(),0xb04dff));L.push(s);}return L;}
function opInit(it){const op=it.op,r={key:it.key,it,op,objs:[],mks:[],sus:0,t:0,phase:'go',world};const c=new V3(...op.zc);r.c=c;
  const col=OPK[op.kind].col;r.zm=rtMk(r,c.clone(),OPK[op.kind].n,col);
  if(op.kind==='filature'){const pts=[c.clone()];let p0=c.clone(),h=Math.atan2(-c.z,-c.x)+rnd(-0.6,0.6);for(let i=0;i<3;i++){let d;for(let k=0;k<16;k++){const hh=h+rnd(-0.7,0.7);d=p0.clone().add(new V3(Math.cos(hh),rnd(-0.06,0.06),Math.sin(hh)).multiplyScalar(rnd(320,480)));if(d.length()<900||k===15){h=hh;break;}}pts.push(d);p0=d;}r.hd=pts[1].clone().sub(pts[0]).normalize();
    r.path=pts;r.leg=0;r.tg=rtAdd(r,shipMesh(op.ship||'caboteur',1));r.tg.position.copy(c);r.look=0;r.lost=0;r.check=rnd(10,16);}
  else if(op.kind==='infiltration'){r.pat=orbit(r,op.n+1,op.R*detK()*1.25,op.R*2.3);r.dl=0;r.core=rtAdd(r,podMesh(col));r.core.position.copy(c);r.core.scale.setScalar(1.6);}
  else if(op.kind==='extraction'){r.pod=rtAdd(r,capsuleMesh());r.pod.position.copy(c);r.hooked=false;}
  else if(op.kind==='mouchard'){r.tg=rtAdd(r,shipMesh(op.ship||'atlas',1.1));r.tg.position.copy(c);r.vel=new V3(rnd(-1,1),0,rnd(-1,1)).normalize().multiplyScalar(8+op.stars*2);
    r.pat=orbit(r,Math.max(0,op.n-1),op.R*2.15,op.R*2.7);r.tring=rtAdd(r,ringMesh(op.R*0.35*detK(),0xf2b632));r.bugged=false;r.li=0;
      {const R=op.R*0.9*detK()/1.1,g=new THREE.CircleGeometry(R,28,Math.PI/2-1.05,2.1);g.rotateX(-Math.PI/2);const fan=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff9a3d,transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));fan.position.y=-0.5;r.tg.add(fan);r.fan=fan;}}
  else if(op.kind==='sabotage'){r.tg=rtAdd(r,shipMesh(op.ship||'mastodonte',2.2));r.tg.position.copy(c);r.pat=orbit(r,op.n,op.R*detK()*1.45,op.R*2.4);r.armed=false;r.fuse=0;}
  else if(op.kind==='rdv'){r.pat=orbit(r,op.n,op.R*detK()*1.3,op.R*2.2,'moineau',0.7);r.w=0;r.beacon=rtAdd(r,ringMesh(40,0xff7ae5));r.beacon.position.copy(c);}
  OPR[it.key]=r;return r;}
function sensors(r){const L=[],mo=r.op.kind==='mouchard';if(r.pat)for(const s of r.pat)L.push([s.g.position,r.op.R*detK()*(mo?0.75:1)]);
  if(mo&&r.tg){const to=ship.position.clone().sub(r.tg.position),fw=r.vel.clone().normalize(),front=to.lengthSq()>1&&fw.angleTo(to)<1.05;L.push([r.tg.position,r.op.R*(front?0.9:0.35)*detK()]);}
  if(r.op.kind==='filature'&&r.tg&&r.look>0)L.push([r.tg.position,150*detK()]);return L;}
function opDetect(r,dt){if(abOn('camo')){r.sus=Math.max(0,r.sus-25*dt);return;}let rate=0;
  for(const [p,R] of sensors(r)){const d=p.distanceTo(ship.position);if(d<R)rate+=10+(1-d/R)*55;}
  if(rate>0)r.sus=Math.min(100,r.sus+rate*dt*(abOn('jam')?PROTO.jam.k[pLv('jam')]:1));else r.sus=Math.max(0,r.sus-(hasR('ghost2')?50:30)*dt);
  if(r.sus>=100)opFail(r,'Tu as été repéré !');}
function opFail(r,why){if(r.phase==='fail'||r.phase==='ok')return;r.phase='fail';r.failT=0;sfx.alert();toast(`Opération compromise · ${why}`,'bad');const k=r.it.story!=null?'q'+r.it.story:'c'+(r.it.m&&r.it.m.id);const E=espS();E.fails[k]=(E.fails[k]||0)+1;
  if(r.it.story!=null&&window.espOnFail)espOnFail(r.it.story,r.op);
  setTimeout(()=>{if(state==='fly'||state==='jump'){if(!(window.cqRestore&&cqRestore('op',`Opération échouée : ${why.replace(/ !$/,'.')}`)))r.failT=99;}},2600);}
function opWin(r){if(r.phase==='ok')return;r.phase='ok';sfx.cash();burst(ship.position,0x8fe36b,24,14,2);const E=espS();E.stats.ops++;gainXp(30+r.op.stars*15);
  if(r.it.story!=null){E.opOK[r.it.story]=true;const q=QS[r.it.story];toast(`${OPK[r.op.kind].n} réussie · fais ton rapport à ${stName(q&&q.at)}`,'good');logE(`Opération réussie : ${qLabel(q)}`);if(window.espOnWin)espOnWin(r.it.story,r.op);
    P.tracked=null;}
  else{const m=r.it.m,b=Math.round(m.reward),iv=m.op.stars+(r.sus<20?1:0),pt=m.op.kind==='sabotage'||m.op.kind==='extraction'?(m.op.stars>=3?1:0)+(m.op.stars>=5?1:0):0;
    P.credits+=b;E.intel+=iv;E.parts+=pt;E.stats.contracts++;bump('deliv');addFrep('guild',1+Math.floor(m.op.stars/2));
    P.missions=P.missions.filter(x=>x!==m);if(P.tracked===m.id)P.tracked=null;
    radio({name:'Cadastre · transmission chiffrée',pal:{bg:'#0b1c2e',skin:'#9aa3ae',hair:'#2a2d33',acc:'#86c8ff',style:0,extra:'visor'}},`Rapport reçu. ${b.toLocaleString('fr-FR')} cr versés, ${iv} renseignement${iv>1?'s':''}${pt?`, ${pt} pièce${pt>1?'s':''} de prototype`:''}. Bon travail.`,'Contrat du Cadastre');
    logE(`Contrat réussi : ${m.target} (+${b} cr)`);}
  setTimeout(()=>rtClear(r.key),2500);}
function opTick(dt){if(!espOn()||!world){if(opHud)opHud.classList.add('hidden');return;}
  const L=opList(),keys=new Set(L.map(x=>x.key));
  for(const k in OPR){const r=OPR[k];if(r.op.kind==='extraction'&&r.hooked&&r.phase==='go'&&r.op.sys!==P.sys){opWin(r);rtClear(k);continue;}if(!keys.has(k)&&r.phase!=='ok'||r.world!==world||r.op.sys!==P.sys)rtClear(k);}
  if(state!=='fly'){hud(null);return;}
  let shown=null;
  for(const it of L){if(it.op.sys!==P.sys)continue;const miss=opReq(it.op);let r=OPR[it.key];
    if(miss.length){if(r)rtClear(it.key);if(trackedOp()===it)shown={it,miss};continue;}
    if(!r){r=opInit(it);if(window.opBrief)opBrief(it.op);}if(r.phase==='fail'){r.failT+=dt;if(r.failT>9&&!enemies.length){rtClear(it.key);toast('Opération réinitialisée : tu peux retenter','good');}if(trackedOp()===it)shown={it,r};continue;}
    if(r.phase==='ok'){continue;}
    r.t+=dt;step(r,dt);if(trackedOp()===it)shown={it,r};}
  hud(shown);abDraw();
  if(camoMats&&!abOn('camo'))camoFx(false);}
function moveOrbit(r,dt){if(!r.pat)return;for(const s of r.pat){s.a+=s.w*dt;s.g.position.set(r.c.x+Math.cos(s.a)*s.R,r.c.y+s.y,r.c.z+Math.sin(s.a)*s.R);const nx=new V3(r.c.x+Math.cos(s.a+0.1*Math.sign(s.w))*s.R,r.c.y+s.y,r.c.z+Math.sin(s.a+0.1*Math.sign(s.w))*s.R);lookFrom(s.g,s.g.position,nx);
  s.ring.position.copy(s.g.position);s.ring.visible=hasR('deep')||s.g.position.distanceTo(ship.position)<s.R+r.op.R*2.2;}}
function step(r,dt){const op=r.op,sp=ship.position,dc=sp.distanceTo(r.c);moveOrbit(r,dt);
  if(op.kind==='filature'){const tg=r.tg;if(r.phase==='go'&&dc<260){r.phase='run';radio({name:'Mado Ferrière',pal:{bg:'#14151b',skin:'#e0b896',hair:'#2a1a14',acc:'#86c8ff',style:1,extra:'ear'}},'La cible démarre. Reste à distance, et ne la perds pas.','Filature');}
    if(r.phase==='run'){const to=r.path[r.leg+1];if(!to){opWin(r);return;}const d=to.clone().sub(tg.position),l=d.length();if(l<40)r.leg++;else{d.normalize();if(!r.hd)r.hd=d.clone();const a=r.hd.angleTo(d);if(a>1e-3)r.hd.lerp(d,Math.min(1,0.55*dt/a)).normalize();tg.position.addScaledVector(r.hd,op.spd*dt);_ftmp.copy(tg.position).add(r.hd);lookFrom(tg,tg.position,_ftmp);}
      r.check-=dt;if(r.check<=0&&r.look<=0){r.look=3.2;toast('La cible vérifie ses arrières !','bad');}if(r.look>0){r.look-=dt;if(r.look<=0)r.check=rnd(14,22);}
      const d2=tg.position.distanceTo(sp);if(d2<60&&!abOn('camo'))r.sus=Math.min(100,r.sus+(1-d2/60)*80*dt+10*dt);
      if(d2>560){r.lost+=dt;if(r.lost>14){opFail(r,'cible perdue');return;}}else r.lost=Math.max(0,r.lost-dt*2);
      opDetect(r,dt);r.zm.pos.copy(tg.position);r.dist=d2;}
    return;}
  if(op.kind==='infiltration'){opDetect(r,dt);if(r.phase==='go'){if(dc<55&&P.speed<26){r.dl+=dt;if(r.dl>=op.down){r.phase='out';toast('Données copiées · ressors de la zone','good');sfx.ok();}}else r.dl=Math.max(0,r.dl-dt*0.5);}
    else if(r.phase==='out'&&dc>420)opWin(r);return;}
  if(op.kind==='extraction'){if(r.hooked){const back=new V3(0,0,1).applyQuaternion(ship.quaternion).multiplyScalar(PS.body&&PS.body.userData.len?PS.body.userData.len*0.7+4:10);r.pod.position.lerp(sp.clone().add(back),Math.min(1,dt*6));
      if(pLv('grap')<3)P.speed=Math.min(P.speed,maxSpd()*0.85);if(dc>700)opWin(r);}
    else{r.pod.rotation.y+=dt*0.6;r.pod.userData.l.visible=Math.sin(T*5)>0;}return;}
  if(op.kind==='mouchard'){const tg=r.tg;r.vel.applyAxisAngle(UP,0.04*dt);tg.position.addScaledVector(r.vel,dt);lookFrom(tg,tg.position,tg.position.clone().add(r.vel));r.tring.position.copy(tg.position);r.tring.visible=true;r.zm.pos.copy(tg.position);
    r.c.copy(tg.position);opDetect(r,dt);const d=tg.position.distanceTo(sp);r.dist=d;
    if(r.bugged){if(d<850){r.li+=dt;if(r.li>=op.listen)opWin(r);}else{r.li=Math.max(0,r.li-dt*2);}}return;}
  if(op.kind==='sabotage'){opDetect(r,dt);if(r.armed){r.fuse-=dt;if(r.fuse<=0){r.armed=false;burst(r.tg.position,0xff7a1a,90,60,6);burst(r.tg.position,0xffd08a,50,40,4);sfx.boom();shake=1.2;
        const d=r.tg.position.distanceTo(sp);if(d<240){const dmg=Math.round(maxHull()*0.45*(1-d/240)*(pLv('charge')>=3?1.3:1));P.hull=Math.max(1,P.hull-dmg);toast(`Pris dans le souffle : coque −${dmg}`,'bad');}
        r.tg.visible=false;const n=Math.floor(op.stars/3);for(let i=0;i<n;i++)setTimeout(()=>{if(state==='fly'&&P.sys===op.sys)spawnPirate('fight');},800+i*600);opWin(r);}}return;}
  if(op.kind==='rdv'){opDetect(r,dt);if(dc<60&&P.speed<12){r.w+=dt;if(r.w>=op.wait)opWin(r);}else r.w=Math.max(0,r.w-dt);return;}}
// ---------- action contextuelle (E / gros bouton) ----------
function opCtx(act){if(!espOn()||state!=='fly')return '';const sp=ship.position;
  for(const k in OPR){const r=OPR[k];if(r.phase!=='go'&&r.phase!=='run'&&!(r.op.kind==='sabotage'&&r.phase==='go'))continue;const op=r.op;
    if(op.kind==='extraction'&&!r.hooked){const d=r.pod.position.distanceTo(sp),R=PROTO.grap.range[pLv('grap')];if(d<R){if(P.speed>60)return 'Ralentis pour arrimer la capsule';if(act){r.hooked=true;sfx.ok();toast('Capsule arrimée · quitte la zone !','good');const n=Math.min(5,op.stars+1);for(let i=0;i<n;i++)setTimeout(()=>{if(state==='fly'&&P.sys===op.sys)spawnPirate('fight');},1500+i*900);return true;}return 'Arrimer la capsule'+(TOUCH?'':' · E');}}
    if(op.kind==='mouchard'&&!r.bugged){const d=r.tg.position.distanceTo(sp),R=PROTO.bug.range[pLv('bug')];if(d<R){if(act){r.bugged=true;sfx.ok();toast('Mouchard posé · reste à portée d\'écoute','good');return true;}return 'Tirer le mouchard'+(TOUCH?'':' · E');}}
    if(op.kind==='sabotage'&&!r.armed&&r.tg.visible){const d=r.tg.position.distanceTo(sp);if(d<70){if(act){r.armed=true;r.fuse=PROTO.charge.fuse[pLv('charge')];sfx.click();toast(`Charge posée · ${r.fuse} s pour t'éloigner !`,'bad');return true;}return 'Poser la charge'+(TOUCH?'':' · E');}}}
  return '';}
{const _ct=window.ctxText;window.ctxText=ctxText=function(){const t=opCtx(false);return t||(_ct?_ct():'');};
 const _ce=ctxExtra;window.ctxExtra=ctxExtra=function(){if(opCtx(true)===true)return true;return _ce();};}
window.storyOp=storyOp;
// ---------- interface en vol ----------
function hud(sh){if(!opHud){opHud=document.createElement('div');opHud.id='opHud';opHud.className='panel hidden';document.body.appendChild(opHud);}
  if(!sh){opHud.classList.add('hidden');return;}const {it,r,miss}=sh,op=it.op,K=OPK[op.kind];let lines='',bar=null,warn='';
  if(miss){lines=`Il te faut : ${miss.join(' · ')}`;warn=' warn';}
  else if(r.phase==='fail')lines='Opération compromise · éloigne-toi, elle se réinitialise';
  else{const s=Math.round(r.sus);
    if(op.kind==='filature'){lines=r.phase==='go'?'Approche la zone : la cible va démarrer':`Distance ${Math.round(r.dist||0)} u · reste entre 60 et 560 u${r.lost>0.5?` · signal perdu ${Math.ceil(14-r.lost)} s`:''}${r.look>0?' · ELLE REGARDE':''}`;}
    else if(op.kind==='infiltration')lines=r.phase==='go'?(r.dl>0?`Téléchargement ${Math.round(r.dl/op.down*100)} %`:'Atteins le point central, ralentis sous 25 u/s'):'Ressors de la zone (420 u)';
    else if(op.kind==='extraction')lines=r.hooked?`Capsule arrimée · éloigne-toi : ${Math.round(Math.max(0,700-ship.position.distanceTo(r.c)))} u`:'Rejoins la capsule et arrime-la';
    else if(op.kind==='mouchard')lines=r.bugged?`Écoute ${Math.round(r.li/op.listen*100)} % · reste dans son sillage ou au large des escorteurs, à moins de 850 u (${Math.round(r.dist||0)} u)`:`Approche par l'arrière (angle mort) à ${PROTO.bug.range[pLv('bug')]} u, hors du cône orange`;
    else if(op.kind==='sabotage')lines=r.armed?`Explosion dans ${Math.ceil(r.fuse)} s · éloigne-toi au-delà de 240 u`:'Approche la cible et pose la charge';
    else if(op.kind==='rdv')lines=r.w>0?`Contact en approche ${Math.round(r.w/op.wait*100)} %`:'Arrête-toi au point de rendez-vous';
    bar=s;}
  const h=`<b><i>${K.ic}</i> ${esc(K.n)}${op.stars?` <em>${'★'.repeat(op.stars)}</em>`:''}</b><span class="${warn}">${esc(lines)}</span>${bar!=null?`<div class="det"><i style="width:${bar}%;background:${bar>70?'var(--bad)':bar>35?'var(--yel)':'var(--good)'}"></i><small>Détection ${bar} %${abOn('camo')?' · camouflé':abOn('jam')?' · brouillé':''}</small></div>`:''}`;
  if(opHud._h!==h){opHud._h=h;opHud.innerHTML=h;}opHud.classList.remove('hidden');}
function abDraw(force){if(!abBox){abBox=document.createElement('div');abBox.id='abBox';document.body.appendChild(abBox);
    abBox.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-ab]');if(!b)return;e.preventDefault();e.stopPropagation();useAb(b.dataset.ab);});}
  const pas=espOn()&&espS().pasOn;const show=espOn()&&state==='fly'&&(pLv('camo')||pLv('jam')||pas);abBox.classList.toggle('hidden',!show);if(!show)return;
  const h=(pas?'<button class="abb pasb" data-ab="pas" aria-label="Le Pas"><i>⟁</i><small>Pas'+(TOUCH?'':' · X')+'</small></button>':'')+['camo','jam'].filter(k=>pLv(k)).map(k=>{const a=AB[k],on=abOn(k),cd=!on&&flightClock<a.cd;const v=on?Math.ceil(a.until-flightClock):cd?Math.ceil(a.cd-flightClock):0;
    return `<button class="abb${on?' on':''}${cd?' cd':''}" data-ab="${k}" aria-label="${PROTO[k].name}"><i>${PROTO[k].ic}</i><small>${on||cd?v+' s':PROTO[k].short+(TOUCH?'':' · '+PROTO[k].key)}</small></button>`;}).join('');
  if(force||abBox._h!==h){abBox._h=h;abBox.innerHTML=h;}}
addEventListener('keydown',e=>{if(e.repeat||!espOn()||state!=='fly'||(e.target&&e.target.tagName==='INPUT'))return;const k=e.key.toLowerCase();if(k==='c')useAb('camo');else if(k==='j')useAb('jam');else if(k==='x')useAb('pas');});
{const _ft=fxTick;window.fxTick=fxTick=function(dt,run){_ft(dt,run);try{opTick(dt);}catch(e){if(!window.__opErr){window.__opErr=1;console.error('op',e);}}};}
// pilote automatique et objectif : la zone de l'opération suivie
{const _at=autoTarget;autoTarget=function(){const t=_at();if(t)return t;const it=trackedOp();if(it&&it.op.sys===P.sys){const r=OPR[it.key];return {pos:r?r.zm.pos:new V3(...it.op.zc),zone:true};}return null;};}
{const _ob=objective;objective=function(m){if(espOn()){
    if(m.op&&!m.killed)return {sys:m.op.sys,st:null,label:`${OPK[m.op.kind].n} : ${m.target} (${S[m.op.sys].name})`,then:'Rapport transmis automatiquement'};
    if(m.type==='quest'){const q=qStep();if(q&&q.op&&!espS().opOK[P.q.s])return {sys:storyOp(P.q.s).sys,st:null,label:`${OPK[q.op.kind].n} dans ${S[q.op.sys].name}`,then:`Rapport à ${stName(q.at)}`};}}
  return _ob(m);};}
{const _sd=shortDesc;shortDesc=function(m){if(m.op)return `${OPK[m.op.kind].n} ${'★'.repeat(m.op.stars)} · ${S[m.op.sys].name}`;return _sd(m);};
 const _md=mDesc;mDesc=function(m){if(m.op)return `${OPK[m.op.kind].n} : ${m.target} dans ${S[m.op.sys].name}`;return _md(m);};}
{const _st=spawnTarget;spawnTarget=function(m){if(m.op)return;return _st(m);};}
// ---------- contrats du Cadastre sur les tableaux de missions ----------
const OPTGT={filature:['un messager du Consortium','un cargo sans transpondeur','un courrier diplomatique','un capitaine qui vend des codes'],
  infiltration:['un dépôt de la contrebande','un relais d\'écoute pirate','une cache du Consortium','un hangar d\'armes'],
  extraction:['un informateur grillé','une ingénieure en fuite','un pilote abattu derrière les lignes','un comptable trop bavard'],
  mouchard:['un convoi d\'armes','un yacht de négociant','un ravitailleur militaire','un cargo de la Fraternité'],
  sabotage:['un relais de brouillage','une barge de munitions','un chantier clandestin','un dépôt de carburant volé'],
  rdv:['un contact des douanes','une source au Conseil','un transfuge d\'Ostre','un indicateur de la Fraternité']};
function opContract(stId){const sid=stSys(stId),L=pilotLvl(),near=SYS.filter(s=>known(s.id)&&dist(sid,s.id)<=2&&s.id!=='lumen'&&(typeof accOf!=='function'||accOf(s.id)<=L));const z=(pick(near)||S[sid]).id;
  const kinds=Object.keys(OPK).filter(k=>!PROTO_FOR[k]||pLv(PROTO_FOR[k])>0||Math.random()<0.3);const kind=pick(kinds);
  const stars=clamp(Math.max(1+Math.floor((L-1)/3)+ri(-1,1),typeof thrOf==='function'?thrOf(z)-1:1),1,5),op=opMake(kind,z,stars,{ship:pick(['caboteur','atlas','mule','titan','omnibus'])});
  const base=[0,900,1900,3800,7200,13500][stars]*(hasR('brief')?1.25:1)*(1+dist(sid,z)*0.15);
  return {type:'bounty',op,zsys:z,diff:stars,target:pick(OPTGT[kind]),units:0,to:stId,from:stId,reward:r10(base),time:1800+stars*300,fac:'guild',killed:false,id:MID++};}
{const _gm=genMissions;genMissions=function(stId){const out=_gm(stId);if(espOn()&&espS().unlocked){const n=1+(Math.random()<0.5?1:0)+(hasR('brief')?1:0);for(let i=0;i<n;i++)out.push(opContract(stId));}return out;};}
function opCardTag(m){return `<span class="tag" style="background:${hex(OPK[m.op.kind].col)};color:#0b0d13">${OPK[m.op.kind].ic} ${OPK[m.op.kind].n}</span> <span class="tag t-req">${'★'.repeat(m.op.stars)}${'☆'.repeat(5-m.op.stars)}</span>`;}
{const _bc=boardCard;boardCard=function(m){if(!m.op)return _bc(m);const miss=opReq(m.op);
  return `<article class="card op"><div>${gIcon('bounty')}${opCardTag(m)} <b>${esc(mDesc(m))}</b><p class="sub">Contrat du Cadastre · ${esc(S[m.op.sys].name)} · ${dist(P.sys,m.op.sys)?dist(P.sys,m.op.sys)+' saut(s)':'dans ce système'}${miss.length?` · <span class="warn">il te faut : ${esc(miss.join(', '))}</span>`:''}</p></div>
   <div class="right"><span class="rew">+${fmt(m.reward)} cr</span><button class="btn sm" data-act="sheet" data-id="${m.id}">Voir la fiche</button></div></article>`;};
 const _ac=activeCard;activeCard=function(m){if(!m.op)return _ac(m);const isT=tracked()===m;
  return `<article class="card op ${isT?'trk-on':''}"><div>${gIcon('bounty')}${opCardTag(m)} <b>${esc(mDesc(m))}</b><p class="sub">Reste ${ftime(m.left)} · rapport transmis automatiquement à la réussite</p></div>
   <div class="right"><span class="rew">${fmt(m.reward)} cr</span><div class="bb">${isT?'<span class="tag" style="background:var(--yel)">Suivie</span>':`<button class="btn sm alt" data-act="track" data-id="${m.id}">Suivre</button>`}<button class="btn sm ghost" data-act="brief" data-id="${m.id}">Briefing</button><button class="btn sm ghost" data-act="abandon" data-id="${m.id}">Abandonner</button></div></div></article>`;};
 const _ca=canAccept;canAccept=function(m){const w=_ca(m);if(w||!m.op)return w;const miss=opReq(m.op);return miss.length?`Il te faut : ${miss.join(', ')}`:'';};
 const _os=openSheet;openSheet=function(id){_os(id);const m=(boards[P.at]?boards[P.at].list:[]).find(x=>x.id===id);if(!m||!m.op)return;const box=$('#sheetbox');if(!box)return;
  const tg=box.querySelector('header .tag');if(tg)tg.outerHTML=opCardTag(m);const ul=box.querySelector('.rules');
  if(ul)ul.innerHTML=`${window.briefHTML?`<li class="brief-li">${briefHTML(m.op)}</li>`:`<li>${esc(OPHELP[m.op.kind])}</li>`}<li>Zone d'opération dans ${esc(S[m.op.sys].name)} (marqueur coloré). Le rapport part tout seul à la réussite : pas besoin de revenir.</li>${opReq(m.op).length?`<li class="warn">Il te faut : ${esc(opReq(m.op).join(', '))}</li>`:''}<li>Prime : ${fmt(m.reward)} cr, plus ${m.op.stars} renseignement${m.op.stars>1?'s':''} pour l'arbre de recherche.</li>`;
  const fx=box.querySelector('.facts');if(fx){const pk=PROTO_FOR[m.op.kind],j=dist(P.sys,m.op.sys),fu=j*jf(),pth=path(P.sys,m.op.sys);
    fx.innerHTML=`<dt>Zone</dt><dd>${esc(S[m.op.sys].name)} · menace ${'★'.repeat(typeof thrOf==='function'?thrOf(m.op.sys):1)}</dd><dt>Itinéraire</dt><dd class="route">${pth.map(s=>`<span style="border-left-color:${hex(S[s].col)}">${esc(S[s].name)}</span>`).join('<i>→</i>')}</dd><dt>Sauts</dt><dd>${j} · carburant ${fu} (réservoir ${Math.round(P.fuel)})</dd><dt>Délai</dt><dd>${ftime(m.time)}</dd><dt>Prototype</dt><dd>${pk?`${esc(PROTO[pk].name)} <span class="${pLv(pk)?'okc':'warn'}">${pLv(pk)?'installé':'manquant'}</span>`:'aucun obligatoire'}</dd><dt>Prime</dt><dd class="rew">${fmt(m.reward)} cr + ${m.op.stars} renseignement${m.op.stars>1?'s':''}</dd>`;}};}
// ---------- bureau du Cadastre et atelier : achat et recherche ----------
function canResearch(n){const E=espS();if(E.res[n.id])return 'acquis';if(n.plv&&pilotLvl()<n.plv)return `niveau de pilote ${n.plv}`;if(n.proto&&pLv(n.proto)<n.lvl-1)return `${PROTO[n.proto].short} ${['','I','II'][n.lvl-1]} requis`;if(n.need&&!E.res[n.need])return 'aptitude précédente requise';
  if(n.where==='sablier'&&P.sys!=='sablier')return 'à l\'Atelier Vantal (Sablier)';if(n.iris&&trust('iris')<n.iris)return `confiance d'Iris ${n.iris} requise`;
  if(E.intel<n.cost.intel)return `${n.cost.intel} renseignements`;if(P.credits<n.cost.cr)return `${fmt(n.cost.cr)} cr`;if(E.parts<n.cost.parts)return `${n.cost.parts} pièces de prototype`;return '';}
function labCard(){if(!espOn()||!espS().lab)return '';const here=P.sys==='prime'||P.sys==='sablier';if(!here)return '';const E=espS();
  return `<h4>${P.sys==='sablier'?'Atelier Vantal':'Bureau du Cadastre'}</h4><div class="ctr story labcard"><span class="ct"><b>Prototypes et recherche</b><em>${E.intel} renseignements · ${E.parts} pièce${E.parts>1?'s':''}</em></span>
   <span class="cs">${Object.keys(PROTO).map(k=>`${PROTO[k].short} ${pLv(k)?['','I','II','III'][pLv(k)]:'—'}`).join(' · ')}</span><span class="cs"><button class="btn sm" data-act="esp-lab">Ouvrir l'atelier</button></span></div>`;}

function labSheet(){const E=espS();const pro=Object.entries(PROTO).map(([k,p])=>{const L=pLv(k);
    return `<div class="lab-p"><span><b>${p.ic} ${esc(p.name)}</b><small>${esc(p.desc)}</small><small>${L?`Niveau ${['','I','II','III'][L]} : ${esc(p.lv[L])}`:'Non installé'}</small></span>${L?'':pilotLvl()<PROTO_LVL[k]?`<button class="btn sm" disabled>Niveau de pilote ${PROTO_LVL[k]}</button>`:`<button class="btn sm" data-act="esp-buy" data-k="${k}" ${P.credits<p.buy||P.sys!=='prime'?'disabled':''}>${P.sys==='prime'?`Acheter · ${fmt(p.buy)} cr`:'Au bureau de Halo'}</button>`}</div>`;}).join('');
  const tree=RTREE.map(n=>{const w=canResearch(n),own=E.res[n.id];return `<div class="lab-n${own?' own':''}"><span><b>${esc(n.name)}</b><small>${esc(n.desc)}</small><small>${n.cost.intel} rens. · ${fmt(n.cost.cr)} cr${n.cost.parts?` · ${n.cost.parts} pièce${n.cost.parts>1?'s':''}`:''}${n.where==='sablier'?' · Atelier Vantal':''}</small></span>${own?'<span class="tag" style="background:var(--good);color:#0b0d13">Acquis</span>':`<button class="btn sm" data-act="esp-res" data-k="${n.id}" ${w?'disabled':''} title="${esc(w)}">${w?esc(w):'Rechercher'}</button>`}</div>`;}).join('');
  showSheet(`<header><span class="tag t-quest">${P.sys==='sablier'?'Atelier Vantal':'Bureau du Cadastre'}</span><h2>Prototypes et recherche</h2></header>
   <p class="muted">${E.intel} renseignements · ${E.parts} pièce${E.parts>1?'s':''} de prototype · ${fmt(P.credits)} cr. Les renseignements viennent des opérations réussies, les pièces des sabotages et extractions difficiles.</p>
   <h3>Prototypes</h3><div class="lab-list">${pro}</div><h3>Arbre de recherche</h3><div class="lab-list">${tree}</div><footer><span></span><button class="btn" data-act="close">Fermer</button></footer>`);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="esp-"]');if(!b||b.disabled)return;const a=b.dataset.act,k=b.dataset.k,E=espS();e.stopPropagation();
  if(a==='esp-lab'){labSheet();return;}
  if(a==='esp-buy'){const p=PROTO[k];if(pLv(k)||P.credits<p.buy||pilotLvl()<PROTO_LVL[k])return;P.credits-=p.buy;E.proto[k]=1;sfx.cash();toast(`${p.name} installé`,'good');logE(`Prototype acquis : ${p.name}`);labSheet();renderDock();return;}
  if(a==='esp-res'){const n=RTREE.find(x=>x.id===k);if(!n||canResearch(n))return;E.intel-=n.cost.intel;P.credits-=n.cost.cr;E.parts-=n.cost.parts;E.res[n.id]=1;if(n.proto)E.proto[n.proto]=n.lvl;sfx.cash();toast(`Recherche terminée : ${n.name}`,'good');logE(`Recherche : ${n.name}`);labSheet();renderDock();return;}},true);
// brouilleur : la douane scanne moins souvent pendant qu'il tourne ; signature fantôme : moins de pirates
{const _ms=MS;MS=function(k){let v=_ms(k);if(espOn()&&k==='stealth'){if(abOn('jam'))v+=0.25;if(hasR('ghost'))v+=0.08;}return v;};window.MS=MS;}
/* ---- équipement manquant : dire au joueur quoi acheter, où, et à quel prix ---- */
function protoNeeds(){if(!espOn())return [];const ks=new Set(),q=P.q&&!P.q.done&&QS[P.q.s];
  if(q&&q.op&&PROTO_FOR[q.op.kind])ks.add(PROTO_FOR[q.op.kind]);
  for(const m of P.missions)if(m.op&&PROTO_FOR[m.op.kind])ks.add(PROTO_FOR[m.op.kind]);
  return [...ks].filter(k=>pLv(k)<1);}
function protoWhere(k){const p=PROTO[k],lv=PROTO_LVL[k];
  if(!espS().lab)return `${p.name} : le Cadastre te le fournira bientôt`;
  return `${p.name} · ${fmt(p.buy)} cr${pilotLvl()<lv?` · niveau de pilote ${lv} requis (tu es ${pilotLvl()})`:''} · onglet Cadastre, Station Halo (Néon Prime)`;}
window.protoNeeds=protoNeeds;window.protoWhere=protoWhere;
{const _ht=hubTodo;hubTodo=function(){const r=_ht(),need=protoNeeds();if(!need.length)return r;
  const rows=need.map(k=>{const p=PROTO[k],at=P.sys==='prime'&&espS().lab,ok=pilotLvl()>=PROTO_LVL[k]&&P.credits>=p.buy;
    return `<div class="todo">${ic('wrench','#ffb02e')}<span><b>Équipement requis pour ta mission</b>${esc(protoWhere(k))}</span>${at?`<button class="btn sm ${ok?'':'alt'}" data-act="tab" data-k="cadastre">${ok?'Acheter':'Voir'}</button>`:''}</div>`;});
  if(Array.isArray(r)){r.unshift(...rows);return r;}
  return typeof r==='string'&&r.includes('<h4>À traiter</h4>')?r.replace('<h4>À traiter</h4>','<h4>À traiter</h4>'+rows.join('')):`<h4>À traiter</h4>${rows.join('')}`+(r||'');};}
// l'atelier remonte juste sous la quête, avec un nom clair
window.labTabOn=()=>espOn()&&!!espS().lab&&(P.sys==='prime'||P.sys==='sablier');
window.labTabHTML=()=>{let cap='';const ss=showSheet;showSheet=h=>{cap=h;};window.__labCap=1;try{_labS();}finally{showSheet=ss;window.__labCap=0;}
  return `<div class="labtab">${cap.replace(/<header[\s\S]*?<\/header>/,'').replace(/<button[^>]*data-act="close"[^>]*>[\s\S]*?<\/button>/g,'')}</div>`;};
const _labS=labSheet;labSheet=function(){if(!window.__labCap&&state==='docked'&&window.labTabOn&&labTabOn()){dockTab='cadastre';closeSheet();renderDock();return;}return _labS.apply(this,arguments);};
// Mado prévient dès qu'une étape demande un prototype absent
{const _qg=qGo;qGo=function(s,si){_qg(s,si);if(!espOn())return;const q=QS[P.q.s];if(!q||!q.op)return;const k=PROTO_FOR[q.op.kind];
  if(k&&pLv(k)<1)setTimeout(()=>radio('mado',`Pour cette opération, il te faut un ${PROTO[k].name}. ${espS().lab?`Il t'attend à l'atelier du Cadastre, Station Halo : ${fmt(PROTO[k].buy)} cr${pilotLvl()<PROTO_LVL[k]?`, dès le niveau de pilote ${PROTO_LVL[k]}`:''}.`:'On te l\'équipe sous peu.'}`,'esp'),1800);};}
