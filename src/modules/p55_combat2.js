/* ===== p55 · ARMES QU'ON SENT, MISSILES À VERROUILLAGE, CATALOGUE RESSERRÉ, ÉCHECS QUI COMPTENT ===== */
(function(){
// ---------- 1. catalogue : environ 30 % de modules en moins dans les ateliers (on garde les fiches pour les vaisseaux déjà équipés)
const HIDE=['h35','hcomp','horion','c4','ccouch','cguild','t60','tcryo','tlight','a60','a160','aorion','e2','e4','eorion','l2','l4',
  's2','sdecoy','n2','nhalo','sh2','sh4','shion','se2','semarket','sesonde','r2','r4','rhe'];
for(const id of HIDE)if(MODS[id])MODS[id].hidden=1;
// ---------- 2. profils d'arme : cadence, couleur, taille, vitesse et comportement différents
const WPF={
  pulse:{n:'Canon pulsé',cd:0.16,bar:2,k:1,col:0x33e1ff,spd:240,life:1.3,sc:[1,1,1],heat:1,pitch:1},
  rapid:{n:'Tir rapide',cd:0.065,bar:1,k:0.75,col:0xffa326,spd:290,life:1.1,sc:[0.7,0.7,0.75],heat:0.45,spread:0.025,pitch:1.5},
  prec:{n:'Tir lourd de précision',cd:0.5,bar:1,k:6.5,col:0xe7d2ff,spd:430,life:1.7,sc:[0.75,0.75,2.4],heat:2.2,pitch:0.55},
  heavy:{n:'Plasma lourd',cd:0.32,bar:2,k:2.3,col:0x7dff6b,spd:170,life:1.9,sc:[2.3,2.3,0.75],heat:1.6,pitch:0.7},
  seek:{n:'Tête chercheuse',cd:0.26,bar:2,k:1.5,col:0xff3df0,spd:190,life:2.4,sc:[1.3,1.3,0.9],heat:1.2,seek:3.2,pitch:1.2}};
const WPN_OF={l1:'pulse',l2:'pulse',l3:'pulse',ltwin:'rapid',lprec:'prec',l4:'heavy',l5:'heavy',lguild:'heavy',lveil:'seek',lcraft:'seek'};
const NAMES={l1:'Canon pulsé I',l2:'Canon pulsé II',l3:'Canon pulsé III',ltwin:'Canons jumelés · tir rapide',lprec:'Laser de précision · tir lourd',
  l4:'Batterie plasma IV',l5:'Batterie plasma V',lguild:'Batterie plasma de la Guilde',lveil:'Lance du Voile · tête chercheuse',lcraft:'Laser Doré · tête chercheuse'};
for(const k in NAMES)if(MODS[k]){MODS[k].name=NAMES[k];MODS[k].wpn=WPN_OF[k];}
const MAT={};for(const k in WPF)MAT[k]=new THREE.MeshBasicMaterial({color:WPF[k].col});
function wpnKind(){let best=null,bp=-1;for(const it of (P.mods||[])){const d=MODS[it.id];if(!d||!WPN_OF[it.id]||it.off)continue;if(d.price>bp){bp=d.price;best=WPN_OF[it.id];}}return best||'pulse';}
window.wpnKind=wpnKind;window.WPF=WPF;
const HOM=[];let alt=0;const _w=new V3(),_q=new THREE.Quaternion(),_d=new V3(),_e2=new V3();
function seekTarget(from,dir){let best=null,bs=1e9;for(const e of enemies){if(e.state==='leave')continue;_d.copy(e.root.position).sub(from);const l=_d.length();if(l>560)continue;const a=dir.angleTo(_d);if(a>0.55)continue;const s=l*(1+a*4);if(s<bs){bs=s;best=e;}}return best;}
// ---------- toutes les armes montées tirent ensemble, chacune à sa cadence
const HEAT_SHOT=1.2,HEAT_PASSIF=8;// chaleur par salve (avant bonus) et refroidissement pendant le tir, en %/s
function armes(){const L=[];(P.mods||[]).forEach((it,i)=>{const d=MODS[it.id];if(!d||it.off||!WPN_OF[it.id])return;L.push({id:it.id,k:WPN_OF[it.id],lv:(d.fx.laser||0)*(it.rare?1.3:1),i});});
  if(!L.length)L.push({id:'base',k:'pulse',lv:0,i:-1});return L;}
window.armes=armes;
const froidK=()=>{try{return 1-0.15*(typeof talR==='function'?talR('froid'):0);}catch(_){return 1;}};
const degatsArme=w=>(1+w.lv)*(SH().laser||1)*(window.laserK?laserK():1)*WPF[w.k].k;
const salveArme=w=>WPF[w.k].bar===2?2:1;
const chaleurArme=w=>HEAT_SHOT*WPF[w.k].heat/(1+w.lv*0.15)*froidK();
window.armeDPS=(id,rare)=>{const d=MODS[id];if(!d||!WPN_OF[id])return null;const w={id,k:WPN_OF[id],lv:(d.fx.laser||0)*(rare?1.3:1)},p=WPF[w.k],cd=p.cd/(window.fireK?fireK():1);
  return{dps:degatsArme(w)*salveArme(w)/cd,chauffe:chaleurArme(w)/cd,nom:p.n};};
window.armementDPS=()=>{let dps=0,ch=0;for(const w of armes()){const p=WPF[w.k],cd=p.cd/(window.fireK?fireK():1);dps+=degatsArme(w)*salveArme(w)/cd;ch+=chaleurArme(w)/cd;}return{dps,chauffe:Math.max(0,ch-HEAT_PASSIF),n:armes().length};};
const AT={t:[],last:-9};window.wpnReset=()=>{AT.t=[];AT.last=-9;};
window.wpnFire=function(){const ud=PS.body.userData,now=flightClock,L=armes();let dt=now-AT.last;AT.last=now;if(dt>0.3||dt<0){AT.t=[];dt=0;}
  const n=L.length,fk=window.fireK?fireK():1;let tire=false,son=null;
  _w.set(0,0,-1).applyQuaternion(ship.quaternion);
  L.forEach((w,j)=>{let tt=(AT.t[j]||0)-dt;if(tt>0){AT.t[j]=tt;return;}const p=WPF[w.k],D=degatsArme(w);
    // emplacement de l'arme : réparties sur la largeur du vaisseau, en quinconce en hauteur
    const sx=n===1?0:(-1+2*j/(n-1))*ud.half*0.55,sy=n>2?((j%2)?-0.25:0.2)*ud.half*0.3:0,e=ud.half*(n>2?0.1:0.4);
    const xs=p.bar===2?[sx-e,sx+e]:w.k==='rapid'?[sx+((alt++%2)?-1:1)*e*0.4]:[sx];
    const tg=p.seek?seekTarget(ship.position,_w):null;
    for(const x of xs){_v.set(x,sy,ud.front*0.35).applyQuaternion(ship.quaternion).add(ship.position);
      let q=ship.quaternion;if(p.spread){_q.setFromEuler(new THREE.Euler(rnd(-p.spread,p.spread),rnd(-p.spread,p.spread),0));q=ship.quaternion.clone().multiply(_q);}
      const b=shoot(_v,q,vel,'p',D);if(!b)continue;b.mesh.material=MAT[w.k];b.mesh.scale.set(p.sc[0],p.sc[1],p.sc[2]);
      b.vel.set(0,0,-1).applyQuaternion(q).multiplyScalar(p.spd).add(vel);b.life=p.life;b.wk=w.k;if(p.seek&&tg)HOM.push({b,tg,turn:p.seek,spd:p.spd+vel.length()});}
    P.heat=Math.min(100,(P.heat||0)+chaleurArme(w));tire=true;son=son||p;AT.t[j]=Math.max(0,tt+p.cd/fk);});
  P.heat=Math.max(0,(P.heat||0)-HEAT_PASSIF*dt);if(tire){heatHold=0.2;if(P.heat>=100&&!P.ovh){P.ovh=true;toast('Armes en surchauffe : attends qu\'elles refroidissent','bad');try{beep(300,120,0.35,'sawtooth',0.05);}catch(_){}}
    try{sfx.laser();}catch(_){}if(son&&son.pitch!==1&&window.beep)beep(520*son.pitch,180*son.pitch,0.05,'square',0.02);}
  return 0.016;};
// fiches : DPS et chauffe à la place du « +x % de dégâts »
FXT.laser=()=>'';
FXT.wpn=v=>{const rare=v>=125,i=Math.round(rare?v/1.3:v)-100,id=WIDS[i];const r=id&&armeDPS(id,rare);return r?`${Math.round(r.dps)} DPS · ${r.nom.toLowerCase()} · chauffe ${r.chauffe.toFixed(1)} %/s`:'';};
const WIDS=Object.keys(WPN_OF);WIDS.forEach((id,i)=>{if(MODS[id])MODS[id].fx.wpn=100+i;});
// les tirs ennemis gardent leur taille d'origine
const _sh=shoot;shoot=function(pos,quat,v,owner,dmg){const b=_sh(pos,quat,v,owner,dmg);if(b&&owner!=='p'){b.mesh.scale.set(1,1,1);b.wk=null;}return b;};
// ---------- 3. missiles : verrouillage puis tir
const LK={e:null,t:0,ok:null,el:null};
function lockEl(){if(LK.el)return LK.el;const d=document.createElement('div');d.id='lockRet';d.innerHTML='<i></i><b></b>';$('#hud').appendChild(d);LK.el=d;return d;}
const LOCK_T=1.1;
function lockTick(dt){const el=lockEl();if(state!=='fly'||P.wep!=='missile'||!(P.ammo&&P.ammo.missile>0)){LK.e=null;LK.t=0;LK.ok=null;el.style.display='none';return;}
  _w.set(0,0,-1).applyQuaternion(ship.quaternion);let best=null,bs=1e9;
  for(const e of enemies){if(e.state==='leave')continue;_d.copy(e.root.position).sub(ship.position);const l=_d.length();if(l>650)continue;const a=_w.angleTo(_d);if(a>0.32)continue;const s=l*(1+a*5);if(s<bs){bs=s;best=e;}}
  if(LK.ok&&enemies.includes(LK.ok)&&LK.ok.state!=='leave'){_d.copy(LK.ok.root.position).sub(ship.position);if(_d.length()<850&&_w.angleTo(_d)<0.85)best=LK.ok;}
  if(best!==LK.e){LK.e=best;LK.t=0;LK.ok=null;}
  if(best){const was=LK.ok;LK.t+=dt;if(LK.t>=LOCK_T)LK.ok=best;if(LK.ok&&!was&&window.beep)beep(1400,1400,0.12,'square',0.05);else if(!LK.ok&&Math.floor(LK.t*8)!==Math.floor((LK.t-dt)*8)&&window.beep)beep(900,900,0.03,'square',0.02);}
  if(!best){el.style.display='none';return;}
  _e2.copy(best.root.position).project(camera);if(_e2.z>1){el.style.display='none';return;}
  const x=(_e2.x*0.5+0.5)*innerWidth,y=(-_e2.y*0.5+0.5)*innerHeight,pr=Math.min(1,LK.t/LOCK_T);
  el.style.display='block';el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('ok',!!LK.ok);el.style.setProperty('--s',(1.9-0.9*pr).toFixed(2));
  el.querySelector('b').textContent=LK.ok?'VERROUILLÉ':`verrouillage ${Math.round(pr*100)} %`;}
// le missile part vers la cible verrouillée, sinon en ligne droite
const _ne=nearestEnemyAhead;nearestEnemyAhead=function(){return LK.ok&&enemies.includes(LK.ok)?LK.ok:null;};
const _fs=fireSecondary;fireSecondary=function(){const k=P.wep;if(k==='missile'&&P.ammo&&P.ammo.missile>0&&!LK.ok)toast('Missile tiré sans verrouillage : il part en ligne droite');const r=_fs.apply(this,arguments);if(k==='missile'){LK.t=0;LK.ok=null;}return r;};
// ---------- 4. tick : têtes chercheuses + verrouillage
const _fx=fxTick;fxTick=function(dt,run){_fx(dt,run);if(!run)return;
  for(let i=HOM.length-1;i>=0;i--){const h=HOM[i];if(!h.b.alive||!enemies.includes(h.tg)||h.tg.state==='leave'){HOM.splice(i,1);continue;}
    _d.copy(h.tg.root.position).sub(h.b.mesh.position).normalize();_w.copy(h.b.vel).normalize();const a=_w.angleTo(_d);
    if(a>1e-3){const t=Math.min(1,h.turn*dt/a);_w.lerp(_d,t).normalize();}h.b.vel.copy(_w).multiplyScalar(h.spd);
    _e2.copy(h.b.mesh.position).add(_w);h.b.mesh.lookAt(_e2);}
  lockTick(dt);
  if(state==='fly'&&$('#wName')&&!lockTick.lbl){lockTick.lbl=1;}
};
// HUD : le nom du laser montre le profil réel
const _uw=updWepHud;updWepHud=function(){_uw();const r=$('#wep .wrow span');if(r){const p=WPF[wpnKind()];r.textContent=p.n;r.style.color='#'+p.col.toString(16).padStart(6,'0');}};
// ---------- 5. pas d'embuscade pirate pendant une opération en cours dans le système
window.opBusy=()=>!!(window.OPR_LIVE&&OPR_LIVE());
const _am=ambushMul;window.ambushMul=ambushMul=function(){return window.opBusy()?0:_am();};
// ---------- 6. échecs : retour au dernier point de sauvegarde (dernier accostage), avec des pertes
let CK=null;
function snap(){const o={P,market,boards,MID,flightClock,EVENTS,evT,t:Date.now()};
  const skip=(k,v)=>k==='actor'||k==='marker'||(v&&typeof v==='object'&&(v.isObject3D||v.isMaterial||v.isTexture||v.isBufferGeometry||(typeof HTMLElement!=='undefined'&&v instanceof HTMLElement)));
  try{return JSON.stringify(o,(k,v)=>skip(k,v)?undefined:v);}catch(_){const seen=new WeakSet();try{return JSON.stringify(o,(k,v)=>{if(skip(k,v))return undefined;if(v&&typeof v==='object'){if(seen.has(v))return undefined;seen.add(v);}return v;});}catch(e){return null;}}}
const _save=save;save=function(){_save.apply(this,arguments);try{if(started&&state==='docked'){const s=snap();if(s)CK=s;try{localStorage.setItem('cq_ckpt',CK);}catch(_){}}}catch(_){}};
function ckpt(){if(CK)return JSON.parse(CK);try{const s=localStorage.getItem('cq_ckpt');return s?JSON.parse(s):null;}catch(_){return null;}}
// on perd : la cargaison hors mission, une part des crédits ; on garde l'expérience gagnée et on refait la mission
function restore(kind,why){const d=ckpt();if(!d||!d.P){return false;}
  const xp=P.xp,stats=P.stats,ach=P.ach;
  for(const k of Object.keys(P))delete P[k];
  applySave(d);P.xp=Math.max(P.xp||0,xp||0);if(stats)P.stats=stats;if(ach)P.ach=ach;
  const lostG=Object.entries(P.cargo||{}).filter(([g,n])=>n>0);const fee=Math.min(kind==='death'?6000:2500,Math.round(P.credits*(kind==='death'?0.15:0.08)));
  P.cargo={};P.credits-=fee;if(kind==='death')P.hull=Math.round(maxHull()*0.5);P.fuel=Math.max(P.fuel,30);P.tracked=null;
  if(P.esp&&kind==='op'){P.esp.stats=P.esp.stats||{};P.esp.stats.fails=(P.esp.stats.fails||0)+1;}
  enemies.slice().forEach(removeEnemy);if(window.OPR_RESET)OPR_RESET();
  const g=lostG.length?` Cargaison perdue : ${lostG.map(([g,n])=>n+' '+(G[g]?G[g].name:g)).join(', ')}.`:'';
  dock({bad:true,text:`${why} Retour au dernier accostage (${stName(P.at)}) pour recommencer · pénalité ${fmt(fee)} cr.${g}`},P.at);save();return true;}
window.cqRestore=restore;window.__ck=()=>!!CK;
const _tow=tow;tow=function(){burst(ship.position,0xff7a1a,50,30,3);try{sfx.boom();}catch(_){}if(!restore('death','Coque détruite !'))_tow();};

// ---------- 7. jauges coque / bouclier / carburant / chaleur : sorties du centre, en bandeau au-dessus de la poussée
{const g=document.createElement('div');g.id='gstrip';$('#hud').appendChild(g);}
let gKey='';
arcsTick=function(){const sv=$('#arcs'),g=$('#gstrip');if(sv)sv.style.display='none';if(state!=='fly'){g.style.display='none';return;}g.style.display='';
  const sp=$('#speed');if(sp){const r=sp.getBoundingClientRect();if(r.width){g.style.left=(r.left+r.width/2)+'px';g.style.bottom=(innerHeight-r.top+6)+'px';g.style.width=Math.max(260,r.width)+'px';}}
  {const cx=$('#ctx');if(cx&&cx.offsetWidth){const cr=cx.getBoundingClientRect(),gr=g.getBoundingClientRect();if(gr.width&&cr.bottom>gr.top-4){const z=parseFloat(getComputedStyle(cx).zoom)||1;cx.style.marginBottom=((parseFloat(cx.style.marginBottom)||0)+(cr.bottom-gr.top+8)/z)+'px';}}}
  const hf=clamp(P.hull/maxHull(),0,1),ff=clamp(P.fuel/maxFuel(),0,1),ht=clamp((P.heat||0)/100,0,1),shMax=typeof maxShield==='function'?maxShield():0,sf=shMax?clamp((P.shield||0)/shMax,0,1):0,lowF=P.fuel<jf();
  const key=[hf,ff,ht,sf,P.ovh,shMax>0].map(v=>typeof v==='number'?v.toFixed(2):v).join();if(key===gKey)return;gKey=key;
  const col=v=>v<0.3?'#ff4d5e':v<0.6?'#ffb36b':'#7dffb0';
  const b=(l,v,c,low,txt)=>`<div class="g ${low?'low':''}"><span>${l}<b>${txt}</b></span><i><em style="width:${(v*100).toFixed(0)}%;background:${c}"></em></i></div>`;
  g.innerHTML=b('Coque',hf,col(hf),hf<0.3,Math.round(P.hull))+(shMax?b('Bouclier',sf,'#8f9cff',false,Math.round(P.shield||0)):'')+b('Carburant',ff,lowF?'#ff4d5e':'#00f0ff',lowF,Math.round(P.fuel))+b(P.ovh?'Surchauffe':'Chaleur',ht,P.ovh?'#ff4d5e':ht>0.7?'#ffb36b':'#f2b632',P.ovh,Math.round(ht*100)+' %');};
})();
