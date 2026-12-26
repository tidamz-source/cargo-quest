/* ===== p38 · le bouton cliqué reste sous le doigt après un re-rendu (marché +1/+5, etc.) ===== */
(function(){let anc=null;
const sel=b=>{let s='button';for(const a of b.attributes)if(a.name.startsWith('data-'))s+=`[${a.name}="${CSS.escape(a.value)}"]`;return s;};
document.addEventListener('click',e=>{const b=e.target.closest('#dockbox .dbody button[data-act]');anc=b?{s:sel(b),y:b.getBoundingClientRect().top,t:performance.now()}:null;},true);
const fix=()=>{if(!anc||performance.now()-anc.t>1500)return;const body=$('#dockbox .dbody'),b=body&&body.querySelector(anc.s);if(!b)return;const d=b.getBoundingClientRect().top-anc.y;if(Math.abs(d)>0.5)body.scrollTop+=d;};
const _rd=renderDock;renderDock=function(){const r=_rd.apply(this,arguments);fix();return r;};
document.addEventListener('click',()=>{requestAnimationFrame(()=>{fix();anc=null;});});
})();
