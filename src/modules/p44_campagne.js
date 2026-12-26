/* ===== p44 · CAMPAGNE « LE DÉCALAGE » (au choix à la nouvelle partie) =====
   Une course de vingt minutes. Neuf ans à Néon Prime. Une sœur qui vieillit pendant que tu livres,
   une colonie où chaque visite saute une génération, et un Comptoir qui vend le temps des autres. */
const CAMPS={dlc:{name:'Le Dernier Colis',desc:'Le colis d\'Ada, la dette de Marrow, le système scellé de Lumen.'},
  dec:{name:'Le Décalage',desc:'Chaque portail décale le temps. Une course de vingt minutes, neuf ans à Néon Prime. Une sœur vieillit pendant que tu livres.'}};
function CAMPN(){return (CAMPS[(P&&P.camp)||'dlc']||CAMPS.dlc).name;}
function campIntroTxt(){return P&&P.camp==='dec'?['Salomé t\'attend à Station Halo.','Écouter Salomé']:['Ada t\'a laissé un message… et un colis.','Lire le message d\'Ada'];}
const CAMP_END={livrer:'Colis livré',garder:'Colis gardé',vendre:'Colis vendu',frat:'Colis confié à la Fraternité',
  briser:'Horloge Mère brisée',tenir:'Horloge Mère gardée',rendre:'Horloge Mère confiée à Aval',salome:'Néon Prime ralentie pour Salomé'};
(function(){
// ---- personnages de la campagne
Object.assign(CHARS,{
  salome:{name:'Salomé',role:'Ta sœur · 32 ans · Station Halo',st:null,pal:{bg:'#2a0b2e',skin:'#e2b595',hair:'#3a1d14',acc:'#ff9b3d',style:1,extra:'ear'}},
  varenne:{name:'Auguste Varenne',role:'Courtier du Comptoir des Heures',st:null,pal:{bg:'#0b1c2e',skin:'#e9c8a8',hair:'#c9c6c0',acc:'#e9c38a',style:3,extra:'visor'}},
  iko:{name:'Iko',role:'Magasinier de Port Givre',st:null,pal:{bg:'#07264a',skin:'#b07a56',hair:'#101418',acc:'#7dffb0',style:0,extra:'goggles'}},
  vantal:{name:'Iris Vantal',role:'Horlogère · Halte du Sablier',st:null,pal:{bg:'#171108',skin:'#d9b08c',hair:'#e8e2d8',acc:'#86c8ff',style:2,extra:'goggles'}},
  yse:{name:'Ysé',role:'Enfant d\'Aval',st:null,pal:{bg:'#2a0a06',skin:'#9a6243',hair:'#1a0f0a',acc:'#ffd36b',style:1,extra:'mark'}}});
const DEC_ST={salome:'prime',varenne:'prime',iko:'kest',vantal:'sablier',yse:'aval'};
const QF2=()=>P.q?(P.q.flags||(P.q.flags={})):{};
const dd=()=>decS(),yA=()=>dd().clk.aval-(QF2().avalT0||0);
// la lignée d'Aval : une génération passe entre deux visites
window.decAval=function(){const y=yA();
  if(y<72)return {name:'Ysé',role:`${y<9?'Enfant':'Gardienne'} d'Aval · ${Math.floor(9+y)} ans`,pal:{bg:'#2a0a06',skin:'#9a6243',hair:y>45?'#d8d2ca':y>30?'#6a5a52':'#1a0f0a',acc:'#ffd36b',style:y<9?1:2,extra:'mark'},g:0,y};
  if(y<150)return {name:'Nour',role:`Petite-fille d'Ysé · ${Math.floor(y-58)} ans`,pal:{bg:'#2a0a06',skin:'#8a5236',hair:y>120?'#cfc8c0':'#2b1a12',acc:'#ff6a3d',style:y>120?3:1,extra:'ear'},g:1,y};
  return {name:'Ysé la Jeune',role:`Arrière-petite-fille de Nour · ${Math.floor(y-140)} ans`,pal:{bg:'#2a0a06',skin:'#a06a48',hair:'#1a0f0a',acc:'#ffd36b',style:1,extra:'mark'},g:2,y};};
const age=()=>Math.floor(32+dd().clk.prime);
const yrs=n=>`${Math.round(n)} an${Math.round(n)>1?'s':''}`;
const A1='Acte I · Vingt minutes',A2='Acte II · Le cours de l\'heure',A3='Acte III · L\'Heure Mère';
const actOf2=s=>s<=6?A1:s<=13?A2:A3;
// vin millésimé en soute
const aged=(g,n,a)=>(P.cargo[g]||0)>=n&&(dd().age[g]||0)>=a;
const agedTxt=(g,n,a)=>`Il me faut ${n} ${G[g].name} d'au moins ${yrs(a)}. En soute : ${P.cargo[g]||0}, âge ${decAgeTxt(g,dd().age[g]||0)}. Achète-les, dépose-les dans un entrepôt d'un système qui file, et reviens les prendre plus tard.`;
const QS2={
 1:{who:'iko',at:'kest',label:'Livrer 3 Cristaux de données à Iko (Port Givre, Kestrel)',short:'3 Cristaux pour Iko',need:{data:3},
   run:()=>dialogue([{who:'iko',text:`Des cristaux de Halo ? Tu as fait vite… Attends. Ton transpondeur affiche l'${decYearTxt('prime')} pour Néon Prime.`},
     {who:'iko',text:`Ici, à Kestrel, il s'est passé une heure depuis ton départ. Mais le portail a toussé quand tu es passé, on l'a tous entendu sur le quai. Rentre chez toi. Vite.`}],
     [{label:'Rentrer à Néon Prime',fn:()=>{P.credits+=900;qGo(2);}}],A1)},
 2:{who:'salome',at:'prime',label:'Rentrer à Station Halo et retrouver Salomé',short:'Retrouver Salomé',
   run:()=>dialogue([{who:'salome',text:`(Elle te regarde longtemps.) Tu n'as pas changé. Pas une ride. Ça fait ${yrs(dd().clk.prime)}, tu sais. Pour toi, vingt minutes.`},
     {who:'salome',text:`J'ai tenu le comptoir comme j'ai pu. Puis le Comptoir des Heures s'est installé sur le quai d'en face. Ils achètent à Kestrel, où rien ne bouge, et revendent ici, où tout a pris ${Math.round((decInfl('prime')-1)*100)} % en ${yrs(dd().clk.prime)}. Moi, j'ai coulé.`},
     {who:'salome',text:`Les portails ont toujours un peu décalé le temps. Depuis neuf ans, ils le décalent beaucoup. Quelqu'un les force. Ouvre l'horloge du réseau, en haut de l'écran : tu verras à quelle vitesse vit chaque système.`}],
     [{label:'On remonte le comptoir',sub:'Ensemble, cette fois',fn:()=>{QF2().promise=1;qGo(3);}},{label:'Qui force les portails ?',ghost:true,fn:()=>{talk('salome','Je ne sais pas. Mais le Comptoir des Heures gagne de l\'or à chaque année qui passe ici. Commence par m\'aider.',[{label:'D\'accord',fn:()=>qGo(3)}],A1);}}],A1)},
 3:{who:'salome',at:'prime',label:'Rapporter 6 Glaces de Kestrel à Salomé : là-bas le temps dort, les prix aussi',short:'6 Glaces pour Salomé',need:{ice:6},
   run:()=>{dd().wh=true;dialogue([{who:'salome',text:`Achetées au prix d'il y a neuf ans, revendues au prix d'aujourd'hui. C'est tout le secret du Comptoir. Et maintenant, c'est aussi le nôtre.`},
     {who:'salome',text:`Autre chose : j'ai gardé l'entrepôt du comptoir. Ce que tu y laisses vieillit au rythme du système. Ici, à Néon Prime, une journée à toi, c'est des mois pour la marchandise.`},
     {who:'salome',text:`Le vin de Vesper se bonifie avec les années. Les vivres, eux, pourrissent. Chaque station a un entrepôt : regarde l'encadré à l'escale.`}],[{label:'Faire vieillir du vin',fn:()=>{P.credits+=600;qGo(4);}}],A1);}},
 4:{who:'salome',at:'prime',label:'Rapporter à Salomé 4 Vins de Vesper d\'au moins 4 ans d\'âge',short:'4 Vins millésimés',
   cond:()=>aged('wine',4,4),condTxt:()=>agedTxt('wine',4,4),
   run:()=>{take('wine',4);P.credits+=5200;sfx.cash();dialogue([{who:'salome',text:`Un millésime de ${decAgeTxt('wine',dd().age.wine||4)}. Le collectionneur de Dock Vega en a pleuré. 5 200 cr pour toi, et le comptoir rouvre demain.`},
     {who:'salome',text:`(Elle a ${age()} ans maintenant.) Ne pars pas trop longtemps, d'accord ? Chaque fois que tu passes ce portail, je vieillis pendant que tu fais demi-tour.`}],[{label:'Promis',fn:()=>qGo(5)}],A1);}},
 5:{who:'varenne',at:'prime',label:'Répondre à la convocation d\'Auguste Varenne, du Comptoir des Heures (Station Halo)',short:'Voir Varenne',
   run:()=>dialogue([{who:'varenne',text:`Vous faites commerce du temps sans licence. C'est charmant, et c'est fini. Le Comptoir détient la concession du décalage sur tout le réseau.`},
     {who:'varenne',text:`Je vous propose mieux : travaillez pour nous. Nos convoyeurs ne vieillissent pas, et ils sont riches. Votre sœur, elle, n'a plus beaucoup d'années à perdre.`}],
     [{label:'Refuser',sub:'Salomé apprécie',fn:()=>{QF2().refus=1;logE('Tu as refusé l\'offre de Varenne');talk('varenne','Comme vous voudrez. Le temps travaille pour moi, pas pour vous.',[{label:'Partir',fn:()=>qGo(6)}],A1);}},
      {label:'Accepter, pour voir',sub:'Tu pourras lire ses ordres de route',ghost:true,fn:()=>{QF2().taupe=1;P.credits+=2500;logE('Tu as pris l\'argent de Varenne');talk('varenne','Excellent. Voici une avance. Nos forceuses tiennent le réseau ; ne posez pas de questions sur leur origine.',[{label:'Partir',fn:()=>qGo(6)}],A1);}}],A1)},
 6:{who:'brann',at:'ombra',label:'Montrer une pièce de forceuse à Brann et lui fournir 3 Pièces détachées (Forge Rouille, Ombra)',short:'Brann et la forceuse',need:{parts:3},
   run:()=>dialogue([{who:'brann',text:`Une forceuse. Ça s'accroche à l'anneau d'un portail et ça étire le temps d'un côté. (Il retourne la pièce.) Regarde ce poinçon : Atelier Vantal.`},
     {who:'brann',text:`L'Atelier Vantal a disparu il y a trois cents ans, pour nous. Si quelqu'un sait où est passée l'horlogère, c'est Nima, au Sanctuaire Corvus. Là-bas, le temps traîne : elle se souviendra comme si c'était hier.`}],[{label:'En route pour Corvus',fn:()=>qGo(7)}],A1)},
 7:{who:'nima',at:'corvus',lvl:3,label:'Interroger Nima sur l\'Atelier Vantal (Sanctuaire Corvus)',short:'Nima et l\'Atelier Vantal',need:{relic:1},
   run:()=>dialogue([{who:'nima',text:`Tu m'apportes une relique… comme la dernière fois. Pour moi, c'était il y a quelques semaines. Pour la galaxie, des années.`},
     {who:'nima',text:`Iris Vantal a fui là où le temps ne bouge presque plus. Un système derrière Vesper : le Sablier. Une semaine là-bas, un an ailleurs. Voici les coordonnées du portail.`}],
     [{label:'Rejoindre le Sablier',fn:()=>{discover('sablier','coordonnées de Nima');qGo(8);}}],A2)},
 8:{who:'vantal',at:'sablier',label:'Trouver Iris Vantal à la Halte du Sablier',short:'Iris Vantal',
   run:()=>dialogue([{who:'vantal',text:`Un visiteur. Pour moi, la dernière fois, c'était le mois dernier. Pour vous, trois siècles. (Elle range ses loupes.) Oui, j'ai construit les forceuses.`},
     {who:'vantal',text:`Je les ai construites pour Aval. Une colonie mourante, de l'autre côté du réseau. Je voulais leur donner du temps pour guérir, un siècle en quelques mois. Le Comptoir les a volées.`},
     {who:'vantal',text:`Maintenant Aval travaille pour eux. Une génération d'ouvriers entre deux cargos, des outils et des tissus pour presque rien. Allez-y. Apportez des médicaments : ils en manquent toujours.`}],
     [{label:'Partir pour Aval',sub:'6 Médicaments à prévoir',fn:()=>{discover('aval','carte d\'Iris Vantal');qGo(9);}}],A2)},
 9:{who:'yse',at:'aval',label:'Apporter 6 Médicaments à Aval',short:'6 Médicaments pour Aval',need:{med:6},
   run:()=>{QF2().avalT0=dd().clk.aval-0.01;decNpc();dialogue([{who:'yse',text:`Un vaisseau des Anciens ! Grand-mère disait qu'ils viennent du temps lent. (Elle serre la caisse.) Merci. Mon frère tousse depuis l'hiver.`},
     {who:'yse',text:`Tu reviendras ? Grand-mère dit que les visiteurs reviennent toujours trop tard. Moi, je t'attendrai.`}],[{label:'Je reviendrai vite',fn:()=>{P.cargo.tools=(P.cargo.tools||0)+Math.min(4,Math.max(0,freeCargo()));qGo(10);}}],A2);}},
 10:{who:'yse',at:'aval',label:'Revenir à Aval avec 8 Médicaments et 6 Pièces détachées',short:'Revenir à Aval',need:{med:8,parts:6},
   run:()=>{const a=decAval(),y=Math.round(yA());dialogue(a.g===0?[{who:'yse',text:`Tu n'as pas changé du tout. Moi, j'ai ${Math.floor(9+yA())} ans. Ça fait ${yrs(y)} que tu es parti. J'ai gardé ta caisse vide, elle est au musée.`},
       {who:'yse',text:`Le Comptoir envoie une barge tous les cinq ans. Elle prend tout et paie en promesses. La prochaine est là, au-dessus de nos têtes : l'Échéance. Si tu la chasses, Aval respirera.`}]
     :[{who:'yse',text:`Je suis ${a.name}. Grand-mère Ysé t'a attendu toute sa vie. Elle est morte il y a ${yrs(y-72)}, en regardant le portail. Elle m'a laissé ton nom.`},
       {who:'yse',text:`Le Comptoir envoie une barge tous les cinq ans. Elle prend tout. La prochaine, l'Échéance, est en orbite. Si tu la chasses, Aval respirera.`}],
     [{label:'Chasser l\'Échéance',fn:()=>qGo(11)}],A2);}},
 11:{label:'Abattre la barge du Comptoir, l\'Échéance (Aval)',mission:()=>({type:'bounty',zsys:'aval',diff:2,esc:1,target:'la barge Échéance',to:'aval',reward:3500,killed:false,units:0}),
   done:()=>{radio('yse','La barge est tombée ! Toute la cité est sur les toits. Tu es une légende, maintenant.','Cité d\'Aval');
     decSend('prime','salome',`Varenne est furieux. Il a fait saisir le comptoir pour « dette de temps ». Reviens vite. Je t'en prie.`,'prime');qGo(12);}},
 12:{who:'salome',at:'prime',label:'Racheter le comptoir de Salomé à Varenne (Station Halo)',short:'Sauver le comptoir',
   run:()=>{const ch=[{label:'Payer 12 000 cr',dis:P.credits<12000,sub:P.credits<12000?`Tu as ${fmt(P.credits)} cr`:'Varenne encaisse, et sourit',fn:()=>{P.credits-=12000;sfx.cash();logE('Comptoir de Salomé racheté');qGo(13);}},
       {label:'Payer en 6 Vins de 10 ans',dis:!aged('wine',6,10),sub:aged('wine',6,10)?'Il ne peut pas refuser un tel millésime':`Il faut 6 Vins d'au moins 10 ans (en soute : ${P.cargo.wine||0}, ${decAgeTxt('wine',dd().age.wine||0)})`,fn:()=>{take('wine',6);logE('Comptoir racheté avec des millésimes');qGo(13);}}];
     if(QF2().taupe)ch.push({label:'Montrer ses ordres de route',sub:'Tu as lu ses papiers en travaillant pour lui',ghost:true,fn:()=>{logE('Varenne recule devant ses propres ordres');talk('varenne','… Gardez votre comptoir. Et gardez le silence.',[{label:'Pour l\'instant',fn:()=>qGo(13)}],A2);}});
     dialogue([{who:'salome',text:`(Elle a ${age()} ans. Ses mains tremblent un peu.) Tu as chassé leur barge. Toute la station en parle. Et Varenne me fait payer.`},
       {who:'varenne',text:`Dette de temps : l'entrepôt a vieilli sur notre concession. 12 000 cr, ou le comptoir est à nous. Les règles du réseau.`}],ch,A2);}},
 13:{who:'vantal',at:'sablier',label:'Demander à Iris Vantal comment arrêter les forceuses (Halte du Sablier)',short:'Le plan d\'Iris',
   run:()=>dialogue([{who:'vantal',text:`Toutes les forceuses obéissent à l'Horloge Mère, accrochée au portail de Néon Prime. Pour l'ouvrir, il faut une contre-clé.`},
     {who:'vantal',text:`La fabriquer demande quarante ans de calculs et d'usinage. Personne n'a quarante ans. Sauf Aval. (Elle sourit.) Apportez-leur mes plans et ces matériaux, puis partez. Revenez quand ils auront fini.`}],
     [{label:'Porter les plans à Aval',sub:'Prévoir 4 Alliages et 4 Puces',fn:()=>qGo(14)}],A2)},
 14:{who:'yse',at:'aval',label:'Confier les plans de la contre-clé à Aval, avec 4 Alliages et 4 Puces',short:'Les plans pour Aval',need:{alloy:4,chip:4},
   run:()=>{QF2().plansT=dd().clk.aval;const a=decAval();dialogue([{who:'yse',text:`Quarante ans de travail ? Nous avons l'habitude. Pars. Va vivre ta journée. Nous, nous vivrons nos vies.`}],
     [{label:'Partir et laisser le temps faire',fn:()=>qGo(15)}],A3);}},
 15:{who:'yse',at:'aval',label:'Laisser passer 40 ans à Aval, puis revenir chercher la contre-clé',short:'Attendre la contre-clé',
   cond:()=>dd().clk.aval-(QF2().plansT||0)>=40,condTxt:()=>`La contre-clé n'est pas finie. Il s'est passé ${yrs(dd().clk.aval-(QF2().plansT||0))} ici depuis les plans, il en faut 40. Va voler ailleurs : ici, chaque jour de bord vaut plus de trois ans.`,
   run:()=>{const a=decAval();dialogue([{who:'yse',text:`Elle est prête. Des générations d'ouvriers l'ont limée. On a gravé leurs noms sur la tranche, il y en a quatre cent douze.`},
     a.g===0?{who:'yse',text:`(Ses mains sont devenues celles d'une vieille femme.) Je t'ai attendu deux fois, maintenant. Ne reviens pas trop tard pour ceux qui t'attendent dans le temps rapide. Ta sœur, par exemple.`}
     :{who:'yse',text:`Une dernière chose. Grand-mère Ysé a laissé une lettre pour toi : « Ne reviens pas trop tard pour ceux qui t'attendent dans le temps rapide. » Je crois qu'elle parlait de ta sœur.`}],
     [{label:'Prendre la contre-clé',fn:()=>{QF2().key=1;logE('Contre-clé reçue des mains d\'Aval');decSend('prime','salome',`Je t'ai vue passer au radar. J'ai ${age()} ans. Le Comptoir a posé son grand vaisseau devant l'Horloge Mère. Fais attention à toi.`,'prime');qGo(16);}}],A3);}},
 16:{label:'Abattre l\'Échéancier, le vaisseau amiral de Varenne (Néon Prime)',mission:()=>({type:'bounty',zsys:'prime',diff:4,esc:2,target:'Auguste Varenne · l\'Échéancier',to:'prime',reward:15000,killed:false,units:0}),
   done:()=>{radio('varenne','Vous ne comprenez pas… Sans l\'Horloge, le réseau perd son avance. Vous allez ruiner tout le monde, et d\'abord vous.','Capsule de l\'Échéancier');qGo(17);}},
 17:{who:'salome',at:'prime',label:'Décider du sort de l\'Horloge Mère avec Salomé (Station Halo)',short:'L\'Heure Mère',
   run:()=>{const ch=[{label:'Briser l\'Horloge Mère',sub:'Tous les systèmes retrouvent presque le même rythme',fn:()=>questEnd('briser')},
       {label:'Ralentir Néon Prime',sub:'Salomé vivra à ton rythme, le reste du réseau garde ses vitesses',fn:()=>questEnd('salome')},
       {label:'Confier l\'Horloge à Aval',sub:'Ceux qui ont payé le décalage décident de son sort',fn:()=>questEnd('rendre')},
       {label:'Garder l\'Horloge pour toi',sub:'Tu deviens le nouveau Comptoir des Heures',ghost:true,fn:()=>questEnd('tenir')}];
     dialogue([{who:'salome',text:`(Elle a ${age()} ans. Elle s'assoit avec précaution.) Tu as pris une journée, je crois. Pour moi, c'était une vie entière. Une belle, tu sais. Je ne t'en veux pas.`},
       {who:'salome',text:`La contre-clé ouvre l'Horloge. Avec elle, tu peux tout arrêter, ou garder la main. Le Comptoir faisait fortune avec. Toi, qu'est-ce que tu en fais ?`}],ch,A3);}},
};
// ---- fins
function endDec(end){decNpc();P.q.done=true;P.q.ending=end;P.missions=P.missions.filter(m=>m.type!=='quest'&&!m.qs);bump('quest');gainXp(240);const d=dd();let ep;
  if(end==='briser'){for(const s of SYS)d.k[s.id]=0.08;P.credits+=6000;
    ep=[{who:'salome',text:`Le portail s'est tu. Plus de toux, plus de saut d'années. Demain, quand tu partiras livrer, je serai là au retour. À peine plus vieille.`},
      {who:'vantal',text:`(Courrier du Sablier.) Les forceuses dorment. Aval vivra désormais à la même vitesse que tout le monde. Ses enfants auront le temps de vous connaître.`}];}
  else if(end==='salome'){d.k.prime=0.01;
    ep=[{who:'salome',text:`Néon Prime a ralenti. Les horloges du quai avancent à ton pas. On dirait que la station retient son souffle quand tu pars.`},
      {who:'salome',text:`Le reste du réseau file toujours. Aval vieillira encore entre deux visites. C'est égoïste, peut-être. Mais j'avais envie de te voir encore un peu.`}];}
  else if(end==='rendre'){d.k.aval=0.02;P.credits+=4000;const a=decAval();
    ep=[{who:'yse',text:`Nous avons voté. Aval ralentit. Pour la première fois, mes enfants grandiront assez lentement pour te connaître.`},
      {who:'salome',text:`Tu as donné la clé à ceux qui avaient payé le prix. Ada aurait fait pareil, je crois. Moi aussi.`}];}
  else{P.credits+=50000;addFrep('guild',8);
    ep=[{who:'varenne',text:`(Depuis sa cellule.) Félicitations. Vous voilà Comptoir des Heures. Vous verrez : on s'habitue vite à vendre la vie des autres.`},
      {who:'salome',text:`50 000 cr. Et le droit de régler les horloges du réseau. Je te connais mal, finalement. (Elle détourne les yeux.)`}];}
  sfx.cash();logE(`Le Décalage : fin « ${CAMP_END[end]} »`);checkAch();
  dialogue(ep,[{label:'Fin de la campagne · la partie continue',fn:()=>{if(state==='docked')renderDock();}}],'Épilogue');}
// ---- bascule d'une campagne à l'autre
const QS1=Object.assign({},QS),_act1=actOf;let cur='dlc';
function sync(){const c=(P&&P.camp)||'dlc';if(c===cur)return;cur=c;for(const k of Object.keys(QS))delete QS[k];Object.assign(QS,c==='dec'?QS2:QS1);actOf=c==='dec'?actOf2:_act1;
  for(const k in DEC_ST)CHARS[k].st=c==='dec'?DEC_ST[k]:null;if(c==='dec')decNpc();}
window.campSync=sync;
const _ft=fxTick;window.fxTick=fxTick=function(dt,run){sync();_ft(dt,run);};
const _rd=renderDock;renderDock=function(...a){sync();if(P&&P.camp==='dec')decNpc();return _rd.apply(this,a);};
// ---- conditions de quête (millésimes, années écoulées)
const _qa=questArrive;questArrive=function(m){sync();if(P.camp==='dec')decNpc();const q=qStep();if(q&&q.cond&&!q.cond()){talk(q.who,q.condTxt(),[{label:'Compris'}],actOf(P.q.s));return;}return _qa(m);};
const _qe=questEnd;questEnd=function(end,b){if(P.camp==='dec')return endDec(end);return _qe(end,b);};
// ---- grand décalage : le premier saut depuis Néon Prime fait tousser le portail
const _oj=onJump;onJump=window.onJump=function(a,b){if(_oj)_oj(a,b);if(P.camp!=='dec')return;const f=QF2();
  if(!f.shift&&a==='prime'){f.shift=1;dd().clk.prime+=9;setTimeout(()=>{radio('salome','… le portail… quelque chose ne va pas… (la voix de ta sœur se déforme, comme étirée)','Station Halo');},900);}};
// ---- nouvelle partie
const _ng=newGameIntro;newGameIntro=function(){let c='dlc';try{c=sessionStorage.getItem('cq_camp')||'dlc';sessionStorage.removeItem('cq_camp');}catch(_){}
  P.camp=c;sync();if(c!=='dec')return _ng();
  P.q={s:0,done:false,flags:{}};P.credits=5000;P.debt={amt:0,inst:0,next:1e12,missed:0};P.dec=null;decS();logE('Le Décalage : début à Station Halo');
  dialogue([{who:'salome',text:`Une course de vingt minutes, promis. Trois Cristaux de données pour Port Givre, à Kestrel : un saut, une livraison, un saut. On se partage l'avance.`},
    {who:'salome',text:`J'ai mis 5 000 cr de côté pour ton vaisseau. Prends un vieux coucou au garage, achète les cristaux au marché, et reviens avant que mon café refroidisse.`}],
    [{label:'Prendre la course',fn:()=>{qGo(1,true);openGarage();if(P.garage)toast('Choisis ton premier vaisseau au garage','good');}}],'Le Décalage · Prologue');};
// prologue rejoué depuis l'escale
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="qx-intro"]');if(!b||P.camp!=='dec')return;e.stopImmediatePropagation();
  dialogue([{who:'salome',text:`Trois Cristaux de données pour Iko, à Port Givre, dans le système Kestrel. Un saut, une livraison, un saut. Vingt minutes.`}],
    [{label:'Prendre la course',fn:()=>{qGo(1);renderDock();}}],'Le Décalage');},true);
})();
