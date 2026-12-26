/* ================= SCÈNES CINÉMATIQUES ================= */
{const d=document.createElement('div');d.id='scn';d.className='hidden';d.innerHTML='<div class="bar t"></div><div class="bar b"></div><div class="sub" id="scnSub"></div><button class="btn ghost sm" id="scnSkip">Passer ›</button><div class="cap" id="scnCap"></div>';document.body.appendChild(d);}
let SCN=null,scnPending=null;
const spk=w=>typeof w==='string'?{name:CHARS[w]?CHARS[w].name:w,p:w}:{name:w.name,p:w.pal};
function playScene(def){if(SCN)return;SCN=Object.assign({t:0,li:-1},def);SCAM.init=false;window.SCN_ON=true;SCN.hud=!$('#hud').classList.contains('hidden');SCN.dock=!$('#dock').classList.contains('hidden');
  $('#hud').classList.add('hidden');$('#touch').classList.add('hidden');$('#dock').classList.add('hidden');$('#scnSub').innerHTML='';$('#scnCap').textContent=def.cap||'';document.body.classList.add('scnon');$('#scn').classList.remove('hidden');void $('#scn').offsetWidth;$('#scn').classList.add('on');
  if(def.start)def.start(SCN);try{music.combat=def.tense?1:0;}catch(_){} }
function endScene(){if(!SCN)return;const s=SCN;SCN=null;window.SCN_ON=false;document.body.classList.remove('scnon');$('#scn').classList.remove('on');setTimeout(()=>{if(!SCN)$('#scn').classList.add('hidden');},400);
  if(s.hud&&state==='fly'){$('#hud').classList.remove('hidden');if(TOUCH)$('#touch').classList.remove('hidden');}if(s.dock&&state==='docked')$('#dock').classList.remove('hidden');
  P.q=P.q||{};P.q.flags=P.q.flags||{};P.q.flags['scn_'+s.id]=1;if(s.end)s.end(s);if(state==='fly')camQ.copy(ship.quaternion);}
$('#scnSkip').addEventListener('click',e=>{e.stopPropagation();endScene();});
addEventListener('keydown',e=>{if(!SCN)return;if(e.key==='Escape'||e.key==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();endScene();}},true);
setInterval(()=>{if(!SCN)return;const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;if(gp&&gp.buttons[9]&&gp.buttons[9].pressed)endScene();},150);
function scnLines(s){let li=-1;for(let i=0;i<s.lines.length;i++)if(s.t>=s.lines[i][0])li=i;if(li!==s.li){s.li=li;const L=s.lines[li];if(!L){$('#scnSub').innerHTML='';return;}const S2=spk(L[1]);
  $('#scnSub').innerHTML=`${portrait(S2.p,'m')}<div><b>${esc(S2.name)}</b><p>${esc(L[2])}</p></div>`;$('#scnSub').classList.remove('in');void $('#scnSub').offsetWidth;$('#scnSub').classList.add('in');sfx.click();}}
const _sc1=new V3(),_sc2=new V3(),_sc3=new V3(),_scM=new THREE.Matrix4(),_scQ=new THREE.Quaternion();
const SCAM={p:new V3(),q:new THREE.Quaternion(),f:60,init:false};
function camAt(pos,look,fov,k){if(!SCAM.init){SCAM.p.copy(camera.position);SCAM.q.copy(camera.quaternion);SCAM.f=camera.fov;SCAM.init=true;}
  SCAM.p.lerp(pos,k);_scM.lookAt(SCAM.p,look,UP);_scQ.setFromRotationMatrix(_scM);SCAM.q.slerp(_scQ,k);SCAM.f+=((fov||60)-SCAM.f)*k;
  camera.position.copy(SCAM.p);camera.quaternion.copy(SCAM.q);camera.fov=SCAM.f;camera.updateProjectionMatrix();}
const ease=x=>x<0.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
// ---- scène : apparition d'une cible de quête
const TGT_LINES={
  3:[[0.3,'brann','Le voilà. L\'intercepteur qui a fait sauter le cargo d\'Ada.'],[3.9,{name:'Rhys Holt',pal:{bg:'#0b1c2e',skin:'#d9a988',hair:'#2a2d33',acc:'#00f0ff',style:0,extra:'visor'}},'Un coursier ? Le Consortium m\'envoie chasser des livreurs, maintenant ?']],
  10:[[0.3,'nima','Il me garde dans sa cale. S\'il te plaît, fais vite…'],[3.9,{name:'Capitaine Sorel',pal:{bg:'#2a0b0b',skin:'#a86b47',hair:'#141418',acc:'#ff4d5e',style:0,extra:'scar'}},'Tu veux la fille ? Viens la chercher sous mes canons.']],
  16:[[0.3,'teo','Le Vigilance. Trois cents mètres d\'acier et de mauvaises intentions.'],[3.9,'kael','Coursier. Tu n\'iras pas plus loin. Vigilance, verrouillez-le.']],
  18:[[0.3,'sera','Ils sont là. Kael est venu en personne.'],[3.9,'kael','Lumen tombera ce soir. Rien de personnel, coursier.']]};
function targetScene(m,e){const lines=TGT_LINES[m.qs];if(!lines)return;const big=m.qs===16||m.qs===18;if(big){e.baseS=2.4;e.root.scale.setScalar(2.4);}
  const fw=new V3(0,0,-1).applyQuaternion(ship.quaternion).applyAxisAngle(UP,0.35).normalize(),from=ship.position.clone().addScaledVector(fw,big?700:560).add(new V3(0,big?60:30,0)),to=ship.position.clone().addScaledVector(fw,big?300:240).add(new V3(0,big?25:12,0));
  const esc=enemies.filter(x=>x!==e&&x.escort===m.id).map((x,i)=>({x,o:new V3((i%2?1:-1)*(18+i*6),-6-i*3,14+i*8)}));
  playScene({id:'tgt'+m.qs,dur:7.6,lines,tense:true,cap:big?m.target.toUpperCase():'',
    tick(s){const k=Math.min(1,s.t/7.2);e.root.position.lerpVectors(from,to,ease(k));const p=e.root.position;lookFrom(e.root,p,ship.position);for(const q of esc){q.x.root.position.copy(p).add(_sc2.copy(q.o).applyQuaternion(e.root.quaternion));q.x.root.quaternion.copy(e.root.quaternion);}
      _sc3.set(0,0,-3).applyQuaternion(e.root.quaternion);if(Math.random()<0.7)emit(p.x-_sc3.x*(big?4:1.5),p.y-_sc3.y,p.z-_sc3.z*(big?4:1.5),0,0,0,0xff4d4d,big?1.2:0.6,0.25);
      if(s.t<3.8){const side=_sc2.set(1,0,0).applyQuaternion(e.root.quaternion);camAt(_sc3.copy(p).addScaledVector(side,big?34:14).add(new V3(0,big?9:4,0)).addScaledVector(new V3(0,0,-1).applyQuaternion(e.root.quaternion),big?30:12),p,big?52:48,s.shot!==1?1:0.08);s.shot=1;}
      else{const len=PS.body.userData.len||7;camAt(_sc3.set(len*0.9,len*0.45,len*1.7).applyQuaternion(ship.quaternion).add(ship.position),p,big?30:38,s.shot!==2?1:0.06);s.shot=2;}},
    end(){e.root.position.copy(to);lookFrom(e.root,to,ship.position);for(const q of esc)q.x.root.position.copy(to).add(_sc2.copy(q.o).applyQuaternion(e.root.quaternion));}});}
const _spT=spawnTarget;spawnTarget=function(m){_spT(m);if(P.camp==='esp'||!m.qs||!TGT_LINES[m.qs]||(P.q&&P.q.flags&&P.q.flags['scn_tgt'+m.qs]))return;const e=enemies.find(x=>x.bounty===m.id);if(e)scnPending={fn:()=>targetScene(m,e),when:()=>state==='fly'&&!sheetOpen&&!mapOpen};};
// ---- scène : première arrivée au Voile
function veilScene(){const x=stations.find(s=>s.st.main)||stations[0];if(!x)return;const c=x.st.pos;
  playScene({id:'veil',dur:9,lines:[[0.4,'lys','Bienvenue au Voile. Ici, personne ne t\'a vu entrer.'],[4.4,'lys','Coupe ton transpondeur et suis les balises. Les curieux ne ressortent pas.']],cap:'LE VOILE',
    tick(s){const a=0.6+s.t*0.09,R=150-s.t*8;camAt(_sc1.set(c.x+Math.cos(a)*R,c.y+22-s.t*1.5,c.z+Math.sin(a)*R),_sc2.copy(c).add(_sc3.set(0,4,0)),50,s.shot?0.06:1);s.shot=1;}});}
// ---- scène : épilogue
const END_LINES={livrer:[[0.4,'sera','Le portail s\'ouvre. Après trois siècles, Lumen rejoint le réseau.'],[4.6,'ada','Tu as livré le dernier colis, petit. Je n\'aurais pas fait mieux.']],
  garder:[[0.4,'sera','Personne ne saura. Lumen restera un refuge.'],[4.6,'ada','Certains colis ne doivent jamais arriver. Tu as bien choisi.']],
  vendre:[[0.4,'kael','Une transaction exemplaire. Le Consortium vous remercie, coursier.'],[4.6,'sera','Ils arrivent avec leurs foreuses. Tu as vendu notre ciel.']],
  frat:[[0.4,'lys','La Fraternité veillera sur Lumen. Personne n\'y entrera sans notre accord.'],[4.6,'sera','Ce n\'est pas la liberté. Mais ce n\'est pas l\'oubli non plus.']]};
function endScene2(end){const x=stations.find(s=>s.st.main)||stations[0];const c=x?x.st.pos:new V3();const L=END_LINES[end]||END_LINES.livrer;
  playScene({id:'end',dur:10,lines:L.concat([[8.6,'ada','Fin de la quête. La partie continue.']]),cap:'ÉPILOGUE',
    tick(s){const a=s.t*0.12+2,R=95+s.t*4;camAt(_sc1.set(c.x+Math.cos(a)*R,c.y+14+s.t*2,c.z+Math.sin(a)*R),_sc2.copy(c),48,s.shot?0.05:1);s.shot=1;}});}
const _qEnd=questEnd;questEnd=function(end,buyer){_qEnd(end,buyer);scnPending={fn:()=>endScene2(end),when:()=>!sheetOpen&&(state==='docked'||state==='fly')};};
const _oaS=window.onArrive;window.onArrive=onArrive=function(sid){_oaS(sid);if(P.camp!=='esp'&&sid==='veil'&&!(P.q&&P.q.flags&&P.q.flags.scn_veil))scnPending={fn:veilScene,when:()=>state==='fly'&&!sheetOpen&&!mapOpen};};
// ---- boucle
const _fxCamS=fxCam;window.fxCam=fxCam=function(dt){_fxCamS(dt);if(SCN){SCN.t+=dt;if(SCN.tick)SCN.tick(SCN,dt);scnLines(SCN);if(SCN&&SCN.t>=SCN.dur)endScene();}
  else if(scnPending&&scnPending.when()){const f=scnPending.fn;scnPending=null;f();}};
