/* ================= ESCALE : hangar 3D + écran d'accueil de station + recos UX ================= */
const UXK={market:'Marché',hangar:'Hangar'};
function uxS(){if(!P.ux)P.ux={unl:{},fresh:{},flights:0,init:false};return P.ux;}
const tutDone=()=>P.tut==null||P.tut>=TUT.length;
function uxRule(k){const d=(P.stats&&P.stats.deliv)||0,l=window.pilotLvl?pilotLvl():1;
  if(k==='market')return d>=1||l>=2||tutDone();
  if(k==='hangar')return d>=2||l>=2||tutDone();return true;}
function uxUnlocked(k){const u=uxS();if(u.unl[k])return true;if(uxRule(k)){u.unl[k]=true;if(u.init){u.fresh[k]=true;toast(`Nouveau : ${UXK[k]} débloqué`,'good');}}return !!u.unl[k];}
function uxInit(){const u=uxS();if(u.init)return;for(const k in UXK)if(uxRule(k))u.unl[k]=true;u.init=true;}
const UNLOCK_HOW={market:'Après ta première livraison',hangar:'Après ta deuxième livraison'};

/* ---------- le hangar 3D ---------- */
const HG={g:null,pos:new V3(0,-3200,0),s:1,cam:new V3(),look:new V3(),a:0,lastId:''};
function hgTex(draw,w,h,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;return t;}
const HGT={neon:{fl:'#2b303b',fl2:'#363c49',wa:'#262b36',wa2:'#2f3542',ac:0x00e8f8,ac2:0xff2bd6,wm:0xffd9a0,fi:0x29e6ff},
 ice:{fl:'#c9d7e2',fl2:'#a9bccb',wa:'#8fa7b8',wa2:'#b5c8d6',ac:0x7ff7ff,ac2:0x9ad0ff,wm:0xe8f6ff,fi:0x9ae8ff},
 rust:{fl:'#3a2c22',fl2:'#4d3a2c',wa:'#4a3222',wa2:'#5c4030',ac:0xff8a1a,ac2:0xf2b632,wm:0xffb070,fi:0xff9a40},
 green:{fl:'#2c3a2c',fl2:'#3a4b36',wa:'#2a3a30',wa2:'#3a5040',ac:0x7dffb0,ac2:0xd8ff6b,wm:0xfff0c0,fi:0x9affc8},
 aqua:{fl:'#1f3240',fl2:'#2a4456',wa:'#1c2e3c',wa2:'#284254',ac:0x3fd8ff,ac2:0x7ff7ff,wm:0xc8f0ff,fi:0x3fc8ff},
 dark:{fl:'#24202c',fl2:'#302a3a',wa:'#221e2a',wa2:'#2e2838',ac:0xb48cff,ac2:0xff2bd6,wm:0xe0c8ff,fi:0xb48cff}};
const SYS_HGT={prime:'neon',kest:'ice',ombra:'rust',vesper:'green',thal:'aqua',corvus:'dark',veil:'dark',lumen:'neon',sablier:'dark',aval:'rust'};
HG.byT={};
function buildHangar(thm){thm=thm||'neon';const TH=HGT[thm];
  const g=new THREE.Group(),B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  const floorT=hgTex((c,w,h)=>{c.fillStyle=TH.fl;c.fillRect(0,0,w,h);c.strokeStyle='#1a1e26';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4);c.strokeStyle=TH.fl2;c.lineWidth=2;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();
    c.fillStyle='#232832';for(const [x,y] of[[18,18],[w-18,18],[18,h-18],[w-18,h-18]]){c.beginPath();c.arc(x,y,5,0,7);c.fill();}},128,128,22,18);
  const wallT=hgTex((c,w,h)=>{c.fillStyle=TH.wa;c.fillRect(0,0,w,h);c.fillStyle=TH.wa2;c.fillRect(8,8,w-16,h*0.42);c.fillRect(8,h*0.52,w-16,h*0.4);c.fillStyle='#1b1f27';c.fillRect(0,h*0.47,w,6);
    c.fillStyle='#3a4150';c.fillRect(w*0.2,h*0.2,w*0.6,3);},128,256,10,2);
  const hazT=hgTex((c,w,h)=>{c.fillStyle='#16181d';c.fillRect(0,0,w,h);c.fillStyle='#e0a52a';for(let i=-h;i<w;i+=32){c.beginPath();c.moveTo(i,h);c.lineTo(i+16,h);c.lineTo(i+16+h,0);c.lineTo(i+h,0);c.fill();}},128,32,24,1);
  const M={floor:new THREE.MeshToonMaterial({color:0xffffff,map:floorT,gradientMap:grad,emissive:0x0b0d12}),
    wall:new THREE.MeshToonMaterial({color:0xffffff,map:wallT,gradientMap:grad,emissive:0x0d0f15}),
    dark:toon(0x1c2029,0x07080b),steel:toon(0x4d5562,0x0c0e12),pad:toon(0x3a404c,0x0c0e12),
    haz:new THREE.MeshToonMaterial({color:0xffffff,map:hazT,gradientMap:grad,emissive:0x101010}),
    teal:toon(0x1f6f78,0x061416),orange:toon(0xc8641e,0x1a0a02),grey:toon(0x5c6370,0x0c0e12),yel:toon(0xf2b632,0x2a1c02),
    cyan:new THREE.MeshBasicMaterial({color:TH.ac}),mag:new THREE.MeshBasicMaterial({color:TH.ac2}),warm:new THREE.MeshBasicMaterial({color:TH.wm}),
    ylB:new THREE.MeshBasicMaterial({color:0xf2b632}),scr:new THREE.MeshBasicMaterial({color:0x3fd8ff}),
    field:new THREE.MeshBasicMaterial({color:TH.fi,transparent:true,opacity:0.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
    pool:new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.22,map:hgTex((c,w,h)=>{const r=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,220,170,1)');r.addColorStop(1,'rgba(255,220,170,0)');c.fillStyle=r;c.fillRect(0,0,w,h);},64,64)})};
  M.field.userData.noGlow=true;M.pool.userData.noGlow=true;
  // sol
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(96,76),M.floor);fl.rotation.x=-Math.PI/2;fl.position.set(0,0,6);g.add(fl);
  // pont d'amarrage magnétique
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(7.6,8.1,0.7,48),M.pad);pad.position.y=0.35;g.add(pad);
  const hz=new THREE.Mesh(new THREE.RingGeometry(8.2,9.4,64),M.haz);hz.rotation.x=-Math.PI/2;hz.position.y=0.03;g.add(hz);
  const r1=new THREE.Mesh(new THREE.TorusGeometry(7.65,0.1,6,64),M.cyan);r1.rotation.x=Math.PI/2;r1.position.y=0.72;g.add(r1);
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;const d=B(0.9,0.06,0.22,M.ylB,Math.cos(a)*5.4,0.72,Math.sin(a)*5.4);d.rotation.y=-a;}
  for(const s of[-1,1]){B(0.3,0.03,26,M.ylB,s*3.2,0.03,-22);}
  // mur du fond avec grande baie ouverte sur l'espace
  const Z=-30,H=30,DW=40,DH=20;
  B((96-DW)/2,H,2,M.wall,-(DW/2+(96-DW)/4),H/2,Z);B((96-DW)/2,H,2,M.wall,DW/2+(96-DW)/4,H/2,Z);B(DW,H-DH,2,M.wall,0,DH+(H-DH)/2,Z);
  B(DW+2,0.5,0.5,M.cyan,0,DH,Z+1.1);for(const s of[-1,1])B(0.5,DH,0.5,M.cyan,s*(DW/2+0.5),DH/2,Z+1.1);
  B(DW,1.2,1.2,M.dark,0,0.6,Z+1);
  const fld=new THREE.Mesh(new THREE.PlaneGeometry(DW,DH),M.field);fld.position.set(0,DH/2,Z);g.add(fld);HG.field=fld;g.userData.field=fld;
  for(let i=0;i<3;i++)B(DW,0.08,0.08,M.cyan,0,4+i*6,Z+0.2);
  // bandeau de quai (accents magenta) au-dessus de la baie
  B(14,1.6,0.3,M.mag,0,DH+3.2,Z+1.2);B(DW+6,0.25,0.3,M.mag,0,H-1.5,Z+1.2);
  // murs latéraux + piliers + lampes
  for(const s of[-1,1]){B(2,H,76,M.wall,s*48,H/2,6);
    for(let z=-24;z<=36;z+=12){B(2.4,H,2.4,M.dark,s*46.8,H/2,z);B(0.4,7,0.4,M.warm,s*45.5,13,z);}
    B(0.6,0.6,60,M.steel,s*46,24,6);}
  // poutres du plafond + rampes de lumière + halos au sol
  for(const z of[-16,0,16]){B(96,1.6,1.6,M.steel,0,27,z);B(30,0.35,0.9,M.warm,0,26,z);const p=new THREE.Mesh(new THREE.PlaneGeometry(40,18),M.pool);p.rotation.x=-Math.PI/2;p.position.set(0,0.06,z);g.add(p);}
  // borne de carburant + tuyau vers le pont
  B(2.4,5,2,M.grey,-17,2.5,-12);B(2.5,0.5,2.1,M.yel,-17,4.2,-12);B(1.4,1,0.1,M.scr,-17,3,-10.95);
  {const cv=new THREE.CatmullRomCurve3([new V3(-17,1.2,-11),new V3(-14,0.2,-8),new V3(-10,0.2,-5),new V3(-6.6,0.6,-4.2)]);const t=new THREE.Mesh(new THREE.TubeGeometry(cv,20,0.22,6),M.dark);g.add(t);}
  // conteneurs empilés
  const C=(m,x,y,z,ry)=>{const o=B(7,3,3,m,x,y+1.5,z);o.rotation.y=ry||0;B(7.05,0.2,3.05,M.dark,x,y+3,z).rotation.y=ry||0;};
  C(M.teal,30,0,-20);C(M.orange,30,3.2,-20);C(M.grey,30,0,-16.6);C(M.orange,22,0,-21,0.1);C(M.teal,-31,0,-19,0.05);C(M.grey,-31,3.2,-19,0.05);C(M.orange,-38,0,-6,1.5);
  for(const [x,z] of[[24,-8],[26,-6],[-26,-4]])B(2,2,2,M.grey,x,1,z);B(2,2,2,M.yel,25,3,-7.5);
  // grue au-dessus du vaisseau
  B(1,1,40,M.steel,-10,22,-6);B(1,1,40,M.steel,10,22,-6);B(22,1.4,2,M.steel,0,22,-4);B(1.2,6,1.2,M.dark,0,18.5,-4);B(3,0.4,3,M.ylB,0,15.4,-4);
  // écrans de quai
  B(8,4,0.3,M.dark,-30,9,Z+1.2);B(7.2,3.2,0.1,M.scr,-30,9,Z+1.4);B(8,4,0.3,M.dark,30,9,Z+1.2);B(7.2,3.2,0.1,M.mag,30,9,Z+1.4);
  g.traverse(o=>{if(o.isMesh)o.frustumCulled=true;});
  if(typeof mergeTree==='function')try{mergeTree(g,[fld]);}catch(_){}
  if(window.hangarProps)try{hangarProps(g,thm,M);}catch(e){console.warn(e)}
  g.position.copy(HG.pos);g.visible=false;scene.add(g);HG.g=g;HG.byT[thm]=g;HG.thm=thm;}
function hangarPlace(){const thm=SYS_HGT[P.sys]||'neon';if(HG.thm!==thm){if(HG.g)HG.g.visible=false;if(HG.byT[thm]){HG.g=HG.byT[thm];HG.thm=thm;}else buildHangar(thm);HG.field=HG.g.userData.field;}if(!PS.body)return;
  PS.body.rotation.z=0;ship.position.set(0,0,0);ship.quaternion.identity();ship.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(PS.body),sz=bb.getSize(new V3()),ext=Math.max(sz.x,sz.z,6);
  const s=HG.s=Math.max(0.7,ext/11);HG.g.scale.setScalar(s);
  const base=HG.pos.clone().add(new V3(0,(0.72+0.9)*s-bb.min.y,0));ship.position.copy(base);
  lookFrom(ship,base,base.clone().add(new V3(-0.62,0,0.78)));vel.set(0,0,0);P.speed=0;
  HG.shipC=base.clone().add(new V3(0,(bb.min.y+bb.max.y)/2,0));HG.ext=ext;HG.g.visible=state==='docked';}
const _pdE=placeDocked;placeDocked=function(){_pdE();hangarPlace();};
const _fxCamE=fxCam;fxCam=function(dt){_fxCamE(dt);if(!HG.g)return;const on=state==='docked';HG.g.visible=on;if(!on||window.SCN_ON||!HG.shipC)return;
  HG.a+=dt;const s=HG.s,e=HG.ext,wide=innerWidth/Math.max(1,innerHeight),hub=dockTab==='escale',sw=Math.sin(HG.a*0.12)*0.07;
  const dist=e*(wide<1.2?2.9:1.8)*(hub?1:1.1),ang=0.5+sw;
  camera.position.set(HG.shipC.x+Math.sin(ang)*dist,HG.shipC.y+e*0.55,HG.shipC.z+Math.cos(ang)*dist);
  camera.lookAt(HG.shipC.x,HG.shipC.y-e*0.06,HG.shipC.z-e*0.1);camera.fov=46;camera.updateProjectionMatrix();
  if(HG.field)HG.field.material.opacity=0.06+0.025*Math.sin(HG.a*1.7);};

/* ---------- facture de l'escale ---------- */
const ESC={bill:[],force:false};
const _dockE=dock;dock=function(extra,stId){ESC.bill=[];ESC.force=true;_dockE(extra,stId);};
const _delE=deliver;deliver=function(id){const m=P.missions.find(x=>x.id===id),c0=P.credits;_delE(id);const d=P.credits-c0;if(m&&d>0)ESC.bill.push([m.type==='quest'?m.label:shortDesc(m),d]);};
const _undE=undock;undock=function(){uxS().flights++;_undE();};

/* ---------- petites briques ---------- */
const ESCI={
  clock:'<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>',box:'<path d="M3 8l9-4 9 4v8l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v8"/>',
  check:'<path d="M4 12l5 5L20 6"/>',warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  lock:'<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 018 0v4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  home:'<path d="M3 11l9-7 9 7v9H3z"/>',list:'<path d="M4 6h16M4 12h16M4 18h10"/>',chart:'<path d="M4 18l5-6 4 3 7-9"/>',hex:'<path d="M12 3l8 5v8l-8 5-8-5V8z"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  fuel:'<path d="M6 3h8v18H6z"/><path d="M14 8h3l2 3v7a2 2 0 01-4 0v-3"/>',wrench:'<path d="M14 4a5 5 0 00-5 7l-6 6 3 3 6-6a5 5 0 007-5l-3 3-3-1-1-3z"/>',star:'<path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.4 9z"/>'};
const ic=(k,c)=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ESCI[k]}</svg>`;
function gauge(lab,v,mx,col,note){const p=mx?clamp(v/mx,0,1):0;return `<div class="gau"><div class="gl"><span>${lab}</span><b style="color:${col}">${note||`${Math.round(v)} / ${mx}`}</b></div><i><b style="width:${p*100}%;background:${col}"></b></i></div>`;}
const lvlCol=(v,mx)=>{const p=v/Math.max(1,mx);return p<0.34?'#ff4d5e':p<0.67?'#ffb36b':'#7dffb0';};

function hubShip(){
  const sh=SH(),miss=maxHull()-P.hull,fm=maxFuel()-P.fuel,rc=Math.ceil(miss*repP()),fc=Math.ceil(fm*fuelP()),low=P.fuel<jf();
  let h=`<div class="hs-n"><b>${esc(sh.name)}</b><small>${esc(sh.cat||'')}${sh.cat?' · ':''}${RAR[sh.r]}</small></div>`;
  h+=gauge('Coque',P.hull,maxHull(),lvlCol(P.hull,maxHull()));
  h+=gauge('Carburant',P.fuel,maxFuel(),low?'#ff4d5e':lvlCol(P.fuel,maxFuel()),low?`${Math.round(P.fuel)} · trop bas pour sauter`:null);
  h+=gauge('Soute',cap()-freeCargo(),cap(),'#00f0ff');
  if(cabins())h+=gauge('Cabines',paxUsed(),cabins(),'#00f0ff');
  const b=[];if(miss>=1)b.push(`<button class="btn sm svc ${P.hull/maxHull()<0.34?'bad':'mid'}" data-act="repair" ${P.credits<repP()?'disabled':''}>${ic('wrench')}Réparer · ${fmt(Math.min(rc,P.credits))}</button>`);
  if(fm>=1)b.push(`<button class="btn sm svc ${low?'bad':'mid'}" data-act="refuel" ${P.credits<fuelP()?'disabled':''}>${ic('fuel')}Plein · ${fmt(Math.min(fc,P.credits))}</button>`);
  if(b.length)h+=`<div class="hs-b">${b.join('')}</div>`;
  if(typeof ammoCost==='function'&&P.ammo){const c=ammoCost();if(c)h+=`<button class="btn sm svc mid" data-act="ammo">Munitions · ${fmt(c)}</button>`;}
  if(ESC.bill.length){const t=ESC.bill.reduce((a,x)=>a+x[1],0);h+=`<div class="bill"><h4>Facture de l'escale</h4>${ESC.bill.slice(-4).map(([l,v])=>`<p><span>${esc(l)}</span><b>+${fmt(v)}</b></p>`).join('')}<p class="tot"><span>Total</span><b>+${fmt(t)} cr</b></p></div>`;}
  h+=`<div class="hs-r">${repBadge(P.sys)}</div>`;
  return h;}
function contractScore(m){let s=m.reward/Math.max(60,m.time||300);if(canAccept(m))s-=1e6;if(m.tut)s+=1e5;if(m.story)s+=5e4;if(m.client)s+=1e3;if(m.premium)s+=500;return s;}
function hubTodo(){const it=[];
  if(tutText())it.push(`<div class="todo tut">${ic('star','#f2b632')}<span><b>Guide</b>${esc(tutText())}</span><button class="btn sm ghost" data-act="tutskip">Passer</button></div>`);
  for(const m of readyHere()){if(m.type==='quest'){const qq=qStep();if(qq&&qq.cond&&!qq.cond())continue;const w=(qStep()||{}).who||'brann';it.push(`<div class="todo q">${ic('chat','#ff7ae5')}<span><b>${esc(m.label)}</b>${esc(CAMPN())} · ${esc(actOf(P.q.s))}</span><button class="btn sm" data-act="deliver" data-id="${m.id}">Parler à ${esc(CHARS[w].name)}</button></div>`);continue;}
    const bd=breakdown(m);it.push(`<div class="todo ok">${ic('box','#7dffb0')}<span><b>À livrer : ${esc(shortDesc(m))}</b>${m.left<0?'En retard, prime réduite':'Arrivé dans les temps'}</span><button class="btn sm" data-act="deliver" data-id="${m.id}">Livrer · +${fmt(bd.total)}</button></div>`);}
  if(debtActive()&&debtDue())it.push(`<div class="todo debt">${ic('clock','#ff7ae5')}<span><b>Échéance de Marrow · ${fmt(Math.min(P.debt.inst,P.debt.amt))} cr</b>Elle attend son dû</span><button class="btn sm" data-act="x-debt">Voir Marrow</button></div>`);
  const cap=P.missions.filter(m=>m.secret==='captive'&&m.knock);if(cap.length)it.push(`<div class="todo bad">${ic('warn','#ff4d5e')}<span><b>Des bruits dans les conteneurs</b>Quelque chose frappe de l'intérieur</span><button class="btn sm" data-act="x-open" data-id="${cap[0].id}">Ouvrir</button></div>`);
  for(const q of contactsHere().filter(([k])=>questHere(k)))it.push(`<div class="todo q">${portrait(q[0],'s')}<span><b>${esc(q[1].name)} t'attend</b>Quête principale</span><button class="btn sm" data-act="x-talk" data-k="${q[0]}">Parler</button></div>`);
  for(const d of dockMsgs.filter(x=>!/à livrer ici/.test(x.text)))it.push(`<div class="todo msg ${d.bad?'bad':d.good?'ok':''}">${ic(d.bad?'warn':d.good?'check':'list',d.bad?'#ff4d5e':d.good?'#7dffb0':'#9aa3ae')}<span>${esc(d.text)}</span></div>`);
  return it;}
function hubRight(){const it=hubTodo();let h='';
  if(it.length)h+=`<h4>À traiter</h4>${it.join('')}`;
  const b=boards[P.at]?boards[P.at].list:[],so=typeof storyOffers==='function'?storyOffers():[];
  if(so.length){const o=so[0];h+=`<h4>Histoire</h4><div class="ctr story"><span class="ct"><b>${esc(o.a.title)} · ${o.i+1}/${o.a.steps.length-1}</b><em>+${fmt(o.st.m.reward)} cr</em></span><span class="cs">${esc(o.st.intro)}</span><span class="cs"><button class="btn sm" data-act="storyacc" data-k="${o.a.id}">Accepter</button></span></div>`;}
  const top=b.slice().sort((x,y)=>contractScore(y)-contractScore(x)).slice(0,3);
  if(top.length)h+=`<h4>Contrats pour toi</h4>${top.map(m=>{const why=canAccept(m),ri=routeInfo(m),cl=m.client&&typeof CLI!=="undefined"&&CLI[m.client];
    return `<button class="ctr ${m.tut?'hot':''} ${why?'no':''}" data-act="sheet" data-id="${m.id}"><span class="ct"><b>${esc(mTitle(m))}${cl?` · ${esc(cl.name)}`:''}</b><em>+${fmt(m.reward)} cr</em></span><span class="cs">${esc(mDesc(m))}</span><span class="cs">${ri.jumps?`${ri.jumps} saut${ri.jumps>1?'s':''}`:'Dans ce système'} · délai ${ftime(m.time)}${why?` · <i>${esc(why)}</i>`:''}</span></button>`;}).join('')}`;
  const act=P.missions.filter(m=>!readyHere().includes(m)).length;
  h+=`<div class="more"><button class="lnk" data-act="tab" data-k="missions">Tableau complet (${b.length}) →</button>${act?`<button class="lnk" data-act="tab" data-k="missions">${act} en cours →</button>`:''}</div>`;
  const cs=contactsHere().filter(([k])=>!questHere(k));
  if(cs.length)h+=`<h4>Sur la station</h4><div class="hcont">${cs.map(([k,c])=>`<button class="hc" data-act="x-talk" data-k="${k}" title="${esc(c.role)}">${portrait(k,'s')}<span>${esc(c.name)}</span></button>`).join('')}</div>`;
  return h;}

/* ---------- groupes d'onglets ---------- */
const HANGAR_SUB=()=>[['shop','Atelier'],['custom','Personnalisation']].concat(ST[P.at].main?[['yard','Chantier']]:[]);
const PIL_GROUPS=[['moi','Moi',['profil','crew','items','ach','log']],['contacts','Contacts',['clients','npc']],['affaires','Affaires',['debt','fac']]];
const _pilE=pilotTab;pilotTab=function(){let h=_pilE();const m=h.match(/<div class="subtabs">([\s\S]*?)<\/div>/);if(!m)return h;
  const btns=[...m[1].matchAll(/<button class="(on)?" data-act="x-pil" data-k="(\w+)"[^>]*>([\s\S]*?)<\/button>/g)].map(x=>({on:!!x[1],k:x[2],l:x[3]}));
  const grpOf=k=>(PIL_GROUPS.find(g=>g[2].includes(k))||PIL_GROUPS[0]);const cur=grpOf(pilTab);
  const dueDot=debtActive()&&debtDue();
  const top=`<div class="pgrp">${PIL_GROUPS.map(([gk,gl,ks])=>{const first=ks.find(k=>btns.some(b=>b.k===k))||ks[0];return `<button class="${cur[0]===gk?'on':''}" data-act="x-pil" data-k="${cur[0]===gk?pilTab:first}">${gl}${gk==='affaires'&&dueDot?'<i class="dot"></i>':''}</button>`;}).join('')}</div>`;
  const chips=btns.filter(b=>cur[2].includes(b.k)).sort((a,b)=>cur[2].indexOf(a.k)-cur[2].indexOf(b.k));
  return h.replace(m[0],top+(chips.length>1?`<div class="subtabs">${chips.map(b=>`<button class="${pilTab===b.k?'on':''}" data-act="x-pil" data-k="${b.k}">${b.l}</button>`).join('')}</div>`:''));};

/* ---------- remplissage soute / cabines, visible dans chaque onglet ---------- */
function capStrip(){const u=cap()-freeCargo(),c=cabins(),pu=c?paxUsed():0;
  const one=(lab,v,mx)=>{const f=mx-v;return `<span class="capi ${f<=0?'full':''}"><span>${lab}</span><i><b style="width:${mx?clamp(v/mx,0,1)*100:0}%"></b></i><b>${v}/${mx}</b><em>${f>0?`${f} libre${f>1?'s':''}`:'plein'}</em></span>`;};
  return `<div class="capst">${one('Soute',u,cap())}${c?one('Cabines',pu,c):''}</div>`;}
/* ---------- rendu de l'écran de station ---------- */
renderDock=function(reset){uxInit();
  const s=S[P.sys],body=$('#dockbox .dbody'),sc=body&&!reset?body.scrollTop:0;
  if(ESC.force){ESC.force=false;dockTab=P.garage?'garage':'escale';}
  if(P.garage&&dockTab!=='pilot')dockTab='garage';if(!P.garage&&dockTab==='garage')dockTab='escale';
  if(dockTab==='yard'&&!ST[P.at].main)dockTab='shop';
  if(dockTab!=='custom'){cusLiv=null;cusTrail=null;}
  const hangarOn=['shop','custom','yard'].includes(dockTab);
  if(dockTab==='market')uxS().unl.market=true;if(hangarOn)uxS().unl.hangar=true;
  const u=uxS();if(dockTab==='market')delete u.fresh.market;if(hangarOn)delete u.fresh.hangar;
  const main=P.garage?[['garage','Garage','home']]:[['escale','Escale','home'],['missions','Missions','list'],['market','Marché','chart'],['hangar','Hangar','hex']].concat(window.labTabOn&&labTabOn()?[['cadastre','Cadastre','wrench']]:[]).concat(P.co?[['company','Compagnie','star']]:[]);
  const navBtn=([k,l,i])=>{const on=k==='hangar'?hangarOn:dockTab===k,lockK=UXK[k]?k:null,lk=lockK&&!uxUnlocked(lockK),fresh=lockK&&u.fresh[lockK];
    const tk=k==='hangar'?'shop':k;
    return lk?`<button class="tab lock" disabled title="${esc(UNLOCK_HOW[lockK])}">${ic('lock')}<span>${l}</span><small>${esc(UNLOCK_HOW[lockK])}</small></button>`
      :`<button class="tab ${on?'on':''}" data-act="tab" data-k="${tk}">${ic(i)}<span>${l}</span>${fresh?'<em class="new">Nouveau</em>':''}</button>`;};
  const hub=dockTab==='escale';
  const f=sysF(P.sys),due=debtActive()&&debtDue();
  let content='';
  if(!hub){content=dockTab==='company'?companyTab():dockTab==='garage'?garageTab():dockTab==='missions'?missionsTab():dockTab==='market'?marketTab():dockTab==='yard'?yardTab():dockTab==='pilot'?pilotTab():dockTab==='custom'?customTab():dockTab==='cadastre'&&window.labTabHTML?labTabHTML():shopTab();
}
  const hsub=dockTab==='company'&&P.co?coSubtabs():hangarOn?`<div class="subtabs hsub">${HANGAR_SUB().map(([k,l])=>`<button class="${dockTab===k?'on':''}" data-act="tab" data-k="${k}">${l}</button>`).join('')}</div>`:'';
  const title=dockTab==='company'?'Compagnie':dockTab==='pilot'?'Pilote':hangarOn?'Hangar':dockTab==='missions'?'Missions':dockTab==='market'?'Marché':dockTab==='garage'?'Garage':dockTab==='cadastre'?'Atelier du Cadastre':'';
  $('#dock').classList.add('esc');$('#dock').classList.toggle('hub',hub);
  const box=$('#dockbox');box.className='escbox';
  box.innerHTML=`
  <header class="eh"><div class="ehl"><span class="ek">${esc(s.name)}${f?` · ${esc(FACT[f].name)}`:''}${ST[P.at].main?'':' · avant-poste'}</span><h2>${esc(stName(P.at))}</h2></div>
   <div class="ehr">${debtActive()?`<span class="edebt ${due?'due':''}">Dette ${fmt(P.debt.amt)}${due?' · échéance due':''}</span>`:''}<span class="elvl">Pilote niv. ${pilotLvl()}</span>
    <button class="tab pilb ${dockTab==='pilot'?'on':''}" data-act="tab" data-k="pilot">${ic('user')}<span>Pilote</span>${due?'<i class="dot"></i>':''}</button>
    <span class="ecr">${fmt(P.credits)} <small>cr</small></span></div></header>
  ${hub?`<section class="hubL">${P.garage?'':hubShip()}</section><section class="hubR">${hubRight()}</section>`
   :`<section class="epan"><div class="ept">${hsub||`<h3>${title}</h3>`}${P.garage?'':capStrip()}</div>${dockMsgs.length&&dockTab==='missions'?`<div class="msgs">${dockMsgs.map(m=>`<p class="${m.bad?'bad':m.good?'good':''}">${esc(m.text)}</p>`).join('')}</div>`:''}<div class="dbody">${content}</div></section>`}
  <nav class="enav">${main.map(navBtn).join('')}<span class="sp"></span><button class="btn ghost emap" data-act="map">${ic('map')}<span>Carte</span></button><button class="btn big" data-act="undock" ${P.garage?'disabled':''}>Décoller</button></nav>`;
  if(sc&&$('#dockbox .dbody'))$('#dockbox .dbody').scrollTop=sc;
  save();afterDockRender();tutCheck();};
// atelier / chantier / garage : la colonne de droite tient dans l'écran, sans défilement
const _adrE=afterDockRender;afterDockRender=function(){const sp=$('.epan .dbody>.split');
  if(sp){const db=sp.parentElement,cs=getComputedStyle(db),pb=parseFloat(cs.paddingBottom)||0;const top=sp.offsetTop-db.offsetTop;
    const z=parseFloat(getComputedStyle($('.epan')).zoom)||1;const h=db.clientHeight-top-pb-10;
    // écran trop petit ou textes agrandis : pas de colonne figée, tout défile dans la page pour que les modules restent visibles
    if(h<380||innerWidth<700||z>1.05){sp.style.height='auto';sp.classList.remove('fit');const ls2=sp.querySelector('.lst');if(ls2){ls2.style.overflow='visible';ls2.style.height='auto';}const pb2=sp.querySelector('.pvbox');if(pb2){pb2.style.overflow='visible';pb2.style.minHeight='auto';pb2.style.height='auto';pb2.querySelectorAll('.pvside,.pvinfo').forEach(x=>{x.style.overflow='visible';x.style.minHeight='auto';});}}else{sp.style.height=h+'px';sp.classList.add('fit');}}
  _adrE();};
addEventListener('resize',()=>{if(state==='docked'&&$('.epan .split'))setTimeout(()=>renderDock(),120);});
// textes agrandis : appliquer le zoom aux blocs du nouvel écran plutôt qu'au plein écran
if(typeof TZ_RULES!=='undefined'){TZ_RULES.push(['.eh,.enav,.hubL,.hubR,.epan',.8]);applyTz();}

/* ---------- HUD de vol contextuel ---------- */
let hudHot=0;
const _hurtX=hurt;hurt=function(n,src){hudHot=6;_hurtX(n,src);};
setInterval(()=>{if(state!=='fly'){document.body.classList.remove('hcalm');return;}
  hudHot=Math.max(0,hudHot-0.25);
  const near=enemies.some(e=>e.root&&e.root.position.distanceTo(ship.position)<520);
  if(near||(P.heat||0)>2||comms)hudHot=Math.max(hudHot,4);
  document.body.classList.toggle('hcalm',hudHot<=0);
  const mh=$('#mhud');if(mh)mh.classList.toggle('hidden',!P.missions.length);
  const cb=$('#hCab');if(cb&&cb.parentElement)cb.parentElement.style.display=cabins()?'':'none';
  document.body.classList.toggle('vet',uxS().flights>=3);},250);
// aperçu 3D : recule la caméra quand le cadre est étroit, pour que le vaisseau entier tienne
const _rpE=renderPreview;renderPreview=function(dt){if(!PVW.R)return _rpE(dt);const a=pvCam.aspect||1.6,k=Math.max(1,1.55/a),R=PVW.R;PVW.R=R*k;_rpE(dt);PVW.R=R;};
/* ---------- bouton contextuel (accoster, récupérer, fouiller) : fiable au tactile ---------- */
// sur téléphone, un « click » n'est pas émis si un autre doigt tient le stick : on agit dès l'appui
let ctxLast=0;const _ctxA=ctxAction;ctxAction=function(){const n=performance.now();if(n-ctxLast<400)return;ctxLast=n;_ctxA();
  if(state!=='fly')return;const nb=nearBay();if(!nb||nb.d>=120||P.justUndocked)return;
  if(P.speed<30)startDockAnim(nb.x);else{P.throttle=0;P.boosting=false;toast('Freinage : accostage dès que tu passes sous 30 u/s');}};
$('#ctx').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ctxAction();});
