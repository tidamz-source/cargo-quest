/* ================= CLIENTS RÉCURRENTS ================= */
const CLI={
 odile:{name:'Odile Varga',role:'Épicière fine',st:'kest',types:['deliv','express'],pal:{bg:'#14303a',skin:'#f0c9a8',hair:'#c9ced6',acc:'#9ff3ff',style:1,extra:'ear'},
  hi:'Mes conserves de baies de givre voyagent mal. Si tu les traites bien, je te confierai les belles commandes.',ok:'Pas un bocal fêlé. Tu reviens quand tu veux.',ko:'Tout est arrivé tiède. Mes clients m\'ont ri au nez.',
  ch:[{t:1,txt:'Une caisse de baies de givre millésimées pour un grand restaurant. Fragile et pressé.',end:'Le chef m\'a appelée en larmes. De joie.'},{t:3,txt:'Mon fournisseur de sel de comète me lâche. Va le voir pour moi et rapporte la commande.',end:'Tu me sauves la saison.'},{t:5,txt:'J\'ouvre une deuxième boutique. Je veux que ce soit toi qui livres l\'inauguration.',end:'Tiens, une part des bénéfices. Tu es de la famille, maintenant.',gift:1500}]},
 bastien:{name:'Bastien Klee',role:'Horloger',st:'prime',types:['deliv'],pal:{bg:'#2a2412',skin:'#c99a74',hair:'#3a2a1a',acc:'#ffd36b',style:0,extra:'visor'},
  hi:'Mes pièces sont plus fines qu\'un cheveu. Évite les secousses, c\'est tout ce que je demande.',ok:'Mouvement intact. Précis comme une horloge, toi aussi.',ko:'Le balancier est tordu. Je vais devoir tout refaire.',
  ch:[{t:1,txt:'Une montre de capitaine à réparer chez un collègue. Elle a cent ans, pas un choc.',end:'Le capitaine pleurait presque.'},{t:3,txt:'J\'ai besoin de rubis synthétiques. Personne ne livre à l\'heure, sauf toi j\'espère.',end:'Exactement à l\'heure. Ironique, non ?'},{t:5,txt:'Ma plus belle pièce part pour un musée. Je ne la confie qu\'à toi.',end:'Elle est exposée. Ton nom est sur le cartel.',gift:1800}]},
 mira:{name:'Mira Sol',role:'Guide touristique',st:'vesper',types:['pax'],pal:{bg:'#14321e',skin:'#8a5a3c',hair:'#1a1414',acc:'#b6ff1a',style:2,extra:'ear'},
  hi:'Mes groupes veulent voir les étoiles, pas vomir dans tes cabines. Pilote en douceur.',ok:'Ils ont adoré. Un client a même pris une photo de toi.',ko:'Trois plaintes et un remboursement. Merci bien.',
  ch:[{t:1,txt:'Un couple en voyage de noces. Ils veulent passer près d\'une nébuleuse.',end:'Ils m\'ont envoyé une carte. Avec ton vaisseau dessus.'},{t:3,txt:'Un groupe de retraités très bavards. Patience, et pas de pirates.',end:'Ils veulent repartir avec toi l\'an prochain.'},{t:5,txt:'Une croisière privée pour une star. Discrétion absolue.',end:'Tu as fait ma réputation. Je te dois beaucoup.',gift:1600}]},
 gus:{name:'Gus Ferrand',role:'Chef de chantier',st:'ombra',types:['order','deliv'],pal:{bg:'#3a1a0e',skin:'#a86b47',hair:'#5a4636',acc:'#ff7a1a',style:0,extra:'scar'},
  hi:'Sur mon chantier, une caisse en retard, c\'est vingt gars qui attendent. Compris ?',ok:'Livré, posé, signé. J\'aime ça.',ko:'Mes gars ont attendu toute la journée. Ça m\'a coûté cher.',
  ch:[{t:1,txt:'J\'ai besoin de poutres pour un pont orbital. Lourd, mais pas compliqué.',end:'Le pont tient. Grâce à toi aussi.'},{t:3,txt:'Mes foreuses sont à court de pièces. C\'est urgent.',end:'On a repris le forage dans l\'heure.'},{t:5,txt:'Le gros contrat : une station complète à équiper. Je te prends comme fournisseur principal.',end:'Tu es dans l\'équipe maintenant.',gift:2000}]},
 yuna:{name:'Dr Yuna Tesh',role:'Médecin',st:'vesper_1',types:['deliv','express'],req:{by:'mira',t:2},pal:{bg:'#0e2a2e',skin:'#e2b28e',hair:'#2a1240',acc:'#6bffd8',style:1},
  hi:'Mira dit que tu es fiable. Mes vaccins ne supportent ni la chaleur ni le retard.',ok:'Lot intact. Des gens iront mieux grâce à toi.',ko:'Lot perdu. Je dois tout recommander.',
  ch:[{t:1,txt:'Une épidémie de toux grise dans un avant-poste. Les doses partent maintenant.',end:'La fièvre baisse déjà.'},{t:3,txt:'Un organe artificiel pour une greffe. Huit heures de vie hors cuve.',end:'Le patient s\'est réveillé.'},{t:5,txt:'J\'ouvre un dispensaire volant. Il me faut le matériel, vite.',end:'Le dispensaire porte ton nom. Ne rougis pas.',gift:1800}]},
};
for(const [k,c] of Object.entries(CLI)){CHARS[k]={name:c.name,role:c.role,st:c.st,pal:c.pal,client:true};}
function ensureCl(){if(!P.cl)P.cl={};}
const clOf=k=>{ensureCl();return P.cl[k]||(P.cl[k]={trust:0,met:false,done:0,ko:0,ch:0});};
function clAvail(k){const c=CLI[k];if(!c.req)return true;const r=P.cl&&P.cl[c.req.by];return !!(r&&(r.trust>=c.req.t||(P.cl[k]&&P.cl[k].met)))||!!(P.cl[k]&&P.cl[k].intro);}
const stars=n=>'★'.repeat(Math.max(0,n))+'☆'.repeat(5-Math.max(0,n));
// ---- génération : un client par station où il réside
const _genCl=genMissions;genMissions=function(stId){const out=_genCl(stId);ensureCl();
  for(const [k,c] of Object.entries(CLI)){if(c.st!==stId||!clAvail(k))continue;const r=clOf(k);if(r.trust<0&&Math.random()<0.7)continue;
    const cand=out.filter(m=>c.types.includes(m.type)&&!m.client&&!m.qs&&!m.tut);if(!cand.length)continue;const m=pick(cand);m.client=k;m.reward=Math.round(m.reward*(1+0.08*Math.max(0,r.trust))/10)*10;
    const step=c.ch[r.ch];if(step&&r.trust>=step.t){m.chain=r.ch;m.reward=Math.round(m.reward*1.8/10)*10;m.time=Math.round(m.time*1.15);}
    if(out.indexOf(m)>0){out.splice(out.indexOf(m),1);out.unshift(m);}}
  return out;};
// ---- carte de mission
const _boardCl=boardCard;boardCard=function(m){let h=_boardCl(m);if(!m.client)return h;const c=CLI[m.client],r=clOf(m.client);
  const strip=`<div class="clstrip">${portrait(m.client,'s')}<span><b>${esc(c.name)}</b> · ${esc(c.role)}<small>${r.met?`<i class="cst">${stars(r.trust)}</i>`:'Nouveau client'}${m.chain!=null?` · <em>Contrat personnel ${m.chain+1}/3</em>`:''}</small></span></div>`;
  return h.replace('<article class="card"><div>',`<article class="card clcard${m.chain!=null?' chain':''}"><div>${strip}`);};
const _actCl=activeCard;activeCard=function(m){let h=_actCl(m);if(!m.client)return h;return h.replace(/<article class="card([^"]*)"><div>/,`<article class="card$1 clcard"><div>${'<div class="clstrip">'+portrait(m.client,'s')+'<span><b>'+esc(CLI[m.client].name)+'</b><small>'+(m.chain!=null?'Contrat personnel':'Client')+'</small></span></div>'}`);};
// ---- fiche : présentation du client
const _openSheetCl=openSheet;openSheet=function(id){_openSheetCl(id);const m=(boards[P.at]?boards[P.at].list:[]).find(x=>x.id===id)||P.missions.find(x=>x.id===id);if(!m||!m.client)return;const c=CLI[m.client],r=clOf(m.client),box=$('#sheetbox');if(!box)return;
  const txt=m.chain!=null?c.ch[m.chain].txt:(r.met?pick([c.hi,'Content de te revoir. Même exigence que d\'habitude.']):c.hi);
  const d=document.createElement('div');d.className='clsheet';d.innerHTML=`${portrait(m.client,'m')}<div><b>${esc(c.name)}</b> <small>${esc(c.role)} · ${r.met?stars(r.trust):'premier contrat'}</small><p>« ${esc(txt)} »</p></div>`;const hd=box.querySelector('header');hd?hd.after(d):box.prepend(d);};
// ---- résultat
function clResult(m,good){const k=m.client,c=CLI[k],r=clOf(k);r.met=true;
  if(good){r.trust=Math.min(5,r.trust+1);r.done++;let msg=c.ok,gift=0,intro=null;
    if(m.chain!=null&&m.chain===r.ch){const st=c.ch[m.chain];msg=st.end;r.ch++;gift=st.gift||0;intro=st.intro||null;if(gift)P.credits+=gift;if(window.gainXp)gainXp(30);
      if(intro){clOf(intro).intro=true;}if(window.logE)logE(`${c.name} : contrat personnel ${m.chain+1}/3 terminé`);}
    queueSheet(()=>talk(k,msg+(gift?` (+${fmt(gift)} cr)`:''),[{label:intro?`Aller voir ${CLI[intro].name.split(' ')[0]}`:'Avec plaisir'}],'Client'));
    if(r.trust===3&&!r.t3){r.t3=true;toast(`${c.name} te fait confiance : ses contrats paient mieux`,'good');}}
  else{r.trust=Math.max(-2,r.trust-1);r.ko++;queueSheet(()=>talk(k,c.ko,[{label:'Désolé'}],'Client déçu'));addRep(stSys(c.st),-2);}
}
const _afterCl=window.afterDeliver;window.afterDeliver=afterDeliver=function(m,bd){_afterCl(m,bd);if(!m.client)return;const late=m.left!=null&&m.left<0,cond=m.cond==null||m.cond>=60;clResult(m,!late&&cond);};
window.onMissionFail=function(m,why){if(m.client){const r=clOf(m.client);r.met=true;r.trust=Math.max(-2,r.trust-1);r.ko++;toast(`${CLI[m.client].name} est furieuse de ce retard`.replace('furieuse',/^(Bastien|Gus)/.test(CLI[m.client].name)?'furieux':'furieuse'),'bad');addRep(stSys(CLI[m.client].st),-2);}};
const _abCl=abandon;abandon=function(id){const m=P.missions.find(x=>x.id===id);_abCl(id);if(m&&m.client&&!P.missions.includes(m))window.onMissionFail(m,'abandon');};
// ---- contacts : seulement les clients rencontrés
const _chCl=contactsHere;contactsHere=function(){return _chCl().filter(([k])=>!CLI[k]||(P.cl&&P.cl[k]&&P.cl[k].met));};
const _ttCl=talkTo;talkTo=function(k){if(!CLI[k])return _ttCl(k);const c=CLI[k],r=clOf(k),st=c.ch[r.ch];
  talk(k,r.trust<0?'Je ne suis pas sûre de vouloir retravailler avec toi.':st?(r.trust>=st.t?'J\'ai un contrat personnel pour toi. Regarde le tableau des missions.':`Continue comme ça. Encore ${st.t-r.trust} livraison${st.t-r.trust>1?'s':''} réussie${st.t-r.trust>1?'s':''} et je te confie quelque chose de spécial.`):'Tu as tout fait pour moi. Merci, vraiment.',[{label:'Au revoir'}],`${c.role} · ${stars(r.trust)}`);};
// ---- onglet Pilote : carnet des clients
window.clientsHTML=function(){ensureCl();const ks=Object.keys(CLI).filter(k=>P.cl[k]&&(P.cl[k].met||P.cl[k].intro));if(!ks.length)return '<p class="muted">Aucun client régulier pour l\'instant. Les missions avec un portrait viennent de clients qui te rappelleront si tu les satisfais.</p>';
  return `<div class="clbook">${ks.map(k=>{const c=CLI[k],r=P.cl[k];return `<div class="clrow">${portrait(k,'s')}<span><b>${esc(c.name)}</b><small>${esc(c.role)} · ${esc(stName(c.st))}</small></span><i class="cst">${r.met?stars(r.trust):'Recommandé'}</i><small>${r.ch}/3</small></div>`;}).join('')}</div>`;};
const _pilCl=pilotTab;pilotTab=function(){let h=_pilCl();h=h.replace('<div class="subtabs">',`<div class="subtabs"><button class="${pilTab==='clients'?'on':''}" data-act="x-pil" data-k="clients">Clients</button>`);if(pilTab==='clients')h+=clientsHTML();return h;};
