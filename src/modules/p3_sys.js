
/* ---------- état du joueur ---------- */
function ensureP(){const d={disc:[],frep:{guild:0,mine:0,free:0},debt:null,crew:[],stats:{},ach:[],log:[],discr:50,wear:0,stash:[],mech:{},frags:{},plans:[],notes:{},pins:{},met:[],routes:{},q:null,livery:'orig',trailCol:'auto',layers:{routes:1,chars:1},plan:null,coords:{veil:0},sold:{},traitsSeen:[],lastLink:null,pend:[],seenEv:[]};
  for(const k in d)if(P[k]==null)P[k]=d[k];P.stats.vis=P.stats.vis||[];migrateUp();syncDisc();questMigrate();applyWorld();}
function applyWorld(){const e=P.q&&P.q.ending;if(e==='livrer'){S.lumen.hidden=false;S.lumen.desc='Colonie rouverte au réseau. Marchés tout neufs, anciennes traditions.';}
  if(e==='vendre'){S.lumen.produces=['ore','water'];S.lumen.desc='Colonie minière du Consortium. Les anciens habitants sont partis.';CHARS.sera.st=null;}if(P.sold&&P.sold.kael)S.veil.danger=0.6;if(e==='frat')S.lumen.desc='Refuge de la Fraternité du Vide. On y entre sans pavillon, on en sort sans questions.';}
function syncDisc(){DISC.clear();for(const id of P.disc||[])DISC.add(id);refreshNb();}
function discover(sid,why){if(P.disc.includes(sid))return;P.disc.push(sid);gainXp(80);syncDisc();logE(`Système découvert : ${S[sid].name}${why?' ('+why+')':''}`);toast(`Nouveau système sur la carte : ${S[sid].name}`,'good');sfx.ok();crewReact('discover');checkAch();
  if(P.sys&&S[P.sys].allNb.includes(sid)){if(state==='fly')loadSystemKeep();else if(state==='docked'){loadSystem(P.sys);placeDocked();}}}
function loadSystemKeep(){const pos=ship.position.clone(),q=ship.quaternion.clone();loadSystem(P.sys);ship.position.copy(pos);ship.quaternion.copy(q);}

/* ---------- radio en vol ---------- */
const radioQ=[];let radioOn=false;
function radio(who,text,tag){radioQ.push({who,text,tag});if(!radioOn)nextRadio();}
function nextRadio(){const r=radioQ.shift();const el=$('#radio');if(!r){radioOn=false;el.classList.add('hidden');return;}radioOn=true;
  const w=typeof r.who==='string'?{name:CHARS[r.who].name,pal:CHARS[r.who].pal}:r.who;
  el.innerHTML=`${portrait(w.pal,'s')}<div><small>${esc(r.tag||'Radio')}</small><b>${esc(w.name)}</b><span>${esc(r.text)}</span></div>`;el.classList.remove('hidden');sfx.ui();
  setTimeout(nextRadio,Math.min(11000,3800+r.text.length*45));}

/* ---------- dialogues avec portraits (fiche) ---------- */
let DLG=null;const sheetQ=[];
function queueSheet(fn){if(sheetOpen)sheetQ.push(fn);else fn();}
const _closeSheet=closeSheet;
closeSheet=function(){_closeSheet();setTimeout(()=>{if(!sheetOpen&&sheetQ.length)sheetQ.shift()();},90);};
function dialogue(pages,choices,tag){DLG={pages,choices:choices||[{label:'Fermer'}],i:0,tag};renderDlg();}
function talk(who,text,choices,tag){dialogue([{who,text}],choices,tag);}
function renderDlg(){const d=DLG,p=d.pages[d.i],last=d.i>=d.pages.length-1;const w=typeof p.who==='string'?{name:CHARS[p.who].name,role:CHARS[p.who].role,pal:CHARS[p.who].pal}:p.who;
  if(typeof p.who==='string'&&!P.met.includes(p.who)&&CHARS[p.who].st)P.met.push(p.who);
  showSheet(`<header><span class="tag t-quest">${esc(d.tag||'Dialogue')}</span></header><div class="dlg">${portrait(w.pal,'l')}<div class="who"><b>${esc(w.name)}</b><small>${esc(w.role||'')}</small><p class="say">${esc(p.text)}</p>${d.pages.length>1?`<span class="pg">${d.i+1}/${d.pages.length}</span>`:''}</div></div>
  <footer>${last?`<div class="choices" style="width:100%">${d.choices.map((c,i)=>`<button class="btn ${c.ghost?'ghost':''}" data-act="x-dlg" data-i="${i}" ${c.dis?'disabled':''}>${esc(c.label)}${c.sub?`<small>${esc(c.sub)}</small>`:''}</button>`).join('')}</div>`:`<span></span><button class="btn" data-act="x-dnext">Suivant</button>`}</footer>`);}
function dlgPick(i){const c=DLG.choices[i];DLG=null;closeSheet();if(c&&c.fn)setTimeout(c.fn,20);}

/* ---------- ondes économiques : les nouvelles voyagent de portail en portail ---------- */
const WAVE_T=70;
const evReached=(e,sid)=>e.t0==null||(flightClock-e.t0)>=dist(e.sys,sid)*waveT();
const evKnown=e=>evReached(e,P.sys);
function onEventSpawn(e){if(evKnown(e)){e.heard=true;toast('Infos galactiques · '+e.text);sfx.alert();}}
function waveMul(sid,g){let m=1;for(const e of EVENTS){if(e.sys===sid||!evReached(e,sid))continue;const h=Math.max(1,dist(sid,e.sys));if(h>3)continue;
  if(e.type==='penurie'&&e.good===g)m*=1+0.3/h;if(e.type==='fete'&&(g==='lux'||g==='food'||g==='wine'))m*=1+0.18/h;if(e.type==='greve'&&S[e.sys].produces.includes(g))m*=1+0.15/h;}return m;}

/* ---------- douane ---------- */
const illegalUnits=()=>Object.entries(P.cargo).reduce((a,[g,n])=>a+(G[g].illegal?n:0),0);
function customsCheck(){const s=S[P.sys],ctl=evActive('controle',P.sys),rel=evActive('relache',P.sys);
  const hotM=P.missions.filter(m=>m.type==='smug'||m.type==='arr'||m.type==='captive'||m.hot||(m.secret==='captive'));
  const stolen=allItems().filter(x=>x.rare&&x.rare.stolen);
  if(!((s.strict||ctl)&&!rel&&(illegalUnits()||hotM.length||stolen.length)))return;
  let ch=0.45-modStat('stealth')-(SH().scan||0)-0.08*repLvl(P.sys)+(ctl?0.3:0);if(frepLvl('guild')===0&&sysF(P.sys)==='guild')ch+=0.15;ch=Math.max(0.03,ch);
  if(Math.random()<ch){const n=illegalUnits();for(const g in P.cargo)if(G[g].illegal)delete P.cargo[g];
    const cap=hotM.filter(m=>m.type==='captive'||m.secret==='captive');P.missions=P.missions.filter(m=>!hotM.includes(m));
    let fine=FINE+n*20+cap.length*1200;P.credits=Math.max(0,P.credits-fine);addRep(P.sys,-8-cap.length*10);addFrep('guild',-3-cap.length*8);
    P.mods=P.mods.filter(x=>!(x.rare&&x.rare.stolen));P.stash=P.stash.filter(x=>!(x.rare&&x.rare.stolen));afterModsChange();
    const parts=[n?`${n} marchandise${n>1?'s':''} illégale${n>1?'s':''}`:'',hotM.length-cap.length?`${hotM.length-cap.length} mission${hotM.length-cap.length>1?'s':''} perdue${hotM.length-cap.length>1?'s':''}`:'',cap.length?'des personnes enfermées dans ta soute (libérées par la douane)':'',stolen.length?`${stolen.length} pièce${stolen.length>1?'s':''} volée${stolen.length>1?'s':''}`:''].filter(Boolean).join(', ');
    dockMsgs.push({bad:true,text:`Scan douanier : saisie de ${parts}. Amende de ${fmt(fine)} cr.`});sfx.alert();crewReact('fine');bump('caught');logE(`Pris à la douane de ${s.name} (${fmt(fine)} cr d'amende)`);}
  else{dockMsgs.push({good:true,text:'Scan douanier passé sans rien trouver.'});crewReact('scan_ok');bump('scanOK');}}

/* ---------- créancière : Ilse Marrow ---------- */
const DEBT_START=12000,DEBT_PERIOD=720;
function debtActive(){return P.debt&&P.debt.amt>0;}
function debtDue(){return debtActive()&&flightClock>=P.debt.next;}
function payDebt(n){n=Math.min(n,P.credits,P.debt.amt);if(n<=0)return;P.credits-=n;P.debt.amt-=n;sfx.cash();logE(`Remboursement à Marrow : ${fmt(n)} cr (reste ${fmt(P.debt.amt)})`);
  if(P.debt.amt<=0){P.debt.amt=0;queueSheet(debtFreed);}checkAch();}
function payInstallment(){const d=P.debt,n=Math.min(d.inst,d.amt);if(P.credits<n)return;payDebt(n);d.next=flightClock+DEBT_PERIOD;d.missed=0;d.recov=false;toast('Échéance réglée. Marrow est satisfaite… pour l\'instant.','good');if(state==='docked')renderDock();}
function debtScene(){const d=P.debt,n=Math.min(d.inst,d.amt);const lines=['Échéance, coursier. Je ne suis pas une œuvre de charité.','Le temps, c\'est de l\'argent. Le tien, en l\'occurrence.','Tu voles avec mon capital. Je veux mon dû.'];
  const ch=[{label:`Payer l'échéance · ${fmt(n)} cr`,dis:P.credits<n,fn:payInstallment}];
  if(!d.arr&&d.missed<3)ch.push({label:'Demander un arrangement',sub:'Une « petite livraison » pour elle, et l\'échéance est reportée',fn:debtArrangement});
  ch.push({label:'Ne pas payer',sub:d.missed>=1?'Elle va perdre patience : intérêts et recouvreurs':'Intérêts de 8 % sur la dette',ghost:true,fn:debtMiss});
  talk('marrow',`${pick(lines)} Tu me dois encore ${fmt(d.amt)} cr. L'échéance est de ${fmt(n)} cr.`,ch,'Créancière');}
function debtMiss(){const d=P.debt;d.missed++;d.amt=Math.round(d.amt*1.08);d.next=flightClock+DEBT_PERIOD*0.6;logE(`Échéance manquée (${d.missed})`);
  if(d.missed>=2){d.recov=true;toast('Marrow envoie ses recouvreurs…','bad');}
  if(d.missed>=3&&P.at==='prime'){const s=Math.round(P.credits*0.25);P.credits-=s;d.amt=Math.max(0,d.amt-s);toast(`Marrow saisit ${fmt(s)} cr sur ton compte`,'bad');}
  if(state==='docked')renderDock();}
function debtArrangement(){const d=P.debt;const st=ST['ombra_1'];
  const m={type:'arr',good:'arms',units:4,to:st.id,from:P.at,reward:0,time:520,id:MID++,arr:true};m.left=m.time;
  if(freeCargo()<4){toast('Il te faut 4 places libres en soute pour son arrangement','bad');return;}
  P.missions.push(m);P.tracked=m.id;d.arr=m.id;d.next=flightClock+DEBT_PERIOD;
  talk('marrow','Quatre caisses. Ne les ouvre pas, ne les montre à personne, et dépose-les au Puits Cendre. Fais-le, et je retire 1 500 cr de ta dette.',[{label:'Compris'}],'Arrangement');renderDock();}
function debtFreed(){logE('Dette envers Ilse Marrow remboursée');
  talk('marrow','Remboursé jusqu\'au dernier crédit. Je l\'avoue, je ne pariais pas sur toi. J\'ai une proposition : deviens mon associé. Mes contrats passent par toi, tu touches un bonus sur chaque livraison.',
    [{label:'Devenir associé',sub:'+5 % sur toutes les primes, Marrow te confie ses affaires',fn:()=>{P.debt.partner=true;logE('Associé d\'Ilse Marrow');toast('Associé de Marrow : +5 % sur les primes','good');}},
     {label:'Refuser poliment',sub:'Elle t\'offre 1 500 cr pour solde de tout compte',ghost:true,fn:()=>{P.credits+=1500;sfx.cash();logE('Proposition de Marrow refusée');}}],'Créancière');}

/* ---------- cargaisons humaines ---------- */
function revealCaptive(m,how){m.secret=null;m.type='captive';m.hot=true;bump('revealed');
  const nearest=SYS.filter(s=>known(s.id)&&s.strict).sort((a,b)=>dist(P.sys,a.id)-dist(P.sys,b.id))[0];
  queueSheet(()=>dialogue([{who:{name:'Ta soute',role:'Conteneurs « scellés, pas de questions »',pal:{bg:'#14151b',skin:'#7a5338',hair:'#0d0d10',acc:'#ff4d5e',style:3}},text:how+` Dans les conteneurs, il y a ${m.units*3} personnes, entassées et terrifiées. Ce n'était pas des marchandises.`}],
    [{label:'Livrer quand même',sub:`${fmt(m.reward)} cr, la Fraternité sera contente. Ton équipage s'en souviendra.`,fn:()=>{m.reward=r10(m.reward*1.2);logE('Choix : livrer la cargaison humaine');if(state==='docked')renderDock();}},
     {label:`Les libérer et les déposer à ${nearest.station}`,sub:'Aucune prime. La Guilde et les stations sauront ce que tu as fait.',fn:()=>freeCaptives(m,nearest.id)}],'Dilemme'));}
function freeCaptives(m,to){Object.assign(m,{type:'pax',freed:true,pax:0,sat:100,to,reward:0,time:900,left:900,hot:false,secret:null});m.notimer=false;logE('Choix : libérer la cargaison humaine');crewReact('free',1.2);toast(`Cap sur ${stName(to)} pour les mettre en sécurité`,'good');P.tracked=m.id;if(state==='docked')renderDock();}

/* ---------- ouvrir les colis (discrétion) ---------- */
function openParcels(id){const m=P.missions.find(x=>x.id===id);if(!m||m.opened)return;m.opened=true;P.discr=Math.max(0,P.discr-8);bump('opened');
  if(m.secret==='captive'){revealCaptive(m,'Tu forces le premier conteneur.');return;}
  const r=Math.random();let txt,ch=[{label:'Refermer et livrer'}];
  if(r<0.5)txt=pick(['Des pièces détachées soigneusement emballées. Rien d\'intéressant.','Des lettres manuscrites et des photos de famille.','Des semences en capsules, étiquetées en langue ancienne.','Du matériel médical, rien d\'illégal.']);
  else if(r<0.68){txt='Sous une fausse paroi : des Stimulants. Si la douane scanne ta soute à l\'arrivée, c\'est pour toi.';m.hot=true;}
  else if(r<0.86){txt='Des documents chiffrés. En les parcourant, tu reconnais un relevé de navigation.';if(!P.disc.includes('veil')&&Math.random()<0.6)addCoord('des documents');else addFrag(null,'des documents');}
  else{const it=rareItem(pick(RARE_POOL),{stolen:true});txt=`Une pièce de vaisseau rare : ${MODS[it.id].name}, gravée « ${it.rare.title} ». Personne ne saurait qu'elle a disparu… sauf le destinataire.`;
    ch=[{label:'Refermer et livrer',sub:'Tu restes honnête'},{label:'La garder',sub:'Pièce volée. Le destinataire paiera 60 % de moins et ta discrétion chute.',ghost:true,fn:()=>{P.stash.push(it);m.pilfered=true;P.discr=Math.max(0,P.discr-15);logE(`Pièce volée dans un colis : ${itemName(it)}`);renderDock();}}];}
  queueSheet(()=>dialogue([{who:{name:'Colis ouverts',role:'Discrétion −8',pal:{bg:'#2a1a05',skin:'#c08a4a',hair:'#7d5526',acc:'#f2b632',style:3}},text:txt}],ch,'Discrétion'));renderDock();}

/* ---------- coordonnées du Voile ---------- */
function addCoord(why){if(P.disc.includes('veil'))return;P.coords.veil=Math.min(3,(P.coords.veil||0)+1);toast(`Coordonnées partielles d'un système caché (${P.coords.veil}/3)${why?' · '+why:''}`,'good');logE(`Coordonnées du système caché : ${P.coords.veil}/3`);
  if(P.coords.veil>=3){discover('veil','coordonnées recoupées');radio({name:'Ordinateur de bord',pal:{bg:'#0b1c2e',skin:'#9aa3ae',hair:'#2a2d33',acc:'#00f0ff',style:0,extra:'visor'}},'Les trois relevés concordent. Un portail inconnu entre Ombra et Thalassa : Le Voile.','Navigation');}}


/* ---------- quête principale : Le Dernier Colis (3 actes, 19 étapes) ---------- */
const QACT={1:'Acte I · L\'héritage',5:'Acte I · L\'héritage',6:'Acte II · La traque',14:'Acte II · La traque',15:'Acte III · Lumen'};
var actOf=s=>s<=5?'Acte I · L\'héritage':s<=14?'Acte II · La traque':'Acte III · Lumen';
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
    [{label:'Accepter l\'héritage… et la dette',fn:()=>{qGo(1,true);openGarage();if(P.garage)toast('Choisis ton premier vaisseau au garage','good');}}],'Le Dernier Colis');}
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

/* ---------- recrutement ---------- */
function offerRecruit(origin,role){if((P.crew||[]).length>=crewMax())return;const r=makeRecruit(role,origin);
  queueSheet(()=>dialogue([{who:{name:r.name,role:ROLES[r.role].name+' · '+origin,pal:r.pal},text:pick(['J\'ai vu comment tu pilotes. Tu cherches quelqu\'un à bord ?','Je n\'ai nulle part où aller. Mais je sais me rendre utile.','Si tu as une couchette, j\'ai des compétences.'])+` (${ROLES[r.role].fx}.)`}],
    [{label:`Engager ${r.name}`,sub:`${ROLES[r.role].name} · aime : ${ROLES[r.role].likes.map(likeTxt).join(', ')} · déteste : ${ROLES[r.role].hates.map(likeTxt).join(', ')}`,fn:()=>{P.crew.push(r);logE(`${r.name} rejoint l'équipage (${ROLES[r.role].name})`);toast(`${r.name} rejoint l'équipage`,'good');checkAch();if(state==='docked')renderDock();}},{label:'Pas maintenant',ghost:true}],'Recrutement'));}
const LIKE={distress:'aider les vaisseaux en détresse',free:'libérer des captifs',captive:'les cargaisons humaines',smug:'la contrebande',revision:'les révisions',wreck:'fouiller les épaves',tow:'les remorquages',trade:'le commerce',deliv:'les livraisons',fine:'les amendes',jump:'les longs voyages',discover:'les découvertes',late:'les retards',kill:'abattre des pirates',pay:'payer les pirates',scan_ok:'passer la douane'};
const likeTxt=k=>LIKE[k]||k;
