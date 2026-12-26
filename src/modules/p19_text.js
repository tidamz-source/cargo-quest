/* ================= TAILLE DES TEXTES (écrans de téléphone) ================= */
const TZ_KEY='cargoQuest.textSize';let tzPref=null;try{tzPref=localStorage.getItem(TZ_KEY);}catch(_){}if(!tzPref)tzPref=TOUCH?'l':'n';
const TZK={n:1,l:1.2,xl:1.38};
const TZ_RULES=[['#stats,#mhud,#nav,#tut,#comms,#ctx',.66],['.dockbox,.sheetbox,.mapbox,.startbox',.68],['body.touch #speed',.66],['#radio',.66],['#toasts',.66],['#bAuto',.75],['#wep',.66],['#scn .sub',.75],['#npcfeed',.7]];
const tzStyle=document.createElement('style');document.head.appendChild(tzStyle);
function applyTz(){const k=TZK[tzPref]||1;const sel=s=>s.split(',').map(x=>'html '+(x.startsWith('body')?x:'body '+x)).join(',');
  tzStyle.textContent=`@media (orientation:landscape) and (max-height:520px){${TZ_RULES.map(([s,b])=>`${sel(s)}{zoom:${(b*k).toFixed(3)}}`).join('')}}
  @media (max-width:700px) and (orientation:portrait){html body .dockbox,html body .sheetbox,html body .startbox,html body #stats,html body #mhud{zoom:${(k*0.92).toFixed(3)}}}
  html body .mk .lab{font-size:${(11*Math.max(1,k*0.95)).toFixed(1)}px}`;
  document.querySelectorAll('#tzSel button').forEach(b=>b.classList.toggle('on',b.dataset.z===tzPref));}
function setTz(v){tzPref=v;try{localStorage.setItem(TZ_KEY,v);}catch(_){}applyTz();if(state==='docked')renderDock();}
{const row=document.createElement('div');row.className='gfxrow';row.innerHTML='<span>Taille des textes</span><div id="tzSel" class="segsel"><button data-z="n">Normale</button><button data-z="l">Grande</button><button data-z="xl">Très grande</button></div><small>Surtout utile sur téléphone</small>';
 const g=document.querySelectorAll('.gfxrow');(g[g.length-1]||document.querySelector('.startbox')).after(row);row.addEventListener('click',e=>{const b=e.target.closest('button[data-z]');if(b){e.stopPropagation();setTz(b.dataset.z);}});}
applyTz();
// armes : sur tactile, le panneau rejoint celui de la poussée (plus de chevauchement avec le joystick)
if(TOUCH){const w=$('#wep'),sp=$('#speed');if(w&&sp)sp.appendChild(w);}
// bouton d'action : toujours au-dessus du panneau de poussée, quelle que soit la taille des textes
if(TOUCH)setInterval(()=>{const c=$('#ctx'),sp=$('#speed');if(!c||!sp||c.classList.contains('hidden'))return;const r=sp.getBoundingClientRect();if(!r.height)return;const z=parseFloat(getComputedStyle(c).zoom)||1;c.style.bottom=((innerHeight-r.top+8)/z)+'px';},300);
