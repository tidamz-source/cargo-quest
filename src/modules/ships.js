
/* ====== FLOTTE : 30 vaisseaux, 15 silhouettes ====== */
let CUR_HUE=0,CUR_PAL=null;
function hueTex(t,h){const src=t.image,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.filter=`hue-rotate(${h}deg) saturate(1.1)`;x.drawImage(src,0,0);const n=new THREE.CanvasTexture(c);n.wrapS=t.wrapS;n.wrapT=t.wrapT;n.anisotropy=t.anisotropy;if(t.encoding!==undefined)n.encoding=t.encoding;return n;}
Object.assign(LIV,{
  needle:()=>canvasTex((x,W,H)=>{x.fillStyle='#e9ecef';x.fillRect(0,0,W,H);band(x,'#ff2b6a',380,120,-200,H);band(x,'#1b1e24',505,14,-200,H);band(x,'#00f0ff',540,30,-200,H);x.fillStyle='#ff2b6a';x.fillRect(0,0,W,40);x.fillRect(0,470,W,42);}),
  manta:()=>canvasTex((x,W,H)=>{x.fillStyle='#24303f';x.fillRect(0,0,W,H);x.fillStyle='#00f0ff';for(let i=0;i<5;i++){x.beginPath();x.moveTo(512,60+i*80);x.lineTo(960,300+i*80);x.lineTo(960,330+i*80);x.lineTo(512,90+i*80);x.lineTo(64,330+i*80);x.lineTo(64,300+i*80);x.fill();}x.fillStyle='#ff7a1a';x.fillRect(496,0,32,H);}),
  hauler:()=>canvasTex((x,W,H)=>{x.fillStyle='#7a7f88';x.fillRect(0,0,W,H);for(let i=-4;i<40;i++){x.fillStyle=i%2?'#ff7a1a':'#25282e';x.beginPath();x.moveTo(i*30,380);x.lineTo(i*30+30,380);x.lineTo(i*30+70,460);x.lineTo(i*30+40,460);x.fill();}x.fillStyle='#f2b632';x.fillRect(80,90,300,40);x.fillRect(560,90,300,40);}),
  liner:()=>canvasTex((x,W,H)=>{x.fillStyle='#f4f1ea';x.fillRect(0,0,W,H);x.fillStyle='#2d5bd8';x.fillRect(0,200,W,70);x.fillStyle='#ffd36b';x.fillRect(0,280,W,16);x.fillStyle='#1d2230';x.fillRect(0,0,W,30);x.fillStyle='#2d5bd8';x.fillRect(0,440,W,72);}),
  crab:()=>canvasTex((x,W,H)=>{x.fillStyle='#c0673f';x.fillRect(0,0,W,H);band(x,'#f2b632',300,90,-160,H);band(x,'#221a16',400,18,-160,H);band(x,'#f2b632',700,40,-160,H);x.fillStyle='#221a16';for(let i=0;i<12;i++)x.fillRect(40+i*82,20,40,40);}),
  twin:()=>canvasTex((x,W,H)=>{x.fillStyle='#5ff2d0';x.fillRect(0,0,W,H);x.fillStyle='#ffffff';x.fillRect(0,140,W,90);x.fillStyle='#ff5ac8';x.fillRect(0,236,W,22);x.fillStyle='#0f2a2a';x.fillRect(0,420,W,92);}),
});
/* NEEDLE · fuseau effilé, canards avant, grand réacteur central */
function needle(){const K=kit({hull:0xe9ecef,dark:0x1b1e24,acc:0xff2b6a,trim:0x00f0ff,glow:0x9ff6ff}),{root,part,deco,line,engine}=K;const L=liv('needle',1/9,1/1.2,0.5,0.3);
  part(lathe([[0,-5.2],[0.15,-4.6],[0.38,-3.2],[0.5,-1],[0.52,1.6],[0.44,2.8],[0.3,3.1]],10,1,0.8),L);
  part(lathe([[0,-3.0],[0.16,-2.7],[0.26,-2.0],[0.22,-1.2],[0,-0.9]],8,1,0.7),'c',[0,0.33,0]);
  for(const s of[-1,1]){part(blade(mirror([[0,-3.4],[0.9,-2.8],[0.9,-2.5],[0,-2.35]],s),0.05,0.015),'a',[0.3*s,0,0]);
    part(blade(mirror([[0,0.1],[1.9,1.7],[1.9,2.5],[0,2.4]],s),0.08,0.02),L,[0.38*s,-0.05,0],[0,0,-0.08*s]);
    part(lathe([[0,-0.7],[0.12,-0.5],[0.14,0.5],[0,0.7]],8),'a',[2.3*s,-0.2,2.0]);
    engine([0.62*s,-0.12,2.65],0.16,0.4,root);}
  const f=new THREE.Group();f.position.set(0,0.4,2.1);root.add(f);part(blade([[0,-0.3],[0,0.9],[0.95,1.1],[0.75,0.3]],0.05,0.015),'a',null,[0,0,Math.PI/2],f);
  engine([0,0,3.05],0.34,0.5,root);line(0,-4.8,0,-3.6,0.32,'t',0.05);return root;}
/* MANTA · aile volante large, nacelles de canons sous l'aile */
function manta(){const K=kit({hull:0x24303f,dark:0x12161c,acc:0x00f0ff,trim:0xff7a1a,glow:0x8ff3ff}),{root,part,deco,line,engine}=K;const L=liv('manta',1/7.6,1/6.4,0.5,0.6);
  part(blade([[0,-3.8],[1.4,-2.2],[3.6,0.8],[3.8,2.0],[2.6,2.4],[1.2,1.8],[0,2.6],[-1.2,1.8],[-2.6,2.4],[-3.8,2.0],[-3.6,0.8],[-1.4,-2.2]],0.2,0.08),L);
  part(wedge([[-3.6,0],[-2.8,0.35],[0.2,0.55],[2.6,0.4],[2.8,0.05],[2.8,-0.3],[-3.0,-0.25]],1.3,0.06),'h');
  part(lathe([[0,-2.6],[0.2,-2.3],[0.32,-1.6],[0.28,-0.8],[0,-0.5]],8,1,0.75),'c',[0,0.48,0]);
  for(const s of[-1,1]){part(new THREE.CylinderGeometry(0.13,0.13,2.0,12),'d',[1.7*s,-0.22,-0.4],[Math.PI/2,0,0]);deco(new THREE.BoxGeometry(0.18,0.18,0.25),'a',[1.7*s,-0.22,-1.45]);
    const f=new THREE.Group();f.position.set(1.05*s,0.35,1.7);f.rotation.z=-0.25*s;root.add(f);part(blade([[0,-0.2],[0,0.8],[0.8,1.0],[0.65,0.25]],0.05,0.015),'a',null,[0,0,Math.PI/2],f);
    engine([0.85*s,0.02,2.55],0.22,0.4,root);}
  engine([0,0.05,2.85],0.3,0.4,root);line(-3.3,1.4,3.3,1.4,0.12,'t',0.06);return root;}
/* HAULER · tracteur et rame de conteneurs */
function hauler(){const K=kit({hull:0x7a7f88,dark:0x25282e,acc:0xff7a1a,trim:0xf2b632,glow:0xffc56b}),{root,part,deco,line,engine}=K;const L=liv('hauler',1/2.6,1/1.6,0.2,0.25);
  part(wedge([[-5.6,-0.3],[-5.1,0.35],[-4.2,0.8],[-3.2,0.85],[-3.2,-0.6],[-4.6,-0.6]],1.5,0.08),L);
  deco(new THREE.BoxGeometry(1.3,0.22,0.06),'c',[0,0.52,-4.6],[0.6,0,0]);
  part(new THREE.BoxGeometry(0.5,0.5,8.2),'d',[0,0,0.7]);
  const cols=[L,'a',toon(0x3d6fd6),toon(0x2f9e8f),'a',L,toon(0xd8323c),toon(0x3d6fd6)];let k=0;
  for(const z of[-2.3,-0.6,1.1,2.8])for(const s of[-1,1]){part(new THREE.BoxGeometry(0.9,0.95,1.5),cols[k++%8],[0.75*s,0,z],null,null,0.04);deco(new THREE.BoxGeometry(0.92,0.06,1.52),'d',[0.75*s,0.32,z]);}
  part(new THREE.BoxGeometry(2.2,1.5,1.2),'h',[0,0,4.3]);
  for(const x of[-0.65,0,0.65])for(const y of[-0.35,0.35])engine([x,y,4.9],0.2,0.5,root);
  for(const s of[-1,1])part(blade(mirror([[0,0],[1.1,0.3],[1.1,1.0],[0,1.0]],s),0.05,0.015),'d',[1.1*s,0.45,3.8],[0,0,0.25*s]);
  part(new THREE.CylinderGeometry(0.04,0.04,1.2,8),'d',[0.35,1.2,-3.6],null,null,0.015);return root;}
/* LINER · paquebot arrondi à hublots, sponsons latéraux */
function liner(){const K=kit({hull:0xf4f1ea,dark:0x1d2230,acc:0x2d5bd8,trim:0xffd36b,glow:0x9fc4ff}),{root,part,deco,line,engine}=K;const L=liv('liner',1,1,0,0);
  part(lathe([[0,-5.0],[0.5,-4.6],[1.05,-3.6],[1.25,-1.5],[1.25,2.4],[1.0,3.6],[0.6,4.1],[0,4.2]],12,1,0.9),L);
  part(lathe([[0,-3.6],[0.25,-3.3],[0.42,-2.6],[0.38,-1.9],[0,-1.6]],8,1.3,0.7),'c',[0,0.85,0]);
  for(const s of[-1,1])for(const [y,rr] of[[0.38,1.18],[0.02,1.255]])for(let k=0;k<14;k++)deco(new THREE.BoxGeometry(0.04,0.13,0.18),'t',[rr*s,y,-2.3+k*0.34]);
  const f=new THREE.Group();f.position.set(0,1.0,2.4);root.add(f);part(blade([[0,-0.4],[0,1.2],[1.1,1.5],[0.9,0.4]],0.06,0.02),'a',null,[0,0,Math.PI/2],f);
  for(const s of[-1,1]){part(lathe([[0,-1.6],[0.2,-1.3],[0.3,-0.4],[0.3,1.2],[0,1.4]],8),'a',[1.75*s,-0.4,1.6]);part(new THREE.BoxGeometry(0.5,0.08,0.9),'d',[1.4*s,-0.3,1.6]);engine([1.75*s,-0.4,3.0],0.24,0.35,root);}
  engine([0,0,4.15],0.45,0.4,root);return root;}
/* CRAB · coque large, pinces avant, conteneurs latéraux */
function crab(){const K=kit({hull:0xc0673f,dark:0x221a16,acc:0xf2b632,trim:0x00e5ff,glow:0xffa75a}),{root,part,deco,line,engine}=K;const L=liv('crab',1/6.4,1/3,0.5,0.3);
  part(wedge([[-3.2,-0.4],[-2.8,0.45],[1.8,0.7],[3.2,0.5],[3.2,-0.5],[-2.6,-0.55]],2.6,0.1),L);
  part(wedge([[-2.6,0.4],[-2.1,0.85],[-0.8,0.95],[-0.4,0.6],[-2.4,0.4]],0.9,0.05),'c');
  for(const s of[-1,1]){part(wedge([[-5.0,-0.2],[-4.4,0.25],[-1.0,0.35],[-1.0,-0.3],[-4.0,-0.3]],0.7,0.05),'a',[1.75*s,0,0]);deco(new THREE.BoxGeometry(0.4,0.3,0.3),'d',[1.6*s,0,-4.7]);
    part(new THREE.BoxGeometry(0.8,0.8,2.2),s>0?L:'d',[1.8*s,-0.05,1.4],null,null,0.04);}
  for(const x of[-0.9,-0.3,0.3,0.9])engine([x,0,3.3],0.24,0.45,root);
  part(new THREE.CylinderGeometry(0.04,0.04,1.1,8),'d',[-0.5,1.3,-1.4],null,null,0.015);line(-1.2,-2.4,1.2,-2.4,0.6,'t',0.06);return root;}
/* TWIN · catamaran à deux coques, module passagers central */
function twin(){const K=kit({hull:0x5ff2d0,dark:0x0f2a2a,acc:0xffffff,trim:0xff5ac8,glow:0x9ff6ff}),{root,part,deco,line,engine}=K;const L=liv('twin',1,1,0,0);
  for(const s of[-1,1]){part(lathe([[0,-4.2],[0.35,-3.8],[0.62,-2.6],[0.68,0.5],[0.6,2.6],[0.42,3.2],[0.25,3.3]],10,1,0.9),L,[1.5*s,0,0]);engine([1.5*s,0,3.3],0.3,0.4,root);
    const f=new THREE.Group();f.position.set(1.5*s,0.55,2.4);root.add(f);part(blade([[0,-0.2],[0,0.8],[0.8,1.0],[0.65,0.25]],0.05,0.015),'a',null,[0,0,Math.PI/2],f);}
  part(blade([[-1.5,-1.8],[1.5,-1.8],[1.6,2.2],[-1.6,2.2]],0.14,0.04),'h',[0,0.1,0]);
  part(new THREE.BoxGeometry(1.7,0.75,3.0),'h',[0,0.55,0.3],null,null,0.03);
  for(const s of[-1,1])for(let k=0;k<7;k++)deco(new THREE.BoxGeometry(0.03,0.16,0.22),'t',[0.86*s,0.62,-0.9+k*0.4]);
  part(lathe([[0,-2.6],[0.2,-2.3],[0.34,-1.7],[0.3,-1.1],[0,-0.9]],8,1.4,0.7),'c',[0,0.75,0]);return root;}

const RAR=['Commun','Peu commun','Rare','Épique','Légendaire'],RCOL=['#9aa3ae','#8fe36b','#33d1ff','#c77dff','#ffb02e'],RLVL=[1,4,8,12,16];
const FAMN={X:'Coursier',C:'Cargo',P:'Passagers',V:'Polyvalent'};
const SHAPES={needle,manta,hauler,liner,crab,twin,vireo,kestra,ondine,dard,rasoir,scion,bastion,bourdon,caravelle};
const HANDL={X:[1.3,1.3,3.6,2.0],C:[0.62,0.58,1.35,1.6],P:[0.82,0.78,1.9,1.7],V:[1.05,1.05,2.9,1.85]};
const FLEET=[
 // id, nom, rareté, famille, forme, teinte, vitesse, soute, cabines, armement, blindage, réservoir, prix, chantiers, extra
 ['moineau','Moineau',0,'X','needle',0,62,10,1,2,70,95,9500,['prime','kest','vesper']],
 ['mule','Mule',0,'C','hauler',0,40,45,1,1,130,130,11500,['ombra','thal','kest'],{sc:[0.9,0.9,0.85]}],
 ['omnibus','Omnibus',0,'P','bourdon',200,47,12,6,1,95,110,10500,['thal','prime','vesper']],
 ['vireo','Vireo',0,'V','vireo',0,52,20,2,3,100,100,10000,['prime','ombra','corvus']],
 ['kestra','Kestra',0,'X','kestra',0,65,8,1,2,65,90,11000,['vesper','kest']],
 ['caboteur','Caboteur',0,'C','caravelle',150,43,35,2,1,120,150,12000,['thal','kest','ombra']],
 ['pinson','Pinson',1,'X','dard',0,72,14,2,4,85,105,26000,['prime','vesper','corvus']],
 ['bastion','Bastion',1,'C','bastion',0,42,85,2,2,200,160,32000,['ombra','kest']],
 ['ondine','Ondine',1,'P','ondine',0,55,20,11,2,120,120,28000,['vesper','thal']],
 ['rasoir','Rasoir',1,'V','rasoir',0,60,30,3,5,150,115,30000,['prime','ombra']],
 ['gemeaux','Gémeaux',1,'P','twin',0,50,25,14,1,130,130,34000,['thal','prime']],
 ['crabe','Crabe',1,'C','crab',0,44,70,3,3,180,150,36000,['ombra','corvus']],
 ['faucon','Faucon',2,'X','needle',160,80,18,2,5,110,120,60000,['prime','kest'],{sc:[0.9,1,1.15]}],
 ['atlas','Atlas',2,'C','hauler',200,46,130,3,3,260,190,72000,['ombra','thal'],{sc:[1.1,1.1,1.25]}],
 ['nautile','Nautile',2,'P','liner',0,56,30,17,3,170,150,68000,['vesper','thal']],
 ['raie','Raie',2,'V','manta',0,66,45,5,6,210,140,75000,['corvus','ombra']],
 ['scion','Scion',2,'V','scion',0,70,35,4,6,180,145,70000,['prime','corvus']],
 ['martinet','Martinet',2,'X','kestra',120,84,14,2,4,100,115,64000,['vesper','kest'],{sc:[0.9,1,1.05]}],
 ['eclair','Éclair',3,'X','dard',210,90,24,3,7,140,140,135000,['prime','corvus'],{burn:0.6,perk:'Nerveux : le boost consomme 40 % de moins'}],
 ['leviathan','Léviathan',3,'C','crab',100,50,180,4,5,340,230,160000,['ombra'],{sc:[1.2,1.15,1.2],dmg:0.65,perk:'Coque monstre : dégâts subis −35 %'}],
 ['orphee','Orphée',3,'P','liner',270,60,40,23,4,220,170,150000,['vesper'],{pax:0.5,perk:'Confort absolu : satisfaction des passagers 2× plus stable'}],
 ['gardien','Gardien',3,'V','manta',180,72,60,6,8,280,160,155000,['thal','prime'],{regen:1,perk:'Autoréparation : la coque se répare de 1 point par seconde en vol'}],
 ['albatros','Albatros',3,'P','twin',220,58,60,20,3,230,210,140000,['thal'],{jump:10,perk:'Long courrier : un saut coûte 10 de carburant'}],
 ['titan','Titan',3,'C','bastion',300,47,160,4,6,360,220,145000,['kest','ombra'],{sc:[1.15,1.1,1.1],scan:0.15,perk:'Plaques de plomb : risque de scan −15 points'}],
 ['comete','Comète',4,'X','needle',290,98,30,4,8,170,170,230000,['veil'],{sc:[0.85,1,1.25],burn:0.5,jump:10,cond:'free',perk:'Comète : boost −50 % de carburant, saut à 10'}],
 ['mastodonte','Mastodonte',4,'C','hauler',30,55,240,6,7,420,300,260000,['veil'],{sc:[1.25,1.2,1.35],dmg:0.6,cond:'mine',perk:'Forteresse : dégâts subis −40 %'}],
 ['pleiade','Pléiade',4,'P','liner',45,66,60,30,5,280,220,250000,['lumen'],{sc:[1.1,1.05,1.15],pax:0.4,cond:'quest',perk:'Palace volant : satisfaction des passagers 2,5× plus stable'}],
 ['spectre','Spectre',4,'V','scion',260,86,50,6,10,260,180,270000,['veil'],{scan:0.35,cond:'anyfac',perk:'Spectre : risque de scan −35 points'}],
 ['solenn','Solenn',4,'V','vireo',40,82,110,14,8,340,230,290000,['lumen'],{sc:[1.1,1,1.1],regen:1.5,jump:11,cond:'quest',perk:'L\'héritage d\'Ada : autoréparation et saut à 11'}],
 ['clepsydre','Clepsydre',2,'X','needle',0,88,16,2,4,105,135,74000,['corvus','sablier'],{jump:12,perk:'Nacelles en sablier : saut à 12 de carburant'}],
 ['margrave','Margrave',2,'C','bastion',0,48,130,2,4,300,210,88000,['prime','sablier'],{sc:[1.1,1.1,1.1],seal:0.5,perk:'Conteneurs scellés : la cargaison vieillit deux fois moins vite'}],
 ['margrave2','Margrave',3,'C','bastion',0,52,170,3,5,380,240,152000,['sablier','aval'],{sc:[1.15,1.1,1.15],seal:0.25,perk:'Conteneurs scellés : la cargaison vieillit quatre fois moins vite'}],
 ['aube','Aube',3,'P','bourdon',0,62,30,14,3,200,190,168000,['aval'],{sc:[1.1,1.1,1.1],paxK:1.3,perk:'Anneau habité : primes de passagers +30 %'}],
 ['nova','Nova Prime',4,'V','manta',310,95,160,20,10,450,260,340000,['lumen','veil'],{sc:[1.15,1.1,1.15],dmg:0.7,regen:1,jump:10,cond:'nova',perk:'Le vaisseau ultime : dégâts −30 %, autoréparation, saut à 10'}],
];
function buildCatalog(){return FLEET.map(([id,name,r,fam,shape,hue,speed,hold,cab,arm,hull,tank,price,at,ex])=>{const h=HANDL[fam],k=1+r*0.06;
  return Object.assign({id,name,r,fam,cat:FAMN[fam],shape,build:SHAPES[shape],hue,speed,hold,cab,arm,hull,tank,price,at,turn:+(h[0]*k).toFixed(2),acc:+(h[1]*k).toFixed(2),grip:+(h[2]*k).toFixed(2),boost:+(h[3]+r*0.04).toFixed(2),
    laser:+(0.6+arm*0.12).toFixed(2),perk:''},ex||{});});}
const shipLen=def=>({X:6.8,V:7.4,P:8.6,C:9.2})[def.fam]+def.r*0.3;
