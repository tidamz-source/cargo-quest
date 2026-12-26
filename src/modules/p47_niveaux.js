/* ===== p47 · NIVEAU DE PILOTE : accréditations, menace des zones, achats réservés (campagne « Hors des cartes ») =====
   Le niveau décide où l'on peut aller (accréditation du Cadastre par système), ce que l'on peut acheter
   (améliorations, modules, prototypes, vaisseaux) et la dureté des zones (pirates plus solides là où la menace est haute). */
const ACC={prime:1,kest:1,thal:1,ombra:2,vesper:3,sablier:3,corvus:4,aval:5,veil:6,lumen:6};
const THREAT={prime:1,kest:1,thal:2,ombra:3,vesper:3,sablier:2,corvus:4,aval:4,veil:5,lumen:5};
const accOf=sid=>ACC[sid]||1, thrOf=sid=>THREAT[sid]||1;
const advArm=sid=>[0,1,2.5,4,6,8][thrOf(sid)], advHull=sid=>[0,80,110,150,210,280][thrOf(sid)];
function accLock(sid){return P&&P.camp==='esp'&&pilotLvl()<accOf(sid)?`Accréditation du Cadastre insuffisante : niveau de pilote ${accOf(sid)} requis pour ${S[sid].name}`:'';}
(function(){
// ---- portails : refus sans accréditation
const _sj=startJump;startJump=function(p){const w=accLock(p.dest);if(w){_n.copy(ship.position).normalize().negate();ship.position.copy(p.pos).addScaledVector(_n,30);vel.set(0,0,0);P.speed*=0.2;if(noFuelCd<=0){toast(w,'bad');sfx.alert();noFuelCd=3;}return;}return _sj(p);};
// le Pas ne contourne pas l'accréditation
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="esp-pas"]');if(!b)return;const w=accLock(b.dataset.k);if(w){e.stopImmediatePropagation();toast(w,'bad');}},true);
// marqueurs de portail : niveau requis affiché
function markLocks(){if(P.camp!=='esp')return;try{const L=pilotLvl();for(const m of markers){if(m.kind!=='portal'||!m.dest)continue;const lk=accOf(m.dest),l=m.el.querySelector('.lab'),a=l&&l.querySelector('.acc');
    if(L<lk){if(l&&!a)l.insertAdjacentHTML('beforeend',`<span class="acc">niv. ${lk}</span>`);m.el.classList.add('locked');}else{if(a)a.remove();m.el.classList.remove('locked');}}}catch(_){}}
const _ls=loadSystem;loadSystem=function(sid){_ls(sid);markLocks();};setInterval(markLocks,2000);
// ---- menace : à l'arrivée, conseil d'équipement ; pirates plus solides dans les zones dures
const _oa=window.onArrive;window.onArrive=onArrive=function(sid){if(_oa)_oa(sid);if(P.camp!=='esp')return;const t=thrOf(sid),a=advArm(sid),h=advHull(sid),ok=armRating()>=a&&maxHull()>=h;
  setTimeout(()=>toast(`Menace ${'★'.repeat(t)}${'☆'.repeat(5-t)} à ${S[sid].name}${ok?'':` · conseillé : armement ${a}, coque ${h}${t>=3?' · les pirates y chasseront les vaisseaux trop légers':''}`}`,ok?'':'bad'),900);};
// sous-équipé : écart entre ton vaisseau et ce que la zone demande (0 à 2)
const under=sid=>{const a=advArm(sid),h=advHull(sid),ar=armRating(),hu=maxHull();let g=0;if(a>0&&ar<a)g+=Math.min(1,(a-ar)/a);if(hu<h)g+=Math.min(1,(h-hu)/h);return g;};window.espUnder=under;
const _sp=spawnPirate;spawnPirate=function(kind){_sp(kind);if(P.camp!=='esp')return;const e=enemies[enemies.length-1];if(!e||e.scaled)return;const t=thrOf(P.sys),u=t>=3?under(P.sys):0,k=(1+0.22*(t-1))*(1+0.2*u);e.scaled=1;e.hp=Math.round(e.hp*k);e.hpMax=Math.round(e.hpMax*k);e.dmg=Math.round(e.dmg*(1+0.15*(t-1))*(1+0.25*u));};
// les zones dures attirent plus de pirates, encore plus si le vaisseau n'est pas à la hauteur
const _am=ambushMul;window.ambushMul=ambushMul=function(){const b=_am();if(!P||P.camp!=='esp')return b;const t=thrOf(P.sys);return b*(1+0.15*(t-1))*(t>=3?1+0.75*under(P.sys):1);};
// ---- achats réservés : améliorations d'atelier, modules
const upLvl=lv=>[1,3,6,9][lv]||9;
const modLvl=d=>d.price<2500?1:d.price<6000?2:d.price<12000?4:d.price<22000?6:d.price<40000?9:12;
window.modLvl=modLvl;
document.addEventListener('click',e=>{if(P.camp!=='esp')return;const b=e.target.closest('[data-act="up"],[data-act="x-mbuy"]');if(!b)return;let need=0;
  if(b.dataset.act==='up'){const lv=P.up[b.dataset.k]||0;need=upLvl(lv);}else{const d=MODS[b.dataset.k];if(d)need=modLvl(d);}
  if(need&&pilotLvl()<need){e.stopImmediatePropagation();e.preventDefault();toast(`Niveau de pilote ${need} requis pour cet achat`,'bad');}},true);
const _rd=renderDock;renderDock=function(...a){const r=_rd.apply(this,a);if(P.camp==='esp')try{const L=pilotLvl();
  document.querySelectorAll('#dock [data-act="up"]').forEach(b=>{const need=upLvl(P.up[b.dataset.k]||0);if(L<need&&!b.disabled){b.disabled=true;b.textContent=`Niveau de pilote ${need}`;}});
  document.querySelectorAll('#dock [data-act="x-mbuy"]').forEach(b=>{const d=MODS[b.dataset.k];const need=d?modLvl(d):0;if(L<need&&!b.disabled){b.disabled=true;b.textContent=`Niveau de pilote ${need}`;}});
  document.querySelectorAll('#dock [data-act="x-msel"]').forEach(b=>{const k=(b.dataset.k||'').split(':');if(k[0]!=='buy')return;const d=MODS[k[1]];if(d&&L<modLvl(d))b.classList.add('lvlock');});}catch(_){}return r;};
// ---- licence du pilote : ce que débloque chaque niveau
function unlocksAt(L){const u=[];for(const s of SYS)if(ACC[s.id]===L&&s.id!=='prime')u.push(`accès à ${s.name}`);
  for(const k in PROTO_LVL)if(PROTO_LVL[k]===L)u.push(`prototype ${PROTO[k].short}`);
  RLVL.forEach((v,i)=>{if(v===L&&i>0)u.push(`vaisseaux ${RAR[i].toLowerCase()}s`);});
  [1,3,6,9].forEach((v,i)=>{if(v===L&&i>0)u.push(`améliorations d'atelier niveau ${i+1}`);});
  if([2,4,6,9,12].includes(L))u.push(`modules jusqu'à ${fmt([0,0,6000,0,12000,0,22000,0,0,40000,0,0,99999][L])} cr`);
  for(const s in QS)if(QS[s].lvl===L&&P.camp==='esp')u.push(`mission « ${QS[s].short||qLabel(QS[s])} »`);
  return u;}
window.unlocksAt=unlocksAt;
const _lb=lvlBadge;lvlBadge=function(){const h=_lb();if(P.camp!=='esp')return h;const L=pilotLvl();const nx=[];for(let k=L+1;k<=Math.min(20,L+3);k++){const u=unlocksAt(k);if(u.length)nx.push(`<li><b>Niveau ${k}</b> · ${esc(u.join(', '))}</li>`);}
  return h+(nx.length?`<ul class="licence">${nx.join('')}</ul>`:'');};
})();
