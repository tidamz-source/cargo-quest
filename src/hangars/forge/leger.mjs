// Hangar « Forge » — 1 unité = 1 m, origine au centre du sol, X largeur (-32..32), Y haut (0..24), Z longueur (-48..48), portail à Z +48
import {Model} from './SKILL/scripts/kit.mjs';
export const def={id:'hangar-forge',nom:'Hangar de forge',sous:'64 × 96 × 24 m',unite:'m',cible:{l:66.6,L:98.6,H:26.6},
 tons:{mur:{c:'#8c8078',r:.58,m:.15},nervure:{c:'#756a63',r:.55,m:.2},arete:{c:'#a39489',r:.42,m:.3},sombre:{c:'#2b2623',r:.7,m:.1},coque:{c:'#4a4541',r:.6,m:.2},
  plafond:{c:'#6a615a',r:.62,m:.15},sol:{c:'#86827e',r:.4,m:.1},cadre:{c:'#b9b0a4',r:.4,m:.3},jaune:{c:'#c98a22',r:.45,m:.05},acier:{c:'#8b8178',r:.35,m:.5},four:{c:'#7c6d63',r:.5,m:.25},
  gris:{c:'#a39e96',r:.6},ambre:{c:'#c8912c',r:.6},verre:{c:'#9fb8c8',r:.04,a:.1,cc:1},vitre:{c:'#1c2830',r:.06,m:.2,cc:1},
  lave:{c:'#ff7a1a',e:7},fusion:{c:'#ff9a2e',e:9},lueur:{c:'#ff9440',e:7},lumiere:{c:'#e6efff',e:9},champ:{c:'#ff8a3a',r:.3,a:.06}},
 reglables:[['mur','Tôles']],lissage:32,fond:'nuit'};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},mad=(a,b,k)=>a.map((v,i)=>v+b[i]*k),lerp=(a,b,t)=>a+(b-a)*t;
export const Y_RAIL=17.8, X_CANAL=23, X_RAIL=28;
def.tons.braise={c:'#ff6a14',e:2.2};
// Version de jeu : moins de 10 000 triangles. Les détails fins (joints, grilles, gorges, boulons) sont transférés en textures depuis hangar.mjs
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


 // grille de points R[i][j] -> quadrilatères ; dir : vecteur ou fonction (point) -> vecteur, sens des faces
 const grille=(R,tons,dir,o={})=>{const T=[],k=R[0].length,n=o.ferme?k:k-1;for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const q=(j+1)%k,a=R[i][j],b=R[i][q],c=R[i+1][q],d=R[i+1][j],t=Array.isArray(tons)?tons[j%tons.length]:tons;if(!t)continue;T.push([a,b,c,t],[a,c,d,t]);}
  let s=0;const f=typeof dir==='function'?dir:()=>dir;for(const t of T){const mid=t[0].map((v,i)=>(v+t[1][i]+t[2][i])/3);s+=dot(cross(sub(t[1],t[0]),sub(t[2],t[0])),f(mid));}m.push((s<0?T.map(([a,b,c,k])=>[a,c,b,k]):T).filter(t=>Math.hypot(...cross(sub(t[1],t[0]),sub(t[2],t[0])))>1e-7),o.ang>40?'+':'');};
 const profil=(P,z0,z1,tons,dir,o)=>grille([z0,z1].map(z=>P.map(([x,y])=>[x,y,z])),tons,dir,o); // profil (X,Y) tiré en Z
 // boîte : ne garde que les faces utiles, f parmi xXyYzZ (minuscule = côté négatif)
 const boite=([x0,y0,z0],[x1,y1,z1],ton,f='xXyYzZ')=>{const q={x:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],X:[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],y:[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],Y:[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],z:[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],Z:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]},N={x:[-1,0,0],X:[1,0,0],y:[0,-1,0],Y:[0,1,0],z:[0,0,-1],Z:[0,0,1]};for(const c of f)face(q[c],N[c],ton);};
 // cylindre droit à n pans, bouts au choix
 const rond=(a,b,r,n,ton,bouts='ab')=>{const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),v=cross(d,u),C=p=>Array.from({length:n},(_,i)=>{const w=(i+.5)/n*2*Math.PI;return p.map((q,j)=>q+(u[j]*Math.cos(w)+v[j]*Math.sin(w))*r);}),A=C(a),B=C(b);grille([A,B],ton,p=>{const w=sub(p,a),h=dot(w,d);return sub(w,d.map(q=>q*h));},{ferme:1,ang:n>5?62:30});if(bouts.includes('a'))face(A,d.map(q=>-q),ton);if(bouts.includes('b'))face(B,d,ton);};
 // barre plate devant un mur : face avant (z0) et deux chants jusqu'à z1
 const lame=([x0,y0],[x1,y1],w,z0,z1,ton)=>{const d=norm([x1-x0,y1-y0,0]),p=[-d[1]*w/2,d[0]*w/2],s=k=>[[x0+p[0]*k,y0+p[1]*k],[x1+p[0]*k,y1+p[1]*k]],[a,b]=s(1),[c,e]=s(-1);grille([[a,z1],[a,z0],[c,z0],[c,z1]].map(([q,z],i)=>[[...q,z],[...(i<2?b:e),z]]),ton,[0,0,-1]);};
 const HW=1.15, IN=[[28.6,0],[28.6,.95],[30.2,3.1],[30.2,18.5],[26.3,22.4],[0,22.4]], OUT=[[32,0],[32,.95],[32,3.1],[32,20],[28,24],[0,24]];
 const decal=d=>IN.map((p,i)=>{const t=(a,b)=>norm([b[0]-a[0],b[1]-a[1],0]),A=i?t(IN[i-1],p):null,B=i<IN.length-1?t(p,IN[i+1]):null,nA=A&&[A[1],-A[0]],nB=B&&[B[1],-B[0]];if(i===0)return[p[0]+d,p[1]];if(!nB)return[p[0],p[1]+d];const k=d/(1+nA[0]*nB[0]+nA[1]*nB[1]);return[p[0]+(nA[0]+nB[0])*k,p[1]+(nA[1]+nB[1])*k];});
 const VIT=[[-2.2,14.1],[2.2,14.1],[4.1,6.2],[3.35,4.1],[-3.35,4.1],[-4.1,6.2]]; // (z,y) du vitrage
 const contour=(d,x)=>{const P=VIT.map(([z,y])=>[0,y,z]),n=newell(P);return retrait(P,n,-d).map(p=>[x,p[1],p[2]]);};
 const HB=4.86,ax=(x,y)=>p=>[x-p[0],y-p[1],0];

 /* ---------- nervures ---------- */
 const OL=[[31.7,0],[31.7,.95],[31.7,3.1],[31.75,19.95],[27.95,23.95],[0,23.95]],D0=decal(0),D1=decal(.22),D2=decal(.08);
 const coupe=[[-HW,OL],[-HW,D1],[-HW+.22,D0],[-.62,D0],[-.52,D2],[.52,D2],[.62,D0],[HW-.22,D0],[HW,D1],[HW,OL]],tonC=['nervure','arete','arete','arete','nervure','arete','arete','arete','nervure'],st=(i,s=1)=>coupe.map(([w,L])=>[s*L[i][0],L[i][1],w]);
 const nervMur=()=>{grille([0,1,2,3].map(i=>st(i)),tonC,ax(0,10));
  const C=[[30.35,16.35],[27.45,16.35],[27.45,15.85],[27.9,15.3],[30.35,13.5]];for(const s of[1,-1])face(C.map(([x,y])=>[x,y,s*.72]),[0,0,s],'arete');profil(C,-.72,.72,'arete',p=>[p[0]-29.6,p[1]-15.6,0]);};
 const nervToit=()=>grille([st(3),st(4),st(4,-1),st(3,-1)],tonC,ax(0,10));

 /* ---------- murs latéraux ---------- */
 const baie=()=>{const R=x=>[[20,-HB],[20,HB],[6.2,HB],[2.95,HB],[2.95,-HB],[6.2,-HB]].map(([y,z])=>[x,y,z]),X=[-1,0,0];
  boucles([R(31.58),contour(.62,31.58),contour(.6,31.36),contour(.36,31.34),contour(.28,31.76),contour(.14,31.8),contour(0,32.5)],['mur','nervure','arete','cadre','cadre','cadre'],X);face(contour(0,32.5),X,'verre');
  for(const z of[-1.32,1.32])boite([32.33,4.1,z-.12],[32.5,14.1,z+.12],'cadre','xzZ');
  profil([[29.48,0],[29.42,.5],[30.96,2.86],[31.6,2.98]],-HB,HB,['nervure','mur','nervure'],[-1,.5,0]);
  const E=x=>[[20.4,-6],[20.4,6],[6.2,6],[-1.3,6],[-1.3,-6],[6.2,-6]].map(([y,z])=>[x,y,z]);boucles([E(33.3),contour(.2,33.3),contour(0,32.52)],['coque','coque'],[1,0,0]);};
 const ZC=42.45,Zb=[37.13,47.6];
 const travee=()=>{const [a,b]=Zb;profil([[31.58,0],[31.58,9.65],[31.3,9.66],[31.3,10],[31.93,10],[31.93,11.9],[31.3,11.9],[31.3,12.2],[31.56,12.21],[31.56,20]],a,b,['mur','nervure','nervure','sombre','sombre','sombre','nervure','nervure','mur'],[-1,0,0]);
  for(const y of[10.5,11.35])profil([[31.72,y-.2],[31.42,y-.21],[31.3,y],[31.42,y+.21],[31.72,y+.2]],a,b,'acier',[-1,0,0],{ang:70});for(const z of[38.9,42.4,45.9])boite([31.2,10,z-.16],[31.93,11.9,z+.16],'nervure','xzZ');
  face([[33.3,-1.3,36],[33.3,-1.3,49.3],[33.3,20.4,49.3],[33.3,20.4,36]],[1,0,0],'coque');four();};
 const four=()=>{const cy=4.95,O=(t,r)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4,R=r/Math.cos(Math.PI/8);return[31.62-t,cy+Math.sin(a)*R,ZC+Math.cos(a)*R];}),N=[-1,0,0],rad=p=>[0,p[1]-cy,p[2]-ZC],f={ferme:1};
  grille([O(0,3.82),O(2.6,3.82),O(2.62,4.4),O(3.25,4.42)],'four',rad,f);grille([O(3.25,4.42),O(3.94,3.95)],'four',N,f);grille([O(3.94,3.95),O(3.84,3.5)],'arete',N,f);grille([O(3.84,3.5),O(3.05,3)],'four',N,f);
  grille([O(3.05,3),O(1.3,3)],'braise',p=>rad(p).map(v=>-v),f);face(O(1.3,3),N,'fusion');
  const B=[[ZC-3.5,0],[ZC-3.45,.35],[ZC-2.75,2.3],[ZC+2.75,2.3],[ZC+3.45,.35],[ZC+3.5,0]];face(B.map(([z,y])=>[29.1,y,z]),N,'nervure');grille([31.6,29.1].map(x=>B.map(([z,y])=>[x,y,z])),['nervure','nervure',null,'nervure','nervure'],rad);
  for(const s of[1,-1])m.tube([[30.3,5,ZC+s*3.6],[30.3,4.85,ZC+s*4.25],[30.3,4.3,ZC+s*4.5],[30.3,2.2,ZC+s*4.52],[30.3,0,ZC+s*4.52]],.57,'acier',{n:7,m:8,ink:false,plus:1,capA:null,capB:null});
  // bain qui déborde, filets, bac
  const S=[[30.3,2.32,1.56],[28.4,2.26,1.46],[27.7,1.86,1.2],[27.36,1.42,1.08],[27.23,.98,1]];grille(S.map(([x,y,w])=>[[x+.05,y-.16,ZC-w],[x,y,ZC-w],[x,y,ZC+w],[x+.05,y-.16,ZC+w]]),'fusion',[-.5,1,0]);
  for(const [z,w,y] of[[-.8,.36,.15],[-.4,.22,.7],[-.06,.32,.15],[.4,.3,.15],[.82,.28,.5]]){const r=(h,k)=>[[27.24-.07*k,h,ZC+z],[27.28,h,ZC+z+w*k*.5],[27.28,h,ZC+z-w*k*.5]];grille([r(1.08,1),r(lerp(y,1.08,.45),.5),r(y,y<.2?.7:.05)],'fusion',p=>[p[0]-27.27,0,p[2]-ZC-z],{ferme:1,ang:90});}
  const L=(y,k)=>rectY(y,26.55+k,28-k,ZC-1.6+k,ZC+1.6-k,.3);boucles([L(0,0),L(.28,.02),L(.28,.18),L(.17,.2)],['nervure','arete','nervure'],[0,1,0]);face(L(.18,.2),[0,1,0],'fusion');};
 const RAIL=[[-.42,16.35],[.42,16.35],[.42,16.6],[.14,16.72],[.14,17.35],[.42,17.47],[.42,17.8],[-.42,17.8],[-.42,17.47],[-.14,17.35],[-.14,16.72],[-.42,16.6]].map(([x,y])=>[x+X_RAIL,y]);
 const mur=()=>{for(let k=-3;k<=3;k++)enZ(k*12,nervMur);for(let k=-3;k<3;k++)enZ(k*12+6,baie);deuxZ(travee);profil(RAIL,-47.5,47.5,'acier',p=>[p[0]-X_RAIL,p[1]-17.08,0],{ferme:1});for(let k=-3;k<=3;k++)boite([X_RAIL-.5,16.3,k*12-.3],[X_RAIL+.5,17.55,k*12+.3],'nervure','xXzZ');for(const s of[1,-1])boite([X_RAIL-.5,16.3,s*47.52-.35],[X_RAIL+.5,18.9,s*47.52+.05],'jaune',s>0?'xXyYz':'xXyYZ');};
 m.part('mur_gauche');mur();m.part('mur_droit');miroirX(mur);

 /* ---------- plafond ---------- */
 m.part('toit');for(let k=-3;k<=3;k++)enZ(k*12,nervToit);const bas=[0,-1,0],nP=norm([-1,-1,0]),pan=(t,z,h)=>[32-4*t+nP[0]*h,20+4*t+nP[1]*h,z];
 const toit=(z0,z1,cen)=>{const c=(z0+z1)/2,lat=(x0,x1,y,ton='plafond')=>profil([[x0,23.95],[x0,y],[x1,y],[x1,23.95]],z0,z1,ton,bas);
  deuxX(()=>{face([pan(0,z0,.34),pan(0,z1,.34),pan(1,z1,.34),pan(1,z0,.34)],nP,'mur');plaque([pan(.84,c-2.5,.33),pan(.84,c+2.5,.33),pan(.94,c+2.5,.33),pan(.94,c-2.5,.33)],nP,.1,0,'nervure');face([pan(.85,c-2.4,.44),pan(.85,c+2.4,.44),pan(.93,c+2.4,.44),pan(.93,c-2.4,.44)],nP,'lumiere');
   const P=[[28.1,23.6],[20.6,23.6],[20.6,23.95],[18.15,23.95],[18.15,22.9],[16.3,22.9],[16.3,23.5],[11.35,23.5],[11.35,23.95]],t=['plafond','plafond','sombre','plafond','plafond','plafond','plafond','plafond','sombre'];
   if(cen)profil([...P,[6.25,23.95]],z0,z1,t,bas);else{profil([...P,[3.3,23.95],[3.3,23.6],[0,23.6]],z0,z1,[...t,'plafond','plafond'],bas);for(let i=0;i<5;i++)lat(3.45+i*.6,3.72+i*.6,23.45);}
   for(let i=0;i<7;i++)lat(6.75+i*.66,7.05+i*.66,23.35);for(const x of[18.75,19.45,20.15])profil([[x-.2,23.5],[x-.11,23.27],[x+.11,23.27],[x+.2,23.5]],z0,z1,'acier',bas,{ang:70});});
  if(cen){for(const [a,b] of[[z0,c-2.95],[c+2.95,z1]]){profil([[6.25,23.95],[6.25,23.6],[-6.25,23.6],[-6.25,23.95]],a,b,'plafond',bas);}
   const L=(y,a,b)=>rectY(y,-a,a,c-b,c+b);boucles([L(23.95,6.25,2.95),L(23.24,6.22,2.92),L(23.22,5.95,2.65),L(23.82,5.6,2.3)],['nervure','arete','cadre'],bas);face(L(23.8,5.62,2.32),bas,'lumiere');for(const x of[-1.9,1.9])profil([[x-.08,23.8],[x-.08,23.6],[x+.08,23.6],[x+.08,23.8]],c-2.32,c+2.32,'cadre',bas);}};
 for(let k=-4;k<4;k++)toit(k===-4?-47.6:k*12+HW-.02,k===3?47.6:k*12+12-HW+.02,k>=-2&&k<=1);
 deuxX(()=>profil([[22.95,23.95],[22.62,22.3],[22.5,22.12],[21.5,22.12],[21.38,22.3],[21.05,23.95]],-47.6,47.6,['nervure','arete','nervure','arete','nervure'],bas));
 {const C=[[33.3,20.4],[28.55,25.3],[-28.55,25.3],[-33.3,20.4]];profil(C,-49.3,49.3,'coque',[0,1,0]);}

 /* ---------- sol ---------- */
 m.part('sol');const haut=[0,1,0],CB=1.3;for(const [a,b,c,d] of[[-32,32,-48,-36],[-32,32,36,48],[-21.72,21.72,-36,36],[24.28,32,-36,36],[-32,-24.28,-36,36]])face(rectY(0,a,b,c,d),haut,'sol');face(rectY(-1.3,-33.3,33.3,-49.3,49.3),[0,-1,0],'coque');
 deuxX(()=>{const L=(y,k)=>rectY(y,X_CANAL-CB+k,X_CANAL+CB-k,-36+k,36-k);boucles([L(-.02,.0),L(.08,.05),L(.08,.38),L(-.2,.44)],['nervure','acier','braise'],haut);face(L(-.2,.44),haut,'lave');for(let k=-5;k<=5;k++){const z=k*6;grille([X_CANAL-CB+.3,X_CANAL+CB-.3].map(x=>[[x,-.2,z-.13],[x,.05,z-.13],[x,.05,z+.13],[x,-.2,z+.13]]),'nervure',haut);}});
 const ruban=(P,w,y,ton)=>{const n=P.length,O=d=>P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],u=norm([p[0]-a[0],0,p[1]-a[1]]),v=norm([b[0]-p[0],0,b[1]-p[1]]),k=d/(1+dot(u,v));return[p[0]+(u[2]+v[2])*k,y,p[1]-(u[0]+v[0])*k];});boucles([O(w/2),O(-w/2)],ton,haut);};
 const piste=(x,z,c)=>[[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c],[-x+c,z]],cercle=r=>Array.from({length:64},(_,i)=>{const a=i/64*2*Math.PI;return[Math.cos(a)*r,Math.sin(a)*r];});
 ruban(piste(19.8,31,5.5),.95,.012,'nervure');ruban(piste(19.8,31,5.5),.42,.026,'lueur');ruban(cercle(15.8),.8,.012,'nervure');ruban(cercle(15.8),.36,.026,'lueur');ruban(piste(20.85,32.05,5.94),.16,.012,'gris');
 const trait=(x0,x1,z0,z1,ton)=>face(rectY(.012,x0,x1,z0,z1),haut,ton);
 deuxX(()=>{for(let z=-36;z<36;z+=4){trait(24.75,24.9,z+.4,z+3.2,'ambre');trait(21.18,21.33,z+.4,z+3.2,'ambre');}for(let z=-45;z<45;z+=6)trait(26.75,26.93,z+.3,z+4.8,'gris');deuxZ(()=>{trait(21,26.75,36.9,37.05,'gris');trait(21.7,24.3,36.45,36.62,'ambre');});for(let i=0;i<4;i++)trait(2+i*4.2,4.8+i*4.2,-40.1,-39.92,'gris');});

 /* ---------- façade ---------- */
 m.part('facade');const zF=48,OUV=(d,z)=>{const x=20+d,h=16+d,c=3+d*.42;return[[x-c,0,z],[x,c,z],[x,h-c,z],[x-c,h,z],[c-x,h,z],[-x,h-c,z],[-x,c,z],[c-x,0,z]];},CON=(z,d=0)=>[[32+d,-d,z],[32+d,3,z],[32+d,20+d*.42,z],[28+d*.42,24+d,z],[-28-d*.42,24+d,z],[-32-d,20+d*.42,z],[-32-d,3,z],[-32-d,-d,z]],Nf=[0,0,-1];
 {const zm=zF-.45,C=[[25,0],[25,3],[25,13],[25,24],[-25,24],[-25,13],[-25,3],[-25,0]].map(([x,y])=>[x,y,zm]);boucles([C,OUV(1.9,zm)],'mur',Nf);
 boucles([OUV(1.9,zm),OUV(1.9,zF-.75),OUV(1.78,zF-.87),OUV(1.15,zF-.87),OUV(1.05,zF-.6),OUV(.6,zF-.55),OUV(.1,zF-.4),OUV(0,zF-.4),OUV(0,zF+1.3)],['nervure','arete','mur','arete','nervure','lueur','arete','nervure'],Nf);boucles([OUV(0,zF+1.3),CON(zF+1.3,1.3)],'coque',[0,0,1]);
 grille([[-17,17].map(x=>[x,0,47.45]),[-17,17].map(x=>[x,.05,47.47]),[-17,17].map(x=>[x,.05,48.2])],'nervure',[0,1,-.1]);face(rectY(.062,-17,17,47.62,47.94),haut,'lueur');face(rectY(-.02,-20,20,48,49.3),haut,'nervure');
 deuxX(()=>{face([[25,0],[32,0],[32,20],[28,24],[25,24]].map(([x,y])=>[x,y,zF-.17]),Nf,'mur');for(const [y0,y1] of[[.35,9.4],[10,19.3]]){lame([25.15,y0+.1],[31.45,y1-.1],.42,zF-.43,zF-.17,'nervure');lame([25.15,y1-.1],[31.45,y0+.1],.42,zF-.42,zF-.17,'nervure');const y=(y0+y1)/2;plaque([[27.6,y,zF-.4],[28.3,y-.7,zF-.4],[29,y,zF-.4],[28.3,y+.7,zF-.4]],Nf,.12,0,'arete');}
  for(const y of[0,9.4,19.3])boite([24.95,y,zF-.5],[32,y+(y?.6:.35),zF-.17],'nervure',y?'yYz':'Yz');boite([24.1,0,zF-.78],[25,23.9,zF-.17],'nervure','xXz');});
 const a=zF-1.5;face([[9,18.02,a],[7.7,20.6,a],[7.7,23.9,a],[-7.7,23.9,a],[-7.7,20.6,a],[-9,18.02,a]],Nf,'nervure');grille([[[9,18.02],[7.7,20.6],[7.7,23.9]]].flatMap(P=>[a,zm].map(z=>P.map(([x,y])=>[x,y,z]))),'nervure',[1,0,0]);miroirX(()=>grille([a,zm].map(z=>[[9,18.02,z],[7.7,20.6,z],[7.7,23.9,z]]),'nervure',[1,0,0]));face([[9,18.02,a],[-9,18.02,a],[-9,18.02,zm],[9,18.02,zm]],[0,-1,0],'nervure');}
 m.part('champ_energie');face(OUV(0,zF+.35),Nf,'champ');

 /* ---------- mur du fond ---------- */
 m.part('fond');avec(p=>[p[0],p[1],-p[2]],1,()=>{const z=zF-.45,tz=zF-.05;
  face([[32,0],[32,20],[28,24],[-28,24],[-32,20],[-32,0]].map(([x,y])=>[x,y,z]),Nf,'mur');face([[33.3,-1.3],[33.3,20.4],[28.55,25.3],[-28.55,25.3],[-33.3,20.4],[-33.3,-1.3]].map(([x,y])=>[x,y,zF+1.3]),[0,0,1],'coque');
  deuxX(()=>{boite([17,0,tz-1.1],[19.6,23.95,z],'nervure','xXz');for(const [a,b] of[[19.6,31.9],[12.72,17],[6.35,9.28]])boite([a,0,tz-.55],[b,1.75,z],'nervure','Yz');
   const E=(d,q)=>[[12.6+d,0],[12.6+d,5.6+d*.6],[12.1+d*.6,6.1+d],[9.9-d*.6,6.1+d],[9.4-d,5.6+d*.6],[9.4-d,0]].map(([x,y])=>[x,y,q]);boucles([E(.12,z),E(.1,tz-.66),E(-.22,tz-.68),E(-.26,z)],['arete','arete','nervure'],Nf);
   boite([10.35,6.62,tz-.66],[11.65,7,z],'nervure','xXyYz');face(rectZ(tz-.68,10.45,11.55,6.7,6.92),Nf,'lueur');});
  const S=(d,q)=>{const x=5+d,h=9.5+d,c=1.3+d*.42;return[[x,0],[x,h-c],[x-c,h],[c-x,h],[-x,h-c],[-x,0]].map(([a,b])=>[a,b,q]);};boucles([S(1.3,z),S(1.3,tz-.85),S(1.15,tz-1),S(.45,tz-1),S(.3,tz-.8),S(0,z)],['nervure','arete','mur','arete','sombre'],Nf);
  const V=(k,q)=>rectZ(q,-5+k,5-k,.05+k,9.45-k,1.25);boucles([V(.12,z),V(.14,tz-.56),V(.8,tz-.56),V(.85,tz-.43)],['four','four','arete'],Nf);face(V(.85,tz-.43),Nf,'four');
  for(const [a,b] of[[[-3.95,1],[-.55,4.2]],[[3.95,1],[.55,4.2]],[[-3.95,8.5],[-.55,5.3]],[[3.95,8.5],[.55,5.3]]])lame(a,b,.42,tz-.61,tz-.43,'arete');for(const [a,b] of[[1,4],[5.5,8.6]])lame([0,a],[0,b],.34,tz-.6,tz-.43,'arete');
  plaque([[1,4.75],[.7,4.05],[0,3.75],[-.7,4.05],[-1,4.75],[-.7,5.45],[0,5.75],[.7,5.45]].map(([x,y])=>[x,y,tz-.44]),Nf,.3,.1,'four');
  boite([-1.75,11.35,tz-.75],[1.75,12,z],'nervure','xXyYz');face(rectZ(tz-.77,-1.55,1.55,11.48,11.87),Nf,'lueur');
  const B=(d,q)=>rectZ(q,-10.7-d,10.7+d,15.85-d,19.75+d,.8+d*.42);boucles([B(.57,z),B(.55,tz-.72),B(.45,tz-.8),B(.12,tz-.8),B(0,z-.02)],['nervure','arete','arete','cadre'],Nf);face(B(0,z-.02),Nf,'vitre');for(const x of[-6.4,-2.15,2.15,6.4])boite([x-.09,15.85,tz-.55],[x+.09,19.75,z-.02],'cadre','xXz');});

 /* ---------- pont roulant ---------- */
 const zP=opt.pont??18;m.part('pont_roulant',[0,Y_RAIL,zP],{note:'glisse en Z, de -40 à +40'});enZ(zP,()=>{
  for(const z of[-2.05,2.05]){const C=[[27.5,20],[27.5,18.7],[23.2,17.75],[-23.2,17.75],[-27.5,18.7],[-27.5,20]];for(const s of[1,-1])face(C.map(([x,y])=>[x,y,z+s*.3]),[0,0,s],'jaune');
   const Q=[z-.475,z+.475];boite([-27.5,19.96,Q[0]],[27.5,20.08,Q[1]],'jaune','yYzZ');const F=[[27.5,18.68],[23.2,17.73],[-23.2,17.73],[-27.5,18.68]];grille(F.map(([x,y])=>[[x,y+.1,Q[0]],[x,y-.05,Q[0]],[x,y-.05,Q[1]],[x,y+.1,Q[1]]]),'jaune',[0,-1,0]);grille(F.map(([x,y])=>[[x,y+.1,Q[0]],[x,y+.1,Q[1]]]),'jaune',haut);}
  deuxX(()=>{boite([27.52,18.1,-3.3],[28.42,18.95,3.3],'jaune');for(const z of[-2.05,2.05])boite([26.6,18.8,z-.5],[28.3,20.05,z+.5],'jaune','xXyYzZ');for(const z of[-2.7,2.7])rond([X_RAIL-.62,18.24,z],[X_RAIL-.2,18.24,z],.44,10,'nervure','a');});});
 const xT=-2;m.part('chariot',[xT,20.2,zP],{note:'glisse en X, de -19 à +19'});avec(p=>[p[0]+xT,p[1],p[2]+zP],0,()=>{
  boite([-2.3,20.3,-2.6],[2.3,20.62,2.6],'nervure');rond([-1.5,21.12,-.55],[1.3,21.12,-.55],.45,8,'acier','a');boite([1.3,20.62,-1.05],[2.15,21.65,-.05],'jaune','xXYzZ');boite([-1.9,20.62,.45],[-.2,21.5,1.9],'jaune','xXYzZ');rond([-.2,21,1.2],[1.7,21,1.2],.4,8,'nervure','b');
  for(const x of[-.5,-.18,.18,.5])rond([x,14.9,-.15],[x,20.4,-.15],.035,3,'sombre','');
  const C=[[-.62,14.95],[.62,14.95],[.72,14.4],[.45,13.85],[-.45,13.85],[-.72,14.4]];for(const [z,s] of[[.12,1],[-.42,-1]])face(C.map(([x,y])=>[x,y,z]),[0,0,s],'jaune');profil(C,-.42,.12,'jaune',p=>[p[0],p[1]-14.4,0],{ferme:1});rond([0,14.45,-.55],[0,14.45,-.42],.3,8,'nervure','a');rond([0,14.45,.12],[0,14.45,.25],.3,8,'nervure','b');
  m.tube([[0,13.85,-.15],[0,13.35,-.15],[.27,13.06,-.15],[.27,12.75,-.15],[0,12.58,-.15],[-.27,12.72,-.15],[-.32,12.98,-.15]],t=>.115*(1.15-.55*t*t),'acier',{n:5,m:9,ink:false,plus:1});});
 m.part('body');return m;};
