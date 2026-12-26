/* ================= ÉQUILIBRAGE ÉCONOMIQUE ================= */
// ---- primes des missions
const MUL={deliv:1.6,pax:1.6,express:1.4,multi:1.6,smug:0.72};
const _genBal=genMissions;genMissions=function(stId){const out=_genBal(stId);
  for(const m of out){if(m.qs||m.type==='bounty'||m.type==='recup'||m.type==='quest'||m.marrow||m.balanced)continue;m.balanced=true;let r=m.reward;
    if(m.contract)r*=m.contract==='Zone rouge'?1.75:1.5;
    else if(m.secret==='captive'){}
    else if(m.sealed)r*=1.4;
    else if(m.type==='order')r=r*1.14+90;
    else r*=MUL[m.type]||1;
    const d=m.to&&m.from?dist(stSys(m.from),stSys(m.to)):0;if(d>1)r*=Math.pow(1.15,d-1);
    m.reward=r10(r);}
  return out;};
// ---- primes de chasse
[null,900,2200,4800,9000,16000].forEach((v,i)=>{if(v&&DIFF[i])DIFF[i].rew=v;});
// ---- vaisseaux : escalier lissé
if(!window._shipBal){window._shipBal=1;for(const d of SHIPCAT){if(d.r===1)d.price=Math.round(d.price*0.85/500)*500;else if(d.r===2)d.price=Math.round(d.price*0.92/500)*500;}}
// ---- commerce : écart achat/revente, stock moins extrême, saturation, routes de forte demande
const _tkB=tradeK;window.tradeK=tradeK=function(dir,sid){return _tkB(dir,sid)*(dir>0?1.08/1.06:0.90/0.92);};
function ensureEco(){if(!P.satur)P.satur={};if(!P.demand)P.demand={list:[],until:0};}
function rollDemand(){ensureEco();const L=[];const sys=SYS.filter(s=>known(s.id));let guard=0;
  while(L.length<3&&guard++<60){const s=pick(sys),g=pick(GOODS.filter(x=>!x.illegal&&!s.produces.includes(x.id)&&market[s.id][x.id]));if(!g||L.some(x=>x.sid===s.id||x.gid===g.id))continue;L.push({sid:s.id,gid:g.id});}
  P.demand={list:L,until:flightClock+1200};}
const demandOf=(sid,gid)=>{ensureEco();return P.demand.list.find(x=>x.sid===sid&&x.gid===gid);};
priceOf=function(sid,gid){const s=S[sid],g=G[gid],m=market[sid][gid];if(!m)return null;
  const prod=s.produces.includes(gid);let d=9;for(const o of SYS)if(o.produces.includes(gid))d=Math.min(d,dist(sid,o.id));
  const f=prod?0.65:(1+0.3*d),r=s.rare[gid]||1,sd=clamp(Math.pow(m.target/Math.max(m.stock,1),0.5),0.7,1.8);
  ensureEco();const dm=demandOf(sid,gid),n=P.satur[sid+'|'+gid]||0,sat=Math.max(0.65,1-n*(dm?0.003:0.008));
  return g.base*f*r*sd*evMul(sid,gid)*(dm?1.35:1)*sat;};
const _tradeB=trade;trade=function(g,n){const before=(P.cargo&&P.cargo[g])||0;_tradeB(g,n);const after=(P.cargo&&P.cargo[g])||0;if(after<before){ensureEco();const k=P.sys+'|'+g;P.satur[k]=(P.satur[k]||0)+(before-after);}};
setInterval(()=>{if(!P.satur)return;for(const k in P.satur){P.satur[k]*=0.93;if(P.satur[k]<0.5)delete P.satur[k];}},10000);
function demandHTML(){ensureEco();if(!P.demand.list.length)return '';const here=P.demand.list.filter(x=>x.sid===P.sys),far=P.demand.list.filter(x=>x.sid!==P.sys);
  return `<div class="demand"><b>Forte demande</b>${here.map(x=>`<span class="dh">${esc(G[x.gid].name)} ici · +35 %</span>`).join('')}${far.map(x=>`<span>${esc(G[x.gid].name)} → ${esc(S[x.sid].name)}</span>`).join('')}<small>Prix majorés et marché qui sature deux fois moins vite. Se renouvelle toutes les 20 min de vol.</small></div>`;}
const _mktB=marketTab;marketTab=function(){return demandHTML()+_mktB();};
// ---- contrebande : amende de douane, pirates attirés
const _ccB=customsCheck;customsCheck=function(){const sm=P.missions.filter(m=>m.type==='smug');_ccB();const caught=sm.filter(m=>!P.missions.includes(m));
  if(caught.length){const f=caught.reduce((a,m)=>a+m.reward*2,0),paid=Math.min(P.credits,f);P.credits-=paid;addRep(P.sys,-3);dockMsgs.push({bad:true,text:`Amende pour contrebande : ${fmt(paid)} cr (le double de la prime promise).`});}};
const hotCargo=()=>illegalUnits()>0||P.missions.some(m=>m.type==='smug'||m.type==='arr'||m.secret==='captive'||m.hot);
const _amB=ambushMul;window.ambushMul=ambushMul=function(){return _amB()*(hotCargo()?1.5:1);};
// ---- combat : butin de munitions
const _keB=killEnemy;killEnemy=function(e){const loot=Math.random()<0.3;_keB(e);if(loot&&P.ammo){const k=Math.random()<0.6?'missile':'mine';if(P.ammo[k]<WEP[k].max){P.ammo[k]++;toast(`Butin : 1 ${k==='missile'?'missile':'mine'} récupéré`,'good');}}};

/* ================= DETTE : remboursement libre + missions spéciales de Marrow ================= */
function ensureMs(){if(!P.mspec)P.mspec={next:flightClock+600,done:0,offer:null};}
function debtTick(){if(!P.debt)return;ensureMs();if(debtActive())P.debt.inst=flightClock<3600?400:700;}
setInterval(debtTick,2000);
function payDebtAll(){const d=P.debt,c=Math.round(d.amt*0.85);if(P.credits<c)return;P.credits-=c;logE(`Dette soldée d'un coup avec remise : ${fmt(c)} cr au lieu de ${fmt(d.amt)}`);d.amt=0;sfx.cash();queueSheet(debtFreed);checkAch();renderDock();}
function debtTabHTML(){const d=P.debt;if(!d||P.camp==='esp')return '<p class="muted">Aucune dette.</p>';ensureMs();
  const spec=`<h3>Missions spéciales de Marrow</h3><p class="muted">${P.mspec.done?`${P.mspec.done} mission${P.mspec.done>1?'s':''} accomplie${P.mspec.done>1?'s':''} pour elle.`:'Elle te contactera quand elle aura un travail.'} ${P.mspec.done>=3?'Elle te fait confiance : la prochaine échéance manquée ne coûtera pas d\'intérêts.':'Au bout de trois, elle te fera une fleur sur les intérêts.'}</p>`;
  if(d.amt<=0)return `<p>Dette remboursée.${d.partner?' Tu es l\'associé d\'Ilse Marrow : +5 % sur toutes les primes, et ses missions spéciales te paient en crédits.':''}</p>`+(d.partner?spec:'');
  const n=Math.min(d.inst,d.amt),mx=Math.max(100,Math.min(P.credits,d.amt)),v=Math.min(mx,Math.max(100,Math.round(mx/2/100)*100)),all=Math.round(d.amt*0.85);
  return `<article class="card"><div class="dlg">${portrait('marrow')}<div class="who"><b>Ilse Marrow</b><small>Armatrice · ta créancière</small><p class="sub" style="margin:6px 0">Reste dû : <b style="color:var(--yel)">${fmt(d.amt)} cr</b> · échéance de ${fmt(n)} cr ${debtDue()?'<span class="warn">due maintenant</span>':'dans '+ftime(d.next-flightClock)+' de vol'} · échéances manquées : ${d.missed}</p>
    <p class="sub" style="margin:0">Échéances de 400 cr pendant la première heure de vol, puis 700 cr. Une échéance manquée ajoute 8 % d'intérêts${d.grace?' (la prochaine est pardonnée)':''}. Deux, et ses recouvreurs t'attendent en vol.</p></div></div></article>
    <div class="debtpay"><label>Rembourser <b id="dpV">${fmt(v)}</b> cr<input type="range" id="dpR" min="100" max="${mx}" step="100" value="${v}" ${P.credits<100?'disabled':''}></label>
    <div class="bb" style="justify-content:flex-start">${debtDue()?`<button class="btn" data-act="x-debt">Régler l'échéance · ${fmt(n)} cr</button>`:''}<button class="btn alt" data-act="x-payv" ${P.credits<100?'disabled':''}>Rembourser ce montant</button><button class="btn alt" data-act="x-payall" ${P.credits<all?'disabled':''}>Tout solder · ${fmt(all)} cr <small>(−15 %)</small></button></div></div>`+spec;}
const _pilB=pilotTab;pilotTab=function(){if(pilTab!=='debt')return _pilB();const t=pilTab;pilTab='__';let h=_pilB();pilTab=t;h=h.replace('<button class="" data-act="x-pil" data-k="debt"','<button class="on" data-act="x-pil" data-k="debt"');return h+debtTabHTML();};
document.addEventListener('input',e=>{if(e.target.id==='dpR'){$('#dpV').textContent=fmt(+e.target.value);}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="x-payv"],[data-act="x-payall"]');if(!b)return;e.stopPropagation();
  if(b.dataset.act==='x-payall')payDebtAll();else{const r=$('#dpR');if(r){payDebt(+r.value);renderDock();}}},true);
const _dmB=debtMiss;debtMiss=function(){const d=P.debt;if(d&&d.grace){d.grace=0;d.missed++;d.next=flightClock+DEBT_PERIOD*0.6;logE('Échéance manquée, Marrow ferme les yeux cette fois');toast('Marrow te fait une fleur : pas d\'intérêts cette fois','good');if(state==='docked')renderDock();return;}_dmB();};
// ---- missions spéciales
const MS_NAMES=['Orso le Tricheur','Dame Vexa','les frères Pell','Kiro Malin','le comptable Ferrand','Nadja Sept-Doigts'];
function marrowOffer(){ensureMs();const L=pilotLvl(),from=P.at,sid=P.sys,partner=!debtActive();const known2=Object.values(ST).filter(o=>known(o.sys)&&o.id!==from);
  const types=['recouv','discret','vip','saisie'].filter(t=>t!=='vip'||freeCab()>=1).filter(t=>t!=='discret'||freeCargo()>=2);const t=pick(types);let m=null,txt='';const debtCut=[2500,1500,2000,1800],K=partner?1.4:1;
  if(t==='recouv'){const zs=SYS.filter(s=>known(s.id)&&s.danger>=0.3);const z=pick(zs.length?zs:SYS.filter(s=>known(s.id)));const who=pick(MS_NAMES),diff=L>=6?3:2;
    m={type:'bounty',zsys:z.id,diff,target:who,units:0,to:'prime',reward:r10(600*K),time:1500,killed:false,fac:'guild'};m.marrow={debt:2500,t};
    txt=`${who} me doit beaucoup plus que toi, et ne compte pas payer. Il se cache à ${S[z.id].name}. Abats-le, reviens à Station Halo, et j'efface ${partner?'… disons que je te paie':'2 500 cr de ta dette'}.`;}
  else if(t==='discret'){const d=pick(known2.filter(o=>dist(sid,o.sys)>=1&&dist(sid,o.sys)<=2))||pick(known2),h=dist(sid,d.sys);
    m={type:'deliv',sealed:true,hot:true,to:d.id,units:2,fragile:false,cond:100,reward:r10(400*K),time:Math.round(100+h*80)};m.marrow={debt:1500,t};
    txt=`Deux caisses pour ${stName(d.id)}. Elles n'existent pas, tu ne les as jamais vues, et la douane non plus. Délai serré. ${partner?'Bien payé.':'1 500 cr de moins sur ta dette, et 400 pour tes frais.'}`;}
  else if(t==='vip'){const d=pick(known2.filter(o=>dist(sid,o.sys)===2))||pick(known2),h=dist(sid,d.sys);
    m={type:'pax',to:d.id,pax:1,vip:true,sat:100,req:'noboost',reward:r10(300*K),time:Math.round(120+h*95)};m.marrow={debt:2000,t};
    txt=`Un de mes associés doit rejoindre ${stName(d.id)}. Il déteste les secousses : pas de boost. Il me racontera le voyage. ${partner?'Prime habituelle.':'2 000 cr effacés si tout se passe bien.'}`;}
  else{const g=pick(['relic','wine','data','lux']),q=4;m={type:'order',to:'prime',good:g,qty:q,reward:r10(priceOf('prime',g)*q*1.2*K),time:900};m.marrow={debt:1800,t};
    txt=`J'ai promis ${q} ${G[g].name} à un client qui ne connaît pas la patience. Trouve-les et rapporte-les à Station Halo. ${partner?'Remboursé, avec une marge.':'Je te les rembourse, et j\'efface 1 800 cr.'}`;}
  if(partner)m.marrow.debt=0,m.reward=r10(m.reward+m.marrow.debt+(debtCut[['recouv','discret','vip','saisie'].indexOf(t)]*1.2));
  m.id=MID++;m.from=from;m.left=m.time;return {m,txt};}
function marrowCall(){ensureMs();const o=marrowOffer();P.mspec.offer=null;
  talk('marrow',o.txt,[{label:'Accepter',sub:o.m.marrow.debt?`Dette −${fmt(o.m.marrow.debt)} cr${o.m.reward?` · +${fmt(o.m.reward)} cr`:''}`:`+${fmt(o.m.reward)} cr`,fn:()=>{if(P.missions.filter(x=>!x.notimer).length>=5){toast('Tu as déjà 5 missions en cours','bad');return;}P.missions.push(o.m);P.tracked=o.m.id;logE('Mission spéciale de Marrow acceptée');renderDock();}},
    {label:'Pas cette fois',ghost:true,sub:'Elle rappellera plus tard',fn:()=>{P.mspec.next=flightClock+600;}}],'Appel holo · mission spéciale');}
function marrowTick(){if(!P.debt||(!debtActive()&&!P.debt.partner))return;ensureMs();if(P.missions.some(m=>m.marrow))return;if(flightClock<P.mspec.next)return;
  if(state==='fly'&&!P.mspec.offer){P.mspec.offer=1;radio('marrow','J\'ai un travail pour toi, coursier. Accoste quelque part, on en parle.','Ilse Marrow');}
  if(state==='docked'&&!sheetOpen&&P.mspec.offer!==2){P.mspec.offer=2;P.mspec.next=flightClock+rnd(1080,1500);queueSheet(marrowCall);}}
setInterval(marrowTick,1500);
const _afB=window.afterDeliver;window.afterDeliver=afterDeliver=function(m,bd){_afB(m,bd);
  if(m.secret==='captive'&&!m.freed){addFrep('guild',-5);toast('La Guilde apprend ce que tu as livré : réputation en baisse','bad');}
  if(m.marrow){ensureMs();P.mspec.done++;const d=P.debt;let msg='';if(d&&debtActive()&&m.marrow.debt){const c=Math.min(d.amt,m.marrow.debt);d.amt-=c;logE(`Mission spéciale : dette réduite de ${fmt(c)} cr`);msg=`Travail propre. J'efface ${fmt(c)} cr. Il te reste ${fmt(d.amt)} cr.`;if(d.amt<=0)queueSheet(debtFreed);}
    else msg='Travail propre, associé. Comme d\'habitude.';if(P.mspec.done===3&&d){d.grace=1;msg+=' Et puisque tu es fiable : ta prochaine échéance manquée, je ne compterai pas d\'intérêts.';}
    queueSheet(()=>talk('marrow',msg,[{label:'À la prochaine'}],'Mission spéciale'));}};
const _mfB=window.onMissionFail;window.onMissionFail=function(m,why){if(_mfB)_mfB(m,why);if(m.marrow&&P.debt){if(debtActive())P.debt.amt+=600;toast(debtActive()?'Marrow n\'aime pas les échecs : +600 cr sur ta dette':'Marrow est déçue','bad');}};
const _abB=abandon;abandon=function(id){const m=P.missions.find(x=>x.id===id);_abB(id);if(m&&m.marrow&&!P.missions.includes(m)&&!m.client)window.onMissionFail(m,'abandon');};
const _acB=activeCard;activeCard=function(m){let h=_acB(m);if(!m.marrow)return h;return h.replace(/<article class="card([^"]*)"><div>/,`<article class="card$1 clcard chain"><div><div class="clstrip">${portrait('marrow','s')}<span><b>Ilse Marrow</b><small><em>Mission spéciale</em>${m.marrow.debt?` · dette −${fmt(m.marrow.debt)} cr`:''}</small></span></div>`);};
// ---- branchements
const _fxTickB=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickB(dt,run);ensureEco();if(state!=='start'&&flightClock>=P.demand.until)rollDemand();};
