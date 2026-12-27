// Hangar, d'après la planche : 96 x 64 x 24 unités. Porte à énergie vers -Z, porte du personnel vers +Z.
import {Model} from './outils/kit.mjs';
export const def={id:'hangar',nom:'Hangar',sous:'96 × 64 × 24',unite:'u',cible:{L:103,l:71,H:25.6},lissage:32,fond:'planete',
 tons:{vert:{c:'#2c5c47',r:.42,m:.08,cc:.2},panneau:{c:'#cdcabd',r:.55},clair:{c:'#e2ddd1',r:.5},coque:{c:'#a9a498',r:.5,m:.35},meneau:{c:'#aba08a',r:.48,m:.12},laiton:{c:'#c9b793',r:.4,m:.3},
  joint:{c:'#2b2a28',r:.9},sombre:{c:'#4a4844',r:.5,m:.4},solsombre:{c:'#2f363f',r:.27,m:0},allee:{c:'#b4afa3',r:.42},beton:{c:'#8d897f',r:.85},filet:{c:'#a7a9aa',r:.5},
  verre:{c:'#cfe9e3',r:.03,a:.13},led:{c:'#ffcb78',e:1.8},rose:{c:'#ff6dbd',e:1.9},reveal:{c:'#5a3a4c',r:.45,m:.3},champ:{c:'#ff74c0',u:1,tex:'degrade.png',a:1},halo:{c:'#ff5fb4',u:1,tex:'degrade.png',a:1},
  bac:{c:'#d8d3c7',r:.5},socle:{c:'#7d786d',r:.6},ombre:{c:'#0c0d10',u:1,tex:'degrade.png',a:1},terre:{c:'#3a2a1e',r:.98},feuillage:{c:'#ffffff',r:.55,tex:'feuilles.png',d:1}},
 reglables:[['vert','Portiques'],['rose','Néons et champ'],['panneau','Panneaux'],['solsombre','Piste']]};
const K=Math.SQRT2-1,Y0=-.12;
// contour intérieur du hangar décalé de d vers l'intérieur (cotes : murs 12, pans 12 x 12, toit 40)
const prof=d=>[[32-d,Y0],[32-d,12-K*d],[20-K*d,24-d],[-20+K*d,24-d],[-32+d,12-K*d],[-32+d,Y0]];
const S2=Math.SQRT1_2,hyp=12*Math.SQRT2;
/* ---- repères locaux et prismes ---- */
const rep=(o,u,v,n)=>([a,b,c])=>[0,1,2].map(i=>o[i]+u[i]*a+v[i]*b+n[i]*c);
const MUR=rep([32,0,0],[0,0,1],[0,1,0],[-1,0,0]),PAN=rep([32,12,0],[0,0,1],[-S2,S2,0],[-S2,-S2,0]),TOIT=rep([0,24,0],[1,0,0],[0,0,1],[0,-1,0]);
const MURg=p=>{const q=MUR([-p[0],p[1],p[2]]);return[-q[0],q[1],q[2]*1];},SOL=rep([0,0,0],[0,0,1],[1,0,0],[0,1,0]),LONG=rep([0,0,0],[1,0,0],[0,1,0],[0,0,1]);
const flipX=F=>([a,b,c])=>{const q=F([a,b,c]);return[-q[0],q[1],q[2]];};
const aire=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1];},0)/2;
const decale=(P,e)=>P.map((p,i)=>{const n=P.length,a=P[(i+n-1)%n],b=P[(i+1)%n],u=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1])||1;return[(y[0]-x[0])/l,(y[1]-x[1])/l];},d1=u(a,p),d2=u(p,b),n1=[-d1[1],d1[0]],n2=[-d2[1],d2[0]],k=1+n1[0]*n2[0]+n1[1]*n2[1];return[p[0]+(n1[0]+n2[0])/k*e,p[1]+(n1[1]+n2[1])/k*e];});
const oreilles=P=>{const I=P.map((_,i)=>i),o=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(I.length>3&&g++<400){let ok=0;for(let i=0;i<I.length;i++){const n=I.length,ia=I[(i+n-1)%n],ib=I[i],ic=I[(i+1)%n],a=P[ia],b=P[ib],c=P[ic];if(cr(a,b,c)<=1e-10)continue;if(I.some(k=>k!==ia&&k!==ib&&k!==ic&&cr(a,b,P[k])>=-1e-10&&cr(b,c,P[k])>=-1e-10&&cr(c,a,P[k])>=-1e-10))continue;o.push([ia,ib,ic]);I.splice(i,1);ok=1;break;}if(!ok){I.splice(1,1);}}if(I.length===3)o.push(I);return o;};
const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],mirP=P=>P.map(([a,b])=>[-a,b]);
const coupe=(P,f)=>{const o=[];P.forEach((p,j)=>{const q=P[(j+1)%P.length],a=f(p),b=f(q);if(a>=0)o.push(p);if(a*b<0){const t=a/(a-b);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});return o;};
// découpe un polygone convexe par le gabarit intérieur décalé de d
const gabarit=(P,d)=>{for(const f of[p=>32-d-p[0],p=>32-d+p[0],p=>24-d-p[1],p=>44-Math.SQRT2*d-p[0]-p[1],p=>44-Math.SQRT2*d+p[0]-p[1]])P=coupe(P,f);return P;};
export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
 // prisme : contour (a,b) du plan F, de c0 (dos) à c1 (devant), chanfrein ch devant ; o.dos=0 enlève le dos, o.face = ton du devant
 const prisme=(F,P,c0,c1,ch,ton,o={})=>{if(P.length<3)return;if(aire(P)<0)P=P.slice().reverse();const O=F([0,0,0]),[x,y,z]=[[1,0,0],[0,1,0],[0,0,1]].map(q=>F(q).map((v,i)=>v-O[i])),det=x[0]*(y[1]*z[2]-y[2]*z[1])-x[1]*(y[0]*z[2]-y[2]*z[0])+x[2]*(y[0]*z[1]-y[1]*z[0]);
  const T=[],t=(a,b,c,k)=>T.push(det>0?[a,b,c,k]:[a,c,b,k]),R=ch>0?[[P,c0],[P,c1-ch],[decale(P,ch),c1]]:[[P,c0],[P,c1]],W=R.map(([Q,c])=>Q.map(p=>F([p[0],p[1],c]))),n=P.length;
  if(o.cote!==0)for(let i=0;i<W.length-1;i++)for(let j=0;j<n;j++){const q=(j+1)%n;t(W[i][j],W[i][q],W[i+1][q],ton);t(W[i][j],W[i+1][q],W[i+1][j],ton);}
  const L=W[W.length-1],E=oreilles(R[R.length-1][0]);for(const [a,b,c] of E)t(L[a],L[b],L[c],o.face||ton);if(o.dos!==0)for(const [a,b,c] of oreilles(P))t(W[0][a],W[0][c],W[0][b],o.dosTon||ton);m.push(T);return T;};
 const barre=(F,a,b,w,c0,c1,ton,ch=.05)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];prisme(F,[[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]],c0,c1,ch,ton);};
 const vitre=(F,P,c,ton='verre')=>prisme(F,P,c,c+.001,0,ton,{dos:0,cote:0});
 // profil [e,c] balayé le long d'un chemin ch(e) -> points 2D dans le plan F
 const moulure=(F,ch,pr,tons,o={})=>{let R=ch(0).map((_,i)=>pr.map(([e,c])=>F([...ch(e)[i],c])));if(o.boucle)R=[...R,R[0]];m.loft(R,(i,j)=>Array.isArray(tons)?tons[j]:tons,{capA:null,capB:null});};
 /* ================= SOL ================= */
 m.part('sol');
 prisme(SOL,[[-51.5,-34],[-50,-35.5],[50,-35.5],[51.5,-34],[51.5,34],[50,35.5],[-50,35.5],[-51.5,34]],-1.2,Y0,.12,'beton');
 prisme(SOL,rect(-48.7,-31.6,47.2,31.6),Y0,-.07,0,'joint',{dos:0});
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){const z0=i?-48+12*i:-48.65,z1=i<7?-36+12*i:47.1;prisme(SOL,rect(z0+.035,-20+10*j+.035,z1-.035,-10+10*j-.035),-.1,0,.025,'solsombre',{dos:0});}
 for(const s of[1,-1]){const F=s>0?SOL:flipX(SOL);for(let i=0;i<16;i++)prisme(F,rect(-47.1+(i?6*i-.9:0)+.03,20.28,i<15?-42-.0+6*i-.03:47.1,31.4),-.1,0,.025,'allee',{dos:0});
  prisme(F,rect(-47.05,20,47.1,20.24),-.1,.02,.02,'laiton',{dos:0});
  prisme(F,rect(-47.3,17.86,46.9,18.14),0,.022,0,'rose',{dos:0});}
 const pt=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r],anneau=(r0,r1,y,ton,n,uv)=>{const T=[];for(let i=0;i<n;i++){const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI,q=[pt(a,r0,y),pt(a,r1,y),pt(b,r1,y),pt(b,r0,y)];if(uv)q.forEach((p,k)=>{p.t=[uv[k===1||k===2?1:0],.5];});T.push([q[0],q[2],q[1],ton],[q[0],q[3],q[2],ton]);}m.push(T);};
 for(const s of[1,-1])prisme(SOL,rect(...(s>0?[16.1,-.14,46.4,.14]:[-47.3,-.14,-16.1,.14])),0,.022,0,'rose',{dos:0});
 anneau(15.85,16.15,.022,'rose',128);anneau(14.55,14.65,.012,'filet',128);
 for(const z of[-31.6,31.6])for(const s of[1,-1])prisme(SOL,rect(z-.05,s>0?.5:-17.5,z+.05,s>0?17.5:-.5),0,.012,0,'filet',{dos:0});
 // lueur des néons sur la piste
 const bande=(z0,z1,x0,x1,y)=>{const A=[x0,y,z0],B=[x0,y,z1],C=[x1,y,z1],D=[x1,y,z0];A.t=B.t=[0,.5];C.t=D.t=[1,.5];m.push(x1>x0?[[A,B,C,'halo'],[A,C,D,'halo']]:[[A,C,B,'halo'],[A,D,C,'halo']]);};
 m.part('halos');
 for(const x of[18,-18])for(const s of[1,-1])bande(-47.3,46.9,x+s*.14,x+s*1.7,.03);for(const [a,b] of[[16.1,46.4],[-47.3,-16.1]])for(const s of[1,-1])bande(a,b,s*.14,s*1.7,.032);
 anneau(16.15,17.7,.034,'halo',96,[0,1]);anneau(15.85,14.3,.036,'halo',96,[0,1]);
 {const A=[-20,.04,-47.4],B=[20,.04,-47.4],C=[20,.04,-39],D=[-20,.04,-39];A.t=B.t=[0,.5];C.t=D.t=[1,.5];m.push([[A,C,B,'halo'],[A,D,C,'halo']]);}
 /* ================= PORTIQUE (x7) ================= */
 m.part('portique');
 {const w=.8,PR=[[-.4,-w],[2.0,-w],[2.2,-w+.2],[2.2,-.27],[2.04,-.21],[2.04,.21],[2.2,.27],[2.2,w-.2],[2.0,w],[-.4,w]],TN=['vert','laiton','vert','laiton','led','laiton','vert','laiton','vert','vert'];
  const L=PR.map(([d])=>prof(d));m.loft([0,1,2,3,4,5].map(i=>PR.map(([,z],j)=>[...L[j][i],z])),(i,j)=>TN[j],{capA:null,capB:null});
  // sabots : évasés vers le sol, le bandeau lumineux s'arrête au-dessus
  const oct=(x0,x1,z,c,y)=>[[x0+c,y,-z],[x1-c,y,-z],[x1,y,-z+c],[x1,y,z-c],[x1-c,y,z],[x0+c,y,z],[x0,y,z-c],[x0,y,-z+c]];
  for(const s of[1,-1]){const q=P=>P.map(p=>[p[0]*s,p[1],p[2]]);m.loft([q(oct(29.1,32.55,1.12,.18,Y0)),q(oct(29.1,32.55,1.12,.18,.55)),q(oct(29.5,32.5,.95,.16,1.75)),q(oct(29.62,32.45,.88,.14,2.45)),q(oct(29.8,32.4,.8,.1,2.6))],'vert');
   m.loft([q(oct(28.95,32.65,1.25,.2,Y0)),q(oct(28.95,32.65,1.25,.2,.1)),q(oct(29.03,32.6,1.17,.2,.18))],'sombre');}}
 /* ================= TRAVÉE VITRÉE (x6) ================= */
 // lisse filante posée dans un pli du gabarit : p(d) -> [bas, coin, haut]
 const lisse=(p,z0,z1)=>{for(const s of[1,-1]){const F=s>0?LONG:flipX(LONG);const pli=(d0,d1,k)=>{const A=p(d0,k),B=p(d1,k);prisme(F,[...A,...B.slice().reverse()],z0,z1,0,'meneau');};pli(-.02,.9,.75);pli(.9,1.15,.5);pli(1.15,1.32,.24);}};
 const genou=(d,k)=>{const c=prof(d)[1];return[[c[0],c[1]-k],c,[c[0]-k*S2,c[1]+k*S2]];},faite=(d,k)=>{const c=prof(d)[2];return[[c[0]+k*S2,c[1]-k*S2],c,[c[0]-k,c[1]]];};
 const etoile=(F,a,b0,b1)=>{const c=[0,(b0+b1)/2],E=[[-a,b0],[a,b0],[a,b1],[-a,b1],[0,b0],[0,b1],[-a,c[1]],[a,c[1]]];for(const p of E){barre(F,c,p,.3,.18,.74,'meneau',.05);barre(F,c,p,.12,.7,.9,'meneau',0);}
  prisme(F,Array.from({length:8},(_,i)=>{const t=(i+.5)/8*2*Math.PI;return[c[0]+Math.cos(t)*.52,c[1]+Math.sin(t)*.52];}),.14,.98,.08,'meneau');};
 const cadre=(F,a,b0,b1,w,c0,c1,ton,ch=.05)=>{barre(F,[-a+w/2,b0],[-a+w/2,b1],w,c0,c1,ton,ch);barre(F,[a-w/2,b0],[a-w/2,b1],w,c0,c1,ton,ch);barre(F,[-a+w,b0+w/2],[a-w,b0+w/2],w,c0,c1,ton,ch);barre(F,[-a+w,b1-w/2],[a-w,b1-w/2],w,c0,c1,ton,ch);};
 m.part('travee_vitree');lisse(genou,-5.4,5.4);lisse(faite,-5.4,5.4);
 for(const s of[1,-1]){const f=F=>s>0?F:flipX(F),A=f(MUR),B=f(PAN);
  // allège technique au pied du vitrage
  prisme(A,rect(-5.4,Y0,5.4,1.05),0,.95,.08,'panneau',{dosTon:'coque'});prisme(A,rect(-4.6,.28,4.6,.78),.9,1.0,.03,'vert',{dos:0});for(let i=0;i<3;i++)prisme(A,rect(-4.4,.36+i*.13,4.4,.42+i*.13),.95,1.04,0,'joint',{dos:0});
  cadre(A,5.4,1.0,11.4,.42,.1,.95,'meneau');cadre(A,4.98,1.42,10.98,.16,.25,.7,'laiton',.03);vitre(A,rect(-5,1.4,5,11),.44);etoile(A,4.86,1.54,10.86);
  cadre(B,5.4,.6,hyp-.6,.42,.1,.95,'meneau');cadre(B,4.98,1.02,hyp-1.02,.16,.25,.7,'laiton',.03);vitre(B,rect(-5,1,5,hyp-1),.44);etoile(B,4.86,1.14,hyp-1.14);}
 /* ================= TOITS ================= */
 const plafond=(z0,z1,vitres)=>{const L=[-1,1],zm=(z0+z1)/2;
  prisme(TOIT,rect(-9.1,z0,9.1,z1),0,.3,0,'coque',{face:'joint'});prisme(TOIT,rect(-7.3,z0,7.3,z1),.3,.92,0,'joint',{dos:0});
  for(const s of L)for(const [a,b] of[[z0,zm-.045],[zm+.045,z1]])prisme(TOIT,s>0?rect(.045,a,7.26,b):rect(-7.26,a,-.045,b),.9,1.25,.05,'panneau',{dos:0});
  {const HT=rep([0,24,0],[1,0,0],[0,0,1],[0,1,0]);for(const s of L){for(const [a,b] of[[z0+.12,zm-.05],[zm+.05,z1-.12]])prisme(HT,s>0?rect(.05,a,8.7,b):rect(-8.7,a,-.05,b),-.05,.14,.05,'coque',{dos:0});if(!vitres)prisme(HT,s>0?rect(8.8,z0+.12,19.2,z1-.12):rect(-19.2,z0+.12,-8.8,z1-.12),-.05,.14,.05,'coque',{dos:0});}}
  for(const s of L){const R=(a,b,c0,c1,ch,ton,o)=>prisme(TOIT,s>0?rect(a,z0,b,z1):rect(-b,z0,-a,z1),c0,c1,ch,ton,o);
   // bandeau lumineux encaissé entre le caisson central et les verrières
   R(7.3,7.58,.3,1.42,.06,'meneau',{dos:0});R(7.58,7.86,.3,1.2,.04,'meneau',{dos:0});R(7.86,8.74,.3,.7,0,'clair',{dos:0});R(8.05,8.55,.7,.84,.04,'led',{dos:0});R(8.74,9.02,.3,1.2,.04,'meneau',{dos:0});R(9.02,9.4,.0,1.42,.06,'meneau');
   const Q=(a0,a1,b0,b1)=>s>0?rect(a0,b0,a1,b1):rect(-a1,b0,-a0,b1);
   if(vitres){vitre(TOIT,Q(9.4,16.5,z0,z1),.4);for(const [w,w0,c0,c1,ton] of[[.42,0,.1,1.1,'meneau'],[.2,.42,.15,.85,'clair']])for(const q of[Q(9.4+w0,9.4+w0+w,z0+w0,z1-w0),Q(16.5-w0-w,16.5-w0,z0+w0,z1-w0),Q(9.4+w0+w,16.5-w0-w,z0+w0,z0+w0+w),Q(9.4+w0+w,16.5-w0-w,z1-w0-w,z1-w0)])prisme(TOIT,q,c0,c1,.05,ton);}
   else{prisme(TOIT,Q(9.4,16.5,z0,z1),0,.9,0,'coque',{face:'joint'});for(const [a,b] of[[z0,zm-.03],[zm+.03,z1]])prisme(TOIT,Q(9.46,16.44,a,b),.9,1.2,.05,'panneau',{dos:0});}
   R(16.5,19.35,0,.92,0,'coque',{face:'joint'});prisme(TOIT,Q(16.56,19.0,z0,z1),.9,1.22,.05,'panneau',{dos:0});}};
 m.part('toit_vitre');plafond(-5.4,5.4,1);m.part('toit_plein');plafond(-5.4,5,0);
 /* ================= TRAVÉE PLEINE (x2) : portique côté -z, mur pignon côté +z ================= */
 m.part('travee_pleine');lisse(genou,-5.4,5);lisse(faite,-5.4,5);
 for(const s of[1,-1]){const f=F=>s>0?F:flipX(F);
  for(const [F,b0,b1,bas] of[[f(MUR),.98,11.3,1],[f(PAN),.65,hyp-.65,0]]){prisme(F,rect(-5.4,bas?Y0:.5,5,bas?11.5:hyp-.5),0,.6,0,'coque',{face:'joint'});const bm=(b0+b1)/2,t=.75,g=.05,x=-2.5;
   // panneau étroit avec sa languette de verrouillage, puis deux grands panneaux entaillés
   prisme(F,[[-5.3,b0],[x-g,b0],[x-g,bm-t-.45],[x+.55-g,bm-t],[x+.55-g,bm+t],[x-g,bm+t+.45],[x-g,b1],[-5.3,b1]],.55,.84,.05,'panneau',{dos:0});
   prisme(F,[[-5.0,b0+.75],[-4.55,b0+.3],[x-.75,b0+.3],[x-.35,b0+.7],[x-.35,b0+2.2],[x-.6,b0+2.5],[x-.6,b1-2.5],[x-.35,b1-2.2],[x-.35,b1-.7],[x-.75,b1-.3],[-4.55,b1-.3],[-5.0,b1-.75]],.8,.93,.04,'panneau',{dos:0});
   prisme(F,[[x+g,b0],[4.92,b0],[4.92,bm-g],[x+.55+g,bm-g],[x+.55+g,bm-t-.03],[x+g,bm-t-.45]],.55,.84,.05,'panneau',{dos:0});
   prisme(F,[[x+.55+g,bm+g],[4.92,bm+g],[4.92,b1],[x+g,b1],[x+g,bm+t+.45],[x+.55+g,bm+t+.03]],.55,.84,.05,'panneau',{dos:0});
   prisme(F,rect(x+.12,bm-.42,x+.4,bm+.42),.8,.9,.03,'sombre',{dos:0});
   {const X=p=>F([p[0],p[1],-p[2]]);prisme(X,rect(-5.1,bas?.2:.9,4.8,bm-.05),-.05,.12,.05,'coque',{dos:0});prisme(X,rect(-5.1,bm+.05,4.8,bas?11.1:hyp-.9),-.05,.12,.05,'coque',{dos:0});}
   if(bas){prisme(F,rect(-5.4,Y0,5,.92),.55,.95,.08,'panneau',{dos:0});prisme(F,rect(-4.6,.24,4.4,.7),.9,1.0,.03,'vert',{dos:0});for(let i=0;i<3;i++)prisme(F,rect(-4.4,.31+i*.13,4.2,.37+i*.13),.95,1.04,0,'joint',{dos:0});}}}
 /* ================= PIGNON AVANT : porte à énergie 40 x 16 ================= */
 const AV=rep([0,0,-48],[1,0,0],[0,1,0],[0,0,1]),AR=rep([0,0,48],[-1,0,0],[0,1,0],[0,0,-1]);
 const porte=e=>[[20+e,Y0],[20+e,13+K*e],[17+K*e,16+e],[-17-K*e,16+e],[-20-e,13+K*e],[-20-e,Y0]];
 const plaque=(F,P,o={})=>prisme(F,gabarit(P,.82),.7,1.0,.05,'panneau',{dos:0,...o});
 m.part('pignon_avant');
 prisme(AV,[...prof(0),...porte(.3).reverse()],0,.72,0,'coque',{face:'joint'});
 for(const s of[1,-1]){const F=s>0?AV:flipX(AV),P=porte(1.76);
  plaque(F,rect(P[0][0],.55,40,6.26));plaque(F,rect(P[0][0],6.34,40,11.96));
  // panneau d'angle en équerre autour du chanfrein du cadre
  const h=.82,yt=24-h,xs=y=>44-Math.SQRT2*h-y;prisme(F,[[P[1][0],12.04],[32-h,12.04-.0],[...[xs(12.04)<32-h?xs(12.04):32-h],12.05],[xs(yt),yt],[14.04,yt],[14.04,P[2][1]],[P[2][0],P[2][1]],[P[1][0],P[1][1]]].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.06),.7,1.0,.05,'panneau',{dos:0});
  prisme(F,rect(7.04,P[2][1],13.96,yt),.7,1.0,.05,'panneau',{dos:0});if(s>0)prisme(F,rect(-6.96,P[2][1],6.96,yt),.7,1.0,.05,'panneau',{dos:0});
  prisme(F,rect(P[0][0],Y0,31,.48),.7,1.12,.05,'sombre',{dos:0});}
 // cadre à gorge lumineuse, visible dedans et dehors
 moulure(AV,porte,[[0,-.35],[0,1.0],[.3,1.4],[.55,1.4],[.6,1.2],[.85,1.2],[.9,1.4],[1.4,1.4],[1.76,1.0],[1.76,-.05],[1.4,-.5],[.35,-.5]],['reveal','meneau','meneau','reveal','rose','reveal','meneau','meneau','coque','meneau','meneau','meneau']);
 moulure(AV,porte,[[-.16,.32],[-.16,.62],[0,.62],[0,.32]],'rose');
 prisme(SOL,rect(-48.6,-20,-47.35,20),0,.03,.01,'reveal',{dos:0});prisme(AV,rect(-19.9,.03,19.9,.16),.38,.56,.02,'rose',{dos:0});
 const AVX=rep([0,0,-48],[1,0,0],[0,1,0],[0,0,-1]),ARX=rep([0,0,48],[1,0,0],[0,1,0],[0,0,1]);const bardage=(F,P)=>prisme(F,gabarit(P,.35),-.05,.16,.05,'coque',{dos:0});
 for(const s of[1,-1]){const F=s>0?AVX:flipX(AVX),P=porte(1.95);bardage(F,rect(P[0][0],0,40,6.2));bardage(F,rect(P[0][0],6.3,40,11.95));prisme(F,[[P[1][0],12.05],[31.5,12.05],[...[43.5-23.65,23.65]],[14.05,23.65],[14.05,P[2][1]],P[2],P[1]],-.05,.16,.05,'coque',{dos:0});bardage(F,rect(.05,P[2][1],13.95,40));}
 m.part('champ');{const E=[0,.45,.95,1.6,2.4,3.5,5],P=porte(-.1).map(([x,y])=>[x,Math.max(y,.05)]),R=E.map(e=>decale(P,e).map(p=>AV([...p,.47]))),T=[];R.forEach((r,i)=>r.forEach(p=>{p.t=[E[i]/5*.92,.5];}));for(let i=0;i<R.length-1;i++)for(let j=0;j<6;j++){const k=(j+1)%6;T.push([R[i][j],R[i][k],R[i+1][k],'champ'],[R[i][j],R[i+1][k],R[i+1][j],'champ']);}const c=R[R.length-1];for(let j=1;j<5;j++)T.push([c[0],c[j],c[j+1],'champ']);m.push(T);}
 /* ================= PIGNON ARRIÈRE : porte 8, bandeau vitré ================= */
 m.part('pignon_arriere');const wx=12.1,wy0=13.4,wy1=18.3,ouv=e=>[[4+e,Y0],[4+e,8+K*e],[3+K*e,9+e],[-3-K*e,9+e],[-4-e,8+K*e],[-4-e,Y0]];
 prisme(AR,[[32,Y0],[32,12],[44-wy0,wy0],[-44+wy0,wy0],[-32,12],[-32,Y0],...ouv(.2).reverse()],0,.72,0,'coque',{face:'joint'});
 for(const s of[1,-1])prisme(s>0?AR:flipX(AR),[[wx,wy0],[44-wy0,wy0],[44-wy1,wy1],[wx,wy1]],0,.72,0,'coque',{face:'joint'});prisme(AR,[[44-wy1,wy1],[20,24],[-20,24],[-44+wy1,wy1]],0,.72,0,'coque',{face:'joint'});
 const fen=e=>{const h=wx+e,c=.95+K*e*0,a=wy0-e,b=wy1+e,k=c+e*(2-Math.SQRT2);return[[h,a+k],[h,b-k],[h-k,b],[-h+k,b],[-h,b-k],[-h,a+k],[-h+k,a],[h-k,a]];};
 for(const s of[1,-1]){const F=s>0?AR:flipX(AR);plaque(F,rect(5.35,.55,6.66,6.46));plaque(F,rect(6.74,.55,19.76,6.46));plaque(F,rect(19.84,.55,40,6.46));
  plaque(F,rect(5.35,6.54,6.66,10.96));prisme(F,[[6.74,6.54],[19.76,6.54],[19.76,11.96],[15.2,11.96],[14.2,10.96],[6.74,10.96]],.7,1.0,.05,'panneau',{dos:0});plaque(F,rect(19.84,6.54,40,11.96));
  plaque(F,rect(13.14,12.7,19.76,19.16));plaque(F,rect(19.84,12.04,40,19.16));plaque(F,rect(6.74,19.24,19.76,40));plaque(F,rect(19.84,19.24,40,40));
  prisme(F,rect(5.25,Y0,31,.48),.7,1.12,.05,'sombre',{dos:0});}
 plaque(AR,rect(-6.66,19.24,6.66,40));plaque(AR,rect(-5.27,10.3,5.27,10.96));prisme(AR,[[5.27,.55],[5.27,10.22],[-5.27,10.22],[-5.27,.55],[-5.0,.55],[-5.0,8.43],[-3.43,10.0],[3.43,10.0],[5.0,8.43],[5.0,.55]],.7,1.0,.04,'panneau',{dos:0});for(const s of[1,-1]){const F=s>0?AR:flipX(AR);prisme(F,[[13.06,19.16],[11.3,19.16],[13.06,17.4]],.7,1.0,.04,'panneau',{dos:0});prisme(F,[[13.06,12.7],[13.06,14.2],[11.56,12.7]],.7,1.0,.04,'panneau',{dos:0});}prisme(AR,[[-14.15,11.04],[14.15,11.04],[15.15,12.04],[19.76,12.04],[19.76,12.62],[-19.76,12.62],[-19.76,12.04],[-15.15,12.04]],.7,1.0,.05,'panneau',{dos:0});
 moulure(AR,fen,[[0,.1],[0,.8],[.18,1.05],[.18,1.2],[.75,1.2],[.95,1.0],[.95,.6],[.75,-.2],[.2,-.2]],['laiton','laiton','sombre','meneau','meneau','meneau','meneau','meneau','meneau'],{boucle:1});vitre(AR,fen(.05),.35);
 moulure(AR,ouv,[[0,-.35],[0,1.0],[.2,1.3],[.75,1.3],[.95,1.0],[.95,-.35]],['sombre','laiton','meneau','meneau','meneau','meneau']);
 for(const s of[1,-1]){const F=s>0?ARX:flipX(ARX);bardage(F,rect(5.35,0,18.95,6.2));bardage(F,rect(19.05,0,40,6.2));bardage(F,rect(5.35,6.3,18.95,11.95));bardage(F,rect(19.05,6.3,40,11.95));bardage(F,rect(14.0,12.05,40,19.2));bardage(F,rect(.05,19.6,13.9,40));bardage(F,rect(14.0,19.3,40,40));}
 m.part('porte_personnel');prisme(AR,rect(-.12,0,.12,8.95),.3,.45,0,'sombre');for(const s of[1,-1]){const F=s>0?AR:flipX(AR);prisme(F,[[.04,0],[3.98,0],[3.98,8],[2.98,8.98],[.04,8.98]],.15,.62,.06,'clair');prisme(F,[[.45,.5],[3.5,.5],[3.5,3.6],[.45,3.6]],.58,.68,.04,'panneau',{dos:0});prisme(F,[[.45,4.0],[3.5,4.0],[3.5,7.75],[2.75,8.5],[.45,8.5]],.58,.68,.04,'panneau',{dos:0});prisme(F,rect(.95,5.4,1.35,7.6),.66,.7,0,'sombre',{dos:0});prisme(F,rect(.16,3.2,.34,5.0),.6,.85,.03,'laiton',{dos:0});}
 m.part('pignon_arriere');prisme(AR,rect(-2.4,10.42,2.4,10.62),1.0,1.12,.03,'led',{dos:0});prisme(AR,rect(-6.35,4.3,-5.65,5.5),1.0,1.14,.04,'sombre',{dos:0});prisme(AR,rect(-6.2,4.85,-5.8,5.3),1.13,1.16,0,'led',{dos:0});
 /* ================= MOBILIER ================= */
 m.part('ombres');{const T=[],q=(a,b,c,d)=>{const L=[a,b,c,d].map(p=>[p[0],.016,p[1]]);L[0].t=[0,.5];L[1].t=[0,.5];L[2].t=[1,.5];L[3].t=[1,.5];T.push([L[0],L[1],L[2],'ombre'],[L[0],L[2],L[3],'ombre']);};for(const s of[1,-1]){q([s*31.1,-47],[s*31.1,47],[s*28.6,47],[s*28.6,-47]);q([s*21.7,-46.9],[s*31,-46.9],[s*31,-44.6],[s*21.7,-44.6]);q([s*5,46.9],[s*31,46.9],[s*31,44.6],[s*5,44.6]);for(let i=-3;i<=3;i++){const z=12*i;q([s*29.1,z-1.2],[s*29.1,z+1.2],[s*27.4,z+1.6],[s*27.4,z-1.6]);}}m.push(T);}
 m.part('mobilier');
 for(const s of[1,-1]){const x=s*24.4,z=-44.8;m.cyl([x,0,z],[x,.18,z],.55,16,'sombre',{b:.05});m.cyl([x,.15,z],[x,4.1,z],.24,14,'sombre',{b:.05});m.cyl([x,3.1,z],[x,3.55,z],.255,14,'rose',{b:.01});m.cyl([x,4.05,z],[x,4.35,z],.3,14,'meneau',{b:.08});}
 {const z=-39.6,x=-28.3;m.box([x-1.0,1.35,z-3.1],[x+1.0,1.6,z+3.1],.07,'sombre',{ax:2});for(const q of[-2.3,2.3]){m.box([x-.8,0,z+q-.14],[x-.55,1.36,z+q+.14],.03,'meneau',{ax:1});m.box([x+.55,0,z+q-.14],[x+.8,1.36,z+q+.14],.03,'meneau',{ax:1});m.box([x-.56,.3,z+q-.08],[x+.56,.5,z+q+.08],.03,'meneau',{ax:0});}}
 /* ================= BACS PLANTÉS (3 variantes) ================= */
 const ombreB=(P,Q,y)=>{const T=[];for(let i=0;i<P.length;i++){const j=(i+1)%P.length,a=[P[i][0],y,P[i][1]],b=[P[j][0],y,P[j][1]],c=[Q[j][0],y,Q[j][1]],d=[Q[i][0],y,Q[i][1]];a.t=b.t=[0,.5];c.t=d.t=[1,.5];T.push([a,c,b,'ombre'],[a,d,c,'ombre']);}m.push(T);};
 const alea=g=>()=>(g=g*16807%2147483647)/2147483647;
 const bac=()=>{const rr=(e,y)=>{const hx=2+e,hz=4+e,r=Math.max(.15,.85+e),P=[];for(const [cx,cz,a0] of[[hx-r,hz-r,0],[-hx+r,hz-r,90],[-hx+r,-hz+r,180],[hx-r,-hz+r,270]])for(let i=0;i<=4;i++){const a=(a0+i*22.5)*Math.PI/180;P.push([cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]);}return P;};
   m.loft([rr(-.16,0),rr(-.16,.32)],'socle',{capB:null});ombreB(rr(-.18,0).map(p=>[p[0],p[2]]),rr(1.5,0).map(p=>[p[0],p[2]]),.012);m.loft([rr(-.16,.3),rr(-.03,.36),rr(0,.46),rr(0,2.45),rr(-.03,2.5),rr(.1,2.56),rr(.13,2.64),rr(.13,2.9),rr(.06,3),rr(-.26,3),rr(-.32,2.92),rr(-.34,2.4)],'bac',{capA:null,capB:'terre'});
   for(const s of[1,-1]){for(const z of[-2.05,0,2.05])m.push(m.box([s*1.96,.5,z-.025],[s*2.008,2.43,z+.025],0,'socle',{ax:1,e:0}).slice(0,0));m.box([-.025,.5,s*3.96],[.025,2.43,s*4.008],0,'socle',{ax:1,e:0});}
   // terre bombée
   const N=20,A=rr(-.4,2.45),c=[0,2.78,0],M=A.map(p=>[p[0]*.6,2.72,p[2]*.6]),T=[];for(let i=0;i<N;i++){const j=(i+1)%N;T.push([A[i],M[j],A[j],'terre'],[A[i],M[i],M[j],'terre'],[M[i],c,M[j],'terre']);}m.push(T);};
 const UV=(k,u,v)=>{const c=k%4,r=k>>2;return[(c+.04+u*.92)/4,(r+.02+(1-v)*.96)/2];};
 // feuille : nervure arquée, pli en V ; az = direction, el = départ, ch = chute totale (degrés)
 const LG=globalThis.HANGAR_LEGER;const feuille=(b,az,el,L,W,ch,k,o={})=>{const n0=o.n||5,n=LG?Math.max(o.petale?1:2,Math.round(n0*.5)):n0,plat=LG&&n0<=4,T=[],D=Math.PI/180,R=[];let p=b.slice(),prev=null;for(let i=0;i<=n;i++){const t=i/n,e=(el-ch*t)*D,d=[Math.cos(az*D)*Math.cos(e),Math.sin(e),Math.sin(az*D)*Math.cos(e)],sd=[-Math.sin(az*D),0,Math.cos(az*D)],up=[sd[1]*d[2]-sd[2]*d[1],sd[2]*d[0]-sd[0]*d[2],sd[0]*d[1]-sd[1]*d[0]].map(v=>-v);
    const w=W/2*(o.forme==='lame'?Math.pow(1-t,.55)*(.55+.45*Math.min(1,t*5)):Math.pow(Math.sin(Math.PI*Math.min(1,.06+t*.94)),.75)*(t>.5?1-.12*(t-.5):1)),pl=o.pli??.3,q=s=>{const v=[0,1,2].map(j=>p[j]+sd[j]*w*s+up[j]*w*pl);pose3(v);v.t=UV(k,.5+s*.5,t);return v;};const mid=pose3(p.slice());mid.t=UV(k,.5,t);R.push(i===n?[mid,mid,mid]:[q(-1),mid,q(1)]);p=p.map((v,j)=>v+d[j]*L/n);}
   if(plat&&o.petale){const [a,,c]=R[0],e=R[1][1],h=[0,1,2].map(j=>(R[0][1][j]+e[j])/2),q=s=>{const v=h.map((x,j)=>x+(s>0?c[j]-R[0][1][j]:a[j]-R[0][1][j])*3.2);v.t=UV(k,.5+s*.45,.5);return v;};m.push([[R[0][1],q(1),e,'feuillage'],[R[0][1],e,q(-1),'feuillage']]);return p;}
   if(plat){for(let i=0;i<n;i++){const [a,,c]=R[i],[d,e,f]=R[i+1];if(i===n-1)T.push([a,c,e,'feuillage']);else T.push([a,c,f,'feuillage'],[a,f,d,'feuillage']);}m.push(T);return p;}
   for(let i=0;i<n;i++){const [a,b2,c]=R[i],[d,e,f]=R[i+1];if(i===n-1)T.push([a,b2,e,'feuillage'],[b2,c,e,'feuillage']);else T.push([a,b2,e,'feuillage'],[a,e,d,'feuillage'],[b2,c,f,'feuillage'],[b2,f,e,'feuillage']);}m.push(T);return p;};
 // une feuille qui dépasse du bac se pose sur le rebord au lieu de le traverser
 const pose3=v=>{if((Math.abs(v[0])>1.5||Math.abs(v[2])>3.5)&&v[1]<3.07)v[1]=3.07;return v;};
 const tige=(P,r0,r1,k,n=3)=>{if(LG){n=3;P=P.length>3?[P[0],P[P.length>>1],P[P.length-1]]:P;}const T=[],R=P.map((p,i)=>{const t=i/(P.length-1),r=r0+(r1-r0)*t;return Array.from({length:n},(_,j)=>{const a=j/n*2*Math.PI,q=[p[0]+Math.cos(a)*r,p[1],p[2]+Math.sin(a)*r];q.t=UV(k,.3+.2*j,t);return q;});});for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const q=(j+1)%n;T.push([R[i][j],R[i+1][q],R[i][q],'feuillage'],[R[i][j],R[i+1][j],R[i+1][q],'feuillage']);}m.push(T);};
 const arc=(b,az,h,ec,n=4)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=az*Math.PI/180;return[b[0]+Math.cos(a)*ec*t*t,b[1]+h*t,b[2]+Math.sin(a)*ec*t*t];});
 const plantes={
  // oiseau de paradis : grandes feuilles dressées sur pétioles, feuilles basses arquées
  strelitzia(b,k,r){const a0=r()*360;for(let i=0;i<4;i++){const az=a0+i*95+r()*30,P=arc(b,az,(1.9+r()*1.0)*k,.55*k);tige(P,.09*k,.05*k,4);feuille(P[4],az,72-r()*14,2.5*k,1.05*k,38+r()*20,0,{n:6,pli:.22});}for(let i=0;i<7;i++){const az=a0+20+i*52+r()*24,P=arc(b,az,(.5+r()*.9)*k,.4*k,3);tige(P,.07*k,.04*k,4);feuille(P[3],az,48+r()*16,2.1*k,.72*k,85+r()*30,0,{n:6,pli:.28});}},
  // croton : tige dressée, verticilles de feuilles retombantes, de plus en plus courtes
  croton(b,k,r){const H=4.0*k;tige([b,[b[0]+.05,b[1]+H*.5,b[2]],[b[0],b[1]+H,b[2]+.05]],.09*k,.03*k,4,4);for(let i=0;i<9;i++){const t=(i+.5)/9,y=b[1]+H*(.08+.9*t),L=(1.35-.75*t)*k,n=5;for(let j=0;j<n;j++)feuille([b[0],y,b[2]],i*137.5+j*360/n+r()*18,38+t*25,L,.42*k*(1.1-.35*t),75-t*20,1,{n:4,pli:.3});}feuille([b[0],b[1]+H*.97,b[2]],r()*360,85,.7*k,.26*k,15,1,{n:3});},
  // agave : rosette de lames
  agave(b,k,r){for(let i=0;i<24;i++){const t=i/24;feuille([b[0],b[1]-.05,b[2]],i*137.5+r()*10,82-t*66,(2.5-.65*t)*k,.42*k,18+t*42,2,{n:5,forme:'lame',pli:.35});}},
  touffe(b,k,r){for(let i=0;i<8;i++)feuille([b[0]+(r()-.5)*.2,b[1]-.05,b[2]+(r()-.5)*.2],i*45+r()*25,62-r()*25,(1.0+r()*.55)*k,.36*k,85,3,{n:4,pli:.25});},
  // hampe fleurie
  orchidee(b,k,r,c=5){const az=r()*360,P=arc(b,az,4.4*k,.5*k,5);tige(P,.05*k,.025*k,4);for(let i=0;i<11;i++){const t=.5+.5*i/11,j=Math.min(4,Math.floor(t*5)),f=t*5-j,p=[0,1,2].map(q=>P[j][q]+(P[j+1][q]-P[j][q])*f);fleur(p,i*137.5,(.46-.2*(t-.5))*k,c,r);}for(let i=0;i<5;i++)feuille(b,i*72+r()*20,55,1.5*k,.38*k,75,2,{n:4,forme:'lame'});},
  fleurs(b,k,r,c=6){for(let i=0;i<3;i++){const az=r()*360,P=arc(b,az,(1.3+r()*.8)*k,.5*k,3);tige(P,.04*k,.025*k,4);fleur(P[3],az,.42*k,c,r);}}};
 const fleur=(p,az,s,c,r)=>{for(let i=0;i<5;i++)feuille(p,az+i*72,35+r()*20,s,s*.62,40,c,{n:2,pli:.2,petale:1});};
 const V=[[['strelitzia',.1,-2.35,1.0],['croton',.15,.25,1.0],['agave',0,2.45,1.0],['touffe',1.0,-1.1,1],['touffe',-1.0,-1.0,.9],['touffe',.9,1.3,.9],['touffe',-.95,1.35,1],['touffe',1.05,-3.1,.8],['touffe',-1.0,3.2,.85],['fleurs',-.9,-2.9,1,6],['touffe',.1,-.95,1.1],['touffe',.15,1.35,1.05],['agave',1.0,.3,.55],['touffe',-1.1,.2,1.1]],
  [['agave',.1,-2.6,.95],['strelitzia',0,0,.92],['orchidee',-.3,1.5,.95,5],['croton',.2,2.9,.72],['touffe',1.0,-1.4,1],['touffe',-1.05,-1.3,1],['touffe',1.0,1.3,1],['touffe',-1.0,3.0,.8],['fleurs',.95,-3.0,.9,5],['fleurs',1.0,2.2,.9,6],['touffe',-1.0,.7,1.1],['touffe',.2,-1.25,1.1],['agave',-1.05,2.2,.5],['touffe',.9,.1,1.1],['touffe',-1.0,-3.2,.9]],
  [['croton',0,-2.8,.8],['orchidee',.35,-1.5,1.0,5],['agave',-.1,-.1,1.05],['strelitzia',.1,2.35,.95],['touffe',-1.0,-2.0,1],['touffe',1.05,-2.6,.85],['touffe',1.0,1.0,1],['touffe',-1.05,1.2,.9],['fleurs',-1.0,-.9,1,6],['touffe',1.0,3.2,.8],['touffe',.2,1.0,1.1],['touffe',-1.0,3.1,.9],['agave',1.05,-.8,.5],['touffe',-1.1,.1,1.05]]];
 V.forEach((L,i)=>{m.part('bac_'+'ABC'[i]);bac();const r=alea(911+i*577);for(const [n,x,z,k,c] of L)plantes[n]([x,2.72,z],k*1.13,r,c);});
 /* pose des modules */
 const Z=[-30,-18,-6,6,18,30],pose=(p,ry=0)=>({p,ry});
 def.poses={portique:[-36,-24,-12,0,12,24,36].map(z=>pose([0,0,z])),travee_vitree:Z.map(z=>pose([0,0,z])),toit_vitre:Z.map(z=>pose([0,0,z])),travee_pleine:[pose([0,0,42]),pose([0,0,-42],180)],toit_plein:[pose([0,0,42]),pose([0,0,-42],180)]};
 const ordre=['A','B','C','B','A','C'];Z.forEach((z,i)=>{(def.poses['bac_'+ordre[i]]??=[]).push(pose([-27.5,0,z],i%2?180:0));(def.poses['bac_'+ordre[(i+2)%6]]??=[]).push(pose([27.5,0,z],i%2?0:180));});
 return m;};
