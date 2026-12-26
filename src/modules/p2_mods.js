
/* ---------- modules : 11 catégories, ~10 options chacune ---------- */
const FX='Coursier',FC='Cargo',FP='Passagers',FV='Polyvalent',ALL=[FX,FC,FP,FV];
const MODS={};
function MD(id,ic,name,fx,sz,price,o){o=o||{};MODS[id]={name,ic,fx,sz,price,cats:o.f||ALL,sys:o.s,fac:o.fac,made:o.m,lawless:o.law,tier:o.t||0};}
// Soutes
MD('h10','hold','Soute 10',{hold:10},1,400);MD('h20','hold','Soute 20',{hold:20},1,1200);MD('h35','hold','Soute 35',{hold:35},2,2800);
MD('h50','hold','Soute 50',{hold:50},2,4800,{f:[FC,FP,FV]});MD('h100','hold','Soute 100',{hold:100},3,12000,{f:[FC,FV]});MD('h150','hold','Soute 150',{hold:150},3,24000,{f:[FC]});
MD('hcomp','hold','Soute compacte 15',{hold:15},1,2600,{s:'kest'});MD('harm','hold','Soute blindée 30',{hold:30,hull:25},2,5600,{s:'ombra'});
MD('horion','hold','Soute modulaire Orion 70',{hold:70},2,10500,{fac:'mine'});MD('hcraft','hold','Soute à compression',{hold:60},1,9000,{m:1});
// Cabines
MD('c2','cab','Cabines ×2',{cab:2},1,400);MD('c4','cab','Cabines ×4',{cab:4},1,1300);MD('c6','cab','Module passagers ×6',{cab:6},2,3200);
MD('c10','cab','Pont passagers ×10',{cab:10},3,7500,{f:[FP,FC,FV]});MD('c16','cab','Grand pont ×16',{cab:16},3,16000,{f:[FP]});
MD('clux','cab','Suite de luxe',{cab:2,pax:0.4},1,2200,{s:'vesper'});MD('ccouch','cab','Couchettes compactes ×3',{cab:3},1,1800,{s:'thal'});
MD('cpano','cab','Salon panoramique ×8',{cab:8,pax:0.2},2,9500,{s:'prime'});MD('cguild','cab','Pont de la Guilde ×12',{cab:12,pax:0.15},3,14000,{fac:'guild'});MD('ccraft','cab','Suite Doré ×6',{cab:6,pax:0.3},1,9000,{m:1});
// Réservoirs
MD('t30','tank','Réservoir 30',{tank:30},1,300);MD('t60','tank','Réservoir 60',{tank:60},1,900);MD('t100','tank','Réservoir 100',{tank:100},2,2200);
MD('t160','tank','Réservoir 160',{tank:160},2,4500,{f:[FC,FP,FV]});MD('t250','tank','Réservoir 250',{tank:250},3,9000,{f:[FC,FP]});
MD('tcryo','tank','Réservoir cryogénique',{tank:120},1,2600,{s:'kest'});MD('trecy','tank','Réservoir à recyclage',{tank:40,jump:1},1,3400,{s:'prime'});
MD('tsmug','tank','Réservoir du contrebandier',{tank:80,stealth:0.05},1,4200,{fac:'free'});MD('tlight','tank','Réservoir léger',{tank:45,speed:0.02},1,1900,{f:[FX]});MD('tcraft','tank','Cœur cryo de Givre',{tank:180,jump:3},1,15000,{m:1});
// Blindages
MD('a30','armor','Blindage +30',{hull:30},1,500);MD('a60','armor','Blindage +60',{hull:60},1,1300);MD('a100','armor','Blindage +100',{hull:100},2,3200);
MD('a160','armor','Blindage +160',{hull:160},2,6800,{f:[FC,FP,FV]});MD('a260','armor','Blindage +260',{hull:260},3,14000,{f:[FC,FV]});
MD('aorion','armor','Blindage lourd Orion',{hull:140},2,5200,{s:'ombra'});MD('aseal','armor','Coque étanche',{hull:40,storm:0.6},1,2300,{s:'thal'});
MD('areac','armor','Blindage réactif',{hull:80,shield:15},2,6000,{s:'vesper'});MD('acraft','armor','Blindage de la Forge',{hull:140},1,12000,{m:1});MD('aelite','armor','Blindage Orion Élite',{hull:220},2,16000,{fac:'mine'});
// Moteurs
MD('e1','engine','Injecteurs I',{speed:0.06},1,600);MD('e2','engine','Injecteurs II',{speed:0.10},1,1600);MD('e3','engine','Injecteurs III',{speed:0.15},1,3800);
MD('e4','engine','Injecteurs IV',{speed:0.20},1,8500,{f:[FX,FV,FP]});MD('e5','engine','Propulseur V',{speed:0.27},2,18000,{f:[FX,FV]});
MD('eanc','engine','Moteur ancien',{speed:0.22,wear:0.5},1,4500,{s:'corvus'});MD('epost','engine','Post-combustion',{burn:0.4,speed:0.04},1,3000,{s:'vesper'});
MD('ecraft','engine','Injecteurs de la Forge',{speed:0.22},1,8000,{m:1});MD('ereac','engine','Réacteur de la Forge',{speed:0.3,burn:0.3},1,22000,{m:1});MD('eorion','engine','Moteur de remorqueur Orion',{speed:0.12,hold:10},1,6000,{s:'kest'});
// Armement
MD('l1','laser','Canon I',{laser:0.25},1,550);MD('l2','laser','Canon II',{laser:0.45},1,1500);MD('l3','laser','Canon III',{laser:0.7},1,3600);
MD('l4','laser','Batterie IV',{laser:1.0},2,8000,{f:[FX,FV]});MD('l5','laser','Batterie V',{laser:1.4},2,16000,{f:[FV]});
MD('lprec','laser','Laser de précision',{laser:0.6},1,3200,{s:'corvus'});MD('ltwin','laser','Canons jumelés',{laser:0.5,power:1},1,4000,{s:'ombra'});
MD('lguild','laser','Batterie de la Guilde',{laser:0.8,hull:20},2,9000,{fac:'guild'});MD('lcraft','laser','Laser Doré',{laser:0.9},1,9000,{m:1});MD('lveil','laser','Lance du Voile',{laser:1.1},1,12000,{s:'veil'});
// Furtivité
MD('s1','hidden','Compartiment caché',{stealth:0.3},1,1300,{law:1});MD('s2','hidden','Doublure de plomb',{stealth:0.22},1,2000);MD('sdecoy','hidden','Leurre de soute',{stealth:0.18},1,1100);
MD('sjam','hidden','Brouilleur de douane',{stealth:0.15},1,1600,{s:'prime'});MD('sthermo','hidden','Isolant thermique',{stealth:0.2,storm:0.2},1,2200,{s:'kest'});
MD('sghost','hidden','Fantôme du Vide',{stealth:0.35,speed:0.05},1,5200,{fac:'free'});MD('sveil','hidden','Soute du Voile',{stealth:0.38,hold:10},2,7000,{s:'veil'});MD('sdbl','hidden','Double fond de Vesper',{stealth:0.42},1,11000,{m:1});
// Navigation
MD('n1','nav','Ordinateur de saut I',{jump:1},1,1500);MD('n2','nav','Ordinateur de saut II',{jump:2},1,3800);MD('n3','nav','Ordinateur de saut III',{jump:3},2,8500);
MD('nhalo','nav','Ordinateur Halo',{jump:2,trade:0.02},1,4500,{s:'prime'});MD('nmerch','nav','Terminal marchand',{trade:0.03},1,3000,{s:'vesper'});MD('nbroker','nav','Courtier embarqué',{trade:0.05},1,7500,{s:'thal'});
MD('ncarto','nav','Cartographe',{wave:0.5,rumor:0.5},1,2500,{s:'corvus'});MD('nveil','nav','Voile ionique',{storm:-1,speed:0.06},1,24000,{m:1});
// Boucliers
MD('sh1','shield','Bouclier S',{shield:20,shreg:1.5},1,900);MD('sh2','shield','Bouclier M',{shield:40,shreg:2.5},1,2400);MD('sh3','shield','Bouclier L',{shield:70,shreg:3.5},2,5200);
MD('sh4','shield','Bouclier XL',{shield:120,shreg:5},2,10000,{f:[FV,FC,FP]});MD('sh5','shield','Bouclier XXL',{shield:200,shreg:7},3,20000,{f:[FV,FC]});
MD('shion','shield','Bouclier ionique',{shield:40,shreg:2,storm:0.5},1,3600,{s:'thal'});MD('shregen','shield','Bouclier régénérant',{shield:50,shreg:6},1,6000,{s:'vesper'});
MD('shguild','shield','Égide de la Guilde',{shield:150,shreg:6},2,15000,{fac:'guild'});MD('shcraft','shield','Bouclier miroir',{shield:90,shreg:6},1,12000,{m:1});
// Capteurs
MD('se1','sensor','Capteurs I',{radar:0.25},1,700);MD('se2','sensor','Capteurs II',{radar:0.5},1,1800);MD('se3','sensor','Capteurs III',{radar:0.8,neb:1},1,4500);
MD('sewreck','sensor','Scanner d\'épaves',{wreck:1},1,2200,{s:'ombra'});MD('sepir','sensor','Détecteur de pirates',{ambush:0.25,radar:0.2},1,3000,{s:'thal'});
MD('sesonde','sensor','Sonde longue portée',{wave:1},1,3200,{s:'prime'});MD('semarket','sensor','Analyseur de marché',{rumor:0.5},1,2400,{s:'vesper'});
MD('sevoid','sensor','Oreille du Vide',{ambush:0.45,radar:0.3},1,6500,{fac:'free'});MD('secraft','sensor','Œil de Givre',{radar:1,neb:1,wreck:1},1,10000,{m:1});
// Réacteurs d'énergie
MD('r1','reactor','Réacteur I',{power:1},1,1000);MD('r2','reactor','Réacteur II',{power:2},1,2600);MD('r3','reactor','Réacteur III',{power:3},2,5800);
MD('r4','reactor','Réacteur IV',{power:4},2,11000,{f:[FV,FC,FP]});MD('r5','reactor','Réacteur V',{power:6},3,22000,{f:[FV,FC]});
MD('rhe','reactor','Réacteur à hélium-3',{power:3},1,7000,{s:'thal'});MD('rorion','reactor','Réacteur Orion',{power:5},2,14000,{fac:'mine'});MD('rcraft','reactor','Cœur de Forge',{power:4},1,12000,{m:1});
MD('rveil','reactor','Cœur noir du Voile',{power:4,stealth:0.05},1,9000,{s:'veil'});
MD('adaH','engine','Cœur d\'Ada',{speed:0.25,jump:3,burn:0.2,power:2},1,30000,{m:1});
const MCAT={hold:'Soutes',cab:'Cabines',tank:'Réservoirs',armor:'Blindages',engine:'Moteurs',laser:'Armement',hidden:'Furtivité',nav:'Navigation',shield:'Boucliers',sensor:'Capteurs',reactor:'Réacteurs'};
UPI.nav=ICO('<circle cx="20" cy="20" r="13" fill="#26303b" stroke="#f2b632" stroke-width="2"/><path d="M20 9l4 11-4 11-4-11z" fill="#00f0ff"/><circle cx="20" cy="20" r="2.4" fill="#f2b632"/>');
UPI.shield=ICO('<path d="M20 5 33 10v9c0 8-5.5 13-13 16C12.5 32 7 27 7 19v-9z" fill="none" stroke="#7f8cff" stroke-width="2.4"/><path d="M20 10 28 13v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10v-6z" fill="#7f8cff" opacity=".45"/>');
UPI.sensor=ICO('<circle cx="20" cy="20" r="13" fill="#0f1a1f" stroke="#33d1ff" stroke-width="2"/><circle cx="20" cy="20" r="7" fill="none" stroke="#33d1ff" stroke-width="1.4"/><path d="M20 20 29 11" stroke="#8fe36b" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="25" r="2" fill="#ff4d5e"/>');
UPI.reactor=ICO('<rect x="9" y="8" width="22" height="24" rx="4" fill="#26303b" stroke="#f2b632" stroke-width="2"/><path d="M22 11l-6 10h5l-3 8 8-11h-5z" fill="#ffd36b"/>');
const FXT={hold:v=>`+${v} places de soute`,cab:v=>`+${v} cabines`,tank:v=>`+${v} de carburant max`,hull:v=>`+${v} de coque`,speed:v=>`+${Math.round(v*100)} % de vitesse`,laser:v=>`+${Math.round(v*100)} % de dégâts`,
  stealth:v=>`risque de scan −${Math.round(v*100)} points`,jump:v=>`saut −${v} carburant`,pax:v=>`satisfaction des passagers ${Math.round(v*100)} % plus stable`,storm:v=>v<0?'les tempêtes ioniques t\'accélèrent':`tempêtes ${Math.round(v*100)} % moins gênantes`,
  wear:v=>`usure +${Math.round(v*100)} %`,burn:v=>`boost −${Math.round(v*100)} % de carburant`,trade:v=>`commerce +${Math.round(v*100)} %`,shield:v=>`bouclier ${v}`,shreg:v=>`recharge ${v}/s`,radar:v=>`portée radar +${Math.round(v*100)} %`,neb:()=>'voit à travers les nébuleuses',wreck:()=>'épaves plus généreuses',ambush:v=>`embuscades −${Math.round(v*100)} %`,wave:v=>`les nouvelles t'arrivent ${Math.round(v*100)} % plus vite`,rumor:v=>`rumeurs −${Math.round(v*100)} %`,power:v=>`énergie +${v} (tir, bouclier, boost)`};
const fxText=(fx,k)=>Object.entries(fx).map(([a,v])=>FXT[a]?FXT[a](+(v*(k||1)).toFixed(2)):'').filter(Boolean).join(' · ');
const slotsOf=id=>[4,6,8,10,12][(SC[id]||SH()).r];
const usedSlots=()=>P.mods.reduce((a,x)=>a+MODS[x.id].sz,0);
const fits=(id,mid)=>MODS[mid].cats.includes(catOf(id));
const allItems=()=>P.mods.concat(P.stash);
function modStat(k){if(!P.mods)return 0;let v=0;for(const x of P.mods){if(x.off)continue;const d=MODS[x.id];if(d&&d.fx[k])v+=d.fx[k]*(x.rare?1.3:1);}
  const df=P.defect;if(df){if(df==='fuite'&&k==='tank')v-=SH().tank*0.2;if(df==='fissure'&&k==='hull')v-=SH().hull*0.12;if(df==='toux'&&k==='speed')v-=0.06;if(df==='visee'&&k==='laser')v-=0.2;}
  if(k==='jump'){if(crewHas('nav'))v+=2;if(hasT('longcours'))v+=1;}
  if(k==='stealth'){if(crewHas('smug'))v+=0.1;if(hasT('sangfroid'))v+=0.08;}
  if(k==='laser'&&hasT('baroudeur'))v+=0.1;return v;}
function newItem(id,rare){return {u:uid(),id,rare:rare||null};}
function installItem(it){const d=MODS[it.id];if(!fits(P.shipId,it.id))return 'Incompatible avec un '+SH().cat.toLowerCase();if(usedSlots()+d.sz>slotsOf(P.shipId))return 'Plus de place dans la grille';P.mods.push(it);P.stash=P.stash.filter(x=>x.u!==it.u);afterModsChange();return '';}
function afterModsChange(){P.hull=Math.min(P.hull,maxHull());P.fuel=Math.min(P.fuel,maxFuel());}
function fitModules(){const keep=[],out=[];let n=0;for(const x of P.mods){const d=MODS[x.id];if(fits(P.shipId,x.id)&&n+d.sz<=slotsOf(P.shipId)){keep.push(x);n+=d.sz;}else out.push(x);}P.mods=keep;P.stash=P.stash.concat(out);afterModsChange();return out;}
function migrateUp(){if(P.mods)return;P.mods=[];P.stash=P.stash||[];const map={hold:'h10',cab:'c2',tank:'t30',armor:'a30',engine:'e1',laser:'l1',hidden:'s1'};
  for(const k in map)for(let i=0;i<((P.up||{})[k]||0);i++)P.stash.push(newItem(map[k]));for(const it of P.stash.slice())installItem(it);}
const modPrice=(mid,sid)=>{const d=MODS[mid];let p=d.price*disc();const f=sysF(sid||P.sys);if(f){const l=frepLvl(f);p*=l===3?0.8:l===2?0.9:l===0?1.15:1;}return Math.round(p);};
function shopStock(sid){const s=S[sid],out=[];for(const id in MODS){const d=MODS[id];if(d.made)continue;
  if(d.sys&&d.sys!==sid)continue;if(d.fac&&(sysF(sid)!==d.fac||frepLvl(d.fac)<3))continue;if(d.lawless&&s.strict)continue;
  if(!d.sys&&!d.fac&&!ST[P.at].main&&d.price>2500)continue;out.push(id);}return out;}
const itemVal=it=>{let v=MODS[it.id].price;if(it.rare){v*=1.6;if(it.rare.famous)v*=1.8;}return Math.round(v);};
const itemName=it=>it.rare?`${MODS[it.id].name} « ${it.rare.title} »`:MODS[it.id].name;

/* ---------- objets rares avec provenance ---------- */
const FAMOUS=['Ada Solenn, la coursière légendaire','la capitaine Ourse Malin','la contrebandière Lys Ardent','l\'ingénieur Hadès Varn','l\'amiral déchu Corvin Teague','la course pilote Neve Arden'];
const MAKERS=['les ateliers Halo','la Forge Rouille','un artisan de Vesper','les chantiers d\'Orion','un atelier inconnu de Corvus','un prototype du Consortium'];
const TITLES=['Étoile filante','Vieille Garde','Sans Retour','Dernière Lueur','Cœur de Fer','Murmure','Grand Large','Fidèle'];
function rareItem(mid,o){o=o||{};const famous=o.famous!=null?o.famous:Math.random()<0.4;const owners=[];const n=ri(1,3);
  for(let i=0;i<n;i++)owners.push(i===n-1&&famous?pick(FAMOUS):pick(['un cargo de Kestrel','une pilote de course','un mineur d\'Ombra','un marchand de Vesper','un convoyeur de Thalassa','un collectionneur de Halo']));
  return newItem(mid,{title:o.title||pick(TITLES),maker:o.maker||pick(MAKERS),owners:o.owners||owners,famous:!!famous,stolen:!!o.stolen});}
function provHTML(it){if(!it.rare)return '';const r=it.rare;return `<div class="prov"><span>Fabriqué par ${esc(r.maker)}</span><span>Propriétaires : ${esc(r.owners.join(' → '))}</span>${r.famous?'<span style="color:var(--yel)">Ayant appartenu à une figure célèbre : valeur ×1,8</span>':''}${r.stolen?'<span class="stolen">Volé : saisi en cas de scan douanier, refusé par les antiquaires honnêtes</span>':''}<span>Effets renforcés de 30 %</span></div>`;}
const RARE_POOL=['e3','a100','t100','l3','h35','c6','sh2','se2','r2','eanc','s2','n2'];

/* ---------- mécanos experts et plans ---------- */
const PLANS={forge:{name:'Plan du Réacteur de la Forge',mech:'brann'},givre:{name:'Plan du Cœur cryo',mech:'ivo'},jardin:{name:'Plan du Voile ionique',mech:'maelle'}};
const MECH={
  brann:{st:'ombra',recipes:[{id:'ecraft',lvl:1,parts:{alloy:4,parts:3,he3:2},fee:900},{id:'acraft',lvl:2,parts:{alloy:6,tools:2},fee:1100},{id:'rcraft',lvl:2,parts:{he3:4,parts:3,chip:1},fee:1400},{id:'ereac',lvl:3,plan:'forge',parts:{alloy:5,parts:4,relic:1},fee:2500}]},
  ivo:{st:'kest',recipes:[{id:'hcraft',lvl:1,parts:{alloy:3,tools:2,water:3},fee:700},{id:'secraft',lvl:2,parts:{data:2,chip:2,ice:4},fee:1100},{id:'tcraft',lvl:3,plan:'givre',parts:{he3:4,chip:2,relic:1},fee:2600}]},
  maelle:{st:'vesper',recipes:[{id:'lcraft',lvl:1,parts:{chip:3,parts:2,lux:1},fee:1000},{id:'ccraft',lvl:1,parts:{textile:4,lux:2,wine:1},fee:900},{id:'shcraft',lvl:2,parts:{data:2,alloy:3,lux:1},fee:1300},{id:'sdbl',lvl:2,parts:{textile:3,tools:2,data:1},fee:1400},{id:'nveil',lvl:3,plan:'jardin',parts:{lux:2,data:3,relic:1},fee:2800}]},
};
const mechAt=stId=>Object.keys(MECH).find(k=>MECH[k].st===stId);
const mechXp=k=>(P.mech[k]&&P.mech[k].xp)||0;
const mechLvl=k=>{const x=mechXp(k);return x>=4?3:x>=2?2:1;};
function addFrag(plan,why){if(!plan)plan=pick(Object.keys(PLANS).filter(p=>!P.plans.includes(p)&&(P.frags[p]||0)<3))||null;if(!plan)return;P.frags[plan]=Math.min(3,(P.frags[plan]||0)+1);toast(`Fragment de plan trouvé${why?' ('+why+')':''} : ${PLANS[plan].name} ${P.frags[plan]}/3`,'good');logE(`Fragment : ${PLANS[plan].name} (${P.frags[plan]}/3)`);}

/* ---------- livrées et couleurs des traînées ---------- */
const LIVERIES=[{id:'orig',name:'Origine',col:null},{id:'carbone',name:'Carbone',col:0x2a2d33,k:0.55},{id:'neon',name:'Néon',col:0xff2bd6,k:0.4},{id:'arctique',name:'Arctique',col:0xf2f6fa,k:0.55},{id:'rouille',name:'Rouille',col:0xc0673f,k:0.45},{id:'or',name:'Or',col:0xf2b632,k:0.42},{id:'abysse',name:'Abysse',col:0x1f4fd6,k:0.45}];
const TRAILC=[{id:'auto',name:'Réacteurs',col:null},{id:'cyan',name:'Cyan',col:0x7ff3ff},{id:'mag',name:'Magenta',col:0xff5ac8},{id:'or',name:'Or',col:0xffc56b},{id:'blanc',name:'Blanc',col:0xffffff},{id:'vert',name:'Vert acide',col:0x9dff4a},{id:'rouge',name:'Rouge',col:0xff4d5e}];
function applyLivery(body,lv){const L=LIVERIES.find(x=>x.id===(lv||P.livery))||LIVERIES[0];if(!L.col)return;const tint=new THREE.Color(L.col);
  body.traverse(o=>{if(!o.isMesh||!o.material||!o.material.isMeshToonMaterial)return;const m=o.material;
    const n=new THREE.MeshToonMaterial({color:m.color.clone().lerp(tint,L.k),gradientMap:m.gradientMap,map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale,side:m.side,transparent:m.transparent,opacity:m.opacity});
    if(m.emissive)n.emissive=m.emissive.clone();o.material=n;});}

/* ---------- multiplicateurs utilisés par le moteur ---------- */
function wearMul(){const w=P.wear||0;return 1-0.12*clamp((w-50)/50,0,1);}
function wearK(){return (crewHas('mech')?0.7:1)*(1+modStat('wear'));}
function burnK(){return (1-Math.min(0.5,modStat('burn')))*(1-Math.min(0.3,0.05*modStat('power')))*(hasT('longcours')?1.1:1);}
function paxK(){return (P.defect==='bruit'?1.3:1)*(crewHas('medic')?0.6:1)*(1-Math.min(0.6,modStat('pax')))*(hasT('hote')?0.85:1);}
function laserK(){return crewHas('gunner')?1.25:1;}
function tradeK(dir,sid){let k=1;if(crewHas('trader'))k*=dir>0?0.96:1.04;const t=modStat('trade');if(t)k*=dir>0?1-t:1+t;
  const f=sysF(sid);if(f&&frepLvl(f)===0)k*=dir>0?1.1:0.92;if(sid==='lumen'&&P.q&&P.q.ending==='garder')k*=dir>0?0.8:1.15;return k;}
const linkKey=(a,b)=>[a,b].sort().join('-');
function cycMul(a,b){const k=linkKey(a,b);let h=0;for(const c of k)h=(h*17+c.charCodeAt(0))%997;return 1+0.3*Math.sin(flightClock*2*Math.PI/480+h);}
function cycTrend(a,b){const k=linkKey(a,b);let h=0;for(const c of k)h=(h*17+c.charCodeAt(0))%997;return Math.cos(flightClock*2*Math.PI/480+h);}
const routeUses=(a,b)=>(P.routes&&P.routes[linkKey(a,b)])||0;
const routeDisc=(a,b)=>Math.min(0.3,Math.floor(routeUses(a,b)/5)*0.1);
function jumpCost(a,b){return Math.max(5,Math.round(jf()*cycMul(a,b)*(1-routeDisc(a,b))-modStat('jump')));}
function ambushMul(){const u=P.lastLink?(P.routes[P.lastLink]||0):0;let k=1+Math.min(1,u/15);if(frepLvl('free')===0)k*=1.5;if(hasT('baroudeur'))k*=1.15;if(P.sys==='veil'&&frepLvl('free')>=2)k*=0.2;k*=1-Math.min(0.7,modStat('ambush'));return k;}
