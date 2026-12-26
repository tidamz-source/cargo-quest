/* ================= PNJ ÉVOLUÉS : pilotes persistants qui vivent leur vie ================= */
const NJOB={trader:{n:'Commerçant',col:0x7dffb0,ships:['mule','caboteur','bastion','crabe','atlas','titan']},hunter:{n:'Chasseur de primes',col:0x5ad8ff,ships:['kestra','pinson','rasoir','faucon','raie','gardien']},
  pirate:{n:'Pirate',col:0xff4d5e,ships:['pinson','rasoir','scion','raie','eclair']},smuggler:{n:'Contrebandier',col:0xd08cff,ships:['vireo','rasoir','scion','raie','spectre']},explorer:{n:'Explorateur',col:0xffd36b,ships:['moineau','kestra','martinet','faucon','comete']}};
const NFIRST=['Ines','Bram','Soren','Talia','Kenzo','Mila','Oskar','Yara','Dario','Liv','Ugo','Selma','Taro','Noor','Emeric','Zia','Pavlo','Rhea','Anouk','Joss','Viggo','Maya','Corin','Eda','Felix','Lou','Nadir','Saskia','Hugo','Iris','Mateo','Ottilie','Ravi','Sven','Tess','Ulla','Wes','Xena','Yann','Zora','Basile','Cyra','Dax','Elin','Gaspard','Hana','Ivo','Juno','Kai','Lena','Milo','Nova','Orla','Pia'];
const NLAST=['Brisk','Vantorre','Kael-Ro','Moreau','Sol','Drift','Halden','Okoro','Vex','Marlow','Tessier','Quill','Raskin','Ombre','Lindqvist','Ferro','Nakamura','Corbel','Strand','Ivanov','Delacroix','Wren','Achterberg','Fontaine','Kovač','Larsen','Mbeki','Rossi','Santos','Varga'];
const NPERS=['prudent','fonceur','bavard','taiseux','honnête','roublard'];
const NPC_N=15;
function npcMake(job,R){R=R||Math.random;const name=NFIRST[Math.floor(R()*NFIRST.length)]+' '+NLAST[Math.floor(R()*NLAST.length)];const sys=SYS.filter(s=>!s.hidden||job==='pirate'||job==='smuggler');const s=sys[Math.floor(R()*sys.length)];
  const lvl=1+Math.floor(R()*R()*12);const J=NJOB[job];const sh=J.ships[Math.min(J.ships.length-1,Math.floor(lvl/3))];
  return {id:'n'+Math.floor(R()*1e9).toString(36),name,job,lvl,sys:s.id,ship:sh,cr:Math.round(4000+lvl*lvl*900*(0.6+R())),rel:0,alive:true,pers:NPERS[Math.floor(R()*NPERS.length)],stats:{deliv:0,kills:0,disc:0},hist:[],met:false,born:flightClock||0,cargo:null,cd:0};}
function ensureNpc(){if(P.npc&&P.npc.list)return;const R=mulberry(4242+Math.floor(Math.random()*1e6));const jobs=['trader','trader','trader','trader','hunter','hunter','hunter','hunter','pirate','pirate','pirate','pirate','smuggler','smuggler','explorer'];
  P.npc={list:jobs.map(j=>npcMake(j,R)),t:0,feed:[],rival:null,nemesis:null,wing:null,secur:{},respawn:[]};const tr=P.npc.list.filter(n=>n.job==='trader');const rv=tr[0];rv.rival=true;rv.rel=-20;rv.lvl=Math.max(3,rv.lvl);P.npc.rival=rv.id;if(P.wanted==null)P.wanted=0;}
function trimNpc(){if(!P.npc||P.npc.list.length<=NPC_N+2)return;const want={trader:4,hunter:4,pirate:4,smuggler:2,explorer:1},keep=[],cnt={};
  const pri=n=>(n.rival?100:0)+(n.id===P.npc.nemesis?100:0)+(P.npc.wing===n.id?100:0)+(n.hunting?50:0)+(n.met?20:0)+Math.abs(n.rel);
  for(const n of P.npc.list.filter(n=>n.alive).sort((a,b)=>pri(b)-pri(a))){cnt[n.job]=cnt[n.job]||0;if(cnt[n.job]<want[n.job]||pri(n)>=50){keep.push(n);cnt[n.job]++;}}
  for(const n of P.npc.list)if(!keep.includes(n)&&n.actor)removeNpcActor(n);P.npc.list=keep;P.npc.respawn=[];}
const NP=id=>P.npc.list.find(n=>n.id===id);
const npcPal=n=>randPal(n.name);
const npcWho=n=>({name:n.name,role:`${NJOB[n.job].n} · ${SC[n.ship]?SC[n.ship].name:''} · niv. ${n.lvl}`,pal:npcPal(n)});
function nlog(n,txt){n.hist.unshift({t:Math.round(flightClock),txt});if(n.hist.length>10)n.hist.pop();}
function relAdd(n,v,why){const o=n.rel;n.rel=clamp(n.rel+v,-100,100);if(why)nlog(n,why);if(n.rival&&o<40&&n.rel>=40){n.ally=true;feed(`${n.name} : « D'accord, coursier. Tu as gagné mon respect. On partage la route. »`,n);}}
// ---- fil radio
const concerns=n=>!n||n.rival||n.id===P.npc.nemesis||P.npc.wing===n.id||n.hunting||n.met||n.sys===P.sys;
function feed(txt,n,imp){ensureNpc();P.npc.feed.unshift({t:Math.round(flightClock),txt,sys:n?n.sys:P.sys});if(P.npc.feed.length>40)P.npc.feed.pop();if(n&&(n.sys===P.sys||imp))n.heard=true;if(state==='fly'&&(imp||concerns(n)))feedShow(txt,n);}
{const f=document.createElement('div');f.id='npcfeed';$('#hud').appendChild(f);}
function feedShow(txt,n){const f=$('#npcfeed');if(!f)return;const d=document.createElement('p');d.innerHTML=`<i style="background:${n?hex(NJOB[n.job].col):'#9aa3ae'}"></i>${esc(txt)}`;f.prepend(d);while(f.children.length>3)f.lastChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),600);},9000);}
// ---- sécurité des routes
const secur=sid=>(P.npc&&P.npc.secur[sid])||0;
const _amN=ambushMul;window.ambushMul=ambushMul=function(){return _amN()*clamp(1-0.5*secur(P.sys),0.5,1.6);};
// ---- simulation hors écran
const nb=sid=>S[sid].nb.filter(x=>!S[x].hidden||P.disc.includes(x));
function npcStep(){ensureNpc();const L=P.npc.list;for(const k in P.npc.secur){P.npc.secur[k]*=0.92;if(Math.abs(P.npc.secur[k])<0.02)delete P.npc.secur[k];}
  for(const n of L){if(!n.alive)continue;if(n.jail>0){n.jail--;if(!n.jail)feed(`${n.name} est sorti de cellule et reprend la route.`,n);continue;}
    if(n.actor&&n.sys===P.sys&&state==='fly')continue; // présent à l'écran : il vit en direct
    const r=Math.random();
    if(r<0.2){const opts=nb(n.sys);if(opts.length){n.sys=pick(opts);}}
    if(n.job==='trader'){const s=S[n.sys];if(!n.cargo){const g=pick(s.produces.filter(x=>!G[x].illegal)||['ore']);if(g&&market[n.sys][g]){const q=Math.min(12,Math.floor(market[n.sys][g].stock*0.15));if(q>3){market[n.sys][g].stock-=q;n.cargo={g,q,from:n.sys};}}}
      else if(n.cargo.from!==n.sys&&market[n.sys][n.cargo.g]&&Math.random()<0.6){const c=n.cargo;market[n.sys][c.g].stock+=c.q;const gain=Math.round(c.q*G[c.g].base*0.5);n.cr+=gain;n.stats.deliv++;n.cargo=null;
        if(n.sys===P.sys||n.met||n.rival||Math.random()<0.2)feed(`${n.name} a vendu ${c.q} ${G[c.g].name} à ${S[n.sys].name}. Les prix y baissent.`,n);}}
    else if(n.job==='hunter'){P.npc.secur[n.sys]=clamp(secur(n.sys)+0.03,-1,1);const prey=L.find(x=>x.alive&&x.job==='pirate'&&x.sys===n.sys&&!x.actor);
      if(prey&&Math.random()<0.08+0.01*(n.lvl-prey.lvl)){npcDie(prey,`abattu par ${n.name}`);n.stats.kills++;n.cr+=1500+prey.lvl*400;feed(`${n.name} a abattu le pirate ${prey.name} à ${S[n.sys].name}. La route est plus sûre.`,n);}
      if(P.wanted>=40&&!n.hunting&&Math.random()<0.08*(P.wanted/50)&&!L.some(x=>x.hunting)){n.hunting=true;feed(`${n.name} a accepté le contrat sur ta tête. Il te cherche.`,n);}
      if(n.hunting&&n.sys!==P.sys&&Math.random()<0.5){n.sys=P.sys;}}
    else if(n.job==='pirate'){P.npc.secur[n.sys]=clamp(secur(n.sys)-0.035,-1,1);const vic=L.find(x=>x.alive&&(x.job==='trader'||x.job==='explorer')&&x.sys===n.sys&&!x.actor);
      if(vic&&Math.random()<0.06){const loss=Math.round(vic.cr*0.15);vic.cr-=loss;n.cr+=loss;nlog(vic,`dépouillé par ${n.name}`);if(Math.random()<0.12){npcDie(vic,`tué par ${n.name}`,true);feed(`${vic.name} n'a pas survécu à l'attaque de ${n.name} près de ${S[n.sys].name}.`,vic);}else feed(`${n.name} a dépouillé le cargo de ${vic.name} à ${S[n.sys].name} (${fmt(loss)} cr).`,n);}}
    else if(n.job==='smuggler'){if(S[n.sys].strict&&Math.random()<0.06){n.jail=6;nlog(n,'arrêté par la douane');feed(`${n.name} s'est fait prendre par la douane de ${S[n.sys].name}.`,n);}else if(Math.random()<0.2){n.cr+=900;}}
    else if(n.job==='explorer'){if(Math.random()<0.03){n.stats.disc++;n.cr+=1200;const s=S[n.sys];if(n.sys===P.sys||nb(P.sys).includes(n.sys))feed(`${n.name} a cartographié une anomalie près de ${s.name}.`,n);}}
    if(n.cr>n.lvl*n.lvl*2500+8000&&n.lvl<16&&Math.random()<0.3){n.lvl++;const J=NJOB[n.job];const sh=J.ships[Math.min(J.ships.length-1,Math.floor(n.lvl/3))];if(sh!==n.ship){n.ship=sh;nlog(n,`passe sur un ${SC[sh].name}`);if(n.met||n.rival||n.nemesis)feed(`${n.name} s'est offert un ${SC[sh].name}.`,n);}}}
  // remplaçants
  P.npc.respawn=P.npc.respawn.filter(r=>{if(flightClock<r.at)return true;if(P.npc.list.filter(x=>x.alive).length>=NPC_N)return false;const nn=npcMake(r.job);P.npc.list.push(nn);feed(`Nouveau visage : ${nn.name}, ${NJOB[nn.job].n.toLowerCase()}, arrive à ${S[nn.sys].name}.`,nn);return false;});
  P.npc.list=P.npc.list.filter(n=>n.alive||flightClock-n.died<1800);
  npcSyncActors();}
function npcDie(n,why,wreck){n.alive=false;n.died=flightClock;nlog(n,why);P.npc.respawn.push({job:n.job,at:flightClock+rnd(600,1200)});if(P.npc.wing===n.id)P.npc.wing=null;
  if(n.actor){removeNpcActor(n);}if(wreck&&n.sys===P.sys&&state==='fly')npcWreck(n);}
// ---- le rival : prend des contrats sur le tableau de ta station
function rivalSteal(force){const rv=NP(P.npc.rival);if(!rv||!rv.alive||rv.ally||rv.jail)return;if(state!=='docked'||!boards[P.at]||boards[P.at].stolen)return;if(!force&&((P.npc.visits||0)-(P.npc.lastSteal||-9)<3||Math.random()>0.5))return;boards[P.at].stolen=1;P.npc.lastSteal=P.npc.visits||0;
  const L=boards[P.at].list.filter(m=>!m.client&&!m.marrow&&!m.qs&&!m.tut&&m.type!=='bounty');if(!L.length)return;const m=L.sort((a,b)=>b.reward-a.reward)[0];boards[P.at].list=boards[P.at].list.filter(x=>x!==m);
  rv.sys=P.sys;rv.stats.deliv++;feed(`${rv.name} a raflé le contrat « ${mTitle(m)} » (+${fmt(m.reward)} cr) sous ton nez.`,rv);
  dockMsgs.push({bad:true,text:`${rv.name}, ton rival, a pris le meilleur contrat du tableau : « ${mTitle(m)} ».`});if(state==='docked')renderDock();}

// ---- acteurs en vol
let NACT=[];
function npcSyncActors(){if(!world||!P.npc)return;const here=P.npc.list.filter(n=>n.alive&&!n.jail&&n.sys===P.sys&&n.job!=='pirate'&&!(n.hunting&&P.wanted>=40)&&P.npc.wing!==n.id).sort((a,b)=>(b.met+!!b.rival+(b.cargo?1:0))-(a.met+!!a.rival+(a.cargo?1:0))).slice(0,gfxLevel==='low'?3:4);
  for(const a of NACT.slice())if(!here.includes(a.n))removeNpcActor(a.n);
  for(const n of here)if(!n.actor)addNpcActor(n);}
function addNpcActor(n){const body=makeShipModel(n.ship,900+n.name.length*13);const root=new THREE.Group();root.add(body);world.add(root);
  const a={n,root,t:Math.random(),spd:rnd(24,34)};newLeg(a,true);a.root.position.lerpVectors(a.from,a.to,a.t);a.marker=addMarker(a.root.position,`${n.name} · ${NJOB[n.job].n}`,'npc',null,NJOB[n.job].col);n.actor=a;NACT.push(a);
  if(n.job==='hunter'&&P.npc.wing!==n.id&&n.rel>=30)a.marker.el.classList.add('ally');}
function removeNpcActor(n){const a=n.actor;if(!a)return;if(a.root.parent)a.root.parent.remove(a.root);removeMarker(a.marker);NACT=NACT.filter(x=>x!==a);n.actor=null;}
const _ldN=loadSystem;loadSystem=function(sid){for(const a of NACT.slice()){a.n.actor=null;try{removeMarker(a.marker);}catch(_){}}NACT=[];wingActor=null;_ldN(sid);ensureNpc();npcSyncActors();if(P.npc.wing)spawnWing();
  const hs=P.npc.list.find(n=>n.alive&&n.hunting&&n.sys===sid);if(hs&&P.wanted>=40)setTimeout(()=>{if(state==='fly'&&P.sys===sid)hunterAttack(hs);},rnd(15000,30000));};
function updNpcActors(dt){for(const a of NACT){a.t+=a.spd*dt/a.len;if(a.t>=1)newLeg(a,false);const p=a.root.position.lerpVectors(a.from,a.to,a.t);lookFrom(a.root,p,a.to);
    const d=p.distanceTo(ship.position);if(d<7){_n.copy(ship.position).sub(p).normalize();ship.position.addScaledVector(_n,7-d);}}}
function npcWreck(n){const body=makeShipModel(n.ship,77);body.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.multiplyScalar(0.3);}});const root=new THREE.Group();root.add(body);
  root.position.copy(ship.position).add(new V3(rnd(-1,1),rnd(-0.3,0.3),rnd(-1,1)).normalize().multiplyScalar(rnd(250,450)));world.add(root);
  const w={root,done:false,spin:new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(0.1),npc:n.name};w.marker=addMarker(root.position,`Épave de ${n.name}`,'wreck',null,0xbfc6d1);wrecks.push(w);}
// ---- contact (hail)
const nearNpc=()=>NACT.find(a=>a.root.position.distanceTo(ship.position)<45);
const _ctxTN=ctxText;window.ctxText=ctxText=function(){const t=_ctxTN();if(t)return t;const a=nearNpc();return a?`Contacter ${a.n.name}${TOUCH?'':' · E'}`:'';};
const _ctxEN=ctxExtra;window.ctxExtra=ctxExtra=function(){if(_ctxEN())return true;const a=nearNpc();if(a&&!(comms&&comms.state==='demand')){hail(a.n);return true;}return false;};
function localPrice(g){return sellP(P.sys,g)||G[g].base;}
function hail(n){n.met=true;const w=npcWho(n),R=n.rel,ch=[],greet=R>=50?'Toujours un plaisir de te croiser.':R>=20?'Salut, coursier.':R<=-30?'Qu\'est-ce que tu veux, toi ?':n.rival?'Tiens, mon petit concurrent. Tu me suis ?':pick(['Fréquence ouverte. Je t\'écoute.','On se connaît ? Parle.','Je n\'ai pas toute la journée.']);
  if(R<=-60){talk(w,'Je n\'ai rien à te dire. Dégage de ma trajectoire.',[{label:'Couper'}],'Contact');return;}
  // commerce
  if(n.cargo){const c=n.cargo,pr=Math.round(localPrice(c.g)*(0.78-R*0.001)),q=Math.min(c.q,freeCargo());if(q>0)ch.push({label:`Acheter ${q} ${G[c.g].name}`,sub:`${fmt(pr)} cr l'unité (ici : ${fmt(localPrice(c.g))})`,dis:P.credits<pr*q,fn:()=>{P.credits-=pr*q;P.cargo[c.g]=(P.cargo[c.g]||0)+q;c.q-=q;if(c.q<=0)n.cargo=null;n.cr+=pr*q;relAdd(n,4,'commerce avec toi');sfx.cash();toast(`Achat de ${q} ${G[c.g].name} à ${n.name}`,'good');}});}
  const mine=Object.keys(P.cargo||{}).filter(g=>P.cargo[g]>0&&!G[g].illegal);if(mine.length&&n.job==='trader'){const g=mine.sort((a,b)=>localPrice(b)-localPrice(a))[0],q=P.cargo[g],pr=Math.round(localPrice(g)*(1.12+R*0.001));
    ch.push({label:`Lui vendre ${q} ${G[g].name}`,sub:`${fmt(pr)} cr l'unité (ici : ${fmt(localPrice(g))})`,fn:()=>{P.credits+=pr*q;delete P.cargo[g];n.cargo={g,q,from:'joueur'};relAdd(n,4,'t\'a acheté une cargaison');sfx.cash();}});}
  else if(mine.length&&n.job==='smuggler'){ch.push({label:'Demander ce qu\'il transporte',sub:'Les contrebandiers aiment les clients discrets',fn:()=>talk(w,'Ce que je transporte ne regarde que moi. Mais si tu passes par le Voile, demande la Fraternité de ma part.',[{label:'Noté'}],'Contact')});}
  // aide
  const fp=Math.round(S[P.sys].fuel*1.5*(R>=50?0:1)),fq=Math.min(20,maxFuel()-Math.round(P.fuel));if(fq>0)ch.push({label:`Demander ${fq} de carburant`,sub:fp?`${fmt(fp*fq)} cr`:'Offert, entre amis',dis:P.credits<fp*fq,fn:()=>{P.credits-=fp*fq;P.fuel+=fq;relAdd(n,fp?3:1,'t\'a dépanné en carburant');toast('Réservoir complété','good');}});
  const hq=Math.min(25,maxHull()-Math.round(P.hull));if(hq>0&&(n.job==='trader'||n.job==='explorer'||R>=30)){const hp=Math.round(S[P.sys].repair*1.6);ch.push({label:`Réparation de fortune (+${hq})`,sub:`${fmt(hp*hq)} cr`,dis:P.credits<hp*hq,fn:()=>{P.credits-=hp*hq;P.hull+=hq;relAdd(n,3,'a réparé ta coque');toast('Coque rafistolée','good');}});}
  if(n.job==='hunter'&&P.npc.wing!==n.id&&!n.hunting){const cost=1200+n.lvl*200;ch.push({label:'L\'engager comme ailier',sub:R>=30?`${fmt(cost)} cr · 10 minutes de vol`:'Il faut qu\'il te fasse confiance (relation 30)',dis:R<30||P.credits<cost,fn:()=>{P.credits-=cost;P.npc.wing=n.id;P.npc.wingUntil=flightClock+600;relAdd(n,6,'engagé comme ailier');spawnWing();toast(`${n.name} vole avec toi`,'good');}});}
  // infos
  ch.push({label:'Demander des nouvelles',sub:'Prix, dangers, routes',fn:()=>npcInfo(n)});
  ch.push({label:'Couper la communication',ghost:true});
  const isC=c=>/^(Acheter|Lui vendre|Demander ce qu)/.test(c.label),isA=c=>/^(Demander \d|Réparation|L'engager)/.test(c.label);
  const com=ch.filter(isC),aid=ch.filter(isA),tag=`${NJOB[n.job].n} · relation ${R>0?'+':''}${R}`,back={label:'Retour',ghost:true,fn:()=>setTimeout(()=>hail(n),60)};
  const top=[];if(com.length)top.push({label:'Commerce',sub:com.map(c=>c.label).join(' · '),fn:()=>setTimeout(()=>talk(w,'Voilà ce que je peux te proposer.',com.concat([back]),tag),60)});
  if(aid.length)top.push({label:'Demander de l\'aide',sub:aid.map(c=>c.label.replace(/ \(.*\)/,'')).join(' · '),fn:()=>setTimeout(()=>talk(w,'De quoi as-tu besoin ?',aid.concat([back]),tag),60)});
  top.push({label:'Demander des nouvelles',sub:'Prix, dangers, routes',fn:()=>npcInfo(n)});top.push({label:'Couper la communication',ghost:true});
  talk(w,greet,top,tag);}
function npcInfo(n){const w=npcWho(n),R=n.rel;let txt;const roll=Math.random();
  if(n.job==='explorer'&&R>=40&&P.coords&&!P.disc.includes('veil')&&(P.coords.veil||0)<3){txt='Je vais te dire un secret : il existe une poche de nébuleuse qui n\'est sur aucune carte. Voilà un fragment de ses coordonnées.';if(window.addCoord)addCoord('veil');}
  else if(roll<0.45){const o=pick(SYS.filter(s=>known(s.id)&&s.id!==P.sys));recordPrices(o.id);txt=`J'arrive de ${o.name}. Je t'ai envoyé leurs prix du moment, tu les verras au marché.`;}
  else if(roll<0.75){const d=SYS.filter(s=>known(s.id)).map(s=>[s,secur(s.id)]).sort((a,b)=>a[1]-b[1]);txt=`Évite ${d[0][0].name}, ça grouille de pirates en ce moment. ${d[d.length-1][0].name}, en revanche, les chasseurs l'ont bien nettoyé.`;}
  else{const p=P.npc.list.filter(x=>x.alive&&x.job==='pirate').sort((a,b)=>b.lvl-a.lvl)[0];txt=p?`Le pirate le plus dangereux du coin, c'est ${p.name}. Niveau ${p.lvl}, vu près de ${S[p.sys].name}.`:'Calme plat. Profite.';}
  relAdd(n,2);talk(w,txt,[{label:'Merci'}],'Nouvelles');}
// ---- ailier
let wingActor=null;
function spawnWing(){const n=NP(P.npc.wing);if(!n||!n.alive||!world)return;if(n.actor)removeNpcActor(n);if(wingActor&&wingActor.root.parent)wingActor.root.parent.remove(wingActor.root);
  const body=makeShipModel(n.ship,333);const root=new THREE.Group();root.add(body);scene.add(root);root.position.copy(ship.position).add(new V3(12,2,10));wingActor={n,root,cd:0,v:new V3()};
  wingActor.marker=addMarker(root.position,`${n.name} · ailier`,'npc',null,0x5ad8ff);wingActor.marker.el.classList.add('ally');}
const _wq=new THREE.Quaternion(),_wm=new THREE.Matrix4(),_wv=new V3();
function updWing(dt){if(!wingActor)return;const n=wingActor.n;if(!n.alive||P.npc.wing!==n.id||flightClock>(P.npc.wingUntil||0)){if(P.npc.wing===n.id&&n.alive){feed(`${n.name} : « Contrat terminé. Bonne route, coursier. »`,n);relAdd(n,4,'contrat d\'ailier terminé');}P.npc.wing=null;scene.remove(wingActor.root);removeMarker(wingActor.marker);wingActor=null;return;}
  const r=wingActor.root,tg=enemies.filter(e=>e.state!=='leave').sort((a,b)=>a.root.position.distanceTo(r.position)-b.root.position.distanceTo(r.position))[0];
  let aim;if(tg&&tg.root.position.distanceTo(ship.position)<420){aim=tg.root.position;}else aim=_wv.set(14,3,12).applyQuaternion(ship.quaternion).add(ship.position);
  _wm.lookAt(r.position,aim,UP);_wq.setFromRotationMatrix(_wm);r.quaternion.rotateTowards(_wq,2.2*dt);const d=r.position.distanceTo(aim),spd=tg?Math.min(90,d*0.8):Math.min(maxSpd()*1.3,Math.max(P.speed,d*1.5));
  _wv.set(0,0,-1).applyQuaternion(r.quaternion);r.position.addScaledVector(_wv,spd*dt);wingActor.cd-=dt;
  if(tg&&d<190&&wingActor.cd<=0){_wv.set(0,0,-1).applyQuaternion(r.quaternion);const to=_wm.identity();if(_wv.angleTo(tg.root.position.clone().sub(r.position))<0.25){shoot(r.position.clone().addScaledVector(_wv,3),r.quaternion,_wv.clone().multiplyScalar(spd),'p',0.8+n.lvl*0.08);wingActor.cd=0.35;sfx.laser();}}}
// ---- PNJ hostiles en vol : pirate nommé, némésis, chasseur sur ta piste
function namedPirateHere(){const L=P.npc.list.filter(n=>n.alive&&!n.jail&&n.job==='pirate'&&n.sys===P.sys);const nem=L.find(n=>n.id===P.npc.nemesis);return nem||(Math.random()<0.5?pick(L):null);}
const _stN=spawnTarget;spawnTarget=function(m){window._noNamed=1;try{_stN(m);}finally{window._noNamed=0;}};
const _spN=spawnPirate;spawnPirate=function(kind){_spN(kind);const e=enemies[enemies.length-1];if(!e||kind!=='fight'||window._noNamed)return;const n=namedPirateHere();if(!n||enemies.some(x=>x.npc===n.id))return;
  e.npc=n.id;const k=1+n.lvl*0.07+(n.id===P.npc.nemesis?0.35:0);e.hp=e.hpMax=Math.round(e.hpMax*k);e.dmg=(e.dmg||9)*(1+n.lvl*0.04);try{e.marker.el.querySelector('.lab').childNodes[0].textContent=`${n.id===P.npc.nemesis?'Némésis · ':''}${n.name} · niv. ${n.lvl} `;}catch(_){}
  n.met=true;radio(npcWho(n),n.id===P.npc.nemesis?pick(['Encore toi. Cette fois, je ne repartirai pas les mains vides.','Je t\'ai cherché partout, coursier. On termine ce qu\'on a commencé.']):pick(['Joli cargo. Il sera encore plus joli dans mon hangar.','Tu es sur mon territoire.','Ta soute ou ta coque. Choisis vite.']),'Pirate');};
function hunterAttack(n){if(enemies.some(x=>x.npc===n.id))return;_spN('fight');const e=enemies[enemies.length-1];if(!e)return;e.npc=n.id;e.hunter=true;e.arch='tireur';e.hp=e.hpMax=Math.round(18*(1+n.lvl*0.08));e.dmg=10+n.lvl;
  try{e.marker.el.querySelector('.lab').childNodes[0].textContent=`Chasseur · ${n.name} `;e.marker.el.style.setProperty('--mc','#5ad8ff');}catch(_){}
  radio(npcWho(n),`Ta tête vaut ${fmt(1500+P.wanted*40)} cr. Rien de personnel, ${n.rel>20?'même si je t\'aimais bien':'coursier'}.`,'Chasseur de primes');}
const _keN=killEnemy;killEnemy=function(e){const n=e.npc&&NP(e.npc);_keN(e);if(!n)return;
  if(e.hunter){n.hunting=false;npcDie(n,'abattu par toi');P.wanted=Math.min(100,P.wanted+20);feed(`Tu as abattu le chasseur ${n.name}. D'autres viendront.`,n);return;}
  npcDie(n,'abattu par toi');P.credits+=600+n.lvl*250;toast(`${n.name} abattu : prime de ${fmt(600+n.lvl*250)} cr`,'good');feed(`${n.name}${n.id===P.npc.nemesis?', ta némésis,':''} a été abattu par toi.`,n);if(n.id===P.npc.nemesis){P.npc.nemesis=null;if(window.gainXp)gainXp(60);}
  for(const x of P.npc.list)if(x.alive&&(x.job==='trader'||x.job==='explorer')&&x.sys===P.sys)relAdd(x,8,`tu as abattu ${n.name}`);};
// fuite des pirates nommés → némésis
function npcEnemyTick(){for(const e of enemies){if(!e.npc||e.hunter||e.fled||e.state==='leave')continue;if(e.hp<e.hpMax*0.28&&Math.random()<0.5){e.fled=true;e.state='leave';const n=NP(e.npc);if(!n)continue;n.lvl=Math.min(16,n.lvl+2);
      if(!P.npc.nemesis){P.npc.nemesis=n.id;n.nemesis=true;}radio(npcWho(n),pick(['Tu as gagné cette manche. On se reverra, et je serai mieux armé.','Retiens bien mon nom, coursier.']),'Il s\'enfuit');feed(`${n.name} a fui le combat. Il jure de revenir.`,n);}}}
// ---- avis de recherche (wanted)
const _ccN=customsCheck;customsCheck=function(){const before=P.missions.length+illegalUnits();_ccN();if(P.missions.length+illegalUnits()<before){P.wanted=Math.min(100,(P.wanted||0)+30);}};
const _afN=window.afterDeliver;window.afterDeliver=afterDeliver=function(m,bd){_afN(m,bd);if(m.type==='smug')P.wanted=Math.min(100,(P.wanted||0)+8);if(m.secret==='captive'&&!m.freed)P.wanted=Math.min(100,(P.wanted||0)+20);
  if(m.type!=='smug'&&!m.secret){ensureNpc();const t=P.npc.list.filter(n=>n.alive&&n.job==='trader'&&n.sys===P.sys);if(t.length)relAdd(pick(t),1);}};
setInterval(()=>{if(state==='fly'&&P.wanted>0)P.wanted=Math.max(0,P.wanted-1);},30000);
// ---- onglet Pilote : annuaire + classements
let npcFilter='all',npcSort='rel';
function npcTabHTML(){ensureNpc();const L=P.npc.list.filter(n=>n.alive&&(n.met||n.heard||n.rival||n.id===P.npc.nemesis||n.hunting)&&(npcFilter==='all'||n.job===npcFilter));const sorted=L.sort((a,b)=>npcSort==='rel'?(b.met-a.met)||(b.rel-a.rel):b.lvl-a.lvl);
  const f=[['all','Tous'],['trader','Commerçants'],['hunter','Chasseurs'],['pirate','Pirates'],['smuggler','Contrebandiers'],['explorer','Explorateurs']];
  return `<div class="subtabs">${f.map(([k,l])=>`<button class="${npcFilter===k?'on':''}" data-act="x-nf" data-k="${k}">${l}</button>`).join('')}</div>
   ${P.wanted>=20?`<p class="warn">Avis de recherche : ${Math.round(P.wanted)} / 100${P.wanted>=40?' · des chasseurs de primes acceptent des contrats sur toi':''}</p>`:''}
   ${sorted.length?'':'<p class="muted">Tu ne connais encore personne. Les pilotes apparaissent ici quand tu les croises en vol, que tu les contactes ou qu\'on parle d\'eux près de toi.</p>'}<div class="npclist">${sorted.map(n=>`<button class="npcrow ${n.rival?'rival':''} ${n.id===P.npc.nemesis?'nem':''}" data-act="x-npc" data-k="${n.id}">${portrait(npcPal(n),'s')}<span><b>${esc(n.name)}${n.rival?' <em>Rival</em>':''}${n.id===P.npc.nemesis?' <em>Némésis</em>':''}${P.npc.wing===n.id?' <em>Ailier</em>':''}</b><small>${NJOB[n.job].n} · niv. ${n.lvl} · ${n.jail?'en cellule':S[n.sys].name}</small></span><i class="relb"><u style="width:${Math.abs(n.rel)/2}%;${n.rel<0?'right:50%;background:#ff4d5e':'left:50%'}"></u></i><small>${n.met?(n.rel>0?'+':'')+n.rel:'inconnu'}</small></button>`).join('')}</div>`;}
function rankHTML(){ensureNpc();const pv=Math.round(P.credits+(typeof shipValue==='function'?shipValue():0));const me={name:'Toi',me:true,fortune:pv,kills:(P.stats.kills||0),deliv:(P.stats.deliv||0)};
  const L=P.npc.list.filter(n=>n.alive).map(n=>({name:(n.met||n.heard||n.rival)?n.name:'Pilote inconnu',job:n.job,fortune:n.cr+(SC[n.ship]?SC[n.ship].price*0.5:0),kills:n.stats.kills,deliv:n.stats.deliv}));
  const tbl=(k,lab,fm)=>{const all=L.filter(x=>k!=='kills'||x.job==='hunter'||x.job==='pirate').concat([me]).sort((a,b)=>b[k]-a[k]);const rk=all.indexOf(me)+1;return `<div class="rank"><h4>${lab}</h4><ol>${all.slice(0,8).map(x=>`<li class="${x.me?'me':''}">${esc(x.name)}<b>${fm(x[k])}</b></li>`).join('')}</ol>${rk>8?`<p class="me">${rk}e · Toi <b>${fm(me[k])}</b></p>`:''}</div>`;};
  return `<div class="ranks">${tbl('fortune','Fortune',v=>fmt(Math.round(v))+' cr')}${tbl('deliv','Livraisons',v=>v)}${tbl('kills','Pirates abattus',v=>v)}</div>`;}
function npcSheet(id){const n=NP(id);if(!n)return;const w=npcWho(n);
  showSheet(`<header><span class="tag" style="background:${hex(NJOB[n.job].col)};color:#000">${NJOB[n.job].n}</span><h2>${esc(n.name)}</h2></header><div class="dlg">${portrait(w.pal,'l')}<div class="who"><b>${esc(SC[n.ship]?SC[n.ship].name:'')} · niveau ${n.lvl}</b><small>Caractère : ${n.pers} · ${n.jail?'en cellule':'vu à '+S[n.sys].name} · fortune estimée ${fmt(Math.round(n.cr/1000)*1000)} cr</small>
   <p class="say">Relation : <b>${n.met?(n.rel>0?'+':'')+n.rel:'jamais rencontré'}</b>${n.rival?' · ton rival commercial':''}${n.id===P.npc.nemesis?' · ta némésis':''}${n.hunting?' · il te traque':''}</p></div></div>
   <h3>Historique</h3><ul class="nhist">${n.hist.length?n.hist.map(h=>`<li>${esc(h.txt)}</li>`).join(''):'<li class="muted">Rien de notable pour l\'instant.</li>'}</ul>
   <p class="muted">Croise-le en vol et approche-toi pour le contacter : commerce, aide, nouvelles${n.job==='hunter'?', ou l\'engager comme ailier':''}.</p><footer><span></span><button class="btn" data-act="close">Fermer</button></footer>`);}
let pilNpcSub='annuaire';
const _pilN=pilotTab;pilotTab=function(){if(pilTab!=='npc'){let h=_pilN();return h.replace('<div class="subtabs">','<div class="subtabs"><button class="" data-act="x-pil" data-k="npc">Pilotes</button>');}
  const t=pilTab;pilTab='__';let h=_pilN();pilTab=t;h=h.replace('<div class="subtabs">','<div class="subtabs"><button class="on" data-act="x-pil" data-k="npc">Pilotes</button>');
  return h+`<div class="subtabs sm"><button class="${pilNpcSub==='annuaire'?'on':''}" data-act="x-ns" data-k="annuaire">Annuaire</button><button class="${pilNpcSub==='rank'?'on':''}" data-act="x-ns" data-k="rank">Classements</button><button class="${pilNpcSub==='feed'?'on':''}" data-act="x-ns" data-k="feed">Fil radio</button></div>`+
   (pilNpcSub==='rank'?rankHTML():pilNpcSub==='feed'?`<ul class="nhist">${(P.npc.feed||[]).map(f=>`<li><small>${S[f.sys]?esc(S[f.sys].name):''}</small> ${esc(f.txt)}</li>`).join('')||'<li class="muted">Silence radio.</li>'}</ul>`:npcTabHTML());};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="x-nf"],[data-act="x-npc"],[data-act="x-ns"]');if(!b)return;e.stopPropagation();const a=b.dataset.act;
  if(a==='x-nf'){npcFilter=b.dataset.k;renderDock();}else if(a==='x-ns'){pilNpcSub=b.dataset.k;renderDock();}else npcSheet(b.dataset.k);},true);
// radio des stations : nouvelles des pilotes mêlées aux annonces
const _rlN=radioLine;radioLine=function(){ensureNpc();const f=P.npc.feed.filter(x=>x.sys===P.sys||nb(P.sys).includes(x.sys)).slice(0,4);return f.length&&radioIdx%2?f[(radioIdx>>1)%f.length].txt:_rlN();};
// ---- boucle
let npcT=0;
const _fxTickN=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickN(dt,run);if(!run||state==='start')return;ensureNpc();trimNpc();
  if(state==='fly'){updNpcActors(dt);updWing(dt);npcEnemyTick();if(wingActor)wingActor.marker.pos=wingActor.root.position;npcT+=dt;if(npcT>40){npcT=0;npcStep();}}};
const _dockN=dock;dock=function(extra,stId){_dockN(extra,stId);if(P.npc){npcStep();P.npc.visits=(P.npc.visits||0)+1;setTimeout(()=>{if(state==='docked'&&!sheetOpen)rivalSteal();},20000);}};
ensureNpc();trimNpc();
