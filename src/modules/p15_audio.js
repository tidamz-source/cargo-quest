/* ================= AMBIANCES SONORES, MUSIQUE DYNAMIQUE, RADIO ================= */
// ---- ambiance propre à chaque système (synthèse)
const AMB={prime:{drone:[55,82.5],ncut:380,nlvl:0.35,ev:'beeps',every:[3,7]},kest:{drone:[98,147],ncut:900,nlvl:0.12,ev:'chimes',every:[1.5,4]},
  ombra:{drone:[41,61.5],ncut:220,nlvl:0.6,ev:'clank',every:[2,5]},vesper:{drone:[65.4,98],ncut:600,nlvl:0.18,ev:'chirps',every:[2,6]},
  thal:{drone:[49,73.5],ncut:500,nlvl:0.5,ev:'waves',every:[6,9]},corvus:{drone:[36.7,55],ncut:260,nlvl:0.55,ev:'creak',every:[3,7]},
  veil:{drone:[46.2,48.9],ncut:700,nlvl:0.25,ev:'whisper',every:[3,6]},lumen:{drone:[130.8,196],ncut:1200,nlvl:0.1,ev:'shimmer',every:[1.2,3]},
  sablier:{drone:[32.7,49],ncut:300,nlvl:0.2,ev:'chimes',every:[7,12]},aval:{drone:[73.4,110],ncut:900,nlvl:0.4,ev:'clank',every:[0.8,2]}};
const sysAmb={on:false,start(){if(!AC||!BUS)return;const a=AC;this.g=a.createGain();this.g.gain.value=0;this.g.connect(BUS.amb);
    this.lp=a.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=400;this.lp.Q.value=1.5;this.lp.connect(this.g);
    this.o1=a.createOscillator();this.o2=a.createOscillator();this.o1.type='sine';this.o2.type='triangle';this.og=a.createGain();this.og.gain.value=0.45;this.o1.connect(this.og);this.o2.connect(this.og);this.og.connect(this.lp);
    this.lfo=a.createOscillator();this.lfo.frequency.value=0.07;this.lfg=a.createGain();this.lfg.gain.value=0.25;this.lfo.connect(this.lfg);this.lfg.connect(this.og.gain);
    this.n=a.createBufferSource();this.n.buffer=noiseBuf();this.n.loop=true;this.nf=a.createBiquadFilter();this.nf.type='lowpass';this.nf.frequency.value=400;this.ng=a.createGain();this.ng.gain.value=0.3;this.n.connect(this.nf);this.nf.connect(this.ng);this.ng.connect(this.lp);
    this.wl=a.createOscillator();this.wl.frequency.value=0.1;this.wlg=a.createGain();this.wlg.gain.value=0;this.wl.connect(this.wlg);this.wlg.connect(this.ng.gain);
    for(const o of[this.o1,this.o2,this.lfo,this.n,this.wl])o.start();this.on=true;this.t=2;this.set(P.sys);},
  set(sid){if(!this.on)return;const A=AMB[sid]||AMB.prime,t=AC.currentTime;this.A=A;this.o1.frequency.setTargetAtTime(A.drone[0],t,1.5);this.o2.frequency.setTargetAtTime(A.drone[1],t,1.5);
    this.nf.frequency.setTargetAtTime(A.ncut,t,1);this.ng.gain.setTargetAtTime(A.nlvl,t,1);this.lp.frequency.setTargetAtTime(A.ncut*1.6+200,t,1);this.wlg.gain.setTargetAtTime(A.ev==='waves'?0.35:0,t,1);},
  ping(f1,f2,d,type,v,dest){const a=AC,o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(0.04,d*0.2));g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(dest||this.g);o.start(t);o.stop(t+d+0.05);},
  hiss(cut,q,d,v){const a=AC,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;s.buffer=noiseBuf();f.type='bandpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*0.5,t+d);f.Q.value=q;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*0.3);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(g);g.connect(this.g);s.start(t,Math.random()*0.5,d+0.1);},
  event(){const e=this.A.ev,R=Math.random;
    if(e==='beeps'){const f=pick([880,1320,990,1760]);this.ping(f,f,0.09,'square',0.12);if(R()<0.5)setTimeout(()=>this.ping(f*1.25,f*1.25,0.09,'square',0.1),120);}
    else if(e==='chimes'){for(let i=0;i<(R()<0.4?3:1);i++)setTimeout(()=>{const f=pick([1568,1760,2093,2349,2637]);this.ping(f,f*0.998,2.4,'sine',0.18);this.ping(f*2.76,f*2.75,1.2,'sine',0.05);},i*170);}
    else if(e==='clank'){this.hiss(rnd(1800,3200),9,0.35,0.5);this.ping(rnd(120,220),rnd(60,90),0.4,'square',0.12);if(R()<0.4)setTimeout(()=>this.hiss(2400,12,0.25,0.35),260);}
    else if(e==='chirps'){const f=rnd(2200,3400);this.ping(f,f*1.4,0.08,'sine',0.12);setTimeout(()=>this.ping(f*1.1,f*1.6,0.07,'sine',0.1),110);if(R()<0.5)setTimeout(()=>this.ping(f,f*1.3,0.09,'sine',0.08),260);}
    else if(e==='waves'){this.hiss(600,0.7,4.5,0.5);}
    else if(e==='creak'){const f=rnd(90,160);this.ping(f,f*0.7,1.2,'sawtooth',0.05);this.hiss(400,4,1.6,0.25);}
    else if(e==='whisper'){this.hiss(rnd(1200,2600),6,2.2,0.4);const f=rnd(300,420);this.ping(f,f*1.06,3,'sine',0.06);this.ping(f*1.5,f*1.45,3,'sine',0.04);}
    else if(e==='shimmer'){const f=pick([1046,1318,1568,2093]);this.ping(f,f,1.6,'triangle',0.08);this.ping(f*1.5,f*1.5,1.2,'sine',0.05);}},
  update(dt){if(!this.on)return;const fly=state==='fly'||state==='jump'||state==='dockanim'||state==='start',dock=state==='docked';
    this.g.gain.setTargetAtTime(fly?0.11:dock?0.04:0.03,AC.currentTime,0.8);this.t-=dt;if(this.t<=0){this.t=rnd(...this.A.every);if(fly||dock)this.event();}}};
// ---- couche percussions de combat (s'ajoute à la musique)
music.combat=0;let combatT=0;
const _mplay=music.play.bind(music);music.play=function(step,t,p){_mplay(step,t,p);const c=this.combat;if(c<0.05)return;const s16=step%16,spb=60/p.bpm;
  if(s16%4===0){const g=this.env(t,0.003,0.2,0.35*c,this.out);const o=AC.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+0.16);o.connect(g);o.start(t);o.stop(t+0.25);}
  if(s16===4||s16===12){const src=AC.createBufferSource();src.buffer=noiseBuf();const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=0.8;src.connect(bp);bp.connect(this.env(t,0.002,0.16,0.16*c,this.out));src.start(t,Math.random()*0.5,0.2);
    const g=this.env(t,0.002,0.08,0.08*c,this.out);this.osc('triangle',190,t,0.1,g);}
  {const src=AC.createBufferSource();src.buffer=noiseBuf();const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=8000;src.connect(hp);hp.connect(this.env(t,0.001,s16%2?0.03:0.05,(s16%2?0.025:0.045)*c,this.out));src.start(t,Math.random()*0.5,0.06);}
  if(s16%2===0){const r=p.root+p.prog[Math.floor(step/16)%4];const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700+600*c;lp.Q.value=6;lp.connect(this.out);const g=this.env(t,0.004,spb*0.22,0.07*c,lp);this.osc('sawtooth',mtof(r-12+(s16%8===4?7:0)),t,spb*0.25,g);}
  if(s16===14&&Math.floor(step/16)%4===3){for(let i=0;i<3;i++){const tt=t+i*spb/8;const g=this.env(tt,0.002,0.12,0.18*c,this.out);const o=AC.createOscillator();o.frequency.setValueAtTime(240-i*50,tt);o.frequency.exponentialRampToValueAtTime(80,tt+0.12);o.connect(g);o.start(tt);o.stop(tt+0.15);}}};
function musicTick(dt){let tgt=0;if(state==='fly')for(const e of enemies){if(e.state==='leave')continue;const d=e.root.position.distanceTo(ship.position);if(e.kind==='fight'&&d<500)tgt=Math.max(tgt,d<250?1:0.6);else if(e.kind==='racket'&&d<300)tgt=Math.max(tgt,0.35);}
  if(window.SCN_ON&&SCN&&SCN.tense)tgt=1;music.combat+=(tgt-music.combat)*Math.min(1,dt*(tgt>music.combat?1.2:0.35));
  if(tgt>0.5&&combatT<=0){combatT=1;}else if(tgt===0)combatT=0;}
// ---- radio des stations
const RADIO={prime:['Trafic dense au portail de Kestrel, prévoir deux minutes d\'attente.','Le Consortium recrute des pilotes. Bonne paie, pas de questions sur ton passé.','Soirée néon ce soir au Dock Vega, entrée gratuite pour les coursiers.','Rappel : les tirs sont interdits à moins de deux kilomètres de la station.'],
  kest:['Grand froid sur les serres de Port Givre. Le prix des vivres pourrait grimper.','Concours de sculpture sur glace demain. Venez nombreux.','Un iceberg dérive vers le Relais. Pilotes, gardez vos distances.','Les baies de givre sont arrivées. Odile Varga a déjà tout réservé.'],
  ombra:['Sirène de fin de poste dans dix minutes. Libérez les quais.','Une foreuse a encore percé un conduit. Ça sent le soufre au secteur 4.','Gus Ferrand cherche des bras. Payé à la tonne.','Rappel : la Forge Rouille ne fait pas crédit.'],
  vesper:['Floraison des orchidées lunaires cette semaine. Les serres sont ouvertes au public.','Le vin de cette année sera exceptionnel, disent les vignerons.','Les guides de Mira Sol proposent des balades en nébuleuse.','Pollen en suspension : nettoyez vos filtres.'],
  thal:['Houle gravitationnelle prévue au large. Arrimez vos cargaisons.','Le concert de Zoé Lantern affiche complet.','La pêche aux méduses d\'orbite reprend demain.','Marée basse sur le Relais : les quais sud sont fermés.'],
  corvus:['Les fouilles ont mis au jour un nouveau sas. Accès réservé aux archivistes.','Vent de poussière sur les excavations. Visibilité réduite.','Les archives d\'Inès Corre ouvrent leurs portes jeudi.','Patrouilles renforcées autour du camp. Restez sur les couloirs balisés.'],
  veil:['… on ne dit rien, on ne voit rien …','Un ami a perdu son transpondeur. Si tu le trouves, garde-le.','Les prix du jour sont ceux qu\'on t\'annonce. Discute pas.','La Fraternité veille. Elle veille toujours.'],
  lumen:['Le vent chante dans les tours ce soir. Écoutez.','Bienvenue aux voyageurs. Lumen n\'oublie pas ceux qui l\'ont trouvée.','Les jardins suspendus sont ouverts jusqu\'à l\'aube.','Rappel : on se déchausse au temple.']};
let radioIdx=0,radioFlyT=rnd(150,240);
function radioLine(){const L=RADIO[P.sys]||RADIO.prime;return L[radioIdx%L.length];}
const _mtR=missionsTab;missionsTab=function(){return `<div class="radiot"><span>Radio ${esc(S[P.sys].name)}</span><p id="radioP">${esc(radioLine())}</p></div>`+_mtR();};
setInterval(()=>{if(state!=='docked')return;radioIdx++;const el=$('#radioP');if(el){el.classList.remove('in');void el.offsetWidth;el.textContent=radioLine();el.classList.add('in');}},7000);
function radioFly(dt){if(state!=='fly'||window.SCN_ON)return;radioFlyT-=dt;if(radioFlyT>0)return;radioFlyT=rnd(240,300);if(enemies.length)return;radioIdx++;
  radio({name:'Radio '+S[P.sys].name,pal:{bg:'#14151b',skin:'#2a2d33',hair:'#1a1c22',acc:hex(S[P.sys].col3),style:0,extra:'visor'}},radioLine(),'Fréquence publique');}
// ---- branchements
const _fxTickA=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickA(dt,run);if(AC&&BUS){if(!sysAmb.on)sysAmb.start();sysAmb.update(dt);}musicTick(dt);if(run)radioFly(dt);};
const _ldA=loadSystem;loadSystem=function(sid){_ldA(sid);sysAmb.set(sid);};
