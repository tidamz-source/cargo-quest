/* ===== p37 · 3 emplacements de sauvegarde ===== */
function slotKey(i){i=i||slotCur();return i===1?SAVE_KEY:SAVE_KEY+'.s'+i;}
function slotCur(){let n=1;try{n=+localStorage.getItem('cq_slot')||1;}catch(_){}return n>=1&&n<=3?n:1;}
readSave=function(i){try{const d=JSON.parse(localStorage.getItem(slotKey(i))||'null');return d&&d.P&&SC[d.P.shipId]?d:null;}catch(_){return null;}};
(function(){
let played=false,mode=null,ask=0;const _sg=startGame;startGame=function(c){played=true;_sg(c);};
const nav=MN.querySelector('.mmenu'),box=document.createElement('div');box.className='mslots hidden';nav.insertBefore(box,$('#mSettings'));
const bL=document.createElement('button');bL.className='mbtn';bL.id='mLoad';bL.innerHTML='<span>Charger une partie</span><small>3 emplacements de sauvegarde</small>';nav.insertBefore(bL,$('#mNew'));
const ago=t=>{if(!t)return '';const m=Math.round((Date.now()-t)/60000);return m<1?'à l\'instant':m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:`il y a ${Math.round(m/1440)} j`;};
const sum=d=>`${fmt(d.P.credits)} cr · ${SC[d.P.shipId]?SC[d.P.shipId].name:''} · ${stName(d.P.lastStation)}${d.P.camp==='esp'||d.P.camp==='dec'?' · Hors des cartes':''}${d.P.q&&d.P.q.done?' · histoire finie':''}${d.t?' · '+ago(d.t):''}`;
function draw(){const cur=slotCur();let h=`<p class="mst">${mode==='new'?'Nouvelle partie : choisis un emplacement':'Charger une partie'}</p>`;
  for(const i of[1,2,3]){const d=readSave(i);
    if(ask===i)h+=`<div class="mslot ask"><span>Écraser l'emplacement ${i} ?</span><small>${esc(d?sum(d):'')}</small><div><button class="btn" data-sl="yes" data-i="${i}">${mode==='new'?'Écraser et commencer':'Effacer'}</button><button class="btn ghost" data-sl="no">Annuler</button></div></div>`;
    else h+=`<div class="mslot${d?'':' empty'}${i===cur?' cur':''}"><button class="mbtn" data-sl="pick" data-i="${i}" ${!d&&mode==='load'?'disabled':''}><span>Emplacement ${i}${i===cur?' · actif':''}</span><small>${d?esc(sum(d)):mode==='new'?'Vide · commencer ici':'Vide'}</small></button>${d&&mode==='load'?`<button class="mdel" data-sl="del" data-i="${i}" title="Effacer">Effacer</button>`:''}</div>`;}
  h+=`<button class="mbtn sub" data-sl="back"><span>‹ Retour</span></button>`;box.innerHTML=h;}
function open(m){mode=m;ask=0;draw();box.classList.remove('hidden');nav.querySelectorAll(':scope>.mbtn,:scope>.mconfirm').forEach(e=>e.classList.add('mhide'));setTimeout(()=>{const f=box.querySelector('button:not([disabled])');f&&f.focus({preventScroll:true});},30);}
function campPick(i){ask=0;box.innerHTML=`<p class="mst">Emplacement ${i} · choisis ta campagne</p>`+Object.entries(CAMPS).map(([k,c])=>`<button class="mbtn mcamp" data-sl="camp" data-c="${k}" data-i="${i}"><span>${esc(c.name)}${k==='esp'?' <em class="mnew">Nouveau</em>':''}</span><small>${esc(c.desc)}</small></button>`).join('')+`<button class="mbtn sub" data-sl="back"><span>‹ Retour</span></button>`;
  const f=box.querySelector('[data-c=esp]');f&&f.focus({preventScroll:true});}
function dcPick(i){box.innerHTML=`<p class="mst">Hors des cartes · comment as-tu fini Le Dernier Colis ?</p>`+Object.entries(DC_END).map(([k,v])=>`<button class="mbtn mcamp" data-sl="dcend" data-e="${k}" data-i="${i}"><span>${esc(v[0])}</span><small>${esc(v[1].charAt(0).toUpperCase()+v[1].slice(1))}</small></button>`).join('')+`<button class="mbtn sub" data-sl="back"><span>‹ Retour</span></button>`;
  const f=box.querySelector('[data-e]');f&&f.focus({preventScroll:true});}
function close(){mode=null;box.classList.add('hidden');nav.querySelectorAll('.mhide').forEach(e=>e.classList.remove('mhide'));refresh();}
function go(i,m){try{localStorage.setItem('cq_slot',String(i));if(m==='new')localStorage.removeItem(slotKey(i));}catch(_){}
  if(played){try{sessionStorage.setItem('cq_boot',m);}catch(_){}location.reload();return;}close();MN.classList.add('hidden');startGame(m==='load');}
box.addEventListener('click',e=>{const b=e.target.closest('[data-sl]');if(!b)return;const a=b.dataset.sl,i=+b.dataset.i;
  if(a==='back')return close();if(a==='no'){ask=0;return draw();}
  if(a==='del'){ask=i;return draw();}
  if(a==='camp'){if(b.dataset.c==='esp')return dcPick(i);try{sessionStorage.setItem('cq_camp',b.dataset.c);}catch(_){}return go(i,'new');}
  if(a==='dcend'){try{sessionStorage.setItem('cq_camp','esp');sessionStorage.setItem('cq_dc',b.dataset.e);}catch(_){}return go(i,'new');}
  if(a==='yes'){if(mode==='new')return campPick(i);try{localStorage.removeItem(slotKey(i));}catch(_){}ask=0;return draw();}
  if(a==='pick'){const d=readSave(i);if(mode==='load'&&d)return go(i,'load');if(mode==='new'){if(d){ask=i;return draw();}return campPick(i);}}});
document.addEventListener('click',e=>{const b=e.target.closest('#mNew,#bNew,#mLoad');if(!b)return;e.stopImmediatePropagation();e.preventDefault();open(b.id==='mLoad'?'load':'new');},true);
$('#mContinue').addEventListener('click',e=>{if(played){e.stopImmediatePropagation();try{sessionStorage.setItem('cq_boot','load');}catch(_){}location.reload();}},true);
function refresh(){const d=readSave(),any=[1,2,3].some(i=>readSave(i));$('#mContinue').classList.toggle('hidden',!d);if(d)$('#mSave').textContent=`Emplacement ${slotCur()} · ${sum(d)}`;bL.classList.toggle('hidden',!any);}
const _ms=menuShow;menuShow=function(){_ms();if(mode)close();refresh();};
try{const m=sessionStorage.getItem('cq_boot');if(m){sessionStorage.removeItem('cq_boot');setTimeout(()=>{if(!started)startGame(m==='load');},400);}}catch(_){}
})();
