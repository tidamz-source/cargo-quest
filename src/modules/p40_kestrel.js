/* ===== p40 · Kestrel Dart offert : réglage pour l'avoir tout de suite, ancien vaisseau gardé au hangar ===== */
(function(){const PK='cargoQuest.kestrel',MKS={faucon:'Mk I',martinet:'Mk II'};let armed=null,wait=0;try{armed=localStorage.getItem(PK);}catch(_){}if(!MKS[armed]&&armed!=='back')armed=null;
const arm=v=>{armed=v;try{v?localStorage.setItem(PK,v):localStorage.removeItem(PK);}catch(_){}draw();};
const own=()=>started&&SH().k2==='kestrel',ready=()=>started&&state==='docked';
const snap=()=>({id:P.shipId,paid:P.shipPaid,wear:P.wear,defect:P.defect,livery:P.livery,mods:P.mods,hull:P.hull,crew:[]});
function fit(){P.hull=Math.min(P.hull,maxHull());P.fuel=Math.min(P.fuel,maxFuel());setPlayerShip(P.shipId);placeDocked();yardSel=null;PVW.key='';sfx.cash();arm(null);save();renderDock(true);draw();}
// début de partie : le Kestrel remplace l'achat au garage d'occasion
const first1=()=>{P.garage=null;PV_LIV=null;delete P.prevShip;dockTab='missions';ESC.force=true;(P.camp==='dec'?talk.bind(null,'salome',`Un ${SH().name}, tout neuf ? Je ne veux pas savoir d'où il sort. Les cristaux sont au Marché : trois, et file à Kestrel.`):talk.bind(null,'marrow',`Un ${SH().name}, tout neuf ? Je ne veux pas savoir d'où il sort. Va voir Brann à la Forge Rouille, et n'oublie pas mon échéance.`))([{label:'En route',fn:()=>renderDock(true)}],P.camp==='dec'?'Salomé · Station Halo':'Créancière');};
const _og=openGarage;openGarage=function(){const k=own()&&P.shipPaid===1;_og();if(k){first1();renderDock(true);}};
function give(id){const gar=!!P.garage;if(P.shipId===id){arm(null);toast('Tu pilotes déjà ce Kestrel');return;}const why=shipFitNew(id);if(why){arm(null);toast(why+' : livre d\'abord, puis redemande-le','bad');return;}
  const old=SH().name,first=SH().k2!=='kestrel'||!P.prevShip,ps=first?snap():P.prevShip;if(!first)P.stash=P.stash.concat(P.mods);
  if(first&&P.prevShip)P.stash=P.stash.concat(P.prevShip.mods||[]);P.prevShip=ps;P.mods=[];P.shipId=id;P.shipPaid=1;P.wear=0;P.defect=null;P.livery='orig';P.hull=1e9;P.fuel=1e9;while(P.crew.length>crewMax())ps.crew.push(P.crew.pop());
  logE(`${SC[id].name} reçu au quai`);toast(`${SC[id].name} livré. Ton ${first?old:SC[ps.id].name} reste au hangar`.replace(gar?/\. Ton .*/:/$^/,''),'good');if(gar)first1();fit();}
function back(){const p=P.prevShip;if(!p){arm(null);return;}const why=shipFitNew(p.id);if(why){arm(null);toast(why,'bad');return;}
  P.stash=P.stash.concat(P.mods);P.shipId=p.id;P.shipPaid=p.paid;P.wear=p.wear;P.defect=p.defect;P.livery=p.livery;P.mods=p.mods||[];P.hull=p.hull;P.crew=P.crew.concat(p.crew||[]);delete P.prevShip;
  logE(`Retour sur le ${SC[p.id].name}`);toast(`${SC[p.id].name} récupéré, avec ses modules`,'good');fit();}
const run=()=>{if(!armed||!ready())return;const a=armed;a==='back'?back():give(a);};
// vendre le Kestrel ne doit pas laisser l'ancien vaisseau en double
const _b2=buyShip2;buyShip2=function(id){const a=P.shipId;_b2(id);if(P.shipId!==a&&P.prevShip){P.stash=P.stash.concat(P.prevShip.mods||[]);delete P.prevShip;draw();}};
const row=document.createElement('div');row.className='gfxrow';row.id='kesRow';const all=document.querySelectorAll('.gfxrow');(all[all.length-1]||document.querySelector('.startbox')).after(row);
function draw(){const cur=started?P.shipId:null,bk=started&&P.prevShip&&own();
  row.innerHTML=`<span>Kestrel Dart offert</span><div class="segsel">${Object.keys(MKS).map(k=>`<button data-kd="${k}" class="${armed===k||cur===k?'on':''}">${MKS[k]}</button>`).join('')}${bk?`<button data-kd="back" class="${armed==='back'?'on':''}">Reprendre mon ${esc(SC[P.prevShip.id].name)}</button>`:''}</div><small>${armed?`${armed==='back'?'Échange prévu':'Livraison prévue'} ${started?'à ta prochaine escale':'dès que tu lances ta partie'}. Touche encore pour annuler.`:cur&&MKS[cur]?'C\'est ton vaisseau actuel':'Gratuit, sans niveau requis. Ton vaisseau actuel est gardé.'}</small>`;}
row.addEventListener('click',e=>{const b=e.target.closest('button[data-kd]');if(!b)return;e.stopPropagation();const k=b.dataset.kd;if(armed===k)return arm(null);if(started&&P.shipId===k)return;arm(k);
  if(ready())run();else toast(started?'Kestrel Dart : livraison à ta prochaine escale':'Kestrel Dart : livraison dès que tu lances ta partie','good');});
const _oh=openHelp;openHelp=function(){draw();return _oh.apply(this,arguments);};const _ss=subShow;subShow=function(m){draw();return _ss(m);};
const _ft=fxTick;window.fxTick=fxTick=function(dt,on){_ft(dt,on);if(armed&&(wait-=dt)<=0){wait=0.5;try{run();}catch(e){console.warn(e);arm(null);}}};
draw();window.__kestrel={give,back,arm};})();
