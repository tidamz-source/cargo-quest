/* ================= LOT 4 : carte galactique — itinéraire multi-sauts détaillé ================= */
// trajets : on contourne les portails en maintenance quand c'est possible
const _pathM=path;path=function(a,b){if(a===b)return[a];const prev={[a]:null},q=[a];
  while(q.length){const x=q.shift();for(const n of S[x].nb){if(n in prev||linkClosed(x,n))continue;prev[n]=x;if(n===b){const r=[b];let c=x;while(c){r.unshift(c);c=prev[c];}return r;}q.push(n);}}
  return _pathM(a,b);};
function closeEv(a,b){return EVENTS.find(e=>e.type==='fermeture'&&((e.a===a&&e.b===b)||(e.a===b&&e.b===a)));}
const PHN={storm:'tempêtes ioniques',nebula:'nébuleuses'};
function hopRisks(b){const s=S[b],r=[];const d=s.danger||0;
  if(d>=0.65)r.push(['bad','Pirates très actifs']);else if(d>=0.4)r.push(['bad','Pirates fréquents']);else if(d>=0.1)r.push(['mid','Quelques pirates']);
  if(d>=0.25)r.push(['mid','Champs de mines']);
  for(const t of new Set(PHEN[b]||[]))r.push(['mid',PHN[t]||t]);
  if(s.strict)r.push(['info','Douane stricte']);
  if(EVENTS.some(e=>e.sys===b&&e.type==='controle'))r.push(['bad','Contrôles renforcés']);
  return r;}
function planHTML(){const pl=P.plan;if(!pl||pl.length<2)return '';let cum=0,warned=false,closedAny=false,h='<ol class="hops">';
  for(let i=1;i<pl.length;i++){const a=pl[i-1],b=pl[i],c=jumpCost(a,b);cum+=c;const ev=closeEv(a,b),rk=hopRisks(b);if(ev)closedAny=true;
    const short=cum>P.fuel&&!warned;if(short)warned=true;
    h+=`<li class="${ev?'closed':''} ${short?'short':''}"><div class="hl"><b>${esc(S[a].name)} → ${esc(S[b].name)}</b><span class="fu">${c} carburant · total ${cum}</span></div>
      ${ev?`<p class="warn">Portail en maintenance · réouverture dans ${Math.max(1,Math.ceil((ev.until-flightClock)/60))} min</p>`:''}
      ${short?`<p class="warn">Réservoir insuffisant à partir d'ici : fais le plein à ${esc(S[a].name)} (il te reste ${Math.round(P.fuel)})</p>`:''}
      <p class="rk">${rk.length?rk.map(([k,t])=>`<i class="${k}">${t}</i>`).join(''):'<i class="ok">Système sûr</i>'}</p></li>`;}
  h+='</ol>';const time=typeof estTime==='function'?estTime(pl):0;
  const head=`<div class="planhd"><b>${pl.length-1} saut${pl.length>2?'s':''} · ${cum} carburant</b><span>Réservoir ${Math.round(P.fuel)} / ${maxFuel()}${time?` · environ ${ftime(time)}`:''}</span></div>`;
  const tail=`<div class="planbt">${state==='fly'&&typeof toggleAuto==='function'?'<button class="btn" data-act="x-planauto">Suivre en autopilote</button>':''}<button class="btn ghost" data-act="x-planclr">Effacer</button></div>`
    +(closedAny?'<p class="muted">Un portail est en maintenance sur ce trajet : attends sa réouverture ou trace un détour en touchant d\'autres systèmes.</p>':'')
    +'<p class="muted">En vol, les portails de l\'itinéraire s\'allument quand aucune mission n\'est suivie.</p>';
  return `<div class="sec plan2"><b>Itinéraire</b>${head}${h}${tail}</div>`;}
const _dmM=drawMap;drawMap=function(first){_dmM(first);
  // remplace le résumé d'itinéraire par la version détaillée
  const side=$('#mapside');if(side&&!mapSel){const secs=[...side.querySelectorAll('.sec')];const old=secs.find(s=>{const b=s.querySelector('b');return b&&b.textContent==='Itinéraire';});const html=planHTML();
    if(old){if(html)old.outerHTML=html;else old.remove();}else if(html)side.insertAdjacentHTML('afterbegin',html);}
  // portails en maintenance sur la carte
  const sv=$('#mapsvg');if(!sv)return;let g='';
  for(const e of EVENTS){if(e.type!=='fermeture'||!e.a||!e.b)continue;const A=S[e.a],B=S[e.b];if(!known(e.a)&&!known(e.b))continue;const mx=(A.mx+B.mx)/2,my=(A.my+B.my)/2;
    g+=`<line x1="${A.mx}" y1="${A.my}" x2="${B.mx}" y2="${B.my}" class="lnclosed"/><g transform="translate(${mx},${my})"><rect x="-38" y="-9" width="76" height="18" rx="2" class="clbg"/><text class="cltx" y="4">MAINTENANCE</text></g>`;}
  if(P.plan&&P.plan.length>1)P.plan.forEach((s,i)=>{if(!i)return;g+=`<g transform="translate(${S[s].mx+16},${S[s].my-16})"><circle r="8" class="hopn"/><text class="hopt" y="3.5">${i}</text></g>`;});
  if(g)sv.insertAdjacentHTML('beforeend',`<g class="ovl">${g}</g>`);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=x-planauto]');if(!b)return;e.stopPropagation();closeMap();setTimeout(()=>toggleAuto(true),50);},true);
(()=>{const st=document.createElement('style');st.textContent=`
#mapsvg .lnclosed{stroke:#ff4d5e;stroke-width:3;stroke-dasharray:3 5}
#mapsvg .clbg{fill:#14161b;stroke:#f2b632}#mapsvg .cltx{font:700 10px 'Chakra Petch',Barlow;fill:#f2b632;text-anchor:middle;letter-spacing:.08em}
#mapsvg .hopn{fill:#f2b632}#mapsvg .hopt{font:700 11px Barlow;fill:#120d02;text-anchor:middle}
.plan2 .planhd{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.plan2 .planhd b{color:var(--yel);font:700 15px 'Chakra Petch',Barlow}
.hops{margin:4px 0;padding:0;list-style:none;display:grid;gap:6px;counter-reset:h}
.hops li{counter-increment:h;background:#11141b;border-left:3px solid #00f0ff;padding:6px 10px;display:grid;gap:3px}
.hops li.closed{border-left-color:#f2b632}.hops li.short{border-left-color:#ff4d5e}
.hops .hl{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.hops .hl b::before{content:counter(h) ". ";color:#9aa3ae}
.hops .fu{font-size:12.5px;color:#c9ced6}.hops p{margin:0;font-size:12.5px}.hops .warn{color:#ffb36b}
.hops .rk{display:flex;flex-wrap:wrap;gap:4px}.hops .rk i{font-style:normal;font-size:11.5px;padding:1px 6px;border:1px solid #2a2f38}
.hops .rk i.bad{color:#ffb3bb;border-color:#5a2a30}.hops .rk i.mid{color:#ffd3a6;border-color:#5a4024}.hops .rk i.info{color:#bff9ff;border-color:#1f4a52}.hops .rk i.ok{color:#7dffb0;border-color:#24503a}
.planbt{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}`;document.head.appendChild(st);})();
