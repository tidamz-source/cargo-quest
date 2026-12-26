/* ===== p39 · micro-interactions UX (pulsation, flou d'icône, rebond, masque, focus) ===== */
(function(){const RM=matchMedia('(prefers-reduced-motion: reduce)');
const st=()=>{let c=0;for(const k in P.cargo)c+=P.cargo[k]||0;return [Math.round(P.credits),P.missions.length,c,P.tracked,P.fuel|0,P.hull|0].join('|');};
const sel=b=>{let s='button';for(const a of b.attributes)if(a.name.startsWith('data-'))s+=`[${a.name}="${CSS.escape(a.value)}"]`;return s;};
const fx=(el,c,ms)=>{if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms);};
const SKIP=/^(close|tab|x-dnext|x-dlg|back)$/;
// 1 + 3 : pulsation de confirmation, ou transformation floutée si le libellé change
document.addEventListener('click',e=>{const b=e.target.closest('#dockbox button[data-act],#sheetbox button[data-act]');if(!b||SKIP.test(b.dataset.act))return;
  const s=sel(b),txt=b.textContent.trim(),s0=st(),cr0=Math.round(P.credits);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(st()===s0)return;const nb=[...document.querySelectorAll(s)].find(x=>x.offsetParent)||null;
    if(nb)fx(nb,nb.textContent.trim()!==txt?'ux-swap':'ux-pulse',420);
    const d=Math.round(P.credits)-cr0;if(d)document.querySelectorAll('.ecr,.cr,#hCr').forEach(el=>fx(el,d>0?'ux-gain':'ux-spend',520));}));},true);
// tag « Suivie » etc. : apparition floutée
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.matches&&n.matches('.tag[style*="--yel"]'))fx(n,'ux-swap',300);}).observe(document.body,{childList:true,subtree:true});
// 4 : rebond élastique en butée des listes (tactile)
let sc=null,y0=0,off=0;
document.addEventListener('touchstart',e=>{const el=e.target.closest('#dockbox .dbody,#sheetbox');if(!el||RM.matches){sc=null;return;}sc=el;y0=e.touches[0].clientY;off=0;sc.style.transition='none';},{passive:true});
document.addEventListener('touchmove',e=>{if(!sc)return;const dy=e.touches[0].clientY-y0,top=sc.scrollTop<=0,bot=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-1;
  if((top&&dy>0)||(bot&&dy<0)){off=Math.max(-60,Math.min(60,dy*0.3));sc.style.transform=`translateY(${off}px)`;}else if(off){off=0;sc.style.transform='';}},{passive:true});
const rel=()=>{if(!sc)return;if(off){sc.style.transition='transform .42s cubic-bezier(.34,1.56,.64,1)';sc.style.transform='';}sc=null;off=0;};
document.addEventListener('touchend',rel,{passive:true});document.addEventListener('touchcancel',rel,{passive:true});
// 5 : révélation par masque pour les moments forts (réplique de dialogue, logo du menu)
const _rdl=renderDlg;renderDlg=function(){_rdl();const p=$('#sheetbox .dlg .say');p&&fx(p,'ux-reveal',650);};
const _ms=menuShow;menuShow=function(){_ms();fx($('#menu .mlogo'),'ux-reveal',700);};
})();
