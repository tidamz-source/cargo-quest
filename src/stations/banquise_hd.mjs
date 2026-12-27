import {Model,lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
// Avant-poste Banquise, version détaillée, relevée sur la planche de Damien.
// Bloc de banquise à falaises stratifiées et dessous en pointe, couche de neige irrégulière, congères.
// Module PUITS-04 octogonal : peinture Orion usée, coulures de rouille, joints, pochoir, bandeau acier givré, glaçons.
// Baie à l'avant (-Z) : portique à angles coupés, hachures, tunnel nervuré ; tablier en porte-à-faux.
export const def={id:'avant_poste_banquise',nom:'Avant-poste Banquise',sous:'Système de Kestrel · PUITS-04 · Orion Co.',unite:'m',
  cible:{H:50},
  tons:{
    neige:{c:'#eef6fa',r:.88},neigeO:{c:'#dce9f0',r:.9},neigeT:{c:'#b9c6cf',r:.9},trace:{c:'#b3c0ca',r:.9,d:1},givre:{c:'#e6f2f7',r:.6,d:1},
    glace:{c:'#86d2e4',r:.1,cc:1},glaceC:{c:'#c2ebf4',r:.16,cc:1},glaceD:{c:'#4fa6c2',r:.1,cc:1},glaceF:{c:'#2f7f9e',r:.1,cc:1},stal:{c:'#d4f2f8',r:.08,cc:1},
    jaune:{c:'#c9a23a',r:.62,d:1},jauneS:{c:'#a9852c',r:.75,d:1},jauneC:{c:'#d8b44c',r:.6,d:1},coulure:{c:'#7a4a24',r:.85,d:1},joint:{c:'#5a4a22',r:.8,d:1},pochoir:{c:'#2b2e33',r:.7,d:1},
    hazJ:{c:'#e8bf20',r:.55,d:1},hazN:{c:'#1e2024',r:.6,d:1},
    acier:{c:'#4a5058',r:.45,m:.5},acierC:{c:'#8d939b',r:.35,m:.7},acierT:{c:'#a9afb6',r:.3,m:.75},acierD:{c:'#30343a',r:.5,m:.4},acierF:{c:'#3b4047',r:.5,m:.4,d:1},sombre:{c:'#12151a',r:.8,d:1},
    rouille:{c:'#a9542a',r:.8},rouilleC:{c:'#c06a34',r:.75},rouilleS:{c:'#6e3a1e',r:.9,d:1},gris:{c:'#7f8783',r:.7},grisS:{c:'#5d6461',r:.75,d:1},bleuC:{c:'#6a7a86',r:.7},
    ambre:{c:'#ffa046',e:2.2},cyan:{c:'#6be8ff',e:2.2},rouge:{c:'#ff4a3a',e:3.5},lampe:{c:'#fff1c8',e:3},
    faisceau:{c:'#fff3d6',r:1,a:.06,d:1},grillage:{c:'#a2a8ae',r:.5,m:.5,a:.38,d:1},vapeur:{c:'#f4f8fa',r:.95,a:.22},
    banniere:{c:'#3a3f48',r:.9,d:1},emblem:{c:'#cfd3d8',r:.8,d:1},bache:{c:'#6a6f58',r:.9},caisse:{c:'#59633f',r:.8},caisseD:{c:'#444c31',r:.8},
    vitre:{c:'#1d2a33',r:.1,cc:1},pneu:{c:'#1c1d20',r:.9}},
  reglables:[['jaune','Peinture Orion'],['glace','Glace'],['cyan','Balisage'],['neige','Neige']],
  lissage:32,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  // ---------- outils
  let seed=17;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const H=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;};
  const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return lerp(lerp(H(i,j),H(i+1,j),u),lerp(H(i,j+1),H(i+1,j+1),u),v);};
  const fbm=(x,z)=>(vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.3+vn(x*4.3+1,z*4.3+9)*.15);
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const qb=(a,b,ton)=>m.box(a,b,0,ton),bx=(a,b,c,ton)=>m.box(a,b,c,ton);
  const quad=(T,a,b,c,d,ton)=>{T.push([a,b,c,ton],[a,c,d,ton]);};
  // anneaux empilés d'un pôle à l'autre : enroulement cohérent, volume fermé
  const sphereish=(poleA,R,poleB,tone)=>{const T=[],n=R[0].length;for(let i=0;i<n;i++){const j=(i+1)%n;T.push([poleA,R[0][j],R[0][i],tone(0,i,poleA)]);}
    for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,c=mul(add(add(R[r][i],R[r][j]),add(R[r+1][i],R[r+1][j])),.25),t=tone(r+1,i,c);T.push([R[r][i],R[r][j],R[r+1][j],t],[R[r][i],R[r+1][j],R[r+1][i],t]);}
    const L=R[R.length-1];for(let i=0;i<n;i++){const j=(i+1)%n;T.push([L[i],L[j],poleB,tone(R.length,i,poleB)]);}return m.solid(T,{ink:false});};
  // couche de neige sur une forme : contour(θ)->[x,z] à s=1, épaisseur(x,z,s)
  const neigeSur=(c,y0,contour,ep,{N=64,NS=14,lip=.06,drop=.45,ton=()=> 'neige'}={})=>{const R=[];
    for(let k=1;k<=NS;k++){const s=k/NS,ring=[];for(let i=0;i<N;i++){const [ex,ez]=contour(i/N*2*Math.PI),x=c[0]+ex*s,z=c[1]+ez*s;ring.push([x,y0+ep(x,z,s),z]);}R.push(ring);}
    R.push(R[R.length-1].map(([x,y,z])=>{const dx=x-c[0],dz=z-c[1];return[c[0]+dx*(1+lip),y0-drop*.4+(y-y0)*.35,c[1]+dz*(1+lip)];}));
    R.push(R[R.length-1].map(([x,y,z])=>{const dx=x-c[0],dz=z-c[1];return[c[0]+dx/(1+lip)*.995,y0-drop,c[1]+dz/(1+lip)*.995];}));
    return sphereish([c[0],y0+ep(c[0],c[1],0),c[1]],R,[c[0],y0-drop,c[1]],(r,i,p)=>ton(p,r));};
  const rectC=(hx,hz)=>t=>{const dx=Math.sin(t),dz=-Math.cos(t),k=Math.min(hx/Math.abs(dx||1e-9),hz/Math.abs(dz||1e-9));return[dx*k,dz*k];};
  const GY=-5;
  // ---------- 1. bloc de banquise : dessus enneigé, falaises en strates, dessous en pointe
  const N=96,OUT=[];for(let i=0;i<N;i++){const a=i/N*2*Math.PI,k=.84+.2*fbm(Math.cos(a)*1.6+3,Math.sin(a)*1.6+5)+(Math.floor(i/7)%3===0?-.03:0);let x=Math.sin(a)*31*k,z=-Math.cos(a)*23.5*k-1.5;OUT.push([x,z]);}
  const outl=i=>OUT[(i%N+N)%N];
  const R0=18,apo=R0*Math.cos(Math.PI/8),octD=(x,z)=>{let d=0;for(let k=0;k<4;k++){const a=k*Math.PI/4;d=Math.max(d,Math.abs(x*Math.sin(a)-z*Math.cos(a)));}return d;};
  {const NS=34,R=[];const topY=(x,z,s)=>{let y=GY+.35*fbm(x*.12,z*.12)-.15;const d=octD(x,z)-apo;if(d>-.5&&d<5&&!(Math.abs(x)<9.5&&z<0))y+=1.5*Math.exp(-(((d-.6)/1.6)**2))*(.6+.6*fbm(x*.3,z*.3));
      y+=Math.max(0,fbm(x*.07+11,z*.07)-.55)*3;y-=sm(.93,1,s)*.9;return y;};
    for(let k=1;k<=NS;k++){const s=k/NS,ring=[];for(let i=0;i<N;i++){const [ex,ez]=outl(i),x=ex*s,z=ez*s+(1-s)*-1.5*0;ring.push([x,topY(x,z,s),z]);}R.push(ring);}
    // falaises : strates qui avancent et reculent
    const L=[[-1.2,1.02,.25],[-2.4,1.0,.3],[-3.0,.985,.2],[-4.4,.995,.35],[-5.2,.97,.3],[-6.6,.985,.4],[-7.6,.955,.35],[-9.2,.93,.5]];
    for(const [dy,sc,j] of L)R.push(OUT.map(([x,z],i)=>{const n=fbm(i*.22,dy*1.3),q=H(Math.floor(i/4),Math.round(dy*10));return[x*(sc+(n-.5)*j*.1+(q-.5)*.025),GY+dy+(n-.5)*j*1.6+(q-.5)*.5,z*(sc+(n-.5)*j*.1+(q-.5)*.025)];}));
    // dessous en blocs
    for(const [dy,sc,j] of[[-11.5,.8,1.4],[-13.8,.62,1.8],[-16.2,.44,1.8],[-18.6,.27,1.4],[-20.6,.12,1]])R.push(OUT.map(([x,z],i)=>{const n=fbm(i*.6+dy,dy*.7),q=Math.floor(i/3);const nn=H(q,Math.round(dy));return[x*sc*(1+(nn-.5)*.25),GY+dy+(n-.5)*j*1.4,z*sc*(1+(nn-.5)*.25)];}));
    const band=['glaceC','glace','glaceC','glaceD','glace','glaceD','glace','glaceD'],pick=(b,p)=>{const f=fbm(p[0]*.25+b,p[2]*.25+p[1]*.3);return f>.62?'glaceC':f<.32?'glaceD':band[b%band.length];};
    sphereish([0,topY(0,-1.5,0),-1.5],R,[2,GY-22.5,0],(r,i,p)=>{if(r<=NS){const [x,y,z]=p;if(Math.abs(x)<8&&z<-14&&z>-26)return'neigeT';const f=fbm(x*.18+4,z*.18+8);if(r>=NS-1)return'neige';return f>.66?'neigeO':f<.2?'glaceC':'neige';}
      const b=r-NS-1;if(b<L.length)return b===0?'neige':pick(b,p);return b>=L.length+2?'glaceF':'glaceD';});
    // stalactites sous les strates et sous le bloc
    for(let i=0;i<N;i++){if(H(i,3)<.78)continue;const [x,z]=outl(i),L1=1.2+H(i,5)*4.5,s=.955+H(i,6)*.02;m.cyl([x*s,GY-8.6,z*s],[x*s,GY-8.6-L1,z*s],.35+H(i,7)*.5,5,'stal',{r1:.02});}
    for(let i=0;i<N;i+=2){if(H(i,9)<.6)continue;const [x,z]=outl(i),L2=1+H(i,8)*2.4;m.cyl([x*1.02,GY-1,z*1.02],[x*1.02,GY-1-L2,z*1.02],.22+H(i,4)*.25,5,'stal',{r1:.02});}
    for(let i=0;i<N;i+=5){const [x,z]=outl(i),s=.6+H(i,11)*.25,L3=2+H(i,12)*6;m.cyl([x*s,GY-13.5,z*s],[x*s,GY-13.5-L3,z*s],.8+H(i,13)*.8,5,'glaceD',{r1:.03});}}
  // éclats de glace en orbite, avec neige
  for(const [x,y,z,s] of[[-40,8,-12,1.8],[38,2,-24,2.2],[42,15,9,1.3],[-36,-12,19,1.7],[31,-17,-9,1.2],[-28,20,-20,.9],[45,-6,-2,1.1],[-44,-2,4,1.4],[20,24,-30,.8]]){m.rock([x,y,z],[s,s*.75,s*.9],Math.round(x*7+y*3+z),['glaceC','glace','glaceD']);
    m.rock([x+.1,y+s*.6,z],[s*.75,s*.22,s*.6],Math.round(x+z*5),['neige','neige','neigeO']);}
  // ---------- 2. module PUITS-04
  const Y0=GY-.6,Y1=5.8,Y2=8.3;
  const cor=k=>{const t=(22.5+45*k)*Math.PI/180;return[R0*Math.sin(t),-R0*Math.cos(t)];};
  const face=k=>{const A=cor(k-1),B=cor(k),cx=(A[0]+B[0])/2,cz=(A[1]+B[1])/2,l=Math.hypot(cx,cz);return{A,B,n:[cx/l,0,cz/l],w:Math.hypot(B[0]-A[0],B[1]-A[1])};};
  const fp=(k,u,y,off)=>{const f=face(k);return[lerp(f.A[0],f.B[0],u)+f.n[0]*off,y,lerp(f.A[1],f.B[1],u)+f.n[2]*off];};
  const fq=(T,k,u0,u1,y0,y1,off,ton)=>quad(T,fp(k,u0,y0,off),fp(k,u1,y0,off),fp(k,u1,y1,off),fp(k,u0,y1,off),ton);
  const HOLE=[-6,-4.4,6,4.4],zf=-apo;
  {const T=[];for(let k=0;k<8;k++){const f=face(k),A=[f.A[0],0,f.A[1]],B=[f.B[0],0,f.B[1]],P=(p,y)=>[p[0],y,p[2]];
      if(k===0){quad(T,P(A,Y0),[HOLE[0],Y0,zf],[HOLE[0],Y1,zf],P(A,Y1),'jaune');quad(T,[HOLE[2],Y0,zf],P(B,Y0),P(B,Y1),[HOLE[2],Y1,zf],'jaune');
        quad(T,[HOLE[0],Y0,zf],[HOLE[2],Y0,zf],[HOLE[2],HOLE[1],zf],[HOLE[0],HOLE[1],zf],'jaune');quad(T,[HOLE[0],HOLE[3],zf],[HOLE[2],HOLE[3],zf],[HOLE[2],Y1,zf],[HOLE[0],Y1,zf],'jaune');}
      else quad(T,P(A,Y0),P(B,Y0),P(B,Y1),P(A,Y1),'jaune');}
    m.solid(T,{ink:false});
    // bandeau d'acier et toit : volume fermé
    const RB=[],RB2=[];for(let k=0;k<8;k++){const [x,z]=cor(k);RB.push([x*1.012,Y1,z*1.012]);}
    sphereish([0,Y1+.01,0],[RB,RB.map(([x,y,z])=>[x*1.025,Y1+.25,z*1.025]),RB.map(([x,y,z])=>[x*1.025,Y2-.2,z*1.025]),RB.map(([x,y,z])=>[x*1.0,Y2,z*1.0]),RB.map(([x,y,z])=>[x*.96,Y2+.05,z*.96])],[0,Y2+.05,0],(r)=>r>=4?'acierF':'acier');
    // embase sombre
    {const RS=[];for(let k=0;k<8;k++){const [x,z]=cor(k);RS.push([x*1.02,Y0,z*1.02]);}const top=RS.map(([x,y,z])=>[x*1.02,GY+1.3,z*1.02]),in2=RS.map(([x,y,z])=>[x*1.0,GY+1.5,z*1.0]);
      // la face avant reste ouverte pour la baie : on pose l'embase en sept segments
      for(let k=1;k<8;k++){const a=k-1,b=k;bx([Math.min(RS[a][0],RS[b][0])-.01,Y0,Math.min(RS[a][2],RS[b][2])-.01],[Math.max(RS[a][0],RS[b][0])+.01,Y0+.01,Math.max(RS[a][2],RS[b][2])+.01],0,'acierD');}
      const T2=[];for(let k=1;k<8;k++){fq(T2,k,0,1,Y0,GY+1.4,.18,'acierF');fq(T2,k,0,1,GY+1.4,GY+1.55,.12,'acierF');}
      fq(T2,0,0,(HOLE[0]-face(0).A[0])/face(0).w,Y0,GY+1.4,.18,'acierF');fq(T2,0,(HOLE[2]-face(0).A[0])/face(0).w,1,Y0,GY+1.4,.18,'acierF');m.solid(T2,{ink:false});}
    // arêtes : poteaux d'angle chanfreinés
    for(let k=0;k<8;k++){const [x,z]=cor(k);m.box([x-.38,Y0,z-.38],[x+.38,Y1+.1,z+.38],.14,'acierD');}
    // nervures du bandeau, givre, rivets
    for(let k=0;k<8;k++){const T3=[];fq(T3,k,0,1,Y1+.75,Y1+.9,.47,'acierF');fq(T3,k,0,1,Y2-.55,Y2-.4,.47,'acierF');fq(T3,k,.02,.98,Y2-.38,Y2-.2,.475,'givre');m.solid(T3,{ink:false});
      for(let i=0;i<10;i++){const p=fp(k,(i+.5)/10,Y1+.45,.5);m.box(sub(p,[.07,.07,.07]),add(p,[.07,.07,.07]),0,'acierD');}}
    // peinture usée, joints, coulures de rouille
    for(let k=0;k<8;k++){const T4=[],f=face(k),inHole=(u0,u1,y0,y1)=>k===0&&!(fp(0,u1,0,0)[0]<HOLE[0]-.3||fp(0,u0,0,0)[0]>HOLE[2]+.3)&&y0<HOLE[3]+.3;
      for(let i=0;i<7;i++){const u0=rnd()*.85,u1=u0+.06+rnd()*.25,y0=GY+1.6+rnd()*8,y1=Math.min(Y1-.05,y0+.6+rnd()*2.4);if(inHole(u0,u1,y0,y1))continue;fq(T4,k,u0,Math.min(.98,u1),y0,y1,.02,i%3?'jauneS':'jauneC');}
      for(const u of[1/3,2/3]){if(k===0)continue;fq(T4,k,u-.004,u+.004,GY+1.55,Y1,.035,'joint');}
      if(k!==0)fq(T4,k,.01,.99,GY+5.6,GY+5.68,.035,'joint');
      for(let i=0;i<6;i++){const u=.04+rnd()*.92,L=1+rnd()*5.5,w=(.08+rnd()*.18)/f.w;if(inHole(u-w,u+w,Y1-L,Y1))continue;const P0=fp(k,u-w,Y1,.045),P1=fp(k,u+w,Y1,.045),P2=fp(k,u+w*.25,Y1-L,.045),P3=fp(k,u-w*.25,Y1-L,.045);quad(T4,P0,P1,P2,P3,'coulure');}
      m.solid(T4,{ink:false});
      // glaçons sous le bandeau
      for(let i=0;i<Math.floor(f.w/.8);i++){if(rnd()<.35)continue;const u=(i+.3+rnd()*.4)/Math.floor(f.w/.8),L=.3+Math.pow(rnd(),1.6)*2.6,p=fp(k,u,Y1+.05,.38);m.cyl(p,[p[0],p[1]-L,p[2]],.09+rnd()*.12,4,'stal',{r1:.01});}}
    // grille d'aération et trappe sur le pan avant droit (+X), trappe sur le pan gauche
    {const k=1,T5=[];fq(T5,k,.2,.62,GY+5.1,GY+7.6,.05,'acierF');m.solid(T5,{ink:false});for(let i=0;i<7;i++){const y=GY+5.3+i*.33;m.cyl(fp(k,.22,y,.12),fp(k,.6,y,.12),.08,4,'acierD');}
      for(const kk of[-1,3]){const T6=[];fq(T6,kk,.55,.78,GY+1.5,GY+5.4,.05,'acierF');m.solid(T6,{ink:false});m.box(add(fp(kk,.74,GY+3.3,.1),[-.1,-.1,-.1]),add(fp(kk,.74,GY+3.3,.1),[.1,.1,.1]),0,'acierC');}}
    // pochoir PUITS-04 au-dessus de la baie
    {const SEG={P:[[0,0,1,5],[0,4,3,5],[0,2,3,3],[2,2,3,5]],U:[[0,0,1,5],[2,0,3,5],[0,0,3,1]],I:[[1,0,2,5],[0,4,3,5],[0,0,3,1]],T:[[0,4,3,5],[1,0,2,4]],S:[[0,4,3,5],[0,2,1,5],[0,2,3,3],[2,0,3,3],[0,0,3,1]],
        '-':[[0,2,3,3]],'0':[[0,0,1,5],[2,0,3,5],[0,4,3,5],[0,0,3,1]],'4':[[0,2,1,5],[0,2,3,3],[2,0,3,5]]};
      const txt='PUITS-04',cw=.3,gap=.36,y0=GY+8.4,w=txt.length*(3*cw+gap)-gap,T7=[],KF=7,F7=face(KF),U=(xx)=>.5-xx/F7.w,PP=(xx,yy)=>fp(KF,U(xx),yy,.05);
      [...txt].forEach((ch,i)=>{for(const [a,b,c,d] of SEG[ch]){const xa=-w/2+(i*(3*cw+gap)+a*cw),xb=-w/2+(i*(3*cw+gap)+c*cw),ya=y0+b*cw,yb=y0+d*cw;
        const brk=(d-b>=4)?[[ya,ya+2*cw-.05],[ya+2*cw+.12,yb]]:[[ya,yb]];for(const [p,q] of brk)quad(T7,PP(xa,p),PP(xb,p),PP(xb,q),PP(xa,q),'pochoir');}});m.solid(T7,{ink:false});}}
  // neige du toit : congère au bord, plaques ailleurs
  const octC=t=>{const a=((t*180/Math.PI)%45+45)%45-22.5,r=apo/Math.cos(a*Math.PI/180)*.985;return[Math.sin(t)*r,-Math.cos(t)*r];};
  neigeSur([0,0],Y2+.02,octC,(x,z,s)=>{const f=fbm(x*.22+2,z*.22+6);return-.25+Math.max(0,f-.38)*1.8+sm(.78,.97,s)*(.75+.5*fbm(x*.5,z*.5));},{N:96,NS:22,lip:.035,drop:.5});
  // ---------- 3. baie : portique, tunnel nervuré, tablier
  const zm=zf-3.4;
  const extr=(O,I,z0,z1,ton)=>{const T=[],n=O.length;for(let i=0;i<n;i++){const j=(i+1)%n,o0=O[i],o1=O[j],i0=I[i],i1=I[j];
      quad(T,[o0[0],o0[1],z0],[o1[0],o1[1],z0],[i1[0],i1[1],z0],[i0[0],i0[1],z0],ton);quad(T,[i0[0],i0[1],z1],[i1[0],i1[1],z1],[o1[0],o1[1],z1],[o0[0],o0[1],z1],ton);
      quad(T,[o1[0],o1[1],z0],[o0[0],o0[1],z0],[o0[0],o0[1],z1],[o1[0],o1[1],z1],ton);quad(T,[i0[0],i0[1],z0],[i1[0],i1[1],z0],[i1[0],i1[1],z1],[i0[0],i0[1],z1],ton);}return m.solid(T,{ink:false});};
  {const IN=[[-6,-4.4],[6,-4.4],[6,2.8],[4.4,4.4],[-4.4,4.4],[-6,2.8]],OU=[[-8.8,-5.3],[8.8,-5.3],[8.8,5.4],[7,7.2],[-7,7.2],[-8.8,5.4]];
    extr(OU,IN,zm,zf+.6,'acier');
    extr(OU.map(([x,y])=>[x*1.02,y>0?y+.25:y-.05]),OU.map(([x,y])=>[x*.985,y>0?y-.05:y+.05]),zm-.35,zm+.1,'acierD');
    // hachures sur les montants et le linteau
    const T=[];const haz=(x0,x1,y0,y1,z,p=1.1)=>{for(let i=-3;i<(y1-y0)/p+3;i++){const ya=y0+i*p;const pts=[[x0,ya],[x1,ya+(x1-x0)*.8],[x1,ya+(x1-x0)*.8+p/2],[x0,ya+p/2]].map(([x,y])=>[x,Math.max(y0,Math.min(y1,y)),z]);
        if(pts.every(q=>q[1]===y0)||pts.every(q=>q[1]===y1))continue;quad(T,pts[0],pts[1],pts[2],pts[3],i%2?'hazN':'hazJ');}};
    haz(-8.5,-6.3,-4.9,4.6,zm-.04);haz(6.3,8.5,-4.9,4.6,zm-.04);
    for(let i=0;i<14;i++){const x=-6.6+i*.95;quad(T,[x,5.15,zm-.04],[x+.48,5.15,zm-.04],[x+.95,6.6,zm-.04],[x+.48,6.6,zm-.04],i%2?'hazN':'hazJ');}m.solid(T,{ink:false});
    m.tube([[-5.8,2.9,zm-.1],[-4.4,4.25,zm-.1],[4.4,4.25,zm-.1],[5.8,2.9,zm-.1]],.13,'cyan',{n:5,m:24});
    qb([-2.4,6.75,zm-.3],[2.4,7.05,zm+.2],'cyan');
    // neige sur le linteau et glaçons
    neigeSur([0,(zm+zf+.6)/2],7.2+.02,rectC(7,(zf+.6-zm)/2),(x,z,s)=>.25+.35*fbm(x,z)-sm(.85,1,s)*.15,{N:40,NS:6,lip:.05,drop:.3});
    for(let i=0;i<22;i++){const x=-6.8+i*.65+rnd()*.2,L=.3+Math.pow(rnd(),1.5)*1.8;m.cyl([x,7.15,zm-.25],[x,7.15-L,zm-.25],.08+rnd()*.08,4,'stal',{r1:.01});}
    // tunnel
    const zb=-4.8,TT=[];quad(TT,[-6,-4.4,zf],[-6,-4.4,zb],[-6,2.8,zb],[-6,2.8,zf],'acierF');quad(TT,[6,-4.4,zb],[6,-4.4,zf],[6,2.8,zf],[6,2.8,zb],'acierF');
    quad(TT,[-6,2.8,zf],[-6,2.8,zb],[-4.4,4.4,zb],[-4.4,4.4,zf],'acierF');quad(TT,[4.4,4.4,zf],[4.4,4.4,zb],[6,2.8,zb],[6,2.8,zf],'acierF');
    quad(TT,[-4.4,4.4,zf],[-4.4,4.4,zb],[4.4,4.4,zb],[4.4,4.4,zf],'acierF');quad(TT,[-6,-4.4,zb],[-6,-4.4,zf],[6,-4.4,zf],[6,-4.4,zb],'acierF');
    quad(TT,[-6,-4.4,zb],[6,-4.4,zb],[6,2.8,zb],[-6,2.8,zb],'sombre');TT.push([[-6,2.8,zb],[6,2.8,zb],[4.4,4.4,zb],'sombre'],[[-6,2.8,zb],[4.4,4.4,zb],[-4.4,4.4,zb],'sombre']);m.solid(TT,{ink:false});
    for(let i=0;i<5;i++){const z=zf+.8+i*2.3;extr(IN,IN.map(([x,y])=>[x*.93,y*.93-.15]),z,z+.35,'acierD');}
    for(let i=0;i<5;i++){const z=zf+1.4+i*2.3;qb([-5.95,1.6,z],[-5.8,2.1,z+1.2],'cyan');qb([5.8,1.6,z],[5.95,2.1,z+1.2],'cyan');qb([-.15,-4.39,z],[.15,-4.36,z+1.1],'hazJ');}
    qb([-4,-.2,zb+.04],[4,.2,zb+.12],'cyan');qb([-.05,-4.4,zb+.04],[.05,2.6,zb+.1],'acierD');
    // tablier en porte-à-faux
    const za=zm-13;bx([-6.8,-5.4,za],[6.8,-4.45,zm+.35],.22,'acierC');
    const TA=[];for(const s of[-1,1]){const x0=s<0?-6.7:5.6,x1=s<0?-5.6:6.7;for(let i=0;i<14;i++){const z=za+.2+i*.95;quad(TA,[x0,-4.43,z],[x1,-4.43,z+.45],[x1,-4.43,z+.95],[x0,-4.43,z+.5],i%2?'hazN':'hazJ');}}
    for(let i=0;i<6;i++){const z=za+.5+i*2.15;quad(TA,[-.14,-4.43,z],[.14,-4.43,z],[.14,-4.43,z+1.2],[-.14,-4.43,z+1.2],'givre');}
    for(const x of[-3.1,3.1])quad(TA,[x-.55,-4.435,za+.4],[x+.55,-4.435,za+.4],[x+.55,-4.435,zm],[x-.55,-4.435,zm],'trace');
    m.solid(TA,{ink:false});
    for(let k=0;k<6;k++){const z=za+.6+k*2.3;m.cyl([-5,-4.4,z],[-5,-4.2,z],.12,6,'cyan');m.cyl([5,-4.4,z],[5,-4.2,z],.12,6,'cyan');}
    qb([-6.6,-4.45,za+.05],[6.6,-4.3,za+.4],'cyan');
    for(const x of[-5.6,5.6]){m.cyl([x,-5.4,za+2],[x*.85,GY-6.5,za+10.5],.32,6,'acierD');m.cyl([x,-5.4,za+6],[x*.9,GY-5,za+11.5],.25,6,'acierD');}
    m.cyl([-5.4,-5.6,za+4],[5.4,-5.6,za+4],.2,6,'acierD');
    // vapeur des bandes chauffantes
    for(let i=0;i<7;i++){const x=(i%2?-3.1:3.1)+(rnd()-.5),z=za+1+rnd()*10,r=.5+rnd()*.6;m.lathe([x,-4.4,z],[x,-4.4+r*1.6,z],[[0,.01],[.3,r],[.7,r*.8],[1,.01]],8,'vapeur',{ang:50});}}
  // ---------- 4. derrick et tête de forage (+X, arrière)
  {const cx=22,cz=6,b=3.6,t=1.3,y0=GY,y1=26,LV=9,leg=(i,y)=>{const s=lerp(b,t,(y-y0)/(y1-y0)),sx=i<2?-1:1,sz=i%3===0?-1:1;return[cx+sx*s,y,cz+sz*s];};
    for(let i=0;i<4;i++){m.cyl(leg(i,y0),leg(i,y1),.32,6,'acierC');m.box(sub(leg(i,y0),[.7,.2,.7]),add(leg(i,y0),[.7,.5,.7]),.1,'acierD');}
    for(let l=0;l<LV;l++){const ya=lerp(y0,y1,l/LV),yb=lerp(y0,y1,(l+1)/LV);for(const [i,j] of[[0,1],[1,2],[2,3],[3,0]]){m.cyl(leg(i,yb),leg(j,yb),.15,4,'acierC');m.cyl(leg(i,ya),leg(j,yb),.1,4,'acier');m.cyl(leg(j,ya),leg(i,yb),.1,4,'acier');}}
    // couronne : plate-forme, garde-corps, poulie, balise
    m.box([cx-2.6,y1,cz-2.6],[cx+2.6,y1+.45,cz+2.6],.1,'acier');neigeSur([cx,cz],y1+.47,rectC(2.5,2.5),(x,z,s)=>.12+.2*fbm(x*2,z*2),{N:32,NS:5,drop:.18});
    const C4=[[-2.5,-2.5],[2.5,-2.5],[2.5,2.5],[-2.5,2.5]];for(let i=0;i<4;i++){const a=C4[i],c=C4[(i+1)%4];for(const y of[y1+.8,y1+1.5])m.cyl([cx+a[0],y,cz+a[1]],[cx+c[0],y,cz+c[1]],.07,4,'hazJ');m.cyl([cx+a[0],y1+.45,cz+a[1]],[cx+a[0],y1+1.5,cz+a[1]],.07,4,'hazJ');}
    m.cyl([cx-.8,y1+1.4,cz],[cx+.8,y1+1.4,cz],1.1,16,'acierD');m.cyl([cx-.9,y1+1.4,cz],[cx+.9,y1+1.4,cz],.3,8,'acierC');
    m.cyl([cx,y1+.45,cz+1.6],[cx,y1+3.4,cz+1.6],.18,6,'acierD');m.lathe([cx,y1+3.3,cz+1.6],[cx,y1+4.3,cz+1.6],[[0,.35],[.6,.4],[1,.05]],10,'rouge',{ang:30});m.cyl([cx,y1+3.2,cz+1.6],[cx,y1+3.35,cz+1.6],.5,10,'acierD');
    // échelle
    for(let i=0;i<40;i++){const y=y0+1+i*.6;const p=leg(2,y),q=leg(3,y);const a=mix(p,q,.35),c=mix(p,q,.65);m.cyl(a,c,.04,3,'acierC');}
    // colonne de forage à l'avant de la tour, vis sans fin dans la glace
    const dx=cx+1.2,dz=cz-5.4;m.cyl([dx,GY-6,dz],[dx,19,dz],.85,12,'acierC',{b:.1});for(const y of[0,6,12,17])m.cyl([dx,y,dz],[dx,y+.3,dz],1.1,12,'acierD');
    const HX=[];for(let k=0;k<=60;k++){const a=k/60*Math.PI*9,y=lerp(GY-1.5,5,k/60);HX.push([dx+Math.cos(a)*1.75,y,dz+Math.sin(a)*1.75]);}m.tube(HX,.3,'acierC',{n:6,m:200});
    m.lathe([dx,GY-.05,dz],[dx,GY+.35,dz],[[0,3.2],[.5,2.6],[1,1.9]],18,'glaceD',{ang:30});
    // tête de forage jaune et treuil latéral
    bx([dx-2,12.4,dz-1.9],[dx+2,16.6,dz+1.9],.35,'jaune');bx([dx-1.4,16.6,dz-1.4],[dx+1.4,18,dz+1.4],.25,'acierD');neigeSur([dx,dz],16.62,rectC(1.95,1.85),(x,z,s)=>.12+.25*fbm(x*2,z*2),{N:28,NS:4,drop:.2});
    qb([dx-1.5,13.2,dz-1.96],[dx+1.5,15.6,dz-1.92],'jauneS');for(let i=0;i<4;i++)qb([dx-1.2,13.5+i*.5,dz-2],[dx+1.2,13.62+i*.5,dz-1.95],'acierD');
    bx([dx-1,13.2,dz+1.8],[dx+1,15.6,cz-b*.75],.15,'jaune');
    m.cyl([dx+2.1,14.4,dz-1.5],[dx+2.1,14.4,dz+1.5],1.3,16,'acierD');m.cyl([dx+2.1,14.4,dz-1.6],[dx+2.1,14.4,dz+1.6],.6,10,'jaune');
    m.tube([[dx+2.1,15.7,dz],[dx+1.2,20,dz+1],[cx,y1+.4,cz]],.07,'pneu',{n:3,m:20});
    // câbles vers le toit
    const cab=(a,c,s)=>{const P=[];for(let k=0;k<=14;k++){const q=k/14;P.push([lerp(a[0],c[0],q),lerp(a[1],c[1],q)-Math.sin(q*Math.PI)*s,lerp(a[2],c[2],q)]);}m.tube(P,.07,'pneu',{n:3,m:28});};
    cab([cx-1.2,y1,cz-1.2],[11.6,Y2+2.3,3.2],2.4);cab([cx-1.2,y1-3,cz+1.2],[12.4,Y2+2.3,4.8],1.6);cab([cx,y1+1.4,cz],[dx,19,dz],.3);
    // treuil au pied
    m.box([cx-5.6,GY,cz-1.8],[cx-3.6,GY+1.1,cz+1.8],.15,'acierD');m.cyl([cx-4.6,GY+2.1,cz-1.6],[cx-4.6,GY+2.1,cz+1.6],1.05,14,'jaune');}
  // ---------- 5. réservoirs couchés (+X, avant)
  for(const x of[24.8,19.6]){const z0=-20,z1=-8,yc=GY+3,r=2.35;
    m.lathe([x,yc,z0],[x,yc,z1],[[0,.01],[.02,1.3],[.05,1.95],[.09,2.3],[.13,r],[.87,r],[.91,2.3],[.95,1.95],[.98,1.3],[1,.01]],24,'acierT',{ang:22});
    for(const t of[.13,.5,.87])m.lathe([x,yc,lerp(z0,z1,t-.004)],[x,yc,lerp(z0,z1,t+.004)],[[0,r+.06],[1,r+.06]],24,'acierC',{ang:22});
    for(const t of[.25,.75]){const z=lerp(z0,z1,t);m.box([x-2.1,GY-.1,z-.55],[x+2.1,GY+1.4,z+.55],.15,'acierD');m.lathe([x,yc,z-.6],[x,yc,z+.6],[[0,r+.12],[1,r+.12]],24,'acierD',{ang:22});}
    // coulures sur la virole
    for(let i=0;i<5;i++){const a=-.4+rnd()*.8+Math.PI/2*(x>22?1:-1)*.6,z=lerp(z0+2,z1-2,rnd()),L=.8+rnd()*1.6,T=[];const P=(aa,yy)=>[x+Math.cos(aa)*(r+.03),yc+Math.sin(aa)*(r+.03)*(yy),z];
      const pts=[];for(let k=0;k<=3;k++){const aa=Math.PI/2-.2-k*L/6*(x>22?-1:1);pts.push([x+Math.sin(aa- Math.PI/2+Math.PI/2)*(r+.03)*Math.cos(aa)/Math.cos(aa),0,0]);}
      const w=.12+rnd()*.12;for(let k=0;k<4;k++){const a0=1.35-k*.28,a1=a0-.28,ww=w*(1-k*.2);quad(T,[x+Math.cos(a0)*(r+.03)*(x>22?1:-1),yc+Math.sin(a0)*(r+.03),z-ww],[x+Math.cos(a0)*(r+.03)*(x>22?1:-1),yc+Math.sin(a0)*(r+.03),z+ww],[x+Math.cos(a1)*(r+.03)*(x>22?1:-1),yc+Math.sin(a1)*(r+.03),z+ww*.7],[x+Math.cos(a1)*(r+.03)*(x>22?1:-1),yc+Math.sin(a1)*(r+.03),z-ww*.7],'rouilleS');}
      m.solid(T,{ink:false});}
    // neige sur le dessus (calotte longitudinale)
    {const R=[],K=10,th=(z,k)=>.35+.3*fbm(z*.6,k*.3);for(let j=0;j<=16;j++){const z=lerp(z0+1.3,z1-1.3,j/16),ring=[];for(let k=0;k<=K;k++){const a=lerp(.55,Math.PI-.55,k/K);ring.push([x+Math.cos(a)*(r+th(z,k)*Math.sin(a)),yc+Math.sin(a)*(r+th(z,k)*Math.sin(a)),z]);}
        for(let k=K;k>=0;k--){const a=lerp(.55,Math.PI-.55,k/K);ring.push([x+Math.cos(a)*(r-.05),yc+Math.sin(a)*(r-.05),z]);}R.push(ring);}m.loft(R,'neige');}
    // tubulure, vanne, tuyau vers le module
    m.cyl([x,yc+r-.1,lerp(z0,z1,.4)],[x,yc+r+.9,lerp(z0,z1,.4)],.35,10,'acierC');m.tube([...Array.from({length:13},(_,i)=>{const a=i/12*2*Math.PI;return[x+Math.cos(a)*.55,yc+r+1.05,lerp(z0,z1,.4)+Math.sin(a)*.55];})],.06,'rouge',{n:4,m:26});
    m.tube([[x,yc+.8,z1-.2],[x,yc+.8,z1+1.6],[x-1.6,yc+.6,z1+2.6],[x-3.5,GY+2.4,z1+3],[13.8,GY+2.4,-9.3]],.38,'acierC',{n:8,m:30});
    for(const t of[[x,yc+.8,z1+.6],[x-2.6,GY+2.5,z1+2.9]])m.cyl(sub(t,[0,0,.15]),add(t,[0,0,.15]),.55,8,'acierD');}
  m.tube([[17.2,GY+1,-14],[15.5,GY+1,-14],[14.6,GY+1.6,-12.5]],.28,'acierC',{n:6,m:12});
  // tuyaux de façade (côté -X de la baie) qui plongent dans la glace
  for(const [x,y] of[[-9.4,2.6],[-10.8,1.6]]){const z=zf-.05;m.tube([[x,y,z+.2],[x,y,z-1.6],[x,y-1.2,z-2.6],[x,GY+1.2,z-3.4],[x+.4,GY+.4,z-6.2],[x+.8,GY-.4,z-9]],.42,'acierC',{n:8,m:40});
    m.cyl([x,y,z-.4],[x,y,z-.15],.62,10,'acierD');m.cyl([x+.8,GY-.1,z-9],[x+.8,GY+.25,z-9],1.2,12,'glaceD');m.box([x-.4,GY,z-4.4],[x+.4,GY+1.2,z-4],.1,'acierD');}
  // ---------- 6. toit : conteneurs habités et équipements
  const conteneur=(x0,x1,y0,z0,z1,ton,opt={})=>{const h=2.9,y1=y0+h,tD=ton==='rouille'?'rouilleS':'grisS';bx([x0,y0,z0],[x1,y1,z1],.1,ton);
    const L=x1-x0,n=Math.floor(L/.5);for(let i=1;i<n;i++){const x=x0+i*L/n;if(i%2)continue;for(const [za,zb] of[[z0-.08,z0+.02],[z1-.02,z1+.08]])qb([x-.13,y0+.3,za],[x+.13,y1-.3,zb],ton);}
    for(const xx of[x0,x1])for(const zz of[z0,z1]){m.box([xx-.18,y0,zz-.18],[xx+.18,y1,zz+.18],.04,'acierD');}
    for(const zz of[z0,z1])for(const yy of[y0+.12,y1-.12])m.box([x0,yy-.12,zz-.15],[x1,yy+.12,zz+.15],.03,'acierD');
    // portes au bout
    const xe=opt.door==='x0'?x0:x1,sg=opt.door==='x0'?-1:1;if(opt.door){for(const zz of[z0+.4,(z0+z1)/2-.05,(z0+z1)/2+.25,z1-.4])m.cyl([xe+sg*.08,y0+.3,zz],[xe+sg*.08,y1-.3,zz],.05,4,'acierC');qb([xe+sg*.02-.02,y0+.3,(z0+z1)/2-.02],[xe+sg*.02+.02,y1-.3,(z0+z1)/2+.02],'acierD');}
    const T=[];for(let i=0;i<3;i++){const u=x0+.5+rnd()*(L-2),w=.6+rnd()*1.4,yy=y0+.4+rnd()*1.6;quad(T,[u,yy,z0-.1],[u+w,yy,z0-.1],[u+w,yy+.5+rnd()*.8,z0-.1],[u,yy+.6,z0-.1],tD);}
    for(let i=0;i<4;i++){const u=x0+.4+rnd()*(L-.8),Lr=.6+rnd()*1.8;quad(T,[u-.1,y1-.25,z0-.11],[u+.1,y1-.25,z0-.11],[u+.04,y1-.25-Lr,z0-.11],[u-.04,y1-.25-Lr,z0-.11],'rouilleS');}m.solid(T,{ink:false});
    for(const [u,v] of(opt.fen||[])){qb([u-.85,y0+v-.6,z0-.16],[u+.85,y0+v+.6,z0-.04],'acierD');qb([u-.7,y0+v-.48,z0-.2],[u+.7,y0+v+.48,z0-.1],'ambre');qb([u-.04,y0+v-.48,z0-.24],[u+.04,y0+v+.48,z0-.18],'acierD');}
    neigeSur([(x0+x1)/2,(z0+z1)/2],y1+.02,rectC((x1-x0)/2-.05,(z1-z0)/2-.05),(x,z,s)=>.18+.4*fbm(x*.7,z*.7)-sm(.8,1,s)*.12,{N:48,NS:7,lip:.04,drop:.28});
    for(let i=0;i<Math.floor(L/.6);i++){if(H(i,Math.round(x0*10))<.45)continue;const x=x0+.3+i*.6,Lg=.2+H(i,7)*1;m.cyl([x,y1-.05,z0-.16],[x,y1-.05-Lg,z0-.16],.06,4,'stal',{r1:.01});}};
  const YC=Y2+.25;
  conteneur(-1.5,9.6,YC,-10.4,-7.1,'rouille',{door:'x1',fen:[[2.2,1.6],[6.2,1.6]]});
  conteneur(-10,1,YC,-6.9,-3.6,'gris',{door:'x0',fen:[[-6.2,1.6]]});
  conteneur(-4.6,6,YC+2.95,-8.9,-5.6,'bleuC',{door:'x1',fen:[[-1.8,1.5],[2.4,1.5]]});
  conteneur(-9.4,0,YC,-1.5,1.8,'rouille',{door:'x0'});
  // échelle vers les conteneurs
  for(let i=0;i<10;i++)m.cyl([9.9,YC+.4+i*.55,-9.6],[9.9,YC+.4+i*.55,-8.4],.05,3,'acierC');for(const z of[-9.6,-8.4])m.cyl([9.9,YC,z],[9.9,YC+6,z],.07,4,'acierC');
  // garde-corps du toit
  {for(const k of[0,1,2,6,7]){const f=face(k);const a=[f.A[0]*.95,0,f.A[1]*.95],c=[f.B[0]*.95,0,f.B[1]*.95];for(const y of[Y2+1.15,Y2+.6])m.cyl([a[0],y,a[2]],[c[0],y,c[2]],.06,4,'acierC');
    for(let i=0;i<=4;i++){const p=mix(a,c,i/4);m.cyl([p[0],Y2,p[2]],[p[0],Y2+1.2,p[2]],.06,4,'acierC');}}}
  // bannière de la Meute
  {const x=4.8,z=-7.25,y=YC+5.9;m.cyl([x,y,z],[x,y+5.4,z],.1,6,'acierC');m.cyl([x,y+5.2,z],[x-2.6,y+5.2,z],.07,4,'acierC');m.lathe([x,y+5.4,z],[x,y+5.7,z],[[0,.15],[1,.02]],6,'acierC');
    const T=[];for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6,w=s=>Math.sin(s*4)*.12;quad(T,[x-.1-a*2.4,y+5.1,z+w(a)],[x-.1-b*2.4,y+5.1,z+w(b)],[x-.1-b*2.4,y+1.9,z+w(b)],[x-.1-a*2.4,y+1.9,z+w(a)],'banniere');}
    T.push([[x-.1,y+1.9,z],[x-2.5,y+1.9,z+.1],[x-1.3,y+.9,z],'banniere']);
    const ex=x-1.3,ey=y+3.4,ez=z-.06;T.push([[ex-.7,ey+.6,ez],[ex+.7,ey+.6,ez],[ex,ey-.9,ez],'emblem'],[[ex-.7,ey+.6,ez],[ex-.5,ey+1.3,ez],[ex-.25,ey+.55,ez],'emblem'],[[ex+.7,ey+.6,ez],[ex+.25,ey+.55,ez],[ex+.5,ey+1.3,ez],'emblem']);
    T.push([[ex-.3,ey+.1,ez-.01],[ex-.08,ey+.1,ez-.01],[ex-.2,ey-.1,ez-.01],'hazN'],[[ex+.08,ey+.1,ez-.01],[ex+.3,ey+.1,ez-.01],[ex+.2,ey-.1,ez-.01],'hazN']);m.solid(T,{ink:false});}
  // paraboles
  for(const [x,y,z,r,ay] of[[0,YC+5.9,-7.3,1.7,-.5],[-3.6,YC+5.9,-6.6,.9,.3],[-7,YC+2.95,-4.4,.8,-.8]]){m.cyl([x,y,z],[x,y+1.6,z],.11,6,'acierC');m.box([x-.3,y,z-.3],[x+.3,y+.2,z+.3],.05,'acierD');
    const d=nrm([Math.sin(ay)*.7,.75,-Math.cos(ay)*.7]),c=add([x,y+1.7,z],mul(d,.3));m.lathe(c,add(c,mul(d,.75)),[[0,.12],[.3,r*.5],[.65,r*.83],[1,r]],20,'acierT',{ang:40});
    m.cyl(c,add(c,mul(d,1.7)),.04,3,'acierD');m.cyl(add(c,mul(d,1.6)),add(c,mul(d,1.85)),.12,6,'acierD');}
  // tourelle improvisée (-X, avant)
  {const c=[-12.2,Y2+.05,-7.4];m.cyl(c,[c[0],c[1]+1.2,c[2]],1.8,12,'acierD',{b:.15});m.lathe([c[0],c[1]+1.2,c[2]],[c[0],c[1]+3,c[2]],[[0,1.55],[.45,1.45],[1,.6]],12,'acier',{ang:30});
    const d=nrm([-.42,.12,-.9]),side=nrm(crs([0,1,0],d));for(const o of[-.38,.38]){const s=add([c[0],c[1]+2.15,c[2]],mul(side,o));m.cyl(s,add(s,mul(d,5.2)),.17,8,'acierC');m.cyl(add(s,mul(d,4.9)),add(s,mul(d,5.5)),.24,8,'acierD');}
    m.box([c[0]-.7,c[1]+2.6,c[2]-.5],[c[0]+.7,c[1]+3.2,c[2]+.5],.1,'acierD');m.box([c[0]+1,c[1]+1.3,c[2]-.4],[c[0]+1.9,c[1]+2.2,c[2]+.6],.08,'caisseD');
    for(let i=0;i<4;i++)m.box([c[0]-2.4+i*.05,c[1],c[2]+2+i*.0],[c[0]-1.4,c[1]+.9,c[2]+2.8],.05,'caisseD');
    neigeSur([c[0],c[2]],c[1]+3.02,rectC(.65,.45),(x,z,s)=>.1+.12*fbm(x*3,z*3),{N:20,NS:3,drop:.12});
    for(let i=0;i<5;i++){const y=c[1]+.2+i*.17;m.tube(Array.from({length:13},(_,k)=>{const a=k/12*2*Math.PI;return[c[0]+Math.cos(a)*2.4,y,c[2]+Math.sin(a)*2.4];}),.03,'acierC',{n:3,m:24});}}
  // treuil sur le toit (+X, arrière)
  {const c=[12.2,Y2+.05,4];m.box([c[0]-2,c[1],c[2]-2.8],[c[0]+2,c[1]+.6,c[2]+2.8],.12,'acierD');m.cyl([c[0],c[1]+2.1,c[2]-2.3],[c[0],c[1]+2.1,c[2]+2.3],1.35,18,'jaune');
    for(let i=0;i<6;i++)m.cyl([c[0],c[1]+2.1,c[2]-2.1+i*.84],[c[0],c[1]+2.1,c[2]-2.1+i*.84+.05],1.42,18,'pneu');
    for(const z of[-2.55,2.55]){m.box([c[0]-.4,c[1],c[2]+z-.22],[c[0]+.4,c[1]+3.2,c[2]+z+.22],.08,'acier');m.cyl([c[0],c[1]+2.1,c[2]+z-.3],[c[0],c[1]+2.1,c[2]+z+.3],.45,10,'acierC');}
    m.box([c[0]+1.5,c[1]+.6,c[2]-1.2],[c[0]+2.8,c[1]+1.8,c[2]+1.2],.1,'jauneS');neigeSur([c[0],c[2]],c[1]+3.45,rectC(1.3,2.2),(x,z,s)=>-.6+.0*s,{N:16,NS:2,drop:.1});}
  // projecteurs et faisceaux
  for(const [x,z,dir] of[[13.4,-9.6,[.2,-.35,-1]],[-14,-4.2,[-.25,-.3,-1]]]){m.cyl([x,Y2,z],[x,Y2+5,z],.12,6,'acierC');const d=nrm(dir),c=[x,Y2+5.2,z];
    m.box([x-.9,Y2+4.9,z-.25],[x+.9,Y2+5,z+.25],.05,'acierD');for(const o of[-.55,.55]){const p=[x+o,Y2+5.3,z];m.cyl(p,add(p,mul(d,.7)),.36,10,'acierD');m.cyl(add(p,mul(d,.66)),add(p,mul(d,.72)),.3,10,'lampe');
      m.lathe(add(p,mul(d,.75)),add(p,mul(d,7)),[[0,.3],[1,1.6]],12,'faisceau',{ang:60});}}
  // caisses sur le toit
  for(const [x,z,s] of[[8.6,-1.5,1],[10.6,-2,.8],[9.4,.6,.9]]){m.box([x-s,Y2+.05,z-s*.8],[x+s,Y2+.05+s*1.3,z+s*.8],.1,'caisse');qb([x-s-.02,Y2+.05+s*.5,z-s*.8-.02],[x+s+.02,Y2+.05+s*.65,z+s*.8+.02],'caisseD');
    neigeSur([x,z],Y2+.07+s*1.3,rectC(s-.05,s*.8-.05),(xx,zz,ss)=>.1+.15*fbm(xx*2,zz*2),{N:20,NS:3,drop:.12});}
  // ---------- 7. cheminées de vapeur (-X, arrière)
  for(const [x,z,h] of[[-17.6,4,12.5],[-19.4,7.6,10.4],[-16.2,7.2,8.6]]){m.cyl([x,GY,z],[x,h,z],.75,12,'acier',{b:.1});m.cyl([x,h,z],[x,h+.5,z],.95,12,'acierD');for(const y of[GY+3,h-3])m.cyl([x,y,z],[x,y+.25,z],.9,12,'acierD');
    for(let i=0;i<4;i++){const L=.2+rnd()*.7;m.cyl([x+Math.cos(i*1.6)*.9,h,z+Math.sin(i*1.6)*.9],[x+Math.cos(i*1.6)*.9,h-L,z+Math.sin(i*1.6)*.9],.07,4,'stal',{r1:.01});}
    for(let k=0;k<5;k++){const y=h+1.3+k*2.1,r=.7+k*.5,ox=x-k*.9+Math.sin(k*1.7)*.5,oz=z+k*.4;for(let q=0;q<(k>1?2:1);q++){const qx=ox+(q?r*.4:-r*.3),qz=oz+(q?-.3:.4);m.lathe([qx,y-r*.6,qz],[qx,y+r*.65,qz],[[0,.01],[.2,r*.75],[.5,r],[.8,r*.78],[1,.01]],10,'vapeur',{ang:55});}}}
  m.tube([[-15.4,2.2,1.5],[-17,2.2,2.6],[-17.6,1.6,3.4]],.35,'acierC',{n:6,m:12});m.tube([[-14.8,-.5,6.8],[-16.5,-.5,7.4],[-16.2,-1.8,7.2]],.3,'acierC',{n:6,m:12});
  // ---------- 8. grillage barbelé, caisses, bâche (-X, avant) et brise-glace (+X, avant)
  {const P=[[-16.2,-11.2],[-20.4,-14.8],[-25.6,-14.2],[-28.6,-9.4],[-29.4,-3.6]];for(const [x,z] of P){m.cyl([x,GY-.3,z],[x,GY+4.4,z],.1,6,'acierC');m.cyl([x,GY+4.4,z],[x-.25,GY+4.9,z-.15],.06,4,'acierC');}
    const T=[];for(let i=0;i<P.length-1;i++){const [x0,z0]=P[i],[x1,z1]=P[i+1];quad(T,[x0,GY+.1,z0],[x1,GY+.1,z1],[x1,GY+4.2,z1],[x0,GY+4.2,z0],'grillage');
      for(const y of[GY+.3,GY+4.2])m.cyl([x0,y,z0],[x1,y,z1],.05,4,'acierC');
      const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/.35),pts=[];for(let k=0;k<=n*6;k++){const t=k/(n*6),a=k/6*2*Math.PI,d=nrm([x1-x0,0,z1-z0]),sd=[-d[2],0,d[0]];const c=[lerp(x0,x1,t),GY+4.75,lerp(z0,z1,t)];pts.push(add(add(c,mul(sd,Math.cos(a)*.3)),[0,Math.sin(a)*.3,0]));}
      m.tube(pts,.025,'acierC',{n:3,m:pts.length});}
    m.solid(T,{ink:false});
    neigeSur([-23,-13.6],GY+.05,rectC(5,1.2),(x,z,s)=>.4+.6*fbm(x*.5,z*.5),{N:32,NS:4,drop:.5});}
  for(const [x,z,s,ry] of[[-19.4,-19.6,1.4,0],[-22.2,-18.4,1.15,.3],[-20.6,-17,1,0],[-24.4,-19.8,.9,0]]){m.box([x-s,GY,z-s*.75],[x+s,GY+s*1.5,z+s*.75],.12,s>1.05?'caisse':'acierD');
    qb([x-s-.02,GY+s*.6,z-s*.75-.02],[x+s+.02,GY+s*.75,z+s*.75+.02],'caisseD');qb([x-.4,GY+s*.9,z-s*.75-.03],[x+.4,GY+s*1.25,z-s*.75-.01],'emblem');
    neigeSur([x,z],GY+s*1.5+.02,rectC(s-.05,s*.75-.05),(xx,zz,ss)=>.12+.2*fbm(xx*2,zz*2),{N:20,NS:3,drop:.14});}
  m.tarp([[-27.4,GY+2.6,-21],[-22,GY+2.6,-22.4],[-21.4,GY+1.8,-17.6],[-26.6,GY+1.8,-16.4]],.55,'bache');
  for(const [x,z] of[[-27,-19],[-24,-18],[-22.4,-20.6]])m.box([x-1,GY,z-.8],[x+1,GY+1.7,z+.8],.1,'caisseD');
  {const c=[12.6,GY,-22.4];m.box([c[0]-2.6,c[1]+.75,c[2]-1.5],[c[0]+2.4,c[1]+2,c[2]+1.5],.3,'gris');m.box([c[0]-1.8,c[1]+2,c[2]-1.3],[c[0]+.5,c[1]+3.5,c[2]+1.3],.25,'gris');
    for(const z of[-1.31,1.31])qb([c[0]-1.6,c[1]+2.4,c[2]+z-.04],[c[0]+.3,c[1]+3.2,c[2]+z+.04],'vitre');qb([c[0]-1.84,c[1]+2.4,c[2]-1.1],[c[0]-1.78,c[1]+3.2,c[2]+1.1],'vitre');
    for(const z of[-1.75,1.75]){m.box([c[0]-2.8,c[1],c[2]+z-.45],[c[0]+2.8,c[1]+1.05,c[2]+z+.45],.4,'pneu');for(let i=0;i<4;i++)m.cyl([c[0]-2+i*1.33,c[1]+.5,c[2]+z-.5],[c[0]-2+i*1.33,c[1]+.5,c[2]+z+.5],.36,8,'acierD');}
    m.box([c[0]+2.5,c[1]+.3,c[2]-1.9],[c[0]+3.3,c[1]+1.8,c[2]+1.9],.15,'hazJ');for(const z of[-1,0,1])qb([c[0]+3.28,c[1]+.5,c[2]+z-.15],[c[0]+3.34,c[1]+1.6,c[2]+z+.15],'hazN');
    m.box([c[0]-1.6,c[1]+3.5,c[2]-1.1],[c[0]+.3,c[1]+3.75,c[2]+1.1],.08,'acierD');for(const z of[-.6,0,.6])qb([c[0]-1.7,c[1]+3.75,c[2]+z-.18],[c[0]-1.4,c[1]+3.95,c[2]+z+.18],'ambre');
    neigeSur([c[0]-.65,c[2]],c[1]+3.77,rectC(1.1,1.25),(x,z,s)=>.14+.2*fbm(x*2,z*2),{N:20,NS:3,drop:.14});neigeSur([c[0]+.9,c[2]],c[1]+2.02,rectC(1.4,1.45),(x,z,s)=>.12+.2*fbm(x*2,z*2),{N:20,NS:3,drop:.14});}
  // traces de chenilles et pas dans la neige, du tablier vers le brise-glace
  {const T=[];for(let i=0;i<18;i++){const t=i/18,x=lerp(7,11.2,t),z=lerp(-24,-21.4,t)+Math.sin(t*3)*.4,y=GY+.24-.0;for(const o of[-1.75,1.75])quad(T,[x-.3,y,z+o-.35],[x+.3,y,z+o-.35],[x+.3,y,z+o+.35],[x-.3,y,z+o+.35],'trace');}m.solid(T,{ink:false});}
  // ---------- 9. arrière : porte du personnel, groupes de chauffe, échelle, mât radio
  {const k=4,T=[];fq(T,k,.42,.58,GY+.9,GY+4.4,.06,'acierF');fq(T,k,.4,.6,GY+4.4,GY+4.7,.08,'hazJ');m.solid(T,{ink:false});
    const p=fp(k,.5,GY+4.9,.4);m.box(sub(p,[.5,.15,.3]),add(p,[.5,.15,.3]),.05,'acierD');m.box(sub(p,[.35,.2,.2]),add(p,[.35,-.05,.2]),0,'lampe');
    for(let i=0;i<3;i++){const q=fp(k,.5,GY+.3+i*.3,.6+i*.0+ (2-i)*.45);m.box(sub(q,[1.1,.15,.35]),add(q,[1.1,.15,.35]),.04,'acierC');}
    for(const kk of[3,5])for(const u of[.25,.62]){const c=fp(kk,u,GY+1.2,1.1),d=face(kk).n;m.box(sub(c,[1,1,1]).map((v,i)=>i===1?GY:v),add(c,[1,1.2,1]),.15,'acierC');
      m.cyl(add(c,[0,1.25,0]),add(c,[0,1.3,0]),.75,14,'acierD');neigeSur([c[0],c[2]],c[1]+1.27,rectC(.95,.95),(x,z,s)=>.1+.2*fbm(x*2,z*2),{N:20,NS:3,drop:.15});}
    const L0=fp(6,.3,GY,.25),L1=fp(6,.42,GY,.25);for(let i=0;i<22;i++){const y=GY+.5+i*.6;m.cyl([L0[0],y,L0[2]],[L1[0],y,L1[2]],.05,3,'acierC');}for(const q of[L0,L1])m.cyl(q,[q[0],Y2+1.2,q[2]],.07,4,'acierC');
    const M=[-6,Y2,12.5];m.cyl(M,add(M,[0,9,0]),.16,6,'acierC');for(const y of[3,6,8.5])m.cyl(add(M,[-.9,y,0]),add(M,[.9,y,0]),.06,4,'acierC');m.lathe(add(M,[0,9,0]),add(M,[0,9.5,0]),[[0,.2],[1,.05]],6,'rouge',{ang:30});
    for(const [dx,dz] of[[-3,3],[3,3],[0,-3.5]])m.tube([add(M,[0,7.5,0]),[M[0]+dx,Y2+.1,M[2]+dz]],.025,'pneu',{n:3,m:2});}
  return m;};
