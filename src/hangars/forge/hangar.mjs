// Hangar « Forge » — 1 unité = 1 m, origine au centre du sol, X largeur (-32..32), Y haut (0..24), Z longueur (-48..48), portail à Z +48
import {Model} from './SKILL/scripts/kit.mjs';
export const def={id:'hangar-forge',nom:'Hangar de forge',sous:'64 × 96 × 24 m',unite:'m',cible:{l:66.6,L:98.6,H:27.4},
 tons:{mur:{c:'#8c8078',r:.58,m:.15},nervure:{c:'#756a63',r:.55,m:.2},arete:{c:'#a39489',r:.42,m:.3},sombre:{c:'#2b2623',r:.7,m:.1},coque:{c:'#4a4541',r:.6,m:.2},
  plafond:{c:'#6a615a',r:.62,m:.15},sol:{c:'#86827e',r:.4,m:.1},cadre:{c:'#b9b0a4',r:.4,m:.3},jaune:{c:'#c98a22',r:.45,m:.05},acier:{c:'#8b8178',r:.35,m:.5},four:{c:'#7c6d63',r:.5,m:.25},
  gris:{c:'#a39e96',r:.6},ambre:{c:'#c8912c',r:.6},verre:{c:'#9fb8c8',r:.04,a:.1,cc:1},vitre:{c:'#1c2830',r:.06,m:.2,cc:1},
  lave:{c:'#ff7a1a',e:7},fusion:{c:'#ff9a2e',e:9},lueur:{c:'#ff9440',e:7},lumiere:{c:'#e6efff',e:9},champ:{c:'#ff8a3a',r:.3,a:.06}},
 reglables:[['mur','Tôles']],lissage:32,fond:'nuit'};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},mad=(a,b,k)=>a.map((v,i)=>v+b[i]*k),lerp=(a,b,t)=>a+(b-a)*t;
export const Y_RAIL=17.8, X_CANAL=23, X_RAIL=28;

export default (opt={})=>{const m=new Model({s:100,u0:0,vc:0,sy:0});
 /* ---------- petits outils ---------- */
 // transforme tout ce que f construit ; mir retourne les faces
 const avec=(F,mir,f)=>{const P=m.cur,av={};for(const k in P.g)av[k]=P.g[k].length;f();for(const k in P.g){const G=P.g[k];for(let i=av[k]||0;i<G.length;i+=3){const t=[F(G[i]),F(G[i+1]),F(G[i+2])];G[i]=t[0];G[i+1]=mir?t[2]:t[1];G[i+2]=mir?t[1]:t[2];}}};
 const enZ=(z,f)=>avec(p=>[p[0],p[1],p[2]+z],0,f), miroirX=f=>avec(p=>[-p[0],p[1],p[2]],1,f), miroirZ=f=>avec(p=>[p[0],p[1],-p[2]],1,f);
 const deuxX=f=>{f();miroirX(f);}, deuxZ=f=>{f();miroirZ(f);};
 const newell=P=>{const n=[0,0,0];P.forEach((a,i)=>{const b=P[(i+1)%P.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);});return norm(n);};
 // retrait d'un polygone convexe dans son plan (d>0 vers l'intérieur)
 const retrait=(P,n,d)=>P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],u=norm(cross(n,norm(sub(p,a)))),v=norm(cross(n,norm(sub(b,p)))),k=d/(1+dot(u,v)<.05?.05:1+dot(u,v));return p.map((q,j)=>q+(u[j]+v[j])*k);});
 const oreilles=(P,n)=>{const I=P.map((_,i)=>i),O=[],cr=(a,b,c)=>dot(cross(sub(P[b],P[a]),sub(P[c],P[b])),n);let g=0;while(I.length>3&&g++<99){const k=I.findIndex((b,i)=>{const N=I.length,a=I[(i+N-1)%N],c=I[(i+1)%N];return cr(a,b,c)>1e-9&&!I.some(q=>q!==a&&q!==b&&q!==c&&cr(a,b,q)>=0&&cr(b,c,q)>=0&&cr(c,a,q)>=0);});if(k<0)break;const N=I.length;O.push([I[(k+N-1)%N],I[k],I[(k+1)%N]]);I.splice(k,1);}for(let i=1;i<I.length-1;i++)O.push([I[0],I[i],I[i+1]]);return O;};
 const face=(P,n,ton)=>{if(dot(newell(P),n)<0)P=P.slice().reverse();m.push(oreilles(P,norm(n)).map(([a,b,c])=>[P[a],P[b],P[c],ton]));};
 // plaque : polygone convexe P posé, épaisseur h vers n, chanfrein ch ; dos ouvert
 const plaque=(P,n,h,ch,ton,o={})=>{n=norm(n);if(dot(newell(P),n)<0)P=P.slice().reverse();const N=P.length,T=[],A=P.map(p=>mad(p,n,h-ch)),B=(ch>0?retrait(P,n,ch):P).map(p=>mad(p,n,h)),tb=o.bord||ton;
  for(const [a,b,c] of oreilles(P,n))T.push([B[a],B[b],B[c],ton]);for(let i=0;i<N;i++){const j=(i+1)%N;T.push([P[i],P[j],A[j],tb],[P[i],A[j],A[i],tb]);if(ch>0)T.push([A[i],A[j],B[j],tb],[A[i],B[j],B[i],tb]);}
  if(o.dos)for(let i=1;i<N-1;i++)T.push([P[0],P[i+1],P[i],tb]);m.push(T);};
 // boucles fermées reliées (cadres, moulures) : L[k] = boucle de points, normales vers la gauche du parcours, vérifiées par n
 const boucles=(L,tons,n)=>{const T=[],N=L[0].length;for(let k=0;k<L.length-1;k++)for(let i=0;i<N;i++){const j=(i+1)%N,a=L[k][i],b=L[k][j],c=L[k+1][j],d=L[k+1][i],t=Array.isArray(tons)?tons[k]:tons;T.push([a,b,c,t],[a,c,d,t]);}
  let s=0;for(const t of T){const q=cross(sub(t[1],t[0]),sub(t[2],t[0]));s+=dot(q,n);}m.push((s<0?T.map(([a,b,c,k])=>[a,c,b,k]):T).filter(t=>Math.hypot(...cross(sub(t[1],t[0]),sub(t[2],t[0])))>1e-9));};
 const pav=(a,b,c,ton,o)=>m.box(a,b,c,ton,{e:0,ink:false,...o});
 const bar=(a,b,w,h,ton,o)=>m.bar(a,b,w,h,ton,{ink:false,...o});
 // prisme : contour 2D (X,Y) extrudé en z de z0 à z1, chanfreiné des deux côtés
 const prismeZ=(C,z0,z1,ch,ton,o)=>{const P=C.map(([x,y])=>[x,y,(z0+z1)/2]),h=(z1-z0)/2;plaque(P,[0,0,1],h,ch,ton,o);plaque(P,[0,0,-1],h,ch,ton,o);};
 const rectX=(x,y0,y1,z0,z1,c=0)=>(c?[[y0,z0+c],[y0,z1-c],[y0+c,z1],[y1-c,z1],[y1,z1-c],[y1,z0+c],[y1-c,z0],[y0+c,z0]]:[[y0,z0],[y0,z1],[y1,z1],[y1,z0]]).map(([y,z])=>[x,y,z]);
 const rectZ=(z,x0,x1,y0,y1,c=0)=>(c?[[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]]:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]).map(([x,y])=>[x,y,z]);
 const rectY=(y,x0,x1,z0,z1,c=0)=>rectZ(0,x0,x1,z0,z1,c).map(([x,z])=>[x,y,z]);
 const J=.05; // demi-joint entre tôles

 /* ---------- nervures (portiques) ---------- */
 const HW=1.15, IN=[[28.6,0],[28.6,.95],[30.2,3.1],[30.2,18.5],[26.3,22.4],[0,22.4]], OUT=[[32,0],[32,.95],[32,3.1],[32,20],[28,24],[0,24]];
 const decal=d=>IN.map((p,i)=>{const t=(a,b)=>norm([b[0]-a[0],b[1]-a[1],0]),A=i?t(IN[i-1],p):null,B=i<IN.length-1?t(p,IN[i+1]):null,nA=A&&[A[1],-A[0]],nB=B&&[B[1],-B[0]];if(i===0)return[p[0]+d,p[1]];if(!nB)return[p[0],p[1]+d];const k=d/(1+nA[0]*nB[0]+nA[1]*nB[1]);return[p[0]+(nA[0]+nB[0])*k,p[1]+(nA[1]+nB[1])*k];});
 const D0=decal(0),D1=decal(.24),D2=decal(.16);
 const coupe=[[-HW,OUT],[-HW,D1],[-HW+.22,D0],[-.62,D0],[-.52,D2],[.52,D2],[.62,D0],[HW-.22,D0],[HW,D1],[HW,OUT]],tonC=['nervure','arete','arete','arete','sombre','arete','arete','arete','nervure','nervure'];
 const nervure=(i0,i1,capB)=>{const R=[];for(let i=i0;i<=i1;i++)R.push(coupe.map(([w,L])=>[L[i][0],L[i][1],w]));m.loft(R,(i,j)=>tonC[j],{ink:false,capA:'sombre',capB:capB===undefined?'sombre':capB});};
 // tôle dans la gorge de la nervure, entre les fractions t0 et t1 du segment i
 const gorge=(i,t0,t1,ton='nervure')=>{const a=D2[i],b=D2[i+1],p=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],n=norm([-(b[1]-a[1]),b[0]-a[0],0]),A=p(t0),B=p(t1);plaque([[...A,-.45],[...A,.45],[...B,.45],[...B,-.45]],n,.1,.04,ton);};
 const panJoue=(P)=>{for(const s of[1,-1])plaque(P.map(([x,y])=>[x,y,s*HW]),[0,0,s],.07,.05,'sombre',{bord:'nervure'});};
 const oct2=(x0,x1,y0,y1,c)=>[[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]];
 const nervMur=()=>{nervure(0,3);const L=15.4,t=y=>(y-3.1)/L;gorge(1,.08,.93,'mur');for(const [a,b] of[[3.4,6.6],[6.75,9.9],[10.05,12.9]])gorge(2,t(a),t(b));gorge(2,t(18),t(18.4));
  for(const [a,b] of[[3.7,7.3],[7.7,11.3],[11.7,15.3]])panJoue(oct2(30.55,31.42,a,b,.24));panJoue([[29.1,.35],[31.4,.35],[31.4,2.9],[30.75,2.9],[29.1,.95]]);
  // console du rail
  prismeZ([[30.35,13.5],[30.35,16.35],[27.45,16.35],[27.45,15.85],[27.9,15.3]],-.72,.72,.09,'arete');prismeZ([[30.2,14.2],[30.2,15.95],[28.4,15.95],[28.4,15.55]],-.77,.77,.03,'sombre');};
 const nervToit=()=>{const R=[];for(const i of[3,4])R.push(coupe.map(([w,L])=>[L[i][0],L[i][1],w]));for(const i of[4,3])R.push(coupe.map(([w,L])=>[-L[i][0],L[i][1],w]));m.loft(R,(i,j)=>tonC[j],{ink:false,capA:'sombre',capB:'sombre'});
  deuxX(()=>{gorge(3,.06,.5);gorge(3,.53,.95);for(let x=2.2;x<26;x+=4.4)gorge(4,1-Math.min(25.9,x+4.3)/26.3,1-(x+.0)/26.3);
   const q=(a,b,u,v)=>[lerp(a[0],b[0],u)*(1-v)+lerp(OUT[3][0],OUT[4][0],u)*v,lerp(a[1],b[1],u)*(1-v)+lerp(OUT[3][1],OUT[4][1],u)*v];const Q=(u,v)=>q(IN[3],IN[4],u,v);panJoue([Q(.08,.3),Q(.46,.3),Q(.46,.8),Q(.08,.8)]);panJoue([Q(.54,.3),Q(.92,.3),Q(.92,.8),Q(.54,.8)]);
   for(let x=2.2;x<20;x+=4.4)panJoue(oct2(x+.14,x+4.26,22.75,23.72,.16));});
  plaque([[-2.1,D2[5][1],-.45],[2.1,D2[5][1],-.45],[2.1,D2[5][1],.45],[-2.1,D2[5][1],.45]],[0,-1,0],.1,.04,'nervure');panJoue(oct2(-2.06,2.06,22.75,23.72,.16));};

 /* ---------- fenêtres ---------- */
 const VIT=[[-2.2,14.1],[2.2,14.1],[4.1,6.2],[3.35,4.1],[-3.35,4.1],[-4.1,6.2]]; // (z,y) du vitrage
 const contour=(d,x)=>{const P=VIT.map(([z,y])=>[0,y,z]),n=newell(P);return retrait(P,n,-d).map(p=>[x,p[1],p[2]]);};
 const HZ=4.82;
 const baieFenetre=()=>{
  // tôle percée autour de la fenêtre
  const R=(x,k=0)=>[[15.7-k,-HZ+k],[15.7-k,HZ-k],[6.2,HZ-k],[2.98+k,HZ-k],[2.98+k,-HZ+k],[6.2,-HZ+k]].map(([y,z])=>[x,y,z]);
  boucles([R(31.98),R(31.63),R(31.58,.05),contour(.62,31.58)],'mur',[-1,0,0]);
  boucles([contour(.62,31.58),contour(.62,31.4),contour(.56,31.34),contour(.36,31.34)],['nervure','arete','arete'],[-1,0,0]);
  boucles([contour(.36,31.34),contour(.3,31.75),contour(.17,31.78),contour(.12,32.3),contour(0,32.33),contour(0,32.62)],['cadre','cadre','cadre','cadre','cadre'],[-1,0,0]);
  face(contour(0,32.55),[-1,0,0],'verre');
  for(const z of[-1.32,1.32])pav([32.34,4.1,z-.12],[32.62,14.1,z+.12],.04,'cadre',{ax:1});
  // liserés de tôle de part et d'autre
  for(const s of[1,-1]){plaque(rectX(31.58,12.9,15.45,s*(s>0?3.3:4.62),s*(s>0?4.62:3.3)).map(p=>p),[-1,0,0],.05,.03,'mur');}
  socle();bandeauHaut(-HZ,HZ);
  // peau extérieure
  const E=x=>[[20.4,-6],[20.4,6],[6.2,6],[-1.3,6],[-1.3,-6],[6.2,-6]].map(([y,z])=>[x,y,z]);boucles([E(33.3),contour(.35,33.3),contour(.12,32.7),contour(0,32.62)],['coque','coque','cadre'],[1,0,0]);};
 const socle=()=>{const A=[29.5,.45],B=[31.05,2.8],n=norm([-(B[1]-A[1]),B[0]-A[0],0]),pt=(t,z,h=0)=>[lerp(A[0],B[0],t)+n[0]*h,lerp(A[1],B[1],t)+n[1]*h,z];
  m.loft([-HZ,HZ].map(z=>[[31.98,0],[29.62,0],[29.62,.42],[31.1,2.68],[31.98,2.95]].map(([x,y])=>[x,y,z])),'sombre',{ink:false});
  plaque([[29.62,.04,-HZ],[29.62,.04,HZ],[29.62,.42,HZ],[29.62,.42,-HZ]],[-1,0,0],.12,.03,'nervure');
  const pl=(t0,t1,z0,z1,h,ton,c=.04)=>plaque([pt(t0,z0,-.1),pt(t0,z1,-.1),pt(t1,z1,-.1),pt(t1,z0,-.1)],n,h+.1,c,ton);
  pl(.02,.98,-1.85,1.85,.1,'mur');pl(.2,.8,-1.4,1.4,.16,'mur');
  for(const s of[1,-1]){const z=(a,b)=>s>0?[a,b]:[-b,-a];pl(.02,.16,...z(1.95,HZ),.14,'mur');pl(.84,.98,...z(1.95,HZ),.14,'mur');pl(.16,.84,...z(1.95,2.3),.14,'mur');pl(.16,.84,...z(4.45,HZ),.14,'mur');for(let i=0;i<6;i++)pl(.16,.84,...z(2.42+i*.345,2.59+i*.345),.08,'nervure',.02);}
  plaque([[31.05,2.83,-HZ],[31.05,2.83,HZ],[31.98,2.97,HZ],[31.98,2.97,-HZ]],[-.15,1,0],.06,.02,'nervure');};
 const bandeauHaut=(z0,z1)=>{face(rectX(31.95,15.6,20.05,z0-1.2,z1+1.2),[-1,0,0],'sombre');const w=(z1-z0)/3;for(let i=0;i<3;i++){const a=z0+i*w+(i?J:0),b=z0+(i+1)*w-(i<2?J:0);plaque(rectX(31.95,15.8,17.7,a,b),[-1,0,0],.37,.05,'mur');plaque(rectX(31.95,17.8,19.72,a,b),[-1,0,0],.3,.05,'mur');}};

 /* ---------- travées pleines et fours ---------- */
 const Z0=HW+36+.03,Z1=47.55,ZC=42.45;
 const traveePleine=()=>{ // z local = z monde, côté +Z ; X = +32
  face(rectX(31.95,-.02,15.7,36,48),[-1,0,0],'sombre');const e=.37,p=(y0,y1,z0,z1,h=e,ton='mur',c=.05)=>plaque(rectX(31.95,y0,y1,z0,z1),[-1,0,0],h,c,ton);
  p(.1,9.55,Z0,39.4);p(.1,4.8,39.5,45.4,.3);p(4.9,9.55,39.5,45.4,.3);p(.1,6.4,45.5,Z1);p(6.5,9.55,45.5,Z1);
  // gaine technique : lisses, tubes et colliers
  for(const [a,b] of[[9.65,10.0],[11.9,12.2]])pav([31.3,a,Z0],[31.95,b,Z1],.05,'nervure');
  for(const y of[10.5,11.35])m.cyl([31.55,y,Z0],[31.55,y,Z1],.24,8,'acier',{ink:false,b:.01});m.cyl([31.7,10.93,Z0],[31.7,10.93,Z1],.12,6,'four',{ink:false,b:.01});
  for(const z of[38.9,42.4,45.9])pav([31.2,10.0,z-.16],[31.95,11.9,z+.16],.04,'nervure');
  p(12.3,15.65,Z0,39.6);p(12.3,15.65,39.7,45.0,.44);p(12.3,13.9,45.1,Z1);p(14,15.65,45.1,Z1);
  plaque([[31.51,12.45,40.4],[31.51,12.45,44.3],[31.51,13.2,43.7],[31.51,13.2,41]],[-1,0,0],.08,.04,'nervure');
  bandeauHaut(Z0,Z1);
  boucles([[[33.3,-1.3,36],[33.3,-1.3,49.3],[33.3,20.4,49.3],[33.3,20.4,36]],[[33.3,9,42.9],[33.3,9,43],[33.3,9.1,43],[33.3,9.1,42.9]]],'coque',[1,0,0]);
  four();};
 const four=()=>{const cy=4.95,O=(t,r,y=cy)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4,R=r/Math.cos(Math.PI/8);return[31.62-t,y+Math.sin(a)*R,ZC+Math.cos(a)*R];}),N=[-1,0,0];
  // corps, collerette, lèvre, entonnoir, foyer
  m.loft([O(0,3.95),O(.45,3.95),O(.55,3.75),O(2.55,3.75),O(2.62,4.4),O(3.25,4.4)],(i)=>i===3?'nervure':'four',{ink:false,capA:'sombre',capB:null});
  boucles([O(3.25,4.4),O(3.85,3.95),O(3.85,3.75),O(3.7,3.7),O(3.7,3.55),O(3.8,3.5),O(3.05,3.0)],['four','arete','sombre','sombre','arete','four'],N);
  boucles([O(3.05,3.0),O(1.2,3.0)],['braise'],N);
  // foyer bombé
  boucles([O(1.2,3.0),O(1.35,2),O(1.45,1),O(1.5,.01)],['fusion','fusion','fusion'],N);
  // huit segments boulonnés sur la lèvre
  for(let i=0;i<8;i++){const a=O(3.25,4.4),b=O(3.85,3.95),j=(i+1)%8,mx=(p,q,t)=>p.map((v,k)=>lerp(v,q[k],t)),P=[mx(a[i],a[j],.06),mx(a[i],a[j],.94),mx(b[i],b[j],.94),mx(b[i],b[j],.06)].map((p,k)=>p),c=mx(mx(P[0],P[2],.5),[31.62-3.4,cy,ZC],0),n0=norm([c[0]-(31.62-1.2),c[1]-cy,c[2]-ZC]);let n=newell(P);if(dot(n,n0)<0)n=n.map(v=>-v);plaque(P,n,.1,.05,'four');}
  // cerclages du corps
  for(const t of[1.1,1.9])m.loft([O(t,3.7),O(t,3.9),O(t+.28,3.9),O(t+.28,3.7)],'nervure',{ink:false,capA:null,capB:null});
  // berceau
  m.loft([[31.6,3.1],[29.15,2.95]].map(([x])=>[[x,0,ZC-3.5],[x,0,ZC+3.5],[x,.35,ZC+3.45],[x,2.3,ZC+2.75],[x,2.3,ZC-2.75],[x,.35,ZC-3.45]]),'nervure',{ink:false});
  plaque([[29.15,.3,ZC-3.2],[29.15,.3,ZC-1.75],[29.15,1.2,ZC-2.3],[29.15,1.2,ZC-2.95]],N,.08,.04,'four');plaque([[29.15,.3,ZC+3.2],[29.15,.3,ZC+1.75],[29.15,1.2,ZC+2.3],[29.15,1.2,ZC+2.95]],N,.08,.04,'four');
  // conduites latérales
  for(const s of[1,-1]){const x=30.3,z=d=>ZC+s*d;m.tube([[x,5.0,z(3.6)],[x,4.97,z(4.05)],[x,4.72,z(4.4)],[x,4.25,z(4.52)],[x,3.6,z(4.52)],[x,2,z(4.52)],[x,.2,z(4.52)]],.55,'acier',{n:12,m:14,ink:false,ang:90});
   m.cyl([x,3.35,z(4.52)],[x,3.6,z(4.52)],.63,16,'four',{ink:false,b:.04});m.cyl([x,0,z(4.52)],[x,.32,z(4.52)],.62,16,'four',{ink:false,b:.05});}
  // bec de coulée, filets de métal et bac
  prismeBec();};
 const prismeBec=()=>{const y0=1.3;plaque([[27.98,1.5,ZC-1.4],[27.98,1.5,ZC+1.4],[27.32,1.12,ZC+1.2],[27.32,1.12,ZC-1.2]],[-.5,.87,0],.1,.03,'four',{dos:1});
  // le bain déborde du foyer, passe la lèvre, puis tombe en filets irréguliers jusqu'au bac
  m.loft([[30.3,2.32,1.56],[28.7,2.3,1.52],[28.1,2.16,1.36],[27.7,1.86,1.2],[27.42,1.55,1.1],[27.27,1.22,1.04],[27.23,.98,1.0]].map(([x,y,w])=>[[x,y,ZC-w],[x,y,ZC+w],[x+.06,y-.16,ZC+w],[x+.06,y-.16,ZC-w]]),'fusion',{ink:false});
  for(const [z,w,y] of[[-.8,.34,.15],[-.42,.2,.75],[-.08,.3,.15],[.24,.16,1.0],[.5,.26,.15],[.82,.26,.55]]){const t=y0-.25,x=27.25;m.loft([[t,1],[lerp(y,t,.72),.78],[lerp(y,t,.4),.5],[lerp(y,t,.12),.42],[y,y<.2?.8:.12]].map(([h,k])=>[[x-.06*k-.01,h,ZC+z],[x,h,ZC+z+w*k*.5],[x+.06*k+.01,h,ZC+z],[x,h,ZC+z-w*k*.5]]),'fusion',{ink:false,ang:90});}
  const X=[26.55,28.0],Z=[ZC-1.6,ZC+1.6],L=(y,k)=>rectY(y,X[0]+k,X[1]-k,Z[0]+k,Z[1]-k,.3);boucles([L(0,0),L(.24,0),L(.3,.06),L(.3,.16),L(.24,.2),L(.12,.2)],['nervure','arete','arete','nervure','braise'],[0,1,0]);face(L(.17,.2),[0,1,0],'fusion');};

 /* ---------- murs latéraux ---------- */
 const murLateral=()=>{for(let k=-3;k<=3;k++)enZ(k*12,nervMur);for(let k=-3;k<3;k++)enZ(k*12+6,baieFenetre);deuxZ(traveePleine);
  // rail du pont roulant
  const p=[[-.42,16.35],[.42,16.35],[.42,16.6],[.14,16.72],[.14,17.35],[.42,17.47],[.42,17.8],[-.42,17.8],[-.42,17.47],[-.14,17.35],[-.14,16.72],[-.42,16.6]];m.loft([-47.4,47.4].map(z=>p.map(([x,y])=>[X_RAIL+x,y,z])),'acier',{ink:false});
  for(let k=-3;k<=3;k++)pav([X_RAIL-.5,16.3,k*12-.3],[X_RAIL+.5,17.55,k*12+.3],.06,'nervure');for(const s of[1,-1])pav([X_RAIL-.5,16.3,s*47.55-.35],[X_RAIL+.5,18.9,s*47.55+.05],.08,'jaune',{ax:1});};
 m.part('mur_gauche');murLateral();m.part('mur_droit');miroirX(murLateral);

 /* ---------- plafond ---------- */
 m.part('toit');for(let k=-3;k<=3;k++)enZ(k*12,nervToit);
 const nPan=norm([-1,-1,0]),pan=(t,z,h=0)=>[32-4*t+nPan[0]*h,20+4*t+nPan[1]*h,z];
 const baieToit=(z0,z1,cen)=>{const c=(z0+z1)/2;face([[-28.05,23.95,z0-1.2],[28.05,23.95,z0-1.2],[28.05,23.95,z1+1.2],[-28.05,23.95,z1+1.2]],[0,-1,0],'sombre');
  const bas=(x0,x1,a,b,h,ton='plafond',ch=.05)=>plaque(rectY(23.95,x0,x1,a,b),[0,-1,0],h,ch,ton);
  deuxX(()=>{face([pan(0,z0-1.2,.04),pan(0,z1+1.2,.04),pan(1,z1+1.2,.04),pan(1,z0-1.2,.04)],nPan,'sombre');const w=(z1-z0)/3,pp=(t0,t1,a,b,h,ton='mur')=>plaque([pan(t0,a),pan(t0,b),pan(t1,b),pan(t1,a)],nPan,h,.05,ton);
   for(let i=0;i<3;i++)pp(.05,.78,z0+i*w+(i?J:0),z0+(i+1)*w-(i<2?J:0),.36);
   // réglette lumineuse en haut du pan coupé, grilles de part et d'autre
   pp(.8,.98,c-2.9,c+2.9,.3,'sombre');{const q=(t,z,h)=>pan(t,z,h);plaque([q(.84,c-2.5,.3),q(.84,c+2.5,.3),q(.94,c+2.5,.3),q(.94,c-2.5,.3)],nPan,.12,0,'nervure');plaque([q(.85,c-2.4,.41),q(.85,c+2.4,.41),q(.93,c+2.4,.41),q(.93,c-2.4,.41)],nPan,.03,0,'lumiere');}
   for(const [a,b] of[[z0,c-3],[c+3,z1]])for(const t of[.81,.87,.93])pp(t,t+.035,a+.1,b-.1,.28,'nervure');
   // trames du plafond
   for(let i=0;i<7;i++)pav([6.75+i*.66,23.35,z0+.15],[7.05+i*.66,23.95,z1-.15],.04,'plafond');pav([6.6,23.55,c-.18],[11.2,23.95,c+.18],.04,'nervure');
   bas(11.45,15.9,z0+.1,c-J,.4);bas(11.45,15.9,c+J,z1-.1,.4);bas(12.3,15.05,z0+.8,c-.8,.5,'nervure');bas(12.3,15.05,c+.8,z1-.8,.5,'nervure');
   pav([16.35,22.9,z0],[18.1,23.95,z1],.12,'plafond');for(const z of[z0+.9,c,z1-.9])pav([16.25,22.8,z-.12],[18.2,23.95,z+.12],.04,'nervure');for(const x of[18.75,19.45,20.15])m.cyl([x,23.45,z0],[x,23.45,z1],.2,8,'acier',{ink:false,b:.01});pav([18.4,23.2,c-.1],[20.5,23.95,c+.1],.03,'nervure');
   bas(23.3,27.7,z0+.1,c-J,.35);bas(23.3,27.7,c+J,z1-.1,.35);
   // verrière centrale
   if(cen){bas(.06,6.3,z0+.1,c-3,.35);bas(.06,6.3,c+3,z1-.1,.35);}else{bas(.06,3.1,z0+.1,z1-.1,.35);for(let i=0;i<5;i++)pav([3.45+i*.6,23.45,z0+.15],[3.72+i*.6,23.95,z1-.15],.04,'plafond');}});
  if(cen){const L=(y,a,b)=>rectY(y,-a,a,c-b,c+b);boucles([L(23.95,6.25,2.95),L(23.3,6.25,2.95),L(23.22,6.17,2.87),L(23.22,5.95,2.65),L(23.85,5.6,2.3)],['nervure','arete','arete','cadre'],[0,-1,0]);face(L(23.8,5.62,2.32),[0,-1,0],'lumiere');for(const x of[-1.9,1.9])pav([x-.08,23.6,c-2.32],[x+.08,23.86,c+2.32],.02,'cadre');}};
 for(let k=-4;k<4;k++){const a=k*12+HW+.03,b=k*12+12-HW-.03;baieToit(k===-4?-47.55:a,k===3?47.55:b,k>=-2&&k<=1);}
 // longerons suspendus sous les portiques
 deuxX(()=>m.loft([-47.7,47.7].map(z=>[[22.95,24],[22.62,22.3],[22.5,22.12],[21.5,22.12],[21.38,22.3],[21.05,24]].map(([x,y])=>[x,y,z])),(i,j)=>j===2?'arete':'nervure',{ink:false}));
 // peau extérieure du toit
 {const C=[[33.3,20.4],[28.55,25.3],[-28.55,25.3],[-33.3,20.4]],z=49.3;for(let i=0;i<3;i++){const a=C[i],b=C[i+1];face([[...a,-z],[...a,z],[...b,z],[...b,-z]],[b[1]-a[1]>0?1:b[1]<a[1]?-1:0,1,0],'coque');}
  for(let k=-3;k<=3;k++)deuxX(()=>{prismeZ([[33.3,20.2],[33.75,20.4],[28.75,25.6],[0,25.6],[0,25.3],[28.55,25.3]],k*12-1.1,k*12+1.1,.1,'coque');});}

 /* ---------- sol ---------- */
 m.part('sol');for(const [a,b,c,d] of[[-32,32,-48,-36],[-32,32,36,48],[-21.7,21.7,-36,36],[24.3,32,-36,36],[-32,-24.3,-36,36]])face(rectY(-.09,a,b,c,d),[0,1,0],'sombre');face(rectY(-1.3,-33.3,33.3,-49.3,49.3),[0,-1,0],'coque');
 for(const s of[1,-1]){face([[s*33.3,-1.3,-49.3],[s*33.3,-1.3,49.3],[s*33.3,-1.29,49.3],[s*33.3,-1.29,-49.3]],[s,0,0],'coque');}
 const XC=[0,6,12,18];const dalle=(x0,x1,z0,z1)=>plaque(rectY(-.1,Math.min(x0,x1)+.03,Math.max(x0,x1)-.03,z0+.03,z1-.03),[0,1,0],.1,.035,'sol');
 const CB=1.3; // demi-largeur du caniveau
 for(let r=-8;r<8;r++){const z=r*6,can=z>=-36&&z<36,cols=[...XC,...(can?[[18,X_CANAL-CB],[X_CANAL+CB,30],[30,32]]:[[18,24],[24,30],[30,32]])];for(const s of[1,-1]){for(const c of cols){const [a,b]=Array.isArray(c)?c:[c,c+6];if(!Array.isArray(c)&&c===18)continue;dalle(s*a,s*b,z,z+6);}}}
 // caniveaux de métal en fusion
 deuxX(()=>{const xa=X_CANAL-CB,xb=X_CANAL+CB,L=(y,k)=>rectY(y,xa+k,xb-k,-36+k,36-k);boucles([L(-.1,.03),L(.05,.03),L(.08,.07),L(.08,.36),L(.02,.42),L(-.22,.44)],['nervure','arete','acier','arete','braise'],[0,1,0]);face(L(-.2,.44),[0,1,0],'lave');for(let k=-5;k<=5;k++)pav([xa+.3,-.24,k*6-.13],[xb-.3,.05,k*6+.13],.04,'nervure',{ax:0});
  pav([xa-.1,-2.1,-36.3],[xb+.1,-1.3,36.3],.1,'coque');});
 // tracés : rubans posés sur les dalles
 const ruban=(P,w,y,ton,ferme=true)=>{const n=P.length,c=P.map(([x,z])=>[x,y,z]),q=ferme?null:0;const O=d=>P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],u=norm([p[0]-a[0],0,p[1]-a[1]]),v=norm([b[0]-p[0],0,b[1]-p[1]]);let nx=[u[2]+v[2],0,-(u[0]+v[0])];const k=d/(1+dot(u,v));return[p[0]+nx[0]*k,y,p[1]+nx[2]*k];});const A=O(w/2),B=O(-w/2),T=[];for(let i=0;i<n;i++){const j=(i+1)%n;T.push([A[i],A[j],B[j],ton],[A[i],B[j],B[i],ton]);}const up=cross(sub(T[0][1],T[0][0]),sub(T[0][2],T[0][0]))[1]>0;m.push(up?T:T.map(([a,b,c,k])=>[a,c,b,k]));};
 const piste=(x,z,c)=>[[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c],[-x+c,z]];
 ruban(piste(19.8,31,5.5),.95,.012,'nervure');ruban(piste(19.8,31,5.5),.42,.026,'lueur');
 const cercle=r=>Array.from({length:96},(_,i)=>{const a=i/96*2*Math.PI;return[Math.cos(a)*r,Math.sin(a)*r];});ruban(cercle(15.8),.8,.012,'nervure');ruban(cercle(15.8),.36,.026,'lueur');
 ruban(piste(20.85,32.05,5.94),.16,.012,'gris');
 const trait=(x0,x1,z0,z1,ton)=>face(rectY(.012,x0,x1,z0,z1),[0,1,0],ton);
 deuxX(()=>{for(let z=-36;z<36;z+=4){trait(24.75,24.9,z+.4,z+3.2,'ambre');trait(21.18,21.33,z+.4,z+3.2,'ambre');}for(let z=-45;z<45;z+=6)trait(26.75,26.93,z+.3,z+4.8,'gris');deuxZ(()=>{trait(21,26.75,36.9,37.05,'gris');trait(21.7,24.3,36.45,36.62,'ambre');});});
 deuxX(()=>{for(let i=0;i<4;i++)trait(2+i*4.2,4.8+i*4.2,-40.1,-39.92,'gris');});

 /* ---------- façade : portail ouvert sur l'espace ---------- */
 m.part('facade');const zF=48,OUV=(d,z)=>{const x=20+d,h=16+d,c=3+d*.42;return[[x-c,0,z],[x,c,z],[x,h-c,z],[x-c,h,z],[c-x,h,z],[-x,h-c,z],[-x,c,z],[c-x,0,z]];},CON=(z,d=0)=>[[32+d,-d,z],[32+d,3,z],[32+d,20+d*.42,z],[28+d*.42,24+d,z],[-28-d*.42,24+d,z],[-32-d,20+d*.42,z],[-32-d,3,z],[-32-d,-d,z]],Nf=[0,0,-1];
 boucles([CON(zF-.05),OUV(1.7,zF-.05)],'sombre',Nf);
 // encadrement mouluré et filet lumineux
 boucles([OUV(1.9,zF-.05),OUV(1.9,zF-.75),OUV(1.78,zF-.87),OUV(1.15,zF-.87),OUV(1.05,zF-.6),OUV(.62,zF-.6)],['nervure','arete','mur','arete','nervure'],Nf);
 boucles([OUV(.62,zF-.6),OUV(.55,zF-.5),OUV(.12,zF-.4),OUV(0,zF-.4)],['sombre','lueur','arete'],Nf);
 boucles([OUV(0,zF-.4),OUV(0,zF+1.3)],'nervure',Nf);boucles([OUV(0,zF+1.3),CON(zF+1.3,1.3)],'coque',[0,0,1]);
 // seuil : filet lumineux au ras du sol
 pav([-17,-.1,47.45],[17,.05,48.2],.03,'nervure',{ax:0});face(rectY(.062,-17,17,47.62,47.94),[0,1,0],'lueur');face(rectY(-.02,-20,20,48,49.3),[0,1,0],'nervure');
 const tF=(C,h=.4,ton='mur',ch=.06)=>plaque(C.map(([x,y])=>[x,y,zF-.05]),Nf,h,ch,ton);
 deuxX(()=>{
  // panneaux contreventés
  const X0=25.05,X1=31.55;for(const [y0,y1] of[[.35,9.4],[10,19.3]]){tF([[X0,y0],[X1,y0],[X1,y1],[X0,y1]],.12,'mur',.03);const cx=(X0+X1)/2,cy=(y0+y1)/2,z=zF-.3;bar([X0+.1,y0+.1,z],[X1-.1,y1-.1,z],.42,.26,'nervure',{up:[0,0,1]});bar([X0+.1,y1-.1,z],[X1-.1,y0+.1,z],.42,.25,'nervure',{up:[0,0,1]});plaque([[cx-.7,cy,z-.1],[cx,cy-.7,z-.1],[cx+.7,cy,z-.1],[cx,cy+.7,z-.1]],Nf,.12,.04,'arete');}
  for(const y of[0,9.4,19.3])pav([X0-.1,y,zF-.5],[32,y+(y?.6:.35),zF-.04],.06,'nervure',{ax:0});tF([[X0,20],[31.7,20],[28.1,23.6],[X0,23.6]],.3);
  pav([24.1,0,zF-.75],[25.0,23.9,zF-.04],.1,'nervure',{ax:1});pav([24.35,.6,zF-.82],[24.75,18,zF-.7],.03,'mur',{ax:1});
  // tôles autour du portail
  tF([[22.05,.1],[24,.1],[24,7.6],[22.05,7.6],[22.05,4]].slice(0,4));tF([[22.05,7.7],[24,7.7],[24,15],[22.05,15]]);tF([[20.6,.1],[21.95,.1],[21.95,1.5]],.3);tF([[19.6,18.2],[22.05,15.75],[24,15.1],[24,23.6],[19.6,23.6]]);
  tF([[14.3,18.02],[19.5,18.02],[19.5,23.6],[14.3,23.6]]);tF([[11.6,18.02],[14.2,18.02],[14.2,23.6],[11.6,23.6]]);tF([[9.3,18.02],[11.5,18.02],[11.5,23.6],[8.3,23.6],[8.3,20.4]].slice(0,5));
 });
 // caisson du volet, au-dessus du portail
 prismeZ([[9.0,18.02],[7.7,20.6],[7.7,23.9],[-7.7,23.9],[-7.7,20.6],[-9.0,18.02]],zF-1.5,zF-.04,.14,'nervure');{const H=(k,z)=>[[7-k,21.4],[6.3-k,22.2-k],[-6.3+k,22.2-k],[-7+k,21.4],[-6.3+k,20.6+k],[6.3-k,20.6+k]].map(([x,y])=>[x,y,z]);boucles([H(-.15,zF-1.5),H(-.15,zF-1.62),H(0,zF-1.62),H(.08,zF-1.4)],['arete','arete','sombre'],Nf);face(H(.08,zF-1.42),Nf,'sombre');for(let i=0;i<4;i++)pav([-6.1,20.78+i*.34,zF-1.58],[6.1,20.9+i*.34,zF-1.42],.02,'mur',{ax:0});}
 for(const x of[-4.6,0,4.6])plaque(rectZ(zF-1.5,x-1.9,x+1.9,18.5,20.1,.25),Nf,.08,.05,'mur');
 m.part('champ_energie');face(OUV(0,zF+.35),Nf,'champ');

 /* ---------- mur du fond ---------- */
 m.part('fond');avec(p=>[p[0],p[1],-p[2]],1,()=>{ // construit côté +Z puis retourné
  const tz=zF-.05,P=(C,h=.4,ton='mur',ch=.06)=>plaque(C.map(([x,y])=>[x,y,tz]),Nf,h,ch,ton),R=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  face([[32,-.05],[32,20],[28,24],[-28,24],[-32,20],[-32,-.05]].map(([x,y])=>[x,y,tz]),Nf,'sombre');face([[33.3,-1.3],[33.3,20.4],[28.55,25.3],[-28.55,25.3],[-33.3,20.4],[-33.3,-1.3]].map(([x,y])=>[x,y,zF+1.3]),[0,0,1],'coque');
  deuxX(()=>{
   // piliers
   pav([17.0,0,tz-1.0],[19.6,23.95,tz],.14,'nervure',{ax:1});plaque(rectZ(tz-1,17.55,19.05,2.9,20.4),Nf,.02,0,'sombre');for(const [a,b] of[[3,8.7],[8.85,14.5],[14.65,20.3]])plaque(rectZ(tz-1,17.65,18.95,a,b),Nf,.12,.05,'mur');plaque(rectZ(tz-1,17.1,19.5,.1,2.7),Nf,.2,.1,'arete');plaque(rectZ(tz-1,17.1,19.5,20.6,22.3),Nf,.2,.1,'arete');
   // travées latérales
   P(R(19.75,21.2,1.9,23.6));P(R(21.3,31.55,1.9,10.3));P(R(21.3,31.55,10.45,12.6),.32,'nervure');P([[21.3,12.75],[31.55,12.75],[31.55,20.1],[28.1,23.6],[21.3,23.6]]);
   plaque([[25.2,13.3],[31.1,13.3],[31.1,19.7],[27.9,19.7],[25.2,17]].map(([x,y])=>[x,y,tz-.4]),Nf,.07,.05,'mur');
   pav([19.7,.0,tz-.55],[31.9,1.75,tz],.08,'nervure',{ax:0});
   // grille de ventilation
   plaque(rectZ(tz-.4,22.15,24.45,1.98,4.25),Nf,.12,.04,'arete');plaque(rectZ(tz-.52,22.35,24.25,2.18,4.05),Nf,.01,0,'sombre');for(let i=0;i<5;i++)pav([22.35,2.28+i*.37,tz-.6],[24.25,2.42+i*.37,tz-.5],.02,'nervure',{ax:0});pav([23.24,2.18,tz-.62],[23.36,4.05,tz-.5],.02,'nervure',{ax:1});
   // tôles centrales basses, avec niche des portes de service
   P(R(6.45,9.3,1.9,12.3));P(R(9.4,12.6,6.35,12.3));P(R(12.7,16.9,1.9,12.3));plaque(rectZ(tz-.4,13.3,16.3,2.6,11.6,.3),Nf,.07,.05,'mur');pav([6.4,0,tz-.55],[9.3,1.75,tz],.08,'nervure',{ax:0});pav([12.7,0,tz-.55],[17,1.75,tz],.08,'nervure',{ax:0});
   P(R(11.05,16.9,12.45,23.6));P(R(5.65,10.95,12.45,14.75));P(R(5.65,10.95,20.75,23.6));P(R(.05,5.55,12.45,14.75));P(R(.05,5.55,20.75,23.6));
   // porte de service : encadrement 3,2 x 6 m, vantail à l'échelle humaine
   const E=(d,z)=>[[12.6+d,0],[12.6+d,5.6+d*.6],[12.1+d*.6,6.1+d],[9.9-d*.6,6.1+d],[9.4-d,5.6+d*.6],[9.4-d,0]].map(([x,y])=>[x,y,z]);boucles([E(.12,tz-.36),E(.12,tz-.62),E(.04,tz-.68),E(-.22,tz-.68),E(-.28,tz-.1)],['arete','arete','arete','nervure'],Nf);face(E(-.28,tz-.08),Nf,'sombre');
   plaque(rectZ(tz-.08,9.95,12.05,.12,3.2,.18),Nf,.16,.05,'four');plaque(rectZ(tz-.24,10.2,11.8,.4,1.5,.12),Nf,.05,.03,'four');m.cyl([11,2.45,tz-.2],[11,2.45,tz-.3],.3,16,'acier',{ink:false,b:.02});m.cyl([11,2.45,tz-.28],[11,2.45,tz-.32],.22,16,'vitre',{ink:false,b:.01});pav([11.68,1.15,tz-.36],[11.78,1.65,tz-.24],.02,'cadre',{ax:1});
   plaque(rectZ(tz-.08,9.95,12.05,3.4,5.6,.2),Nf,.14,.05,'nervure');for(let i=0;i<4;i++)pav([10.25,3.75+i*.42,tz-.3],[11.75,3.9+i*.42,tz-.2],.02,'mur',{ax:0});
   pav([10.35,6.62,tz-.66],[11.65,7.0,tz-.4],.05,'nervure',{ax:0});plaque(rectZ(tz-.66,10.45,11.55,6.7,6.92),Nf,.02,0,'lueur');
  });
  // sas de fret : cadre octogonal, vantail en X
  const S=(d,z)=>{const x=5+d,h=9.5+d,c=1.3+d*.42;return[[x,0],[x,h-c],[x-c,h],[c-x,h],[-x,h-c],[-x,0]].map(([a,b])=>[a,b,z]);};boucles([S(1.3,tz-.3),S(1.3,tz-.85),S(1.15,tz-1.0),S(.45,tz-1.0),S(.3,tz-.8),S(0,tz-.3)],['nervure','arete','mur','arete','sombre'],Nf);
  const V=(k,z)=>{const c=1.25;return[[5-k,.05+k+c],[5-k,9.45-k-c],[5-k-c,9.45-k],[k+c-5,9.45-k],[k-5,9.45-k-c],[k-5,.05+k+c],[k+c-5,.05+k],[5-k-c,.05+k]].map(([a,b])=>[a,b,z]);};face(S(0,tz-.28),Nf,'sombre');boucles([V(.12,tz-.3),V(.12,tz-.5),V(.2,tz-.56),V(.75,tz-.56),V(.85,tz-.44)],['four','arete','four','arete'],Nf);face(V(.85,tz-.42),Nf,'four');
  for(const [a,b] of[[[-3.95,1.0],[-.55,4.2]],[[3.95,1.0],[.55,4.2]],[[-3.95,8.5],[-.55,5.3]],[[3.95,8.5],[.55,5.3]]])bar([...a,tz-.5],[...b,tz-.5],.42,.22,'arete',{up:[0,0,1]});for(const [a,b] of[[1,4],[5.5,8.6]])pav([-.17,a,tz-.6],[.17,b,tz-.42],.04,'arete',{ax:1});
  plaque([[1,4.75],[.7,4.05],[0,3.75],[-.7,4.05],[-1,4.75],[-.7,5.45],[0,5.75],[.7,5.45]].map(([x,y])=>[x,y,tz-.44]),Nf,.3,.1,'four');plaque(rectZ(tz-.74,-.42,.42,4.33,5.17,.12),Nf,.06,.03,'arete');
  deuxX(()=>{P(R(.05,6.35,11.0,12.3));});pav([-1.75,11.35,tz-.75],[1.75,12.0,tz-.4],.06,'nervure',{ax:0});plaque(rectZ(tz-.75,-1.55,1.55,11.48,11.87),Nf,.03,0,'lueur');
  // baie de la salle de contrôle
  const B=(d,z)=>rectZ(z,-10.7-d,10.7+d,15.85-d,19.75+d,.8+d*.42);boucles([B(.8,tz),B(.8,tz-.45)],'mur',Nf);boucles([B(.55,tz-.4),B(.55,tz-.72),B(.45,tz-.8),B(.12,tz-.8),B(0,tz-.62),B(0,tz-.2)],['nervure','arete','arete','cadre','cadre'],Nf);face(B(0,tz-.2),Nf,'vitre');for(const x of[-6.4,-2.15,2.15,6.4])pav([x-.09,15.85,tz-.5],[x+.09,19.75,tz-.2],.03,'cadre',{ax:1});
 });

 /* ---------- pont roulant (pièces mobiles) ---------- */
 const zP=opt.pont??18;m.part('pont_roulant',[0,Y_RAIL,zP],{note:'glisse en Z, de -40 à +40'});enZ(zP,()=>{
  for(const z of[-2.05,2.05]){const C=[[27.5,20],[27.5,18.7],[23.2,17.75],[-23.2,17.75],[-27.5,18.7],[-27.5,20]];prismeZ(C,z-.3,z+.3,.03,'jaune');
   for(const [a,b] of[[[-27.5,20.02],[27.5,20.02]],[[-23.2,17.73],[23.2,17.73]],[[23.2,17.73],[27.5,18.68]],[[-23.2,17.73],[-27.5,18.68]]])bar([a[0],a[1],z],[b[0],b[1],z],.95,.12,'jaune',{up:[0,1,0]});
   for(let x=-21;x<=21;x+=6)for(const s of[1,-1])pav([x-.05,17.78,z+s*.28],[x+.05,19.96,z+s*.44],.01,'jaune',{ax:1});m.bar([-26.5,20.14,z],[26.5,20.14,z],.16,.14,'acier',{ink:false,up:[0,1,0]});}
  deuxX(()=>{pav([X_RAIL-.48,18.1,-3.3],[X_RAIL+.42,18.95,3.3],.12,'jaune');for(const z of[-2.05,2.05])pav([26.6,18.8,z-.5],[28.3,20.05,z+.5],.08,'jaune');for(const z of[-2.7,2.7]){m.cyl([X_RAIL-.62,18.24,z],[X_RAIL-.2,18.24,z],.44,18,'nervure',{ink:false,b:.05});pav([X_RAIL-.7,18.3,z-.28],[X_RAIL-.45,18.8,z+.28],.04,'nervure');}for(const s of[1,-1])m.cyl([X_RAIL,18.45,s*3.3],[X_RAIL,18.45,s*3.62],.18,10,'sombre',{ink:false});});});
 const xT=-2;m.part('chariot',[xT,20.2,zP],{note:'glisse en X, de -19 à +19'});avec(p=>[p[0]+xT,p[1],p[2]+zP],0,()=>{
  pav([-2.3,20.32,-2.6],[2.3,20.62,2.6],.06,'nervure');for(const x of[-1.7,1.7])for(const z of[-2.05,2.05])m.cyl([x,20.4,z-.15],[x,20.4,z+.15],.22,14,'acier',{ink:false});
  m.cyl([-1.5,21.12,-.55],[1.2,21.12,-.55],.42,20,'acier',{ink:false,b:.05});for(const x of[-1.55,1.15])m.cyl([x,21.12,-.55],[x+.12,21.12,-.55],.56,20,'nervure',{ink:false,b:.02});pav([1.3,20.6,-1.05],[2.15,21.65,-.05],.08,'jaune');pav([-1.9,20.6,.45],[-.2,21.5,1.9],.1,'jaune');m.cyl([.1,21,1.2],[1.7,21,1.2],.36,16,'nervure',{ink:false,b:.05});for(const x of[.5,.8,1.1,1.4])m.cyl([x,21,1.2],[x+.06,21,1.2],.42,16,'nervure',{ink:false,b:.01});
  for(const x of[-.55,-.2,.2,.55])m.cyl([x,14.9,-.15],[x,21.0,-.15],.035,6,'sombre',{ink:false,b:.001});
  // moufle et crochet
  prismeZ([[-.62,14.95],[.62,14.95],[.72,14.4],[.45,13.85],[-.45,13.85],[-.72,14.4]],-.42,.12,.08,'jaune');m.cyl([0,14.45,-.55],[0,14.45,.25],.3,14,'nervure',{ink:false,b:.04});m.cyl([0,13.5,-.15],[0,13.9,-.15],.14,12,'acier',{ink:false});
  m.tube([[0,13.55,-.15],[0,13.3,-.15],[.26,13.08,-.15],[.3,12.8,-.15],[.05,12.58,-.15],[-.24,12.68,-.15],[-.32,12.95,-.15]],t=>.105*(1.15-.55*t*t),'acier',{n:8,m:16,ink:false,ang:90});});
 m.part('body');return m;};
def.tons.braise={c:'#ff6a14',e:2.2};
