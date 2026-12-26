/* ================= COMPAGNIE DE FRET : licence, siège, flotte, pilotes, routes, incidents, rangs ================= */
const CO_LOGOS=[
 ['Étoile','M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z'],
 ['Comète','M3 21l9-9M8 21l7-7M3 16l7-7M14 3a7 7 0 100 14 7 7 0 000-14z'],
 ['Chevron','M3 6l9 6 9-6v5l-9 6-9-6zM3 14l9 6 9-6'],
 ['Hexagone','M12 2l9 5v10l-9 5-9-5V7zM12 7l4.5 2.5v5L12 17l-4.5-2.5v-5z'],
 ['Aile','M2 14c6-1 9-5 10-11 1 6 4 10 10 11-4 1-7 3-10 7-3-4-6-6-10-7z'],
 ['Planète','M12 5a7 7 0 100 14 7 7 0 000-14zM1 14c4-3 18-7 22-6'],
 ['Ancre','M12 2a3 3 0 100 6 3 3 0 000-6zM12 8v14M5 15c0 4 3 7 7 7s7-3 7-7M8 12h8'],
 ['Éclair','M13 2L4 14h7l-2 8 9-12h-7z']];
const CO_COLS=['#f2b632','#00f0ff','#ff2bd6','#7dffb0','#ff4d5e','#a8b8ff','#ff8a1a','#e9ecef'];
const CO_RANKS=[{n:'Artisan',min:0,ships:2,k:1},{n:'Transporteur',min:40000,ships:4,k:1.05},{n:'Compagnie',min:150000,ships:6,k:1.1},{n:'Consortium',min:400000,ships:8,k:1.15}];
const CO_TRAITS={prudent:['Prudent','−30 % d\'incidents'],fonceur:['Fonceur','Trajets 15 % plus rapides, plus d\'incidents'],radin:['Économe','Salaire −20 %'],charmeur:['Charmeur','Recettes +10 %'],passeur:['Passeur','+20 % sur les routes dangereuses'],mecano:['Mécano','Abîme moins le vaisseau'],raleur:['Râleur','Moral qui baisse vite'],fidele:['Fidèle','Moral solide']};
const CO_FIRST=['Mira','Joss','Talia','Brek','Nadia','Oskar','Lune','Pavel','Sasha','Iris','Dario','Kenji','Zoé','Malo','Yara','Ivo','Nell','Rafe','Suki','Gaspard'];
const CO_LAST=['Varn','Okafor','Lind','Morel','Castell','Ruiz','Vega','Novak','Hale','Duret','Sato','Kowal','Blanc','Ferro','Moss'];
const CO_CYCLE=600,LEG_BASE=150;
const coRank=()=>{const e=P.co.earned||0;let r=0;CO_RANKS.forEach((x,i)=>{if(e>=x.min)r=i;});return r;};
const coHQ=()=>ST[P.co.hq];
const shipCo=x=>SC[x.ship];
function coLogoSVG(i,col,sz){return `<svg viewBox="0 0 24 24" width="${sz||28}" height="${sz||28}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="${CO_LOGOS[i][1]}"/></svg>`;}
function mkPal(R){const skins=['#f6d2b8','#e9c8a0','#c78b63','#b07a52','#8a5a3a','#d6a684'],hairs=['#2b2f5a','#3a2a1c','#e9ecef','#ff7ae5','#5fd0c8','#c8641e','#0f1a24','#f2b632'];
  return {bg:pick(['#123a3d','#3a1c08','#1a1640','#0c1c30','#0b2f3d','#2a1030']),skin:pick(skins),hair:pick(hairs),acc:pick(CO_COLS),style:Math.random()<0.5?0:1};}
function newPilot(){const st=()=>1+Math.floor(Math.random()*5);const t=pick(Object.keys(CO_TRAITS)),p={id:'p'+Date.now().toString(36)+Math.floor(Math.random()*999),name:pick(CO_FIRST)+' '+pick(CO_LAST),pal:mkPal(),trait:t,prud:st(),rap:st(),deb:st(),lvl:1,xp:0,morale:70+Math.floor(Math.random()*20)};
  p.salary=Math.round((260+(p.prud+p.rap+p.deb)*45)*(t==='radin'?0.8:1)/10)*10;return p;}
function coRecruits(){const c=P.co;if(!c.pool||!c.poolT||flightClock-c.poolT>1200){c.pool=[newPilot(),newPilot(),newPilot(),newPilot()];c.poolT=flightClock;}return c.pool;}
const coPilot=id=>P.co.pilots.find(p=>p.id===id);
function coLog(text,amt){P.co.ledger.unshift({t:flightClock,text,amt:amt||0});P.co.ledger.length=Math.min(P.co.ledger.length,60);P.co.unread=(P.co.unread||0)+1;if(amt)P.co.since=(P.co.since||0)+amt;}

// ---------- la licence (Orla Vance, Guilde marchande) ----------
Object.assign(CHARS,{orla:{name:'Orla Vance',role:'Agente des licences de la Guilde',st:'prime',pal:{bg:'#1f2a14',skin:'#e9c8a0',hair:'#c8641e',acc:'#f2b632',style:1}}});
const _chCo=contactsHere;contactsHere=function(){return _chCo().filter(([k])=>k!=='orla'||(!P.co&&pilotLvl()>=6));};
const _ttCo=talkTo;talkTo=function(k){if(k!=='orla')return _ttCo(k);
  if(P.co)return talk('orla',`${P.co.name} fait parler d'elle à la Guilde. Continue comme ça.`,[{label:'Merci'}],'Guilde marchande');
  dialogue([{who:'orla',text:'On me dit que tu es l\'une des meilleures coursières du secteur. La Guilde délivre des licences de transporteur aux pilotes qui ont fait leurs preuves.'},{who:'orla',text:'Avec une licence, tu fondes ta compagnie : un siège, des vaisseaux, des pilotes qui volent pour toi. Ça coûte 15 000 cr, frais de licence et premier loyer compris.'}],
    [{label:'Voir la licence',fn:()=>{dockTab='company';renderDock(true);}},{label:'Plus tard',ghost:true}],'Licence de transporteur');};
const _htCo=hubTodo;hubTodo=function(){const it=_htCo();
  if(!P.co&&pilotLvl()>=6&&P.at==='prime')it.push(`<div class="todo q">${portrait('orla','s')}<span><b>Orla Vance propose une licence de transporteur</b>Fonde ta compagnie de fret</span><button class="btn sm" data-act="x-talk" data-k="orla">Parler</button></div>`);
  if(P.co){for(const inc of P.co.inc||[])it.unshift(`<div class="todo bad">${ic('warn','#ff4d5e')}<span><b>${esc(P.co.name)} · ${esc(inc.title)}</b>${esc(inc.short)}</span><button class="btn sm" data-act="x-coinc" data-id="${inc.id}">Décider</button></div>`);
    if(P.co.unread&&P.co.since)it.push(`<div class="todo ok">${coLogoSVG(P.co.logo,P.co.c1,22)}<span><b>Rapport de ${esc(P.co.name)}</b>${P.co.since>=0?'+':''}${fmt(P.co.since)} cr depuis ta dernière visite</span><button class="btn sm" data-act="tab" data-k="company">Voir</button></div>`);}
  return it;};

// ---------- fondation ----------
let coDraft=null;
function coFound(){const d=coDraft;if(!d)return;const name=(d.name||'').trim().slice(0,28);if(name.length<2){toast('Donne un nom à ta compagnie','bad');return;}
  if(pilotLvl()<6){toast('Licence réservée aux pilotes de niveau 6','bad');return;}if(P.credits<15000){toast('Il te faut 15 000 cr','bad');return;}
  P.credits-=15000;P.co={name,logo:d.logo,c1:d.c1,c2:d.c2,hq:d.hq,earned:0,fleet:[],pilots:[],ledger:[],inc:[],cycT:0,unread:0,since:0,founded:flightClock};
  coLog(`Fondation de ${name} · siège à ${stName(d.hq)}`,0);P.co.unread=0;P.co.since=0;coDraft=null;sfx.cash&&sfx.cash();gainXp(200);
  toast(`${name} est fondée ! Recrute un pilote et achète un premier vaisseau.`,'good');logE(`Fondation de la compagnie ${name}`);renderDock(true);}
function foundHTML(){if(!coDraft)coDraft={name:'Fret Néon',logo:0,c1:'#f2b632',c2:'#00f0ff',hq:P.at&&ST[P.at].main?P.at:'prime'};const d=coDraft,lv=pilotLvl(),ok=lv>=6&&P.credits>=15000;
  const hqs=Object.values(ST).filter(s=>s.main&&known(stSys(s.id)));
  return `<div class="cofound"><div class="cfprev" style="--c1:${d.c1};--c2:${d.c2}">${coLogoSVG(d.logo,d.c1,64)}<b>${esc(d.name||'…')}</b><small>Licence de transporteur · Guilde marchande</small></div>
  <label class="cff"><span>Nom de la compagnie</span><input id="coName" maxlength="28" value="${esc(d.name)}"></label>
  <div class="cff"><span>Emblème</span><div class="cfl">${CO_LOGOS.map((l,i)=>`<button class="${d.logo===i?'on':''}" data-act="x-cologo" data-k="${i}" title="${l[0]}">${coLogoSVG(i,d.logo===i?d.c1:'#9aa3ae',30)}</button>`).join('')}</div></div>
  <div class="cff"><span>Couleur principale</span><div class="cfc">${CO_COLS.map(c=>`<button class="${d.c1===c?'on':''}" style="background:${c}" data-act="x-coc1" data-k="${c}" aria-label="${c}"></button>`).join('')}</div></div>
  <div class="cff"><span>Couleur secondaire</span><div class="cfc">${CO_COLS.map(c=>`<button class="${d.c2===c?'on':''}" style="background:${c}" data-act="x-coc2" data-k="${c}" aria-label="${c}"></button>`).join('')}</div></div>
  <label class="cff"><span>Siège (station principale)</span><select id="coHq">${hqs.map(s=>`<option value="${s.id}" ${d.hq===s.id?'selected':''}>${esc(s.name)} · ${esc(S[stSys(s.id)].name)}</option>`).join('')}</select></label>
  <div class="cfgo"><button class="btn big" data-act="x-cofound" ${ok?'':'disabled'}>Fonder la compagnie · 15 000 cr</button>${ok?'':`<span class="warn">${lv<6?`Niveau de pilote 6 requis (tu es niveau ${lv})`:`Il te manque ${fmt(15000-P.credits)} cr`}</span>`}</div></div>`;}

// ---------- simulation ----------
function coLegTime(f){const sh=shipCo(f),pl=coPilot(f.pilot),j=Math.max(1,dist(f.route.a,f.route.b));let t=(LEG_BASE*j+60)*(60/Math.max(40,sh.speed));if(pl){t*=1-0.04*(pl.rap-3);if(pl.trait==='fonceur')t*=0.85;}return t;}
function coLegGain(f){const sh=shipCo(f),pl=coPilot(f.pilot),j=Math.max(1,dist(f.route.a,f.route.b)),dg=Math.max(S[f.route.a].danger||0,S[f.route.b].danger||0);
  let g=(380*j+9*sh.hold+40*(sh.cab||0))*(1+0.3*dg)*CO_RANKS[coRank()].k*rnd(0.82,1.18);if(pl){g*=1+0.04*(pl.deb-3)+0.02*(pl.lvl-1);if(pl.trait==='charmeur')g*=1.1;if(pl.trait==='passeur'&&dg>0.4)g*=1.2;}
  if(f.bonus&&f.bonus.n>0){g*=1.4;f.bonus.n--;}
  return Math.round(g-55*j);}
let incId=1;
function coIncident(f){const pl=coPilot(f.pilot),sys=f.dir?f.route.a:f.route.b,dg=S[sys].danger||0,R=Math.random();let inc;
  if(R<0.25)inc={type:'storm',title:'Tempête',short:`${pl.name} est bloqué par une tempête à ${S[sys].name}`};
  else if(R<0.45&&S[sys].strict)inc={type:'customs',title:'Douane',short:`${pl.name} est retenu à la douane de ${S[sys].name}`};
  else if(R<0.7&&dg>0.1)inc={type:'pirates',title:'Pirates',short:`${pl.name} est encerclé par des pirates à ${S[sys].name}`};
  else if(R<0.85&&pl.lvl>=2)inc={type:'poach',title:'Débauchage',short:`Une compagnie rivale veut recruter ${pl.name}`};
  else inc={type:'deal',title:'Opportunité',short:`Un client propose un contrat exclusif sur la ligne de ${pl.name}`};
  inc.id=incId++ +'_'+Math.floor(Math.random()*1e5);inc.fleet=f.id;f.state='wait';P.co.inc.push(inc);coLog(`Incident · ${inc.short}`,0);
  if(state==='fly')radio({name:pl.name,pal:pl.pal},inc.short+' Je t\'attends à ta prochaine escale, patron.',P.co.name);}
function coResolve(id){const c=P.co,inc=c.inc.find(x=>x.id===id);if(!inc)return;const f=c.fleet.find(x=>x.id===inc.fleet),pl=f&&coPilot(f.pilot);
  const done=(msg,amt)=>{c.inc=c.inc.filter(x=>x!==inc);if(f&&f.state==='wait')f.state=f.pilot&&f.route?'run':'idle';if(amt)P.credits+=amt;coLog(msg,amt);renderDock();};
  if(!f||!pl){done('Incident clos',0);return;}const who={name:pl.name,pal:pl.pal};
  const ch={storm:[{label:'Attendre la fin de la tempête',sub:'Trajet rallongé, aucun risque',fn:()=>{f.p=Math.max(0,f.p-0.25);pl.morale=Math.min(100,pl.morale+3);done(`${pl.name} a attendu la fin de la tempête`,0);}},
      {label:'Forcer le passage',sub:'Gain de temps, risque d\'abîmer la coque',fn:()=>{if(Math.random()<0.5){f.hull=Math.max(5,f.hull-25);done(`${pl.name} a forcé la tempête : coque −25 %`,0);}else done(`${pl.name} a traversé la tempête sans casse`,0);}}],
    customs:[{label:'Payer la caution · 1 500 cr',sub:'Le moral de l\'équipe remonte',fn:()=>{if(P.credits<1500){toast('Pas assez de crédits','bad');return;}P.credits-=1500;c.pilots.forEach(p=>p.morale=Math.min(100,p.morale+6));done(`Caution payée pour ${pl.name}`,-1500);}},
      {label:'Le laisser se débrouiller',sub:'Il perd beaucoup de moral, vaisseau immobilisé',fn:()=>{pl.morale=Math.max(0,pl.morale-35);f.p=0;done(`${pl.name} s'est débrouillé seul à la douane (moral en baisse)`,0);}}],
    pirates:[{label:'Payer la rançon · 800 cr',sub:'Aucun risque',fn:()=>{if(P.credits<800){toast('Pas assez de crédits','bad');return;}P.credits-=800;done(`Rançon payée pour ${pl.name}`,-800);}},
      {label:'Se battre',sub:`Débrouillardise ${pl.deb}/5 : victoire = butin, défaite = coque très abîmée`,fn:()=>{if(Math.random()<0.25+pl.deb*0.12){const g=600+Math.floor(Math.random()*900);pl.xp+=40;done(`${pl.name} a repoussé les pirates et récupéré du butin`,g);}else{f.hull=Math.max(5,f.hull-40);pl.morale=Math.max(0,pl.morale-12);done(`${pl.name} a perdu le combat : coque −40 %`,0);}}}],
    poach:[{label:`Augmenter son salaire · +30 %`,sub:'Il reste et son moral grimpe',fn:()=>{pl.salary=Math.round(pl.salary*1.3/10)*10;pl.morale=Math.min(100,pl.morale+25);done(`${pl.name} reste, salaire augmenté`,0);}},
      {label:'Prime de fidélité · 1 000 cr',sub:'Il reste pour cette fois',fn:()=>{if(P.credits<1000){toast('Pas assez de crédits','bad');return;}P.credits-=1000;pl.morale=Math.min(100,pl.morale+12);done(`Prime de fidélité versée à ${pl.name}`,-1000);}},
      {label:'Le laisser partir',ghost:true,fn:()=>{c.pilots=c.pilots.filter(p=>p!==pl);f.pilot=null;f.state='idle';done(`${pl.name} a rejoint une compagnie rivale`,0);}}],
    deal:[{label:'Accepter l\'exclusivité',sub:'3 prochains trajets +40 %, mais la ligne ne peut pas changer',fn:()=>{f.bonus={n:3};f.lock=true;done(`Contrat exclusif signé sur la ligne de ${pl.name}`,0);}},
      {label:'Refuser',ghost:true,fn:()=>done('Contrat exclusif refusé',0)}]}[inc.type];
  dialogue([{who,text:inc.short+'. Qu\'est-ce qu\'on fait, patron ?'}],ch,`${c.name} · ${inc.title}`);}
function coTick(dt){const c=P.co;if(!c)return;
  for(const f of c.fleet){if(f.state!=='run'||!f.route||!f.pilot)continue;const pl=coPilot(f.pilot);if(!pl){f.state='idle';continue;}
    f.p+=dt/coLegTime(f);if(f.p<1)continue;f.p=0;f.dir=!f.dir;
    const g=coLegGain(f);c.earned+=Math.max(0,g);f.earned=(f.earned||0)+g;P.credits+=g;pl.xp+=25;if(pl.xp>=pl.lvl*120){pl.xp=0;pl.lvl++;coLog(`${pl.name} passe niveau ${pl.lvl}`,0);}
    const to=f.dir?f.route.a:f.route.b,from=f.dir?f.route.b:f.route.a,dg=Math.max(S[to].danger||0,S[from].danger||0);
    let wear=Math.random()*(4+dg*14);if(pl.trait==='mecano')wear*=0.5;wear*=1-0.08*(pl.prud-3);f.hull=Math.max(5,f.hull-wear);
    let mor=-(dg*6)-1;if(pl.trait==='raleur')mor*=1.8;if(pl.trait==='fidele')mor*=0.5;pl.morale=clamp(pl.morale+mor,0,100);
    coLog(`${pl.name} · ${S[from].name} → ${S[to].name}`,g);
    const r0=coRank();if(coRank()>r0){}
    if(f.hull<30){f.state='repair';coLog(`${shipCo(f).name} de ${pl.name} rentre au siège pour réparations`,0);continue;}
    let pi=0.1+dg*0.22-0.03*(pl.prud-3);if(pl.trait==='prudent')pi*=0.7;if(pl.trait==='fonceur')pi*=1.3;if(Math.random()<pi&&c.inc.length<4)coIncident(f);
    if(pl.morale<15&&Math.random()<0.5){c.pilots=c.pilots.filter(p=>p!==pl);f.pilot=null;f.state='idle';coLog(`${pl.name} démissionne : moral au plus bas`,0);toast(`${pl.name} a démissionné de ${c.name}`,'bad');}}
  c.cycT+=dt;if(c.cycT>=CO_CYCLE){c.cycT=0;const sal=c.pilots.reduce((a,p)=>a+p.salary,0),rent=400+200*coRank();const tot=sal+rent;if(P.credits>=tot){P.credits-=tot;coLog(`Salaires (${c.pilots.length}) et loyer du siège`,-tot);}else{const paid=Math.max(0,P.credits);P.credits=0;c.pilots.forEach(p=>p.morale=Math.max(0,p.morale-15));coLog(`Salaires impayés : il manquait ${fmt(tot-paid)} cr, le moral chute`,-paid);toast(`${c.name} : salaires impayés, l'équipe gronde`,'bad');}
    for(const p of c.pilots){const busy=c.fleet.some(f=>f.pilot===p.id&&f.state==='run');if(!busy)p.morale=Math.min(100,p.morale+6);}
    const rk=coRank();if(rk>(c.rankSeen||0)){c.rankSeen=rk;toast(`${c.name} passe au rang ${CO_RANKS[rk].n} ! Flotte max ${CO_RANKS[rk].ships} vaisseaux`,'good');logE(`${c.name} : rang ${CO_RANKS[rk].n}`);}}}

// ---------- onglet Compagnie ----------
let coSub='fleet';
function coSubtabs(){const c=P.co;return `<div class="subtabs hsub cosubs">${[['fleet','Flotte'],['pilots','Pilotes'],['buy','Concession'],['log','Journal']].map(([k,l])=>`<button class="${coSub===k?'on':''}" data-act="x-cosub" data-k="${k}">${l}${k==='fleet'&&c.inc.length?` (${c.inc.length})`:''}</button>`).join('')}</div>`;}
function companyTab(){if(!P.co)return foundHTML();const c=P.co,rk=coRank(),R=CO_RANKS[rk],nx=CO_RANKS[rk+1],atHQ=P.at===c.hq;c.unread=0;
  const prog=nx?clamp((c.earned-R.min)/(nx.min-R.min),0,1):1;
  let h=`<div class="cohd" style="--c1:${c.c1};--c2:${c.c2}">${coLogoSVG(c.logo,c.c1,46)}<div><b>${esc(c.name)}</b><small>Rang ${R.n} · siège ${esc(stName(c.hq))} · ${c.fleet.length}/${R.ships} vaisseaux · ${c.pilots.length} pilote${c.pilots.length>1?'s':''}</small>
    <div class="corank"><i><b style="width:${prog*100}%"></b></i><span>${nx?`${fmt(c.earned)} / ${fmt(nx.min)} cr gagnés pour devenir ${nx.n}`:'Rang maximum atteint'}</span></div></div>
    <div class="coside"><span>Charges toutes les 10 min</span><b>${fmt(c.pilots.reduce((a,p)=>a+p.salary,0)+400+200*rk)} cr</b><span>Depuis ta dernière visite</span><b class="${(c.since||0)>=0?'okc':'warn'}">${(c.since||0)>=0?'+':''}${fmt(c.since||0)} cr</b></div></div>`;
  c.since=0;

  if(coSub==='fleet'){if(!c.fleet.length)h+=`<p class="muted">Aucun vaisseau. Va dans « Concession » pour acheter ton premier vaisseau de flotte.</p>`;
    const sysK=SYS.filter(s=>known(s.id));
    h+=`<div class="cofl">${c.fleet.map(f=>{const sh=shipCo(f),pl=coPilot(f.pilot),inc=c.inc.find(i=>i.fleet===f.id),rep=Math.ceil((100-f.hull)*sh.hull*0.06);
      const stt=f.state==='run'?`En route · ${f.dir?S[f.route.b].name+' → '+S[f.route.a].name:S[f.route.a].name+' → '+S[f.route.b].name} · ${Math.round(f.p*100)} %`:f.state==='wait'?'En attente de ta décision':f.state==='repair'?'Au siège, à réparer':'Au siège, à l\'arrêt';
      return `<article class="cofc ${f.state}"><div class="cft"><b>${esc(f.name)}</b><small>${esc(sh.name)} · soute ${sh.hold} · vitesse ${sh.speed}</small></div>
      <div class="cfs">${stt}</div><div class="gau"><div class="gl"><span>Coque</span><b>${Math.round(f.hull)} %</b></div><i><b style="width:${f.hull}%;background:${lvlCol(f.hull,100)}"></b></i></div>
      <label class="cfr"><span>Pilote</span><select data-co="pilot" data-id="${f.id}" ${f.lock?'disabled':''}><option value="">— Aucun —</option>${c.pilots.map(p=>{const busy=c.fleet.some(o=>o!==f&&o.pilot===p.id);return `<option value="${p.id}" ${f.pilot===p.id?'selected':''} ${busy?'disabled':''}>${esc(p.name)}${busy?' (occupé)':''}</option>`;}).join('')}</select></label>
      <div class="cfr2"><label class="cfr"><span>De</span><select data-co="ra" data-id="${f.id}" ${f.lock?'disabled':''}>${sysK.map(s=>`<option value="${s.id}" ${f.route&&f.route.a===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
      <label class="cfr"><span>Vers</span><select data-co="rb" data-id="${f.id}" ${f.lock?'disabled':''}>${sysK.map(s=>`<option value="${s.id}" ${f.route&&f.route.b===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label></div>
      ${f.route&&f.route.a!==f.route.b?`<small class="muted">${dist(f.route.a,f.route.b)} saut${dist(f.route.a,f.route.b)>1?'s':''} · environ ${fmt(Math.round(coLegGain({...f,bonus:null})/(coLegTime(f)/60)))} cr/min · danger ${dangerTxt(Math.max(S[f.route.a].danger,S[f.route.b].danger))}${f.lock?' · contrat exclusif':''}</small>`:''}
      <div class="cfb">${inc?`<button class="btn sm" data-act="x-coinc" data-id="${inc.id}">Décider : ${esc(inc.title)}</button>`:''}
        ${f.state==='repair'||f.hull<100?`<button class="btn sm" data-act="x-corep" data-id="${f.id}" ${atHQ?'':'disabled'} title="${atHQ?'':'Au siège uniquement'}">Réparer · ${fmt(rep)} cr</button>`:''}
        ${f.state==='run'?`<button class="btn sm ghost" data-act="x-costop" data-id="${f.id}">Rappeler au siège</button>`:f.state!=='wait'?`<button class="btn sm" data-act="x-cogo" data-id="${f.id}">Lancer la ligne</button>`:''}
        <small class="muted">Rapporté : ${fmt(f.earned||0)} cr</small></div></article>`;}).join('')}</div>`;}
  else if(coSub==='pilots'){h+=`<div class="copl">${c.pilots.map(p=>pilotCard(p,false)).join('')||'<p class="muted">Aucun pilote pour l\'instant.</p>'}</div>`;
    h+=`<h3>Candidats ${atHQ?'au siège':''}</h3>`;
    if(!atHQ)h+=`<p class="muted">Les candidats se présentent à ton siège (${esc(stName(c.hq))}). Reviens-y pour recruter.</p>`;
    else if(c.pilots.length>=R.ships)h+=`<p class="muted">Ton rang ${R.n} permet ${R.ships} pilotes maximum.</p>`;
    else h+=`<div class="copl">${coRecruits().map(p=>pilotCard(p,true)).join('')}</div><p class="muted">Nouveaux candidats toutes les 20 min de jeu.</p>`;}
  else if(coSub==='buy'){const full=c.fleet.length>=R.ships;h+=`<p class="muted">Les vaisseaux de flotte sont livrés à ton siège. ${full?`<b class="warn">Flotte pleine pour le rang ${R.n}.</b>`:''}</p><div class="cobuy">${SHIPCAT.filter(x=>x.cat==='Cargo'||x.hold>=20).sort((a,b)=>shipPrice(a)-shipPrice(b)).slice(0,8).map(x=>{const pr=Math.round(shipPrice(x)*0.9);
      return `<article class="cofc"><div class="cft"><b>${esc(x.name)}</b><small>${esc(x.cat)} · ${RAR[x.r]}</small></div><div class="cfs">Soute ${x.hold} · cabines ${x.cab} · vitesse ${x.speed} · coque ${x.hull}</div><div class="cfb"><button class="btn sm" data-act="x-cobuy" data-k="${x.id}" ${full||P.credits<pr?'disabled':''}>Acheter · ${fmt(pr)} cr</button></div></article>`;}).join('')}</div>`;}
  else{h+=`<ul class="colog">${c.ledger.slice(0,40).map(l=>`<li><span>${esc(l.text)}</span>${l.amt?`<b class="${l.amt>0?'okc':'warn'}">${l.amt>0?'+':''}${fmt(l.amt)}</b>`:''}</li>`).join('')}</ul>`;}
  return h;}
function pilotCard(p,rec){const tr=CO_TRAITS[p.trait],st=(l,v)=>`<span class="pst"><small>${l}</small>${'<i class="f"></i>'.repeat(v)}${'<i></i>'.repeat(5-v)}</span>`,f=P.co.fleet.find(x=>x.pilot===p.id);
  return `<article class="copc">${portrait(p.pal,'s')}<div class="cpi"><b>${esc(p.name)}</b><small>${rec?'Candidat':'Niveau '+p.lvl}${f?' · '+esc(f.name):''} · ${fmt(p.salary)} cr / 10 min</small>
    <div class="psts">${st('Prudence',p.prud)}${st('Rapidité',p.rap)}${st('Débrouille',p.deb)}</div><small class="tr"><b>${tr[0]}</b> · ${tr[1]}</small>
    ${rec?'':`<div class="gau"><div class="gl"><span>Moral</span><b>${Math.round(p.morale)}</b></div><i><b style="width:${p.morale}%;background:${lvlCol(p.morale,100)}"></b></i></div>`}
    <div class="cfb">${rec?`<button class="btn sm" data-act="x-cohire" data-k="${p.id}">Recruter</button>`:`<button class="btn sm" data-act="x-cobonus" data-k="${p.id}">Prime · 500 cr</button><button class="btn sm ghost" data-act="x-cofire" data-k="${p.id}">Renvoyer</button>`}</div></div></article>`;}

// ---------- actions ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="x-co"]');if(!b||!$('#dock').contains(b)&&!$('#sheet').contains(b))return;const a=b.dataset.act,k=b.dataset.k,id=b.dataset.id,c=P.co;e.stopPropagation();
  if(a==='x-cologo'){coDraft.logo=+k;renderDock();return;}if(a==='x-coc1'){coDraft.c1=k;renderDock();return;}if(a==='x-coc2'){coDraft.c2=k;renderDock();return;}if(a==='x-cofound'){coFound();return;}
  if(!c)return;const f=c.fleet.find(x=>x.id===id);
  if(a==='x-cosub'){coSub=k;renderDock(true);}
  else if(a==='x-coinc'){coResolve(id);}
  else if(a==='x-cobuy'){const x=SC[k],pr=Math.round(shipPrice(x)*0.9);if(c.fleet.length>=CO_RANKS[coRank()].ships||P.credits<pr)return;P.credits-=pr;c.fleet.push({id:'f'+Date.now().toString(36),ship:k,name:`${c.name.split(' ')[0]} ${['I','II','III','IV','V','VI','VII','VIII'][c.fleet.length]||c.fleet.length+1}`,pilot:null,route:{a:stSys(c.hq),b:stSys(c.hq)},state:'idle',p:0,dir:false,hull:100,earned:0});
    coLog(`Achat d'un ${x.name}`,-pr);toast(`${x.name} livré au siège de ${c.name}`,'good');coSub='fleet';renderDock(true);}
  else if(a==='x-cohire'){const p=(c.pool||[]).find(x=>x.id===k);if(!p)return;c.pool=c.pool.filter(x=>x!==p);c.pilots.push(p);coLog(`${p.name} rejoint ${c.name}`,0);toast(`${p.name} rejoint ${c.name}`,'good');renderDock();}
  else if(a==='x-cofire'){const p=coPilot(k);if(!p)return;c.pilots=c.pilots.filter(x=>x!==p);c.fleet.forEach(x=>{if(x.pilot===k){x.pilot=null;x.state='idle';x.lock=false;}});coLog(`${p.name} quitte ${c.name}`,0);renderDock();}
  else if(a==='x-cobonus'){const p=coPilot(k);if(!p||P.credits<500)return;P.credits-=500;p.morale=Math.min(100,p.morale+20);coLog(`Prime versée à ${p.name}`,-500);renderDock();}
  else if(a==='x-corep'&&f){const sh=shipCo(f),r=Math.ceil((100-f.hull)*sh.hull*0.06);if(P.credits<r){toast('Pas assez de crédits','bad');return;}P.credits-=r;f.hull=100;if(f.state==='repair')f.state='idle';coLog(`Réparation de ${f.name}`,-r);renderDock();}
  else if(a==='x-cogo'&&f){if(!f.pilot){toast('Choisis d\'abord un pilote','bad');return;}if(!f.route||f.route.a===f.route.b){toast('Choisis deux systèmes différents','bad');return;}if(f.hull<30){toast('Répare le vaisseau avant','bad');return;}f.state='run';f.p=0;f.dir=false;coLog(`${f.name} ouvre la ligne ${S[f.route.a].name} ↔ ${S[f.route.b].name}`,0);renderDock();}
  else if(a==='x-costop'&&f){f.state='idle';f.lock=false;f.bonus=null;coLog(`${f.name} rappelé au siège`,0);renderDock();}},true);
document.addEventListener('change',e=>{const t=e.target;if(t.id==='coName'&&coDraft){coDraft.name=t.value;const pv=document.querySelector('.cfprev b');if(pv)pv.textContent=t.value||'…';return;}if(t.id==='coHq'&&coDraft){coDraft.hq=t.value;return;}
  const k=t.dataset&&t.dataset.co;if(!k||!P.co)return;const f=P.co.fleet.find(x=>x.id===t.dataset.id);if(!f)return;
  if(k==='pilot'){f.pilot=t.value||null;if(!f.pilot&&f.state==='run')f.state='idle';}else if(k==='ra'){f.route.a=t.value;if(f.state==='run'){f.p=0;}}else if(k==='rb'){f.route.b=t.value;if(f.state==='run')f.p=0;}renderDock();},true);
document.addEventListener('input',e=>{if(e.target.id==='coName'&&coDraft){coDraft.name=e.target.value;const pv=document.querySelector('.cfprev b');if(pv)pv.textContent=e.target.value||'…';}},true);

// ---------- les vaisseaux de la compagnie dans le monde ----------
const COW={};
function coTint(m,c1,c2){m.traverse(o=>{if(!o.isMesh||!o.material||o.material.isMeshBasicMaterial||!o.material.color)return;o.material=o.material.clone();const l=o.material.color.getHSL({}).l;o.material.color.lerp(new THREE.Color(l>0.45?c1:c2),0.6);});}
function coWhere(f){const pth=path(f.route.a,f.route.b);const pl=f.dir?pth.slice().reverse():pth,n=Math.max(1,pl.length-1);const s=Math.min(n-1,Math.floor(f.p*n)),fr=f.p*n-s;
  const cur=fr<0.5?pl[s]:pl[s+1];return {sys:cur,out:fr<0.5,u:fr<0.5?fr*2:(fr-0.5)*2,next:fr<0.5?pl[s+1]:pl[s],from:pl[s]};}
function coWorldTick(dt){const c=P.co;const live={};if(c&&state==='fly')for(const f of c.fleet){if(f.state!=='run'||!f.route||f.route.a===f.route.b)continue;const w=coWhere(f);if(w.sys!==P.sys)continue;live[f.id]=1;
    let o=COW[f.id];if(!o){let m;try{m=makeShipModel(f.ship,7);}catch(_){continue;}coTint(m,c.c1,c.c2);world.add(m);const pl=coPilot(f.pilot);o=COW[f.id]={m,mk:addMarker(m.position,`${c.name} · ${pl?pl.name:''}`,'npc',null,new THREE.Color(c.c1).getHex())};}
    const stn=stations.find(x=>x.st.main)||stations[0],por=portals.find(p=>p.dest===(w.out?w.next:w.from));if(!stn||!por)continue;
    const a=stn.st.pos.clone().addScaledVector(stn.st.bay,30),b=por.pos.clone().multiplyScalar(0.94);const t=w.out?w.u:1-w.u;const pos=a.clone().lerp(b,t);const prev=o.m.position.clone();o.m.position.copy(pos);
    if(prev.lengthSq()>0&&prev.distanceToSquared(pos)>1e-4)lookFrom(o.m,w.out?prev:pos,w.out?pos:prev);o.mk.pos=o.m.position;}
  for(const id in COW)if(!live[id]){world.remove(COW[id].m);removeMarker(COW[id].mk);delete COW[id];}}
const _lsCo=loadSystem;loadSystem=function(){for(const id in COW){try{removeMarker(COW[id].mk);}catch(_){}delete COW[id];}return _lsCo.apply(this,arguments);};

// ---------- le siège : ton hangar à tes couleurs ----------
const _hpCo=hangarPlace;hangarPlace=function(){_hpCo();if(!HG.g)return;if(HG.co){HG.co.parent&&HG.co.parent.remove(HG.co);HG.co=null;}const c=P.co;if(!c||P.at!==c.hq)return;
  const g=new THREE.Group();const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const k=cv.getContext('2d');k.fillStyle='#07090e';k.fillRect(0,0,1024,256);k.fillStyle=c.c2;k.fillRect(0,0,1024,12);k.fillRect(0,244,1024,12);
  k.save();k.translate(40,38);k.scale(7.5,7.5);k.strokeStyle=c.c1;k.lineWidth=2;k.lineJoin='round';k.stroke(new Path2D(CO_LOGOS[c.logo][1]));k.restore();
  k.fillStyle=c.c1;k.shadowColor=c.c1;k.shadowBlur=20;k.font='700 96px "Chakra Petch",Barlow';k.fillText(c.name.toUpperCase(),250,150);k.shadowBlur=0;k.fillStyle='#c9ced6';k.font='600 40px Barlow';k.fillText(`Siège · rang ${CO_RANKS[coRank()].n}`,252,212);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(28,7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));pl.position.set(0,25,-28.7);g.add(pl);
  c.fleet.filter(f=>f.state!=='run').slice(0,3).forEach((f,i)=>{let m;try{m=makeShipModel(f.ship,7);}catch(_){return;}coTint(m,c.c1,c.c2);const sp=[[-19,-15],[19,-15],[-30,4]][i];m.position.set(sp[0],2.2,sp[1]);m.rotation.y=i===1?-2.2:2.4;g.add(m);});
  HG.g.add(g);HG.co=g;};

// ---------- boucle ----------
const _fxTickCo=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickCo(dt,run);if(!run||state==='start'||!P.co)return;try{coTick(Math.min(dt,0.5));coWorldTick(dt);}catch(e){if(!window.__coErr){window.__coErr=1;console.warn(e);}}};
(()=>{const st=document.createElement('style');st.textContent=`
.cofound{display:grid;gap:12px;max-width:640px}.cfprev{display:flex;align-items:center;gap:14px;padding:14px;background:#0b0d13;border:1px solid var(--c1);border-left:6px solid var(--c2)}
.cfprev b{font:700 26px 'Chakra Petch',Barlow;color:var(--c1)}.cfprev small{display:block;color:#9aa3ae;font-size:12.5px}.cfprev{flex-wrap:wrap}
.cff{display:grid;gap:5px}.cff>span{font:600 12px 'Chakra Petch',Barlow;letter-spacing:.14em;text-transform:uppercase;color:#a9b1bc}
.cff input,.cff select,.cfr select{min-height:42px;background:#0b0d13;color:#e9ecef;border:1px solid #2a2f38;padding:0 10px;font:500 15px Barlow}
.cfl,.cfc{display:flex;flex-wrap:wrap;gap:6px}.cfl button{width:48px;height:48px;background:#0b0d13;border:1px solid #2a2f38;display:grid;place-items:center;cursor:pointer}.cfl button.on{border-color:var(--yel)}
.cfc button{width:40px;height:40px;border:2px solid transparent;cursor:pointer}.cfc button.on{border-color:#fff;outline:2px solid #000}
.cfgo{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cohd{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;padding:10px 12px;background:#0b0d13;border-left:5px solid var(--c1);margin-bottom:8px}
.cohd>div>b{font:700 22px 'Chakra Petch',Barlow;color:var(--c1)}.cohd small{display:block;color:#b3bac4}
.corank{display:grid;gap:3px;margin-top:5px}.corank i{display:block;height:6px;background:#1d222b}.corank i b{display:block;height:100%;background:var(--c2)}.corank span{font-size:12px;color:#9aa3ae}
.coside{display:grid;grid-template-columns:auto auto;gap:2px 10px;font-size:12.5px;color:#9aa3ae;align-items:baseline}.coside b{font:700 15px 'Chakra Petch',Barlow;color:#e9ecef;text-align:right}
.cofl,.cobuy,.copl{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.cofc{background:#0f1218;border:1px solid #1d222b;border-left:3px solid #59616d;padding:10px;display:grid;gap:6px}.cofc.run{border-left-color:#7dffb0}.cofc.wait{border-left-color:#ff4d5e}.cofc.repair{border-left-color:#ffb36b}
.cft b{font:700 16px 'Chakra Petch',Barlow}.cft small{display:block;color:#9aa3ae;font-size:12.5px}.cfs{font-size:13.5px;color:#d2d7de}
.cfr{display:grid;gap:3px;font-size:12px;color:#9aa3ae}.cfr2{display:grid;grid-template-columns:1fr 1fr;gap:6px}.cfb{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.copc{display:flex;gap:10px;background:#0f1218;border:1px solid #1d222b;padding:10px}.copc .pt{width:56px;height:56px;flex:none}.cpi{display:grid;gap:4px;flex:1}.cpi b{font:700 15px 'Chakra Petch',Barlow}.cpi small{color:#9aa3ae;font-size:12.5px}
.psts{display:flex;gap:10px;flex-wrap:wrap}.pst{display:flex;align-items:center;gap:2px;font-size:11.5px;color:#9aa3ae}.pst small{margin-right:4px}.pst i{width:7px;height:7px;border:1px solid #59616d}.pst i.f{background:var(--acc2);border-color:var(--acc2)}
.cpi .tr b{font-size:12.5px;color:var(--yel)}
.cosubs{flex-wrap:nowrap;overflow-x:auto}@media (max-height:520px){.cohd{grid-template-columns:auto 1fr;padding:6px 8px;gap:8px}.cohd .coside{display:none}.cohd>div>b{font-size:17px}.cohd svg{width:30px;height:30px}}
.colog{list-style:none;margin:0;padding:0;display:grid;gap:4px}.colog li{display:flex;justify-content:space-between;gap:10px;padding:6px 10px;background:#0f1218;font-size:13.5px}`;document.head.appendChild(st);})();
