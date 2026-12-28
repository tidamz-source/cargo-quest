/* ===== p63 · BRIEFING DES OPÉRATIONS : ce qu'il faut faire, étape par étape =====
   Le même texte sert partout : carte de la quête principale, fiche du contrat, et panneau de briefing
   qui s'ouvre en vol quand l'opération démarre. Les chiffres viennent de l'opération elle-même. */
(function(){
const nomV=id=>{const s=(typeof SHIPCAT!=='undefined'?SHIPCAT:[]).find(x=>x.id===id);return s?s.name:'un vaisseau'};
const plv=k=>typeof pLv==='function'?pLv(k):0;
const isT=()=>typeof TOUCH!=='undefined'&&TOUCH;
const ACT=()=>isT()?'le bouton d\'action':'la touche E';
function opSteps(op){if(!op)return null;const n=op.n||1,R=op.R||100,K=op.kind,d={};
  const pr=typeof PROTO!=='undefined'?PROTO:{},rg=(k,arr)=>pr[k]&&pr[k][arr]?pr[k][arr][Math.max(1,plv(k))]:0;
  const marque={filature:'le marqueur bleu ◎',infiltration:'le marqueur violet ◇',extraction:'le marqueur vert ⇪',mouchard:'le marqueur jaune ⌖',sabotage:'le marqueur orange ✸',rdv:'le marqueur rose ◌'}[K]||'le marqueur';
  const go=`Clique « Suivre en vol » puis rejoins ${marque} dans le système ${typeof S!=='undefined'&&S[op.sys]?S[op.sys].name:''} : l'itinéraire s'affiche en vol.`;
  if(K==='filature'){Object.assign(d,{but:`Suivre ${nomV(op.ship)} sur tout son trajet sans qu'il te remarque.`,
    etapes:[go,'Arrivé dans la zone, la cible démarre : elle fait trois trajets d\'environ 400 u chacun.',
      'Reste entre 90 et 420 u d\'elle. Plus près, elle te repère ; plus loin, tu perds son signal (tu as 8 s pour le retrouver).',
      'Quand le HUD affiche « ELLE REGARDE », recule tout de suite, ou active le camouflage si tu l\'as.',
      'Au bout du troisième trajet, la filature est réussie et le rapport part tout seul.'],
    requis:[`vitesse maximale d\'au moins ${Math.ceil((op.spd||30)*1.12)} u/s`],
    astuces:['Garde ton viseur sur elle et ajuste la poussée par petites touches : la distance compte plus que la vitesse.']});}
  else if(K==='infiltration'){Object.assign(d,{but:'Copier des données au cœur d\'une zone gardée, puis ressortir sans être vu.',
    etapes:[go,`${n} patrouille${n>1?'s':''} tourne${n>1?'nt':''} autour du centre. Chacune porte un cercle violet de détection d\'environ ${Math.round(R*1.25)} u : dedans, ta jauge de détection monte, d\'autant plus vite que tu es près du vaisseau.`,
      'Attends qu\'une patrouille s\'éloigne et file vers le point central entre deux cercles.',
      `Au centre (moins de 30 u), ralentis sous 16 u/s et ne bouge plus pendant ${op.down||6} s : la copie avance (elle recule si tu repars).`,
      'Une fois les données copiées, ressors à plus de 520 u du centre : c\'est gagné.'],
    requis:[],astuces:['Le camouflage (C) te rend invisible quelques secondes : garde-le pour le passage le plus serré.','Le brouilleur (J) fait monter la jauge beaucoup plus lentement.']});}
  else if(K==='extraction'){Object.assign(d,{but:'Récupérer une capsule et la sortir de la zone.',
    etapes:[go,'Dans la zone, repère la capsule (balise verte qui clignote).',
      `Approche-la à moins de ${rg('grap','range')||45} u, sous 40 u/s, et appuie sur ${ACT()} pour l\'arrimer au grappin.`,
      'Dès l\'arrimage, des intercepteurs arrivent : fonce à plus de 900 u de la zone, ou saute vers un autre système par un portail.',
      'La capsule reste accrochée derrière toi ; une fois sorti, le rapport part tout seul.'],
    requis:plv('grap')<1?['Grappin magnétique (atelier du Cadastre)']:[],astuces:['Arrive lentement : à plus de 40 u/s le grappin ne s\'accroche pas.','Repère d\'abord le portail le plus proche pour fuir vite.']});}
  else if(K==='mouchard'){Object.assign(d,{but:`Poser un traceur sur ${nomV(op.ship)}, puis écouter ses communications.`,
    etapes:[go,`La cible avance lentement, escortée par ${Math.max(0,n-1)} vaisseau${n>2?'x':''} qui tournent loin autour d\'elle.`,
      'Elle voit devant elle (cône orange) et tout autour d\'elle de très près (cercle jaune) : contourne-la et arrive par l\'arrière, dans son angle mort.',
      `À moins de ${rg('bug','range')||70} u, appuie sur ${ACT()} pour tirer le mouchard.`,
      `Puis écoute pendant ${op.listen||19} s : reste à moins de 650 u, soit dans son sillage, soit au large, au-delà du cercle des escorteurs.`],
    requis:plv('bug')<1?['Lanceur de mouchards (atelier du Cadastre)']:[],astuces:['Ne passe jamais devant elle : le cône orange te repère en un instant.']});}
  else if(K==='sabotage'){Object.assign(d,{but:`Poser une charge explosive sur ${nomV(op.ship)} et t\'éloigner avant l\'explosion.`,
    etapes:[go,`${n} garde${n>1?'s':''} patrouille${n>1?'nt':''} autour de la cible, chacun avec son cercle de détection.`,
      `Glisse-toi jusqu\'à la cible (moins de 40 u) et appuie sur ${ACT()} pour poser la charge.`,
      `La mèche dure ${rg('charge','fuse')||10} s : éloigne-toi à plus de 240 u avant qu\'elle saute.`,
      'Après l\'explosion, les gardes te cherchent : quitte la zone.'],
    requis:plv('charge')<1?['Charges de sabotage (atelier du Cadastre)']:[],astuces:['Pose la charge en passant, sans t\'arrêter : la fuite compte plus que l\'approche.']});}
  else if(K==='rdv'){Object.assign(d,{but:'Retrouver un contact en secret, sans te faire voir.',
    etapes:[go,`${n} drone${n>1?'s':''} de surveillance tourne${n>1?'nt':''} autour du point, chacun avec son cercle de détection.`,
      'Rejoins l\'anneau rose du point de rendez-vous (moins de 40 u).',
      `Arrête-toi (moins de 6 u/s) et attends ${op.wait||12} s sans bouger : le contact arrive. Si tu repars, l\'attente recule.`],
    requis:[],astuces:['Entre dans l\'anneau quand aucun drone n\'est proche, puis coupe les gaz.']});}
  d.echec='Si ta jauge de détection atteint 100 %, l\'opération échoue : tu reviens à ta dernière escale, avec une amende, et tu perds la cargaison hors mission.';
  return d;}
function briefHTML(op,{court=false}={}){const d=opSteps(op);if(!d)return '';const OK=typeof OPK!=='undefined'&&OPK[op.kind]?OPK[op.kind].n:'Opération';
  return `<div class="brief"><b class="b-t">${esc(OK)} · ce que tu dois faire</b><p class="b-but">${esc(d.but)}</p><ol>${d.etapes.slice(court?1:0).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`+
    (d.requis.length?`<p class="b-req">Il te faut : ${esc(d.requis.join(', '))}</p>`:'')+(court?'':d.astuces.map(a=>`<p class="b-tip">${esc(a)}</p>`).join(''))+`<p class="b-ko">${esc(d.echec)}</p></div>`;}
window.opSteps=opSteps;window.briefHTML=briefHTML;
// étapes d'une mission d'histoire sans opération : aller, accoster, parler
window.stepHTML=function(m,where){if(!m)return '';const L=[];const to=m.to,ST0=typeof ST!=='undefined'?ST:{};
  if(to&&ST0[to]){const sy=stSys(to),j=Math.max(0,path(P.sys,sy).length-1);L.push(j?`Clique « Suivre en vol », puis passe ${j} portail${j>1?'s':''} jusqu\'au système ${S[sy].name}.`:`Clique « Suivre en vol » : ${ST0[to].name} est dans ce système.`);
    L.push(`Accoste à ${ST0[to].name} (ralentis sous 30 u/s devant la baie).`);}
  if(m.need)L.push('Aie dans ta soute : '+Object.entries(m.need).map(([g,n])=>`${n} ${G[g].name}`).join(', ')+'.');
  L.push('À quai, ouvre l\'escale : la quête affiche « Continuer l\'histoire ».');
  return `<div class="brief"><b class="b-t">Ce que tu dois faire</b><ol>${L.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`;};
// panneau de briefing en vol, au démarrage de l'opération
let box=null,tm=0;
window.opBrief=function(op){try{if(!box){box=document.createElement('div');box.id='opBrief';document.body.appendChild(box);
    box.addEventListener('click',e=>{if(e.target.closest('[data-x]'))fermer();});}
  box.innerHTML=`<button class="x" data-x aria-label="Fermer">×</button>${briefHTML(op,{court:true})}`;box.classList.remove('off');box.classList.add('on');
  clearTimeout(tm);tm=setTimeout(fermer,22000);}catch(e){console.warn('brief',e);}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="brief"]');if(!b)return;const m=(P.missions||[]).find(x=>String(x.id)===b.dataset.id);if(m&&m.op)window.opBrief(m.op);});
function fermer(){if(box){box.classList.remove('on');box.classList.add('off');}}
const st=document.createElement('style');st.textContent=`
.brief{margin:8px 0 2px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);text-align:left}
.brief .b-t{display:block;font-size:13px;letter-spacing:.02em;color:var(--yel,#f2b632);margin-bottom:4px}
.brief .b-but{margin:0 0 6px;font-weight:600}
.brief ol{margin:0;padding-left:20px;display:grid;gap:5px}.brief li{line-height:1.38}
.brief .b-req{margin:7px 0 0;color:#ffb35c;font-weight:600}.brief .b-tip{margin:6px 0 0;opacity:.85;font-style:italic}.brief .b-tip::before{content:'Astuce · ';font-style:normal;font-weight:600}
.brief .b-ko{margin:7px 0 0;font-size:12px;opacity:.7}
#opBrief{position:fixed;left:50%;top:calc(120px + var(--st,0px));transform:translate(-50%,-8px);width:min(520px,calc(100vw - 24px));z-index:45;background:rgba(9,11,16,.94);border:1px solid rgba(242,182,50,.45);border-radius:14px;padding:6px 14px 8px;box-shadow:0 10px 40px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .25s ease,transform .3s cubic-bezier(.2,.9,.3,1.2)}
#opBrief.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#opBrief.off{opacity:0;transform:translate(-50%,-8px)}
#opBrief .brief{background:none;border:0;padding:6px 0}#opBrief .x{position:absolute;right:6px;top:4px;width:44px;height:44px;border:0;background:none;color:#fff;font-size:22px;cursor:pointer}
@media (prefers-reduced-motion:reduce){#opBrief{transition:opacity .15s}}`;document.head.appendChild(st);
})();
