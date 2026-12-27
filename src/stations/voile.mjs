import {Model,lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
// Repaire du Voile : astéroïde creusé, modules greffés, baie hexagonale à l'avant (-Z), couronne de voiles de camouflage.
export const def={id:'repaire_voile',nom:'Repaire du Voile',sous:'Système du Voile · repaire caché',unite:'m',
  cible:{L:150,l:136},
  tons:{
    rockL:{c:'#4a4650',r:.92},rock:{c:'#36333b',r:.94},rockD:{c:'#24222a',r:.96},
    acier:{c:'#4b4a55',r:.55,m:.6},acierS:{c:'#2f2e36',r:.6,m:.6},rouille:{c:'#5a3e3a',r:.8,m:.3},
    peint:{c:'#6a6278',r:.6},peintD:{c:'#4c465a',r:.62},
    vide:{c:'#0b0a10',r:.9},
    dome:{c:'#7d8796',r:.12,m:.7,cc:1},
    voile:{c:'#3b3a40',r:.9,d:1},voileD:{c:'#2b2a30',r:.92,d:1},
    mag:{c:'#ff4fd8',e:2.2},plum:{c:'#a83c8a',r:.5},ambre:{c:'#ffb35c',e:1.8},
    cR:{c:'#7a4a4a',r:.7},cB:{c:'#46566e',r:.7},cG:{c:'#56684a',r:.7},cY:{c:'#8a7a44',r:.7},
    cable:{c:'#1b1a20',r:.8}},
  reglables:[['peint','Peinture des modules'],['mag','Feux de baie'],['voile','Voiles']],
  lissage:30,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  // petit pavé sans chanfrein (12 triangles) pour les feux et hublots
  const qb=(a,b,ton)=>{const [x0,y0,z0]=a,[x1,y1,z1]=b,P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]],T=[];
    for(const [i,j,k,l] of F)T.push([P[i],P[j],P[k],ton],[P[i],P[k],P[l],ton]);return m.solid(T,{ink:false});};
  const RX=34,RY=22,RZ=45;
  // ---------- 1. noyau : astéroïde aplati
  m.rock([0,0,0],[RX,RY,RZ],7,['rockL','rock','rockD'],{sub:3,am:.12});
  // rayon du rocher à une hauteur et une profondeur données (approché par l'ellipsoïde)
  const ell=(z)=>Math.sqrt(Math.max(0,1-(z/RZ)**2));
  // ---------- 2. bande blindée et arceaux d'acier au-dessus
  const arc=(zc,w,th,a0,a1,ton,k=1.04)=>{const R=[],n=12,s=ell(zc);
    for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n)*Math.PI/180,cx=Math.cos(a),cy=Math.sin(a),rx=RX*s*k,ry=RY*s*k;
      const p=[cx*rx,cy*ry,zc],nx=cx/rx,ny=cy/ry,l=Math.hypot(nx,ny),N=[nx/l,ny/l,0];
      const o=(r,dz)=>[p[0]+N[0]*r,p[1]+N[1]*r,p[2]+dz];R.push([o(0,-w/2),o(th,-w/2),o(th,w/2),o(0,w/2)]);}
    return m.loft(R,ton);};
  for(const zc of[-17,-4,9,22])arc(zc,3.2,2.4,-8,188,zc===-4||zc===9?'acier':'acierS');
  // carénage central riveté entre les arceaux (le bloc « 04 »)
  m.box([-12,15,-15],[12,26,20],1.4,'peint');m.box([-10.5,25.6,-13],[10.5,27.4,18],.6,'peintD');
  for(const x of[-8,0,8])m.box([x-1.6,26.9,-12],[x+1.6,27.9,17],.3,'acierS');
  // ---------- 3. baie d'accostage hexagonale sur la face avant
  {const zf=-RZ-11,cxB=0,cyB=5,W=14,H=9.5,oct=(w,h,z)=>Array.from({length:8},(_,i)=>{const a=(i+.5)/8*2*Math.PI;return[cxB+Math.cos(a)*w,cyB+Math.sin(a)*h,z];});
    m.frameLoop(oct(W+3.4,H+3.4,zf-1.5),oct(W+3.4,H+3.4,zf+24),oct(W,H,zf+24),oct(W,H,zf-1.5),'acier');
    m.frameLoop(oct(W+5,H+5,zf+3),oct(W+6.5,H+6.5,zf+22),oct(W+3.2,H+3.2,zf+22),oct(W+3.2,H+3.2,zf+3),'acierS');
    // fond de la baie (creux sombre) et sol éclairé
    m.loft([oct(W,H,zf+2.5),oct(W*.92,H*.9,zf+24)],'vide',{capA:null});m.loft([oct(W+.2,H+.2,zf+4),oct(W*.9,H*.88,zf+26)],'vide');
    m.box([cxB-W*.75,cyB-H*.82,zf+2],[cxB+W*.75,cyB-H*.72,zf+20],.2,'acierS');
    for(let i=0;i<5;i++)for(const s of[-1,1])qb([cxB+s*W*.6-.6,cyB-H*.71,zf+3+i*3.4],[cxB+s*W*.6+.6,cyB-H*.68,zf+4+i*3.4],'ambre');
    // feux magenta sur le pourtour
    for(let i=0;i<8;i++){const a=i/8*2*Math.PI,x=cxB+Math.cos(a)*(W+1.7),y=cyB+Math.sin(a)*(H+1.7);qb([x-.9,y-.9,zf-2.2],[x+.9,y+.9,zf-1.3],'mag');}
    // numéro de quai peint au-dessus
    qb([cxB-4,cyB+H+5.6,zf+1.2],[cxB+4,cyB+H+9,zf+2.2],'plum');}
  // ---------- 4. dôme d'observation rapiécé (dessus, à droite vers l'arrière)
  {const c=[15,20,14];m.cyl([c[0],c[1]-2,c[2]],[c[0],c[1]+1.6,c[2]],10.6,20,'acierS');
    m.lathe([c[0],c[1]+1.5,c[2]],[c[0],c[1]+11,c[2]],[[0,9.6],[.35,8.9],[.65,6.6],[.88,3.6],[1,.01]],18,'dome');
    for(const [a,b] of[[20,1],[140,.7],[250,1.2]]){const t=a*Math.PI/180;m.box([c[0]+Math.cos(t)*6-b*1.5,c[1]+6.6,c[2]+Math.sin(t)*6-b*1.5],[c[0]+Math.cos(t)*6+b*1.5,c[1]+8.4,c[2]+Math.sin(t)*6+b*1.5],.2,'acier');}}
  // ---------- 5. tambour d'habitat (à gauche, axe avant-arrière) avec hublots ambrés
  {const x=-28,y=11;m.cyl([x,y,-30],[x,y,0],7,16,'peint');m.cyl([x,y,-31.5],[x,y,-29.4],7.6,16,'acierS');m.cyl([x,y,-.6],[x,y,1.4],7.6,16,'acierS');
    for(let i=0;i<6;i++){const a=i/6*2*Math.PI;qb([x+Math.cos(a)*3.8-.7,y+Math.sin(a)*3.8-.7,-31.9],[x+Math.cos(a)*3.8+.7,y+Math.sin(a)*3.8+.7,-31.3],'ambre');}
    qb([x-1.4,y-1.4,-32],[x+1.4,y+1.4,-31.2],'ambre');
    for(const z of[-24,-15,-6])qb([x-7.4,y+1.2,z-1],[x-6.6,y+2.6,z+1],'ambre');}
  // ---------- 6. dortoirs : deux coques de cargo greffées (gauche, arrière)
  m.box([-36,6,4],[-22,16,26],1.4,'peintD');m.box([-35,15.4,6],[-23,17,24],.5,'acierS');
  for(const z of[8,13,18,22])qb([-36.6,10,z],[-35.8,12,z+2.4],'ambre');
  m.box([-29,18,-8],[-13,27,4],1.2,'peint');m.box([-28,26.6,-7],[-14,28,3],.5,'acierS');
  for(const z of[-6,-2])qb([-29.6,21,z],[-28.8,23,z+2.2],'ambre');
  // ---------- 7. mât de communication et paraboles
  {const b=[-6,26,-2],t=[-6,58,-2];m.truss(b,t,3,5,'acierS');m.bar([-6,58,-2],[-6,66,-2],.5,.5,'acier');
    m.dish([-6,44,-2],[-1,.3,-.4],4.2,'acier');m.dish([-6,50,-2],[1,.4,.5],3.4,'acier');m.dish([-6,38,-2],[.3,.2,-1],3,'acier');
    qb([-6.6,66,-2.6],[-5.4,67.2,-1.4],'mag');
    for(const [dx,dz] of[[1,0],[-1,0],[0,1]])m.tube([[-6,56,-2],[-6+dx*8,40,-2+dz*8],[-6+dx*12,27,-2+dz*12]],.12,'cable',{n:4,m:8});}
  // ---------- 8. conteneurs empilés et plate-forme (flanc droit)
  {const C=['cR','cB','cG','cY','cR','cB','cY','cG'];let k=0;
    for(let i=0;i<4;i++)for(let j=0;j<(i<2?2:1);j++){const z=-10+i*6.4,y=-4+j*5;m.box([31,y,z],[37,y+4.6,z+6],.4,C[k++%8]);}
    m.box([30,-5.4,-12],[40,-4.2,16],.4,'acierS');m.truss([40,-6,-12],[40,-6,16],1.6,6,'acier');
    m.box([-40,-2,-6],[-34,3,6],.4,'cB');m.box([-40,3,-4],[-35,7,4],.4,'cR');}
  // ---------- 9. couronne de perches et voiles de camouflage déchirées, en pétales séparés
  const NB=8,R0=31,R1=74,ang=i=>(i+.5)/NB*2*Math.PI,yT=i=>[4,-3,5,-2,3,-4,2,-1][i],tip=(i,r)=>{const f=(r-R0*.8)/(R1-R0*.8);return[Math.cos(ang(i))*r,yT(i)*f,Math.sin(ang(i))*r*1.08];};
  for(let i=0;i<NB;i++){m.bar(tip(i,R0*.8),tip(i,R1),1.1,1.1,'acier');qb(tip(i,R1-.9).map(v=>v-.9),tip(i,R1+.9).map(v=>v+.9),i%2?'mag':'acierS');}
  let sd=11;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let i=0;i<NB;i++){const j=(i+1)%NB,nu=6,nv=4,T=[],tone=i%3?'voile':'voileD';
    const P=(u,v)=>{const r=lerp(R0+5,R1-1,v),a=tip(i,r),b=tip(j,r),p=a.map((x,k)=>lerp(x,b[k],u)),c=Math.hypot(p[0],p[2])||1,s=Math.sin(u*Math.PI);
      const pull=s*(v**1.4)*16+s*(1-v)*3;// bord extérieur creusé, bord intérieur légèrement aussi
      return[p[0]-p[0]/c*pull,p[1]-s*(2+v*5)+(rn()-.5)*.6,p[2]-p[2]/c*pull];};
    const G=[];for(let a=0;a<=nu;a++){G[a]=[];for(let b=0;b<=nv;b++)G[a][b]=P(a/nu,b/nv);}
    for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){if(b===nv-1&&(a===1||a===4)&&rn()<.6)continue;if(b===nv-2&&a===2+(i%2)&&rn()<.5)continue;
      T.push([G[a][b],G[a+1][b],G[a+1][b+1],tone],[G[a][b],G[a+1][b+1],G[a][b+1],tone]);}
    m.push(T);
    // ourlet le long des perches
    for(let b=0;b<nv;b++)for(const a of[0,nu])m.cur.l.push(G[a][b],G[a][b+1]);}
  // ---------- 10. câbles et projecteurs
  m.tube([[-22,8,-28],[-30,-4,-20],[-31,-12,0],[-24,-18,18]],.35,'cable',{n:5,m:12});
  m.tube([[12,18,-30],[22,10,-34],[30,0,-26]],.3,'cable',{n:5,m:10});
  for(const d of[[.55,.25,-.8],[-.5,-.2,-.84],[.85,-.25,.45],[-.3,-.55,-.78]]){const l=Math.hypot(d[0]/RX,d[1]/RY,d[2]/RZ),p=d.map(v=>v/l*1.02);qb([p[0]-.8,p[1]-.8,p[2]-.8],[p[0]+.8,p[1]+.8,p[2]+.8],'ambre');}
  // ---------- 11. propulseurs de maintien sous le rocher
  for(const [x,z] of[[-14,-20],[14,-20],[0,24]]){m.cyl([x,-RY*.86,z],[x,-RY*.86-5,z],2.6,10,'acierS',{r1:3.2});m.cyl([x,-RY*.86-5,z],[x,-RY*.86-5.4,z],2.4,10,'plum');}
  return m;};
