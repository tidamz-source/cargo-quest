/* ===== p54 · PILE DES MISSIONS : les livraisons passent devant, la quête principale ne se suit que sur demande =====
   Rang 0 : à livrer ici · 1 : cargaison ou passagers à bord · 3 : à préparer (achat, fouille) · 4 : cible à abattre
   5 : opération sous contrat · 9 : quête principale (jamais suivie par défaut). */
(function(){
const urg=m=>m.notimer||!m.time?1e9:m.left;
const mRank=m=>{if(m.type==='quest'||m.qs!=null)return 9;if(m.op&&!m.killed)return 5;
  if(readyHere().includes(m))return 0;
  if(m.type==='order')return (P.cargo[m.good]||0)>=m.qty?1:3;
  if(m.type==='recup')return m.stage==='deliver'?1:3;
  if(m.type==='bounty')return m.killed?1:4;
  return 1;};
const mPile=a=>a.map((m,i)=>[m,i]).sort((x,y)=>mRank(x[0])-mRank(y[0])||urg(x[0])-urg(y[0])||x[1]-y[1]).map(x=>x[0]);
window.mRank=mRank;window.mPile=mPile;
// la pile elle-même : P.missions rangé à chaque affichage, pour que toutes les listes (En cours, vol, fiches) suivent cet ordre
const range=()=>{if(!P||!P.missions)return;
  // anciennes parties : la quête suivie d'office laisse la place aux livraisons en cours
  if(!P.pileV){P.pileV=1;const qm=P.missions.find(m=>m.id===P.tracked&&m.type==='quest');if(qm&&flyMs().length)P.tracked=null;}
  if(P.missions.length<2)return;const s=mPile(P.missions);if(s.some((m,i)=>m!==P.missions[i]))P.missions.splice(0,P.missions.length,...s);};
const _rd=renderDock;renderDock=function(){range();return _rd.apply(this,arguments);};
setInterval(()=>{if(typeof state!=='undefined'&&state==='fly')range();},1000);
// escale : « À traiter », puis « À livrer », puis la quête principale (et ses dossiers si on la suit), puis le reste
const livrer=()=>{const L=mPile(flyMs()).filter(m=>mRank(m)===1);if(!L.length)return '';
  return `<h4>À livrer</h4>${L.map(m=>{const isT=tracked()===m,j=Math.max(0,path(P.sys,stSys(m.to)).length-1);
    return `<div class="todo ok">${ic('box','#7dffb0')}<span><b>${esc(shortDesc(m))}</b>${esc(stName(m.to))} · ${j?`${j} saut${j>1?'s':''}`:'dans ce système'}${m.notimer||!m.time?'':` · ${m.left<0?'en retard':'reste '+ftime(m.left)}`}</span>${isT?'<span class="tag" style="background:var(--yel);color:#120d02;justify-self:end;align-self:center;white-space:nowrap">Suivie</span>':`<button class="btn sm alt" data-act="track" data-id="${m.id}">Suivre</button>`}</div>`;}).join('')}`;};
const _hr=hubRight;hubRight=function(){const h=_hr(),parts=h.split(/(?=<h4>)/),tt=p=>(p.match(/^<h4>([^<]*)<\/h4>/)||[])[1]||'';
  const take=n=>{const i=parts.findIndex(p=>tt(p)===n);return i<0?'':parts.splice(i,1)[0];};
  const lead=parts.length&&!tt(parts[0])?parts.shift():'';
  const todo=take('À traiter'),quest=take('Quête principale'),doss=take('Dossiers du Cadastre');
  return lead+todo+livrer()+quest+doss+parts.join('');};
})();
