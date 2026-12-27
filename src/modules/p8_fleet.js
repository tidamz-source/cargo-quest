let PV_LIV=null,PV_TRAIL=null,cusLiv=null,cusTrail=null;

/* ---------- niveau de pilote ---------- */
const xpAt=L=>Math.round(60*Math.pow(L-1,1.7));
function pilotLvl(){let L=1;while(L<20&&(P.xp||0)>=xpAt(L+1))L++;return L;}
function gainXp(n,why){if(!P.stats)return;const b=pilotLvl();P.xp=(P.xp||0)+n;const a=pilotLvl();
  if(a>b){const un=RLVL.map((v,i)=>v>b&&v<=a?RAR[i]:null).filter(Boolean);logE(`Niveau de pilote ${a}`);toast(`Niveau de pilote ${a} !${un.length?' Vaisseaux '+un.join(', ').toLowerCase()+' débloqués':''}`,'good');sfx.ok();}}
function lvlBadge(){const L=pilotLvl(),a=xpAt(L),b=xpAt(L+1),pc=L>=20?100:clamp(((P.xp||0)-a)/(b-a),0,1)*100;
  return `<div class="rep"><span>Pilote niveau <b>${L}</b>${L<20?` · ${fmt((P.xp||0)-a)}/${fmt(b-a)} XP`:''}</span><i><b style="width:${pc}%;background:var(--acc2)"></b></i></div>`;}

/* ---------- statistiques effectives et radar ---------- */
const armRating=()=>+(SH().arm+MS('laser')*4).toFixed(1);
const effStats=()=>({speed:maxSpd(),hold:cap(),cab:cabins(),arm:armRating(),hull:maxHull()});
const STATN=[['speed','Vitesse',100],['hold','Soute',250],['cab','Passagers',30],['arm','Armement',12],['hull','Blindage',500]];
function radarSVG(a,b,col){const R=58,c=80,pt=(v,i,k)=>{const ang=-Math.PI/2+i*2*Math.PI/5,r=R*clamp(v,0.04,1)*(k||1);return [c+Math.cos(ang)*r,c+Math.sin(ang)*r];};
  const poly=(o,stroke,fill)=>`<polygon points="${STATN.map(([k,,m],i)=>pt(o[k]/m,i).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  let g='';for(const k of[0.25,0.5,0.75,1])g+=`<polygon points="${STATN.map((_,i)=>pt(k,i).join(',')).join(' ')}" fill="none" stroke="#2a303b"/>`;
  STATN.forEach(([k,l],i)=>{const [x,y]=pt(1.22,i);g+=`<text x="${x}" y="${y+3}" style="font:600 9.5px Barlow;fill:#aab2bd;text-anchor:middle">${l}</text>`;});
  if(b)g+=poly(b,'#9aa3ae','rgba(154,163,174,.12)');g+=poly(a,col||'#00f0ff','rgba(0,240,255,.22)');
  return `<svg viewBox="0 0 160 160" style="width:150px;height:150px;flex:none">${g}</svg>`;}
const shipStats=d=>({speed:d.speed,hold:d.hold,cab:d.cab,arm:d.arm,hull:d.hull});
function statTable(d,cmp){return `<div class="stats">${STATN.map(([k,l])=>{const v=d[k],c=cmp?cmp[k]:v,dd=Math.round((v-c)*10)/10;return `<span class="st"><small>${l}</small><b>${Math.round(v*10)/10}</b>${dd?`<em class="${dd>0?'okc':'warn'}">${dd>0?'+':''}${dd}</em>`:''}</span>`;}).join('')}</div>`;}
const rarTag=r=>`<span class="tag" style="background:${RCOL[r]};color:#000">${RAR[r]}</span>`;

/* ---------- accès aux vaisseaux ---------- */
function condOK(c){if(!c)return true;const any=Object.keys(FACT).some(f=>frepLvl(f)>=3);
  return c==='free'?frepLvl('free')>=3:c==='mine'?frepLvl('mine')>=3:c==='quest'?(P.camp==='esp'||!!(P.q&&P.q.done)):c==='anyfac'?any:c==='nova'?pilotLvl()>=18&&(P.camp==='esp'||!!(P.q&&P.q.done))&&any:true;}
const CONDT={free:'Fraternité du Vide : Honoré',mine:'Compagnie Orion : Honoré',quest:'Terminer « Le Dernier Colis »',anyfac:'Être Honoré par une faction',nova:'Niveau 18, « Le Dernier Colis » terminé et une faction Honoré'};
const condTxt=c=>P.camp==='esp'&&c==='nova'?'Niveau 18 et une faction Honoré':CONDT[c];
function shipLockWhy(d){if(pilotLvl()<RLVL[d.r])return `Niveau de pilote ${RLVL[d.r]} requis`;if(d.cond&&!condOK(d.cond))return condTxt(d.cond);return '';}
const shipValue=()=>Math.round((P.shipPaid||SH().price*0.35)*(0.8-0.3*(P.wear||0)/100));
const modsValue=()=>P.mods.reduce((a,x)=>a+Math.round(itemVal(x)*0.6),0);
const tradeValue=()=>shipValue()+modsValue();
const shipPriceR=d=>Math.round(d.price*disc());

/* ---------- garage d'occasion ---------- */
const DEFECTS={fuite:{name:'Réservoir qui fuit',txt:'−20 % de carburant max'},toux:{name:'Moteur qui tousse',txt:'−6 % de vitesse'},bruit:{name:'Cabines bruyantes',txt:'les passagers s\'impatientent 30 % plus vite'},
  fissure:{name:'Coque fissurée',txt:'−12 % de coque max'},visee:{name:'Canons mal alignés',txt:'−20 % de dégâts'},capteur:{name:'Radar fatigué',txt:'portée radar −40 %'}};
let garageSel=0;
function openGarage(){const commons=SHIPCAT.filter(d=>d.r===0),fams=[...new Set(commons.map(d=>d.fam))].sort(()=>Math.random()-0.5).slice(0,3);
  const dfs=Object.keys(DEFECTS).sort(()=>Math.random()-0.5),lvs=LIVERIES.slice(1).sort(()=>Math.random()-0.5);P.garage=fams.map((f,i)=>{const d=pick(commons.filter(x=>x.fam===f));return {id:d.id,wear:ri(30,55),defect:dfs[i],liv:i===0?'orig':lvs[i].id,price:Math.round(d.price*rnd(0.3,0.37)/50)*50};});
  garageSel=0;dockTab='garage';renderDock(true);}
function garageTab(){const o=P.garage[garageSel],d=SC[o.id];
  const list=P.garage.map((g,i)=>{const s=SC[g.id];return `<button class="li nl ${i===garageSel?'on':''}" data-act="x-gsel" data-k="${i}"><span class="lt"><b>${esc(s.name)}</b><small>${esc(s.cat)} · usure ${g.wear} % · ${esc(DEFECTS[g.defect].name)}</small></span><span class="lp">${fmt(g.price)} cr</span></button>`;}).join('');
  return `<p class="muted">Garage d'occasion de Halo. Trois vieux vaisseaux communs, déjà usés, chacun avec un petit défaut qu'un mécano expert saura réparer. Tu as ${fmt(P.credits)} cr.</p>
  <div class="split"><div class="lst">${list}</div><div class="pvbox"><div class="pvslot sm" id="pvslot"><span class="pvcap">${esc(d.name)} · ${esc(d.cat)} d'occasion</span></div>
   <div class="pvinfo"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${radarSVG(shipStats(d))}<div>${rarTag(d.r)} <b>${esc(d.name)}</b><p class="sub">${esc(d.cat)} · grille de ${slotsOf(d.id)} cases · ${d.tank} de carburant</p>${statTable(shipStats(d))}
   <p class="sub">Usure ${o.wear} % (vitesse réduite au-delà de 50 %) · <span class="warn">${esc(DEFECTS[o.defect].name)} : ${esc(DEFECTS[o.defect].txt)}</span></p></div></div>
   <div class="bb" style="justify-content:flex-start"><button class="btn" data-act="x-gbuy" ${P.credits<o.price?'disabled':''}>Acheter · ${fmt(o.price)} cr</button></div></div></div></div>`;}
function buyUsed(){const o=P.garage[garageSel];if(P.credits<o.price)return;P.credits-=o.price;P.shipId=o.id;P.shipPaid=o.price;P.wear=o.wear;P.defect=o.defect;P.livery=o.liv;P.garage=null;P.mods=[];
  P.hull=maxHull();P.fuel=maxFuel();setPlayerShip(o.id);placeDocked();PVW.key='';PV_LIV=null;dockTab='missions';sfx.cash();logE(`Premier vaisseau : ${SC[o.id].name} d'occasion (${DEFECTS[o.defect].name})`);
  if(P.camp==='esp')talk('mado',`Un ${SC[o.id].name}. Pas vraiment discret, mais le Cadastre aime les pilotes qui commencent petit. Je t'attends ici même, à Station Halo.`,[{label:'En route',fn:()=>renderDock(true)}],'Mado Ferrière · Cadastre');
  else talk('marrow',`Un ${SC[o.id].name}. Il tiendra… peut-être. Va voir Brann à la Forge Rouille, et n'oublie pas mon échéance.`,[{label:'En route',fn:()=>renderDock(true)}],'Créancière');}

/* ---------- chantier : 30 vaisseaux, reprise et vente relais ---------- */
let yardRar=null;
yardTab=function(){const cur=SH(),here=P.sys,sel=SC[yardSel||cur.id],tv=tradeValue();
  const sold=d=>d.at.includes(here);const rr=yardRar==null?Math.min(4,RLVL.filter(v=>v<=pilotLvl()).length-1):yardRar;
  const tabs=`<div class="subtabs">${RAR.map((n,i)=>`<button class="${rr===i?'on':''}" data-act="x-yrar" data-k="${i}" style="${rr===i?`background:${RCOL[i]}`:''}">${n}</button>`).join('')}</div>`;
  const list=SHIPCAT.filter(d=>d.r===rr).map(d=>{const own=d.id===cur.id,lock=shipLockWhy(d),here2=sold(d);
    return `<button class="li nl ${d.id===sel.id?'on':''} ${!here2&&!own?'inc':''}" data-act="yardsee" data-k="${d.id}"><span class="lt"><b>${esc(d.name)}</b><small>${esc(d.cat)}${own?' · ton vaisseau':''}${!here2&&!own?' · pas vendu ici':''}${lock&&!own?' · verrouillé':''}</small></span><span class="lp">${fmt(shipPriceR(d))} cr</span></button>`;}).join('');
  const own=sel.id===cur.id,lock=shipLockWhy(sel),net=shipPriceR(sel)-tv,here2=sold(sel),fit=own?'':shipFitNew(sel.id);
  const why=own?'':!here2?`Vendu à : ${sel.at.map(s=>known(s)?S[s].station:'un lieu que tu ne connais pas').join(', ')}`:lock||fit||(P.credits<net?`Il manque ${fmt(net-P.credits)} cr`:'');
  const det=`<div class="pvinfo"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${radarSVG(shipStats(sel),own?null:effStats(),RCOL[sel.r])}<div style="flex:1;min-width:180px">${rarTag(sel.r)} <b>${esc(sel.name)}</b> <span class="muted">· ${esc(sel.cat)} · grille ${slotsOf(sel.id)} cases · ${sel.tank} de carburant · niveau ${RLVL[sel.r]}</span>
    ${sel.perk?`<p class="sub" style="color:var(--yel)">${esc(sel.perk)}</p>`:''}${statTable(shipStats(sel),own?null:effStats())}${handling(sel)}${sel.cond&&!(P.camp==='esp'&&sel.cond==='quest')?`<p class="sub">Condition : ${esc(condTxt(sel.cond))} ${condOK(sel.cond)?'<span class="okc">✓</span>':'<span class="warn">✗</span>'}</p>`:''}</div></div>
    ${own?'<span class="muted">C\'est ton vaisseau. Le gris du radar montre tes stats actuelles avec tes modules actifs quand tu regardes un autre modèle.</span>':`<p class="sub">Vente relais : reprise de ton ${esc(cur.name)} ${fmt(shipValue())} cr + modules installés ${fmt(modsValue())} cr = <b>${fmt(tv)} cr</b>. Les modules de l'entrepôt sont conservés.</p>
    <div class="bb" style="justify-content:flex-start"><button class="btn" data-act="x-buyship" data-k="${sel.id}" ${why?'disabled':''}>${net>=0?`Échanger · ${fmt(net)} cr à payer`:`Échanger · +${fmt(-net)} cr`}</button><small class="muted">Prix ${fmt(shipPriceR(sel))} cr</small></div>${why?`<small class="why">${esc(why)}</small>`:''}`}</div>`;
  return `${tabs}<div class="split"><div class="lst">${list}</div><div class="pvbox"><div class="pvslot sm" id="pvslot"><span class="pvcap">${esc(sel.name)} · ${RAR[sel.r]}</span></div>${det}</div></div>
  <p class="muted">Un seul vaisseau à la fois : l'ancien et ses modules installés sont repris, tu ne paies que la différence. Retire d'abord à l'entrepôt les modules que tu veux garder. Les vaisseaux légendaires ne se vendent que dans des concessions hors des cartes.</p>`;};
function shipFitNew(id){const d=SC[id];if(goodsUsed()+missionUnits()>d.hold)return `Soute de base trop petite pour ton chargement (${goodsUsed()+missionUnits()}/${d.hold})`;if(paxUsed()>d.cab)return `Pas assez de cabines de base pour tes passagers (${paxUsed()}/${d.cab})`;return '';}
function buyShip2(id){const d=SC[id];if(id===P.shipId||shipLockWhy(d)||shipFitNew(id)||!d.at.includes(P.sys))return;const tv=tradeValue(),net=shipPriceR(d)-tv;if(P.credits<net)return;
  const old=SH().name;P.credits-=net;P.mods=[];P.shipId=id;P.shipPaid=shipPriceR(d);P.wear=0;P.defect=null;P.livery='orig';P.hull=maxHull();P.fuel=Math.min(P.fuel,maxFuel());
  setPlayerShip(id);placeDocked();yardSel=null;PVW.key='';sfx.cash();logE(`Vente relais : ${old} → ${d.name} (${RAR[d.r]})`);gainXp(20);
  while(P.crew.length>crewMax()){const c=P.crew.pop();toast(`${c.name} descend : plus de couchette pour l'équipage`,'bad');}
  toast(`${d.name} livré au quai, à neuf`,'good');checkAch();renderDock(true);}

/* ---------- contrats exigeants ---------- */
const REQN={speed:'vitesse',hold:'soute',cab:'cabines',arm:'armement',hull:'blindage'};
function reqFail(m){if(!m.req2)return '';const e=effStats();for(const k in m.req2)if(e[k]<m.req2[k])return `Exige ${REQN[k]} ${m.req2[k]} (toi : ${Math.round(e[k]*10)/10})`;return '';}
const _gen2=genMissions;
genMissions=function(stId){const out=_gen2(stId),sid=stSys(stId),L=pilotLvl(),tier=L>=12?3:L>=8?2:L>=4?1:0;
  for(const m of out)m.reward=r10(m.reward*(1+0.08*(L-1)));
  const others=Object.values(ST).filter(o=>o.sys!==sid&&known(o.sys)),nC=1+(tier>=2?1:0)+(Math.random()<0.4?1:0);
  for(let i=0;i<nC;i++){const t=pick(['convoi','express','croisiere','zone']);let m=null;
    if(t==='convoi'){const H=[40,80,140,200][tier],d=pick(others.filter(o=>dist(sid,o.sys)<=2)),h=dist(sid,d.sys),u=Math.round(H*0.85);
      m={type:'deliv',contract:'Convoi',req2:{hold:H},to:d.id,units:u,fragile:false,cond:100,reward:r10(u*(26+tier*6)*(1+h)),time:Math.round(estTime(path(sid,d.sys))*2.4+90)};}
    else if(t==='express'){const V=[62,72,82,92][tier],d=pick(others.filter(o=>dist(sid,o.sys)>=1&&dist(sid,o.sys)<=3)),h=dist(sid,d.sys);
      m={type:'express',contract:'Express d\'élite',req2:{speed:V},to:d.id,units:2,reward:r10((900+tier*900)*(1+h*0.8)),time:Math.round(routeLen(path(sid,d.sys))/V*1.25+20)};}
    else if(t==='croisiere'){const C=[6,12,18,26][tier],d=pick(others.filter(o=>dist(sid,o.sys)<=2)),h=dist(sid,d.sys);
      m={type:'pax',contract:'Croisière',req2:{cab:C},to:d.id,pax:C,vip:true,sat:100,reward:r10(C*(150+tier*40)*(1+h)),time:Math.round(estTime(path(sid,d.sys))*2+80)};}
    else{const A=[3,5,7,9][tier],Hu=[100,180,260,350][tier],cand=others.filter(o=>S[o.sys].danger>=0.5);if(!cand.length)continue;const d=pick(cand),h=dist(sid,d.sys),u=4+tier*3;
      m={type:'deliv',contract:'Zone rouge',danger:true,req2:{arm:A,hull:Hu},to:d.id,units:u,fragile:false,cond:100,reward:r10((1200+tier*1500)*(1+h*0.7)),time:Math.round(estTime(path(sid,d.sys))*2+90)};}
    if(m){m.id=MID++;m.from=stId;m.fac=sysF(sid);m.premium=true;out.unshift(m);}}
  return out;};
const _canAccept=canAccept;
canAccept=function(m){return _canAccept(m)||reqFail(m);};
const _boardCard3=boardCard;
boardCard=function(m){let h=_boardCard3(m);if(m.req2){const e=effStats();const chips=Object.entries(m.req2).map(([k,v])=>`<span class="tag" style="background:${e[k]>=v?'#8fe36b':'#ff4d5e'};color:#000">${REQN[k]} ${v}</span>`).join(' ');
  h=h.replace('<b>',`<span class="tag" style="background:#ffb02e;color:#000">Contrat · ${esc(m.contract)}</span> ${chips} <b>`);}return h;};
const _openSheet2=openSheet;
openSheet=function(id){_openSheet2(id);const m=(boards[P.at]?boards[P.at].list:[]).find(x=>x.id===id);if(!m||!m.req2)return;const ul=$('#sheetbox .rules');if(!ul)return;const e=effStats();
  ul.insertAdjacentHTML('afterbegin',`<li>Contrat exigeant : ${Object.entries(m.req2).map(([k,v])=>`${REQN[k]} ${v} (toi : ${Math.round(e[k]*10)/10})`).join(', ')}. Active les bons modules à l'atelier pour l'atteindre.</li>`);
  if(m.danger)ul.insertAdjacentHTML('beforeend','<li>Zone rouge : des chasseurs pirates t\'attendent à l\'arrivée dans le système de destination.</li>');};

/* ---------- boucliers, énergie, capteurs ---------- */
const maxShield=()=>Math.round(MS('shield'));
function shieldAbsorb(n){const s=P.shield||0;if(s<=0)return n;const a=Math.min(s,n);P.shield=s-a;return n-a;}
const fireK=()=>1+0.12*MS('power');
const radarK=()=>(1+MS('radar'))*(P.defect==='capteur'?0.6:1);
const seeNeb=()=>MS('neb')>0;
const waveT=()=>WAVE_T/(1+MS('wave'));
let shT=0;
setInterval(()=>{if(!started||!P.stats)return;const mx=maxShield();const box=$('#shBox');if(box)box.classList.toggle('hidden',mx<=0);
  if(state==='fly'){P.shield=Math.min(mx,(P.shield||0)+0.25*MS('shreg')*(1+0.4*MS('power')));if(SH().regen&&P.hull<maxHull())P.hull=Math.min(maxHull(),P.hull+0.25*SH().regen);}else P.shield=mx;
  if(mx>0){$('#hSh').style.width=(P.shield/mx*100)+'%';$('#hShT').textContent=Math.round(P.shield)+'/'+mx;}},250);

/* ---------- zone rouge ---------- */
const _onArrive2=onArrive;
onArrive=function(sid){_onArrive2(sid);for(const m of P.missions)if(m.danger&&stSys(m.to)===sid&&!m.ambushed){m.ambushed=true;toast('Zone rouge : contacts hostiles en approche !','bad');
  if(SETTINGS.pirates)for(let i=0;i<2;i++)setTimeout(()=>{if(state==='fly')spawnPirate('fight');},2500+i*3000);}};
window.onArrive=onArrive;
const _onWreck2=onWreck;
onWreck=function(){_onWreck2();if(MS('wreck')>0){const g=pick(GOODS.filter(x=>!x.illegal)),n=Math.min(ri(2,5),freeCargo());if(n>0){P.cargo[g.id]=(P.cargo[g.id]||0)+n;toast(`Scanner d'épaves : +${n} ${g.name}`,'good');}if(Math.random()<0.25)addFrag(null,'scanner');}};
window.onWreck=onWreck;

/* ---------- défauts d'occasion : réparation chez un mécano ---------- */
function defectHTML(){if(!P.defect||!mechAt(P.at))return '';const c=Math.round(400*disc());const k=mechAt(P.at);
  return `<article class="card"><div><b>Réparer le défaut : ${esc(DEFECTS[P.defect].name)}</b><p class="sub">${esc(DEFECTS[P.defect].txt)} · ${esc(CHARS[k].name)} s'en charge</p></div><div class="right"><button class="btn sm" data-act="x-defect" ${P.credits<c?'disabled':''}>Réparer · ${fmt(c)} cr</button></div></article>`;}

const _undock=undock;undock=function(){if(P.garage){toast('Choisis d\'abord un vaisseau au garage','bad');return;}_undock();};
Object.assign(window,{radarK,fireK,seeNeb,shieldAbsorb,onArrive,onWreck});

/* ---------- onglet Personnalisation : aperçu en direct ---------- */
function customTab(){if(cusLiv==null)cusLiv=P.livery;if(cusTrail==null)cusTrail=TRAILC.find(t=>String(t.col==null?'auto':t.col)===String(P.trailCol)).id;
  const tc=TRAILC.find(t=>t.id===cusTrail),tv=tc.col==null?'auto':tc.col,chL=cusLiv!==P.livery,chT=String(tv)!==String(P.trailCol),cost=(chL?250:0)+(chT?150:0);
  const L=LIVERIES.find(l=>l.id===cusLiv);
  return `<div class="split"><div class="lst" style="max-height:none">
    <h3 style="margin:2px 0 6px">Livrée · 250 cr</h3><div class="swatches">${LIVERIES.map(l=>`<button class="sw ${cusLiv===l.id?'on':''}" data-act="x-cliv" data-k="${l.id}"><i style="background:${l.col?hex(l.col):'conic-gradient(#ff2bd6,#00f0ff,#f2b632,#ff2bd6)'}"></i>${esc(l.name)}${P.livery===l.id?' ✓':''}</button>`).join('')}</div>
    <h3 style="margin:12px 0 6px">Traînées des réacteurs · 150 cr</h3><div class="swatches">${TRAILC.map(t=>`<button class="sw ${cusTrail===t.id?'on':''}" data-act="x-ctrail" data-k="${t.id}"><i style="background:${t.col?hex(t.col):'linear-gradient(90deg,#ffa75a,#7ff3ff)'}"></i>${esc(t.name)}${String(t.col==null?'auto':t.col)===String(P.trailCol)?' ✓':''}</button>`).join('')}</div>
    <p class="muted" style="margin-top:10px">Clique pour essayer : l'aperçu change tout de suite, tu ne paies qu'en validant. ✓ = ce que tu as actuellement.</p></div>
   <div class="pvbox solo"><div class="pvslot big" id="pvslot"><span class="pvcap">${esc(SH().name)} · ${esc(L.name)} · traînées ${esc(tc.name.toLowerCase())}</span></div>
    <div class="pvinfo"><b>${chL||chT?'Essai en cours':'Ton vaisseau actuel'}</b><span>${chL?`Livrée « ${esc(L.name)} »`:''}${chL&&chT?' · ':''}${chT?`Traînées « ${esc(tc.name)} »`:''}${!chL&&!chT?'Choisis une livrée ou une couleur de traînées pour l\'essayer.':''}</span>
     <div class="bb" style="justify-content:flex-start"><button class="btn" data-act="x-capply" ${!cost||P.credits<cost?'disabled':''}>${cost?`Appliquer · ${fmt(cost)} cr`:'Rien à appliquer'}</button>${chL||chT?'<button class="btn ghost" data-act="x-creset">Annuler l\'essai</button>':''}</div></div></div></div>`;}
function applyCustom(){const tc=TRAILC.find(t=>t.id===cusTrail),tv=tc.col==null?'auto':tc.col,chL=cusLiv!==P.livery,chT=String(tv)!==String(P.trailCol),cost=(chL?250:0)+(chT?150:0);
  if(!cost||P.credits<cost)return;P.credits-=cost;if(chL)P.livery=cusLiv;if(chT)P.trailCol=tv;setPlayerShip(P.shipId);placeDocked();PVW.key='';sfx.cash();toast('Personnalisation appliquée','good');logE(`Nouvelle apparence : ${LIVERIES.find(l=>l.id===P.livery).name}`);renderDock();}

/* ---------- abordage des racketteurs : payer ou se battre ---------- */
function racketDialog(e){if(state!=='fly'||sheetOpen)return;const rec=e.recov,can=P.credits>=e.demand;
  const who=rec?{name:'Recouvreurs de Marrow',role:'Ils viennent pour l\'échéance',pal:{bg:'#2a0b2e',skin:'#c99a74',hair:'#1b1220',acc:'#ff2bd6',style:0,extra:'visor'}}:{name:'Racketteur',role:'Pirate · vaisseau Rasoir',pal:{bg:'#14151b',skin:'#7a5338',hair:'#0d0d10',acc:'#ff4d5e',style:3,extra:'scar'}};
  const txt=rec?`L'échéance, coursier. ${fmt(e.demand)} cr, tout de suite, ou on prend sur ta coque.`:pick([`Joli cargo. Lâche ${fmt(e.demand)} cr et on te laisse passer. Sinon, on se sert dans ta soute.`,`${fmt(e.demand)} cr de péage, coursier. C'est notre secteur.`,`Tu payes ${fmt(e.demand)} cr, ou on vérifie si ta coque est aussi solide que tu le crois.`]);
  dialogue([{who,text:txt}],[
    {label:`Payer · ${fmt(e.demand)} cr`,sub:can?'Ils s\'éloignent sans tirer':`Il te manque ${fmt(e.demand-P.credits)} cr`,dis:!can,fn:()=>{if(comms===e||e.state==='demand'){comms=e;payPirate();}}},
    {label:'Se battre',sub:`Armement ${armRating()} · bouclier ${maxShield()} · coque ${Math.round(P.hull)}/${maxHull()}`,ghost:true,fn:()=>{if(e.state!=='demand')return;e.kind='fight';e.state='chase';e.cd=1.2;if(comms===e)hideComms();crewReact('kill',0.3);toast(rec?'Tu refuses de payer les recouvreurs : combat !':'Tu refuses de payer : combat !','bad');sfx.alert();}}],rec?'Recouvrement':'Abordage');}
window.racketDialog=racketDialog;

/* ---------- explications des modules ---------- */
const CATDESC={hold:'Agrandit la soute : plus de colis et de marchandises, et accès aux contrats « Convoi ».',
  cab:'Ajoute des cabines pour embarquer plus de passagers : missions passagers, croisières, rescapés.',
  tank:'Agrandit le réservoir : plus de sauts et de boost entre deux pleins.',
  armor:'Renforce la coque : tu encaisses plus de tirs, d\'astéroïdes et de chocs avant d\'être remorqué.',
  engine:'Augmente la vitesse maximale : trajets plus courts, missions express et contrats « Express d\'élite ».',
  laser:'Rend tes tirs plus puissants. Ton armement compte aussi pour les contrats « Zone rouge ».',
  hidden:'Cache ta cargaison aux scanners : moins de risque de saisie à la douane avec de la contrebande à bord.',
  nav:'Électronique de bord : un ordinateur de saut calcule des trajectoires plus efficaces dans les portails, donc chaque saut consomme moins de carburant. D\'autres modèles aident au commerce ou à l\'information.',
  shield:'Un champ d\'énergie absorbe les dégâts avant la coque, puis se recharge tout seul en vol.',
  sensor:'Améliore le radar et la détection : portée, vision dans les nébuleuses, pirates, épaves, nouvelles.',
  reactor:'Produit de l\'énergie : tir plus rapide, bouclier qui se recharge plus vite, boost plus économe.'};
const FXEXPL={pax:v=>`Tes passagers perdent leur patience ${Math.round(v*100)} % moins vite (chocs, retards, boost).`,storm:v=>v<0?'Les tempêtes ioniques te poussent au lieu de te freiner.':`Les tempêtes ioniques te ralentissent ${Math.round(v*100)} % moins.`,
  neb:()=>'Ton radar et tes repères restent lisibles dans les nébuleuses.',wreck:()=>'Les épaves fouillées rapportent des marchandises en plus et parfois des fragments de plans.',ambush:v=>`Les embuscades pirates sont ${Math.round(v*100)} % moins fréquentes.`,
  wave:v=>`Les infos galactiques t'arrivent ${Math.round(v*100)} % plus vite (l'onde traverse les portails plus vite pour toi).`,rumor:v=>`Les rumeurs du bar coûtent ${Math.round(v*100)} % moins cher.`,trade:v=>`Achats ${Math.round(v*100)} % moins chers et ventes ${Math.round(v*100)} % mieux payées.`,
  burn:v=>`Le boost consomme ${Math.round(v*100)} % de carburant en moins.`,wear:v=>`Contrepartie : ton vaisseau s'use ${Math.round(v*100)} % plus vite.`};
function shipMetrics(){return {'Soute':cap(),'Cabines':cabins(),'Carburant max':maxFuel(),'Coque max':maxHull(),'Vitesse':Math.round(maxSpd()*10)/10,'Armement':armRating(),
  'Carburant par saut':Math.max(5,Math.round(jf()-MS('jump'))),'Bouclier':maxShield(),'Risque de scan douanier':Math.max(3,Math.round((0.45-MS('stealth')-(SH().scan||0))*100))+' %','Portée radar':Math.round(100*radarK())+' %','Énergie':MS('power')};}
function modImpact(it,installed){let a,b;if(installed){b=shipMetrics();const off=it.off;it.off=true;a=shipMetrics();it.off=off;if(off){const t=a;a=b;b=t;}}
  else{a=shipMetrics();P.mods.push(it);b=shipMetrics();P.mods.pop();}
  const rows=Object.keys(a).filter(k=>String(a[k])!==String(b[k])).map(k=>`<span>${k} : <b style="color:var(--paper)">${a[k]}</b> → <b>${b[k]}</b></span>`);
  return rows;}
function modExplain(id,it,installed){const d=MODS[id],k=it&&it.rare?1.3:1,ex=Object.entries(d.fx).filter(([f])=>FXEXPL[f]).map(([f,v])=>FXEXPL[f](v*k));
  const rows=modImpact(it||{id,u:'tmp'},installed);
  return `<span style="color:#dfe3e8">${esc(CATDESC[d.ic]||'')}</span>${ex.map(t=>`<span>${esc(t)}</span>`).join('')}${rows.length?`<div class="prov" style="margin:2px 0"><span class="muted">${installed?'Effet de ce module sur ton vaisseau':'Sur ton vaisseau'} :</span>${rows.join('')}</div>`:''}`;}

/* ---------- HUD : le panneau de mission se cale sous le panneau d'état ---------- */
setInterval(()=>{const st=$('#stats'),mh=$('#mhud');if(!st||!mh||$('#hud').classList.contains('hidden'))return;const r=st.getBoundingClientRect();if(!r.height)return;
  const z=parseFloat(getComputedStyle(mh).zoom)||1;mh.style.top=Math.round(r.bottom/z+8)+'px';
  const tu=$('#tut');if(tu&&innerWidth<=640){const z2=parseFloat(getComputedStyle(tu).zoom)||1;tu.style.top=Math.round(r.bottom/z2+8)+'px';}},300);
