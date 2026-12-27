/* ===== p44 · CAMPAGNES : Le Dernier Colis ou « Hors des cartes » (espionnage) =====
   Hors des cartes : le Cadastre t'a repéré à Lumen. Prologue, cinq dossiers à suivre dans l'ordre de ton choix,
   chacun rapporte un composant du Pas. Les cinq composants assemblés ouvrent l'acte final : l'agence ou les rebelles.
   La confiance de chaque contact décide qui t'aide et qui te trahit. */
const CAMPS={dlc:{name:'Le Dernier Colis',desc:'Le colis d\'Ada, la dette de Marrow, le système scellé de Lumen.'},
  esp:{name:'Hors des cartes',desc:'Le Cadastre t\'a repéré à Lumen. Espionnage, guerre, rebelles et trahisons. Petit vaisseau, grandes missions.'}};
function CAMPN(){return (CAMPS[(P&&P.camp)||'dlc']||CAMPS.dlc).name;}
function isDLC(){return !P||!P.camp||P.camp==='dlc';}
function campIntroTxt(){return P&&P.camp==='esp'?['Un message chiffré du Cadastre t\'attend.','Lire le message']:['Ada t\'a laissé un message… et un colis.','Lire le message d\'Ada'];}
const CAMP_END={livrer:'Colis livré',garder:'Colis gardé',vendre:'Colis vendu',frat:'Colis confié à la Fraternité',agence:'Roy tombe, le Cadastre reste',rebelles:'La Ligue d\'Aval l\'emporte'};
const DC_END={livrer:['Livré','Lumen a rejoint le réseau'],garder:['Gardé','tu as brûlé la clé, Lumen reste secrète'],vendre:['Vendu','Kael et le Consortium exploitent Lumen'],frat:['Confié à la Fraternité','Lumen est le refuge des pilotes sans pavillon']};
const PAS={bous:['Boussole d\'Ostre','C'],coeur:['Cœur du Pas','S'],reg:['Régulateur d\'Aval','A'],mat:['Matrice de Lumen','L'],len:['Lentille du Voile','V']};
const DOSS={C:'Dossier Corbeau',S:'Dossier Sablier',A:'Dossier Aval',L:'Dossier Lumen',V:'Dossier Voile'};
(function(){
Object.assign(CHARS,{
  mado:{name:'Mado Ferrière',role:'Officier traitant du Cadastre',st:null,pal:{bg:'#14151b',skin:'#e0b896',hair:'#2a1a14',acc:'#86c8ff',style:1,extra:'ear'}},
  roy:{name:'Directeur Anselme Roy',role:'Chef du Cadastre',st:null,pal:{bg:'#0b1c2e',skin:'#e9c8a8',hair:'#c9c6c0',acc:'#e9c38a',style:3,extra:'visor'}},
  iris:{name:'Iris Vantal',role:'Horlogère · Atelier Vantal',st:null,pal:{bg:'#171108',skin:'#d9b08c',hair:'#e8e2d8',acc:'#86c8ff',style:2,extra:'goggles'}},
  nour:{name:'Nour',role:'Ligue d\'Aval',st:null,pal:{bg:'#2a0a06',skin:'#8a5236',hair:'#2b1a12',acc:'#ff6a3d',style:1,extra:'mark'}},
  holm:{name:'Capitaine Dray Holm',role:'Officier de la marine d\'Ostre · prisonnier',st:null,pal:{bg:'#101a14',skin:'#c89a70',hair:'#3a3a3a',acc:'#7dffb0',style:0,extra:'scar'}}});
const E=()=>espS(),F=()=>P.q.flags||(P.q.flags={});
const dc=()=>E().dc||'livrer';
const lumenWho=()=>dc()==='vendre'?'kael':'sera';
const T1={P:'Prologue · La convocation',C:DOSS.C,S:DOSS.S,A:DOSS.A,L:DOSS.L,V:DOSS.V,F:'Acte final · Le Pas'};
const actOf3=s=>T1[String(s)[0]]||'Hors des cartes';
const pasN=()=>Object.keys(PAS).filter(k=>E().pas&&E().pas[k]).length;
function give(k){const e=E();e.pas=e.pas||{};if(e.pas[k])return;e.pas[k]=1;sfx.ok();toast(`Composant du Pas obtenu : ${PAS[k][0]} (${pasN()}/5)`,'good');logE(`Composant du Pas : ${PAS[k][0]}`);gainXp(80);}
// ---------- fil des dossiers ----------
function espOpenThreads(){const e=E();e.thr={C:'C1',S:'S1',A:'A1',L:'L1',V:'V1'};e.unlocked=true;e.lab=true;discover('sablier','coordonnées du Cadastre');qGo('C1');}
function espNext(t,nx){const e=E();if(nx){e.thr[t]=nx;qGo(nx);return;}e.thr[t]=null;e.done[t]=1;toast(`${T1[t]} bouclé`,'good');
  const open=Object.keys(e.thr).filter(k=>e.thr[k]);if(open.length)qGo(e.thr[open[0]]);else qGo('F0');}
window.espNext=espNext;
// ---------- étapes ----------
const QS3={
 P1:{who:'mado',at:'prime',label:'Répondre à la convocation du Cadastre (Station Halo)',short:'La convocation',
   run:()=>dialogue([{who:'mado',text:`Mado Ferrière, Cadastre. Officiellement, nous tenons les cartes du réseau. Officieusement, nous surveillons ceux qui en sortent. Toi, tu es allé jusqu'à Lumen.`},
     {who:'mado',text:{livrer:`Tu as ouvert Lumen au réseau. Le Conseil t'en est reconnaissant. Moi, je me demande comment un simple coursier trouve un système scellé depuis quarante ans.`,garder:`Tu as brûlé la clé de Lumen. Le Conseil l'ignore. Moi non. Et je trouve ça très intéressant.`,vendre:`Tu as vendu la clé de Lumen à Kael. Le Consortium en a fait une mine. Ça ne me dérange pas : j'aime les gens qui savent négocier.`,frat:`Tu as confié Lumen à la Fraternité du Vide. Des hors-la-loi. Le Conseil te déteste, et c'est précisément pour ça que tu m'intéresses.`}[dc()]},
     {who:'mado',text:`Une épreuve, d'abord. Un contact t'attend dans le système. Rejoins le point de rendez-vous, arrête-toi et attends-le, sans te faire voir des drones de surveillance.`}],
     [{label:'Accepter l\'épreuve',fn:()=>qGo('P2')}],actOf3('P1'))},
 P2:{who:'mado',at:'prime',label:'Rendez-vous secret avec le contact du Cadastre (Néon Prime)',short:'Le rendez-vous',op:{kind:'rdv',sys:'prime',stars:1},
   run:()=>{const e=E();e.lab=true;e.proto.grap=Math.max(1,e.proto.grap||0);trustAdd('mado',5,'épreuve réussie');
     dialogue([{who:'mado',text:`Propre. Le contact t'a remis une puce : les coordonnées d'une épave, au large du Port Abysse. Thalassa a été attaquée cette nuit. Le Conseil accuse la Confédération d'Ostre.`},
       {who:'mado',text:`Il y a un survivant dans une capsule, un officier d'Ostre. Ramène-le vivant. Prends ce grappin magnétique, c'est un prototype de la maison. Le bureau du Cadastre, ici, en vend d'autres.`}],
       [{label:'Partir pour Thalassa',sub:'Prototype reçu : Grappin magnétique',fn:()=>qGo('P3')}],actOf3('P2'));}},
 P3:{who:'holm',at:'thal',label:'Extraire le survivant d\'Ostre au large du Port Abysse (Thalassa)',short:'Le survivant',op:{kind:'extraction',sys:'thal',stars:1},
   run:()=>{CHARS.holm.st='thal';E().holmMet=1;dialogue([{who:'holm',text:`Capitaine Dray Holm, marine d'Ostre. (Il tousse.) Merci pour la capsule. Écoutez-moi bien : Ostre n'a pas attaqué Thalassa. Ma frégate est arrivée après l'attaque, et on nous a tiré dessus.`},
     {who:'holm',text:`Les vaisseaux qui ont bombardé le port portaient nos couleurs. Aucun n'était à nous. Je ne sais pas qui vous êtes, mais je vous demande de me croire.`}],
     [{label:'Le croire',sub:'Holm s\'en souviendra',fn:()=>{trustAdd('holm',15,'tu l\'as cru');qGo('P4');}},{label:'Le livrer au Cadastre sans discuter',sub:'Le Directeur appréciera',ghost:true,fn:()=>{trustAdd('holm',-10,'tu l\'as livré');trustAdd('roy',6,'prisonnier livré');qGo('P4');}}],actOf3('P3'));}},
 P4:{who:'roy',at:'prime',label:'Être reçu par le Directeur Roy (Station Halo)',short:'Le Directeur',
   run:()=>dialogue([{who:'roy',text:`Anselme Roy. Je dirige le Cadastre. Vous avez sauvé un officier ennemi : c'est généreux, et c'est utile. Nous sommes en guerre. Ostre frappe nos ports, et le Conseil hésite.`},
     {who:'roy',text:`Il nous faut le Pas : un moteur qui saute sans portail. Iris Vantal en a dessiné le cœur, mais il lui manque quatre autres composants, éparpillés dans le réseau. Celui qui les réunit change la guerre.`},
     {who:'roy',text:`Cinq dossiers, cinq composants : Corbeau, Sablier, Aval, Lumen, Voile. Traitez-les dans l'ordre que vous voulez. Le bureau vous vend nos prototypes, et nos contrats paient selon le danger. Gagnez vos galons : certaines zones ne s'ouvrent qu'aux pilotes confirmés.`}],
     [{label:'Je suis votre agent',fn:()=>{trustAdd('roy',6,'tu t\'engages');espOpenThreads();}},{label:'Je veux être payé d\'avance',sub:'+3 000 cr',ghost:true,fn:()=>{P.credits+=3000;sfx.cash();trustAdd('roy',-6,'mercenaire');espOpenThreads();}}],actOf3('P4'))},
 // ----- Dossier Corbeau : qui a attaqué Thalassa ? -----
 C1:{who:'mado',at:'prime',lvl:2,label:'Filer le courrier gris du Directeur (Néon Prime)',short:'Le courrier gris',op:{kind:'filature',sys:'prime',stars:1,ship:'kestra'},
   run:()=>dialogue([{who:'mado',text:`Tu l'as suivi jusqu'au bout ? Il a rejoint un cargo sans immatriculation… repeint aux couleurs d'Ostre. Ici, au cœur de Néon Prime.`},
     {who:'mado',text:`Je ne dis rien. Je constate. Ce cargo part pour Ombra. À qui veux-tu rapporter ce que tu as vu ?`}],
     [{label:'Au Directeur Roy',sub:'C\'est la procédure',fn:()=>{trustAdd('roy',8,'rapport transmis');trustAdd('mado',-6,'tu es passé par-dessus elle');espNext('C','C2');}},
      {label:'Ça reste entre nous',sub:'Mado appréciera',fn:()=>{trustAdd('mado',10,'tu lui fais confiance');espNext('C','C2');}}],actOf3('C1'))},
 C2:{who:'brann',at:'ombra',lvl:3,label:'Poser un mouchard sur le cargo « d\'Ostre » (Ombra)',short:'Le mouchard',op:{kind:'mouchard',sys:'ombra',stars:2,ship:'titan'},
   run:()=>dialogue([{who:'brann',text:`Le Cadastre, maintenant ? Ada aurait ri. Bon, ton enregistrement : je l'ai nettoyé.`},
     {who:'brann',text:`Des ordres de tir sur Thalassa. Signés d'un code du Cadastre, pas d'Ostre. Celui qui a attaqué le port, c'est ton propre service.`}],
     [{label:'Garder une copie',sub:'Une preuve à sortir au bon moment',fn:()=>{E().ev.ordres=1;logE('Preuve : ordres de tir du Cadastre');espNext('C','C3');}}],actOf3('C2'))},
 C3:{who:'holm',at:'thal',lvl:4,label:'Confronter Dray Holm à l\'enregistrement (Port Abysse)',short:'Holm',
   run:()=>{const t=trust('holm');dialogue([{who:'holm',text:t>=30?`Je vous l'avais dit. Ces ordres… je reconnais le style. Le vaisseau amiral du Cadastre, le Méridien, croise souvent sous de faux pavillons.`:`Pourquoi je vous aiderais ? (Il lit quand même.) … Le Méridien. Le vaisseau amiral du Cadastre. Voilà votre agresseur.`},
     {who:'holm',text:`Prenez ceci. La boussole de ma frégate : elle trouve les étoiles sans portail. C'est un des composants que votre Directeur cherche. Gardez-la loin de lui.`}],
     [{label:'Je te sortirai de là',sub:'Promesse à Holm · Boussole d\'Ostre',fn:()=>{give('bous');trustAdd('holm',10,'promesse');E().ev.holm=1;espNext('C',null);}},{label:'Prendre la boussole',sub:'Boussole d\'Ostre',ghost:true,fn:()=>{give('bous');trustAdd('holm',-5);espNext('C',null);}}],actOf3('C3'));}},
 // ----- Dossier Sablier : Iris et le cœur du Pas -----
 S1:{who:'iris',at:'sablier',lvl:3,label:'Rencontrer Iris Vantal à la Halte du Sablier',short:'Iris Vantal',
   run:()=>dialogue([{who:'iris',text:`Le Cadastre m'envoie un coursier ? Bien. Les militaires font fondre mes prototypes. Le Pas, c'est de l'horlogerie : on ne le force pas.`},
     {who:'iris',text:`Mes plans disparaissent. Quelqu'un les copie dans une cache de Vesper. Va les reprendre sans te faire voir. Et passe à l'atelier : ici, je peux pousser tes prototypes plus loin qu'au bureau de Halo.`}],
     [{label:'J\'y vais',fn:()=>{trustAdd('iris',5);espNext('S','S2');}}],actOf3('S1'))},
 S2:{who:'iris',at:'sablier',lvl:4,label:'Infiltrer la cache de Vesper et reprendre les plans d\'Iris',short:'La cache de Vesper',op:{kind:'infiltration',sys:'vesper',stars:2},
   run:()=>{E().parts+=2;dialogue([{who:'iris',text:`Mes plans. Et deux pièces de prototype en prime : ils avaient commencé à copier.`},
     {who:'iris',text:`Les copies partent vers un laboratoire clandestin près de Corvus. Il faut le faire sauter. Tu as des charges ? Le bureau en vend, et je peux les améliorer.`}],
     [{label:'Faire sauter le laboratoire',sub:'+2 pièces de prototype',fn:()=>{trustAdd('iris',8,'plans rendus');espNext('S','S3');}}],actOf3('S2'));}},
 S3:{who:'iris',at:'sablier',lvl:5,label:'Saboter le laboratoire clandestin (Corvus)',short:'Le laboratoire',op:{kind:'sabotage',sys:'corvus',stars:3,ship:'mastodonte'},
   run:()=>dialogue([{who:'iris',text:`C'est fini ? (Elle pose ses loupes.) Je dois te dire quelque chose. Ces copies, ce n'est pas un vol. J'ai vendu mes plans moi-même. Au Directeur Roy.`},
     {who:'iris',text:`Il voulait deux Pas : un pour le Conseil, un pour lui. Voici le cœur, le seul qui marche vraiment. Garde-le. Et dis-moi : tu vas parler à Mado ?`}],
     [{label:'Garder son secret',sub:'Cœur du Pas · Iris te le rendra',fn:()=>{give('coeur');trustAdd('iris',15,'secret gardé');E().ev.irisRoy=1;espNext('S',null);}},
      {label:'Le rapporter à Mado',sub:'Cœur du Pas',ghost:true,fn:()=>{give('coeur');trustAdd('iris',-15,'secret révélé');trustAdd('mado',8,'tu l\'informes');E().ev.irisRoy=1;espNext('S',null);}}],actOf3('S3'))},
 // ----- Dossier Aval : la Ligue -----
 A1:{who:'lys',at:'ombra_1',lvl:4,label:'Rendez-vous secret avec un contact de la Ligue (Ombra)',short:'Le contact de la Ligue',op:{kind:'rdv',sys:'ombra',stars:2},
   run:()=>dialogue([{who:'lys',text:dc()==='frat'?`Le pilote qui nous a donné Lumen. La Fraternité ne l'oublie pas. Le contact, c'était nous : la Ligue d'Aval passe par nos réseaux.`:`Le contact, c'était nous. La Fraternité fait passer les messages de la Ligue d'Aval, contre un prix raisonnable.`},
     {who:'lys',text:`Aval est sous blocus du Cadastre depuis un an. La Ligue veut te parler, mais il faudra passer leurs patrouilles. Voici le chemin.`}],
     [{label:'Rejoindre Aval',fn:()=>{discover('aval','chemin de la Fraternité');espNext('A','A2');}}],actOf3('A1'))},
 A2:{who:'nour',at:'aval',lvl:5,label:'Passer le blocus du Cadastre autour de la Cité d\'Aval',short:'Le blocus d\'Aval',op:{kind:'infiltration',sys:'aval',stars:3},
   run:()=>{CHARS.nour.st='aval';E().nourMet=1;dialogue([{who:'nour',text:`Un agent du Cadastre qui passe le blocus du Cadastre. Tu as le sens de l'humour. Je suis Nour. Ici, on construit des vaisseaux pour le Conseil, sous la menace.`},
     {who:'nour',text:`Viens voir nos chantiers, et tu comprendras ce que tu sers. Ou repars, et dis-leur ce que tu veux.`}],
     [{label:'Voir les chantiers',fn:()=>{trustAdd('nour',12,'tu es venu');espNext('A','A3');}},{label:'Je suis là pour le Cadastre',ghost:true,fn:()=>{trustAdd('nour',-5);trustAdd('roy',4);espNext('A','A3');}}],actOf3('A2'));}},
 A3:{who:'nour',at:'aval',lvl:6,label:'Saboter le chantier secret du Cadastre (Aval)',short:'Le chantier',op:{kind:'sabotage',sys:'aval',stars:3,ship:'leviathan'},
   run:()=>{E().aval=2;dialogue([{who:'nour',text:`Tu as vu ce qui a brûlé ? Des frégates peintes aux couleurs d'Ostre, construites ici par nos ouvriers. C'est avec elles que le Cadastre a bombardé Thalassa.`},
     {who:'nour',text:`Nos forgerons ont sauvé ça des flammes : le régulateur que le Cadastre nous faisait usiner pour le Pas. Il est à toi. Alors, coursier : de quel côté es-tu ?`}],
     [{label:'Rejoindre la Ligue en secret',sub:'Régulateur d\'Aval · Nour comptera sur toi',fn:()=>{give('reg');trustAdd('nour',20,'tu rejoins la Ligue');F().ligue=1;espNext('A',null);}},
      {label:'Rester neutre pour l\'instant',sub:'Régulateur d\'Aval',fn:()=>{give('reg');trustAdd('nour',5);espNext('A',null);}},
      {label:'Prévenir Mado',sub:'Régulateur d\'Aval',ghost:true,fn:()=>{give('reg');trustAdd('mado',8,'tu l\'informes');trustAdd('nour',-12,'tu as parlé');espNext('A',null);}}],actOf3('A3'));}},
 // ----- Dossier Lumen : la matrice -----
 L1:{who:lumenWho(),at:'lumen',lvl:6,label:'Retourner à Lumen chercher la Matrice',short:'Retour à Lumen',
   run:()=>{const w=lumenWho();dialogue(w==='kael'?[{who:'kael',text:`Le coursier qui m'a vendu Lumen. Le Cadastre vous envoie ? La Matrice du vieux portail est dans ma mine. Elle part demain pour Corvus, à bord d'un de mes cargos.`},{who:'kael',text:`Je ne vous la donnerai pas. Mais si elle disparaissait en route… je n'aurais rien vu, contre un geste. Disons que vous me devrez un service.`}]
       :[{who:'sera',text:`Tu reviens. ${dc()==='garder'?'Personne n\'est venu ici depuis que tu as brûlé la clé. ':''}La Matrice, le cœur de notre ancien portail, a été volée le mois dernier. Le Consortium la transporte vers Corvus.`},{who:'sera',text:`Pose un mouchard sur leur cargo pour connaître sa route, puis reprends la Matrice avant qu'elle disparaisse dans leurs coffres.`}],
       [{label:'Suivre la Matrice',fn:()=>espNext('L','L2')}],actOf3('L1'));}},
 L2:{who:lumenWho(),at:'lumen',lvl:6,label:'Poser un mouchard sur le cargo qui emporte la Matrice (Corvus)',short:'Le cargo de la Matrice',op:{kind:'mouchard',sys:'corvus',stars:3,ship:'atlas'},
   run:()=>dialogue([{who:lumenWho(),text:`Leur route est claire : ils larguent la Matrice dans une capsule au-dessus de Lumen, pour la récupérer sans passer de douane. Va la chercher avant eux. Ils viendront armés.`}],
     [{label:'Récupérer la capsule',fn:()=>espNext('L','L3')}],actOf3('L2'))},
 L3:{who:lumenWho(),at:'lumen',lvl:7,label:'Arrimer la capsule de la Matrice au-dessus de Lumen',short:'La Matrice',op:{kind:'extraction',sys:'lumen',stars:3},
   run:()=>dialogue([{who:lumenWho(),text:lumenWho()==='kael'?`Vous l'avez. Je n'ai rien vu, comme promis. Souvenez-vous que vous me devez un service, coursier.`:`La Matrice de Lumen. Elle a ouvert notre portail pendant cent ans. Si elle peut fermer cette guerre, prends-la.`}],
     [{label:'Prendre la Matrice',sub:'Matrice de Lumen',fn:()=>{give('mat');if(lumenWho()==='kael')F().kaelDette=1;espNext('L',null);}}],actOf3('L3'))},
 // ----- Dossier Voile : le marché noir des prototypes -----
 V1:{who:'rook',at:'corvus_1',lvl:6,label:'Interroger Rook, le receleur du Camp des Fouilles (Corvus)',short:'Rook',
   run:()=>dialogue([{who:'rook',text:`Une lentille de Pas ? J'en ai vu passer une. Elle n'est plus chez moi : un passeur l'a emportée vers le Voile, la poche de nébuleuse que personne ne cartographie.`},
     {who:'rook',text:`Le passeur repart cette nuit. Suis-le sans te faire voir, il te mènera à son dépôt. Et ne dis à personne que l'idée vient de moi.`}],
     [{label:'Filer le passeur',fn:()=>{espNext('V','V2');}}],actOf3('V1'))},
 V2:{who:'rook',at:'corvus_1',lvl:6,label:'Filer le passeur de Rook (Corvus)',short:'Le passeur',op:{kind:'filature',sys:'corvus',stars:3,ship:'rasoir'},
   run:()=>dialogue([{who:'rook',text:`Il a sauté vers le Voile, et il t'a laissé ses coordonnées sans le savoir. Son dépôt est gardé par la Fraternité. Entre, prends la lentille, ressors. Simple, non ?`}],
     [{label:'Entrer dans le Voile',fn:()=>{discover('veil','route du passeur');espNext('V','V3');}}],actOf3('V2'))},
 V3:{who:'rook',at:'corvus_1',lvl:7,label:'Infiltrer le dépôt de la Fraternité dans le Voile',short:'Le dépôt du Voile',op:{kind:'infiltration',sys:'veil',stars:4},
   run:()=>dialogue([{who:'rook',text:`La Lentille du Voile. (Il siffle.) Le Directeur Roy en offrait une fortune. Garde-la, ce sera ma bonne action de l'année.`}],
     [{label:'Prendre la lentille',sub:'Lentille du Voile',fn:()=>{give('len');espNext('V',null);}}],actOf3('V3'))},
 // ----- Acte final -----
 F0:{who:'iris',at:'sablier',lvl:8,label:'Réunir les 5 composants du Pas et les apporter à Iris (Halte du Sablier)',short:'Assembler le Pas',
   cond:()=>pasN()>=5,condTxt:()=>`Il me manque des composants : tu en as ${pasN()} sur 5 (${Object.keys(PAS).filter(k=>!(E().pas||{})[k]).map(k=>PAS[k][0]).join(', ')}).`,
   run:()=>{E().pasOn=true;dialogue([{who:'iris',text:`Les cinq. La boussole, le cœur, le régulateur, la matrice, la lentille. (Elle travaille longtemps, sans un mot.) Voilà. Le Pas est monté sur ton vaisseau.`},
     {who:'iris',text:`Tu peux sauter vers n'importe quel système que tu connais, sans portail. Ça boit du carburant, et il faut le laisser refroidir entre deux sauts. Va voir Mado : Roy sait déjà que tu l'as.`}],
     [{label:'Rejoindre Mado',sub:'Le Pas est installé : bouton « Pas » en vol',fn:()=>{trustAdd('iris',5);qGo('F1');}}],actOf3('F0'));}},
 F1:{who:'mado',at:'prime',lvl:8,label:'Retrouver Mado à Station Halo : tout se joue maintenant',short:'L\'heure du choix',
   run:()=>{const m=trust('mado'),ch=[];
     const pages=m>=55?[{who:'mado',text:`Tu as tout vu : les ordres, les frégates, les plans vendus. Je vais te dire ce que personne ne sait. Le Corbeau, l'informateur de la Ligue au Cadastre, c'est moi.`},{who:'mado',text:`Roy a fermé les portails autour de ses cibles. Seul le Pas peut l'atteindre. Le faire tomber devant le Conseil, avec un témoin, ou aider la Ligue à le briser : je te suis, quel que soit ton choix.`}]
       :[{who:'mado',text:`Le Directeur prépare quelque chose avec le Méridien. Il me demande de te surveiller. (Elle détourne les yeux.) Je ne sais pas encore ce que je vais faire.`},{who:'mado',text:`Il a fermé des portails. Avec le Pas, tu peux passer. Si tu veux le faire tomber, il te faut un témoin devant le Conseil. Si tu préfères la Ligue… je n'ai rien entendu.`}];
     if(m>=55)F().madoAlly=1;
     ch.push({label:'Faire tomber Roy devant le Conseil',sub:'Sortir Dray Holm, puis abattre le Méridien',fn:()=>{F().side='agence';logE('Choix : faire tomber Roy');qGo('FA1');}});
     const okL=trust('nour')>=35||F().ligue;ch.push({label:'Rejoindre la Ligue d\'Aval',sub:okL?'Défendre Aval contre le Méridien':'Nour ne te fait pas assez confiance (35 requis)',dis:!okL,fn:()=>{F().side='rebelles';logE('Choix : rejoindre la Ligue');qGo('FB1');}});
     dialogue(pages,ch,actOf3('F1'));}},
 FA1:{who:'holm',at:'prime',lvl:8,label:'Extraire Dray Holm du Port Abysse et l\'amener au Conseil (Station Halo)',short:'Le témoin',op:{kind:'extraction',sys:'thal',stars:4},
   run:()=>dialogue([{who:'holm',text:trust('holm')>=40?`Vous aviez promis, et vous êtes venu. Je témoignerai. Le Méridien, les fausses couleurs, tout.`:`Je ne vous aime pas beaucoup. Mais je déteste encore plus ceux qui ont mis mon pays dans cette guerre. Je témoignerai.`},
     {who:'mado',text:F().madoAlly?`Le Conseil siège demain. Roy s'est replié à Lumen et a verrouillé ses portails. Prends le Pas et abats le Méridien.`:`… Roy s'est replié à Lumen, portails verrouillés. Et ma ligne de commandement vient de tomber. Je ne sais pas qui a parlé.`}],
     [{label:'Sauter vers Lumen avec le Pas',fn:()=>{if(!F().madoAlly&&trust('mado')<35){F().madoTraitre=1;radio('mado','Pardon. Roy m\'a fait une meilleure offre. Le Méridien t\'attend.','Mado Ferrière');}E().lock='lumen';qGo('FA2');}}],actOf3('FA1'))},
 FA2:{label:'Abattre le Méridien à Lumen (portails verrouillés : utilise le Pas)',mission:()=>({type:'bounty',zsys:'lumen',diff:5,esc:F().madoTraitre?3:F().madoAlly?1:2,target:'Directeur Roy · le Méridien',to:'prime',reward:25000,killed:false,units:0}),
   done:()=>{E().lock=null;qGo('FA3');}},
 FA3:{who:'holm',at:'prime',label:'Témoigner devant le Conseil des Portails (Station Halo)',short:'Le Conseil',run:()=>questEnd('agence')},
 FB1:{who:'nour',at:'aval',lvl:8,label:'Rejoindre Nour à la Cité d\'Aval',short:'La Ligue',
   run:()=>dialogue([{who:'nour',text:trust('iris')>=50?`Iris nous a prévenus : le Méridien arrive, et Roy a verrouillé les portails d'Aval pour nous enfermer avec lui. Heureusement, tu as le Pas.`:`Roy a verrouillé les portails d'Aval pour nous enfermer avec son Méridien. Quelqu'un lui a donné notre position.`},
     {who:'nour',text:`On tient la Cité. Toi, tu abats le vaisseau amiral. Si tu dois partir te réparer, reviens avec le Pas.`}],
     [{label:'Défendre Aval',fn:()=>{if(trust('iris')<35){F().irisTraitre=1;radio('iris','Je suis désolée. J\'ai dit à Roy où vous étiez. Il m\'a promis mon atelier.','Iris Vantal');}E().lock='aval';qGo('FB2');}}],actOf3('FB1'))},
 FB2:{label:'Abattre le Méridien au-dessus de la Cité d\'Aval (portails verrouillés : utilise le Pas)',mission:()=>({type:'bounty',zsys:'aval',diff:5,esc:F().irisTraitre?3:F().madoAlly?1:2,target:'Directeur Roy · le Méridien',to:'aval',reward:22000,killed:false,units:0}),
   done:()=>{E().lock=null;qGo('FB3');}},
 FB3:{who:'nour',at:'aval',label:'Rejoindre Nour sur les toits de la Cité d\'Aval',short:'Aval libre',run:()=>questEnd('rebelles')}};
// les étapes d'opération : la mission vit en vol, le rapport se fait à l'escale
for(const s in QS3)if(QS3[s].op){const o=QS3[s].op;QS3[s].cond=()=>!!E().opOK[s];QS3[s].condTxt=()=>`L'opération n'est pas terminée. ${OPHELP[o.kind]}`;}
// L1-L3 : l'interlocuteur dépend de la fin du Dernier Colis
for(const s of ['L1','L2','L3'])Object.defineProperty(QS3[s],'who',{get:lumenWho,enumerable:true,configurable:true});
// ---------- fins ----------
function endEsp(end){P.q.done=true;P.q.ending=end;P.missions=P.missions.filter(m=>m.type!=='quest'&&!m.qs);bump('quest');gainXp(300);const f=F();let ep;
  if(end==='agence'){P.credits+=15000;addFrep('guild',15);
    ep=[{who:'holm',text:`Le Conseil a entendu. Les ordres, les frégates d'Aval, le Méridien sous fausses couleurs. Ostre accepte une trêve. Je rentre chez moi.`},
      f.madoTraitre?{who:'roy',text:`(Menottes aux poignets.) Mado vous a vendu, et vous avez gagné quand même. Le Cadastre survivra. Il survit toujours.`}:{who:'mado',text:`Roy est en cellule, le Cadastre a un directeur provisoire. C'est moi. J'aurai besoin d'un agent qui sait aller hors des cartes.`},
      {who:'nour',text:`(Message de la Ligue.) Le blocus est levé. Ce n'est pas la liberté, mais c'est un début. Merci, agent.`}];}
  else{P.credits+=12000;addFrep('free',15);addFrep('guild',-10);E().aval=2;
    ep=[{who:'nour',text:`Le Méridien est tombé dans le soleil d'Aval. La Cité est libre. Plus aucun portail ne pourra nous enfermer : tu as le Pas, et nous avons nos chantiers.`},
      f.irisTraitre?{who:'iris',text:`(Message.) Roy est mort, mon atelier aussi. J'ai trahi tout le monde, et tout le monde a gagné sans moi. Je l'ai mérité.`}:{who:'iris',text:`(Message.) Prends soin du Pas. C'est de l'horlogerie, pas une arme. Enfin, pas seulement.`},
      f.madoAlly?{who:'mado',text:`Le Cadastre me cherche. Le Corbeau a fini son travail. On se reverra, hors des cartes.`}:{who:'roy',text:`(Dernière transmission du Méridien.) Vous croyez libérer quelqu'un ? Vous venez de déclarer la guerre au réseau entier.`}];}
  sfx.cash();logE(`Hors des cartes : fin « ${CAMP_END[end]} »`);checkAch();
  dialogue(ep,[{label:'Fin de la campagne · les contrats continuent',fn:()=>{if(state==='docked')renderDock();}}],'Épilogue');}
// ---------- carte « Dossiers » à l'escale ----------
function dossCard(){if(P.camp!=='esp'||!P.q||P.q.done)return '';const e=E();if(!e.thr||!Object.keys(e.thr).length)return '';
  const row=t=>{const s=e.thr[t],done=e.done[t];const cur=String(P.q.s)[0]===t;const q=s&&QS[s];const item=Object.keys(PAS).find(k=>PAS[k][1]===t);
    return `<div class="dsr${cur?' cur':''}${done?' ok':''}"><span><b>${T1[t]}</b><small>${done?'Bouclé · '+esc(PAS[item][0]):q?esc(q.short||qLabel(q)):''}${!done&&q&&q.lvl&&pilotLvl()<q.lvl?` · <em class="warn">niveau ${q.lvl} requis</em>`:''}</small></span>${done?'<i>✓</i>':cur?'<span class="tag" style="background:var(--yel);color:#120d02">Suivi</span>':`<button class="btn sm alt" data-act="esp-thr" data-k="${t}">Suivre</button>`}</div>`;};
  const slots=Object.keys(PAS).map(k=>`<span class="pas${(e.pas||{})[k]?' on':''}" title="${esc(PAS[k][0])}"><i>${(e.pas||{})[k]?'◆':'◇'}</i><small>${esc(PAS[k][0].split(' ')[0])}</small></span>`).join('');
  const tr=Object.keys(TRUSTN).filter(k=>k!=='holm'||CHARS.holm.st).filter(k=>k!=='nour'||CHARS.nour.st).map(k=>`<span class="tru"><b>${esc(TRUSTN[k].replace('le Directeur ',''))}</b><i style="width:${trust(k)}%"></i><small>${trustTxt(trust(k))}</small></span>`).join('');
  return `<h4>Dossiers du Cadastre</h4><div class="ctr story dossiers"><div class="pasrow"><b>Composants du Pas ${pasN()}/5</b>${slots}</div>${Object.keys(DOSS).filter(t=>t in e.thr||e.done[t]).map(row).join('')}<div class="trust"><b>Confiance</b>${tr}</div></div>`;}
{const _hr=hubRight;hubRight=function(){const h=_hr(),qm=P.missions.find(m=>m.type==='quest');if(!qm||P.tracked!==qm.id)return h;const d=dossCard();if(!d)return h;const i=h.startsWith('<h4>Quête principale</h4>')?h.indexOf('<h4>',8):0;return i>0?h.slice(0,i)+d+h.slice(i):d+h;};}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="esp-thr"]');if(!b)return;e.stopPropagation();const s=E().thr[b.dataset.k];if(s){qGo(s);renderDock();}},true);
window.avalStage=()=>P&&P.camp==='esp'?(E().aval||1):2;
// ---------- le Pas : saut sans portail ----------
let pasCd=0;
window.pasSheet=function(){if(!E().pasOn||state!=='fly')return;if(flightClock<pasCd){toast(`Le Pas refroidit : ${Math.ceil(pasCd-flightClock)} s`,'bad');return;}
  const L=SYS.filter(s=>s.id!==P.sys&&known(s.id));const cost=40;
  showSheet(`<header><span class="tag t-quest">Le Pas</span><h2>Sauter sans portail</h2></header><p class="muted">Saut direct vers un système connu · ${cost} de carburant (réservoir ${Math.round(P.fuel)}) · refroidissement 90 s.</p>
   <div class="lab-list">${L.map(s=>`<div class="lab-n"><span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></span><button class="btn sm" data-act="esp-pas" data-k="${s.id}" ${P.fuel<cost?'disabled':''}>Sauter</button></div>`).join('')}</div>
   <footer><span></span><button class="btn ghost" data-act="close">Annuler</button></footer>`);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="esp-pas"]');if(!b||b.disabled)return;e.stopPropagation();closeSheet();const d=b.dataset.k;if(state!=='fly'||P.fuel<40)return;
  P.fuel-=40;pasCd=flightClock+90;if(window.onJump)onJump(P.sys,d);jump={t:0,dest:d,from:P.sys,switched:false,pas:true};state='jump';sfx.jump();hideComms();
  tunnelMat.uniforms.a.value.setHex(S[P.sys].col);tunnelMat.uniforms.b.value.setHex(S[d].col);tunnel.visible=true;const f=$('#flash');f.className='';void f.offsetWidth;f.className='warp';},true);
const _uj=updJump;updJump=function(dt){if(jump&&jump.pas&&jump.t+dt>1.05&&!jump.switched){jump.t+=dt;jump.switched=true;enemies.slice().forEach(removeEnemy);clearBullets();loadSystem(jump.dest);
    const p=new V3(rnd(-1,1),rnd(-0.1,0.1),rnd(-1,1)).normalize().multiplyScalar(620);ship.position.copy(p);lookFrom(ship,p,new V3(0,0,0));camQ.copy(ship.quaternion);P.speed=maxSpd()*0.5;
    _f.set(0,0,-1).applyQuaternion(ship.quaternion);vel.copy(_f).multiplyScalar(P.speed);spawnT=rnd(4,8);toast('Le Pas : arrivée à '+S[jump.dest].name,'good');save();if(window.onArrive)onArrive(jump.dest);return;}
  return _uj(dt);};
// portails verrouillés par Roy pendant l'acte final
const _sj=startJump;startJump=function(p){const lk=P.camp==='esp'&&E().lock;if(lk&&p.dest===lk){_n.copy(ship.position).normalize().negate();ship.position.copy(p.pos).addScaledVector(_n,30);vel.set(0,0,0);P.speed*=0.2;
    if(noFuelCd<=0){toast(`Portail vers ${S[lk].name} verrouillé par le Cadastre · utilise le Pas`,'bad');noFuelCd=3;}return;}return _sj(p);};
// ---------- bascule d'une campagne à l'autre ----------
const QS1=Object.assign({},QS),_act1=actOf;let cur='dlc';
function sync(){if(P&&P.camp==='dec'){P.camp='esp';P.q={s:0,done:false,flags:{}};P.dec=null;espS().dc='livrer';setTimeout(()=>{toast('Le Décalage est remplacé par « Hors des cartes »','good');qGo('P1');},800);}
  const c=(P&&P.camp)||'dlc';if(c!==cur){cur=c;for(const k of Object.keys(QS))delete QS[k];Object.assign(QS,c==='esp'?QS3:QS1);actOf=c==='esp'?actOf3:_act1;}
  const esp=c==='esp';CHARS.mado.st=esp?'prime':null;CHARS.roy.st=esp&&(P.q&&(P.q.done||!['P1','P2','P3'].includes(P.q.s)))?'prime':null;CHARS.marrow.role=esp?'Armatrice · crédit vaisseaux':'Armatrice · ta créancière';CHARS.iris.st=esp?'sablier':null;
  CHARS.holm.st=esp&&E().holmMet?'thal':null;CHARS.nour.st=esp&&E().nourMet?'aval':null;CHARS.kael.st=esp&&dc()==='vendre'?'lumen':'prime';
  if(esp&&P.q&&!P.q.done&&P.q.s&&!QS[P.q.s]&&started)qGo('P1',true);}
window.campSync=sync;
const _ft=fxTick;window.fxTick=fxTick=function(dt,run){sync();_ft(dt,run);};
const _rd=renderDock;renderDock=function(...a){sync();return _rd.apply(this,a);};
const _qa=questArrive;questArrive=function(m){sync();const q=qStep();if(q&&q.cond&&!q.cond()){talk(q.who,q.condTxt(),[{label:'Compris'}],actOf(P.q.s));return;}return _qa(m);};
const _qe=questEnd;questEnd=function(end,b){if(P.camp==='esp')return endEsp(end);return _qe(end,b);};
// ---------- nouvelle partie ----------
function applyDC(end,isNew){espS().dc=end;
  if(end==='livrer'){S.lumen.hidden=false;S.lumen.desc='Colonie rouverte au réseau. Marchés tout neufs, anciennes traditions.';}
  else if(end==='garder'){S.lumen.desc='Une colonie qui reste hors des cartes. Tu en connais le chemin.';if(!P.disc.includes('lumen'))P.disc.push('lumen');}
  else if(end==='vendre'){S.lumen.hidden=false;S.lumen.produces=['ore','water'];S.lumen.desc='Colonie minière du Consortium.';}
  else{S.lumen.desc='Refuge de la Fraternité du Vide.';if(!P.disc.includes('lumen'))P.disc.push('lumen');if(isNew)addFrep('free',10);}
  if(typeof syncDisc==='function')syncDisc();}
window.applyDC=applyDC;
const _ng=newGameIntro;newGameIntro=function(){let c='dlc',end='livrer';try{c=sessionStorage.getItem('cq_camp')||'dlc';end=sessionStorage.getItem('cq_dc')||'livrer';sessionStorage.removeItem('cq_camp');sessionStorage.removeItem('cq_dc');}catch(_){}
  if(c==='dec')c='esp';P.camp=c;sync();if(c!=='esp')return _ng();
  P.q={s:0,done:false,flags:{}};P.credits=5000;P.debt={amt:0,inst:0,next:1e12,missed:0};P.esp=null;espS();applyDC(end,true);logE(`Hors des cartes : début à Station Halo (Dernier Colis : ${DC_END[end][0]})`);
  dialogue([{who:'mado',text:`(Message chiffré.) Pilote. Nous savons ce que tu as fait à Lumen : ${({livrer:'tu as ouvert Lumen au réseau',garder:'tu as brûlé la clé',vendre:'tu as vendu la clé à Kael',frat:'tu as confié Lumen à la Fraternité'})[end]}. Nous savons aussi que tu as tout perdu depuis, ou presque.`},
    {who:'mado',text:`5 000 cr sur ton compte, de quoi t'offrir un petit vaisseau au garage de Halo. Ensuite, viens me voir au Cadastre. Mado Ferrière.`}],
    [{label:'Choisir un vaisseau',fn:()=>{qGo('P1',true);openGarage();if(P.garage)toast('Choisis ton premier vaisseau au garage','good');}}],'Hors des cartes · Prologue');};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="qx-intro"]');if(!b||P.camp!=='esp')return;e.stopImmediatePropagation();qGo('P1');renderDock();},true);
// la fin du Dernier Colis choisie s'applique aussi au chargement d'une partie
{const _sg=startGame;startGame=function(c){_sg(c);try{if(c&&P&&P.camp==='esp'&&P.esp&&P.esp.dc){cur='?';sync();applyDC(P.esp.dc,false);}}catch(e){console.warn(e);}};}
})();
