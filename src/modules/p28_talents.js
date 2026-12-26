/* ================= LOT 3 : arbre de talents du pilote ================= */
const TAL={
 commerce:{n:'Commerce',col:'#f2b632',t:[
  {k:'nego',n:'Négociateur',max:3,d:r=>`Achats −${2*r} %, ventes +${2*r} %`},
  {k:'reseau',n:'Réseau de clients',max:3,d:r=>`Primes de mission +${5*r} %`},
  {k:'soute',n:'Soute optimisée',max:3,d:r=>`+${2*r} places de soute`}]},
 combat:{n:'Combat',col:'#ff4d5e',t:[
  {k:'tir',n:'Tireur d\'élite',max:3,d:r=>`Dégâts du laser +${10*r} %`},
  {k:'blind',n:'Blindage renforcé',max:3,d:r=>`Coque max +${8*r} %`},
  {k:'prime',n:'Chasseur de primes',max:3,d:r=>`+${100*r} cr par pirate abattu`},
  {k:'froid',n:'Refroidissement',max:2,d:r=>`Le laser chauffe ${15*r} % moins vite`}]},
 pilotage:{n:'Pilotage',col:'#00f0ff',t:[
  {k:'prop',n:'Propulsion',max:3,d:r=>`Vitesse max +${4*r} %`},
  {k:'econ',n:'Pilote économe',max:3,d:r=>`Sauts −${r} carburant`},
  {k:'urg',n:'Réflexes',max:2,d:r=>`Saut d'urgence rechargé ${20*r} s plus vite`}]},
 contrebande:{n:'Contrebande',col:'#ff2bd6',t:[
  {k:'disc',n:'Discrétion',max:3,d:r=>`Risque de scan −${8*r} points`},
  {k:'fond',n:'Double fond',max:3,d:r=>`Primes de contrebande +${12*r} %`},
  {k:'calme',n:'Sang-froid',max:2,d:r=>`Les racketteurs demandent ${20*r} % de moins`}]}};
const talR=k=>(P.tal&&P.tal[k])||0;
const talPts=()=>Math.max(0,(window.pilotLvl?pilotLvl():1)-1);
const talSpent=()=>Object.values(P.tal||{}).reduce((a,b)=>a+b,0);
const talFree=()=>talPts()-talSpent();
function talFind(k){for(const b in TAL){const t=TAL[b].t.find(x=>x.k===k);if(t)return t;}return null;}
function talUp(k){const t=talFind(k);if(!t||talFree()<=0||talR(k)>=t.max)return;if(!P.tal)P.tal={};P.tal[k]=talR(k)+1;sfx.click&&sfx.click();toast(`Talent : ${t.n} rang ${P.tal[k]}`,'good');if(k==='blind')P.hull=Math.min(maxHull(),P.hull+SH().hull*0.08);save();renderDock();}
function talReset(){const c=500;if(P.credits<c){toast('Il faut 500 cr pour réinitialiser','bad');return;}if(!talSpent())return;P.credits-=c;P.tal={};P.hull=Math.min(P.hull,maxHull());toast('Talents réinitialisés','good');save();renderDock();}

// ---------- effets ----------
const _msT=modStat;modStat=function(k){let v=_msT(k);
  if(k==='hold')v+=2*talR('soute');else if(k==='speed')v+=0.04*talR('prop');else if(k==='stealth')v+=0.08*talR('disc');
  else if(k==='hull'&&talR('blind'))v+=Math.round(SH().hull*0.08*talR('blind'));return v;};window.modStat=modStat;
const _tkT=tradeK;window.tradeK=tradeK=function(dir,sid){const r=talR('nego');return _tkT(dir,sid)*(dir>0?1-0.02*r:1+0.02*r);};
const _bdT=breakdown;breakdown=function(m){const o=_bdT(m);let k=1+0.05*talR('reseau');if(m.type==='smug'||m.secret==='smug')k+=0.12*talR('fond');
  if(k>1&&o.total>0){const add=Math.round(o.total*(k-1));o.lines.push(['Talents',add]);o.total+=add;}return o;};
const _shootTal=shoot;shoot=function(pos,quat,v,owner,dmg){if(owner==='p'&&dmg)dmg*=1+0.1*talR('tir');return _shootTal(pos,quat,v,owner,dmg);};
const _okT=onKill;window.onKill=onKill=function(e){_okT(e);const r=talR('prime');if(r){P.credits+=100*r;toast(`Bonus de chasseur : +${100*r} cr`,'good');}};
if(window.heatAdd){const _haT=heatAdd;window.heatAdd=heatAdd=function(){const h0=P.heat||0;_haT.apply(this,arguments);const d=(P.heat||0)-h0;if(d>0)P.heat-=d*0.15*talR('froid');};}
const _jcT=jumpCost;window.jumpCost=jumpCost=function(a,b){return Math.max(1,_jcT(a,b)-talR('econ'));};
const _emjT=emergencyJump;emergencyJump=function(){const c0=emjCd;_emjT();if(emjCd>c0)emjCd=Math.max(15,emjCd-20*talR('urg'));};
if(window.racketDialog){const _rdT=racketDialog;window.racketDialog=racketDialog=function(e){if(talR('calme')&&e&&e.demand)e.demand=Math.round(e.demand*(1-0.2*talR('calme')));return _rdT(e);};}

// ---------- interface : Pilote > Moi > Talents ----------
PIL_GROUPS[0][2].splice(1,0,'tal');
function talentsHTML(){const f=talFree();let h=`<div class="talhd"><b>${f>0?`${f} point${f>1?'s':''} à dépenser`:'Aucun point disponible'}</b><span class="muted">1 point par niveau de pilote · niveau ${pilotLvl()} · ${talSpent()} / ${talPts()} utilisés</span>${talSpent()?'<button class="btn sm ghost" data-act="x-talreset">Réinitialiser · 500 cr</button>':''}</div><div class="talg">`;
  for(const b in TAL){const B=TAL[b];h+=`<section class="talb" style="--tc:${B.col}"><h4>${B.n}</h4>`;
    for(const t of B.t){const r=talR(t.k),can=f>0&&r<t.max;h+=`<div class="talc ${r?'on':''}"><div class="tt"><b>${t.n}</b><span class="dots">${Array.from({length:t.max},(_,i)=>`<i class="${i<r?'f':''}"></i>`).join('')}</span></div><p>${r?t.d(r):t.d(1)+' (rang 1)'}</p>${r<t.max?`<button class="btn sm ${can?'':'ghost'}" data-act="x-talup" data-k="${t.k}" ${can?'':'disabled'}>${r?'Rang '+(r+1)+' : '+t.d(r+1):'Apprendre'}</button>`:'<span class="tag" style="background:var(--tc)">Maîtrisé</span>'}</div>`;}
    h+='</section>';}
  return h+'</div>';}
const _ptTal=pilotTab;pilotTab=function(){if(pilTab!=='tal'){const h=_ptTal();return PIL_GROUPS[0][2].includes(pilTab)&&!h.includes('data-k="tal"')?h.replace(/(<div class="subtabs"><button[^>]*>Profil<\/button>)/,`$1<button class="" data-act="x-pil" data-k="tal">Talents${talFree()>0?' <i class="dot" style="position:static;display:inline-block"></i>':''}</button>`):h;}
  const t=pilTab;pilTab='profil';let h=_ptTal();pilTab=t;h=h.replace(/(<div class="pgrp">[\s\S]*?<\/div>)[\s\S]*$/,'$1');
  const chips=[['profil','Profil'],['tal','Talents'],['quests','Quêtes'],['crew','Équipage'],['items','Objets et plans'],['ach','Succès'],['log','Carnet']];
  return h+`<div class="subtabs">${chips.map(([k,l])=>`<button class="${pilTab===k?'on':''}" data-act="x-pil" data-k="${k}">${l}</button>`).join('')}</div>`+talentsHTML();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=x-talup],[data-act=x-talreset]');if(!b)return;e.stopPropagation();if(b.dataset.act==='x-talup')talUp(b.dataset.k);else talReset();},true);
// rappel dans l'écran d'escale
const _htTal=hubTodo;hubTodo=function(){const it=_htTal();const f=talFree();if(f>0)it.unshift(`<div class="todo q">${ic('star','#f2b632')}<span><b>${f} point${f>1?'s':''} de talent à dépenser</b>Commerce, combat, pilotage ou contrebande</span><button class="btn sm" data-act="x-gotal">Choisir</button></div>`);return it;};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=x-gotal]');if(!b)return;e.stopPropagation();dockTab='pilot';pilTab='tal';renderDock(true);},true);
(()=>{const st=document.createElement('style');st.textContent=`
.talhd{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:6px 0 10px}.talhd b{font:700 17px 'Chakra Petch',Barlow;color:var(--yel)}
.talg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.talb{border-top:3px solid var(--tc);background:rgba(255,255,255,.02);padding:8px;display:flex;flex-direction:column;gap:8px}
.talb h4{font:700 14px 'Chakra Petch',Barlow;letter-spacing:.14em;text-transform:uppercase;color:var(--tc);margin:0}
.talc{background:rgba(10,12,18,.7);padding:8px 10px;display:grid;gap:5px;border-left:2px solid #2a2f38}.talc.on{border-left-color:var(--tc)}
.talc .tt{display:flex;justify-content:space-between;align-items:center;gap:6px}.talc b{font:600 14px 'Chakra Petch',Barlow}
.talc p{margin:0;font-size:13px;color:#b3bac4}.talc .btn{justify-self:start;font-size:12px}
.dots{display:flex;gap:3px}.dots i{width:9px;height:9px;border:1px solid var(--tc);transform:rotate(45deg)}.dots i.f{background:var(--tc)}
@media (max-width:900px),(max-height:520px){.talg{grid-template-columns:repeat(2,minmax(0,1fr))}}`;document.head.appendChild(st);})();
