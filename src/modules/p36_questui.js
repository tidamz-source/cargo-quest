/* ===== p36 · quête principale visible : encadré Escale + suivi en vol ===== */
(function(){
const qMis=()=>P.missions.find(m=>m.type==='quest'||m.qs!=null);
const _obj=objective;objective=function(m){const o=_obj(m);if(m.type==='quest'){const q=qStep(),w=q&&q.who&&CHARS[q.who];o.label=`Accoster à ${ST[m.to].name}${w?` et parler à ${w.name}`:''}`;}return o;};
function qCard(){if(!P.q)return '';
  if(P.q.done){const E=CAMP_END;return `<h4>Quête principale</h4><div class="ctr story qmain"><span class="ct"><b>${esc(CAMPN())}</b><em>Terminée</em></span><span class="cs">${esc(E[P.q.ending]||'Histoire achevée')} · rejoue-la depuis une nouvelle partie</span></div>`;}
  if(P.q.s&&QS[P.q.s]&&!qMis())qGo(P.q.s,true);
  if(!P.q.s)return `<h4>Quête principale</h4><div class="ctr story qmain"><span class="ct"><b>${esc(CAMPN())}</b><em>Prologue</em></span><span class="cs">${esc(campIntroTxt()[0])}</span><span class="cs"><button class="btn sm" data-act="qx-intro">${esc(campIntroTxt()[1])}</button></span></div>`;
  const m=qMis();if(!m)return '';const qq=qStep(),pend=qq&&qq.cond&&!qq.cond();if(readyHere().includes(m)&&!pend)return `<h4>Quête principale</h4><div class="ctr story qmain"><span class="ct"><b>${esc(CAMPN())}</b><em>${esc(actOf(P.q.s))}</em></span><span class="cs"><b>${esc(m.label)}</b> · c'est ici !</span><span class="cs"><button class="btn sm" data-act="deliver" data-id="${m.id}">Continuer l'histoire</button></span></div>`;
  const q=qStep()||{},opz=q.op&&window.storyOp&&pend?storyOp(P.q.s):null,to=m.to,j=opz?Math.max(0,path(P.sys,opz.sys).length-1):to?Math.max(0,path(P.sys,stSys(to)).length-1):0,isT=tracked()===m;
  const req=[];if(m.lvl&&pilotLvl()<m.lvl)req.push(`<i class="warn">Niveau de pilote ${m.lvl} requis (toi : ${pilotLvl()})</i>`);
  if(m.need)req.push(Object.entries(m.need).map(([g,n])=>`${esc(G[g].name)} ${Math.min(P.cargo[g]||0,n)}/${n}`).join(' · '));
  const where=opz?`Zone d'opération · ${esc(S[opz.sys].name)} · ${j?`${j} saut${j>1?'s':''}`:'dans ce système'} · rapport à ${esc(ST[to].name)}`:to?`${esc(ST[to].name)} · ${esc(S[stSys(to)].name)} · ${j?`${j} saut${j>1?'s':''}`:'dans ce système'}`:'';
  return `<h4>Quête principale</h4><div class="ctr story qmain"><span class="ct"><b>${esc(CAMPN())}</b><em>${esc(actOf(P.q.s))}</em></span><span class="cs"><b>${esc(m.label)}</b></span>${where?`<span class="cs">${where}</span>`:''}${req.length?`<span class="cs">${req.join(' · ')}</span>`:''}${opz&&window.briefHTML?briefHTML(opz):(window.stepHTML&&!opz?stepHTML(m):'')}<span class="cs">${isT?'<span class="tag" style="background:var(--yel)">Suivie en vol</span> <button class="btn sm ghost" data-act="track" data-id="-1">Ne plus suivre</button>':`<button class="btn sm" data-act="track" data-id="${m.id}">Suivre en vol</button>`}</span></div>`;}
const _hr=hubRight;hubRight=function(){return qCard()+_hr();};
const _ac=activeCard;activeCard=function(m){let h=_ac(m);if(m.type==='quest'){const isT=tracked()===m;h=h.replace(" · la quête principale n'apparaît pas dans le suivi en vol",'').replace(/<\/div><\/article>$/,`</div><div class="right"><div class="bb">${isT?'<span class="tag" style="background:var(--yel)">Suivie</span>':`<button class="btn sm alt" data-act="track" data-id="${m.id}">Suivre</button>`}</div></div></article>`);}return h;};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="qx-intro"]');if(!b)return;
  dialogue([{who:'ada',text:'Si tu lis ceci, c\'est que je ne suis pas rentrée. Il reste un colis. Le seul que je n\'ai jamais livré. L\'adresse ne figure sur aucune carte.'},
    {who:'ada',text:'Ne l\'ouvre pas. Et ne le livre pas… pas encore. Commence par Brann, à la Forge Rouille, dans le système Ombra. Il saura.'}],
    [{label:'Partir trouver Brann',fn:()=>{qGo(1);renderDock();}}],'Le Dernier Colis');});
// le pas de quête nouvellement créé devient l'objectif suivi s'il n'y a rien d'autre
const _qg=qGo;qGo=function(s,silent){const was=P.tracked!=null&&P.missions.some(x=>x.id===P.tracked&&x.type==='quest');_qg(s,silent);const m=qMis();if(was&&m)P.tracked=m.id;else if(P.tracked!=null&&!P.missions.some(x=>x.id===P.tracked))P.tracked=null;};
})();
/* sauvegarde robuste : ignore les objets d'exécution (acteurs PNJ, objets 3D) qui rendaient P circulaire */
save=function(){if(!started)return;const seen=new WeakSet();
  const rep=(k,v)=>{if(k==='actor'||k==='marker')return undefined;if(v&&typeof v==='object'){if(v.isObject3D||v.isMaterial||v.isTexture||v.isBufferGeometry||v instanceof HTMLElement)return undefined;if(seen.has(v)&&!Array.isArray(v)&&Object.keys(v).length&&v.__cyc)return undefined;}return v;};
  let s;try{s=JSON.stringify({P,market,boards,MID,flightClock,EVENTS,evT,t:Date.now()},rep);}catch(e){console.warn('save',e);try{s=JSON.stringify({P,market,boards,MID,flightClock,EVENTS,evT,t:Date.now()},(k,v)=>{if(k==='actor'||k==='marker')return undefined;if(v&&typeof v==='object'){if(seen.has(v))return undefined;seen.add(v);}return v;});}catch(e2){console.warn('save2',e2);return;}}
  try{localStorage.setItem(slotKey(),s);}catch(e){console.warn('save quota',e);}};
