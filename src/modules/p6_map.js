
/* ---------- carte : connaissance datée, zoom système, calques, itinéraire, ondes ---------- */
let mapSel=null,mapPlan=false,mapVB=[0,0,620,440],mapAnim=null,mapTick=null;
const LAYERS=[['prices','Infos datées'],['danger','Dangers'],['rep','Réputation'],['fac','Factions'],['routes','Routes et coûts'],['chars','Personnages']];
function setupMap(){const box=$('#map .mapbox');
  box.innerHTML=`<header><h2>Carte galactique</h2><span class="bb"><button class="btn sm ghost hidden" id="bMapBack" data-act="x-mapback">Vue galaxie</button><button class="btn sm" id="bMapClose2">Fermer</button></span></header>
  <div class="maptools" id="maptools"></div>
  <div class="mapgrid"><svg id="mapsvg" viewBox="0 0 620 440" role="img" aria-label="Carte des systèmes connus"></svg><div id="mapside"></div></div>`;
  $('#bMapClose2').addEventListener('click',closeMap);box.addEventListener('click',act2);
  $('#mapsvg').addEventListener('click',e=>{const n=e.target.closest('[data-sys]');if(!n)return;const sid=n.dataset.sys;
    if(mapPlan){P.plan=P.plan||[P.sys];const last=P.plan[P.plan.length-1];if(sid!==last){const p=path(last,sid);P.plan=P.plan.concat(p.slice(1));}drawMap();}
    else mapSelect(sid===mapSel?null:sid);});
  const old=$('#bMap'),nb=old.cloneNode(true);old.replaceWith(nb);nb.addEventListener('click',openMap);}
openMap=function(){mapOpen=true;$('#map').classList.remove('hidden');drawMap(true);clearInterval(mapTick);mapTick=setInterval(()=>{if(!mapOpen){clearInterval(mapTick);return;}drawWaves();},400);};
const _closeMap=closeMap;closeMap=function(){_closeMap();clearInterval(mapTick);mapPlan=false;};
function mapSelect(sid){mapSel=sid;const t=sid?[S[sid].mx-125,S[sid].my-90,250,180]:[0,0,620,440];animVB(t);drawMap();}
function animVB(t){const f=mapVB.slice(),t0=performance.now();cancelAnimationFrame(mapAnim);
  const step=now=>{const k=Math.min(1,(now-t0)/380),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;mapVB=f.map((v,i)=>v+(t[i]-v)*e);const el=$('#mapsvg');if(el)el.setAttribute('viewBox',mapVB.join(' '));if(k<1)mapAnim=requestAnimationFrame(step);};mapAnim=requestAnimationFrame(step);}
function infoAge(sid){const a=P.seen[sid],r=P.rumors[sid];const t=Math.max(a?a.t:-1e9,r?r.t:-1e9);return t<-1e8?null:flightClock-t;}
const ageOp=a=>a==null?0.3:clamp(1-a/1800,0.3,1);
function drawMap(first){const L=P.layers,sv=$('#mapsvg');if(!sv)return;
  $('#maptools').innerHTML=LAYERS.map(([k,l])=>`<button class="chip ${L[k]?'on':''}" data-act="x-layer" data-k="${k}">${l}</button>`).join('')+`<button class="chip mode ${mapPlan?'on':''}" data-act="x-plan">${mapPlan?'Itinéraire : touche les systèmes':'Tracer un itinéraire'}</button>${P.plan?'<button class="chip" data-act="x-planclr">Effacer l\'itinéraire</button>':''}`;
  $('#bMapBack').classList.toggle('hidden',!mapSel);
  const vis=SYS.filter(s=>known(s.id)),counts={};P.missions.forEach(m=>{const k=stSys(m.to);counts[k]=(counts[k]||0)+1;});
  let g='';
  // liaisons
  for(const [a,b] of LINKS){if(!known(a)||!known(b))continue;const A=S[a],B=S[b],u=routeUses(a,b),closed=linkClosed(a,b);
    g+=`<line x1="${A.mx}" y1="${A.my}" x2="${B.mx}" y2="${B.my}" stroke="${closed?'#ff4d5e':L.danger&&u>=12?'#ff7a8a':'#59616d'}" stroke-width="${L.routes?2+Math.min(6,u/3):2}" stroke-dasharray="${closed?'2 4':'5 6'}" opacity="${L.routes?0.55+Math.min(0.45,u/20):0.7}"/>`;
    if(L.routes&&!mapSel){const c=jumpCost(a,b),tr=cycTrend(a,b),mx=(A.mx+B.mx)/2,my=(A.my+B.my)/2;const dx=B.mx-A.mx,dy=B.my-A.my,l=Math.hypot(dx,dy),ox=-dy/l*9,oy=dx/l*9;g+=`<g transform="translate(${mx+ox},${my+oy})"><rect x="-17" y="-8" width="34" height="14" rx="3" fill="#0b0d13" stroke="#2a303b"/><text class="cost" y="2.5">${c} ⛁${tr>0.3?'↑':tr<-0.3?'↓':''}</text></g>`;}}
  // itinéraire
  if(P.plan&&P.plan.length>1)g+=`<polyline class="plan" points="${P.plan.map(s=>S[s].mx+','+S[s].my).join(' ')}"/>`;
  g+='<g id="wv"></g>';
  // nœuds
  for(const s of vis){const age=infoAge(s.id),f=sysF(s.id),rl=repLvl(s.id),zoom=mapSel===s.id;
    let n=`<g class="node" data-sys="${s.id}" transform="translate(${s.mx},${s.my})">`;
    if(s.id===P.sys)n+='<circle r="34" class="halo"/>';
    if(L.danger&&s.danger>0.1)n+=`<circle r="${22+s.danger*24}" fill="#ff4d5e" opacity="${0.08+s.danger*0.14}"/>`;
    if(L.fac&&f)n+=`<circle r="27" fill="none" stroke="${FACT[f].col}" stroke-width="3" stroke-dasharray="3 3"/>`;
    n+=`<circle class="ring" r="20" fill="#11141b" stroke="${hex(s.col)}" stroke-width="3"/><circle r="9" fill="${hex(s.col)}"/>`;
    if(L.rep&&rl)n+=`<circle r="14" fill="none" stroke="#f2b632" stroke-width="${rl*1.6}" opacity=".9"/>`;
    if(P.notes[s.id]||P.pins[s.id])n+=`<g transform="translate(-24,-24)"><path d="M0-7a5 5 0 0 1 5 5c0 4-5 9-5 9s-5-5-5-9a5 5 0 0 1 5-5z" fill="#f2b632" stroke="#0b0d13"/></g>`;
    if(!zoom){n+=`<text y="44" class="nm">${esc(s.name)}</text>`;
      if(L.prices)n+=`<text y="59" class="age" fill="${age==null?'#59616d':age<300?'#8fe36b':age<1200?'#c3c9d1':'#8e97a3'}" opacity="${ageOp(age)}">${s.id===P.sys?'ici · infos à jour':age==null?'aucune info':'infos '+(age<60?'récentes':`d'il y a ${Math.round(age/60)} min`)}</text>`;
      else if(!L.routes)n+=`<text y="59" class="pr">${esc(s.produces.map(g=>G[g].name).slice(0,2).join(' · '))}</text>`;}
    if(counts[s.id])n+=`<g transform="translate(20,-20)"><circle r="10" fill="#f2b632"/><text y="4" class="cnt">${counts[s.id]}</text></g>`;
    if(L.chars&&!zoom){const cs=P.met.filter(k=>CHARS[k].st&&stSys(CHARS[k].st)===s.id);cs.slice(0,4).forEach((k,i)=>{n+=`<g transform="translate(${-22+i*11},${-30})"><circle r="5.5" fill="${CHARS[k].pal.acc}" stroke="#0b0d13"/><text y="2.6" style="font:700 6px Barlow;text-anchor:middle;fill:#000">${CHARS[k].name.replace(/^(Vieux |Directeur )/,'')[0]}</text></g>`;});}
    n+='</g>';g+=n;
    if(zoom){const sts=sysStations(s.id);sts.forEach((x,i)=>{const no=sts.filter(y=>!y.main),j=no.indexOf(x),a=Math.PI*(0.25+0.5*(no.length>1?j/(no.length-1):0.5)),px=x.main?s.mx:s.mx+Math.cos(a)*62*(j%2?-1:1)*(no.length>1?1:0),py=x.main?s.my-58:s.my+46+Math.sin(a)*6;
      const cs=Object.keys(CHARS).filter(k=>CHARS[k].st===x.id&&(P.met.includes(k)||(k!=='sera')));
      g+=`<g transform="translate(${px},${py})"><rect x="-4" y="-4" width="8" height="8" fill="${x.id===P.at&&state==='docked'?'#f2b632':'#e9ecef'}" transform="rotate(45)"/><text y="11" class="stl">${esc(x.name)}</text>${cs.length?`<text y="17" class="sts">${esc(cs.map(k=>CHARS[k].name).join(', '))}</text>`:''}</g>`;});}}
  sv.innerHTML=g;if(first)sv.setAttribute('viewBox',mapVB.join(' '));drawWaves();drawSide();}
function drawWaves(){const w=$('#wv');if(!w)return;let h='';
  for(const e of EVENTS){if(e.t0==null||!known(e.sys))continue;const el=(flightClock-e.t0)/waveT(),col=e.type==='penurie'?'#ff9d4a':e.type==='fete'?'#ff5ac8':e.type==='fermeture'?'#ff4d5e':'#7ff3ff',src=S[e.sys];
    const pulse=(T*0.6)%1;h+=`<circle class="wv" cx="${src.mx}" cy="${src.my}" r="${24+pulse*26}" stroke="${col}" opacity="${0.8*(1-pulse)}"/>`;
    for(const s of SYS){if(!known(s.id)||s.id===e.sys)continue;const d=dist(e.sys,s.id);if(d>3)continue;
      if(el>=d)h+=`<circle cx="${s.mx}" cy="${s.my}" r="24" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="2 3" opacity=".7"/>`;
      else if(el>=d-1){const p=path(e.sys,s.id),a=S[p[p.length-2]],k=el-(d-1);h+=`<circle class="wdot" cx="${a.mx+(s.mx-a.mx)*k}" cy="${a.my+(s.my-a.my)*k}" r="4" fill="${col}"/>`;}}}
  w.innerHTML=h;}
function drawSide(){const el=$('#mapside');if(!el)return;let h='';
  if(mapSel){const s=S[mapSel],f=sysF(mapSel),age=infoAge(mapSel),a=P.seen[mapSel],r=P.rumors[mapSel];
    const prices={};if(a)for(const g in a.p)prices[g]={v:a.p[g],t:a.t,rum:false};if(r)for(const g in r.p)if(!prices[g]||r.t>prices[g].t)prices[g]={v:r.p[g],t:r.t,rum:true};
    const evs=EVENTS.filter(e=>(e.sys===mapSel||e.b===mapSel)&&evKnown(e));
    h+=`<div class="sec"><h3 style="color:${hex(s.col)}">${esc(s.name)}</h3><span class="muted">${esc(s.desc)}</span><span>${f?`<b style="color:${FACT[f].col}">${esc(FACT[f].name)}</b> (${FLV[frepLvl(f)]}) · `:''}Réputation ${REPN[repLvl(mapSel)]} · Douane ${s.strict?'stricte':'aucune'} · Pirates ${dangerTxt(s.danger)}</span></div>`;
    h+=`<div class="sec"><b>Stations</b>${sysStations(mapSel).map(x=>{const cs=Object.keys(CHARS).filter(k=>CHARS[k].st===x.id&&(P.met.includes(k)));return `<div class="stn"><span>${esc(x.name)}${x.main?'':' · avant-poste'}${mechAt(x.id)?' · mécano expert':''}</span>${cs.map(k=>portrait(k,'s')).join('')}</div>`;}).join('')}</div>`;
    h+=`<div class="sec"><b>Ce que tu sais des prix ${age==null?'':`· ${mapSel===P.sys?'à jour':`il y a ${Math.round(age/60)} min`}`}</b>${Object.keys(prices).length?`<table>${Object.entries(prices).sort((x,y)=>y[1].v-x[1].v).map(([g,p])=>`<tr style="opacity:${ageOp(flightClock-p.t)}"><td>${gIcon(g)} ${esc(G[g].name)}</td><td class="n">${fmt(p.v)} cr</td><td class="n muted">${p.rum?'rumeur':'vu'}</td></tr>`).join('')}</table><span class="muted">Prix de revente. Plus l'info est vieille, plus elle s'efface.</span>`:'<span class="muted">Aucune information. Va voir, ou achète une rumeur au bar.</span>'}</div>`;
    if(evs.length)h+=`<div class="sec"><b>Événements connus</b>${evs.map(e=>`<span>${esc(e.text)}</span>`).join('')}</div>`;
    h+=`<div class="sec"><b>Note personnelle</b><textarea id="mapnote" placeholder="Ex. : acheter la glace ici, éviter le portail nord…">${esc(P.notes[mapSel]||'')}</textarea><label class="opt"><input type="checkbox" data-act="x-pin" data-k="${mapSel}" ${P.pins[mapSel]?'checked':''}> Épingler sur la carte</label></div>`;
    if(mapSel!==P.sys)h+=`<button class="btn" data-act="x-planto" data-k="${mapSel}">Itinéraire jusqu'ici · ${dist(P.sys,mapSel)} saut${dist(P.sys,mapSel)>1?'s':''}</button>`;}
  else{if(P.plan&&P.plan.length>1){let fuel=0,time=0,risk=0;for(let i=1;i<P.plan.length;i++){fuel+=jumpCost(P.plan[i-1],P.plan[i]);risk=Math.max(risk,S[P.plan[i]].danger);}time=estTime(P.plan);
      h+=`<div class="sec"><b>Itinéraire</b><span>${P.plan.map(s=>esc(S[s].name)).join(' → ')}</span><span>${P.plan.length-1} saut${P.plan.length>2?'s':''} · ⛽ ${fuel} au cycle actuel (réservoir ${Math.round(P.fuel)}) · ~${ftime(time)} · risque ${dangerTxt(risk)}</span><span class="muted">Sans mission suivie, les portails de l'itinéraire s'allument en vol.</span></div>`;}
    const kn=EVENTS.filter(evKnown);
    h+=`<div class="sec"><b>Infos galactiques</b>${kn.length?kn.map(e=>`<span>${esc(e.text)} <em class="muted">(encore ${ftime(e.until-flightClock)})</em></span>`).join(''):'<span class="muted">Rien de connu pour l\'instant.</span>'}<span class="muted">Les nouvelles voyagent de portail en portail : un événement lointain met du temps à te parvenir. Les points colorés montrent l'onde qui avance, et les prix des voisins bougent quand elle arrive.</span></div>`;
    h+=`<div class="sec"><b>Lecture</b><span class="muted">Touche un système pour zoomer : stations, personnages, ce que tu sais de ses prix, et ta note. Les coûts de saut varient avec le cycle des portails (↑ en hausse, ↓ en baisse) et baissent sur tes routes habituelles… que les pirates finissent par connaître.</span></div>`;}
  el.innerHTML=h;const ta=$('#mapnote');if(ta)ta.addEventListener('input',()=>{P.notes[mapSel]=ta.value;});}
function planHop(){if(!P.plan)return null;const i=P.plan.lastIndexOf(P.sys);if(i<0)return null;if(i>=P.plan.length-1){P.plan=null;toast('Destination de l\'itinéraire atteinte','good');return null;}return P.plan[i+1];}
