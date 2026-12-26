
/* ====== RÉCUPÉRATION DE COLIS · CHASSE À LA PRIME · « La Chasseuse » ====== */
GI.bounty=ICO('<circle cx="20" cy="20" r="12" fill="none" stroke="#ff4d5e" stroke-width="2.4"/><circle cx="20" cy="20" r="5" fill="none" stroke="#ff4d5e" stroke-width="2"/><path d="M20 3v9M20 28v9M3 20h9M28 20h9" stroke="#ff4d5e" stroke-width="2.4"/><circle cx="20" cy="20" r="1.8" fill="#f2b632"/>');
CHARS.vesna={name:'Vesna Kraal',role:'Chasseuse de primes',st:'kest_1',pal:{bg:'#1a0b0b',skin:'#d9a988',hair:'#e9ecef',acc:'#ff4d5e',style:2,extra:'scar'}};
MD('lvesna','laser','Viseur de Vesna',{laser:1.2,power:1},1,14000,{m:1});
ACH.push({id:'hunter',name:'Chasseur de primes',desc:'Toucher 5 primes',c:()=>st('bounties')>=5},{id:'teague',name:'L\'amiral déchu',desc:'Abattre Corvin Teague',c:()=>P.hunt&&P.hunt.step>=5});
const DIFF=[null,{hp:12,dmg:7,spd:1,rof:1,esc:0,rew:700,arm:2},{hp:20,dmg:9,spd:1.08,rof:1.1,esc:0,rew:1700,arm:3},{hp:32,dmg:11,spd:1.15,rof:1.25,esc:1,rew:3800,arm:5},{hp:46,dmg:14,spd:1.22,rof:1.4,esc:2,rew:7500,arm:7},{hp:66,dmg:18,spd:1.3,rof:1.6,esc:3,rew:15000,arm:9}];
const DIFFN=['','Facile','Moyen','Difficile','Très difficile','Légendaire'];
const OUTLAWS=['Jax « la Rouille » Mordo','Selka Vane','le Corbeau de Thalassa','Dima Sarr','Orin Gatt','la Veuve d\'Ombra','Kade Holloway','Brisk « Deux-Lames »','Tamsin Oyelaran','le Moine Noir','Rorik Fell','Ysa Calloway'];
function zonePoint(sid){for(let k=0;k<40;k++){const d=new V3(rnd(-1,1),rnd(-0.25,0.25),rnd(-1,1)).normalize(),p=d.clone().multiplyScalar(rnd(380,760));
  if(S[sid].allNb.every(nb=>portalPos(sid,nb).distanceTo(p)>260)&&sysStations(sid).every(x=>x.pos.distanceTo(p)>220))return [p.x,p.y,p.z];}return [500,0,0];}

/* ---------- génération ---------- */
const _gen3=genMissions;
genMissions=function(stId){const out=_gen3(stId),sid=stSys(stId),L=pilotLvl(),near=SYS.filter(s=>known(s.id)&&dist(sid,s.id)<=2);
  if(Math.random()<0.55){const z=pick(near),zc=zonePoint(z.id),u=ri(1,3),dests=Object.values(ST).filter(o=>known(o.sys)&&dist(z.id,o.sys)<=1),dest=pick(dests),h=dist(sid,z.id)+dist(z.id,dest.sys);
    const m={type:'recup',stage:'search',zsys:z.id,zc,zr:170,units:u,to:dest.id,reward:r10((500+h*320+u*140)*(1+0.08*(L-1))),time:Math.round(estTime(path(sid,z.id))+estTime(path(z.id,dest.sys))+260),fac:sysF(sid)};
    const a=rnd(0,6.28),r=rnd(30,150);m.box=[zc[0]+Math.cos(a)*r,zc[1]+rnd(-20,20),zc[2]+Math.sin(a)*r];m.id=MID++;m.from=stId;out.push(m);}
  if(Math.random()<0.5){const cand=near.filter(s=>s.danger>=0.3);if(cand.length){const z=pick(cand),diff=clamp(1+Math.floor(L/4)+ri(-1,1),1,5),D=DIFF[diff];
    const m={type:'bounty',zsys:z.id,diff,target:pick(OUTLAWS),units:0,to:stId,reward:r10(D.rew*(1+0.04*(L-1))*(1+dist(sid,z.id)*0.15)),time:1500,fac:sysF(sid)||'guild',killed:false};
    m.id=MID++;m.from=stId;out.push(m);}}
  return out;};
const _objective2=objective;
objective=function(m){if(m.type==='recup'&&m.stage!=='deliver')return {sys:m.zsys,st:null,label:`Fouiller la zone de recherche (${S[m.zsys].name})`,then:`Livrer à ${ST[m.to].name}`};
  if(m.type==='bounty'&&!m.killed)return {sys:m.zsys,st:null,label:`Traquer ${m.target} dans ${S[m.zsys].name}`,then:`Toucher la prime à ${ST[m.to].name}`};
  if(m.type==='bounty')return {sys:stSys(m.to),st:m.to,label:`Toucher la prime à ${ST[m.to].name}`};return _objective2(m);};
const _openSheet3=openSheet;
openSheet=function(id){_openSheet3(id);const m=(boards[P.at]?boards[P.at].list:[]).find(x=>x.id===id);if(!m)return;const ul=$('#sheetbox .rules');if(!ul)return;
  if(m.type==='recup')ul.insertAdjacentHTML('afterbegin',`<li>Un cargo a perdu sa cargaison dans ${esc(S[m.zsys].name)}. Va dans la zone de recherche (marqueur jaune) : le signal du colis devient plus fort à mesure que tu t'en approches. Ramasse-le avec E (ou le bouton), puis livre-le à ${esc(ST[m.to].name)}. Des capteurs performants affichent directement le colis.</li>`);
  if(m.type==='bounty'){const D=DIFF[m.diff];ul.insertAdjacentHTML('afterbegin',`<li>Cible : <b>${esc(m.target)}</b> · difficulté ${'★'.repeat(m.diff)}${'☆'.repeat(5-m.diff)} (${DIFFN[m.diff]}). Résistance ${D.hp} tirs de base, dégâts ${D.dmg} par tir${D.esc?`, ${D.esc} escorte${D.esc>1?'s':''}`:''}. Armement conseillé : ${D.arm} (toi : ${armRating()}).</li><li>Elle se montre quand tu entres dans ${esc(S[m.zsys].name)}. Abats-la, puis reviens toucher la prime ici.</li>`);}};

/* ---------- en vol : zones, colis, cibles ---------- */
const HT={};
function ctxText(){for(const m of P.missions){if(m.type!=='recup'||m.stage==='deliver'||m.zsys!==P.sys)continue;const b=new V3(...m.box),d=ship.position.distanceTo(b),dz=ship.position.distanceTo(new V3(...m.zc));
  if(d<70)return 'Récupérer le colis'+(TOUCH?'':' · E');if(dz<m.zr+60){const s=d<60?'très fort':d<110?'fort':d<200?'moyen':'faible';return `Signal du colis : ${s} (${Math.round(d)} u)`;}}return '';}
function ctxExtra(){for(const m of P.missions){if(m.type!=='recup'||m.stage==='deliver'||m.zsys!==P.sys)continue;const b=new V3(...m.box);if(ship.position.distanceTo(b)<75){
  m.stage='deliver';const h=HT[m.id];if(h){if(h.mesh)world.remove(h.mesh);if(h.bm)removeMarker(h.bm);if(h.zm)removeMarker(h.zm);delete HT[m.id];}
  sfx.cash();toast(`Colis récupéré ! Livre-le à ${ST[m.to].name}`,'good');gainXp(15);P.tracked=m.id;return true;}}return false;}
window.ctxText=ctxText;window.ctxExtra=ctxExtra;
function boxMesh(){const g=new THREE.Group(),c=toon(0xf2b632);const b=new THREE.Mesh(new THREE.BoxGeometry(3,2,2),c);g.add(b);const s=new THREE.Mesh(new THREE.BoxGeometry(3.1,0.3,2.1),toon(0x25282e));g.add(s);
  const l=new THREE.Mesh(new THREE.SphereGeometry(0.6,10,8),new THREE.MeshBasicMaterial({color:0xffd36b}));l.position.y=1.5;g.add(l);g.userData.l=l;return g;}
function huntTick(){if(state!=='fly'||!world)return;
  for(const id in HT){const m=P.missions.find(x=>x.id==id);if(!m||m.stage==='deliver'||HT[id].world!==world){const h=HT[id];if(h.world===world){if(h.mesh)world.remove(h.mesh);if(h.bm)removeMarker(h.bm);if(h.zm)removeMarker(h.zm);}delete HT[id];}}
  for(const m of P.missions){
    if(m.type==='recup'&&m.stage!=='deliver'&&m.zsys===P.sys){let h=HT[m.id];if(h&&h.world!==world){delete HT[m.id];h=null;}
      if(!h){h=HT[m.id]={world};h.mesh=boxMesh();h.mesh.position.set(...m.box);world.add(h.mesh);h.zm=addMarker(new V3(...m.zc),'Zone de recherche','zone',null,0xffd36b);}
      h.mesh.rotation.y+=0.3;h.mesh.userData.l.visible=Math.sin(T*5)>0;
      const see=MS('radar')>=0.5;if(see&&!h.bm)h.bm=addMarker(h.mesh.position,'Signal du colis','zone',null,0xffb02e);}
    if(m.type==='bounty'&&!m.killed&&m.zsys===P.sys){const alive=enemies.some(e=>e.bounty===m.id);m._cd=(m._cd||0)-0.5;
      if(!alive&&m._cd<=0){m._cd=14;setTimeout(()=>{if(state!=='fly'||P.sys!==m.zsys||m.killed||enemies.some(e=>e.bounty===m.id))return;spawnTarget(m);},3000);}}}}
function spawnTarget(m){const D=DIFF[m.diff];spawnPirate('fight');const e=enemies[enemies.length-1];if(!e)return;Object.assign(e,{bounty:m.id,hp:D.hp,hpMax:D.hp,dmg:D.dmg,spdK:D.spd,rof:D.rof});
  try{e.marker.el.querySelector('.lab').childNodes[0].textContent=`${m.target} ${'★'.repeat(m.diff)} `;e.marker.el.style.setProperty('--mc','#ff2b6a');}catch(_){}
  radio({name:m.target,pal:randPal(m.target)},pick(['Un chasseur de primes ? Approche, que je te montre ce que vaut ta licence.','Tu veux ma tête ? Viens la chercher.','On m\'a dit qu\'un coursier jouait au chasseur. Mauvaise idée.']),'Cible repérée');
  for(let i=0;i<(m.esc!=null?m.esc:D.esc);i++){spawnPirate('fight');const x=enemies[enemies.length-1];if(x){x.escort=m.id;x.hp=Math.round(D.hp*0.4)+2;x.dmg=Math.round(D.dmg*0.7);x.spdK=D.spd;}}}
setInterval(huntTick,500);
const _onKill2=onKill;
onKill=function(e){_onKill2(e);if(e.bounty){const m=P.missions.find(x=>x.id===e.bounty);if(m){m.killed=true;P.tracked=m.id;gainXp(20*m.diff);toast(`${m.target} abattu ! Va toucher la prime à ${ST[m.to].name}`,'good');sfx.ok();logE(`Cible abattue : ${m.target} (${'★'.repeat(m.diff)})`);
  if(m.hunt===2){P.hunt.step=5;radio('vesna','Teague est tombé. Rejoins-moi à l\'Avant-poste Banquise, on a des comptes à régler.','Vesna Kraal');}}}};
window.onKill=onKill;

/* ---------- livraison ---------- */
const _afterDeliver2=afterDeliver;
afterDeliver=function(m,bd){_afterDeliver2(m,bd);if(m.qs&&QS[m.qs]&&QS[m.qs].done&&m.type!=='quest')QS[m.qs].done();if(m.type==='bounty'){bump('bounties');addFrep('guild',2);crewReact('kill');
    if(st('bounties')===1&&(!P.hunt||!P.hunt.step)){P.hunt={step:1};setTimeout(()=>radio('vesna','Tu chasses sur mes terres, coursier. Viens me voir à l\'Avant-poste Banquise, à Kestrel. J\'ai une proposition.','Fréquence privée'),1500);logE('Vesna Kraal, chasseuse de primes, veut te rencontrer');}
    if(m.hunt)queueSheet(vesnaTalk);}checkAch();};
window.afterDeliver=afterDeliver;

/* ---------- quête secondaire : La Chasseuse ---------- */
function huntMission(n){const L=pilotLvl();if(n===1)return {type:'bounty',hunt:1,zsys:'kest',diff:3,target:'le Boucher de Givre',units:0,to:'kest_1',reward:4200,time:2400,fac:'mine',killed:false,id:MID++,from:'kest_1',left:2400};
  return {type:'bounty',hunt:2,zsys:'veil',diff:5,target:'Corvin Teague, l\'amiral déchu',units:0,to:'kest_1',reward:18000,time:3600,fac:'guild',killed:false,id:MID++,from:'kest_1',left:3600};}
function vesnaTalk(){const H=P.hunt||{step:0};
  if(H.step===1)dialogue([{who:'vesna',text:'Alors c\'est toi, le coursier qui touche des primes. Pas mal, pour un livreur. Moi, je chasse depuis quinze ans.'},
      {who:'vesna',text:'Petit concours : le Boucher de Givre rôde dans Kestrel. Trois étoiles, il a déjà eu deux chasseurs. Si tu l\'abats avant moi, je te prends au sérieux.'}],
    [{label:'Accepter le défi',sub:'Prime de 4 200 cr · difficulté ★★★',fn:()=>{const m=huntMission(1);P.missions.push(m);P.tracked=m.id;H.step=2;logE('Défi de Vesna : le Boucher de Givre');renderDock();}},{label:'Plus tard',ghost:true}],'La Chasseuse');
  else if(H.step===2){const m=P.missions.find(x=>x.hunt===1);if(m&&!m.killed)talk('vesna','Le Boucher est toujours dans Kestrel. Je te laisse de l\'avance… pas longtemps.',[{label:'J\'y vais'}],'La Chasseuse');
    else{H.step=3;const ch=[{label:'Traquer Teague',sub:'Prime de 18 000 cr · difficulté ★★★★★ · 3 escortes',fn:()=>{const m2=huntMission(2);P.missions.push(m2);P.tracked=m2.id;H.step=4;logE('Traque de Corvin Teague');renderDock();}},{label:'Pas encore prêt',ghost:true,fn:()=>{H.step=3;}}];
      dialogue([{who:'vesna',text:'Tu l\'as eu avant moi. Respect. Alors je vais te dire pourquoi je chasse vraiment.'},
        {who:'vesna',text:'Corvin Teague. Ancien amiral de la Guilde, passé chez les pirates avec la moitié de sa flotte. C\'est lui qui a abattu le convoi de mon frère. Il se cache dans Le Voile, la poche de nébuleuse absente des cartes.'},
        {who:'vesna',text:P.disc.includes('veil')?'Tu connais déjà le chemin, à ce qu\'il paraît. Cinq étoiles, trois escortes. Seule, je n\'y arriverai pas.':'Voici les coordonnées. Cinq étoiles, trois escortes. Seule, je n\'y arriverai pas.'}],ch,'La Chasseuse');
      if(!P.disc.includes('veil'))setTimeout(()=>discover('veil','coordonnées de Vesna'),200);}}
  else if(H.step===3)dialogue([{who:'vesna',text:'Teague t\'attend dans Le Voile. Tu viens ?'}],[{label:'Traquer Teague',sub:'Prime de 18 000 cr · ★★★★★',fn:()=>{const m2=huntMission(2);P.missions.push(m2);P.tracked=m2.id;H.step=4;renderDock();}},{label:'Pas encore',ghost:true}],'La Chasseuse');
  else if(H.step===4)talk('vesna','Teague est dans Le Voile. Prépare ton vaisseau : boucliers, armement, et des nerfs solides.',[{label:'Compris'}],'La Chasseuse');
  else if(H.step===5){const m=P.missions.find(x=>x.hunt===2);if(m&&m.killed&&P.at!=='kest_1'){talk('vesna','Rejoins-moi à l\'Avant-poste Banquise.',[{label:'J\'arrive'}]);return;}
    if(m&&m.killed){talk('vesna','Livre d\'abord le contrat, que la prime soit à ton nom. Ensuite on parle.',[{label:'D\'accord'}]);return;}
    dialogue([{who:'vesna',text:'Teague est mort. Mon frère peut reposer. (Elle reste longtemps silencieuse.) La Guilde voulait le juger. Il y aura des questions sur qui l\'a abattu.'},
      {who:'vesna',text:'Je peux dire que c\'était moi : tu restes discret, et je t\'offre mon viseur. Ou tu revendiques la victoire : la Guilde te couvrira d\'honneurs, et nos chemins se sépareront.'}],
      [{label:'Laisser Vesna revendiquer Teague',sub:'Elle t\'offre son viseur et propose de rejoindre ton équipage',fn:()=>{H.step=6;H.end='vesna';P.stash.push(rareItem('lvesna',{title:'Œil de Vesna',maker:'Vesna Kraal',owners:['Vesna Kraal','toi'],famous:true}));logE('Teague : Vesna revendique la victoire, elle t\'offre son viseur');
          if(P.crew.length<crewMax()){P.crew.push({id:uid(),name:'Vesna Kraal',role:'gunner',morale:90,pal:CHARS.vesna.pal,origin:'Chasseuse de primes'});toast('Vesna Kraal rejoint l\'équipage','good');}else toast('Vesna te laisse son viseur (entrepôt)','good');CHARS.vesna.st=null;checkAch();renderDock();}},
       {label:'Revendiquer la victoire',sub:'+5 000 cr de la Guilde, réputation Guilde en hausse',ghost:true,fn:()=>{H.step=6;H.end='moi';P.credits+=5000;addFrep('guild',12);logE('Teague : tu revendiques la victoire');CHARS.vesna.st=null;talk('vesna','Comme tu voudras. Bonne chasse, coursier.',[{label:'…'}],'La Chasseuse');checkAch();renderDock();}}],'La Chasseuse');}
  else talk('vesna','La chasse, c\'est la patience. Le reste, c\'est du bruit.',[{label:'Au revoir'}]);}
const _contactsHere=contactsHere;
contactsHere=function(){return _contactsHere().filter(([k])=>k!=='vesna'||(P.hunt&&P.hunt.step>=1&&P.hunt.step<6));};
const _talkTo=talkTo;
talkTo=function(k){if(k==='vesna')return vesnaTalk();_talkTo(k);};
const _boardCard4=boardCard;
boardCard=function(m){let h=_boardCard4(m);if(m.type==='bounty'){const c=['','#8fe36b','#c3e36b','#ffb02e','#ff7a1a','#ff2b6a'][m.diff];h=h.replace('<b>',`<span class="tag" style="background:${c};color:#000">${'★'.repeat(m.diff)} ${DIFFN[m.diff]}</span> <b>`);}
  if(m.type==='recup')h=h.replace('<b>','<span class="tag t-req">Recherche</span> <b>');return h;};
