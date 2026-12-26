
/* ---------- démarrage ---------- */
(function initRPG(){
  $('#hud').insertAdjacentHTML('beforeend','<div id="radio" class="panel hidden" aria-live="polite"></div>');
  setupMap();
  $('#dock').addEventListener('click',act2);$('#sheet').addEventListener('click',act2);
  const _apply=applySave;
  applySave=function(d){Object.assign(P,d.P);ensureP();_apply(d);};
  const _start=startGame;
  startGame=function(cont){ensureP();_start(cont);if(!cont||!P.q){if(!P.q)setTimeout(newGameIntro,250);}};
})();
