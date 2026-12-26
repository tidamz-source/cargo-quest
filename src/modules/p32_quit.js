/* ================= SAUVEGARDER ET REVENIR AU MENU PRINCIPAL ================= */
(()=>{const st=document.createElement('style');st.textContent=`
#quitDlg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(3,4,7,.72)}
#quitDlg.hidden{display:none}
#quitDlg .qb{width:min(420px,calc(100% - 32px));background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--yel);clip-path:var(--cut);padding:18px 20px;display:grid;gap:12px}
#quitDlg h3{font:700 20px 'Chakra Petch',Barlow;margin:0}#quitDlg p{margin:0;color:#c9ced6;font-size:14.5px}
#quitDlg .qa{display:flex;gap:8px;flex-wrap:wrap}#quitDlg .qa .btn{min-height:46px}
#bQuit{display:inline-flex;align-items:center;gap:6px}.enav .equit{display:inline-flex;align-items:center;gap:7px;min-height:48px;font:600 16px 'Chakra Petch',Barlow}
@media (orientation:landscape) and (max-height:520px){.enav .equit span{display:none}.enav .equit{min-height:46px;padding:0 12px}}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='quitDlg';d.className='hidden';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML=`<div class="qb"><h3>Revenir au menu principal ?</h3><p id="qTxt"></p><div class="qa"><button class="btn big" id="qYes">Sauvegarder et quitter</button><button class="btn ghost" id="qNo">Continuer à jouer</button></div></div>`;document.body.appendChild(d);
  const b=document.createElement('button');b.className='btn sm ghost';b.id='bQuit';b.setAttribute('aria-label','Sauvegarder et revenir au menu');b.innerHTML='Menu';const help=$('#bHelp');help.parentNode.insertBefore(b,help);
  b.addEventListener('click',quitAsk);$('#qNo').addEventListener('click',quitClose);$('#qYes').addEventListener('click',quitToMenu);
  d.addEventListener('click',e=>{if(e.target===d)quitClose();});})();
let quitPrev=null;
function quitAsk(){if(!started)return;const fly=state!=='docked';$('#qTxt').textContent=fly?`Ta partie est sauvegardée. En vol, tu reprendras amarré à ${stName(P.lastStation||P.at)} avec tes missions en cours.`:'Ta partie est sauvegardée telle quelle : tu reprendras ici même, à quai.';
  $('#quitDlg').classList.remove('hidden');$('#qYes').focus({preventScroll:true});if(state==='fly'){quitPrev={th:P.throttle};P.throttle=0;}}
function quitClose(){$('#quitDlg').classList.add('hidden');if(quitPrev&&state==='fly')P.throttle=quitPrev.th;quitPrev=null;}
function quitToMenu(){if(!started)return;if(state!=='docked'){P.at=P.lastStation||P.at;P.sys=stSys(P.at);}save();$('#quitDlg').classList.add('hidden');quitPrev=null;
  try{if(typeof AUTO!=='undefined'&&AUTO)toggleAuto(false);}catch(_){}
  try{closeSheet();closeSheet();}catch(_){}try{if(mapOpen)closeMap();}catch(_){}try{if(typeof hideComms==='function')hideComms();}catch(_){}
  for(const e of enemies.slice())try{removeEnemy(e);}catch(_){}try{clearBullets();}catch(_){}
  $('#dock').classList.add('hidden');$('#dock').classList.remove('esc','hub');document.body.classList.remove('hcalm');const fl=$('#flee');if(fl)fl.style.display='none';
  started=false;state='start';P.speed=0;P.throttle=0;vel.set(0,0,0);
  try{const sys=stSys(P.at);if(sys!==P.sys){P.sys=sys;loadSystem(sys);}}catch(_){}
  toast('Partie sauvegardée','good');menuShow();}
// bouton aussi dans la barre du bas de l'écran d'escale
const _rdQ=renderDock;renderDock=function(r){_rdQ(r);const nav=document.querySelector('.enav');if(nav&&!nav.querySelector('.equit')){const b=document.createElement('button');b.className='btn ghost equit';b.innerHTML=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>Menu</span>`;b.setAttribute('aria-label','Sauvegarder et revenir au menu');b.addEventListener('click',quitAsk);const map=nav.querySelector('.emap');nav.insertBefore(b,map);}};
addEventListener('keydown',e=>{if(e.code==='Escape'&&started&&!$('#quitDlg').classList.contains('hidden')){quitClose();e.stopPropagation();}},true);
