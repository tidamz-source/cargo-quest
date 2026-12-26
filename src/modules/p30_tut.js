/* ================= LOT 5 : le tutoriel raconté par les messages d'Ada ================= */
const TK=TOUCH?{thr:'le stick à gauche pour diriger et les boutons Gaz + / Gaz −',boost:'le bouton Boost',dock:'le gros bouton au centre « Entre dans la baie »',auto:'le bouton AUTO'}
  :{thr:'Z et S pour la poussée, la souris ou les flèches pour diriger',boost:'Maj',dock:'la touche E',auto:'la touche F'};
const TUT_ADA=[
  {dock:true,text:`Si tu m'écoutes, c'est que le vaisseau est à toi maintenant. Première règle d'une coursière : on ne vole jamais à vide. Ouvre l'onglet Missions, regarde la fiche « Tutoriel » et accepte-la.`},
  {dock:true,text:`Bien. Le colis est à bord. Le bouton « Décoller », en bas à droite : on y va.`},
  {text:`Prends les commandes : ${TK.thr}. Tu vois les anneaux lumineux ? Passe dedans, ils donnent un élan gratuit. ${TK.boost} pour le boost si tu es pressé.`},
  {text:`Suis le marqueur « Objectif » jusqu'au portail et fonce au centre : le saut se fait tout seul. Tu peux aussi laisser le vaisseau voler seul avec ${TK.auto}.`},
  {text:`De l'autre côté, cherche la station. Ralentis sous 30, aligne-toi sur la baie lumineuse et utilise ${TK.dock}.`},
  {dock:true,text:`Bien accosté. Dans l'écran d'escale, à droite, tu vois ta livraison : appuie sur « Livrer » et encaisse.`},
  {dock:true,text:`Dernier conseil : le Marché vient de s'ouvrir. Achète une marchandise ici, elle se revend plus cher là où elle manque. C'est comme ça que je payais mes réparations.`}];
const TUT_REM=['Missions, fiche « Tutoriel », Accepter.','Bouton « Décoller ».','Traverse un anneau lumineux.','Suis le marqueur « Objectif » jusqu\'au portail.',`Ralentis et ${TOUCH?'touche « Entre dans la baie »':'appuie sur E'} devant la station.`,'Bouton « Livrer » dans l\'écran d\'escale.','Achète une marchandise au Marché.'];
// plus de bulle « Guide » : Ada raconte à la place
const _toastTut=toast;toast=function(t,k){if(typeof t==='string'&&t.startsWith('Guide : '))return;return _toastTut(t,k);};
(()=>{const st=document.createElement('style');st.textContent='#tut{display:none!important}';document.head.appendChild(st);})();
let tutSaid=-1,tutWait=0;
function tutSay(t,short){const L=TUT_ADA[t];if(!L||window.__NOTUT)return;tutWait=0;
  if(L.dock&&state==='docked'&&!short){queueSheet(()=>dialogue([{who:'ada',text:L.text}],[{label:'Compris'}],'Message enregistré d\'Ada'));}
  else radio('ada',short?TUT_REM[t]:L.text,'Message enregistré d\'Ada');}
const _tcT=tutCheck;tutCheck=function(){_tcT();if(P.tut==null||P.tut>=TUT.length){tutSaid=-1;return;}if(P.tut!==tutSaid&&(state==='docked'||state==='fly')&&!window.SCN_ON){tutSaid=P.tut;setTimeout(()=>tutSay(P.tut),700);}};
setInterval(()=>{if(P.tut==null||P.tut>=TUT.length||state!=='fly'||window.SCN_ON)return;tutWait++;if(tutWait>=75){tutSay(P.tut,true);}},1000);
// l'écran d'escale affiche l'objectif comme un message d'Ada
const _htTut=hubTodo;hubTodo=function(){return _htTut().map(h=>h.includes('class="todo tut"')?h.replace('<b>Guide</b>','<b>Message d\'Ada</b>'):h);};
