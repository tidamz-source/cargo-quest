(function(){
/* ===== p35 · NOUVELLES STATIONS (d'après les planches) =====
   Repère : la baie d'accostage regarde vers -Z, axe du tunnel à y=0.
   Grandes stations : bouche à z=-34, fond à z=-12 (le vaisseau s'arrête à z=-24).
   Avant-postes   : bouche à z=-21, fond à z=-6  (le vaisseau s'arrête à z=-16). Pas d'ailes. */
const STN={};
const STC={guild:[0xefeadf,0xc59f48,0x48ecff],orion:[0x4b4e54,0xd6a42c,0xff9a3a],givre:[0x7d8c9e,0xd6a42c,0x9ff0ff],frat:[0x4a4c55,0x7a4ab8,0xb070ff],
  veil:[0x2d2b34,0xa83c8a,0xff4fd8],lumen:[0xd9b86a,0xf2ecd8,0x6bffd8],vega:[0x26272b,0x3a3f4a,0xb14cff],camp:[0x6e6a66,0x7a4ab8,0xb070ff]};
const SL='rgba(10,12,16,.18)';
function stPaint(name,sub){return P=>{const B=P.B;for(let x=-B.xm;x<=B.xm;x+=7)P.line('base',1,[[x,B.z0],[x,B.z1]],1.4,SL);for(let z=B.z0;z<=B.z1;z+=7)P.line('base',1,[[-B.xm,z],[B.xm,z]],1.4,SL);
  for(let z=B.z0;z<=B.z1;z+=6)P.lineS('base',[[z,B.y0],[z,B.y1]],1.4,SL);for(let y=B.y0;y<=B.y1;y+=5)P.lineS('base',[[B.z0,y],[B.z1,y]],1.4,SL);
  P.textS(B.z0*0.45,B.y0*0.25,[name,sub||''],12);};}
/* ---------- briques ---------- */
const SB={
  // baie d'accostage : tunnel octogonal, cadre à la couleur 2, bandes lumineuses, rails d'approche
  bay(K,o){const {M}=K,w=o.w/2,h=o.h/2,c=o.c||w*0.35;
    const g=new K.Geo();K.loft(g,[K.oct(o.mz,w,h,-h,c),K.oct(o.iz,w,h,-h,c)],false,false);K.mesh(g,M.trim);
    K.box(o.w,o.h,0.3,M.deep,0,0,o.iz+0.1);K.box(o.w*0.6,0.4,0.1,M.glow,0,h*0.55,o.iz+0.3);
    const fo=K.oct(o.mz,w+o.f,h+o.f,-h-o.f,c+o.f*0.6),fi=K.oct(o.mz,w,h,-h,c),fb=K.oct(o.mz+o.f*1.2,w+o.f,h+o.f,-h-o.f,c+o.f*0.6),fr=new K.Geo();
    for(let i=0;i<8;i++){const j=(i+1)%8;fr.add([fo[i],fo[j],fi[j],fi[i]],'side');fr.add([fo[i],fo[j],fb[j],fb[i]],'side');}K.mesh(fr,M.acc,false);
    for(let i=0;i<8;i++){const j=(i+1)%8,a=fi[i],b=fi[j];K.bar([a[0]*0.97,a[1]*0.97,o.mz+0.4],[b[0]*0.97,b[1]*0.97,o.mz+0.4],0.22,M.glow);}
    for(const s of[-1,1]){K.box(0.25,0.12,o.iz-o.mz,M.glow,s*w*0.45,-h+0.15,(o.mz+o.iz)/2);K.box(0.2,0.2,(o.iz-o.mz),M.glow,s*(w-0.15),h*0.2,(o.mz+o.iz)/2);
      const rl=o.rail||10;K.bar([s*w*0.55,-h-0.2,o.mz],[s*w*0.55,-h-0.2,o.mz-rl],0.5,M.metal);for(let k=1;k<=5;k++)K.box(0.35,0.35,0.35,M.glow,s*w*0.55,-h+0.25,o.mz-k*rl/5.5);}},
  shell(K,z0,z1,w,t,b,c,mat,capF,capB,cx,cy){return K.mesh(K.loft(new K.Geo(),[K.oct(z0,w,t,b,c,cx,cy),K.oct(z1,w,t,b,c,cx,cy)],capF,capB),mat||K.M.hull,true);},
  // anneau octogonal le long de y (rings dans le plan xz)
  ringY(y,r,n,ox,oz){const p=[];for(let i=0;i<n;i++){const a=(i+0.5)/n*Math.PI*2;p.push([ox+Math.cos(a)*r,y,oz+Math.sin(a)*r]);}return p;},
  spire(K,prof,n,mat,ox,oz){const R=prof.map(([y,r])=>SB.ringY(y,r,n,ox||0,oz||0));const G=new K.Geo();for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n;G.add([R[j][i],R[j][k],R[j+1][k],R[j+1][i]],'side');}
    G.add(R[0].slice(),'bot');G.add(R[R.length-1].slice(),'top');return K.mesh(G,mat||K.M.hull,true);},
  truss(K,a,b,s,mat,n){const A=new V3(...a),Bv=new V3(...b),d=Bv.clone().sub(A),L=d.length();d.normalize();const u=Math.abs(d.y)>0.9?new V3(1,0,0):new V3(0,1,0),p=d.clone().cross(u).normalize().multiplyScalar(s/2),q=d.clone().cross(p).normalize().multiplyScalar(s/2);
    const cs=[p.clone().add(q),p.clone().sub(q),p.clone().negate().sub(q),p.clone().negate().add(q)];n=n||Math.max(2,Math.round(L/(s*1.4)));const pt=(t,c)=>A.clone().addScaledVector(d,L*t).add(c).toArray();
    for(const c of cs)K.bar(pt(0,c),pt(1,c),s*0.12,mat||K.M.metal);if(!K.hi)return;for(let i=0;i<n;i++)for(let k=0;k<4;k++)K.bar(pt(i/n,cs[k]),pt((i+1)/n,cs[(k+1)%4]),s*0.07,mat||K.M.metal);},
  tank(K,x,y,z,r,h,mat,band){K.cyl(r,r,h,10,mat,x,y,z).rotation.set(0,0,0);const top=new THREE.Mesh(new THREE.SphereGeometry(r,10,5,0,Math.PI*2,0,Math.PI/2),mat);top.position.set(x,y+h/2,z);K.root.add(top);if(band)K.cyl(r*1.04,r*1.04,h*0.15,10,band,x,y+h*0.2,z).rotation.set(0,0,0);},
  dish(K,p,r,rot){const g=K.group(...p);g.rotation.set(...(rot||[0,0,0]));const d=new THREE.Mesh(new THREE.ConeGeometry(r,r*0.45,10,1,true),K.M.metal);d.rotation.x=Math.PI;d.material.side=THREE.DoubleSide;g.add(d);K.box(0.15,0.15,r*0.9,K.M.metal,0,-r*0.1,0,g).rotation.x=Math.PI/2;return g;},
  rock(K,p,r,col,seed,ice){let s=seed||7;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647;};const g=new THREE.IcosahedronGeometry(r,2).toNonIndexed(),pa=g.attributes.position,mp=new Map();
    for(let i=0;i<pa.count;i++){const k=[pa.getX(i),pa.getY(i),pa.getZ(i)].map(v=>v.toFixed(2)).join(',');if(!mp.has(k))mp.set(k,0.82+rn()*0.32);const f=mp.get(k);pa.setXYZ(i,pa.getX(i)*f,pa.getY(i)*f*0.85,pa.getZ(i)*f);}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({color:col,gradientMap:K.M.hull.gradientMap,side:THREE.DoubleSide}));m.position.set(...p);K.root.add(m);
    if(ice&&K.hi)for(let i=0;i<10;i++){const a=rn()*6.28;K.spike([p[0]+Math.cos(a)*r*0.7,p[1]-r*0.62,p[2]+Math.sin(a)*r*0.7],[0,-1,0],1+rn()*2.2,0.3,K.M.white);}return m;},
  cont(K,w,h,d,col,x,y,z){const m=new THREE.MeshToonMaterial({color:col,gradientMap:K.M.hull.gradientMap});K.box(w,h,d,m,x,y,z);if(K.hi)for(let i=1;i<5;i++)K.box(w*1.01,h*1.01,0.08,K.M.deep,x,y,z-d/2+i*d/5);},
  win(K,w,h,x,y,z,ry){const b=K.box(w,h,0.06,K.M.warm,x,y,z,null,false);b.rotation.y=ry||0;return b;}};
function mats(K,D){K.M.warm=new THREE.MeshBasicMaterial({color:0xffe08a});K.M.ice=new THREE.MeshToonMaterial({color:0xd8ecf6,gradientMap:K.M.hull.gradientMap});
  K.M.frost=new THREE.MeshToonMaterial({color:0xe8f2f8,gradientMap:K.M.hull.gradientMap});K.M.plant=new THREE.MeshToonMaterial({color:0x4f9a48,gradientMap:K.M.hull.gradientMap});
  K.M.water=new THREE.MeshToonMaterial({color:0x5ab8e8,gradientMap:K.M.hull.gradientMap,transparent:true,opacity:0.55,depthWrite:false});
  K.M.glassT=new THREE.MeshToonMaterial({color:0xb8eef0,gradientMap:K.M.hull.gradientMap,transparent:true,opacity:0.3,depthWrite:false,side:THREE.DoubleSide});
  K.M.tarp=new THREE.MeshToonMaterial({color:0xe6dcc0,gradientMap:K.M.hull.gradientMap,side:THREE.DoubleSide});K.M.yel=new THREE.MeshToonMaterial({color:0xd6a42c,gradientMap:K.M.hull.gradientMap});
  for(const k of['warm','glassT'])K.M[k].side=THREE.DoubleSide;K.root.userData.anims=[];}
const BAYM={mz:-34,iz:-12,w:18,h:13,f:2.4},BAYO={mz:-21,iz:-6,w:13,h:10,f:1.8,rail:7};

/* ===== 1 · GUILDE MARCHANDE · GRAND COMPTOIR « STATION HALO » ===== */
STN.halo={id:'st_halo',f:'guild',main:true,B:{xm:46,z0:-46,z1:46,y0:-32,y1:44},paint:stPaint('STATION HALO','GUILDE MARCHANDE · GH-001'),
 build(K){const {M}=K;mats(K);SB.bay(K,BAYM);
  SB.shell(K,-34,-8,15,10,-9,3,M.hull,false,true);for(const z of[-31,-17])SB.shell(K,z,z+2.4,15.6,10.6,-9.6,3.2,M.acc,false,false);
  K.box(12,3,13,M.hull,0,11.4,-22);K.box(8,0.3,0.6,M.glow,0,13,-26);K.box(8,0.3,0.6,M.glow,0,13,-18);for(const s of[-1,1]){for(let i=0;i<5;i++)SB.win(K,0.1,1.2,s*15.05,1+((i%2)*1.6),-30+i*3.5,Math.PI/2);}
  // anneau habité facetté (ouvert devant la baie)
  const R=32,N=16,cy=-2,cz=6;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<0.5)continue;const x=Math.sin(a)*R,z=cz-Math.cos(a)*R,gr=K.group(x,cy,z);gr.rotation.y=-a;
    const gold=i%2===0;K.box(2*R*Math.sin(Math.PI/N)*1.02,7,8,gold?M.acc:M.hull,0,0,0,gr);if(!gold){K.box(10,1.4,0.1,M.warm,0,0.6,-4.05,gr,false);K.box(10,1.4,0.1,M.warm,0,0.6,4.05,gr,false);K.box(10,0.25,0.15,M.glow,0,3.6,0,gr,false);}}
  for(const a of[Math.PI/2,Math.PI,Math.PI*1.5])SB.truss(K,[Math.sin(a)*11,cy,cz-Math.cos(a)*11],[Math.sin(a)*(R-4),cy,cz-Math.cos(a)*(R-4)],2.4);
  for(const a of[0.9,-0.9,2.3,-2.3])SB.truss(K,[Math.sin(a)*11,cy,cz-Math.cos(a)*11],[Math.sin(a)*(R-4),cy,cz-Math.cos(a)*(R-4)],1.6);
  // flèche centrale à ponts marchands
  SB.spire(K,[[-28,0.8],[-18,4],[-8,9],[-3,12.5],[3,12.5],[6,9],[14,8],[26,5],[34,2.2],[37,0.8]],8,M.hull,0,cz);
  K.cyl(12.6,12.6,3.2,8,M.warm,0,0,cz,null,false).rotation.set(0,Math.PI/8,0);K.cyl(9.1,9.1,0.8,8,M.acc,0,5.6,cz,null,false).rotation.set(0,Math.PI/8,0);
  K.cyl(8.1,8.1,1.6,8,M.glow,0,10,cz,null,false).rotation.set(0,Math.PI/8,0);K.cyl(5.1,5.1,1.2,8,M.warm,0,24,cz,null,false).rotation.set(0,Math.PI/8,0);
  if(K.hi){for(const [x,z,h] of[[0,0,9],[1.2,0.6,6],[-1.1,-0.4,7],[0.4,-1.2,5]])K.bar([x,36,cz+z],[x,36+h,cz+z],0.25,M.metal);SB.dish(K,[2.6,37,cz],1.8,[0.4,0,0.6]);SB.dish(K,[-2.6,36.5,cz],1.5,[-0.3,0,-0.6]);
    const bl=K.box(0.8,0.8,0.8,M.red,0,45,cz,null,false);K.root.userData.anims.push((dt,T)=>{bl.visible=Math.sin(T*3)>0;});
    // grue de quai jaune + panneaux holo
    const cr=K.group(-R*0.72,cy+4,cz-R*0.7);K.box(1,7,1,M.yel,0,3.5,0,cr);const arm=K.group(0,7,0,cr);K.box(1,1,12,M.yel,0,0,-5,arm);K.bar([0,0,-10],[0,-5,-10],0.15,M.metal,arm);K.root.userData.anims.push((dt,T)=>{arm.rotation.y=Math.sin(T*0.25)*0.6;});
    for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.PlaneGeometry(10,5),new THREE.MeshBasicMaterial({color:0x7ff3ff,transparent:true,opacity:0.25,side:THREE.DoubleSide,depthWrite:false}));h.position.set(s*22,10,-4);h.rotation.y=s*0.7;K.root.add(h);}}}};

/* ===== 2 · GUILDE · COMPTOIR RÉGIONAL (Jardin Vesper, Port Abysse) ===== */
function comptoir(variant){const serre=variant==='serre';return{f:'guild',main:true,B:{xm:46,z0:-46,z1:46,y0:-28,y1:30},paint:stPaint(serre?'JARDIN VESPER':'PORT ABYSSE','GUILDE · COMPTOIR-B2'),
 // géométrie relevée sur le modèle Blender « COMPTOIR-B2 » (baie, noyau, bras, serres, aquarium, panneaux solaires, hublots)
 build(K){mats(K);const M=K.M;CB_BAKE(K,serre,CB_OFF?K.group(...CB_OFF):null);
  }};}
const CB_BAKE=(()=>{const fns={};return(K,serre,par)=>{const k=serre?'s':'e';if(!fns[k])fns[k]=BAKED(CQ_COMPTOIR,(n,K)=>{const M=K.M;return({
   MAT_CB_Ivory_Paint:()=>slotOf(K,1,1),MAT_CB_Ivory_Shade:()=>slotOf(K,1,0.82),MAT_CB_Gold_Trim:()=>M.acc,MAT_CB_Steel_Grey:()=>toonOf(K,0x8d939c),
   MAT_CB_Recess:()=>M.deep,MAT_CB_Emissive_Cyan:()=>M.glow,MAT_CB_Window_Warm:()=>M.warm,MAT_CB_Window_Cool:()=>new THREE.MeshBasicMaterial({color:serre?0xc8ffd8:0xbfeaff,side:THREE.DoubleSide}),
   MAT_CB_Glass_Dome:()=>M.glassT,MAT_CB_Glass_Aquarium:()=>M.glassT,MAT_CB_Water:()=>M.water,
   MAT_CB_Plant_Dark:()=>toonOf(K,serre?0x2f7a3a:0x356a45),MAT_CB_Plant_Light:()=>toonOf(K,serre?0x6cc05a:0x5aa060),
   MAT_CB_Solar_Cell:()=>toonOf(K,0x1d2c4a),MAT_CB_Magenta_Seam:()=>toonOf(K,0xd8407e)}[n]||(()=>toonOf(K,0x808080)))();},32);fns[k](K,par);};})();
STN.vesper=Object.assign(comptoir('serre'),{id:'st_vesper'});STN.abysse=Object.assign(comptoir('eau'),{id:'st_abysse'});

/* ===== 3 · COMPAGNIE ORION · FORGE-CHANTIER « FORGE ROUILLE » ===== */
STN.forge={id:'st_forge',f:'orion',main:true,B:{xm:44,z0:-46,z1:60,y0:-26,y1:34},paint:stPaint('FORGE ROUILLE','COMPAGNIE ORION · FR-07'),
 build(K){const {M}=K;mats(K);SB.bay(K,BAYM);SB.shell(K,-34,-8,16,10,-9,3,M.hull,false,false);SB.shell(K,-34,-31.5,16.6,10.6,-9.6,3.2,M.acc,false,false);
  if(K.hi){for(let i=0;i<8;i++){const b=K.box(1.2,0.12,2,M.deep,-15+i*4.2,10.6,-33);b.rotation.y=0.6;}K.box(10,0.3,1.2,M.glow2,0,10.2,-24);}
  // bloc de fonderie à gradins, évents incandescents, cheminées
  SB.shell(K,-10,14,17,12,-10,4,M.hull,true,true);SB.shell(K,-6,10,12,19,12,3,M.hull,true,true);SB.shell(K,-3,7,7,24,19,2,M.trim,true,true);
  for(const s of[-1,1]){for(let i=0;i<3;i++)K.box(0.2,3.2,2.2,M.glow2,s*17.05,4,-6+i*4.5,null,false);K.box(0.2,2.6,6,M.glow2,s*12.05,15,2,null,false);}
  for(let i=0;i<3;i++)K.box(2.6,2.4,0.2,M.glow2,-4+i*4,15.5,-6.05,null,false);
  for(const [x,z,h] of[[-4,4,10],[-1,6,12],[6,0,8],[-8,-2,7]]){K.cyl(1.2,1.4,h,10,M.trim,x,19+h/2,z).rotation.set(0,0,0);K.cyl(1.25,1.25,0.6,10,M.glow2,x,19+h,z,null,false).rotation.set(0,0,0);
    const sm=new THREE.Mesh(new THREE.ConeGeometry(1.6,5,8,1,true),new THREE.MeshBasicMaterial({color:0x5a5048,transparent:true,opacity:0.35,depthWrite:false,side:THREE.DoubleSide}));sm.position.set(x,19+h+2.6,z);sm.rotation.x=Math.PI;K.root.add(sm);K.root.userData.anims.push((dt,T)=>{sm.scale.y=1+0.25*Math.sin(T*2+x);sm.material.opacity=0.25+0.12*Math.sin(T*1.7+z);});}
  // tuyaux de convoyage
  if(K.hi)for(const s of[-1,1]){K.bar([s*10,6,-12],[s*13,9,-6],0.9,M.metal);K.bar([s*8,-2,-12],[s*14,-4,-8],1.0,M.metal);K.bar([s*17,-4,8],[s*19,-6,22],1.1,M.metal);}
  // cale sèche ouverte avec cargo en construction
  const fr=[14,22,30,38,46];for(const z of fr){SB.truss(K,[-16,-12,z],[-16,14,z],1.4);SB.truss(K,[16,-12,z],[16,14,z],1.4);SB.truss(K,[-16,14,z],[16,14,z],1.4);}
  for(const s of[-1,1]){SB.truss(K,[s*16,14,14],[s*16,14,46],1.4);SB.truss(K,[s*16,-12,14],[s*16,-12,46],1.4);K.box(3.5,3.5,34,M.acc,s*19,-12,30);}
  if(SHIPKIT.SHIPS.goliath){const sh=SHIPKIT.makeLo(SHIPKIT.SHIPS.goliath,{c1:0x6a5a50,c2:0xb04a2a});sh.scale.setScalar(1.25);sh.position.set(0,0,30);K.root.add(sh);
    const half=K.group(0,0,30);K.box(9,7,10,M.deep,0,0,10,half);}
  const gan=K.group(0,13.5,20);K.box(30,1.6,2,M.yel,0,0,0,gan);K.box(1.2,5,1.2,M.yel,0,-3,0,gan);K.root.userData.anims.push((dt,T)=>{gan.position.z=30+Math.sin(T*0.2)*12;});}};

/* ===== 4 · COMPAGNIE ORION · PORT MINIER GLACIAIRE « PORT GIVRE » ===== */
STN.givre={id:'st_givre',f:'givre',main:true,B:{xm:46,z0:-46,z1:56,y0:-34,y1:40},paint:stPaint('PORT GIVRE','COMPAGNIE ORION · CO-IM-04'),
 build(K){const {M}=K;mats(K);SB.bay(K,BAYM);SB.rock(K,[0,-4,26],27,0xcfe2ef,11,true);
  SB.shell(K,-34,16,15,10,-9,3.5,M.hull,false,true);SB.shell(K,-34,-31.5,15.6,10.6,-9.6,3.6,M.acc,false,false);for(const z of[-4,6])SB.shell(K,z,z+1.6,15.6,10.6,-9.6,3.6,M.acc,false,false);
  SB.shell(K,-18,4,9,15,10,2,M.hull,true,true);
  for(const [x,z] of[[-8,-6],[8,-2]]){SB.truss(K,[x,15,z],[x,36,z],2.6);K.box(3.4,2.4,3.4,M.trim,x,37,z);}
  for(const [x,z] of[[-11,6],[-5,8]])SB.tank(K,x,14,z,3,8,M.frost,M.acc);
  for(const s of[-1,1]){const hb=K.group(s*17.5,1,-18);K.box(5,6,8,M.hull,0,0,0,hb);}
  if(K.hi)for(const s of[-1,1])for(let i=0;i<3;i++)SB.win(K,1.1,0.9,s*20.05,1.5,-20.5+i*2.5,Math.PI/2);
  // bras excavateur, étais d'ancrage, givre
  const ex=K.group(10,15,10);K.box(1.2,1.2,9,M.yel,0,3,4,ex).rotation.x=-0.7;K.box(1,1,7,M.yel,0,7.5,9,ex).rotation.x=0.6;K.root.userData.anims.push((dt,T)=>{ex.rotation.y=Math.sin(T*0.3)*0.5;});
  if(K.hi){for(const [a,b] of[[[-15,-6,6],[-22,-16,12]],[[15,-6,6],[22,-16,12]],[[-15,-6,-6],[-21,-18,2]],[[15,-6,-6],[21,-18,2]]])K.bar(a,b,1.0,M.trim);
    for(let i=0;i<14;i++)K.spike([-14+i*2.2,-9,-30+((i*7)%24)],[0,-1,0],0.8+(i%3)*0.6,0.18,M.ice);SB.dish(K,[12,12,-14],2.2,[0.5,0,0.4]);K.bar([-12,10,-10],[-12,18,-10],0.25,M.metal);}}};

/* ===== 5 · FRATERNITÉ DU VIDE · REPAIRE (Sanctuaire Corvus, Repaire du Voile) ===== */
function repaire(dark){return{f:dark?'veil':'frat',main:true,B:{xm:46,z0:-46,z1:56,y0:-30,y1:52},paint:P=>{stPaint(dark?'REPAIRE DU VOILE':'SANCTUAIRE CORVUS','FRATERNITÉ DU VIDE · FV-SC-09')(P);
   for(let i=0;i<16;i++){const x=-30+((i*37)%60),z=-30+((i*53)%70);P.line('paint',1,[[x,z],[x+3,z+4],[x+5,z],[x+2,z-3]],5);}
   for(let i=0;i<10;i++){const z=-30+i*8;P.lineS('paint',[[z,0],[z+3,4],[z+5,-1]],5);}},
 build(K){const {M}=K;mats(K);SB.bay(K,Object.assign({},BAYM,{w:20}));
  // épave évidée : coque longue à facettes, gueule de hangar
  K.mesh(K.loft(new K.Geo(),[K.oct(-34,18,10,-9,5),K.oct(-20,24,13,-12,6),K.oct(20,26,14,-13,6),K.oct(44,18,10,-9,5)],false,true),M.hull,true);
  for(let i=0;i<22;i++){const x=(((i*37)%50)-25),z=-28+((i*53)%68),w=3+(i%4)*1.6,d=3+(i%3)*2;const b=K.box(w,0.5,d,i%3===0?M.acc:i%3===1?M.trim:M.hull,x*0.8,13.2+((i%5)*0.1),z);b.rotation.set(0.04*(i%3-1),(i%7)*0.2,0.03*(i%2?1:-1));}
  // flèche-balise dentelée
  SB.spire(K,[[13,11],[20,8],[28,5.5],[36,3.5],[44,1.4],[49,0.3]],5,M.trim,0,6);if(K.hi){for(let i=0;i<4;i++){const s=K.spike([((i%2)*2-1)*3,16+i*5,6+(i-1.5)*2],[((i%2)*2-1)*0.4,1,0],5,1.2,M.hull);}}
  const bc=K.box(0.9,0.9,0.9,M.glow,0,50,6,null,false);K.root.userData.anims.push((dt,T)=>{bc.scale.setScalar(1+0.5*Math.max(0,Math.sin(T*2.5)));});
  for(const s of[-1,1]){for(let i=0;i<5;i++)K.box(0.2,0.8,3,M.glow,s*24.1,4,-18+i*9,null,false);
    for(const z of[-10,14]){const t=K.group(s*20,12,z);K.cyl(1.4,1.6,1,8,M.trim,0,0,0,t).rotation.set(0,0,0);K.bar([0,0.6,0],[0,0.9,-4],0.35,M.deep,t);K.root.userData.anims.push((dt,T)=>{t.rotation.y=Math.sin(T*0.4+z)*0.8;});}
    // navires récupérés amarrés
    if(SHIPKIT.SHIPS.scrapclaw){const sh=SHIPKIT.makeLo(SHIPKIT.SHIPS.scrapclaw,{c1:dark?0x4a3a50:0x7a5a40,c2:0x7a4ab8});sh.scale.setScalar(0.75);sh.position.set(s*30,-8,4+s*6);sh.rotation.y=s*0.3;K.root.add(sh);K.bar([s*25,-6,4],[s*28,-7,4+s*6],0.4,M.metal);}
    if(K.hi)for(let i=0;i<5;i++)K.bar([s*(12+i*2.5),-11,-8+i*7],[s*(13+i*2.5),-18-(i%2)*3,-7+i*7],0.12,M.deep);}
  if(K.hi)for(let i=0;i<6;i++)K.bar([-18+i*7,10,-34.5],[-18+i*7,12+((i*3)%5),-36],0.3,M.metal);}};}
STN.corvus=Object.assign(repaire(false),{id:'st_corvus'});STN.voile=Object.assign(repaire(true),{id:'st_voile'});

/* ===== 6 · HAVRE DE LUMEN · SANCTUAIRE ANCIEN ===== */
STN.lumen={id:'st_lumen',f:'lumen',main:true,B:{xm:46,z0:-46,z1:46,y0:-30,y1:70},paint:P=>{stPaint('HAVRE DE LUMEN','')(P);for(let y=-10;y<60;y+=6)P.lineS('glow',[[-10,y],[30,y+2]],3);},
 build(K){const {M}=K;mats(K);SB.bay(K,BAYM);
  // arche d'accostage en pierre
  K.mesh(K.loft(new K.Geo(),[K.oct(-34,14,14,-9,6),K.oct(-12,14,16,-9,6)],false,true),M.hull,true);
  // monolithe cristallin
  SB.spire(K,[[-26,2],[-14,9],[0,12],[20,10],[40,7],[56,3.5],[66,0.4]],6,M.hull,0,6);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+0.5;K.box(0.4,46,0.4,M.glow,Math.cos(a)*10.2,18,6+Math.sin(a)*10.2,null,false).rotation.set(0,0,Math.cos(a)*0.06);}
  // anneaux-halos segmentés en lévitation (tournent)
  for(const [y,r,tilt,sp] of[[26,22,0.25,0.12],[44,16,-0.3,-0.18]]){const g=K.group(0,y,6);g.rotation.x=tilt;const rot=K.group(0,0,0,g);
    for(let i=0;i<12;i++){if(i%3===2)continue;const a=i/12*Math.PI*2,s=K.group(Math.cos(a)*r,0,Math.sin(a)*r,rot);s.rotation.y=-a;K.box(1.8,2.2,2*r*Math.sin(Math.PI/12)*0.9,M.acc,0,0,0,s);K.box(0.2,0.6,r*0.4,M.glow,-0.95,0,0,s,false);}
    K.root.userData.anims.push((dt,T)=>{rot.rotation.y+=dt*sp;});}
  // modules de colons accrochés à la base
  for(const [x,y,z] of[[-15,-8,10],[14,-10,2],[0,-16,18],[-9,-14,-4]]){K.box(7,4,6,new THREE.MeshToonMaterial({color:0xc7ccd4,gradientMap:M.hull.gradientMap}),x,y,z);if(K.hi)SB.win(K,4,0.7,x,y+0.5,z-3.05);}}};

/* ===== 7 · GUILDE · RELAIS (avant-postes) ===== */
function relais(variant){return{f:'guild',main:false,B:{xm:30,z0:-30,z1:52,y0:-22,y1:30},paint:stPaint('RELAIS','GUILDE · GM-RELAIS-04'),
 build(K){const {M}=K;mats(K);SB.bay(K,BAYO);SB.shell(K,-21,10,10.5,7.5,-7,2.5,M.hull,false,true);SB.shell(K,-21,-19.2,11,8,-7.5,2.7,M.acc,false,false);SB.shell(K,0,1.4,11,8,-7.5,2.7,M.acc,false,false);
  if(variant!=='serre'){K.mesh(K.loft(new K.Geo(),[K.oct(-12,4.5,11,7,1.5),K.oct(-2,4.5,11,7,1.5)],true,true),M.hull,true);K.box(5,1.6,0.1,M.glass,0,9.5,-12.06);
  if(K.hi){for(const [x,h] of[[-1.5,4],[0,6],[1.5,3.5]])K.bar([x,11,-6],[x,11+h,-6],0.18,M.metal);}}
  else{// grande bulle-serre : végétation visible sous le verre
    const bx=0,by=7.4,bz=-4,R=13,gm=c=>new THREE.MeshToonMaterial({color:c,gradientMap:M.hull.gradientMap});
    K.cyl(R+0.8,R+1.2,1.4,24,M.acc,bx,by-0.2,bz).rotation.set(0,0,0);K.cyl(R,R,0.6,24,gm(0x5c8a3a),bx,by+0.6,bz).rotation.set(0,0,0);
    const pond=K.cyl(3.2,3.2,0.1,16,gm(0x4aa8d8),bx+4,by+0.95,bz+3);pond.rotation.set(0,0,0);K.box(1.4,0.08,18,gm(0xd9c9a0),bx-1,by+0.95,bz).rotation.y=0.5;
    const R1=(i,k)=>((i*9301+k*49297)%233280)/233280;
    for(let i=0;i<26;i++){const a=R1(i,1)*Math.PI*2,r=2+R1(i,2)*(R-3.5);const x=bx+Math.cos(a)*r,z=bz+Math.sin(a)*r;if(Math.hypot(x-bx-4,z-bz-3)<3.6)continue;const h=2.5+R1(i,3)*5*(1-r/R*0.5);
      K.cyl(0.25,0.35,h*0.5,6,gm(0x6b4a2e),x,by+0.9+h*0.25,z).rotation.set(0,0,0);
      const crown=new THREE.Mesh(i%3?new THREE.IcosahedronGeometry(h*0.42,0):new THREE.ConeGeometry(h*0.35,h*0.9,7),gm([0x3f8f3a,0x5aa844,0x2f7a3a,0x7ab84a][i%4]));crown.position.set(x,by+0.9+h*0.55+(i%3?h*0.15:h*0.2),z);K.root.add(crown);}
    for(let i=0;i<18;i++){const a=R1(i,5)*Math.PI*2,r=R1(i,6)*(R-1.5);const b=new THREE.Mesh(new THREE.IcosahedronGeometry(0.6+R1(i,7)*0.9,0),gm([0x6cc04a,0x9ad15a,0xe07aa8,0xf2d06a][i%4]));b.position.set(bx+Math.cos(a)*r,by+1.2,bz+Math.sin(a)*r);K.root.add(b);}
    const dome=new THREE.Mesh(new THREE.SphereGeometry(R,28,14,0,Math.PI*2,0,Math.PI/2),M.glassT);dome.position.set(bx,by+0.3,bz);dome.renderOrder=4;K.root.add(dome);
    if(K.hi){for(let i=0;i<8;i++){const a=i/8*Math.PI*2,pts=[];for(let k=0;k<=6;k++){const t=k/6*Math.PI/2;pts.push([bx+Math.cos(a)*Math.cos(t)*R,by+0.3+Math.sin(t)*R,bz+Math.sin(a)*Math.cos(t)*R]);}for(let k=0;k<6;k++)K.bar(pts[k],pts[k+1],0.18,M.acc);}
      for(const t of[0.45,0.95]){const rr=Math.cos(t)*R,yy=by+0.3+Math.sin(t)*R;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,b2=(i+1)/16*Math.PI*2;K.bar([bx+Math.cos(a)*rr,yy,bz+Math.sin(a)*rr],[bx+Math.cos(b2)*rr,yy,bz+Math.sin(b2)*rr],0.14,M.acc);}}
      // lianes et lumières de culture
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2+0.3;K.bar([bx+Math.cos(a)*R*0.7,by+R*0.7,bz+Math.sin(a)*R*0.7],[bx+Math.cos(a)*R*0.75,by+3,bz+Math.sin(a)*R*0.75],0.12,gm(0x3f8f3a));K.box(0.5,0.5,0.5,M.warm,bx+Math.cos(a)*R*0.55,by+R*0.82,bz+Math.sin(a)*R*0.55);}}
    K.box(4,1.2,0.1,M.glass,0,4.5,-21.6);}
  // mât de communication et paraboles vers l'arrière
  SB.truss(K,[0,2,10],[0,2,46],2.2);SB.dish(K,[0,4.5,30],2.2,[0.3,0,0]);SB.dish(K,[2,-1,40],1.8,[-0.4,1.2,0]);SB.dish(K,[-2,4,44],1.6,[0.5,-1,0]);
  // grappe de réservoirs
  for(const [x,y] of[[-9,3],[-9,-4],[9,3],[9,-4]]){const tz=K.group(x,y,6);if(variant==='serre'&&y>0){const sp=new THREE.Mesh(new THREE.SphereGeometry(3.3,16,10),M.glassT);sp.renderOrder=4;tz.add(sp);const pl=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,0),M.plant);tz.add(pl);K.box(6.6,0.8,6.6,M.acc,0,-3,0,tz);continue;}
    K.mesh(K.loft(new K.Geo(),[K.oct(-3.5,3,3,-3,1),K.oct(3.5,3,3,-3,1)],true,true),M.hull,false,tz);K.box(6.2,6.2,1.2,M.acc,0,0,0,tz);}
  // pad cargo + serre greffée
  K.box(7,0.6,8,M.trim,-14,-6,-8);for(let i=0;i<4;i++)SB.cont(K,2,1.6,3,[0x8a7a5a,0x6a7a8a,0xb08a5a,0x5a6a7a][i],-15.5+(i%2)*3,-4.9+Math.floor(i/2)*1.7,-8+(i%2?1:-1));
  const gh=variant==='serre'?[[14,-2,-8],[14,-2,4]]:[[14,-2,-8]];for(const [x,y,z] of gh){K.mesh(K.loft(new K.Geo(),[K.oct(z-4,4,4,-4,1.4,x,y),K.oct(z+4,4,4,-4,1.4,x,y)],true,true),M.glassT,false);K.box(6.5,4,6.5,M.plant,x,y-1.5,z);K.box(8.4,0.6,8.4,M.acc,x,y-4.3,z);}}};}
STN.relais=Object.assign(relais(''),{id:'st_relais'});STN.relaisSerre=Object.assign(relais('serre'),{id:'st_relais_serre'});

/* ===== 8 · ORION · AVANT-POSTE MINIER « PUITS » ===== */
function puits(ice){return{f:'orion',main:false,B:{xm:30,z0:-30,z1:44,y0:-22,y1:30},paint:stPaint(ice?'AVANT-POSTE BANQUISE':'PUITS CENDRE','COMPAGNIE ORION · PUITS-04'),
 build(K){const {M}=K;mats(K);SB.bay(K,BAYO);SB.rock(K,[0,-2,22],18,ice?0xcfe2ef:0x7c6c5e,ice?5:23,ice);
  SB.shell(K,-21,8,10.5,7.5,-7,2.5,M.hull,false,true);SB.shell(K,-21,-19.2,11,8,-7.5,2.7,M.acc,false,false);
  K.mesh(K.loft(new K.Geo(),[K.oct(-4,8,12,7,2.5),K.oct(6,8,12,7,2.5)],true,true),M.hull,true);for(const s of[-1,1])K.box(0.2,1,6,M.glow,s*8.05,9.5,1,null,false);
  SB.truss(K,[5,12,8],[5,28,8],2.4);K.box(3,2,3,M.trim,5,29,8);SB.tank(K,-6,11,10,2.8,7,M.trim,M.acc);if(K.hi)K.bar([-6,14,7],[-1,11,1],0.7,M.metal);
  if(K.hi)for(const [a,b] of[[[-10,-2,0],[-16,-10,10]],[[10,-2,0],[16,-10,10]],[[-9,-5,-10],[-15,-13,0]],[[9,-5,-10],[15,-13,0]]]){K.bar(a,b,0.9,M.trim);K.box(2.4,1,2.4,M.trim,...b);}
  for(const s of[-1,1]){K.box(0.6,0.6,0.6,M.white,s*8,-7.5,-17);const cone=new THREE.Mesh(new THREE.ConeGeometry(2.4,8,10,1,true),new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide}));cone.position.set(s*8,-11.5,-17);K.root.add(cone);}
  if(K.hi)for(let i=0;i<5;i++)K.box(0.25,3,2.6,M.glow2,-11,0,-14+i*3,null,false);}};}
STN.puits=Object.assign(puits(false),{id:'st_puits'});STN.banquise=Object.assign(puits(true),{id:'st_banquise'});

/* ===== 9 · FRATERNITÉ · CAMP DES FOUILLES ===== */
STN.camp={id:'st_camp',f:'camp',main:false,B:{xm:30,z0:-30,z1:50,y0:-22,y1:34},paint:P=>{stPaint('CAMP DES FOUILLES','FV-CDF-03')(P);for(let i=0;i<6;i++)P.lineS('paint',[[-10+i*8,-2],[-7+i*8,3],[-5+i*8,-3]],6);},
 build(K){const {M}=K;mats(K);
  // berceau d'accostage violet + épave ancienne
  SB.bay(K,Object.assign({},BAYO,{f:1.4}));K.mesh(K.loft(new K.Geo(),[K.oct(-21,10,9,-9,3.5),K.oct(4,12,10,-10,4),K.oct(30,11,9,-9,3.5),K.oct(44,8,6,-7,3)],false,false),M.hull,true);
  if(K.hi)for(let i=0;i<10;i++){const a=i/10*Math.PI*2;K.spike([Math.cos(a)*9,Math.sin(a)*8,44],[Math.cos(a)*0.3,Math.sin(a)*0.3,1],3+(i%3)*2,0.9,M.hull);}
  // conteneurs-quartiers, échafaudages, bâches, grue, projecteurs, antenne
  const CC=[0x9a5048,0x6a7a8a,0x8a5a9a,0xb08a5a,0x5a6a7a,0x8a4a5a];for(let i=0;i<9;i++){const x=-7+(i%3)*5,y=10.5+Math.floor(i/3)*2.6,z=-6+((i*5)%9);SB.cont(K,4.6,2.4,3,CC[i%6],x,y,z);}
  if(K.hi){for(const x of[-11,11])for(const z of[-14,-4,6]){K.bar([x,9,z],[x,20,z],0.18,M.metal);}for(const y of[12,16,20])for(const x of[-11,11])K.bar([x,y,-14],[x,y,6],0.15,M.metal);
    for(const [x,z] of[[-3,14],[5,20]]){K.quad([[x-5,19,z-4],[x+5,19,z-4],[x+5,16,z+4],[x-5,16,z+4]],M.tarp);for(const s of[-1,1])K.bar([x+s*5,9,z-4],[x+s*5,19,z-4],0.12,M.metal);}}
  const cr=K.group(6,9,4);SB.truss(K,[6,9,4],[6,20,4],1.6);const jib=K.group(0,11,0,cr);K.box(1.2,1.2,14,M.trim,0,0,-6,jib);K.bar([0,0,-12],[0,-6,-12],0.1,M.metal,jib);K.root.userData.anims.push((dt,T)=>{jib.rotation.y=Math.sin(T*0.18)*1.2;});
  for(const [x,z] of[[-10,-18],[10,0]]){K.box(1,0.8,0.8,M.warm,x,21,z);}if(K.hi){K.bar([9,20,14],[9,30,14],0.25,M.metal);SB.dish(K,[9,27,14],1.4,[0.3,0.5,0]);SB.dish(K,[9,25,14],1.1,[-0.3,-0.8,0]);}}};

/* ===== 10 · CONSORTIUM · POSTE DE CONTRÔLE « DOCK VEGA » ===== */
STN.vega={id:'st_vega',f:'vega',main:false,B:{xm:30,z0:-30,z1:44,y0:-20,y1:34},paint:P=>{stPaint('DOCK VEGA','CONSORTIUM · CS-VEGA-04')(P);for(let z=-18;z<34;z+=9)P.line('glow',1,[[-9,z],[-4,z+3]],3);},
 glow2:0x48ecff,
 build(K){const {M}=K;mats(K);SB.bay(K,Object.assign({},BAYO,{w:12}));
  // coque furtive en lame
  K.mesh(K.loft(new K.Geo(),[hex(-21,4,6,9,0,5,-6),hex(-6,7,8,14,0,8,-7),hex(22,6,7,13,0,7,-6),hex(36,2,4,6,0,3,-4)],false,true),M.hull,true);
  // arche de scan hexagonale devant la baie
  const ar=K.oct(-24,10,10,-9,4),ai=K.oct(-24,7.5,7.6,-6.6,3),ag=new K.Geo();for(let i=0;i<8;i++){const j=(i+1)%8;ag.add([ar[i],ar[j],ai[j],ai[i]],'side');}K.mesh(ag,M.trim,false);
  for(let i=0;i<8;i++){const j=(i+1)%8;K.bar([ai[i][0],ai[i][1],-24.2],[ai[j][0],ai[j][1],-24.2],0.3,M.glow);}for(const s of[-1,1])K.bar([s*6,-6,-24],[s*6,-6,-34],0.5,M.trim);
  // aileron de commandement + logo triangle
  K.fin(1,0,7.5,[[4,0],[22,0],[24,20],[16,20]],0.8,0,0,M.hull,0);{const tri=new THREE.Shape();tri.moveTo(-2.4,-2);tri.lineTo(2.4,-2);tri.lineTo(0,2.2);tri.lineTo(-2.4,-2);const t=new THREE.Mesh(new THREE.ShapeGeometry(tri),M.glow2);t.position.set(0.45,19,16);t.rotation.y=Math.PI/2;K.root.add(t);const t2=t.clone();t2.position.x=-0.45;t2.rotation.y=-Math.PI/2;K.root.add(t2);}
  // tourelles, lames de capteur, plateforme avec intercepteur
  for(const s of[-1,1]){const t=K.group(s*9,7.5,10);K.cyl(1.6,1.8,1,8,M.trim,0,0,0,t).rotation.set(0,0,0);for(const v of[-0.4,0.4])K.bar([v,0.6,0],[v,0.8,-4],0.25,M.deep,t);K.root.userData.anims.push((dt,T)=>{t.rotation.y=Math.sin(T*0.5+s)*0.9;});
    K.spike([s*12,-2,24],[s*1,-0.3,0.4],6,0.5,M.trim);K.box(0.2,0.6,8,M.glow,s*13.1,0,0,null,false);}
  K.mesh(K.loft(new K.Geo(),[hex(6,7,0.4,8,0,7,-0.4).map(p=>[p[0]+17,p[1]-2,p[2]]),hex(18,7,0.4,8,0,7,-0.4).map(p=>[p[0]+17,p[1]-2,p[2]])],true,true),M.acc,false);
  if(SHIPKIT.SHIPS.voidstalker){const sh=SHIPKIT.makeLo(SHIPKIT.SHIPS.voidstalker,{});sh.scale.setScalar(0.55);sh.position.set(17,-0.7,12);sh.rotation.y=0.5;K.root.add(sh);}}};
const hex=(z,tw,t,w,s,bw,b)=>[[tw,t,z],[w,s,z],[bw,b,z],[-bw,b,z],[-w,s,z],[-tw,t,z]];

/* ---------- affectation et construction dans le jeu ---------- */
const STMAP={prime:'halo',vesper:'vesper',thal:'abysse',ombra:'forge',kest:'givre',corvus:'corvus',veil:'voile',lumen:'lumen',
  prime_1:'relais',thal_1:'relais',thal_2:'relais',vesper_1:'relaisSerre',kest_1:'banquise',ombra_1:'puits',corvus_1:'camp',prime_2:'vega',sablier_1:'relaisSerre',aval_1:'vega'};
for(const k in STN){const d=STN[k],c=STC[d.f];Object.assign(d,{c1:c[0],c2:c[1],glow:c[2],glow2:d.glow2||0xffa040,len:90,trim:d.f==='guild'?0x8d939c:0x3a3e45,deep:0x1c1e22,metal:0x8a9099});d.id=d.id||'st_'+k;}
// stations relevées sur les planches
(function(){const D=STN['relais'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0xa39f98;D.c2=0x8b6e3f;D.eng=CQ2_RELAIS.engines;D.cz=30;D.len=88;D.build=function(K){CQM.build(K,'relais',CQ2_RELAIS,{"hull":[1,1],"plate":[1,0.93],"mid":[1,0.8],"low":[1,0.64],"acc":[2,1],"accD":[2,0.78],"gr":8751502,"grL":11711927,"dish":14474456,"sol":4015961,"solL":5398650,"inn":6120814,"inD":2765111,"box":11569749,"boxG":9147548,"leaf":6266467,"leafD":4160076,"waterG":["t",11134662,0.42],"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['givre'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0x62676d;D.c2=0x967132;D.eng=CQ2_GIVRE.engines;D.cz=9;D.len=84;D.build=function(K){CQM.build(K,'givre',CQ2_GIVRE,{"hull":[1,1],"plate":[1,1.1],"mid":[1,0.85],"low":[1,0.66],"acc":[2,1],"haz":2764082,"inn":5858157,"inD":2107181,"ice":15332344,"iceB":12835302,"iceD":10731473,"wht":14542056,"win":["e",16765034],"gr":5660006,"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['vesper'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0xa09d95;D.c2=0x8b6d3a;D.eng=CQ2_COMPTOIR.engines;D.cz=7;D.len=92;D.build=function(K){CQM.build(K,'comptoir',CQ2_COMPTOIR,{"hull":[1,1],"plate":[1,0.93],"mid":[1,0.82],"low":[1,0.8],"acc":[2,1],"accD":[2,0.8],"gr":8093572,"grL":10725032,"inn":8227986,"inD":3489349,"cy":["e",8840436],"mag":13918110,"sol":4872312,"leaf":7319132,"leafD":4885068,"fish":5224616,"waterG":["t",11464904,0.38],"waterB":["t",4169670,0.62],"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['abysse'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0xa09d95;D.c2=0x8b6d3a;D.eng=CQ2_COMPTOIR.engines;D.cz=7;D.len=92;D.build=function(K){CQM.build(K,'comptoir',CQ2_COMPTOIR,{"hull":[1,1],"plate":[1,0.93],"mid":[1,0.82],"low":[1,0.8],"acc":[2,1],"accD":[2,0.8],"gr":8093572,"grL":10725032,"inn":8227986,"inD":3489349,"cy":["e",8840436],"mag":13918110,"sol":4872312,"leaf":7319132,"leafD":4885068,"fish":5224616,"waterG":["t",11464904,0.38],"waterB":["t",4169670,0.62],"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['camp'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0x595b5d;D.c2=0x5c3c63;D.eng=CQ2_CAMP.engines;D.cz=0;D.len=84;D.build=function(K){CQM.build(K,'camp',CQ2_CAMP,{"hull":[1,1],"plate":[1,1.12],"mid":[1,0.84],"low":[1,0.8],"acc":[2,1],"accD":[2,0.76],"rust":10840648,"brn":9071692,"brD":6507576,"brL":11045474,"gr":6251368,"grL":8817293,"inD":3421756,"inn":5920866,"org":11040074,"red2":10506830,"blu":7636620,"pur":8736899,"mar":9063006,"tarp":14274482,"mag":13130386,"net":10521186,"wood":10847832,"vi":["e",14257407],"win":["e",16770202],"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['vega'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0x383a3d;D.c2=0x404247;D.eng=CQ2_VEGA.engines;D.cz=12;D.len=96;D.build=function(K){CQM.build(K,'vega',CQ2_VEGA,{"hull":[1,1],"plate":[1,1.14],"mid":[1,0.82],"low":[1,0.82],"acc":[2,1],"inn":4145996,"inD":2303532,"vi":["e",13081599],"cy":["e",8840959],"yel":13215578,"_st":1});if(SHIPKIT.SHIPS.voidstalker){const sh=SHIPKIT.makeLo(SHIPKIT.SHIPS.voidstalker,{});sh.scale.setScalar(.72);sh.position.set(-25,-.9,31);K.root.add(sh);};const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['corvus'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0x4d5055;D.c2=0x543a5a;D.eng=CQ2_CORVUS.engines;D.cz=16;D.len=104;D.build=function(K){CQM.build(K,'corvus',CQ2_CORVUS,{"hull":[1,1],"plate":[1,1.13],"mid":[1,0.84],"low":[1,0.8],"acc":[2,1],"accD":[2,0.78],"inn":4999250,"inD":2433578,"mag":13196444,"tan":8024938,"rust":8217941,"net":10126435,"vi":["e",14454015],"_st":1});if(SHIPKIT.SHIPS.scrapclaw)for(const s of[1,-1]){const sh=SHIPKIT.makeLo(SHIPKIT.SHIPS.scrapclaw,{c1:0x5c6066,c2:0x6a4a72});sh.scale.setScalar(.8);sh.position.set(s*28.5,.4,-9);sh.rotation.y=s*.25;K.root.add(sh);};const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['forge'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0x48494b;D.c2=0x917334;D.eng=CQ2_FORGE.engines;D.cz=14;D.len=96;D.build=function(K){CQM.build(K,'forge',CQ2_FORGE,{"hull":[1,1],"plate":[1,1.14],"mid":[1,0.84],"low":[1,0.78],"acc":[2,1],"accD":[2,0.8],"haz":2829616,"inn":6967624,"inD":3024934,"cop":10117968,"rad":7037020,"gr":5659231,"grL":9080982,"shp":11118499,"shR":10838348,"hot":["e",16747061],"hotL":["e",16761434],"glowS":["t",16752752,0.32],"waterK":["t",15780016,0.22],"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
(function(){const D=STN['halo'];if(!D)return;D.baked=1;D.paint=function(){};D.c1=0xa19e97;D.c2=0x8d703e;D.eng=CQ2_HALO.engines;D.cz=10;D.len=96;D.build=function(K){CQM.build(K,'halo',CQ2_HALO,{"hull":[1,1],"plate":[1,0.93],"mid":[1,0.82],"low":[1,0.8],"acc":[2,1],"accD":[2,0.8],"gr":8225158,"grL":10856618,"inn":8096400,"inD":3753034,"cit":4146764,"win":["e",16767336],"cy":["e",8578290],"mag":13918126,"cran":12159562,"waterH":["t",9430770,0.4],"_st":1});;const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});})};})();
const _bsfK2=buildStationFor;
/* NEWST-START *//* ===== stations du Sablier et d'Aval ===== */
(function(){const S0={"hull":[1,1],"plate":[1,1.08],"mid":[1,0.84],"low":[1,0.7],"acc":[2,1],"accD":[2,0.75],"inD":0x24262b,"glassT":["t",0xcfe6ee,0.26],"sand":0xd8b47a,"sandL":["e",0xffd89a],"winL":["e",0xffd08a],"rust":0x8a4a2c,"tarp":0x6b6a4c,"sol":0x2c3d5c,"_st":1};
 const def=(k,o,pick)=>{STN[k]=Object.assign({id:'st_'+k,main:true,B:{xm:40,z0:-48,z1:42,y0:-36,y1:42},paint(){},baked:1,glow2:0xffa040,trim:0x5d6168,deep:0x1c1e22,metal:0x8a9099,eng:[],
   build(K){const [id,data]=pick();CQM.build(K,id,data,S0);const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});});}},o);};
 def('sablier',{c1:0xb9ad94,c2:0x9a7a42,glow:0x86c8ff,len:96,cz:13},()=>['sablier',CQ2_SABLIER]);
 def('aval',{c1:0x8c5a44,c2:0xd59a3a,glow:0xffb070,len:96,cz:10},()=>{const g=window.avalStage?Math.max(0,Math.min(2,avalStage())):2;return ['aval'+g,CQ2_AVAL[g]];});
 STMAP.sablier='sablier';STMAP.aval='aval';})();
/* NEWST-END */
/* VOILE-START */(function(){const D0=STN.voile;if(!D0)return;STN.voile=Object.assign({},D0,{id:'st_voile2',f:'veil',main:true,paint(){},baked:1,B:{xm:42,z0:-50,z1:42,y0:-30,y1:52},c1:0x6a6278,c2:0xa83c8a,glow:0xff4fd8,glow2:0xffb35c,eng:[],len:112,cz:0,build(K){if(window.CQ2_VOILE)CQM.build(K,'voile',window.CQ2_VOILE,window.VOILE_S);else D0.build(K);}});})();/* VOILE-END */
/* LUMEN-START */(function(){const D0=STN.lumen;if(!D0)return;STN.lumen=Object.assign({},D0,{id:'st_lumen2',f:'lumen',main:true,paint(){},baked:1,B:{xm:44,z0:-46,z1:46,y0:-34,y1:62},c1:0xeee6d2,c2:0xd9b86a,glow:0x6bffd8,glow2:0xffc56a,eng:[],len:96,cz:0,build(K){if(window.CQ2_LUMEN2)CQM.build(K,'lumen2',window.CQ2_LUMEN2,window.LUMEN_S);else D0.build(K);}});})();/* LUMEN-END */
/* SERRE-START */(function(){const D0=STN.relaisSerre;if(!D0)return;STN.serreOrb=Object.assign({},D0,{id:'st_serre2',paint(){},baked:1,B:{xm:44,z0:-46,z1:32,y0:-22,y1:30},c1:0xeee9dc,c2:0x9fd61a,glow:0xb6ff1a,glow2:0xffc56a,eng:[],len:90,cz:0,build(K){if(window.CQ2_SERRE2)CQM.build(K,'serre2',window.CQ2_SERRE2,window.SERRE_S);else D0.build(K);}});STMAP.vesper_1='serreOrb';})();/* SERRE-END */
/* BANQ-START */(function(){const D0=STN.banquise;if(!D0)return;STN.banquise2=Object.assign({},D0,{id:'st_banq2',paint(){},baked:1,B:{xm:50,z0:-52,z1:36,y0:-26,y1:42},c1:0xc9a23a,c2:0x4a5058,glow:0x6be8ff,glow2:0xff9a3c,eng:[],len:92,cz:0,build(K){if(window.CQ2_BANQ2)CQM.build(K,'banq2',window.CQ2_BANQ2,window.BANQ_S);else D0.build(K);}});STMAP.kest_1='banquise2';})();/* BANQ-END */
/* CENDRE-START */(function(){const D0=STN.puits;if(!D0)return;STN.cendre2=Object.assign({},D0,{id:'st_cendre2',paint(){},baked:1,B:{xm:50,z0:-56,z1:42,y0:-36,y1:36},c1:0xb8902e,c2:0x474c54,glow:0xff7a2a,glow2:0x9a6cff,eng:[],len:92,cz:0,build(K){if(window.CQ2_CENDRE2)CQM.build(K,'cendre2',window.CQ2_CENDRE2,window.CENDRE_S);else D0.build(K);}});STMAP.ombra_1='cendre2';})();/* CENDRE-END */
/* ARCH-START */(function(){const D0=STN.relaisSerre;if(!D0)return;STN.archives2=Object.assign({},D0,{id:'st_arch2',paint(){},baked:1,B:{xm:52,z0:-48,z1:48,y0:-38,y1:78},c1:0xe9d3a8,c2:0xb8893a,glow:0x86c8ff,glow2:0xffc56a,eng:[],len:96,cz:0,build(K){if(window.CQ2_ARCH2)CQM.build(K,'arch2',window.CQ2_ARCH2,window.ARCH_S);else D0.build(K);}});STMAP.sablier_1='archives2';})();/* ARCH-END */
buildStationFor=function(st,col){const key=STMAP[st.id];if(!key||!STN[key])return _bsfK2(st,col);const D=STN[key];let lod;
  try{lod=SHIPKIT.make(D,{c1:D.c1,c2:D.c2,noInk:true,loD:700});}catch(e){console.warn('station',st.id,e);return _bsfK2(st,col);}
  const anims=[];for(const lv of lod.levels){const r=lv.object;anims.push(...(r.userData.anims||[]));}
  for(const lv of lod.levels){const r=lv.object,keep=[];r.traverse(o=>{if(o.isGroup&&o!==r)keep.push(o);});try{mergeTree(r,keep);}catch(_){}}
  const g=new THREE.Group(),spin=new THREE.Group(),model=new THREE.Group();g.add(spin);g.add(model);model.add(lod);model.position.y=st.main?3:2.5;
  const bea=new THREE.Mesh(new THREE.TorusGeometry(1,0.01,3,8),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0}));bea.visible=false;g.add(bea);
  g.userData={spin,bea,r:st.main?36:20,kind:key,mats:null,anims,k2st:true};
  // la baie regarde vers l'extérieur : -Z local vers st.bay
  const yaw=Math.atan2(-st.bay.x,-st.bay.z);model.rotation.y=yaw;return g;};
const _fxTickST=fxTick;window.fxTick=fxTick=function(dt,run){_fxTickST(dt,run);try{const T=performance.now()/1000;for(const x of stations){const a=x.g&&x.g.userData.anims;if(a)for(const f of a)f(dt,T);}}catch(e){if(!window.__stErr){window.__stErr=1;console.warn(e);}}};
// reconstruire le système courant avec les nouvelles stations
try{if(P&&P.sys&&typeof loadSystem==='function'){loadSystem(P.sys);if(state==='docked'||state==='start')placeDocked();}}catch(e){console.warn(e);}

// accostage : le vaisseau s'aligne sur l'axe de la baie puis entre dans le tunnel
updDockAnim=function(dt){const a=dockAnim;a.t+=dt/2.6;const k=a.t<1?(1-Math.cos(Math.PI*a.t))/2:1;const st=a.x.st;
  if(!a.ctrl)a.ctrl=st.pos.clone().addScaledVector(st.bay,(st.main?34:21)+14).add(new V3(0,st.main?6:3,0));
  const u=1-k;ship.position.set(0,0,0).addScaledVector(a.from,u*u).addScaledVector(a.ctrl,2*u*k).addScaledVector(a.to,k*k);
  const kq=Math.min(1,k*1.7);if(ship.quaternion.slerpQuaternions)ship.quaternion.slerpQuaternions(a.q0,a.q1,kq);else THREE.Quaternion.slerp(a.q0,a.q1,ship.quaternion,kq);
  if(Math.random()<0.5)emit(ship.position.x+rnd(-1.5,1.5),ship.position.y+rnd(-1.5,1.5),ship.position.z+rnd(-1.5,1.5),0,0,0,0xffd08a,0.35,0.35);
  if(a.t>=1){const id=st.id;dockAnim=null;dock(null,id);}};

})();
