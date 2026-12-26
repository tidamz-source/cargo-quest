/* ---------- écran d'accueil + menu principal ---------- */
const TI=$('#title'),MN=$('#menu'),SB=$('#start');
{const bb=document.createElement('div');bb.className='bb mback';bb.innerHTML='<button class="btn" id="bBack">Retour</button>';SB.querySelector('.startbox').appendChild(bb);
 const h=document.createElement('h2');h.className='mtitle';SB.querySelector('.startbox').prepend(h);}
function menuShow(){TI.classList.add('hidden');SB.classList.add('hidden');SB.classList.remove('m-ctrl','m-set');MN.classList.remove('hidden');$('#mConfirm').classList.add('hidden');
  const d=readSave();$('#mContinue').classList.toggle('hidden',!d);if(d)$('#mSave').textContent=`${fmt(d.P.credits)} cr · ${SC[d.P.shipId]?SC[d.P.shipId].name:''} · ${stName(d.P.lastStation)}`;
  setTimeout(()=>{const f=MN.querySelector('.mbtn:not(.hidden)');f&&f.focus({preventScroll:true});},30);}
function titleShow(){MN.classList.add('hidden');TI.classList.remove('hidden');}
function subShow(mode){SB.classList.remove('m-ctrl','m-set');SB.classList.add(mode);SB.querySelector('.mtitle').textContent=mode==='m-ctrl'?'Commandes':'Réglages';SB.classList.remove('hidden');MN.classList.add('hidden');}
function play(){ac();menuShow();}
$('#bPlay').addEventListener('click',e=>{e.stopPropagation();play();});
TI.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;play();});
$('#mContinue').addEventListener('click',()=>{MN.classList.add('hidden');startGame(true);});
$('#mNew').addEventListener('click',()=>{if(readSave()){$('#mConfirm').classList.remove('hidden');$('#mYes').focus({preventScroll:true});return;}MN.classList.add('hidden');startGame(false);});
$('#mYes').addEventListener('click',()=>{try{localStorage.removeItem(SAVE_KEY);}catch(_){}MN.classList.add('hidden');startGame(false);});
$('#mNo').addEventListener('click',()=>$('#mConfirm').classList.add('hidden'));
$('#mSettings').addEventListener('click',()=>subShow('m-set'));
$('#mControls').addEventListener('click',()=>subShow('m-ctrl'));
$('#mBack').addEventListener('click',titleShow);
$('#bBack').addEventListener('click',()=>{if(started&&helpOpen){closeHelp();return;}menuShow();});
addEventListener('keydown',e=>{if(started)return;
  if(!TI.classList.contains('hidden')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();play();return;}
  if(e.key==='Escape'){if(!SB.classList.contains('hidden'))menuShow();else if(!MN.classList.contains('hidden'))titleShow();}},true);
// manette : A ou Start sur l'écran titre
setInterval(()=>{if(started||TI.classList.contains('hidden'))return;const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;if(gp&&(gp.buttons[0]&&gp.buttons[0].pressed||gp.buttons[9]&&gp.buttons[9].pressed))play();},120);
// en vol, l'aide garde son mode complet
const _oh=openHelp;openHelp=function(){SB.classList.remove('m-ctrl','m-set');SB.querySelector('.mtitle').textContent='Pause';_oh();};
const _sgM=startGame;startGame=function(c){TI.classList.add('hidden');MN.classList.add('hidden');SB.classList.remove('m-ctrl','m-set');_sgM(c);};
