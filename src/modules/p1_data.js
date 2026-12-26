
/* =====================================================================
   CARGO QUEST · COUCHE RPG
   Factions, créancière, équipage, traits, succès, carnet, modules,
   mécanos, plans, objets rares, livrées, quête « Le Dernier Colis »
   ===================================================================== */
const uid=()=>Math.random().toString(36).slice(2,9);
const has=(g,n)=>(P.cargo[g]||0)>=n;
const take=(g,n)=>{P.cargo[g]-=n;if(P.cargo[g]<=0)delete P.cargo[g];};
const catOf=id=>(SC[id]||SH()).cat;

/* ---------- icônes des nouvelles marchandises ---------- */
Object.assign(GI,{
  he3:ICO('<circle cx="20" cy="20" r="12" fill="#2d7bff" opacity=".35"/><circle cx="20" cy="20" r="5" fill="#5ff2d0"/><ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke="#5ff2d0" stroke-width="1.6"/><ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke="#5ff2d0" stroke-width="1.6" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke="#5ff2d0" stroke-width="1.6" transform="rotate(120 20 20)"/>'),
  relic:ICO('<path d="M10 33V15a10 10 0 0 1 20 0v18z" fill="#8a6aa8"/><path d="M10 33h20" stroke="#ff9b3d" stroke-width="2.4"/><circle cx="20" cy="17" r="4" fill="#ff9b3d"/><path d="M15 25h10M17 29h6" stroke="#e8d6ff" stroke-width="1.6"/>'),
  water:ICO('<path d="M20 5c6 9 10 14 10 19a10 10 0 0 1-20 0c0-5 4-10 10-19z" fill="#4fb8ff"/><path d="M15 25a5 5 0 0 0 5 5" stroke="#d8f1ff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  tools:ICO('<path d="M9 31 24 16" stroke="#9aa3ae" stroke-width="5" stroke-linecap="round"/><path d="M24 16a7 7 0 1 0 6-9l-4 4-3-1-1-3 4-4a7 7 0 0 0-2 13z" fill="#c9ced6"/><path d="M28 30l-7-7" stroke="#f2b632" stroke-width="4" stroke-linecap="round"/>'),
  textile:ICO('<path d="M8 10h20a4 4 0 0 1 4 4v14H12a4 4 0 0 1-4-4z" fill="#3fb6a8"/><path d="M8 16h24M8 22h24" stroke="#bff4ec" stroke-width="1.6"/><circle cx="12" cy="28" r="4" fill="#2a8277"/>'),
  alloy:ICO('<path d="M5 27l7-9h22l-7 9z" fill="#b8c1cc"/><path d="M5 27h22v5H5z" fill="#7e8794"/><path d="M27 27l7-9v5l-7 9z" fill="#5b636e"/><path d="M12 18h22" stroke="#ffffff" stroke-width="1.2" opacity=".6"/>'),
  parts:ICO('<circle cx="17" cy="20" r="8" fill="none" stroke="#c9ced6" stroke-width="4" stroke-dasharray="3.4 2.2"/><circle cx="17" cy="20" r="3" fill="#c9ced6"/><path d="M26 10h8v8h-8z" fill="#f2b632"/><path d="M26 25h7v7h-7z" fill="#7e8794"/>'),
  wine:ICO('<path d="M16 6h8v8c3 2 4 4 4 8v12H12V22c0-4 1-6 4-8z" fill="#5a1838"/><rect x="15" y="20" width="10" height="8" fill="#ffd36b"/><path d="M16 6h8" stroke="#c9a37c" stroke-width="3"/>'),
  data:ICO('<path d="M20 4 30 14 20 36 10 14z" fill="#7a5cff"/><path d="M10 14h20M20 4v32M15 9l5 27M25 9l-5 27" stroke="#d8ccff" stroke-width="1.2" fill="none"/>'),
  arms:ICO('<rect x="5" y="12" width="30" height="18" rx="2" fill="#3a3f48"/><path d="M5 18h30" stroke="#ff4d5e" stroke-width="2"/><path d="M11 24h14l3 3h-17z" fill="#9aa3ae"/><path d="M8 12V9h6v3M26 12V9h6v3" stroke="#3a3f48" stroke-width="2.4" fill="none"/>'),
  stim:ICO('<rect x="8" y="17" width="20" height="8" rx="2" fill="#e9ecef" transform="rotate(-35 18 21)"/><path d="M27 11l6-5M9 32l5-4" stroke="#b6ff1a" stroke-width="3" stroke-linecap="round"/><rect x="13" y="18" width="8" height="6" fill="#b6ff1a" transform="rotate(-35 18 21)"/>'),
  implant:ICO('<circle cx="20" cy="20" r="11" fill="#1d2230" stroke="#ff2b6a" stroke-width="2"/><path d="M14 20h4l2-5 3 10 2-5h3" stroke="#ff2b6a" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5" stroke="#8a5cff" stroke-width="2"/>'),
  quest:ICO('<rect x="8" y="12" width="24" height="18" rx="2" fill="#8b6b3c"/><path d="M8 18h24M20 12v18" stroke="#ffd36b" stroke-width="2"/><circle cx="20" cy="18" r="3.4" fill="#ff4d5e"/><path d="M14 6l6 6 6-6" stroke="#ffd36b" stroke-width="2" fill="none"/>'),
});

/* ---------- personnages ---------- */
const CHARS={
  ada:{name:'Ada Solenn',role:'Ta mentore, coursière légendaire',st:null,pal:{bg:'#3a2a12',skin:'#e7b98f',hair:'#d9d4cc',acc:'#ffd36b',style:2,extra:'scar'}},
  marrow:{name:'Ilse Marrow',role:'Armatrice · ta créancière',st:'prime',pal:{bg:'#2a0b2e',skin:'#f0c9a8',hair:'#1b1220',acc:'#ff2bd6',style:1,extra:'ear'}},
  kael:{name:'Directeur Kael',role:'Agent du Consortium',st:'prime',pal:{bg:'#0b1c2e',skin:'#c99a74',hair:'#2a2d33',acc:'#00f0ff',style:0,extra:'visor'}},
  brann:{name:'Brann',role:'Mécano de la Forge · expert moteurs et blindages',st:'ombra',pal:{bg:'#3a120a',skin:'#a86b47',hair:'#7a2b12',acc:'#ff7a1a',style:3,extra:'beard'}},
  ivo:{name:'Ivo Kask',role:'Mécano cryotechnicien · expert réservoirs et cabines',st:'kest',pal:{bg:'#07264a',skin:'#f3d6c2',hair:'#e9f6ff',acc:'#00e5ff',style:0,extra:'goggles'}},
  maelle:{name:'Maëlle Doré',role:'Mécanicienne d\'orfèvrerie · experte lasers et doubles fonds',st:'vesper',pal:{bg:'#0b3a2a',skin:'#8a5a3c',hair:'#121212',acc:'#b6ff1a',style:2,extra:'ear'}},
  nima:{name:'Nima',role:'Archiviste du Sanctuaire · déchiffre les plans',st:'corvus',pal:{bg:'#1a0630',skin:'#d9a988',hair:'#5a2b8a',acc:'#b04dff',style:1,extra:'mark'}},
  teo:{name:'Vieux Teo',role:'Pilote à la retraite',st:'thal_2',pal:{bg:'#061a3a',skin:'#c58f6a',hair:'#bfc6d1',acc:'#2d7bff',style:3,extra:'beard'}},
  sera:{name:'Sera',role:'Doyenne de Lumen',st:'lumen',pal:{bg:'#2a1a05',skin:'#e9c8a0',hair:'#f4efe6',acc:'#ffd36b',style:2,extra:'mark'}},
  vega:{name:'Odile Vega',role:'Antiquaire · achète et vend des pièces rares',st:'prime_2',pal:{bg:'#2a0b2e',skin:'#f6dcc8',hair:'#c0673f',acc:'#f2b632',style:1,extra:'goggles'}},
  rook:{name:'Rook',role:'Receleur · ne pose pas de questions',st:'corvus_1',pal:{bg:'#14151b',skin:'#7a5338',hair:'#0d0d10',acc:'#9aa3ae',style:0,extra:'scar'}},
  lys:{name:'Lys Ardent',role:'Contact de la Fraternité du Vide',st:'ombra_1',pal:{bg:'#12051f',skin:'#e2b28e',hair:'#ff2b6a',acc:'#8a5cff',style:2,extra:'scar'}},
};

/* portraits procéduraux, aplats façon cel shading */
function portrait(p,cls){
  {const k=typeof p==='string'?p:Object.keys(CHARS).find(k=>CHARS[k].pal===p);
   if(k&&typeof PXPORT!=='undefined'&&PXPORT[k])return `<span class="pt px ${cls||''}"><img src="${PXPORT[k]}" alt=""></span>`;}
  if(typeof p==='string')p=(CHARS[p]||{}).pal||{};
  const sk=p.skin||'#d9a988',hr=p.hair||'#222',ac=p.acc||'#f2b632',bg=p.bg||'#14151b',o='#0b0d13';
  const dk=c=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(v*0.72);return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('');};
  const hairs=[
    `<path d="M18 26c0-11 6-16 14-16s14 5 14 16c-3-5-8-7-14-7s-11 2-14 7z" fill="${hr}" stroke="${o}" stroke-width="1.4"/>`,
    `<path d="M16 34c-1-15 5-24 16-24s17 9 16 24c-2-7-3-12-4-14-4 3-10 4-17 2-4 2-7 6-11 12z" fill="${hr}" stroke="${o}" stroke-width="1.4"/><path d="M15 34c0 8 1 14 3 18h6c-3-6-4-12-4-18z" fill="${hr}" stroke="${o}" stroke-width="1.2"/>`,
    `<path d="M17 28c-1-12 6-18 15-18s16 6 15 18c-2-4-4-6-6-7l-2 4-3-5-4 5-3-5-3 5-2-4c-3 1-5 3-7 7z" fill="${hr}" stroke="${o}" stroke-width="1.4"/>`,
    `<path d="M19 24c1-8 6-12 13-12s12 4 13 12c-4-3-8-4-13-4s-9 1-13 4z" fill="${hr}" stroke="${o}" stroke-width="1.4"/>`];
  const ex={scar:`<path d="M38 27l4 9" stroke="${dk(sk)}" stroke-width="1.6"/>`,ear:`<circle cx="45.5" cy="37" r="1.8" fill="${ac}"/>`,
    visor:`<rect x="21" y="27" width="22" height="6" rx="2" fill="${ac}" opacity=".85" stroke="${o}" stroke-width="1.2"/>`,
    beard:`<path d="M22 38c2 9 6 12 10 12s8-3 10-12c-3 3-6 4-10 4s-7-1-10-4z" fill="${hr}" stroke="${o}" stroke-width="1.2"/>`,
    goggles:`<path d="M19 21h26" stroke="${o}" stroke-width="2"/><circle cx="26" cy="21" r="3.6" fill="${ac}" stroke="${o}" stroke-width="1.2"/><circle cx="38" cy="21" r="3.6" fill="${ac}" stroke="${o}" stroke-width="1.2"/>`,
    mark:`<path d="M32 18v5" stroke="${ac}" stroke-width="2" stroke-linecap="round"/>`};
  const eyes=p.extra==='visor'?'':`<rect x="25" y="29" width="3.4" height="2.6" fill="${o}"/><rect x="35.6" y="29" width="3.4" height="2.6" fill="${o}"/>`;
  return `<span class="pt ${cls||''}"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${bg}"/><circle cx="50" cy="12" r="18" fill="${ac}" opacity=".12"/>
  <path d="M8 64c2-12 11-17 24-17s22 5 24 17z" fill="${ac}" stroke="${o}" stroke-width="1.4"/><path d="M24 64l8-12 8 12" fill="${dk(ac)}"/>
  <path d="M27 42h10v8H27z" fill="${dk(sk)}"/><ellipse cx="32" cy="31" rx="12.5" ry="14" fill="${sk}" stroke="${o}" stroke-width="1.4"/>
  <path d="M32 30v6h-2" stroke="${dk(sk)}" stroke-width="1.2" fill="none"/>${eyes}<path d="M28 40c2.5 1.4 5.5 1.4 8 0" stroke="${o}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  ${hairs[(p.style||0)%4]}${ex[p.extra]||''}</svg></span>`;
}
function randPal(seed){let h=0;for(const c of String(seed))h=(h*31+c.charCodeAt(0))|0;const r=()=>{h=(h*1103515245+12345)|0;return ((h>>>8)&0xffff)/0xffff;};
  const skins=['#f3d6c2','#e7b98f','#c99a74','#a86b47','#7a5338','#5a3a25'],hairs=['#121212','#3a2416','#7a2b12','#d9d4cc','#ff2b6a','#2d7bff','#e9c07a','#5a2b8a'],accs=['#00f0ff','#ff2bd6','#f2b632','#b6ff1a','#ff7a1a','#7f8cff'],bgs=['#14151b','#0b1c2e','#1a0630','#3a120a','#0b3a2a','#2a1a05'];
  const ex=[null,'scar','ear','goggles','beard','mark',null];
  return {skin:skins[Math.floor(r()*6)],hair:hairs[Math.floor(r()*8)],acc:accs[Math.floor(r()*6)],bg:bgs[Math.floor(r()*6)],style:Math.floor(r()*4),extra:ex[Math.floor(r()*7)]};}

/* ---------- factions ---------- */
const FACT={guild:{name:'Guilde Marchande',col:'#f2b632',desc:'Les comptoirs, les douanes et les grands contrats.'},
  mine:{name:'Compagnie Orion',col:'#ff7a1a',desc:'Mines, forges et chantiers lourds.'},
  free:{name:'Fraternité du Vide',col:'#8a5cff',desc:'Contrebandiers et pilotes sans pavillon.'}};
const SYSF={prime:'guild',vesper:'guild',thal:'guild',kest:'mine',ombra:'mine',corvus:'free',veil:'free',lumen:null,sablier:'free',aval:'free'};
const frepOf=f=>(P.frep&&P.frep[f])||0;
const FLV=['Hostile','Neutre','Allié','Honoré'];
const frepLvl=f=>{const r=frepOf(f);return r<=-25?0:r<15?1:r<40?2:3;};
function addFrep(f,n){if(!f||!n)return;const b=frepLvl(f);P.frep[f]=clamp(frepOf(f)+n,-100,100);const a=frepLvl(f);if(a!==b)toast(`${FACT[f].name} : ${FLV[a]}`,a>b?'good':'bad');}
const sysF=sid=>SYSF[sid]||null;

/* ---------- équipage ---------- */
const ROLES={
  medic:{name:'Médecin',fx:'Les passagers perdent 40 % moins vite leur satisfaction',likes:['distress','free'],hates:['captive','smug']},
  mech:{name:'Mécanicienne',fx:'Répare la coque en vol, usure −30 %',likes:['revision','wreck'],hates:['tow']},
  trader:{name:'Négociant',fx:'Achats −4 %, ventes +4 %',likes:['trade','deliv'],hates:['free','fine']},
  nav:{name:'Navigatrice',fx:'Chaque saut coûte 2 de carburant en moins',likes:['jump','discover'],hates:['late']},
  gunner:{name:'Artilleur',fx:'Tirs 25 % plus puissants',likes:['kill'],hates:['pay']},
  smug:{name:'Passeuse',fx:'Risque de scan douanier −10 points',likes:['smug','scan_ok'],hates:['fine','free']},
};
const CREW_NAMES=['Jun Arkady','Mina Sol','Ezra Pell','Talia Voss','Kofi Brand','Noor Halim','Rafe Calder','Ines Moreau','Oskar Lind','Zia Qorin','Pavel Rusk','Lena Ostrova','Amadou Keita','Yara Fenn','Hugo Brisk','Saskia Merl'];
const crewMax=()=>(({Coursier:1,Polyvalent:2,Cargo:2,Passagers:3})[SH().cat]||1)+(SH().r>=3?1:0);
const crewHas=r=>(P.crew||[]).some(c=>c.role===r);
function makeRecruit(role,origin){const name=pick(CREW_NAMES.filter(n=>!(P.crew||[]).some(c=>c.name===n)));return {id:uid(),name,role:role||pick(Object.keys(ROLES)),morale:70,pal:randPal(name+Math.random()),origin:origin||'Ancienne passagère'};}
function crewReact(tag,k){k=k||1;for(const c of P.crew||[]){const r=ROLES[c.role];if(r.likes.includes(tag))c.morale=Math.min(100,c.morale+5*k);if(r.hates.includes(tag)){c.morale=Math.max(0,c.morale-12*k);if(c.morale<35&&!c.warned){c.warned=true;radio({name:c.name,pal:c.pal},pick(['Je n\'ai pas signé pour ça.','On en reparlera à quai.','Encore une comme ça et je descends.']));}}}}

/* ---------- traits du pilote (forgés par les actes) ---------- */
const st=k=>(P.stats&&P.stats[k])||0;
function bump(k,n){P.stats[k]=(P.stats[k]||0)+(n||1);}
const TRAITS=[
  {id:'sangfroid',name:'Sang-froid',need:()=>st('smugOK')>=5,how:'5 contrebandes livrées',pro:'Risque de scan douanier −8 points',con:'Réputation gagnée dans les systèmes à douane stricte −25 %'},
  {id:'ponctuel',name:'Réputation de ponctualité',need:()=>st('early')>=8,how:'8 livraisons très en avance',pro:'Primes de livraison +10 %',con:'Un retard coûte 60 % de la prime au lieu de 50 %'},
  {id:'hote',name:'Hôte attentionné',need:()=>st('paxOK')>=10,how:'10 groupes de passagers satisfaits',pro:'Primes passagers +10 %, satisfaction plus stable',con:'Approvisionnements −5 %'},
  {id:'samaritain',name:'Bon Samaritain',need:()=>st('helped')>=3,how:'3 vaisseaux en détresse aidés',pro:'Récompenses de détresse +50 %',con:'Les signaux de détresse te trouvent plus souvent'},
  {id:'longcours',name:'Coursier au long cours',need:()=>st('jumps')>=40,how:'40 sauts',pro:'Chaque saut coûte 1 de carburant en moins',con:'Le boost consomme 10 % de plus'},
  {id:'baroudeur',name:'Baroudeur',need:()=>st('kills')>=5,how:'5 pirates abattus',pro:'Tirs 10 % plus puissants',con:'Les pirates te cherchent un peu plus'},
  {id:'scrupules',name:'Sans scrupules',need:()=>st('captiveDel')>=1,how:'Livrer une cargaison humaine',pro:'Missions illégales +15 %',con:'Les passagers embarquent méfiants (satisfaction 90 %)'},
  {id:'liberateur',name:'Libérateur',need:()=>st('freed')>=1,how:'Libérer une cargaison humaine',pro:'Réputation gagnée +10 % partout',con:'Missions de la Fraternité −10 %'},
];
const hasT=id=>{const t=TRAITS.find(x=>x.id===id);return !!t&&t.need();};
function checkTraits(){for(const t of TRAITS)if(t.need()&&!P.traitsSeen.includes(t.id)){P.traitsSeen.push(t.id);logE(`Nouveau trait : ${t.name}`);toast(`Trait gagné : ${t.name} — ${t.pro}`,'good');}}

/* ---------- succès ---------- */
const ACH=[
  {id:'first',name:'Premier colis',desc:'Terminer une première livraison',c:()=>st('deliv')>=1},
  {id:'deliv25',name:'Routier des étoiles',desc:'25 livraisons terminées',c:()=>st('deliv')>=25},
  {id:'rich',name:'Coffres pleins',desc:'Avoir 20 000 cr en poche',c:()=>P.credits>=20000},
  {id:'visit',name:'Tour de la galaxie',desc:'Visiter les six systèmes connus',c:()=>['prime','kest','ombra','vesper','thal','corvus'].every(s=>(P.stats.vis||[]).includes(s))},
  {id:'hidden',name:'Hors des cartes',desc:'Découvrir un système caché',c:()=>(P.disc||[]).length>0},
  {id:'pax10',name:'Délicatesse',desc:'10 groupes de passagers satisfaits',c:()=>st('paxOK')>=10},
  {id:'smug10',name:'Passe-muraille',desc:'10 contrebandes livrées',c:()=>st('smugOK')>=10},
  {id:'savior',name:'Ange gardien',desc:'Aider 5 vaisseaux en détresse',c:()=>st('helped')>=5},
  {id:'freed',name:'Briseur de chaînes',desc:'Libérer une cargaison humaine',c:()=>st('freed')>=1},
  {id:'crew',name:'Équipage au complet',desc:'Avoir 3 membres d\'équipage',c:()=>(P.crew||[]).length>=3},
  {id:'debt',name:'Libre',desc:'Rembourser Ilse Marrow',c:()=>P.camp!=='esp'&&P.debt&&P.debt.amt<=0},
  {id:'mech',name:'Client fidèle',desc:'Atteindre le niveau 3 chez un mécano',c:()=>Object.values(P.mech||{}).some(m=>m.xp>=4)},
  {id:'plan',name:'Archéologue',desc:'Faire déchiffrer un plan',c:()=>(P.plans||[]).length>=1},
  {id:'rare3',name:'Collectionneur',desc:'Posséder 3 pièces rares',c:()=>allItems().filter(x=>x.rare).length>=3},
  {id:'express',name:'Fusée',desc:'5 bonus express',c:()=>st('expBonus')>=5},
  {id:'jumps',name:'Grand voyageur',desc:'100 sauts',c:()=>st('jumps')>=100},
  {id:'epic',name:'Haut de gamme',desc:'Piloter un vaisseau épique',c:()=>SH().r>=3},
  {id:'legend',name:'Légende',desc:'Piloter un vaisseau légendaire',c:()=>SH().r>=4},
  {id:'contract',name:'Contrat honoré',desc:'Livrer 5 contrats exigeants',c:()=>st('contracts')>=5},
  {id:'quest',name:'Le Dernier Colis',desc:'Terminer la quête de ta mentore',c:()=>P.camp!=='esp'&&P.q&&P.q.done},
  {id:'horscartes',name:'Agent du Cadastre',desc:'Terminer la campagne Hors des cartes',c:()=>P.camp==='esp'&&P.q&&P.q.done},
  {id:'pas',name:'Le Pas',desc:'Réunir les cinq composants du Pas',c:()=>P.esp&&P.esp.pasOn},
];
function checkAch(){for(const a of ACH)if(!P.ach.includes(a.id)&&a.c()){P.ach.push(a.id);logE(`Succès : ${a.name}`);toast(`Succès débloqué : ${a.name}`,'good');sfx.ok();}}

/* ---------- carnet de bord ---------- */
function logE(text){P.log.unshift({t:Math.round(flightClock),s:P.sys,text});if(P.log.length>120)P.log.length=120;}
