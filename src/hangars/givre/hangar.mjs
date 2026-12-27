// Hangar cryo 96 x 64 x 24 m, d'après la planche cotée. Repère du kit : avant (champ de force) vers -Z, haut +Y, droite +X. 1 unité = 1 m
import {Model,lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
export const def={id:'hangar',nom:'Hangar cryo',sous:'96 × 64 × 24 m, 8 travées de 12 m',unite:'m',cible:{L:96,l:65.6,H:25.8},lissage:32,fond:'studio',
 tons:{
  panneau:{c:'#d2d7d9',r:.42,m:.05},  // habillage clair : murs, plafond
  panneau2:{c:'#bfc6c9',r:.46,m:.05}, // habillage un peu plus soutenu
  coque:{c:'#949b9f',r:.6,m:.15},     // structure derrière les panneaux
  sol:{c:'#bcc3c7',r:.1,m:0},       // dalles
  portique:{c:'#9ba5aa',r:.46,m:.2}, // arches
  cadre:{c:'#b3babd',r:.42,m:.25},     // encadrements
  fonce:{c:'#434c53',r:.55,m:.3},
  lame:{c:'#99a2a7',r:.5,m:.2},
  joint:{c:'#23292e',r:.85},
  acier:{c:'#a4abaf',r:.36,m:.6},
  cuve:{c:'#d3d8da',r:.34,m:.3},
  glace:{c:'#d9f1f8',r:.22,cc:.7},
  vitre:{c:'#9fc4d2',r:.04,a:.16,cc:1},
  fumee:{c:'#27333c',r:.08,m:.3,cc:1},
  blanc:{c:'#eafcff',e:3.2},          // tubes et plafonniers
  coeur:{c:'#eafcff',e:3},             // âme du marquage au sol
  lueur:{c:'#74eef9',e:2.6},          // marquage, tour de porte
  champ:{c:'#5fe3f0',e:1.1,a:.22},    // champ de force
  vert:{c:'#c3f7e1',e:1},    // barreaux lumineux des caniveaux
  fondvert:{c:'#86d3b6',e:.8}},
 reglables:[['lueur','Marquage'],['vert','Caniveaux'],['panneau','Panneaux'],['portique','Portiques']]};

/* ------------------------------------------------------------------ cotes */
export const K={L:96,l:64,H:24,mur:8,ep:.8,pas:12,padX:20,padZ:36,cercle:16};
const R2=Math.SQRT1_2,XI=31.2,YK=8.8-.8*Math.SQRT2,YC=23.2,PENTE=(YC-YK)*Math.SQRT2; // faces intérieures : mur, genou, plafond, longueur de rampant
const RIBS=[-36,-24,-12,0,12,24,36],BAIES=[-42,-30,-18,-6,6,18,30,42],DR=1.2;
/* ------------------------------------------------------------------ outils 2D */
const sub=(a,b)=>a.map((v,i)=>v-b[i]),aire=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1];},0)/2;
const rect=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
const arrondi=(a0,b0,a1,b1,r,n=3)=>{const C=[[a1-r,b0+r,-90],[a1-r,b1-r,0],[a0+r,b1-r,90],[a0+r,b0+r,180]];return C.flatMap(([x,y,d])=>Array.from({length:n+1},(_,i)=>{const t=(d+90*i/n)*Math.PI/180;return[x+Math.cos(t)*r,y+Math.sin(t)*r];}));};
const coins=(a0,b0,a1,b1,n=3)=>[[a1,b0],[a1,b1],[a0,b1],[a0,b0]].flatMap(p=>Array.from({length:n+1},()=>p));
const inter=(p,d,q,e)=>{const c=d[0]*e[1]-d[1]*e[0];if(Math.abs(c)<1e-9)return q;const t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/c;return[p[0]+d[0]*t,p[1]+d[1]*t];};
// décale un contour anti-horaire : d > 0 vers l'extérieur
const dec=(P,d)=>{const n=P.length,E=P.map((p,i)=>{const q=P[(i+1)%n],v=sub(q,p),l=Math.hypot(...v)||1e-9;return{p:[p[0]+v[1]/l*d,p[1]-v[0]/l*d],v};});return P.map((_,i)=>{const a=E[(i+n-1)%n],b=E[i];return inter(a.p,a.v,b.p,b.v);});};
// décale une ligne ouverte posée au sol (y=0 aux deux bouts), parcourue dans le sens anti-horaire
const decO=(P,d)=>{const E=P.slice(1).map((q,i)=>{const p=P[i],v=sub(q,p),l=Math.hypot(...v);return{p:[p[0]+v[1]/l*d,p[1]-v[0]/l*d],v};}),o=[inter(E[0].p,E[0].v,[0,0],[1,0])];for(let i=1;i<E.length;i++)o.push(inter(E[i-1].p,E[i-1].v,E[i].p,E[i].v));const z=E[E.length-1];o.push(inter(z.p,z.v,[0,0],[1,0]));return o;};
const oreilles=P=>{P=P.map((p,i)=>[...p,i]);if(aire(P)<0)P.reverse();const o=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(P.length>3&&g++<999){let ok=0;for(let i=0;i<P.length;i++){const n=P.length,a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];if(cr(a,b,c)<=1e-9)continue;if(P.some(p=>p!==a&&p!==b&&p!==c&&cr(a,b,p)>1e-9&&cr(b,c,p)>1e-9&&cr(c,a,p)>1e-9))continue;o.push([a[2],b[2],c[2]]);P.splice(i,1);ok=1;break;}if(!ok)break;}if(P.length===3)o.push([P[0][2],P[1][2],P[2][2]]);return o;};
const coupe=(P,f)=>{const o=[];P.forEach((p,j)=>{const q=P[(j+1)%P.length],a=f(p),b=f(q);if(a>=0)o.push(p);if(a*b<0){const t=a/(a-b);o.push([lerp(p[0],q[0],t),lerp(p[1],q[1],t)]);}});return o;};

export default()=>{const m=new Model({s:100,u0:0,vc:0,sy:0});
 /* ---------------------------------------------------------------- outils 3D : une surface locale (a,b) et sa normale c */
 const det=M=>{const o=M(0,0,0),x=sub(M(1,0,0),o),y=sub(M(0,1,0),o),z=sub(M(0,0,1),o);return x[0]*(y[1]*z[2]-y[2]*z[1])-x[1]*(y[0]*z[2]-y[2]*z[0])+x[2]*(y[0]*z[1]-y[1]*z[0]);};
 const pousse=(M,T)=>{const s=det(M)>0;m.push(T.filter(([a,b,c])=>{const u=sub(b,a),v=sub(c,a);return Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-9;}).map(([a,b,c,k])=>s?[M(...a),M(...b),M(...c),k]:[M(...a),M(...c),M(...b),k]));};
 const fin=(M,Q,ton)=>{const W=Q.map(p=>M(...p)),z=Math.sign(W[0][2]);for(const [i,j,k] of oreilles(W.map(p=>[p[0],p[1]]))){const t=[W[i],W[j],W[k]],n=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]);m.push([n*z>0?[...t,ton]:[t[0],t[2],t[1],ton]]);}};
 // relie des contours [boucle, c, ton du segment suivant] : dehors bas, dehors haut, dedans haut, dedans bas ; cap = bouche le dernier
 const balaye=(M,S,ton,o={})=>{const T=[],n=S[0][0].length,e=o.ouvert?n-1:n;for(let i=0;i<S.length-1;i++){const [A,ca,t]=S[i],[B,cb]=S[i+1],k=t||ton;for(let j=0;j<e;j++){const q=(j+1)%n,a=[...A[j],ca],b=[...A[q],ca],c=[...B[q],cb],d=[...B[j],cb];T.push([a,b,c,k],[a,c,d,k]);}}
  const bouche=(L,c,inv,k)=>{for(const [x,y,z] of oreilles(L)){const t=[[...L[x],c],[...L[y],c],[...L[z],c]];T.push(inv?[t[0],t[2],t[1],k]:[...t,k]);}};
  if(o.cap!==0&&!o.ouvert){const z=S[S.length-1];bouche(z[0],z[1],false,o.tonCap||z[2]||ton);}if(o.fond)bouche(S[0][0],S[0][1],true,ton);pousse(M,T);};
 // plaque chanfreinée posée sur la surface
 const plaque=(M,P,c0,c1,ton,ch=.05,o={})=>{if(P.length<3||Math.abs(aire(P))<.02)return;if(aire(P)<0)P=P.slice().reverse();balaye(M,ch?(c1-c0<.36?[[P,c0],[dec(P,-ch),c1]]:[[P,c0],[P,c1-ch],[dec(P,-ch),c1]]):[[P,c0],[P,c1]],ton,o);};
 // simple face plane
 const face=(M,P,c,ton,inv)=>pousse(M,oreilles(P).map(([x,y,z])=>{const t=[[...P[x],c],[...P[y],c],[...P[z],c]];return inv?[t[0],t[2],t[1],ton]:[...t,ton];}));
 const pave=(M,a0,b0,c0,a1,b1,c1,ton,ch=.05,o)=>plaque(M,rect(a0,b0,a1,b1),c0,c1,ton,ch,o);
 // grille : cadre en relief, fond noir, lames inclinées dans le sens a
 const grille=(M,a0,b0,a1,b1,n,o={})=>{const h=o.h??.12,P=rect(a0,b0,a1,b1),w=o.w??.14;balaye(M,[[P,0],[dec(P,-.02),h],[dec(P,-w),h],[dec(P,-w),.02]],o.cadre||'cadre',{cap:0});const Q=dec(P,-w);face(M,Q,.02,'joint');
  const [x0,y0]=Q[0],[x1,y1]=Q[2],d=(y1-y0)/n;for(let i=0;i<n;i++){const y=y0+d*(i+.12),z=y+d*.62,T=[],p=(a,b,c)=>[a,b,c],k=o.lame||'lame',c1=h*.92,c0=h*.35;const A=[p(x0,y,c0),p(x1,y,c0),p(x1,z,c1),p(x0,z,c1)];T.push([A[0],A[1],A[2],k],[A[0],A[2],A[3],k]);pousse(M,T);}};
 const rivet=(M,a,b,c,r=.07,ton='coque')=>{const q=i=>[a+Math.cos(i*Math.PI/3)*r,b+Math.sin(i*Math.PI/3)*r,c];pousse(M,Array.from({length:6},(_,i)=>[q(i),q(i+1),[a,b,c+r*.45],ton]));};
 // surfaces : mur et rampant du côté s (+1 droite), plafond, sol, mur avant, mur arrière. c = vers l'intérieur
 const MUR=s=>(a,b,c)=>[s*(XI-c),b,a],RAMP=s=>(a,b,c)=>[s*(XI-(b+c)*R2),YK+(b-c)*R2,a],PLAF=(a,b,c)=>[b,YC-c,a],SOL=(a,b,c)=>[a,c,-b],AV=(a,b,c)=>[a,b,-47+c],AR=(a,b,c)=>[-a,b,47-c];
 const dehors=(M,e)=>(a,b,c)=>M(a,b,-e-c);
 const SECT=[[-XI,0],[XI,0],[XI,YK],[XI-(YC-YK),YC],[-XI+(YC-YK),YC],[-XI,YK]]; // section intérieure
 const dansSection=(P,r)=>{let Q=P;const x=XI-r;Q=coupe(Q,p=>x-p[0]);Q=coupe(Q,p=>x+p[0]);Q=coupe(Q,p=>YC-r-p[1]);const k=XI+YK-r*Math.SQRT2;Q=coupe(Q,p=>k-p[0]-p[1]);Q=coupe(Q,p=>k+p[0]-p[1]);return Q;};
 /* ================================================================= SOL */
 m.part('sol');
 pave((a,b,c)=>[a,c,b],-32,-48,-1,32,48,-.1,'coque',.12,{fond:1,tonCap:'joint'});
 const X=[0,20/3,40/3,20.62],J=.024,zs=[-47,...Array.from({length:15},(_,i)=>-42+i*6),47];
 for(let i=0;i<zs.length-1;i++)for(const s of[1,-1]){for(let j=0;j<3;j++){const a=[s*X[j],s*X[j+1]].sort((p,q)=>p-q);pave(SOL,a[0]+J,-zs[i+1]+J,-.1,a[1]-J,-zs[i]-J,0,'sol',.025);}
  const a=[s*23.28,s*XI].sort((p,q)=>p-q);pave(SOL,a[0]+J,-zs[i+1]+J,-.1,a[1]-J,-zs[i]-J,0,'sol',.025);}
 pave(SOL,-19.4,47.02,-.1,19.4,47.98,.03,'acier',.03);
 // tranche de la dalle, visible quand on retire les murs
 for(const [a,b,c,d] of[[-31.98,-47.98,-XI-.02,47.98],[XI+.02,-47.98,31.98,47.98],[-XI,-47.98,XI,-47.02],[-XI,47.02,-19.5,47.98],[19.5,47.02,XI,47.98]])pave(SOL,a,b,-.1,c,d,-.02,'cadre',0);
 // caniveaux lumineux : 8 tronçons coupés par une platine au droit des portiques
 for(const s of[1,-1]){const x0=20.7,x1=23.2,B=[-45.6,...RIBS,45.6],C=(a,b,c)=>[s*a,c,b];
  for(const x of[x0,x1-.14])pave(C,x,-47,-.1,x+.14,47,.03,'acier',.02);
  for(let i=0;i<B.length-1;i++){const z0=B[i]+(i?.85:0),z1=B[i+1]-(i<B.length-2?.85:0);face(C,rect(x0+.14,z0,x1-.14,z1),-.085,'fondvert');
   const n=Math.round((z1-z0)/.36);for(let k=0;k<=n;k++){const z=lerp(z0+.05,z1-.05,k/n),w=k%7?.075:.1;if(k%7)face(C,rect(x0+.14,z-w,x1-.14,z+w),-.01,'vert');else pave(C,x0+.14,z-w,-.07,x1-.14,z+w,.005,'acier',0);}
   for(const x of[x0+.86,x0+1.64])face(C,rect(x-.025,z0,x+.025,z1),-.004,'lame');}
  for(const z of RIBS)pave(C,x0+.14,z-.85,-.1,x1-.14,z+.85,.02,'panneau',.03);for(const z of[-46.3,46.3])pave(C,x0+.14,z-.7,-.1,x1-.14,z+.7,.02,'panneau',.03);
  // bouches de sol dans l'allée, une par travée courante
  for(const z of BAIES.slice(1,-1))m.pose({p:[s*26.9,0,z]},()=>grille((a,b,c)=>[b,c,a],-1.7,-.5,1.7,.5,7,{h:.05,w:.1,cadre:'acier'}));}
 /* ================================================================= MARQUAGE lumineux */
 m.part('marquage');
 const filet=P=>{const w=.9,h=.022,l=h*.7;balaye(SOL,[[P,.001,'fonce'],[dec(P,-.07),h,'lueur'],[dec(P,-.27),l,'coeur'],[dec(P,-w+.27),l,'lueur'],[dec(P,-w+.07),h,'fonce'],[dec(P,-w),.001]],'lueur',{cap:0});};
 filet(arrondi(-K.padX,-K.padZ,K.padX,K.padZ,2.2,6));
 filet(Array.from({length:88},(_,i)=>{const t=i/88*2*Math.PI;return[Math.cos(t)*K.cercle,Math.sin(t)*K.cercle];}));
 /* ================================================================= CÔTÉS : mur, rampant, fenêtres, portiques */
 const baieV=(z)=>arrondi(z-4,3.3,z+4,18,1.05,4); // vitrage 8 m, de y = 10 à y = 20,4
 for(const s of[-1,1]){const M=MUR(s),P=RAMP(s),cote=s<0?'gauche':'droite';
  m.part('mur_'+cote);
  // coque : mur droit
  balaye((a,b,c)=>M(a,b,c),[[rect(-48,-.1,48,YK),0]],'coque');balaye(dehors(M,.8),[[rect(-48,-1,48,8),0]],'coque');
  for(const z of[-48,48])fin(M,[[z,-1,0],[z,YK,0],[z,8,-.8],[z,-1,-.8]],'cadre');
  for(const zc of BAIES){const bout=Math.abs(zc)===42,z0=zc<-41?-46.95:zc-6+DR+.02,z1=zc>41?46.95:zc+6-DR-.02,W=z1-z0;
   // rampant : dalle de 0,8 m, percée dans les travées courantes
   const e0=zc-6,e1=zc+6,Ri=coins(e0,0,e1,PENTE,4),Re=coins(e0,-.3314,e1,PENTE+.3314,4),V=baieV(zc);
   if(bout){balaye(P,[[rect(e0,0,e1,PENTE),0]],'coque');balaye(dehors(P,.8),[[rect(e0,-.3314,e1,PENTE+.3314),0]],'coque');const z=zc<0?-48:48;fin(P,[[z,0,0],[z,PENTE,0],[z,PENTE+.3314,-.8],[z,-.3314,-.8]],'cadre');}
   else{balaye(P,[[Ri,0],[V,0]],'coque',{cap:0});balaye(P,[[V,-.8],[Re,-.8]],'coque',{cap:0});}
   // --- soubassement incliné et ses grilles
   const S=(a,b,c)=>M(a,b,c);
   if(!bout){const pr=[[2.5,0],[2.5,.85],[.42,1.9],[0,1.9]];for(let i=0;i<3;i++){const [y0,c0]=pr[i],[y1,c1]=pr[i+1];pousse(S,[[[z0,y1,c1],[z1,y1,c1],[z1,y0,c0],'panneau2'],[[z0,y1,c1],[z1,y0,c0],[z0,y0,c0],'panneau2']]);}
    const l=Math.hypot(2.08,1.05),ub=2.08/l,uc=1.05/l,Q=(a,b,c)=>M(a,.42+b*ub+c*uc,1.9-b*uc+c*ub);const g=.18,w=(W-g*4)/3;for(let i=0;i<3;i++){const a=z0+g+i*(w+g);grille(Q,a,.2,a+w,l-.2,6,{h:.13,w:.15,cadre:'panneau'});}
    // --- quatre panneaux droits rivetés
    const pw=W/4;for(let i=0;i<4;i++){const a=z0+i*pw+.045,b=z0+(i+1)*pw-.045;pave(M,a,2.62,.58,b,6.62,.72,'panneau',.07);for(const u of[a+.26,b-.26])for(const v of[2.9,6.34])rivet(M,u,v,.72,.065);}
    // --- appui de fenêtre
    const ap=[[8.02,.02],[7.62,.62],[7.35,.98],[6.86,.98],[6.72,.84],[6.72,0]];for(let i=0;i<ap.length-1;i++){const [y1,c1]=ap[i],[y0,c0]=ap[i+1];pousse(M,[[[z0,y0,c0],[z1,y0,c0],[z1,y1,c1],'cadre'],[[z0,y0,c0],[z1,y1,c1],[z0,y1,c1],'cadre']]);}
    // --- habillage du rampant autour de la fenêtre
    for(const [b0,b1] of[[.5,2.62],[18.68,21.7]])for(const [a,b] of[[z0,zc],[zc,z1]])pave(P,a+.03,b0,0,b-.03,b1,.14,'panneau',.05);
    for(const [a,b] of[[z0,zc-4.62],[zc+4.62,z1]])if(b-a>.1)pave(P,a+.02,2.68,0,b-.01,18.62,.1,'panneau2',.03);
    // --- encadrement intérieur en deux marches, puis extérieur
    balaye(P,[[dec(V,.56),0],[dec(V,.54),.26],[dec(V,.46),.32],[dec(V,.18),.32],[dec(V,.03),.2],[dec(V,-.1),-.3,'fonce'],[dec(V,-.24),-.385]],'cadre',{cap:0});
    balaye(dehors(P,.8),[[dec(V,.5),0],[dec(V,.43),.24],[dec(V,.05),.24],[dec(V,-.1),-.24,'fonce'],[dec(V,-.24),-.35]],'cadre',{cap:0});
   }else{
    // --- travées de bout : grands panneaux nus, croix de repères aux jonctions
    const am=(z0+z1)/2;for(const [a,b] of[[z0,am],[am,z1]]){pave(M,a+.03,.12,0,b-.03,2.3,.34,'panneau2',.05);pave(M,a+.03,2.36,0,b-.03,7.3,.3,'panneau',.05);}
    const bs=[.55,7.1,14.1,21.1];for(let i=0;i<3;i++)for(const [a,b] of[[z0,am],[am,z1]])pave(P,a+.03,bs[i]+.03,0,b-.03,bs[i+1]-.03,.14,'panneau',.05);
    for(const b of[7.1,14.1])for(const i of[-1,1])for(const j of[-1,1]){const a=am+i*.34,v=b+j*.34;plaque(P,[[a,v],[a+i*.42,v],[a,v+j*.42]],.13,.17,'coque',.012);}
   }
   // dehors : grands panneaux de bardage
   const X0=dehors(M,.8);for(const [a,b] of[[e0+1.05,zc],[zc,e1-1.05]])pave(X0,a+.04,-.7,0,b-.04,7.7,.12,'panneau2',.05);
   const X1=dehors(P,.8);if(bout)for(const [a,b] of[[e0+1.05,zc],[zc,e1-1.05]])for(const [c,d] of[[.2,11],[11,21.9]])pave(X1,a+.04,c+.04,0,b-.04,d-.04,.12,'panneau2',.05);else for(const [c,d] of[[.2,2.5],[18.8,21.9]])pave(X1,e0+1.1,c,0,e1-1.1,d,.12,'panneau2',.05);
  }
  {const q=[[-48,PENTE,0],[48,PENTE,0],[48,PENTE+.3314,-.8],[-48,PENTE+.3314,-.8]].map(p=>P(...p)),u=sub(q[1],q[0]),v=sub(q[2],q[0]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2]],o=n[1]>0?[0,1,2,3]:[3,2,1,0];m.push([[q[o[0]],q[o[1]],q[o[2]],'cadre'],[q[o[0]],q[o[2]],q[o[3]],'cadre']]);}
  m.part('vitrages_'+cote);
  for(const zc of BAIES.slice(1,-1)){const V=dec(baieV(zc),-.22);face(P,V,-.38,'vitre');face(P,V,-.44,'vitre',1);}
  // --- portiques : section constante le long du gabarit, joint creux entre les tronçons
  m.part('portiques_'+cote);
  for(const z of RIBS){arche(z,s);
   // tube lumineux dans la gorge du rampant
   const P2=(a,b,c)=>P(a+z,b,c);balaye(P2,[[rect(-.24,2.1,.24,18.9),1.7],[rect(-.2,2.14,.2,18.86),1.82]],'blanc');
   nervure(z,s);}
 }
 // demi-arche intérieure : I = nez du portique, O = côté coque
 function gorge(D,g,ch=1){const S=[[1.2,'e',.05],[1,'e',.62],[1,'i',.28],[.8,'i',0],[.44,'i',0],[.36,'i',.2],[-.36,'i',.2],[-.44,'i',0],[-.8,'i',0],[-1,'i',.28],[-1,'e',.62],[-1.2,'e',.05]];return S.map(([w,t,v])=>[w-Math.sign(w)*g,t==='i'?v+g:D-v]);}
 function sweep(St,z,ton,ring){const R=St.map(({I,O,g=0,k=1})=>{const d=sub(O,I),D=Math.hypot(...d),u=d.map(v=>v/D);return{p:ring(D/k,g).map(([w,e])=>[I[0]+u[0]*e*k,I[1]+u[1]*e*k,z+w]),q:ring(D/k,g)};}),T=[],n=R[0].p.length;
  for(let i=0;i<R.length-1;i++){const c=St[i].j?'joint':ton;for(let j=0;j<n;j++){const h=(j+1)%n,A=R[i].p,B=R[i+1].p,x=h===0;T.push([A[j],A[h],B[h],c,x],[A[j],B[h],B[j],c,x]);}}
  for(const [r,inv] of[[R[0],1],[R[R.length-1],0]]){const o=aire(r.q)>0;for(const [a,b,c] of oreilles(r.q)){const t=[r.p[a],r.p[b],r.p[c]];const x=!!inv&&St[0].I[1]<0;T.push(o===!!inv?[t[0],t[2],t[1],ton,x]:[...t,ton,x]);}}
  const v=T.reduce((q,[a,b,c])=>q+a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]),0);m.push(T.filter(t=>!t[4]).map(([a,b,c,k])=>v>0?[a,b,c,k]:[a,c,b,k]));}
 function chemin(I,O,kk,joints){const pO=(i,q)=>{const v=sub(I[i+1],I[i]);return inter(q,[v[1],-v[0]],O[i],sub(O[i+1],O[i]));};const St=[];I.forEach((p,i)=>{St.push({I:p,O:O[i],k:kk[i]||1});for(const f of joints[i]||[]){const L=Math.hypot(...sub(I[i+1],p)),mx=(A,t)=>A[i].map((v,q)=>lerp(v,A[i+1][q],t));for(const j of[1,0]){const q=mx(I,f+(j?-.05:.05)/L);St.push({I:q,O:pO(i,q),j});}}});return St;}
 function arche(z,s){const I=[[28.3,-.05],[28.3,1.05],[29.2,2.7],[29.2,36.18-29.2],[36.18-21.6,21.6],[12.9,21.6]],O=[[31.25,-.05],[31.25,1.05],[31.25,2.7],[31.25,YK],[XI-(YC-YK),YC+.05],[12.9,YC+.05]];
  const f=p=>[s*p[0],p[1]];sweep(chemin(I.map(f),O.map(f),[1,1,1,1.08,1.08],{2:[.12,.88],3:[.055,.945]}),z,'portique',gorge);
  // platines boulonnées sur le nez, au genou
  const M=MUR(s);for(const y of[3.55,6.1])for(const w of[-.62,.62])rivet(M,z+w,y,2,.075,'fonce');const P=RAMP(s);for(const b of[1.5,19.6])for(const w of[-.62,.62])rivet(P,z+w,b,1.9,.075,'fonce');}
 // nervure extérieure
 function nervure(z,s){const I=[[32.8,-1],[32.8,8.33],[16.33,24.8],[12.9,24.8]],O=[[31.9,-1],[31.9,7.96],[15.96,23.9],[12.9,23.9]],f=p=>[s*p[0],p[1]];sweep(chemin(I.map(f),O.map(f),[1,1.08,1.08,1],{0:[.9],1:[.05,.95]}),z,'portique',(D,g)=>[[1,D],[1,.2+g],[.8,g],[-.8,g],[-1,.2+g],[-1,D]].map(([w,e])=>[w-Math.sign(w)*g,e]));}
 /* ================================================================= TOIT : dalle, traverses, caissons, plafonniers */
 m.part('toit');const xt=XI-(YC-YK);
 balaye(PLAF,[[rect(-48,-xt,48,xt),0]],'coque');balaye(dehors(PLAF,.8),[[rect(-48,-16,48,16),0]],'coque');
 for(const z of[-48,48])fin(PLAF,[[z,-xt,0],[z,xt,0],[z,16,-.8],[z,-16,-.8]],'cadre');
 for(const z of RIBS){const I=[[12.9,21.6],[12.3,21.6],[11.8,22.02],[-11.8,22.02],[-12.3,21.6],[-12.9,21.6]],O=I.map(([x])=>[x,YC+.05]);sweep(chemin(I,O,[],{2:[.27,.73]}),z,'portique',gorge);
  sweep(chemin([[12.9,24.8],[-12.9,24.8]],[[12.9,23.9],[-12.9,23.9]],[],{0:[.5]}),z,'portique',(D,g)=>[[1,D],[1,.2+g],[.8,g],[-.8,g],[-1,.2+g],[-1,D]].map(([w,e])=>[w-Math.sign(w)*g,e]));}
 for(const zc of BAIES){const z0=zc<-41?-46.95:zc-6+DR+.02,z1=zc>41?46.95:zc+6-DR-.02,am=(z0+z1)/2;
  for(let i=0;i<4;i++)for(const [a,b] of[[z0,am],[am,z1]])pave(PLAF,a+.03,-9.2+i*4.6+.03,0,b-.03,-4.6+i*4.6-.03,.16,'panneau',.05);
  for(const s of[1,-1]){const C=(a,b,c)=>PLAF(a,s*b,c);grille(C,z0+.35,9.4,z1-.35,11.3,9,{h:.22,w:.16});
   const H=rect(z0+.35,11.55,z1-.35,12.95);balaye(C,[[H,0],[dec(H,-.05),.38],[dec(H,-.2),.38],[dec(H,-.3),.26]],'cadre',{cap:0});face(C,dec(H,-.3),.26,'blanc');
   pave(C,z0+.03,13.2,0,z1-.03,xt-.35,.14,'panneau2',.05);}
  const D=dehors(PLAF,.8);for(const [a,b] of[[-15.8,-8],[-8,0],[0,8],[8,15.8]])pave(D,zc-6+1.05,a+.04,0,zc+6-1.05,b-.04,.12,'panneau2',.05);}
 /* ================================================================= MUR AVANT : passage de 40 x 16 m */
 m.part('mur_avant');
 const PO=[[18,0],[20,2.1],[20,12.4],[16.4,16],[-16.4,16],[-20,12.4],[-20,2.1],[-18,0]],mur=[[-XI,0],...PO.slice().reverse(),[XI,0],[XI,YK],[xt,YC],[-xt,YC],[-XI,YK]];
 balaye(AV,[[mur,-1],[mur,0]],'coque');balaye(dehors(AV,1),[[mur,0]],'coque');
 // tour de porte : trois ressauts et un filet lumineux, puis l'ébrasement jusqu'au dehors
 balaye(AV,[[decO(PO,2.4),0],[decO(PO,2.4),1.15],[decO(PO,2.15),1.4],[decO(PO,1.5),1.4],[decO(PO,1.42),1.2,'lueur'],[decO(PO,1.12),1.2],[decO(PO,1.04),1.4],[decO(PO,.4),1.4],[decO(PO,.1),1.1],[decO(PO,.1),.72,'lueur'],[decO(PO,.02),.72],[decO(PO,.02),-1.4]],'portique',{ouvert:1});
 balaye(dehors(AV,1),[[decO(PO,2),0],[decO(PO,2),.45],[decO(PO,1.8),.6],[decO(PO,.25),.6],[decO(PO,.02),.4]],'portique',{ouvert:1});
 for(const [a,b,c,d] of[[-22,18.75,-12,23],[-12,18.75,0,23],[0,18.75,12,23],[12,18.75,22,23],[22.75,.2,31,2.4],[22.75,2.4,31,8.4],[22.75,8.4,31,16],[-31,.2,-22.75,2.4],[-31,2.4,-22.75,8.4],[-31,8.4,-22.75,16]])plaque(AV,dansSection(rect(a+.03,b+.03,c-.03,d-.03),.32),0,.14,'panneau',.05);
 balaye(AV,[[[[22.72,0],[22.72,2],[22.72,15.75],[19.75,18.72],[-19.75,18.72],[-22.72,15.75],[-22.72,2],[-22.72,0]],.12],[decO(PO,2.42),.12]],'panneau2',{ouvert:1});
 m.part('champ_de_force',[0,0,-47.55],{note:'surface lumineuse translucide, à masquer pour ouvrir le hangar'});
 face(AV,PO,-.54,'champ');face(AV,PO,-.56,'champ',1);
 /* ================================================================= MUR ARRIÈRE : baie de contrôle, sas, pupitre */
 m.part('mur_arriere');
 balaye(AR,[[SECT,-1],[SECT,0]],'coque');balaye(dehors(AR,1),[[SECT,0]],'coque');
 const lignes=[[.2,2.2],[2.2,10.7],[10.7,23]],pl=(a,b,c,d,k='panneau')=>{if(c-a>.15&&d-b>.15)plaque(AR,dansSection(rect(a+.03,b+.03,c-.03,d-.03),.32),0,.14,k,.05);};
 for(let i=-5;i<5;i++){const a=i*6-(i===-5?1:0),b=i*6+6+(i===4?1:0),c=Math.min(Math.abs(a),Math.abs(b)),pres=c<5;for(const [y0,y1] of lignes){const k=y1<3?'panneau2':'panneau';
   if(y0<10&&pres){if(a<0)pl(a,y0,-5,y1,k);else pl(5,y0,b,y1,k);if(y1>10)pl(a<0?-5:a,9.05,a<0?b:5,y1,k);}
   else if(y0>10&&c<12){pl(a,y0,b,12.85);pl(a,18.15,b,y1);}else pl(a,y0,b,y1,k);}}
 const cadreR=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b0],[a1,b1],[a1,b1],[a0,b1],[a0,b1],[a0,b0]];
 const FB=[[-10.7,13.5],[10.7,13.5],[11.5,14.3],[11.5,16.7],[10.7,17.5],[-10.7,17.5],[-11.5,16.7],[-11.5,14.3]];
 balaye(AR,[[dec(FB,.6),0],[dec(FB,.6),.3],[dec(FB,.5),.4],[dec(FB,.12),.4],[dec(FB,0),.16,'fonce'],[dec(FB,-.12),.16]],'cadre',{cap:0});balaye(AR,[[dec(FB,-.12),.14],[dec(FB,-.13),.15]],'fumee');
 {const q=cadreR(-11.97,12.88,11.97,18.12);balaye(AR,[[[q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]],.1],[dec(FB,.62),.1]],'panneau2',{cap:0});}
 for(const a of[-3.85,3.85])pave(AR,a-.07,13.6,.15,a+.07,17.4,.24,'fonce',.03);
 const SA=[[4,0],[4,6.5],[2.5,8],[-2.5,8],[-4,6.5],[-4,0]];balaye(AR,[[decO(SA,.95),0],[decO(SA,.95),.75],[decO(SA,.8),.9],[decO(SA,.45),.9],[decO(SA,.4),.8,'lueur'],[decO(SA,.32),.8],[decO(SA,.27),.9],[decO(SA,.12),.9],[decO(SA,0),.75],[decO(SA,0),0]],'portique',{ouvert:1});
 balaye(AR,[[[[4.97,0],[4.97,9.02],[4.97,9.02],[-4.97,9.02],[-4.97,9.02],[-4.97,0]],.1],[decO(SA,.97),.1]],'panneau2',{ouvert:1});
 // pupitre mural à droite du sas
 pave(AR,7.95,0,.1,8.85,2.3,.5,'cadre',.06);pave(AR,8.08,1.15,.5,8.72,2.1,.56,'fonce',.03);pave(AR,8.16,1.45,.56,8.64,2.02,.575,'lueur',0);for(let i=0;i<3;i++)pave(AR,8.18+i*.16,1.24,.56,8.3+i*.16,1.35,.59,'acier',.01);
 m.part('sas',[0,0,46.7],{note:'vantail : translation de +8 en Y pour ouvrir'});
 {const E=[[3.98,.02],[3.98,6.5],[2.5,7.98],[-2.5,7.98],[-3.98,6.5],[-3.98,.02]],E8=[[3.98,.02],[3.98,6.5],[2.5,7.98],[0,7.98],[-2.5,7.98],[-3.98,6.5],[-3.98,.02],[0,.02]],B8=[[1,3],[1,4.7],[.75,4.95],[0,4.95],[-.75,4.95],[-1,4.7],[-1,3],[0,3]],q=(k)=>E8.map((p,i)=>[lerp(p[0],B8[i][0],k),lerp(p[1],B8[i][1],k)]);
  balaye(AR,[[E8,.02],[E8,.34],[q(.12),.42],[q(.16),.42,'fonce'],[q(.18),.16,'cadre'],[q(.86),.74,'fonce'],[q(.9),.62],[B8,.62],[B8,.9]],'cadre');
  for(const [i,j] of[[1,1],[5,5],[6,6],[0,0]]){const a=q(.19)[i],b=q(.88)[j];m.bar(AR(a[0],a[1],.2),AR(b[0],b[1],.76),.2,.16,'portique',{ink:false,up:[0,0,1]});}
  pave(AR,-.45,3.5,.9,.45,4.45,1,'fonce',.05);}
 /* ================================================================= CUVES CRYO : Ø 4 m, 8 m de haut */
 let g=0;const al=()=>(g=(g*16807+11)%2147483647)/2147483647;
 for(const [i,x,z] of[[1,-26,-41.4],[2,26,-41.4],[3,-26,41.4],[4,26,41.4]]){m.part('cuve_'+i,[x,0,z]);m.pose({p:[x,0,z],ry:x<0?-90:90},()=>{ // tuyaux vers l'allée centrale
   const n=40,rev=(R,ton)=>{for(let q=0;q<R.length-1;q++){const [A,k]=R[q],B=R[q+1][0],N=A.length,T=[];for(let j=0;j<N;j++){const h=(j+1)%N;T.push([A[j],B[j],B[h],k||ton],[A[j],B[h],A[h],k||ton]);}m.push(T.filter(([a,b,c])=>Math.hypot(...sub(a,b))>1e-6&&Math.hypot(...sub(b,c))>1e-6&&Math.hypot(...sub(a,c))>1e-6));}},rond=(y,r)=>Array.from({length:n},(_,k)=>{const t=k/n*2*Math.PI;return[Math.cos(t)*r,y,Math.sin(t)*r];});
   rev([[-.02,2],[2.5,2,'acier'],[2.55,2.15,'acier'],[2.85,2.15,'acier'],[2.9,2],[5.2,2,'acier'],[5.25,2.15,'acier'],[5.55,2.15,'acier'],[5.6,2],[6.75,2],[7.15,1.88],[7.48,1.56],[7.69,1.08],[7.77,.62,'acier'],[7.97,.58,'acier'],[8,0]].map(([y,r,k])=>[rond(y,r),k]),'cuve');
   for(let k=0;k<4;k++){const t=k*Math.PI/2+Math.PI/4;for(const y of[2.7,5.4])m.box([Math.cos(t)*2.16-.14,y-.17,Math.sin(t)*2.16-.14],[Math.cos(t)*2.16+.14,y+.17,Math.sin(t)*2.16+.14],0,'acier',{ink:false});}
   // hublot, tubulures
   {const H=(a,b,c)=>[a,6.25+b,1.93+c],o=r=>Array.from({length:14},(_,k)=>[Math.cos(k/7*Math.PI)*r,Math.sin(k/7*Math.PI)*r]);balaye(H,[[o(.3),0],[o(.3),.13],[o(.26),.17],[o(.19),.17],[o(.18),.13]],'acier',{cap:0});face(H,o(.18),.13,'fumee');}
   m.tube([[1.05,7.35,0],[1.05,8.05,0],[1.2,8.22,0],[1.5,8.22,0],[1.62,8.05,0],[1.62,7.2,0]],.09,'acier',{n:6,m:8,ink:false});
   m.tube([[1.95,1.62,0],[2.35,1.62,0],[2.52,1.5,0],[2.55,1.2,0],[2.55,.3,0]],.13,'acier',{n:7,m:8,ink:false});m.cyl([2.55,.05,0],[2.55,.42,0],.2,8,'fonce',{ink:false});
   // gangue de glace : couronne irrégulière à facettes
   g=i*7919;const N=48,bas=[],mil=[],haut=[],pics=Array.from({length:11},(_,k)=>({t:(k+al()*.8)/11*2*Math.PI,a:.35+al()*1.15,w:.2+al()*.26}));
   for(let k=0;k<N;k++){const t=k/N*2*Math.PI;let h=.3+al()*.12;for(const q of pics){const e=Math.abs(((t-q.t+3*Math.PI)%(2*Math.PI))-Math.PI);h=Math.max(h,.25+q.a*(1-e/q.w));}const c=Math.cos(t),s=Math.sin(t),r=2.5+h*.24+al()*.12,rm=2.2+h*.05+al()*.09;bas.push([c*r,-.02,s*r]);mil.push([c*rm,h*.45,s*rm]);haut.push([c*2.03,h,s*2.03]);}
   rev([[bas],[mil],[haut]],'glace');});}
 return m;};
