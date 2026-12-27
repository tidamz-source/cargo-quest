import {Model,lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
// Avant-poste Banquise (Kestrel) : vieux puits Orion PUITS-04 posé sur un bloc de banquise.
// Module octogonal jaune, baie à l'avant (-Z) avec portique et tablier, derrick à gauche, réservoirs, conteneurs habités sur le toit, tourelle.
export const def={id:'avant_poste_banquise',nom:'Avant-poste Banquise',sous:'Système de Kestrel · PUITS-04 · Orion Co.',unite:'m',
  cible:{H:44},
  tons:{
    neige:{c:'#eaf4f8',r:.85},neigeO:{c:'#d6e6ee',r:.9},glace:{c:'#8fd8e8',r:.12,cc:1},glaceC:{c:'#c4ecf4',r:.18,cc:1},glaceD:{c:'#5fb0c8',r:.12,cc:1},
    jaune:{c:'#c9a23a',r:.6,d:1},jauneH:{c:'#e8c020',r:.5},noir:{c:'#222428',r:.6},
    acier:{c:'#4a5058',r:.45,m:.5,d:1},acierC:{c:'#8a9098',r:.35,m:.7},acierD:{c:'#33373c',r:.5,m:.4,d:1},sombre:{c:'#16191c',r:.7,d:1},
    rouille:{c:'#a8562c',r:.8},gris:{c:'#7d8580',r:.7},bleuC:{c:'#5d6f7e',r:.7},
    ambre:{c:'#ff9a3c',e:2},cyan:{c:'#6be8ff',e:2},rouge:{c:'#e0483c',e:3},
    grillage:{c:'#9aa0a6',r:.5,m:.5,a:.4,d:1},vapeur:{c:'#f4f8fa',r:.9,a:.32},banniere:{c:'#3a3f48',r:.9,d:1},emblem:{c:'#c8ccd2',r:.8,d:1},
    bache:{c:'#6a6f58',r:.9},caisse:{c:'#5a6440',r:.8}},
  reglables:[['jaune','Peinture Orion'],['glace','Glace'],['cyan','Balisage']],
  lissage:30,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const qb=(a,b,ton)=>m.box(a,b,0,ton),bx=(a,b,c,ton)=>m.box(a,b,c,ton);
  const lat=(P,ton,n,c=[0,0,0])=>m.lathe([c[0],c[1],c[2]],[c[0],c[1]+1,c[2]],P.map(([y,r])=>[y,Math.max(r,.01)]),n,ton,{ang:28});
  const quad=(T,a,b,c,d,ton)=>{T.push([a,b,c,ton],[a,c,d,ton]);};
  const GY=-5;// dessus de la banquise
  // ---------- 1. bloc de banquise
  {const N=30,O=[];for(let i=0;i<N;i++){const a=i/N*2*Math.PI,k=.86+.16*rnd()+(i%5===0?-.07:0);let x=Math.sin(a)*30*k,z=-Math.cos(a)*22.5*k-1;
      if(z<-20&&Math.abs(x)<9)z=-22.5;O.push([x,z]);}
    const ring=(s,y,j=0)=>O.map(([x,z],i)=>[x*s+(j?(rnd()-.5)*j:0),y+(j?(rnd()-.5)*j*.6:0),z*s+(j?(rnd()-.5)*j:0)]);
    const R=[ring(1,GY),ring(1.03,GY-1.2),ring(1.02,GY-3.4,.8),ring(.99,GY-6.5,1),ring(.86,GY-9,1.6),ring(.66,GY-11,1.6),ring(.4,GY-13.5,1.4),ring(.16,GY-15.5,1)];
    const T=[],tone=['neige','glaceC','glace','glaceC','glace','glaceD','glaceD'];
    for(let r=0;r<R.length-1;r++)for(let i=0;i<N;i++){const j=(i+1)%N;quad(T,R[r][i],R[r][j],R[r+1][j],R[r+1][i],tone[r]);}
    const tip=[2,GY-17,0],top=[0,GY,0];for(let i=0;i<N;i++){const j=(i+1)%N;T.push([R[R.length-1][i],R[R.length-1][j],tip,'glaceD']);T.push([top,R[0][j],R[0][i],'neige']);}
    m.solid(T,{ink:false});
    // stalactites de glace sous le rebord
    for(let i=0;i<N;i++){if(rnd()<.35)continue;const p=R[3][i],L=2+rnd()*4;m.cyl([p[0]*.97,p[1]+.6,p[2]*.97],[p[0]*.97,p[1]-L,p[2]*.97],.6+rnd()*.5,5,'glaceC',{r1:.02});}
    for(let i=0;i<10;i++){const p=R[5][(i*3)%N],L=3+rnd()*4;m.cyl([p[0]*.95,p[1]+.6,p[2]*.95],[p[0]*.95,p[1]-L,p[2]*.95],1+rnd()*.6,5,'glaceD',{r1:.02});}}
  // congères et blocs de glace posés
  for(const [x,z,s] of[[-14,-17,2.2],[17,-21,1.6],[24,4,2.4],[-26,14,2],[8,17,2.6],[-8,19,1.8],[27,-10,1.4]])m.rock([x,GY+.2,z],[s*1.6,s*.6,s*1.2],x*7+z,['neige','neigeO','glaceC']);
  // éclats de glace en orbite
  for(const [x,y,z,s] of[[-38,8,-10,1.6],[36,2,-22,2],[40,14,10,1.2],[-34,-12,18,1.5],[30,-16,-8,1.1]])m.rock([x,y,z],[s,s*.8,s*.9],x+y*3,['glaceC','glace','glaceD']);
  // ---------- 2. module PUITS-04 (octogone, face plate vers l'avant)
  const R0=18,Y0=GY-.6,Y1=4,Y2=6.6;
  const cor=k=>{const t=(22.5+45*k)*Math.PI/180;return[R0*Math.sin(t),-R0*Math.cos(t)];};
  {const T=[];for(let k=0;k<8;k++){const [x0,z0]=cor(k-1),[x1,z1]=cor(k);
      if(k===0){// face avant percée pour la baie
        const H=[-6,-4.4,6,4.4];quad(T,[x0,Y0,z0],[H[0],Y0,z0],[H[0],Y1,z0],[x0,Y1,z0],'jaune');quad(T,[H[2],Y0,z0],[x1,Y0,z1],[x1,Y1,z1],[H[2],Y1,z1],'jaune');
        quad(T,[H[0],Y0,z0],[H[2],Y0,z0],[H[2],H[1],z0],[H[0],H[1],z0],'jaune');quad(T,[H[0],H[3],z0],[H[2],H[3],z0],[H[2],Y1,z0],[H[0],Y1,z0],'jaune');}
      else quad(T,[x0,Y0,z0],[x1,Y0,z1],[x1,Y1,z1],[x0,Y1,z0],'jaune');
      quad(T,[x0,Y1,z0],[x1,Y1,z1],[x1,Y2,z1],[x0,Y2,z0],'acier');
      T.push([[0,Y2,0],[x1,Y2,z1],[x0,Y2,z0],'acier']);}
    m.solid(T,{ink:false});
    // corniche, arêtes et bandeau
    for(let k=0;k<8;k++){const [x,z]=cor(k);m.box([x-.35,Y0,z-.35],[x+.35,Y2+.2,z+.35],.12,'acierD');}
    for(let k=0;k<8;k++){const [x0,z0]=cor(k-1),[x1,z1]=cor(k);m.cyl([x0*1.01,Y2+.15,z0*1.01],[x1*1.01,Y2+.15,z1*1.01],.35,4,'acierD');m.cyl([x0*1.005,Y1,z0*1.005],[x1*1.005,Y1,z1*1.005],.18,4,'acierD');
      // neige sur le toit et glaçons au bord
      if(k!==0)for(let i=1;i<4;i++){const t=i/4+(rnd()-.5)*.1,x=lerp(x0,x1,t)*1.02,z=lerp(z0,z1,t)*1.02;m.cyl([x,Y2,z],[x,Y2-1-rnd()*1.8,z],.25,4,'glaceC',{r1:.02});}}
    const S=[],sr=.9;for(let k=0;k<8;k++){const [x0,z0]=cor(k-1),[x1,z1]=cor(k);S.push([[0,Y2+.35,0],[x1*sr,Y2+.35,z1*sr],[x0*sr,Y2+.35,z0*sr],'neige']);
      quad(S,[x0*sr,Y2+.35,z0*sr],[x1*sr,Y2+.35,z1*sr],[x1*.97,Y2+.02,z1*.97],[x0*.97,Y2+.02,z0*.97],'neige');}m.solid(S,{ink:false});
    // grilles d'aération et trappes sur les pans
    for(const k of[1,-1,2,-2]){const [x0,z0]=cor(k-1),[x1,z1]=cor(k),cx=(x0+x1)/2,cz=(z0+z1)/2,n=[cx/Math.hypot(cx,cz),0,cz/Math.hypot(cx,cz)],tg=[-n[2],0,n[0]];
      for(let i=0;i<4;i++){const y=.4+i*.55,a=[cx+n[0]*.1-tg[0]*2,y,cz+n[2]*.1-tg[2]*2],b=[cx+n[0]*.1+tg[0]*2,y,cz+n[2]*.1+tg[2]*2];m.cyl(a,b,.14,4,'acierD');}
      m.box([cx-tg[0]*2.3+n[0]*.02-.1,-.1,cz-tg[2]*2.3+n[2]*.02-.1],[cx+tg[0]*2.3+n[0]*.06+.1,2.3,cz+tg[2]*2.3+n[2]*.06+.1],.1,'acier');}}
  // ---------- 3. baie : tunnel, portique et tablier
  const zf=-R0*Math.cos(Math.PI/8),zm=zf-3;
  {const T=[];const zb=-5;// tunnel intérieur
    quad(T,[-6,-4.4,zf],[-6,-4.4,zb],[-6,4.4,zb],[-6,4.4,zf],'acierD');quad(T,[6,-4.4,zb],[6,-4.4,zf],[6,4.4,zf],[6,4.4,zb],'acierD');
    quad(T,[-6,4.4,zf],[-6,4.4,zb],[6,4.4,zb],[6,4.4,zf],'acier');quad(T,[-6,-4.4,zb],[-6,-4.4,zf],[6,-4.4,zf],[6,-4.4,zb],'acier');
    quad(T,[-6,-4.4,zb],[6,-4.4,zb],[6,4.4,zb],[-6,4.4,zb],'sombre');m.solid(T,{ink:false});
    for(let i=0;i<4;i++){const z=zf+1.5+i*2.6;qb([-5.95,3.2,z],[-5.8,3.7,z+1.4],'cyan');qb([5.8,3.2,z],[5.95,3.7,z+1.4],'cyan');}
    qb([-4,-.3,zb+.05],[4,.3,zb+.15],'cyan');
    // portique en saillie, angles hauts coupés
    bx([-8.4,-5,zm],[-6,4.6,zf+.4],.35,'acier');bx([6,-5,zm],[8.4,4.6,zf+.4],.35,'acier');bx([-8.4,4.4,zm],[8.4,6.6,zf+.4],.4,'acier');bx([-8.4,-5.2,zm],[8.4,-4.4,zf+.4],.25,'acier');
    m.solid([[[-6,4.4,zm-.02],[-6,2.6,zm-.02],[-4.2,4.4,zm-.02],'acierD'],[[6,4.4,zm-.02],[4.2,4.4,zm-.02],[6,2.6,zm-.02],'acierD']],{ink:false});
    for(let i=0;i<6;i++){const y=-4.4+i*1.5;for(const x of[-7.2,7.2]){m.solid([[[x-1,y,zm-.06],[x+1,y+.9,zm-.06],[x+1,y+1.5,zm-.06],i%2?'noir':'jauneH'],[[x-1,y,zm-.06],[x+1,y+1.5,zm-.06],[x-1,y+.6,zm-.06],i%2?'noir':'jauneH']],{ink:false});}}
    for(let i=0;i<8;i++){const x=-7.6+i*2.1;qb([x,5,zm-.08],[x+1.05,6,zm-.02],i%2?'noir':'jauneH');}
    qb([-3,4.1,zm+.2],[3,4.38,zm+.9],'cyan');
    // tablier en porte-à-faux, bandes chauffantes et chevrons
    const za=zm-12;bx([-6.6,-5.3,za],[6.6,-4.5,zm+.3],.2,'acierC');
    for(let i=0;i<7;i++){const z=za+.6+i*1.7;for(const x of[-6.3,5.5]){qb([x,-4.52,z],[x+.8,-4.42,z+.85],'jauneH');qb([x,-4.52,z+.85],[x+.8,-4.42,z+1.7],'noir');}}
    for(const x of[-2.6,2.6])qb([x-.3,-4.5,za+.6],[x+.3,-4.44,zm-.6],'neigeO');
    for(const x of[-5.8,5.8])m.cyl([x,-5.3,za+1.5],[x*.8,GY-6,za+9],.3,6,'acierD');
    qb([-6.4,-4.44,za+.1],[6.4,-4.38,za+.5],'cyan');}
  // ---------- 4. derrick et tête de forage (à gauche)
  {const cx=22,cz=5,b=3.3,t=1.3,y0=GY,y1=22,L=8,leg=(i,y)=>{const s=lerp(b,t,(y-y0)/(y1-y0)),sx=i<2?-1:1,sz=i%3===0?-1:1;return[cx+sx*s,y,cz+sz*s];};
    for(let i=0;i<4;i++)m.cyl(leg(i,y0),leg(i,y1),.28,4,'acierC');
    for(let l=0;l<L;l++){const ya=lerp(y0,y1,l/L),yb=lerp(y0,y1,(l+1)/L);for(const [i,j] of[[0,1],[1,2],[2,3],[3,0]]){m.cyl(leg(i,yb),leg(j,yb),.14,4,'acierC');m.cyl(leg(i,ya),leg(j,yb),.1,4,'acier');m.cyl(leg(j,ya),leg(i,yb),.1,4,'acier');}}
    m.box([cx-2.4,y1,cz-2.4],[cx+2.4,y1+.5,cz+2.4],.1,'acier');
    for(const [a,c] of[[[-2.4,-2.4],[2.4,-2.4]],[[2.4,-2.4],[2.4,2.4]],[[2.4,2.4],[-2.4,2.4]],[[-2.4,2.4],[-2.4,-2.4]]])m.cyl([cx+a[0],y1+1.4,cz+a[1]],[cx+c[0],y1+1.4,cz+c[1]],.08,4,'jauneH');
    for(const [a,c] of[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]])m.cyl([cx+a,y1+.5,cz+c],[cx+a,y1+1.4,cz+c],.07,4,'jauneH');
    m.cyl([cx,y1+.5,cz],[cx,y1+2.6,cz],.35,6,'acierD');m.lathe([cx,y1+2.5,cz],[cx,y1+3.6,cz],[[0,.4],[.6,.45],[1,.01]],8,'rouge',{ang:30});
    // colonne de forage et tête jaune, côté extérieur
    const dx=cx+4.6;m.cyl([dx,GY-6,cz],[dx,17,cz],.9,10,'acierC',{b:.1});
    bx([dx-1.8,11,cz-1.8],[dx+1.8,15,cz+1.8],.3,'jaune');bx([dx-1.2,15,cz-1.2],[dx+1.2,16.4,cz+1.2],.2,'acierD');bx([cx+b*.85,12,cz-1],[dx-.9,14,cz+1],.2,'jaune');
    const H=[];for(let k=0;k<=40;k++){const a=k/40*Math.PI*7,y=lerp(GY-1,4,k/40);H.push([dx+Math.cos(a)*1.6,y,cz+Math.sin(a)*1.6]);}m.tube(H,.28,'acierC',{n:5,m:120});
    m.cyl([dx,GY+.05,cz],[dx,GY+.3,cz],2.4,14,'glaceD');
    // treuil au pied et câbles vers le toit
    m.cyl([cx-3.5,GY+1.4,cz-3],[cx-3.5,GY+1.4,cz+1],1.2,14,'jaune');m.box([cx-4.4,GY,cz-3.4],[cx-2.6,GY+1,cz+1.4],.15,'acierD');
    const cab=(a,b,s)=>{const P=[];for(let k=0;k<=10;k++){const t=k/10;P.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)-Math.sin(t*Math.PI)*s,lerp(a[2],b[2],t)]);}m.tube(P,.08,'noir',{n:3,m:20});};
    cab([cx-1,y1,cz-1],[9,8.2,1.5],2.2);cab([cx-1,y1-2,cz+1],[12,Y2+1,8],1.6);cab([dx,16.5,cz],[cx+1,y1,cz],.4);}
  // ---------- 5. réservoirs couchés et tuyaux (avant gauche)
  for(const x of[24.5,19.5]){const z0=-19,z1=-8;m.lathe([x,GY+2.6,z0],[x,GY+2.6,z1],[[0,.01],[.04,1.6],[.12,2.2],[.88,2.2],[.96,1.6],[1,.01]],16,'acierC',{ang:30});
    for(const z of[z0+2.5,z1-2.5]){m.box([x-2,GY,z-.5],[x+2,GY+1.2,z+.5],.15,'acierD');m.cyl([x-2.25,GY+2.6,z],[x+2.25,GY+2.6,z],.14,4,'acierD');}
    m.lathe([x,GY+4.75,z0+1.5],[x,GY+5.1,z1-1.5],[[0,.01],[.2,1.1],[.8,1.1],[1,.01]],6,'neige',{ang:30});
    m.tube([[x,GY+3.6,z1-.4],[x,GY+3.6,z1+1.4],[x-2,GY+3,z1+2.4],[15.6,GY+3,z1+2.6]],.35,'acier',{n:6,m:16});}
  // tuyaux qui partent de la façade vers des trous dans la glace
  for(const [x,s] of[[10,-1],[8.6,-1],[-9.5,1]]){m.tube([[x,1.5,zf-.2],[x,1.5,zf-2],[x-s*.6,GY+.6,zf-4],[x-s*2.5,GY+.5,zf-8]],.4,'acierC',{n:6,m:18});m.cyl([x-s*2.5,GY+.05,zf-8],[x-s*2.5,GY+.25,zf-8],1,10,'glaceD');}
  // ---------- 6. conteneurs habités sur le toit
  const cont=(a,b,ton,fen,axe='x')=>{bx(a,b,.12,ton);const L=axe==='x'?b[0]-a[0]:b[2]-a[2],n=Math.floor(L/.75);
    for(let i=1;i<n;i++){const t=i/n;if(axe==='x'){const x=lerp(a[0],b[0],t);for(const z of[a[2]-.06,b[2]-.04])qb([x-.12,a[1]+.25,z],[x+.12,b[1]-.25,z+.1],ton);}
      else{const z=lerp(a[2],b[2],t);for(const x of[a[0]-.06,b[0]-.04])qb([x,a[1]+.25,z-.12],[x+.1,b[1]-.25,z+.12],ton);}}
    for(const x of[a[0],b[0]])for(const z of[a[2],b[2]])m.box([x-.2,a[1],z-.2],[x+.2,b[1],z+.2],.05,'acierD');
    m.box([a[0]+.3,b[1]-.02,a[2]+.3],[b[0]-.3,b[1]+.3,b[2]-.3],.12,'neige');
    for(const [x,y,z,w,h] of fen)qb([x-w/2,y-h/2,z-.12],[x+w/2,y+h/2,z+.05],'ambre');};
  cont([-7,Y2+.4,-10],[3,Y2+3.6,-6.4],'rouille',[[-4.5,Y2+2.1,-10,1.6,1.2],[0,Y2+2.1,-10,1.6,1.2]]);
  cont([-1,Y2+.4,-6],[9,Y2+3.6,-2.4],'gris',[[6,Y2+2.1,-6,1.6,1.2]]);
  cont([-5,Y2+3.7,-8.6],[5,Y2+6.9,-5],'bleuC',[[-2.5,Y2+5.3,-8.6,1.6,1.2],[2,Y2+5.3,-8.6,1.6,1.2]]);
  qb([-7.6,Y2+.4,-9.2],[-7.02,Y2+3.1,-7.4],'acierD');
  // échelle et rambarde
  for(let i=0;i<6;i++)m.cyl([3.2,Y2+.6+i*.5,-10.2],[4.2,Y2+.6+i*.5,-10.2],.05,3,'acierC');for(const x of[3.2,4.2])m.cyl([x,Y2+.4,-10.2],[x,Y2+3.7,-10.2],.06,4,'acierC');
  {const P=[];for(const k of[1,2,3,4,5])P.push(cor(k));for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];m.cyl([a[0]*.94,Y2+1.5,a[1]*.94],[b[0]*.94,Y2+1.5,b[1]*.94],.07,4,'acierC');
    for(let k=0;k<3;k++){const t=k/3;m.cyl([lerp(a[0],b[0],t)*.94,Y2+.3,lerp(a[1],b[1],t)*.94],[lerp(a[0],b[0],t)*.94,Y2+1.5,lerp(a[1],b[1],t)*.94],.06,4,'acierC');}}}
  // bannière de la Meute, mât et paraboles
  {const x=-3.5,z=-6.8,y=Y2+6.9;m.cyl([x,y,z],[x,y+5,z],.1,5,'acierC');m.cyl([x,y+4.8,z],[x+2.4,y+4.8,z],.06,4,'acierC');
    const T=[];quad(T,[x+.1,y+4.7,z],[x+2.3,y+4.7,z],[x+2.3,y+1.6,z],[x+.1,y+1.6,z],'banniere');T.push([[x+.1,y+1.6,z],[x+2.3,y+1.6,z],[x+1.2,y+.8,z],'banniere']);
    T.push([[x+.7,y+3.8,z-.03],[x+1.7,y+3.8,z-.03],[x+1.2,y+2.2,z-.03],'emblem'],[[x+.7,y+3.8,z-.03],[x+.9,y+4.3,z-.03],[x+1,y+3.6,z-.03],'emblem'],[[x+1.7,y+3.8,z-.03],[x+1.4,y+3.6,z-.03],[x+1.5,y+4.3,z-.03],'emblem']);m.solid(T,{ink:false});}
  for(const [x,y,z,r,ay] of[[2.6,Y2+6.9,-6.5,1.6,.9],[7.5,Y2+3.6,-3.5,1,.5]]){m.cyl([x,y,z],[x,y+1.5,z],.1,5,'acierC');const d=[Math.sin(ay)*.6,.8,-Math.cos(ay)*.6],c=[x+d[0]*.4,y+1.6,z+d[2]*.4];
    m.lathe(c,[c[0]+d[0]*.8,c[1]+d[1]*.8,c[2]+d[2]*.8],[[0,.15],[.25,r*.55],[.6,r*.85],[1,r]],16,'acierC',{ang:40});m.cyl(c,[c[0]+d[0]*1.6,c[1]+d[1]*1.6,c[2]+d[2]*1.6],.05,3,'acierD');}
  // tourelle improvisée
  {const c=[-11,Y2+.35,-6];m.cyl(c,[c[0],c[1]+1.1,c[2]],1.6,10,'acierD',{b:.15});m.lathe([c[0],c[1]+1.1,c[2]],[c[0],c[1]+2.8,c[2]],[[0,1.4],[.5,1.25],[1,.4]],10,'acier',{ang:30});
    const d=[-.45,.15,-.88];for(const o of[-.35,.35]){const s=[c[0]-o*.88,c[1]+2,c[2]+o*.45];m.cyl(s,[s[0]+d[0]*4.6,s[1]+d[1]*4.6,s[2]+d[2]*4.6],.16,6,'acierC');}
    m.box([c[0]-.6,c[1]+2.4,c[2]-.4],[c[0]+.6,c[1]+3,c[2]+.4],.1,'acierD');}
  // treuil sur le toit
  {const c=[11,Y2+.35,4];m.box([c[0]-1.8,c[1],c[2]-2.6],[c[0]+1.8,c[1]+.6,c[2]+2.6],.1,'acierD');m.cyl([c[0],c[1]+1.9,c[2]-2.2],[c[0],c[1]+1.9,c[2]+2.2],1.3,14,'jaune');
    for(const z of[-2.4,2.4])m.box([c[0]-.3,c[1],c[2]+z-.2],[c[0]+.3,c[1]+3,c[2]+z+.2],.08,'acier');}
  // projecteurs
  for(const [x,z,ay] of[[9,-12,-.4],[-13.5,-9,.6]]){m.cyl([x,Y2+.3,z],[x,Y2+4,z],.1,5,'acierC');m.box([x-.6,Y2+4,z-.4],[x+.6,Y2+4.7,z+.4],.08,'acierD');qb([x-.45,Y2+4.1,z-.45],[x+.45,Y2+4.6,z-.38],'ambre');}
  // caisses sur le toit
  for(const [x,z] of[[-4,4],[-1.5,5]])m.box([x-1,Y2+.35,z-1],[x+1,Y2+1.8,z+1],.12,'caisse');
  // ---------- 7. cheminées de vapeur (arrière droit)
  for(const [x,z,h] of[[-16.5,3,8],[-18,6,6]]){m.cyl([x,GY,z],[x,h,z],.8,10,'acier',{b:.1});m.cyl([x,h,z],[x,h+.5,z],1,10,'acierD');
    for(let k=0;k<5;k++){const y=h+1.2+k*1.5,r=.9+k*.45;m.lathe([x-k*.5,y-r*.7,z-k*.2],[x-k*.5,y+r*.7,z-k*.2],[[0,.01],[.25,r*.8],[.5,r],[.75,r*.8],[1,.01]],8,'vapeur',{ang:50});}}
  m.tube([[-15.6,1.5,0],[-17.4,1.5,1.8],[-17.6,-1,3]],.35,'acierC',{n:6,m:12});
  // ---------- 8. grillage, caisses, brise-glace (avant droit et avant gauche)
  {const P=[[-15,-12],[-20,-15.5],[-26,-14],[-28.5,-9]];for(let i=0;i<P.length;i++){const [x,z]=P[i];m.cyl([x,GY,z],[x,GY+4.2,z],.09,5,'acierC');}
    const T=[];for(let i=0;i<P.length-1;i++){const [x0,z0]=P[i],[x1,z1]=P[i+1];quad(T,[x0,GY+.2,z0],[x1,GY+.2,z1],[x1,GY+4,z1],[x0,GY+4,z0],'grillage');
      m.cyl([x0,GY+4.1,z0],[x1,GY+4.1,z1],.06,4,'acierC');}m.solid(T,{ink:false});}
  for(const [x,z,s,t] of[[-19,-19,1.4,'caisse'],[-21.4,-18,1.1,'caisse'],[-20,-17,1,'acierD']])m.box([x-s,GY,z-s],[x+s,GY+s*1.6,z+s],.12,t);
  m.tarp([[-23.4,GY+2.4,-20],[-17,GY+2.4,-21],[-17,GY+1.6,-16.6],[-23.4,GY+1.6,-15.6]],.5,'bache');
  {const c=[12,GY,-21],w=1.6;m.box([c[0]-2.4,c[1]+.7,c[2]-1.4],[c[0]+2.4,c[1]+1.9,c[2]+1.4],.3,'gris');m.box([c[0]-1.6,c[1]+1.9,c[2]-1.2],[c[0]+.4,c[1]+3.2,c[2]+1.2],.25,'gris');
    qb([c[0]-1.5,c[1]+2.3,c[2]-1.24],[c[0]+.2,c[1]+3,c[2]-1.18],'sombre');for(const z of[-w,w])m.box([c[0]-2.6,c[1],c[2]+z-.4],[c[0]+2.6,c[1]+1,c[2]+z+.4],.35,'noir');
    m.box([c[0]+2.4,c[1]+.3,c[2]-1.6],[c[0]+3.1,c[1]+1.6,c[2]+1.6],.15,'acierC');m.box([c[0]-1.6,c[1]+3.2,c[2]-1.2],[c[0]+.4,c[1]+3.5,c[2]+1.2],.1,'neige');}
  return m;};
