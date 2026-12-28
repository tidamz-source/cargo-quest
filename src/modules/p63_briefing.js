/* ===== p63 · BRIEFING DES OPÉRATIONS : ce qu'il faut faire, étape par étape =====
   Le même texte sert partout : carte de la quête principale, fiche du contrat, et panneau de briefing
   qui s'ouvre en vol quand l'opération démarre. Les chiffres viennent de l'opération elle-même. */
(function(){
const nomV=id=>{const s=(typeof SHIPCAT!=='undefined'?SHIPCAT:[]).find(x=>x.id===id);return s?s.name:'un vaisseau'};
const plv=k=>typeof pLv==='function'?pLv(k):0;
const isT=()=>typeof TOUCH!=='undefined'&&TOUCH;
const ACT=()=>isT()?'le bouton d\'action':'la touche E';
function opSteps(op){if(!op)return null;const n=op.n||1,K=op.kind,pr=typeof PROTO!=='undefined'?PROTO:{},rg=(k,a)=>pr[k]&&pr[k][a]?pr[k][a][Math.max(1,plv(k))]:0,E=ACT();
  const req=k=>plv(k)<1&&pr[k]?[`${pr[k].name} (atelier du Cadastre)`]:[];
  const D={
    filature:{but:`Suivre ${nomV(op.ship)} sans te faire voir.`,etapes:['Rejoins le marqueur bleu : la cible démarre.','Reste entre 60 et 560 u d\'elle.','Si « ELLE REGARDE » s\'affiche, recule.'],requis:[`vitesse ${Math.ceil((op.spd||30)*1.12)} u/s`]},
    infiltration:{but:'Copier des données au centre d\'une zone gardée.',etapes:['Évite les cercles violets des patrouilles.',`Au centre, ralentis et attends ${op.down||4} s.`,'Ressors de la zone.'],requis:[]},
    extraction:{but:'Récupérer une capsule.',etapes:[`Approche la capsule à ${rg('grap','range')||70} u.`,`Appuie sur ${E} pour l\'arrimer.`,'Éloigne-toi de 700 u.'],requis:req('grap')},
    mouchard:{but:`Poser un traceur sur ${nomV(op.ship)}.`,etapes:['Approche-la par l\'arrière (pas devant).',`À ${rg('bug','range')||110} u, appuie sur ${E}.`,`Reste à moins de 850 u pendant ${op.listen||10} s.`],requis:req('bug')},
    sabotage:{but:`Saboter ${nomV(op.ship)}.`,etapes:['Évite les cercles des gardes.',`Près de la cible, appuie sur ${E}.`,`Éloigne-toi avant l\'explosion (${rg('charge','fuse')||14} s).`],requis:req('charge')},
    rdv:{but:'Retrouver un contact en secret.',etapes:['Rejoins l\'anneau rose.',`Arrête-toi et attends ${op.wait||7} s.`,'Évite les drones.'],requis:[]}}[K]||{but:'',etapes:[],requis:[]};
  D.echec='Repéré à 100 % : retour à la dernière escale.';return D;}
function briefHTML(op){const d=opSteps(op);if(!d)return '';const OK=typeof OPK!=='undefined'&&OPK[op.kind]?OPK[op.kind].n:'Opération';
  return `<div class="brief"><b class="b-t">${esc(OK)} · ${esc(d.but)}</b><ol>${d.etapes.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`+(d.requis.length?`<p class="b-req">Il te faut : ${esc(d.requis.join(', '))}</p>`:'')+`<p class="b-ko">${esc(d.echec)}</p></div>`;}
window.opSteps=opSteps;window.briefHTML=briefHTML;
// étapes d'une mission d'histoire sans opération : aller, accoster, parler
window.stepHTML=function(m){if(!m)return '';const L=[],ST0=typeof ST!=='undefined'?ST:{},to=m.to;
  if(to&&ST0[to])L.push(`Accoste à ${ST0[to].name}.`);if(m.need)L.push('Avec : '+Object.entries(m.need).map(([g,n])=>`${n} ${G[g].name}`).join(', ')+'.');L.push('Puis « Continuer l\'histoire ».');
  return `<div class="brief"><ol>${L.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`;};
// panneau de briefing en vol, au démarrage de l'opération
let box=null,tm=0;
window.opBrief=function(op){try{if(!box){box=document.createElement('div');box.id='opBrief';document.body.appendChild(box);
    box.addEventListener('click',e=>{if(e.target.closest('[data-x]'))fermer();});}
  box.innerHTML=`<button class="x" data-x aria-label="Fermer">×</button>${briefHTML(op)}`;box.classList.remove('off');box.classList.add('on');
  clearTimeout(tm);tm=setTimeout(fermer,12000);}catch(e){console.warn('brief',e);}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="brief"]');if(!b)return;const m=(P.missions||[]).find(x=>String(x.id)===b.dataset.id);if(m&&m.op)window.opBrief(m.op);});
function fermer(){if(box){box.classList.remove('on');box.classList.add('off');}}
const st=document.createElement('style');st.textContent=`
.brief{margin:6px 0 2px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);text-align:left}
.brief .b-t{display:block;font-size:13px;letter-spacing:.02em;color:var(--yel,#f2b632);margin-bottom:4px}
.brief .b-but{margin:0 0 6px;font-weight:600}
.brief ol{margin:2px 0 0;padding-left:18px;display:grid;gap:2px}.brief li{line-height:1.38}
.brief .b-req{margin:7px 0 0;color:#ffb35c;font-weight:600}.brief .b-tip{margin:6px 0 0;opacity:.85;font-style:italic}.brief .b-tip::before{content:'Astuce · ';font-style:normal;font-weight:600}
.brief .b-ko{margin:7px 0 0;font-size:12px;opacity:.7}
#opBrief{position:fixed;left:50%;top:calc(120px + var(--st,0px));transform:translate(-50%,-8px);width:min(520px,calc(100vw - 24px));z-index:45;background:rgba(9,11,16,.94);border:1px solid rgba(242,182,50,.45);border-radius:14px;padding:6px 14px 8px;box-shadow:0 10px 40px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .25s ease,transform .3s cubic-bezier(.2,.9,.3,1.2)}
#opBrief.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#opBrief.off{opacity:0;transform:translate(-50%,-8px)}
#opBrief .brief{background:none;border:0;padding:6px 0}#opBrief .x{position:absolute;right:6px;top:4px;width:44px;height:44px;border:0;background:none;color:#fff;font-size:22px;cursor:pointer}
@media (prefers-reduced-motion:reduce){#opBrief{transition:opacity .15s}}`;document.head.appendChild(st);
})();
