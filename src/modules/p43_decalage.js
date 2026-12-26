/* ===== p43 · LE DÉCALAGE : chaque système vit à son propre rythme =====
   Temps de bord : il avance en vol (1 jour = 60 s) et à chaque saut. Le système où tu te trouves vit à ton rythme ;
   les autres avancent selon leur vitesse propre. Les prix suivent le temps écoulé (inflation), la cargaison
   vieillit en passant les portails, l'entrepôt vieillit au rythme de son système. Actif dans la campagne « Le Décalage ». */
const DEC_Y0=3104,DEC_DAY=60;
const DEC_RATE={prime:0.32,kest:0.035,ombra:0.12,vesper:0.09,thal:0.07,corvus:0.006,veil:0.05,lumen:0.03,sablier:0.0008,aval:3.4};
const DEC_AGE={wine:[0.12,4.2],spore:[0.09,3],relic:[0.03,2],lux:[0.02,1.6],food:[-0.14,0.08],med:[-0.12,0.1],stim:[-0.18,0.05],ice:[-0.05,0.35],water:[-0.01,0.8]};
function decOn(){return !!(P&&P.camp==='dec');}
function decS(){if(!P.dec)P.dec={bord:0,clk:{},age:{},store:{},mail:[],k:{},wh:false};const d=P.dec;for(const s of SYS)if(d.clk[s.id]==null)d.clk[s.id]=0;return d;}
function decRate(sid){const d=decS();return (DEC_RATE[sid]||0.05)*(d.k[sid]||1);}
function decYear(sid){return DEC_Y0+(decS().clk[sid]||0);}
function decYearTxt(sid){return 'an '+Math.floor(decYear(sid));}
function decInfl(sid){return Math.min(2.8,Math.pow(1.019,decS().clk[sid]||0));}
function decAgeMul(g,a){const r=DEC_AGE[g];if(!r||!a)return 1;return r[0]>0?Math.min(r[1],1+r[0]*a):Math.max(r[1],1+r[0]*a);}
function decAgeTxt(g,a){if(!a||a<0.05)return 'neuf';const y=a<1?Math.round(a*12)+' mois':(a<10?a.toFixed(1).replace('.',','):Math.round(a))+' an'+(a>=2?'s':'');return y;}
function decSpeedTxt(sid){const r=decRate(sid)*365;if(sid===P.sys)return 'à ton rythme';if(r>=365)return `${Math.round(r/365)} an${r>=730?'s':''} par jour de bord`;if(r>=30)return `${Math.round(r/30)} mois par jour`;if(r>=1)return `${Math.round(r)} jour${r>=2?'s':''} par jour`;return `${Math.max(1,Math.round(r*24))} h par jour`;}
// avance de dd jours de bord ; le système courant vit au rythme du pilote
function decAdvance(dd){const d=decS();d.bord+=dd;for(const s of SYS){const id=s.id;if(id===P.sys&&state!=='jump')d.clk[id]+=dd/365;else d.clk[id]+=decRate(id)*dd;}}
// âge courant d'un lot en entrepôt
function decLotAge(sid,lot){return lot.a+((decS().clk[sid]||0)-lot.t);}
(function(){
// ---- horloge : vol et saut
let ui=0;const _ft=fxTick;window.fxTick=fxTick=function(dt,run){_ft(dt,run);if(!decOn()||!started)return;
  if((state==='fly'||state==='jump')&&!window.SCN_ON)decAdvance(dt/DEC_DAY);
  if((ui-=dt)<=0){ui=0.5;decHud();}};
const _oj=onJump;onJump=window.onJump=function(a,b){if(_oj)_oj(a,b);if(!decOn())return;const d=decS();
  decAdvance(0.5);const J=0.5*(decRate(a)+decRate(b))*(SH().seal||1);
  for(const g in P.cargo)d.age[g]=(d.age[g]||0)+J;
  d.lastJ=J;};
const _oa=window.onArrive;window.onArrive=onArrive=function(sid){if(_oa)_oa(sid);if(!decOn())return;const d=decS();
  if(d.lastJ>0.4&&Object.keys(P.cargo).some(g=>DEC_AGE[g]))setTimeout(()=>toast(`Le portail a vieilli ta cargaison de ${decAgeTxt(null,d.lastJ)}`,'warn'),1600);
  decMail(sid);decNpc();};
// ---- prix : inflation locale, vieillissement à la vente
const _po=priceOf;priceOf=function(sid,gid){window._decG=gid;const p=_po(sid,gid);return decOn()&&p!=null?p*decInfl(sid):p;};
const _tk=tradeK;window.tradeK=tradeK=function(dir,sid){const k=_tk(dir,sid);if(dir<0&&decOn()){const g=window._decG;if(g&&P.cargo[g])return k*decAgeMul(g,decS().age[g]||0);}return k;};
// ---- achat : les unités neuves rajeunissent la moyenne
const _tr=trade;trade=function(g,n){if(!decOn())return _tr(g,n);const d=decS(),c0=P.cargo[g]||0,a0=d.age[g]||0;_tr(g,n);const c1=P.cargo[g]||0;
  if(c1>c0)d.age[g]=a0*c0/c1;if(!c1)delete d.age[g];};
// ---- courrier : lettres envoyées depuis un système, lues à l'arrivée
window.decSend=function(to,who,text,from){decS().mail.push({to,who,text,from:from||P.sys,y:Math.floor(decYear(from||P.sys))});};
function decMail(sid){const d=decS(),L=d.mail.filter(m=>m.to===sid||m.to==='*');if(!L.length)return;d.mail=d.mail.filter(m=>!L.includes(m));
  L.forEach((m,i)=>setTimeout(()=>radio(m.who,m.text,`Courrier daté de l'${'an '+m.y} · lu en l'${decYearTxt(sid)}`),2200+i*400));}
window.decMail=decMail;
// ---- personnages qui vieillissent
window.decNpc=function(){if(!decOn()||typeof CHARS==='undefined')return;const d=decS();
  if(CHARS.salome)CHARS.salome.role=`Ta sœur · ${Math.floor(32+d.clk.prime)} ans · Station Halo`;
  if(CHARS.vantal)CHARS.vantal.role=`Horlogère · ${Math.floor(71+d.clk.sablier)} ans · Halte du Sablier`;
  if(CHARS.yse&&window.decAval){const a=decAval();CHARS.yse.name=a.name;CHARS.yse.role=a.role;CHARS.yse.pal=a.pal;}};
const decNpc=window.decNpc;
// ---- interface : horloge sous le nom du système
let chip=null;
function decHud(){const on=decOn()&&started;if(!chip){const sc=$('#sysChip');if(!sc)return;chip=document.createElement('button');chip.id='decClock';chip.type='button';chip.setAttribute('aria-label','Horloges du réseau');sc.after(chip);
    chip.addEventListener('click',e=>{e.stopPropagation();decClocks();});}
  chip.classList.toggle('hidden',!on);if(!on)return;const d=decS(),t=`<small>${esc(decYearTxt(P.sys))}</small><b>Bord · jour ${Math.floor(d.bord)+1}</b>`;if(chip._t!==t){chip._t=t;chip.innerHTML=t;}}
window.decHud=decHud;
// ---- feuille « Horloges du réseau »
let sheet=null;
window.decClocks=function(){if(!decOn())return;if(!sheet){sheet=document.createElement('div');sheet.id='decSheet';sheet.className='decsheet hidden';document.body.appendChild(sheet);
    sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('[data-dc=close]'))decClose();});}
  const d=decS(),known=SYS.filter(s=>!s.hidden||(P.disc||[]).includes(s.id));
  const rows=known.map(s=>{const r=decRate(s.id)*365,cls=s.id===P.sys?'cur':r>=365?'fast':r>=60?'quick':r<3?'slow':'';
    return `<li class="${cls}"><span class="dn"><b>${esc(s.name)}</b><small>${esc(decSpeedTxt(s.id))}</small></span><span class="dy"><b>${esc(decYearTxt(s.id))}</b><small>prix ×${decInfl(s.id).toFixed(2).replace('.',',')}</small></span></li>`;}).join('');
  sheet.innerHTML=`<div class="dcbox" role="dialog" aria-label="Horloges du réseau"><div class="dch"><b>Horloges du réseau</b><small>Toi : jour ${Math.floor(d.bord)+1} de bord · ${(d.bord/365*12).toFixed(1).replace('.',',')} mois vécus</small></div><ul>${rows}</ul>
   <p class="dcn">Le système où tu te trouves vit à ton rythme. Dès que tu le quittes, il reprend sa vitesse. Plus un système a vécu, plus ses prix sont hauts.</p><button class="btn" data-dc="close">Fermer</button></div>`;
  sheet.classList.remove('hidden');requestAnimationFrame(()=>sheet.classList.add('on'));};
function decClose(){if(!sheet)return;sheet.classList.remove('on');setTimeout(()=>sheet.classList.add('hidden'),180);}
// ---- entrepôt temporel (escale)
function whCard(){if(!decOn()||!decS().wh)return '';const d=decS(),sid=P.sys,st=d.store[sid]||{};
  const hold=Object.keys(P.cargo).filter(g=>G[g]&&P.cargo[g]>0),lots=Object.keys(st).filter(g=>st[g].n>0);
  const line=(g,n,a,act,lbl)=>{const m=decAgeMul(g,a),eff=m>1.01?`<i class="up">valeur ×${m.toFixed(2).replace('.',',')}</i>`:m<0.99?`<i class="down">valeur ×${m.toFixed(2).replace('.',',')}</i>`:'';
    return `<div class="whl"><span><b>${n} ${esc(G[g].name)}</b><small>${esc(decAgeTxt(g,a))} ${eff}</small></span><button class="btn sm${act==='wout'?'':' alt'}" data-act="${act}" data-g="${g}">${lbl}</button></div>`;};
  return `<h4>Entrepôt temporel</h4><div class="ctr story whcard"><span class="ct"><b>${esc(S[sid].name)}</b><em>${esc(decYearTxt(sid))} · ${esc(decSpeedTxt(sid).replace('à ton rythme','vit à ton rythme ici'))}</em></span>
   <span class="cs">Ce que tu laisses ici vieillit au rythme de ${esc(S[sid].name)} : le vin se bonifie, les vivres se gâtent.</span>
   ${lots.map(g=>line(g,st[g].n,decLotAge(sid,st[g]),'wout','Reprendre')).join('')}${hold.map(g=>line(g,P.cargo[g],d.age[g]||0,'win','Déposer')).join('')}${!lots.length&&!hold.length?'<span class="cs"><i>Soute et entrepôt vides.</i></span>':''}</div>`;}
const _hr=hubRight;hubRight=function(){return whCard()+_hr();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="win"],[data-act="wout"]');if(!b||!decOn())return;e.stopPropagation();const d=decS(),sid=P.sys,g=b.dataset.g,st=d.store[sid]||(d.store[sid]={});
  if(b.dataset.act==='win'){const n=P.cargo[g]||0;if(!n)return;const a=d.age[g]||0,lot=st[g];
    if(lot&&lot.n){const la=decLotAge(sid,lot);st[g]={n:lot.n+n,a:(la*lot.n+a*n)/(lot.n+n),t:d.clk[sid]};}else st[g]={n,a,t:d.clk[sid]};
    delete P.cargo[g];delete d.age[g];toast(`${n} ${G[g].name} en entrepôt à ${S[sid].name}`,'good');}
  else{const lot=st[g];if(!lot)return;const room=freeCargo(),n=Math.min(room,lot.n);if(n<=0){toast('Soute pleine','bad');return;}
    const la=decLotAge(sid,lot),c0=P.cargo[g]||0;d.age[g]=((d.age[g]||0)*c0+la*n)/(c0+n);P.cargo[g]=c0+n;lot.n-=n;if(!lot.n)delete st[g];
    toast(`${n} ${G[g].name} récupérés · ${decAgeTxt(g,la)}`,'good');if(typeof pulse==='function')pulse(b);}
  sfx.click();renderDock();},true);
})();
