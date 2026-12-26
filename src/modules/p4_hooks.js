
/* ---------- crochets du moteur ---------- */
function onJump(a,b){const k=linkKey(a,b);P.routes[k]=(P.routes[k]||0)+1;P.lastLink=k;bump('jumps');P.wear=Math.min(100,(P.wear||0)+0.8*wearK());crewReact('jump',0.4);
  const u=P.routes[k];if(u===5||u===10||u===20)toast(u>=10?'Route familière : les pirates commencent à connaître ton passage':'Route familière : saut moins cher sur cette liaison');}
function onArrive(sid){if(!P.stats.vis.includes(sid))P.stats.vis.push(sid);checkAch();
  const u=P.lastLink?P.routes[P.lastLink]||0:0;if(u>=12&&Math.random()<0.4)radio({name:'Fréquence inconnue',pal:{bg:'#14151b',skin:'#7a5338',hair:'#0d0d10',acc:'#ff4d5e',style:0,extra:'visor'}},'On connaît ta route par cœur, coursier. On t\'attendait.','Brouillé');
  const q=P.q;if(q&&!q.done&&P.camp!=='esp'){
    if(q.s>=5&&q.s<=6&&sid==='corvus'&&!q.r3){q.r3=1;radio({name:'Voix inconnue',pal:CHARS.sera.pal},'Ada ? … Non. Tu n\'es pas elle. Mais tu portes son colis.','Fréquence ancienne');}
    if(q.s===16&&sid==='corvus'&&!q.r6){q.r6=1;radio('teo','Tu y es, petit. Le Vigilance garde le portail mort. Une fois tombé, le portail s\'allumera pour toi.','Message enregistré');}
    if(q.s===17&&sid==='lumen'&&!q.r7){q.r7=1;radio('sera','Vaisseau inconnu, ici Havre de Lumen. Approche lentement. Nous n\'avons pas vu de visiteur depuis dix ans.','Lumen');}
    if(q.s===18&&sid==='lumen'&&!q.r8){q.r8=1;radio('kael','Alors c\'est toi, le coursier d\'Ada. Tu aurais dû vendre quand je te l\'ai proposé.','Directeur Kael');}}
  if(debtActive()&&P.debt.recov&&SETTINGS.pirates&&Math.random()<0.7)setTimeout(()=>{if(state!=='fly')return;spawnPirate('racket');const e=enemies[enemies.length-1];if(e){e.recov=true;try{e.marker.el.querySelector('.lab').firstChild.textContent='Recouvreurs ';}catch(_){}}},rnd(6000,12000));
  if((sid==='ombra'||sid==='thal')&&!P.disc.includes('veil')&&P.coords.veil>=2&&Math.random()<0.5)radio({name:'Ordinateur de bord',pal:{bg:'#0b1c2e',skin:'#9aa3ae',hair:'#2a2d33',acc:'#00f0ff',style:0,extra:'visor'}},'Interférences étranges près d\'ici. Encore un relevé et on pourra trianguler.','Navigation');}
function onDock(){if(!P.stats.vis.includes(P.sys))P.stats.vis.push(P.sys);
  // départs d'équipage
  for(const c of P.crew.slice())if(c.morale<=15){P.crew=P.crew.filter(x=>x!==c);dockMsgs.push({bad:true,text:`${c.name} quitte l'équipage : « Je ne peux plus cautionner ta façon de faire. »`});logE(`${c.name} a quitté l'équipage`);}
  for(const m of P.missions)if(m.secret==='captive'&&m.knock){revealCaptive(m,'Pendant le vol, des coups sourds venaient de la soute. À quai, tu ouvres.');}
  if(debtDue())queueSheet(debtScene);
  for(const p of P.pend.splice(0))p();
  checkTraits();checkAch();renderDock();}
function afterDeliver(m,bd){bump('deliv');gainXp(12+Math.round(Math.max(0,bd.total)/18),m.contract?'contrat':'');if(m.contract)bump('contracts');const sid=stSys(m.to),f=m.type==='smug'||m.type==='captive'||m.type==='arr'?'free':(m.fac||sysF(stSys(m.from||P.at)));
  if(m.type==='smug'){bump('smugOK');crewReact('smug');addFrep('free',3);addFrep('guild',-1);}
  else if(m.type==='arr'){P.debt.amt=Math.max(0,P.debt.amt-1500);P.debt.arr=null;bump('smugOK');toast('Arrangement tenu : dette −1 500 cr','good');logE('Arrangement de Marrow livré (dette −1 500 cr)');if(P.debt.amt<=0)queueSheet(debtFreed);}
  else if(m.type==='captive'){bump('captiveDel');addFrep('free',8);addFrep('guild',-10);crewReact('captive',1.5);logE(`Cargaison humaine livrée à ${stName(m.to)}`);}
  else if(m.freed){bump('freed');addFrep('guild',6);addFrep('free',-12);addFrep('mine',2);addRep(sid,10);crewReact('free',1.5);logE(`${m.pax||'Des'} personnes libérées déposées à ${stName(m.to)}`);
    P.pend.push(()=>queueSheet(()=>talk({name:'Une des personnes libérées',role:'Ancienne captive',pal:randPal('freed'+m.id)},'Nous ne savons même pas ton nom. Nous ne l\'oublierons pas, quel qu\'il soit.',[{label:'Prenez soin de vous'}],'Libérés')));
    if(Math.random()<0.45)offerRecruit('Libérée de la soute');
    setTimeout(()=>{if(state==='fly')return;},0);}
  else{addFrep(f,m.premium?3:2);crewReact('deliv',0.5);}
  if(m.secret==='captive'){bump('captiveBlind');logE('Plus tard, tu apprends que les conteneurs scellés contenaient des personnes');P.pend.push(()=>{});
    queueSheet(()=>talk({name:'Nouvelle de la station',role:'Rumeur du quai',pal:randPal('rumeur')},'Les conteneurs que tu as livrés… On a entendu frapper dedans quand les dockers les ont déchargés. C\'étaient des gens.',[{label:'…'}],'Après coup'));crewReact('captive');}
  if((m.type==='deliv'||m.type==='express'||m.type==='multi')&&!m.opened){P.discr=Math.min(100,P.discr+2);}
  if(m.type==='pax'&&!m.freed&&m.sat>=80){bump('paxOK');if(!m.rescue&&Math.random()<0.2)offerRecruit('Ancien passager');}
  if(m.rescue&&Math.random()<0.3)offerRecruit('Rescapée d\'un naufrage','medic');
  if(m.left>m.time*0.4)bump('early');if(m.type==='express'&&m.left>m.time*0.4)bump('expBonus');if(m.left<0)crewReact('late');
  if(m.story&&m.story.arc==='pilote'&&AR.pilote.steps[m.story.step+1]&&AR.pilote.steps[m.story.step+1].outro){}
  checkTraits();checkAch();save();}
function onWreck(){if(Math.random()<0.2)addFrag(null,'épave');if(Math.random()<0.06){const it=rareItem(pick(RARE_POOL));P.stash.push(it);toast(`Pièce rare récupérée : ${itemName(it)} (entrepôt)`,'good');logE(`Pièce rare trouvée dans une épave : ${itemName(it)}`);}
  if(['ombra','thal','vesper'].includes(P.sys)&&!P.disc.includes('veil')&&Math.random()<0.3)addCoord('journal de bord de l\'épave');crewReact('wreck');checkAch();}
function onDistressHelped(d){bump('helped');gainXp(25);crewReact('distress');if(hasT('samaritain')){const b=ri(8,16)*10;P.credits+=b;toast(`Bon Samaritain : +${b} cr de gratitude`,'good');}if(Math.random()<0.15)addFrag(null,'cadeau de l\'équipage secouru');checkTraits();checkAch();}
function onKill(e){bump('kills');gainXp(15);crewReact('kill');addFrep('guild',1);if(e.recov){P.debt.amt=Math.round(P.debt.amt*1.05);toast('Marrow n\'appréciera pas : dette +5 %','bad');}checkTraits();}
function onPay(e){crewReact('pay');if(e.recov){P.debt.amt=Math.max(0,P.debt.amt-e.demand);P.debt.next=flightClock+DEBT_PERIOD;P.debt.missed=0;P.debt.recov=false;toast('Échéance réglée auprès des recouvreurs','good');}}

/* ---------- missions : factions, colis confidentiels, cargaisons « sans questions » ---------- */
const _genMissions=genMissions;
genMissions=function(stId){const out=_genMissions(stId),sid=stSys(stId),s=S[sid];
  for(const m of out){m.fac=(m.type==='smug')?'free':sysF(sid);
    if(m.type==='smug'&&Math.random()<0.45){m.good=pick(['arms','stim']);m.reward=r10(m.reward*1.2);}}
  if(P.discr>=60&&Math.random()<0.5){const o=Object.values(ST).filter(x=>x.sys!==sid&&known(x.sys)),d=pick(o),h=dist(sid,d.sys);
    out.push({type:'deliv',sealed:true,to:d.id,units:ri(1,2),fragile:false,cond:100,reward:r10(260*(1+h)+150),time:Math.round(110+h*90),id:MID++,from:stId,fac:sysF(sid)});}
  if(!s.strict&&Math.random()<0.18){const o=Object.values(ST).filter(x=>x.sys!==sid&&known(x.sys)&&!S[x.sys].strict),d=pick(o);if(d){const h=dist(sid,d.sys),u=ri(3,5);
    out.push({type:'deliv',secret:'captive',to:d.id,units:u,fragile:false,cond:100,reward:r10(u*260*(1+h*0.6)+400),time:Math.round(120+h*95),id:MID++,from:stId,fac:'free',note:'Conteneurs scellés. Pas de questions, pas d\'ouverture.'});}}
  return out;};

/* ---------- prime : traits, discrétion, associé ---------- */
breakdown=function(m){let base=m.reward,lab='Prime de base';
  if(m.type==='multi'){const sp=m.stops.find(x=>!x.done),i=m.stops.indexOf(sp);base=Math.round(m.reward*sp.units/m.total);lab=`Prime de l'étape ${i+1}/${m.stops.length}`;}
  const lines=[[lab,base]];let r=base;const add=(t,v)=>{if(!v)return;lines.push([t,v]);r+=v;};
  if(m.type==='express'&&m.left>m.time*0.4)add('Bonus express (très en avance)',r*0.25);
  if(m.req==='via'&&!m.viaDone)add(`Détour par ${S[m.via].name} non effectué`,-r*0.4);
  if(m.left<0)add(`Retard de ${ftime(-m.left).replace('−','')} : prime réduite de ${hasT('ponctuel')?60:50} %`,-r*(hasT('ponctuel')?0.6:0.5));
  if(m.type==='deliv'&&m.fragile&&m.cond<100)add(`Cargaison abîmée (état ${Math.round(m.cond)} %)`,-r*(1-m.cond/100));
  if(m.type==='pax'&&m.sat<100&&!m.freed)add(`Satisfaction des passagers : ${Math.round(m.sat)} %`,-r*(0.6-0.6*m.sat/100));
  if(m.pilfered)add('Le destinataire a remarqué qu\'il manquait une pièce',-r*0.6);
  if(['deliv','express','multi'].includes(m.type)&&!m.sealed&&r>0){if(hasT('ponctuel')&&m.left>0)add('Trait · Réputation de ponctualité',r*0.1);if(P.discr<30)add('Discrétion douteuse : les clients se méfient',-r*0.1);}
  if(m.type==='pax'&&hasT('hote')&&r>0)add('Trait · Hôte attentionné',r*0.1);
  if(m.type==='order'&&hasT('hote'))add('Trait · Hôte attentionné (revers)',-r*0.05);
  if((m.type==='smug'||m.type==='captive')&&hasT('scrupules'))add('Trait · Sans scrupules',r*0.15);
  if(m.fac==='free'&&hasT('liberateur')&&r>0)add('Trait · Libérateur (la Fraternité paie moins)',-r*0.1);
  if(P.debt&&P.debt.partner&&r>0)add('Associé d\'Ilse Marrow',r*0.05);
  return {lines,total:Math.round(r)};};
const _addRep=addRep;
addRep=function(sid,n){if(n>0){if(hasT('liberateur'))n*=1.1;if(hasT('sangfroid')&&S[sid].strict)n*=0.75;n=Math.round(n);}_addRep(sid,n);};
const _abandon=abandon;
abandon=function(id){const m=P.missions.find(x=>x.id===id);if(m&&m.notimer)return;if(m&&!m.freed){addRep(stSys(m.from||P.sys),-2);addFrep(m.fac,-1);}if(m&&m.arr&&P.debt){P.debt.arr=null;P.debt.amt+=500;toast('Marrow n\'aime pas qu\'on la lâche : dette +500 cr','bad');}_abandon(id);};
storyNext=function(arc){closeSheet();const a=AR[arc],i=P.arcs[arc]||0,st=a.steps[i];if(!st)return;
  if(st.outro&&st.at===P.at){P.arcs[arc]=99;let gift='';P.credits+=st.credits||0;for(const k in st.rep||{})addRep(k,st.rep[k]);
    if(st.gift){const it=newItem('e2');P.stash.push(it);gift=' · Offert : '+MODS.e2.name+' (dans ton entrepôt, à installer à l\'atelier)';}
    sfx.cash();renderDock();logE(`Histoire terminée : ${a.title}`);showSheet(`<header><span class="tag t-story">Histoire terminée</span><h2>${esc(a.title)}</h2></header><p>${esc(st.outro)}</p><p class="muted">+${fmt(st.credits||0)} cr${gift}</p><footer><span></span><button class="btn" data-act="close">Fermer</button></footer>`);}
  else if(st.m&&st.at===P.at){showSheet(`<header><span class="tag t-story">Histoire · ${esc(a.title)}</span><h2>Suite de l'histoire</h2></header><p>${esc(st.intro)}</p><footer><button class="btn ghost" data-act="close">Plus tard</button><button class="btn" data-act="storyacc2" data-k="${arc}">Accepter · +${fmt(st.m.reward)} cr</button></footer>`);}};
pvShow=function(id,up,hi){const lv=PV_LIV!=null?PV_LIV:(id===P.shipId?P.livery:'orig');const key=id+'|'+lv+'|'+(PV_TRAIL==null?'':PV_TRAIL);if(PVW.key===key)return;PVW.key=key;if(PVW.body)pvScene.remove(PVW.body);
  PVW.body=makeShipModel(id);applyLivery(PVW.body,lv);if(PV_TRAIL!=null)addPreviewTrails(PVW.body,PV_TRAIL);pvScene.add(PVW.body);PVW.R=PVW.body.userData.len*(PV_TRAIL!=null?2.1:1.7)+3;};
function addPreviewTrails(body,col){const u=body.userData;for(const ep of u.engines){const c=new THREE.Color(col==='auto'?(ep.col||0xffa75a):col);const r=Math.max(0.12,Math.min(ep.r||0.25,0.6))*0.9,L=u.len*1.1;
  for(const [k,op] of[[1,0.85],[1.8,0.35]]){const g=new THREE.ConeGeometry(r*k,L,16,1,true);g.rotateX(Math.PI/2);g.translate(0,0,L/2);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op*0.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.copy(ep);body.add(m);}}}

/* ---------- boucle lente (1 s) ---------- */
setInterval(()=>{if(!started||!P.stats)return;
  for(const e of EVENTS)if(!e.heard&&evKnown(e)){e.heard=true;const d=dist(P.sys,e.sys);toast(`Infos galactiques${d?` (de ${S[e.sys].name}, ${d} saut${d>1?'s':''})`:''} · ${e.text}`);sfx.alert();}
  if(state==='fly'){if(crewHas('mech')&&P.hull<maxHull())P.hull=Math.min(maxHull(),P.hull+0.4);
    for(const m of P.missions)if(m.secret==='captive'&&!m.knock){m.ft=(m.ft||0)+1;if(m.ft>35&&Math.random()<0.03){m.knock=true;radio(P.crew[0]?{name:P.crew[0].name,pal:P.crew[0].pal}:{name:'Capteurs de soute',pal:{bg:'#14151b',skin:'#9aa3ae',hair:'#2a2d33',acc:'#ff4d5e',style:0,extra:'visor'}},'Tu entends ça ? Ça frappe… depuis l\'intérieur des conteneurs.','Soute');}}
    if(debtActive()&&!P.debt.warned&&P.debt.next-flightClock<60&&P.debt.next-flightClock>0){P.debt.warned=true;radio('marrow','Échéance dans une minute. J\'espère que tu as de quoi.','Créancière');}
    if(debtActive()&&flightClock<P.debt.next-60)P.debt.warned=false;
    if(hasT('samaritain')&&Math.random()<0.004&&typeof spawnDistress==='function'&&!distress.some(d=>!d.done))spawnDistress();}
},1000);
function stormSlow(){const s=modStat('storm');return s<0?1.3:1-0.45*(1-Math.min(0.9,s));}
const _objective=objective;
objective=function(m){if(m.type==='quest')return {sys:stSys(m.to),st:m.to,label:`Accoster à ${ST[m.to].name} : ${m.short}`};return _objective(m);};
