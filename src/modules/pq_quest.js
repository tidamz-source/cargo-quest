
/* ---------- quête principale : Le Dernier Colis (3 actes, 19 étapes) ---------- */
const QACT={1:'Acte I · L\'héritage',5:'Acte I · L\'héritage',6:'Acte II · La traque',14:'Acte II · La traque',15:'Acte III · Lumen'};
const actOf=s=>s<=5?'Acte I · L\'héritage':s<=14?'Acte II · La traque':'Acte III · Lumen';
const QF=()=>P.q.flags||(P.q.flags={});
const QS={
 1:{who:'brann',at:'ombra',label:'Trouver Brann à la Forge Rouille (Ombra)',short:'Trouver Brann',
   run:()=>dialogue([{who:'brann',text:'Le colis d\'Ada… Alors elle ne reviendra pas. (Il passe la main sur le sceau.) Montre-moi ça.'},
     {who:'brann',text:'C\'est un vieux sceau du Consortium, d\'avant la fermeture des portails extérieurs. Pour le lire sans l\'ouvrir, il me faut 3 Cristaux de données. Néon Prime en produit.'}],[{label:'Je reviens avec les cristaux',fn:()=>qGo(2)}],actOf(1))},
 2:{who:'brann',at:'ombra',label:'Rapporter 3 Cristaux de données à Brann',short:'3 Cristaux pour Brann',need:{data:3},
   run:()=>dialogue([{who:'brann',text:'Voilà. Un code de portail, incomplet. Et une adresse : « Havre ». Aucune station ne porte ce nom.'},
     {who:'brann',text:'Autre chose : ce sceau émet un signal, très faible. Quelqu\'un peut le suivre. Et je crois que quelqu\'un le suit déjà : un intercepteur sans immatriculation rôde dans le système depuis ton arrivée.'}],
     [{label:'Aller voir cet intercepteur',fn:()=>qGo(3)}],actOf(2))},
 3:{label:'Abattre l\'intercepteur qui te suit (Ombra)',mission:()=>({type:'bounty',zsys:'ombra',diff:1,target:'Rhys Holt, agent du Consortium',to:'ombra',reward:800,killed:false,units:0}),
   done:()=>{radio('brann','Bien joué. Son épave dérive encore dans le système : fouille-la, il devait avoir des ordres.','Forge Rouille');qGo(4);}},
 4:{label:'Fouiller l\'épave de l\'agent (Ombra) et rapporter ses ordres à Brann',mission:()=>{const zc=zonePoint('ombra'),a=rnd(0,6.28),r=rnd(30,140);return {type:'recup',stage:'search',zsys:'ombra',zc,zr:170,box:[zc[0]+Math.cos(a)*r,zc[1],zc[2]+Math.sin(a)*r],units:1,to:'ombra',reward:600,wreckName:'l\'épave de l\'agent'};},
   done:()=>queueSheet(()=>dialogue([{who:'brann',text:'Un ordre de mission. Signé « Directeur Kael, Consortium ». (Il pâlit.) Kael… Il cherche ce colis depuis dix ans. Ada m\'en avait parlé, une fois.'},
     {who:'brann',text:'Va voir Nima, l\'archiviste du Sanctuaire Corvus. Elle garde les archives des portails fermés. Mais elle ne parle pas aux inconnus : gagne d\'abord un peu d\'expérience.'}],[{label:'En route pour Corvus',fn:()=>qGo(5)}],actOf(4)))},
 5:{who:'nima',at:'corvus',lvl:3,label:'Gagner la confiance de Nima : 2 Reliques anciennes (Sanctuaire Corvus)',short:'2 Reliques pour Nima',need:{relic:2},
   run:()=>dialogue([{who:'nima',text:'Des reliques authentiques. Bien. (Elle déroule une carte jaunie.) Havre… Il y avait un huitième système. Lumen. Son portail a été scellé il y a quarante ans. Officiellement, une épidémie.'},
     {who:'nima',text:'Ada est venue ici il y a dix ans, avec ton colis. Elle cherchait Teo, le dernier pilote à avoir fait le voyage. Il vit à la Plate-forme Écume, à Thalassa.'},
     {who:'nima',text:'Tu sembles inquiet. Il y a autre chose ?'}],
     [{label:'Lui parler de Kael',sub:'Nima pourra mettre ses archives à l\'abri',fn:()=>{QF().warned=true;logE('Tu as prévenu Nima au sujet de Kael');talk('nima','Kael… Je vais cacher les archives au Camp des Fouilles. Merci de m\'avoir prévenue.',[{label:'Prends soin de toi',fn:()=>qGo(6)}],actOf(5));}},
      {label:'Garder ça pour toi',sub:'Moins de gens savent, mieux c\'est',ghost:true,fn:()=>{QF().warned=false;logE('Tu n\'as rien dit à Nima');qGo(6);}}],actOf(5))},
 6:{who:'teo',at:'thal_2',lvl:5,label:'Rapporter 2 Vins de Vesper au vieux Teo (Plate-forme Écume)',short:'2 Vins pour Teo',need:{wine:2},
   run:()=>dialogue([{who:'teo',text:'Ada t\'envoie ? Alors elle a fini par choisir. Assieds-toi, petit. (Il débouche une bouteille.)'},
     {who:'teo',text:'Lumen n\'a jamais été malade. Ils ont refusé d\'entrer dans le réseau, de payer les taxes de saut, de vendre leurs terres au Consortium. Alors on les a scellés, et on a raconté une épidémie.'},
     {who:'teo',text:'Ada savait que Kael finirait par la suivre. Elle a coupé le code en trois. Le premier morceau, tu l\'as. Le deuxième, elle l\'a confié à la Fraternité du Vide. Va voir Lys Ardent, au Puits Cendre.'}],[{label:'Trouver Lys Ardent',fn:()=>qGo(7)}],actOf(6))},
 7:{who:'lys',at:'ombra_1',label:'Rencontrer Lys Ardent au Puits Cendre (Ombra)',short:'Voir Lys Ardent',
   run:()=>{const k=P.disc.includes('veil');dialogue([{who:'lys',text:'Le colis d\'Ada. La Fraternité le garde depuis dix ans, ce bout de code. Mais rien n\'est gratuit, coursier.'},
     {who:'lys',text:`Quatre caisses de Stimulants à livrer au Repaire du Voile, notre refuge. ${k?'Tu connais le chemin.':'Voici les coordonnées : ne les vends à personne.'} Fais-le, et on parlera du code là-bas.`}],
     [{label:'Accepter la livraison',sub:'Il faut 4 places de soute',fn:()=>{if(!k)discover('veil','coordonnées de Lys');qGo(8);}}],actOf(7));}},
 8:{label:'Livrer 4 caisses de Stimulants au Repaire du Voile',mission:()=>({type:'smug',good:'stim',units:4,to:'veil',reward:2500}),done:()=>qGo(9,true)},
 9:{who:'lys',at:'veil',label:'Parler à Lys au Repaire du Voile',short:'Lys au Voile',
   run:()=>dialogue([{who:'lys',text:'Livraison faite. La Fraternité tient parole : voici le deuxième morceau du code.'},
     {who:'lys',text:'Un conseil : Kael a des yeux partout. Si tu veux notre protection, la Fraternité volera avec toi jusqu\'au bout. Mais la Guilde, elle, s\'en souviendra.'}],
     [{label:'Accepter la protection de la Fraternité',sub:'Fraternité +10, Guilde −5 · des alliés pour les combats à venir',fn:()=>{QF().frat=true;addFrep('free',10);addFrep('guild',-5);logE('Alliance avec la Fraternité du Vide');qAfter9();}},
      {label:'Refuser poliment',sub:'Tu restes seul maître de tes choix',ghost:true,fn:()=>{QF().frat=false;logE('Protection de la Fraternité refusée');qAfter9();}}],actOf(9))},
 10:{label:'Délivrer Nima : abattre le capitaine Sorel (Corvus)',mission:()=>({type:'bounty',zsys:'corvus',diff:3,target:'le capitaine Sorel',to:'corvus',reward:3000,killed:false,units:0}),
   done:()=>queueSheet(()=>dialogue([{who:'nima',text:'Ils ont brûlé la moitié des archives. Sans toi, j\'y passais aussi. (Elle reprend son souffle.) Mais j\'ai sauvé ceci : le dernier relevé de vol d\'Ada.'}],[{label:'Voir le relevé',fn:()=>qGo(11)}],actOf(10)))},
 11:{who:'nima',at:()=>QF().warned?'corvus_1':'corvus',lvl:7,label:()=>`Étudier le dernier relevé d'Ada avec Nima (${QF().warned?'Camp des Fouilles':'Sanctuaire Corvus'})`,short:'Le relevé d\'Ada',
   run:()=>dialogue([{who:'nima',text:'Le dernier relevé de vol d\'Ada. Son vaisseau s\'est éteint près de Kestrel. Personne n\'a jamais retrouvé l\'épave… parce que personne ne l\'a cherchée là où il fallait.'},
     {who:'nima',text:'Fouille la zone. Son journal de bord doit encore être à bord. Rapporte-le au Camp des Fouilles.'}],[{label:'Chercher l\'épave d\'Ada',fn:()=>qGo(12)}],actOf(11))},
 12:{label:'Retrouver l\'épave d\'Ada (Kestrel) et rapporter son journal au Camp des Fouilles',mission:()=>{const zc=zonePoint('kest'),a=rnd(0,6.28),r=rnd(40,150);return {type:'recup',stage:'search',zsys:'kest',zc,zr:180,box:[zc[0]+Math.cos(a)*r,zc[1],zc[2]+Math.sin(a)*r],units:1,to:'corvus_1',reward:1500,wreckName:'l\'épave d\'Ada'};},
   done:()=>queueSheet(()=>dialogue([{who:'ada',text:'(Journal de bord, dernière entrée.) « Le troisième morceau, je l\'ai gravé dans le cœur de mon moteur. Si quelqu\'un récupère ma carcasse, il aura la clé sans le savoir. Pardonne-moi. »'},
     {who:'nima',text:'Le moteur… Les ferrailleurs ont dépecé l\'épave il y a des années. Celui qui rachète tout ici, c\'est Rook.'}],[{label:'Voir Rook',fn:()=>qGo(13)}],actOf(12)))},
 13:{who:'rook',at:'corvus_1',label:'Récupérer le cœur du moteur d\'Ada auprès de Rook (Camp des Fouilles)',short:'Le moteur d\'Ada',
   run:()=>{const ch=[{label:'Payer 6 000 cr',dis:P.credits<6000,fn:()=>{P.credits-=6000;sfx.cash();logE('Cœur du moteur d\'Ada racheté à Rook');qGo(14);}}];
     if(QF().frat)ch.push({label:'Laisser Lys négocier',sub:'La Fraternité a des arguments',fn:()=>{logE('Lys convainc Rook de céder le moteur');talk('lys','Rook nous doit quelques services. Le moteur est à toi.',[{label:'Merci, Lys',fn:()=>qGo(14)}],actOf(13));}});
     ch.push({label:'Le menacer',sub:armRating()>=6?'Ton armement l\'impressionnera (Fraternité −5)':`Il faut un armement de 6 (toi : ${armRating()})`,dis:armRating()<6,ghost:true,fn:()=>{addFrep('free',-5);logE('Moteur d\'Ada obtenu sous la menace');qGo(14);}});
     dialogue([{who:'rook',text:'Un vieux cœur de moteur, gravé de partout ? Oui, je l\'ai. Pas à vendre. Enfin… tout est à vendre. 6 000 cr.'}],ch,actOf(13));}},
 14:{who:'brann',at:'ombra',label:'Faire extraire le dernier morceau du code par Brann : 4 Alliages, 3 Pièces détachées',short:'Le code complet',need:{alloy:4,parts:3},
   run:()=>dialogue([{who:'brann',text:'(Des heures plus tard.) Le voilà, le dernier morceau. Avec les deux autres, le code est complet : le portail mort de Corvus te répondra.'},
     {who:'brann',text:'Mauvaise nouvelle : le Consortium a posé un blocus devant Corvus. Le croiseur Vigilance contrôle tout ce qui passe. Il te faudra un vrai vaisseau.'}],
     [{label:'Briser le blocus',fn:()=>{discover('lumen','code complet');logE('Le code de Lumen est complet');qGo(15);}}],actOf(14))},
 15:{who:'teo',at:'thal_2',lvl:10,gate:true,label:'Préparer la percée avec Teo (Plate-forme Écume)',short:'Préparer la percée',
   run:()=>dialogue([{who:'teo',text:'Le Vigilance, hein ? Je l\'ai vu à l\'œuvre. Boucliers lourds, deux escortes. Tu as le vaisseau qu\'il faut, maintenant. Vas-y.'}],[{label:'Attaquer le blocus',fn:()=>qGo(16)}],actOf(15))},
 16:{label:'Briser le blocus de Corvus : abattre le croiseur Vigilance',mission:()=>({type:'bounty',zsys:'corvus',diff:QF().frat?3:4,esc:QF().frat?1:2,target:'le croiseur Vigilance',to:'corvus',reward:9000,killed:false,units:0}),
   done:()=>{radio('teo','Le blocus est tombé ! Le portail de Lumen est libre, petit.','Plate-forme Écume');qGo(17);}},
 17:{who:'sera',at:'lumen',label:'Rejoindre Lumen et apporter des vivres pour le siège : 8 Médicaments, 6 Pièces détachées',short:'Ravitailler Lumen',need:{med:8,parts:6},
   run:()=>dialogue([{who:'sera',text:'Ce colis… c\'est celui d\'Ada. Elle est venue ici il y a dix ans. Nous l\'avions suppliée de ne jamais révéler où nous étions.'},
     {who:'sera',text:'Merci pour les vivres. Mais Kael arrive, avec son vaisseau amiral, l\'Ascendant. Il veut Lumen, et la clé. Nos pilotes ne tiendront pas sans toi.'}],[{label:'Affronter Kael',fn:()=>qGo(18)}],actOf(17))},
 18:{label:'Défendre Lumen : abattre l\'Ascendant du Directeur Kael',mission:()=>({type:'bounty',zsys:'lumen',diff:5,esc:QF().frat?2:3,target:'Directeur Kael · l\'Ascendant',to:'lumen',reward:20000,killed:false,units:0}),
   done:()=>qGo(19)},
 19:{who:'sera',at:'lumen',label:'Décider du sort du colis avec Sera (Havre de Lumen)',short:'Le choix',
   run:()=>{const ch=[{label:'Livrer : ouvrir le portail à tous',sub:'Lumen rejoint le réseau, pour le meilleur et le pire',fn:()=>questEnd('livrer')},
       {label:'Garder le secret',sub:'Tu détruis la clé. Lumen reste ton refuge.',fn:()=>questEnd('garder')},
       {label:'Vendre la clé à Kael · 40 000 cr',sub:'Le Consortium exploitera Lumen',ghost:true,fn:()=>questEnd('vendre','kael')}];
     if(QF().frat)ch.splice(2,0,{label:'Confier Lumen à la Fraternité',sub:'Un refuge pour les pilotes sans pavillon, hors de portée de la Guilde',fn:()=>questEnd('frat')});
     dialogue([{who:'kael',text:'(Radio, depuis la capsule de sauvetage de l\'Ascendant.) Bien joué, coursier. Mais rien n\'est fini. Vends-moi la clé : 40 000 cr, et le Consortium oublie Lumen. Pour l\'instant.'},
       {who:'sera',text:'Ada a gardé cette clé toute sa vie, déchirée entre son code de coursière et notre volonté. « Un coursier livre toujours. » Elle t\'a laissé ce choix. Le sien, elle n\'a jamais réussi à le faire.'},
       {who:'sera',text:'Si tu ouvres le portail, nous aurons des médicaments, des pièces, le monde. Et ses marchés, ses dettes, ses compagnies. Que vas-tu faire du colis ?'}],ch,actOf(19));}},
};
function qStep(){return QS[P.q&&P.q.s];}
const qAt=q=>typeof q.at==='function'?q.at():q.at, qLabel=q=>typeof q.label==='function'?q.label():q.label;
function qGo(s,silent){P.q.s=s;P.q.ch=s;P.missions=P.missions.filter(m=>m.type!=='quest'&&!m.qs);const q=QS[s];if(!q)return;
  if(q.mission){const m=Object.assign({id:MID++,from:P.at,qs:s,notimer:true,time:0,left:0,label:q.label,short:q.label},q.mission());P.missions.push(m);}
  else P.missions.unshift({type:'quest',notimer:true,to:qAt(q),label:qLabel(q),short:q.short,need:q.need,lvl:q.lvl,reward:0,units:0,time:0,left:0,id:MID++,from:P.at,qs:s});
  if(!silent)toast(`${actOf(s)} · ${qLabel(q)}`,'good');logE(`Quête : ${qLabel(q)}`);if(state==='docked')renderDock();}
function setQuest(s){qGo(s,true);}
function qAfter9(){radio('kael','Coursier. Tu as quelque chose qui m\'appartient. Je suis patient… mais pas éternel.','Directeur Kael');
  if(QF().warned){toast('Nima a mis les archives à l\'abri au Camp des Fouilles','good');qGo(11);}
  else{radio('nima','Ils sont là ! Les hommes de Kael ont pris le Sanctuaire… un certain capitaine Sorel…','Sanctuaire Corvus');qGo(10);}}
function newGameIntro(){P.q={s:0,done:false,flags:{}};P.credits=5000;P.debt={amt:DEBT_START,inst:600,next:DEBT_PERIOD,missed:0};logE('Début de carrière à Station Halo');
  dialogue([{who:'ada',text:'Si tu lis ceci, c\'est que je ne suis pas rentrée. Mon vaisseau non plus, je le crains. Je te laisse 5 000 cr : de quoi t\'offrir un vieux coucou au garage de Halo. Commence petit, comme moi.'},
    {who:'ada',text:'Il reste un colis. Le seul que je n\'ai jamais livré. L\'adresse ne figure sur aucune carte. Ne l\'ouvre pas. Et ne le livre pas… pas encore. Commence par Brann, à la Forge Rouille. Il saura.'},
    {who:'marrow',text:'Touchant. Maintenant, les affaires : Ada m\'a emprunté 12 000 cr. La dette est à toi, maintenant. 600 cr toutes les douze minutes de vol. Je saurai où te trouver.'}],
    [{label:'Accepter l\'héritage… et la dette',fn:()=>{qGo(1,true);openGarage();toast('Choisis ton premier vaisseau au garage','good');}}],'Le Dernier Colis');}
function questArrive(m){const q=qStep();if(!q||!q.run)return;
  if(q.lvl&&pilotLvl()<q.lvl){talk(q.who,pick(['Tu n\'es pas encore prêt, petit. Reviens quand tu auras plus d\'heures de vol.','Pas maintenant. Gagne de l\'expérience, puis reviens me voir.'])+` (Niveau de pilote ${q.lvl} requis, tu es niveau ${pilotLvl()}.)`,[{label:'Compris'}],actOf(P.q.s));return;}
  if(q.need&&!Object.entries(q.need).every(([g,n])=>has(g,n))){talk(q.who,`Il me faut ${Object.entries(q.need).map(([g,n])=>`${n} ${G[g].name}`).join(' et ')}. Tu en as ${Object.entries(q.need).map(([g,n])=>Math.min(P.cargo[g]||0,n)+'/'+n).join(', ')}.`,[{label:'J\'y vais'}],actOf(P.q.s));return;}
  if(q.need)for(const g in q.need)take(g,q.need[g]);gainXp(40);q.run();}
function questMigrate(){const q=P.q;if(!q||q.s!=null)return;q.flags={};const map={0:0,1:1,2:2,3:5,4:6,5:6,6:17,7:19};q.s=q.done?19:(map[q.ch]!=null?map[q.ch]:1);if(!q.done&&q.s){P.missions=P.missions.filter(m=>m.type!=='quest');setQuest(q.s);}}
function questEnd(end,buyer){P.q.done=true;P.q.ending=end;P.missions=P.missions.filter(m=>m.type!=='quest'&&!m.qs);bump('quest');gainXp(200);
  let ep;
  if(end==='livrer'){S.lumen.hidden=false;addFrep('guild',10);P.credits+=3000;S.lumen.desc='Colonie rouverte au réseau. Marchés tout neufs, anciennes traditions.';
    ep=[{who:'sera',text:'Le portail s\'illumine, cette fois pour tout le monde. Les premiers cargos arrivent déjà. Nous verrons ce que le monde fera de nous.'},{who:'ada',text:'(Une dernière note, glissée sous le sceau.) « Si tu l\'as livré, c\'est que tu crois au réseau plus que moi. Tu as peut-être raison. »'}];}
  else if(end==='garder'){const it=rareItem('adaH',{title:'Cœur d\'Ada',maker:'Ada Solenn elle-même',owners:['Ada Solenn, la coursière légendaire'],famous:true});P.stash.push(it);
    ep=[{who:'sera',text:'Tu as brûlé la clé. Lumen reste à nous, et à toi. Tu seras toujours accueilli ici, à nos prix. Ada t\'a laissé ceci : le cœur de son ancien moteur, reforgé par Brann.'},{who:'ada',text:'(Une dernière note.) « Tu as choisi ce que je n\'ai pas su choisir. Merci. »'}];}
  else if(end==='frat'){addFrep('free',20);addFrep('guild',-15);P.credits+=8000;S.lumen.desc='Refuge de la Fraternité du Vide. On y entre sans pavillon, on en sort sans questions.';
    ep=[{who:'lys',text:'Lumen sous la protection de la Fraternité. Kael n\'osera plus approcher. Et tu auras toujours une place à notre table, coursier.'},{who:'ada',text:'(Une dernière note.) « Des hors-la-loi pour garder des gens libres. J\'aurais aimé y penser. »'}];}
  else{S.lumen.produces=['ore','water'];S.lumen.desc='Colonie minière du Consortium. Les anciens habitants sont partis.';CHARS.sera.st=null;P.credits+=40000;addFrep('guild',6);
    ep=[{who:'kael',text:'Excellent choix. Lumen sera exploitée d\'ici un an. Vos 40 000 cr sont sur votre compte. Le Consortium se souvient de ses amis.'},{who:'ada',text:'(Une dernière note.) « Si tu l\'as vendu, ne me cherche pas d\'excuses. Moi aussi, j\'y ai pensé. »'}];}
  sfx.cash();logE(`Le Dernier Colis : fin « ${({livrer:'Livrer',garder:'Garder le secret',frat:'La Fraternité',vendre:'Vendre'})[end]} »`);checkAch();
  dialogue(ep,[{label:'Fin de la quête · la partie continue',fn:()=>{if(state==='docked')renderDock();}}],'Épilogue');}
