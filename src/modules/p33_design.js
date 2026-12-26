/* ================= DESIGN : HUD de vol, notifications, radar, cartes, filtres, navigation, accessibilité ================= */
const DI={// petites icônes
 box:'<path d="M3 8l9-4 9 4v8l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v8"/>',pax:'<circle cx="12" cy="7" r="3.5"/><path d="M5 20c1-5 13-5 14 0"/>',
 jump:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',time:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
 skull:'<path d="M12 3a7 7 0 00-7 7v3l2 2v4h10v-4l2-2v-3a7 7 0 00-7-7z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/>',
 bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',back:'<path d="M15 5l-7 7 7 7"/>',
 fuel:'<path d="M6 3h8v18H6z"/><path d="M14 8h3l2 3v7a2 2 0 01-4 0v-3"/>',up:'<path d="M12 5l7 8h-5v6h-4v-6H5z"/>',down:'<path d="M12 19l-7-8h5V5h4v6h5z"/>'};
const di=(k,c,s)=>`<svg class="di" width="${s||14}" height="${s||14}" viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DI[k]}</svg>`;

/* ---------- styles globaux ---------- */
(()=>{const st=document.createElement('style');st.id='designCss';st.textContent=`
:root{--mute:#a3abb6;--glass:linear-gradient(165deg,rgba(18,22,32,.92),rgba(7,9,14,.88));--glint:linear-gradient(90deg,rgba(0,240,255,.0),rgba(0,240,255,.35),rgba(255,43,214,.25),rgba(0,240,255,0))}
.panel{background:var(--glass);border:1px solid rgba(255,255,255,.07);box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.04)}
.panel::before{content:'';position:absolute;left:0;right:0;top:0;height:1px;background:var(--glint);pointer-events:none}
.btn{transition:filter .15s,transform .08s,box-shadow .15s}.btn:hover:not(:disabled){filter:brightness(1.12)}.btn:active:not(:disabled){transform:translateY(1px)}
.btn.big{position:relative;overflow:hidden}.btn.big::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);animation:shine 4s ease-in-out infinite}
@keyframes shine{0%,70%{transform:translateX(-120%)}90%,100%{transform:translateX(120%)}}
.di{vertical-align:-2px;flex:none}
h2,h3,.rew,.cr,#hCr{font-family:'Chakra Petch',Barlow,sans-serif}
/* --- HUD de vol --- */
#stats{width:178px;padding:8px 12px 7px}#stats .arcdup{display:none!important}#stats .cr{font-size:24px}
#objBar{position:absolute;left:50%;top:calc(10px + var(--st));transform:translateX(-50%);max-width:min(620px,calc(100vw - 520px));min-width:260px;display:flex;align-items:center;gap:10px;padding:7px 14px;
 background:var(--glass);border:1px solid rgba(255,255,255,.08);border-bottom:2px solid var(--yel);clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 100%,0 100%);pointer-events:none;z-index:4}
#objBar.none{border-bottom-color:#59616d;opacity:.85}#objBar .ot{display:grid;gap:1px;min-width:0}
#objBar b{font:600 15px 'Chakra Petch',Barlow;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#objBar small{font-size:12.5px;color:#c9ced6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#objBar .om{display:flex;gap:10px;margin-left:auto;font:600 13px 'Chakra Petch',Barlow;color:#fff;white-space:nowrap}#objBar .om .late{color:#ff8a96}
#objBar .tag{flex:none}
#mhud{width:auto;max-width:280px;padding:4px 8px;border-left-color:var(--yel)}#mhud.fold{padding:2px 6px}#mhud.fold #mToggle{font-size:12.5px}
#arcs{position:absolute;left:50%;top:50%;width:190px;height:190px;margin:-95px 0 0 -95px;pointer-events:none;overflow:visible;opacity:.92}
#arcs text{font:700 10px 'Chakra Petch',Barlow;fill:#e9ecef;paint-order:stroke;stroke:#000;stroke-width:3px;letter-spacing:.06em}
#arcs .low{animation:arcp .8s infinite}@keyframes arcp{50%{opacity:.35}}
#toasts{left:auto;right:calc(12px + var(--sr));top:calc(64px + var(--st));transform:none;justify-items:end;width:min(330px,calc(100vw - 30px))}
.toast{text-align:left;display:flex;gap:8px;align-items:center;padding:8px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35);border-left-width:3px;font-size:13px}
.toast::before{content:'';width:8px;height:8px;flex:none;transform:rotate(45deg);background:var(--acc2)}.toast.good::before{background:var(--good)}.toast.bad::before{background:var(--bad)}
@keyframes tin{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}
#bNotes{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:40px}#bNotes i{position:absolute;right:-4px;top:-4px;min-width:16px;height:16px;border-radius:8px;background:var(--acc);color:#fff;font:700 10px/16px Barlow;font-style:normal;padding:0 4px}
#notelog{position:fixed;right:calc(12px + var(--sr));top:calc(62px + var(--st));width:min(360px,calc(100vw - 24px));max-height:60vh;overflow:auto;z-index:45;padding:10px;display:grid;gap:6px}
#notelog.hidden{display:none}#notelog h4{margin:0 0 4px;font:600 12px 'Chakra Petch',Barlow;letter-spacing:.16em;text-transform:uppercase;color:#a9b1bc}
#notelog p{margin:0;font-size:13px;padding:6px 8px;background:rgba(255,255,255,.03);border-left:2px solid var(--acc2);display:flex;justify-content:space-between;gap:8px}#notelog p.bad{border-left-color:var(--bad)}#notelog p.good{border-left-color:var(--good)}#notelog p small{color:var(--mute);white-space:nowrap}
#radar{pointer-events:auto;cursor:zoom-in;width:160px;height:160px;filter:drop-shadow(0 6px 16px rgba(0,0,0,.45))}#radar.zoom{cursor:zoom-out}
#vboost{position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .25s;
 background:radial-gradient(ellipse at center,transparent 45%,rgba(0,240,255,.10) 75%,rgba(255,43,214,.16) 100%),repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.0) 0deg,rgba(255,255,255,.0) 5deg,rgba(200,250,255,.10) 5.4deg,rgba(255,255,255,0) 6deg);
 -webkit-mask:radial-gradient(circle at center,transparent 30%,#000 70%);mask:radial-gradient(circle at center,transparent 30%,#000 70%)}
body.boosting #vboost{opacity:1;animation:vbz .5s linear infinite}@keyframes vbz{to{transform:rotate(6deg)}}
/* --- station --- */
.card{border:1px solid rgba(255,255,255,.06);border-left:3px solid #39414d;background:linear-gradient(160deg,#141821,#0e1117);border-radius:2px;transition:border-color .15s,transform .15s}
.card:hover{border-color:rgba(0,240,255,.25)}
.chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.chips span{display:inline-flex;align-items:center;gap:4px;font:600 12px Barlow;color:#d2d7de;background:rgba(255,255,255,.05);padding:2px 7px;border-radius:2px}
.chips .d0{color:#7dffb0}.chips .d1{color:#ffd3a6}.chips .d2{color:#ff9aa5}
.fbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 10px;padding:6px 8px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.05)}
.fbar>span{font:600 11px 'Chakra Petch',Barlow;letter-spacing:.14em;text-transform:uppercase;color:#a9b1bc;margin-right:2px}
.fbar button{all:unset;cursor:pointer;font:600 13px Barlow;color:#c9ced6;padding:5px 10px;border:1px solid #2a2f38;min-height:20px}.fbar button.on{background:rgba(0,240,255,.14);color:#fff;border-color:rgba(0,240,255,.55)}
.fbar .sp{flex:1}.fbar .cnt{font-size:12px;color:var(--mute)}
.cmp{display:inline-flex;align-items:center;gap:3px;font-weight:600;margin-left:6px}.cmp.up{color:#7dffb0}.cmp.dn{color:#ff9aa5}.cmp.nw{color:#7ff7ff}
.ept .eback{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:4px;font:600 13px 'Chakra Petch',Barlow;color:#7ff7ff;padding:6px 8px 6px 0;min-height:30px;margin-right:6px}
.epan.enter .dbody,.epan.enter .ept{animation:tabin .24s ease-out}@keyframes tabin{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
.epan.enter.back .dbody,.epan.enter.back .ept{animation-name:tabinb}@keyframes tabinb{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
#dock.hub .hubL,#dock.hub .hubR{animation:hubin .35s ease-out}@keyframes hubin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#sheet:not(.hidden) .sheetbox{animation:shin .22s cubic-bezier(.2,.9,.3,1.2)}@keyframes shin{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
.sheetbox .grab{width:44px;height:4px;border-radius:2px;background:#3a3f48;justify-self:center;margin:-6px 0 2px}
table.mkt tr{transition:background .15s}table.mkt tbody tr:hover{background:rgba(255,255,255,.025)}
/* --- daltonien --- */
body.cb{--bad:#ff9e1a;--good:#4cb8ff}
body.cb [style*="background:#ff4d5e"],body.cb [style*="background: rgb(255, 77, 94)"]{background:repeating-linear-gradient(45deg,#ff9e1a 0 5px,#b86400 5px 10px)!important}
body.cb [style*="background:#7dffb0"]{background:#4cb8ff!important}body.cb [style*="color:#7dffb0"]{color:#7cc8ff!important}body.cb [style*="color:#ff7a8a"],body.cb [style*="color:#ff4d5e"]{color:#ffb24a!important}
body.cb .todo.ok{border-left-color:#4cb8ff}body.cb .todo.bad,body.cb .cofc.wait{border-left-color:#ff9e1a}body.cb .cmp.up,body.cb .chips .d0{color:#7cc8ff}body.cb .cmp.dn,body.cb .chips .d2{color:#ffb24a}
body.docked #toasts{top:auto;bottom:calc(92px + var(--sb))}
@media (orientation:landscape) and (max-height:520px){body.docked #toasts{bottom:calc(66px + var(--sb))}.fbar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:4px 6px;margin:2px 0 6px}.fbar button{white-space:nowrap;padding:4px 8px}#objBar{top:calc(6px + var(--st));max-width:calc(100vw - 420px);min-width:200px;padding:5px 10px}#objBar b{font-size:13px}#objBar small{font-size:11.5px}
 #arcs{width:150px;height:150px;margin:-75px 0 0 -75px}#radar{width:120px;height:120px}#stats{width:150px}}
@media (max-width:760px){#objBar{max-width:calc(100vw - 40px);top:calc(56px + var(--st))}}`;document.head.appendChild(st);})();

/* ---------- HUD : bandeau objectif ---------- */
const hudEl=$('#hud');
hudEl.insertAdjacentHTML('beforeend',`<div id="objBar" class="none"></div><svg id="arcs" viewBox="0 0 190 190" aria-hidden="true"></svg>`);
document.body.insertAdjacentHTML('beforeend','<div id="vboost"></div><div id="notelog" class="panel hidden" role="dialog" aria-label="Notifications"></div>');
['#hHullT','#hHull','#hFuelT','#hFuel'].forEach(s=>{const e=$(s);if(!e)return;const p=s.endsWith('T')?e.parentElement:e.parentElement;p.classList.add('arcdup');});
$('#mhud').classList.add('fold');
function objTick(){const ob=$('#objBar');if(state!=='fly'){ob.style.display='none';return;}ob.style.display='';const tm=tracked();
  const rt=markers.find(m=>m.el.classList.contains('route')),d=rt?Math.round(rt.pos.distanceTo(ship.position)):null;
  let h,none=false;
  if(tm){const st=steps(tm)[0];h=`<span class="tag t-${tm.type}">${mShort(tm)}</span><span class="ot"><b>${esc(shortDesc(tm))}</b><small>${st?esc(st.label):''}</small></span><span class="om">${d!=null?`<span>${di('jump','#7ff7ff',13)} ${d} u</span>`:''}${tm.notimer?'':`<span class="${tm.left<0?'late':''}">${di('time',tm.left<0?'#ff8a96':'#f2b632',13)} ${ftime(tm.left)}</span>`}</span>`;}
  else if(window.planHop&&P.plan&&planHop()){h=`<span class="tag" style="background:var(--acc2)">Itinéraire</span><span class="ot"><b>Vers ${esc(S[P.plan[P.plan.length-1]].name)}</b><small>Prochain portail : ${esc(S[planHop()].name)}</small></span>${d!=null?`<span class="om">${d} u</span>`:''}`;}
  else{none=true;h=`<span class="ot"><b>Aucune mission</b><small>Accoste à une station pour en prendre une</small></span>`;}
  ob.classList.toggle('none',none);if(ob.__h!==h){ob.innerHTML=h;ob.__h=h;}}

/* ---------- HUD : arcs autour du réticule ---------- */
function arcP(r,a0,a1){const c=95,p=a=>[c+r*Math.cos(a*Math.PI/180),c+r*Math.sin(a*Math.PI/180)];const [x0,y0]=p(a0),[x1,y1]=p(a1);return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?1:0} ${x1.toFixed(1)} ${y1.toFixed(1)}`;}
let arcKey='';
function arcsTick(){const sv=$('#arcs');if(state!=='fly'){sv.style.display='none';return;}sv.style.display='';
  const hf=clamp(P.hull/maxHull(),0,1),ff=clamp(P.fuel/maxFuel(),0,1),ht=clamp((P.heat||0)/100,0,1),shMax=typeof maxShield==='function'?maxShield():0,sf=shMax?clamp((P.shield||0)/shMax,0,1):0;
  const key=[hf,ff,ht,sf,P.ovh].map(v=>typeof v==='number'?v.toFixed(2):v).join();if(key===arcKey)return;arcKey=key;
  const col=v=>v<0.3?'#ff4d5e':v<0.6?'#ffb36b':'#7dffb0',lowF=P.fuel<jf();
  const seg=(r,a0,a1,v,c,w,cls)=>`<path d="${arcP(r,a0,a1)}" stroke="rgba(255,255,255,.12)" stroke-width="${w}" fill="none" stroke-linecap="round"/>${v>0.005?`<path class="${cls||''}" d="${arcP(r,a0,a0+(a1-a0)*v)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`:''}`;
  let h=seg(78,235,125,hf,col(hf),5,hf<0.3?'low':'')+seg(78,-55,55,ff,lowF?'#ff4d5e':'#00f0ff',5,lowF?'low':'');
  if(sf>0||shMax)h+=seg(86,230,130,sf,'#8f9cff',2.5);
  if(ht>0.02||P.ovh)h+=seg(70,62,118,ht,P.ovh?'#ff4d5e':ht>0.7?'#ffb36b':'#f2b632',3,P.ovh?'low':'');
  h+=`<text x="10" y="99" text-anchor="start">COQUE ${Math.round(P.hull)}</text><text x="180" y="99" text-anchor="end">CARB ${Math.round(P.fuel)}</text>`;
  if(ht>0.3||P.ovh)h+=`<text x="95" y="186" text-anchor="middle">${P.ovh?'SURCHAUFFE':'CHALEUR'}</text>`;
  $('#arcs').innerHTML=h;}

/* ---------- notifications : 3 max, à droite, avec historique ---------- */
const NOTES=[];let notesUnseen=0;
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(!n.classList||!n.classList.contains('toast'))continue;const k=n.classList.contains('bad')?'bad':n.classList.contains('good')?'good':'';
    NOTES.unshift({t:n.textContent,k,at:Date.now()});if(NOTES.length>40)NOTES.pop();notesUnseen++;updBell();}
  const box=$('#toasts');while(box.children.length>3)box.lastChild.remove();}).observe($('#toasts'),{childList:true});
(()=>{const b=document.createElement('button');b.className='btn sm ghost';b.id='bNotes';b.setAttribute('aria-label','Notifications');b.innerHTML=di('bell','#e9ecef',16)+'<i hidden>0</i>';
  const help=$('#bHelp');help.parentNode.insertBefore(b,$('#bQuit')||help);b.addEventListener('click',e=>{e.stopPropagation();toggleNotes();});})();
function updBell(){const i=$('#bNotes i');if(!i)return;i.hidden=!notesUnseen;i.textContent=notesUnseen>9?'9+':notesUnseen;}
function agoS(ms){const s=Math.round((Date.now()-ms)/1000);return s<60?`${s} s`:s<3600?`${Math.round(s/60)} min`:`${Math.round(s/3600)} h`;}
function toggleNotes(force){const nl=$('#notelog'),open=force!==undefined?force:nl.classList.contains('hidden');nl.classList.toggle('hidden',!open);if(!open)return;notesUnseen=0;updBell();
  nl.innerHTML=`<h4>Notifications récentes</h4>${NOTES.length?NOTES.slice(0,25).map(n=>`<p class="${n.k}"><span>${esc(n.t)}</span><small>${agoS(n.at)}</small></p>`).join(''):'<p>Rien pour l\'instant.</p>'}`;}
document.addEventListener('pointerdown',e=>{if(!$('#notelog').classList.contains('hidden')&&!e.target.closest('#notelog,#bNotes'))toggleNotes(false);});

/* ---------- radar redessiné, icônes par type, zoom au toucher ---------- */
let RZ=1;const _rkD=window.radarK;window.radarK=()=>(_rkD?_rkD():1)*RZ;
$('#radar').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();RZ=RZ===1?0.4:1;$('#radar').classList.toggle('zoom',RZ<1);toast(RZ<1?'Radar : vue rapprochée':'Radar : vue large');});
let sweepA=0;
drawRadar=function(){const W2=320,c=W2/2,R=c-8,x=rc;x.clearRect(0,0,W2,W2);sweepA=(sweepA+0.05)%(Math.PI*2);
  const g=x.createRadialGradient(c,c,R*0.1,c,c,R);g.addColorStop(0,'rgba(12,22,30,.9)');g.addColorStop(1,'rgba(6,9,14,.9)');x.fillStyle=g;x.beginPath();x.arc(c,c,R,0,7);x.fill();
  x.strokeStyle='rgba(0,240,255,.35)';x.lineWidth=3;x.stroke();x.strokeStyle='rgba(0,240,255,.1)';x.lineWidth=1.5;for(const k of[0.33,0.66]){x.beginPath();x.arc(c,c,R*k,0,7);x.stroke();}
  x.beginPath();x.moveTo(c,c-R);x.lineTo(c,c+R);x.moveTo(c-R,c);x.lineTo(c+R,c);x.stroke();
  const sg=x.createConicGradient?x.createConicGradient(sweepA,c,c):null;if(sg){sg.addColorStop(0,'rgba(0,240,255,.22)');sg.addColorStop(0.12,'rgba(0,240,255,0)');sg.addColorStop(1,'rgba(0,240,255,0)');x.fillStyle=sg;x.beginPath();x.arc(c,c,R,0,7);x.fill();}
  const fog=inNebula&&!(window.seeNeb&&seeNeb());_rq.copy(ship.quaternion).invert();const range=1600*window.radarK();
  const P2=pos=>{_rv.copy(pos).sub(ship.position).applyQuaternion(_rq);const d=Math.hypot(_rv.x,_rv.z);if(d<1)return null;const k=Math.min(1,Math.sqrt(d/range));let px=c+_rv.x/d*k*R,py=c+_rv.z/d*k*R;if(fog){px+=rnd(-14,14);py+=rnd(-14,14);}return [px,py,k>=1];};
  const dot=(pos,col,sz)=>{const p=P2(pos);if(!p)return;x.fillStyle=col;x.beginPath();x.arc(p[0],p[1],sz,0,7);x.fill();};
  for(const f of PHE){const p=P2(f.pos);if(!p)continue;x.fillStyle=f.type==='storm'?'rgba(170,110,255,.28)':f.type==='nebula'?'rgba(255,90,200,.22)':'rgba(120,170,255,.2)';x.beginPath();x.arc(p[0],p[1],f.type==='storm'?16:20,0,7);x.fill();}
  if(asts.length&&!fog)for(let i=0;i<asts.length;i+=4)if(asts[i].alive)dot(asts[i].p,'rgba(190,150,110,.55)',2.2);
  for(const pr of portals){const p=P2(pr.pos);if(!p)continue;const cl=typeof linkClosed==='function'&&linkClosed(P.sys,pr.dest);x.strokeStyle=cl?'#f2b632':hex(S[pr.dest].col);x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],8,0,7);x.stroke();if(cl){x.beginPath();x.moveTo(p[0]-5,p[1]-5);x.lineTo(p[0]+5,p[1]+5);x.stroke();}}
  for(const s2 of stations){const p=P2(s2.bayPos);if(!p)continue;x.fillStyle='#e9ecef';x.fillRect(p[0]-6,p[1]-6,12,12);x.fillStyle='#0b0d13';x.fillRect(p[0]-2.5,p[1]-2.5,5,5);}
  for(const w of wrecks)if(!w.done){const p=P2(w.root.position);if(!p)continue;x.strokeStyle='#9aa3ae';x.lineWidth=2.5;x.beginPath();x.moveTo(p[0]-5,p[1]-5);x.lineTo(p[0]+5,p[1]+5);x.moveTo(p[0]+5,p[1]-5);x.lineTo(p[0]-5,p[1]+5);x.stroke();}
  for(const t of traffic)dot(t.root.position,'#7fd4ff',3);
  if(typeof COW!=='undefined')for(const id in COW)dot(COW[id].m.position,P.co?P.co.c1:'#7dffb0',4.5);
  if(typeof MINES!=='undefined')for(const m of MINES){const p=P2(m.g.getWorldPosition(_rv.clone()));if(!p)continue;x.fillStyle='#ff2b3a';x.fillRect(p[0]-2,p[1]-2,4,4);}
  for(const d of distress)if(!d.done){const p=P2(d.pos);if(!p)continue;x.strokeStyle='#f2b632';x.lineWidth=2;x.beginPath();x.arc(p[0],p[1],5+(T*8%8),0,7);x.stroke();}
  for(const e of enemies){const p=P2(e.root.position);if(!p)continue;const big=e.arch==='croiseur';x.fillStyle=(typeof LOCK!=='undefined'&&e===LOCK.e)?'#fff':'#ff4d5e';x.beginPath();const s=big?8:5;x.moveTo(p[0],p[1]-s);x.lineTo(p[0]+s,p[1]+s);x.lineTo(p[0]-s,p[1]+s);x.fill();}
  const rt=markers.find(m=>m.el.classList.contains('route'));if(rt){const p=P2(rt.pos);if(p){x.strokeStyle='#f2b632';x.lineWidth=2.5;x.setLineDash([4,4]);x.beginPath();x.arc(p[0],p[1],11,0,7);x.stroke();x.setLineDash([]);}}
  x.fillStyle='#f2b632';x.beginPath();x.moveTo(c,c-10);x.lineTo(c+7,c+7);x.lineTo(c,c+3);x.lineTo(c-7,c+7);x.fill();
  x.fillStyle='rgba(233,236,239,.6)';x.font='600 17px Barlow';x.textAlign='center';x.fillText(RZ<1?'ZOOM':'',c,c+R-10);
  if(fog){x.fillStyle='rgba(255,90,200,.15)';x.beginPath();x.arc(c,c,R,0,7);x.fill();x.fillStyle='#ffb6e6';x.font='600 20px Barlow';x.fillText('BROUILLÉ',c,c+R*0.55);}};

/* ---------- boucle HUD ---------- */
const _fxTickD=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickD(dt,run);try{objTick();arcsTick();document.body.classList.toggle('docked',state==='docked');document.body.classList.toggle('boosting',state==='fly'&&!!P.boosting);}catch(e){if(!window.__dErr){window.__dErr=1;console.warn(e);}}};

/* ---------- station : pastilles d'infos sur les contrats ---------- */
function dangerLv(sys){const d=S[sys].danger||0;return d>=0.5?2:d>=0.15?1:0;}
function missionChips(m){const ri=routeInfo(m),c=[];const dst=stSys(m.to);
  if(m.units)c.push(`<span title="Places de soute">${di('box')} ${m.units}</span>`);if(m.pax)c.push(`<span title="Passagers">${di('pax')} ${m.pax}</span>`);
  c.push(`<span title="Sauts">${di('jump')} ${ri.jumps||0}</span>`);if(m.time)c.push(`<span title="Délai">${di('time')} ${ftime(m.time)}</span>`);
  const dl=dangerLv(dst);c.push(`<span class="d${dl}" title="Danger à l'arrivée">${di('skull')} ${['Sûr','Risqué','Dangereux'][dl]}</span>`);
  if(m.time&&m.reward)c.push(`<span title="Gain par minute">${fmt(Math.round(m.reward/(m.time/60)))} cr/min</span>`);
  return `<div class="chips">${c.join('')}</div>`;}
const _bcD=boardCard;boardCard=function(m){const h=_bcD(m);return h.replace(/(<p class="sub">[\s\S]*?<\/p>)/,`$1${missionChips(m)}`);};

/* ---------- missions : tri et filtres ---------- */
const MF={sort:'score',fit:false,safe:false,kind:'all'};
function mfApply(){if(dockTab!=='missions')return;const body=$('#dockbox .dbody');if(!body)return;
  if(!body.__moved){body.__moved=1;const tail=[];const rad=body.querySelector('.radiot');if(rad)tail.push(rad);
    for(const h of body.querySelectorAll('h3')){if(/^Contacts/.test(h.textContent.trim())){tail.push(h);let n=h.nextElementSibling;if(n&&n.tagName!=='H3')tail.push(n);}}
    tail.forEach(el=>body.appendChild(el));}const list=(boards[P.at]&&boards[P.at].list)||[];
  const cards=[...body.querySelectorAll('article.card')].filter(a=>{const b=a.querySelector('[data-act=sheet]');return b&&list.some(m=>m.id===+b.dataset.id);});if(cards.length<2)return;
  const par=cards[0].parentElement;
  if(!body.querySelector('.fbar.mf'))cards[0].insertAdjacentHTML('beforebegin',`<div class="fbar mf"><span>Trier</span>${[['score','Conseillé'],['reward','Gain'],['rate','Gain/min'],['near','Proche'],['time','Délai long']].map(([k,l])=>`<button data-mf="sort:${k}" class="${MF.sort===k?'on':''}">${l}</button>`).join('')}
    <span style="margin-left:8px">Filtrer</span><button data-mf="fit" class="${MF.fit?'on':''}">Je peux prendre</button><button data-mf="safe" class="${MF.safe?'on':''}">Sans danger</button>${[['all','Tout'],['cargo','Colis'],['pax','Passagers'],['risk','Risqué']].map(([k,l])=>`<button data-mf="kind:${k}" class="${MF.kind===k?'on':''}">${l}</button>`).join('')}<span class="sp"></span><span class="cnt"></span></div>`);
  const mOf=a=>list.find(m=>m.id===+a.querySelector('[data-act=sheet]').dataset.id);
  const key={score:m=>-(m.tut?1e9:0)-(m.story?1e8:0)-m.reward/Math.max(60,m.time||300),reward:m=>-m.reward,rate:m=>-m.reward/Math.max(60,m.time||300),near:m=>routeInfo(m).jumps||0,time:m=>-(m.time||0)}[MF.sort];
  const sorted=cards.slice().sort((a,b)=>key(mOf(a))-key(mOf(b)));let shown=0;
  for(const a of sorted){const m=mOf(a);let ok=true;if(MF.fit&&canAccept(m))ok=false;if(MF.safe&&dangerLv(stSys(m.to))>0)ok=false;
    if(MF.kind==='cargo'&&!m.units)ok=false;if(MF.kind==='pax'&&!m.pax)ok=false;if(MF.kind==='risk'&&!(m.type==='smug'||m.type==='bounty'||dangerLv(stSys(m.to))>=1))ok=false;
    a.style.display=ok?'':'none';if(ok)shown++;par.appendChild(a);}
  const cnt=body.querySelector('.fbar.mf .cnt');if(cnt)cnt.textContent=`${shown} / ${cards.length} contrats`;}
/* ---------- marché : tri et filtres ---------- */
const KF={sort:'none',have:false,deal:false};
function kfApply(){if(dockTab!=='market')return;const tb=$('#dockbox table.mkt tbody');if(!tb)return;const rows=[...tb.querySelectorAll('tr')];
  if(!$('#dockbox .fbar.kf'))tb.closest('table').insertAdjacentHTML('beforebegin',`<div class="fbar kf"><span>Trier</span>${[['none','Par défaut'],['margin','Meilleure revente'],['cheap','Moins cher'],['stock','Stock']].map(([k,l])=>`<button data-kf="sort:${k}" class="${KF.sort===k?'on':''}">${l}</button>`).join('')}
    <span style="margin-left:8px">Filtrer</span><button data-kf="have" class="${KF.have?'on':''}">En soute</button><button data-kf="deal" class="${KF.deal?'on':''}">Bonnes affaires</button></div>`);
  const gOf=r=>{const b=r.querySelector('[data-g]');return b?b.dataset.g:null;};
  const val=r=>{const g=gOf(r);if(!g||!market[P.sys][g])return{m:-1e9,p:1e9,s:0};const bp=buyP(P.sys,g),b=bestSell(g,P.sys);return{m:b?b.p-bp:-1e9,p:bp,s:market[P.sys][g].stock};};
  if(KF.sort!=='none'){const k={margin:r=>-val(r).m,cheap:r=>val(r).p,stock:r=>-val(r).s}[KF.sort];rows.sort((a,b)=>k(a)-k(b)).forEach(r=>tb.appendChild(r));}
  for(const r of rows){const g=gOf(r);let ok=true;if(KF.have&&!(g&&(P.cargo[g]||0)>0))ok=false;if(KF.deal&&!r.querySelector('.deal'))ok=false;r.style.display=ok?'':'none';}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mf],[data-kf]');if(!b)return;e.stopPropagation();
  if(b.dataset.mf){const [k,v]=b.dataset.mf.split(':');if(k==='sort')MF.sort=v;else if(k==='kind')MF.kind=v;else MF[k]=!MF[k];}
  else{const [k,v]=b.dataset.kf.split(':');if(k==='sort')KF.sort=v;else KF[k]=!KF[k];}renderDock();},true);

/* ---------- atelier : comparaison avec le module installé ---------- */
function mainFx(id){const fx=MODS[id].fx;let best=null,bv=-1;for(const k in fx){const v=Math.abs(fx[k])*(k==='hold'||k==='cab'||k==='tank'||k==='hull'||k==='shield'?0.02:1);if(v>bv){bv=v;best=k;}}return best;}
function cmpShop(){if(dockTab!=='shop')return;document.querySelectorAll('#dockbox .li[data-k^="buy:"]').forEach(li=>{if(li.querySelector('.cmp'))return;const id=li.dataset.k.slice(4),d=MODS[id];if(!d)return;const k=mainFx(id);
    const inst=P.mods.filter(x=>MODS[x.id]&&MODS[x.id].ic===d.ic&&!x.off);const cur=inst.reduce((a,x)=>Math.max(a,(MODS[x.id].fx[k]||0)*(x.rare?1.3:1)),0),nv=d.fx[k]||0;
    let tag;if(!inst.length)tag=`<span class="cmp nw">Nouveau</span>`;else if(nv>cur*1.001)tag=`<span class="cmp up">${di('up','#7dffb0',12)} mieux</span>`;else if(nv<cur*0.999)tag=`<span class="cmp dn">${di('down','#ff9aa5',12)} moins bien</span>`;else tag=`<span class="cmp">équivalent</span>`;
    const sm=li.querySelector('.lt small');if(sm)sm.insertAdjacentHTML('beforeend',tag);});}

/* ---------- navigation : retour, Échap, transitions, glisser ---------- */
let lastTab=null,lastIdx=0;const TAB_ORDER=['escale','missions','market','shop','custom','yard','company','pilot','garage'];
const _adrD=afterDockRender;afterDockRender=function(){_adrD();try{mfApply();kfApply();cmpShop();
  const ept=$('#dockbox .ept');if(ept&&!ept.querySelector('.eback')&&dockTab!=='escale'&&!P.garage)ept.insertAdjacentHTML('afterbegin',`<button class="eback" data-act="tab" data-k="escale" aria-label="Retour à l'escale">${di('back','#7ff7ff',16)} Escale</button>`);
  const pan=$('#dockbox .epan');if(dockTab!==lastTab){const i=Math.max(0,TAB_ORDER.indexOf(dockTab));if(pan){pan.classList.add('enter');pan.classList.toggle('back',i<lastIdx);setTimeout(()=>pan.classList.remove('enter','back'),300);}lastTab=dockTab;lastIdx=i;}}catch(e){console.warn(e);}};
addEventListener('keydown',e=>{if(e.code!=='Escape'||state!=='docked'||sheetOpen||(typeof mapOpen!=='undefined'&&mapOpen))return;if(!$('#quitDlg').classList.contains('hidden'))return;if(dockTab!=='escale'&&!P.garage){dockTab='escale';renderDock(true);e.preventDefault();}});
// glisser horizontalement pour changer d'onglet, glisser vers le bas pour fermer une fiche
let sw=null;
document.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const t=e.touches[0];sw={x:t.clientX,y:t.clientY,t:performance.now(),el:e.target};},{passive:true});
document.addEventListener('touchend',e=>{if(!sw)return;const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y,dt=performance.now()-sw.t,el=sw.el;sw=null;if(dt>650)return;
  if(state==='docked'&&!sheetOpen&&Math.abs(dx)>80&&Math.abs(dy)<60&&el.closest('#dock')&&!el.closest('.subtabs,.tabrow,table,.fbar,input,select,.cfl,.cfc,.hcont,.cosubs')){
    const tabs=[...document.querySelectorAll('.enav .tab:not(.lock)')];const cur=tabs.findIndex(b=>b.classList.contains('on'));if(cur<0)return;const nx=tabs[cur+(dx<0?1:-1)];if(nx)nx.click();return;}
  if(sheetOpen&&dy>90&&Math.abs(dx)<70&&el.closest('#sheetbox')){const box=$('#sheetbox');if(box.scrollTop>4)return;const cl=box.querySelector('[data-act=close]');if(cl)cl.click();}},{passive:true});
// poignée visuelle sur les fiches qu'on peut fermer
new MutationObserver(()=>{const box=$('#sheetbox');if(box&&box.querySelector('[data-act=close]')&&!box.querySelector('.grab'))box.insertAdjacentHTML('afterbegin','<div class="grab" aria-hidden="true"></div>');}).observe($('#sheetbox'),{childList:true});

/* ---------- accessibilité : mode daltonien ---------- */
let cbPref='n';try{cbPref=localStorage.getItem('cq_cb')||'n';}catch(_){}
function setCb(v){cbPref=v;try{localStorage.setItem('cq_cb',v);}catch(_){}document.body.classList.toggle('cb',v==='y');document.querySelectorAll('#cbSel button').forEach(b=>b.classList.toggle('on',b.dataset.c===v));}
{const row=document.createElement('div');row.className='gfxrow';row.innerHTML='<span>Couleurs</span><div id="cbSel" class="segsel"><button data-c="n">Standard</button><button data-c="y">Daltonien</button></div><small>Remplace rouge et vert par orange et bleu, avec motifs</small>';
 const g=document.querySelectorAll('.gfxrow');(g[g.length-1]||document.querySelector('.startbox')).after(row);row.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b){e.stopPropagation();setCb(b.dataset.c);}});}
setCb(cbPref);
