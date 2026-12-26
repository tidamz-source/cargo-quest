/* ===== p45 · chaque campagne garde son histoire : tutoriel raconté par Mado dans « Hors des cartes » ===== */
(function(){
const TUT_MADO=[
  {dock:true,text:`Le Cadastre aime voir comment un pilote travaille. Onglet Missions, fiche « Tutoriel » : accepte-la, ça paiera ton carburant.`},
  {dock:true,text:`C'est chargé. Le bouton « Décoller », en bas à droite. On t'observe, ne le prends pas mal.`},
  {text:`Les commandes : ${TK.thr}. Passe dans les anneaux lumineux, ils donnent un élan gratuit. ${TK.boost} pour le boost.`},
  {text:`Le marqueur « Objectif » te mène au portail : fonce au centre, le saut se fait tout seul. ${TK.auto} pour laisser le vaisseau voler seul.`},
  {text:`De l'autre côté, cherche la station. Ralentis sous 30, aligne-toi sur la baie lumineuse et utilise ${TK.dock}.`},
  {dock:true,text:`Accosté. À droite de l'écran d'escale, il y a ta livraison : « Livrer », et on encaisse.`},
  {dock:true,text:`Le Marché est ouvert : achète là où une marchandise abonde, revends là où elle manque. Chaque niveau de pilote t'ouvre de nouveaux vaisseaux, de nouvelles zones et de meilleurs contrats.`}];
const _ts=tutSay;tutSay=function(t,short){if(P.camp!=='esp')return _ts(t,short);const L=TUT_MADO[t];if(!L||window.__NOTUT)return;tutWait=0;
  if(L.dock&&state==='docked'&&!short){queueSheet(()=>dialogue([{who:'mado',text:L.text}],[{label:'Compris'}],'Mado Ferrière · Cadastre'));}
  else radio('mado',short?TUT_REM[t]:L.text,'Mado Ferrière · Cadastre');};
const _ht=hubTodo;hubTodo=function(){const r=_ht();return P.camp==='esp'?r.map(h=>h.replace('<b>Message d\'Ada</b>',(P.q&&(P.q.done||/^FB/.test(String(P.q.s))))?'<b>Conseil de pilote</b>':'<b>Conseil de Mado</b>')):r;};
})();
