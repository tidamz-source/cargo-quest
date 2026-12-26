/* ===== p45 · chaque campagne garde son histoire : tutoriel, quêtes secondaires, personnages ===== */
(function(){
// ---- tutoriel : Salomé remplace Ada dans Le Décalage
const TUT_SAL=[
  {dock:true,text:`Avant les cristaux, fais-toi la main sur une course facile. Onglet Missions, fiche « Tutoriel » : accepte-la, ça paiera le carburant.`},
  {dock:true,text:`C'est chargé. Le bouton « Décoller », en bas à droite. Et reviens vite, d'accord ?`},
  {text:`Les commandes : ${TK.thr}. Passe dans les anneaux lumineux, ils donnent un élan gratuit. ${TK.boost} pour le boost.`},
  {text:`Le marqueur « Objectif » te mène au portail : fonce au centre, le saut se fait tout seul. ${TK.auto} pour laisser le vaisseau voler seul.`},
  {text:`De l'autre côté, cherche la station. Ralentis sous 30, aligne-toi sur la baie lumineuse et utilise ${TK.dock}.`},
  {dock:true,text:`Accosté. À droite de l'écran d'escale, il y a ta livraison : « Livrer », et on encaisse.`},
  {dock:true,text:`Le Marché est ouvert : achète là où une marchandise abonde, revends là où elle manque. Et garde un œil sur l'horloge du réseau, en haut de l'écran.`}];
const _ts=tutSay;tutSay=function(t,short){if(P.camp!=='dec')return _ts(t,short);const L=TUT_SAL[t];if(!L||window.__NOTUT)return;tutWait=0;
  if(L.dock&&state==='docked'&&!short){queueSheet(()=>dialogue([{who:'salome',text:L.text}],[{label:'Compris'}],'Salomé · Station Halo'));}
  else radio('salome',short?TUT_REM[t]:L.text,'Salomé · Station Halo');};
const _ht=hubTodo;hubTodo=function(){const r=_ht();return P.camp==='dec'?r.map(h=>h.replace('<b>Message d\'Ada</b>','<b>Conseil de Salomé</b>')):r;};
// ---- quêtes secondaires : retirer Ada du Décalage
const SW=[["Ada Solenn m'avait commandé le premier, il y a dix ans.","Une coursière m'avait commandé le premier, il y a dix ans."],
  ["une vieille balise d'Ada","une vieille balise de navigation"],["la balise morte d'Ada","la vieille balise morte"],
  ["Ada Solenn, la coursière légendaire","une coursière oubliée"]];
function walk(o,fn,seen){if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);for(const k of Object.keys(o)){const v=o[k];if(typeof v==='string')o[k]=fn(v);else if(v&&typeof v==='object')walk(v,fn,seen);}}
let sqCamp='dlc';function sqSync(){const c=(P&&P.camp)||'dlc';if(c===sqCamp||typeof SQ==='undefined')return;
  walk(SQ,s=>{for(const [a,b] of SW)s=c==='dec'?s.split(a).join(b):s.split(b).join(a);return s;},new WeakSet());sqCamp=c;}
const _ft=fxTick;window.fxTick=fxTick=function(dt,run){sqSync();_ft(dt,run);};
const _rd=renderDock;renderDock=function(...a){sqSync();return _rd.apply(this,a);};
})();
