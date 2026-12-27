import {Model} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
import {aides} from './aides.mjs';
// Puits Cendre (Ombra) : puits Orion PUITS-07 sur un astéroïde de basalte fissuré de braise.
// Fosse incandescente, chevalement à molette, convoyeur vers le silo, module octogonal à toit en pente,
// baie à l'avant (-Z) dans un portique en saillie, dortoirs empilés avec la trappe violette des contrebandiers.
export const def={id:'puits_cendre',nom:'Puits Cendre',sous:'Système d\'Ombra · PUITS-07 · Orion Co.',unite:'m',
  cible:{H:46},
  tons:{
    roche:{c:'#2b2927',r:.9},rocheC:{c:'#3e3a37',r:.9},rocheD:{c:'#1a1817',r:.95},cendre:{c:'#57524d',r:.95},soufre:{c:'#d8c23a',r:.8},soufreD:{c:'#8f8020',r:.85},
    braise:{c:'#ff7a2a',e:2.6},braiseD:{c:'#c8461a',e:1.4},lave:{c:'#ffb14a',e:3.2},
    jaune:{c:'#b8902e',r:.65,d:1},jauneS:{c:'#8a6a22',r:.8,d:1},suie:{c:'#2e2a26',r:.9,d:1},pochoir:{c:'#24262a',r:.7,d:1},hazJ:{c:'#e0b820',r:.55,d:1},hazN:{c:'#1e2024',r:.6,d:1},
    acier:{c:'#474c54',r:.45,m:.5},acierC:{c:'#7c828a',r:.4,m:.6},acierD:{c:'#2c3035',r:.5,m:.4},acierF:{c:'#363b41',r:.5,m:.4,d:1},sombre:{c:'#110f0e',r:.8,d:1},
    rouille:{c:'#8a4a26',r:.85},rouilleC:{c:'#a85a2c',r:.8},gris:{c:'#6a6560',r:.8},grisD:{c:'#4c4844',r:.85},
    ambre:{c:'#ffa046',e:2.2},violet:{c:'#9a6cff',e:2.6},rouge:{c:'#ff4a3a',e:3},
    fumee:{c:'#3a3632',r:1,a:.45},vapeurS:{c:'#e8e08a',r:1,a:.3},caisse:{c:'#7a6434',r:.85},pneu:{c:'#1c1d20',r:.9},vitre:{c:'#2a2418',r:.1,cc:1}},
  reglables:[['jaune','Peinture Orion'],['braise','Braise'],['violet','Néon de la trappe']],
  lissage:30,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  const {rnd,H,fbm,sm,add,sub,mul,nrm,crs,mix,qb,bx,quad,sphereish,couche,rectC,extr,lerp}=aides(m,23);
  const GY=-5;
  // ---------- 1. astéroïde : dessus cabossé avec la fosse, falaises en blocs, fissures de braise
  const N=80,OUT=[];for(let i=0;i<N;i++){const a=i/N*2*Math.PI,k=.82+.24*fbm(Math.cos(a)*1.4+2,Math.sin(a)*1.4+8);OUT.push([Math.sin(a)*33*k,-Math.cos(a)*27*k+1]);}
  const PC=[3,12.8],PR=8.4;// fosse
  const pit=(x,z)=>Math.hypot(x-PC[0],z-PC[1]);
  {const NS=38,R=[],top=(x,z,s)=>{let y=GY+.7*fbm(x*.13,z*.13)-.3;const d=pit(x,z);if(d<PR+2)y-=Math.max(0,(PR+2-d))*.15;
      if(d<PR){const t=1-d/PR;y-= (Math.floor(t*4)/4*7+ (t*4%1)*1.2)+t*t*3;}y-=sm(.9,1,s)*.9;return y;};
    for(let k=1;k<=NS;k++){const s=k/NS,rg=[];for(let i=0;i<N;i++){const [ex,ez]=OUT[i],x=ex*s,z=ez*s;rg.push([x,top(x,z,s),z]);}R.push(rg);}
    const L=[[-1.6,1.01,.5],[-3.4,.98,.8],[-5.6,1.0,.9],[-7.8,.96,1],[-10,.9,1.2]];
    for(const [dy,sc,j] of L)R.push(OUT.map(([x,z],i)=>{const q=H(Math.floor(i/3),Math.round(dy*10));return[x*(sc+(q-.5)*.06),GY+dy+(q-.5)*j*1.4,z*(sc+(q-.5)*.06)];}));
    for(const [dy,sc] of[[-11.8,.78],[-13.6,.6],[-15.4,.42],[-17,.24],[-18.2,.1]])R.push(OUT.map(([x,z],i)=>{const q=H(Math.floor(i/2),Math.round(dy));return[x*sc*(1+(q-.5)*.3),GY+dy+(q-.5)*2.2,z*sc*(1+(q-.5)*.3)];}));
    sphereish([0,top(0,0,0),0],R,[3,GY-19.5,1],(r,i,p)=>{if(r<=NS){const [x,y,z]=p,d=pit(x,z);if(d<PR*.35)return'lave';if(d<PR*.6)return'braise';if(d<PR)return y<GY-5?'braiseD':'rocheD';
        const f=fbm(x*.2+3,z*.2+1);if(Math.hypot(x-22,z+6)<4||Math.hypot(x+12,z-15)<3.5)return f>.45?'soufre':'soufreD';return f>.68?'cendre':f<.3?'rocheC':'roche';}
      const b=r-NS-1;return b<L.length?(H(i,b)>.8?'rocheC':b%2?'roche':'rocheD'):(H(i,b)>.85?'braiseD':'rocheD');});
    // fissures de braise sur les falaises et sous le bloc
    for(let c=0;c<7;c++){const i0=Math.floor(H(c,1)*N),P=[];let y=GY-1.4-H(c,2)*1.5;for(let k=0;k<7;k++){const i=(i0+Math.round((H(c,k+3)-.5)*3)+N)%N,[x,z]=OUT[i],s=lerp(1.02,.62,k/6);P.push([x*s,y,z*s]);y-=1.6+H(c,k+9)*1.6;}
      m.tube(P,t=>.16*(1-t*.6),'braise',{n:4,m:24});}
    for(let c=0;c<6;c++){const a=H(c,40)*6.28,P=[];for(let k=0;k<5;k++){const r=lerp(14,24,k/4),aa=a+(H(c,k+41)-.5)*.3;P.push([Math.sin(aa)*r,GY+.3+fbm(Math.sin(aa)*r*.13,-Math.cos(aa)*r*.13)*.7-.3,-Math.cos(aa)*r]);}m.tube(P,.14,'braise',{n:3,m:16});}}
  // éclats de basalte en orbite
  for(const [x,y,z,s] of[[-40,6,-12,2],[38,0,-22,2.4],[42,14,8,1.4],[-36,-12,18,1.8],[30,-18,-10,1.3],[-30,18,-22,1],[44,-6,-3,1.2]])m.rock([x,y,z],[s,s*.8,s*.9],Math.round(x*5+z*3+y),['rocheC','roche','rocheD']);
  m.pose({p:[0,0,-9]},()=>{
  // ---------- 2. module PUITS-07 (octogone à toit en pente)
  const R0=14,apo=R0*Math.cos(Math.PI/8),Y0=GY-.5,Y1=4.6,Y2=7.4,zf=-apo;
  const cor=(k,r=R0)=>{const t=(22.5+45*k)*Math.PI/180;return[r*Math.sin(t),-r*Math.cos(t)];};
  const face=k=>{const A=cor(k-1),B=cor(k),cx=(A[0]+B[0])/2,cz=(A[1]+B[1])/2,l=Math.hypot(cx,cz);return{A,B,n:[cx/l,0,cz/l],w:Math.hypot(B[0]-A[0],B[1]-A[1])};};
  const fp=(k,u,y,off)=>{const f=face(k);return[lerp(f.A[0],f.B[0],u)+f.n[0]*off,y,lerp(f.A[1],f.B[1],u)+f.n[2]*off];};
  const fq=(T,k,u0,u1,y0,y1,off,ton)=>quad(T,fp(k,u0,y0,off),fp(k,u1,y0,off),fp(k,u1,y1,off),fp(k,u0,y1,off),ton);
  {const T=[];for(let k=0;k<8;k++){const f=face(k),A=[f.A[0],0,f.A[1]],B=[f.B[0],0,f.B[1]],P=(p,y)=>[p[0],y,p[2]];
      if(k===0)quad(T,P(A,4.4),P(B,4.4),P(B,Y1),P(A,Y1),'jaune');else quad(T,P(A,Y0),P(B,Y0),P(B,Y1),P(A,Y1),'jaune');}m.solid(T,{ink:false});
    // toit en pente jusqu'au plateau, corniche
    const RB=[],RT=[];for(let k=0;k<8;k++){const [x,z]=cor(k);RB.push([x*1.03,Y1,z*1.03]);const [x2,z2]=cor(k,R0*.55);RT.push([x2,Y2,z2]);}
    sphereish([0,Y1+.01,0],[RB,RB.map(([x,y,z])=>[x*1.02,Y1+.6,z*1.02]),RB.map(([x,y,z])=>[x*.99,Y1+.75,z*.99]),RT],[0,Y2,0],r=>r===1||r===2?'acier':'jaune');
    for(let k=0;k<8;k++){const [x,z]=cor(k);m.box([x-.32,Y0,z-.32],[x+.32,Y1+.1,z+.32],.12,'acierD');const [a,b]=cor(k,R0*1.02),[c2,d2]=cor(k,R0*.56);m.cyl([a,Y1+.75,b],[c2,Y2+.05,d2],.14,4,'acierD');}
    // embase
    for(let k=1;k<8;k++){const T2=[];fq(T2,k,0,1,Y0,GY+1.1,.16,'acierF');m.solid(T2,{ink:false});}
    // trappe de toit et petites antennes
    bx([-2.6,Y2,-2.6],[2.6,Y2+.9,2.6],.25,'acier');bx([-1.8,Y2+.9,-1.8],[1.8,Y2+1.3,1.8],.15,'acierD');m.cyl([0,Y2+1.3,0],[0,Y2+1.45,0],1.1,12,'acierC');
    for(const [x,z] of[[6,-4],[-5,3.5]]){m.cyl([x,Y2-.6,z],[x,Y2+4,z],.07,4,'acierC');m.lathe([x,Y2+3.9,z],[x,Y2+4.3,z],[[0,.15],[1,.05]],6,'rouge',{ang:30});}
    // usure : suie, coulures, joints, pochoir PUITS-07
    for(let k=0;k<8;k++){const T4=[],f=face(k),y0=k===0?4.5:GY+1.2;
      for(let i=0;i<6;i++){const u0=rnd()*.8,u1=u0+.08+rnd()*.25,a=y0+rnd()*(Y1-y0-.6),b=Math.min(Y1-.05,a+.5+rnd()*2.2);fq(T4,k,u0,Math.min(.98,u1),a,b,.02,i%2?'jauneS':'suie');}
      for(let i=0;i<7;i++){const u=.04+rnd()*.92,Lr=.8+rnd()*(Y1-y0-.8),w=(.08+rnd()*.2)/f.w;quad(T4,fp(k,u-w,Y1,.04),fp(k,u+w,Y1,.04),fp(k,u+w*.3,Y1-Lr,.04),fp(k,u-w*.3,Y1-Lr,.04),'suie');}
      if(k!==0)for(const u of[1/3,2/3])fq(T4,k,u-.004,u+.004,GY+1.1,Y1,.03,'suie');
      m.solid(T4,{ink:false});}
    {const SEG={P:[[0,0,1,5],[0,4,3,5],[0,2,3,3],[2,2,3,5]],U:[[0,0,1,5],[2,0,3,5],[0,0,3,1]],I:[[1,0,2,5],[0,4,3,5],[0,0,3,1]],T:[[0,4,3,5],[1,0,2,4]],S:[[0,4,3,5],[0,2,1,5],[0,2,3,3],[2,0,3,3],[0,0,3,1]],'-':[[0,2,3,3]],'0':[[0,0,1,5],[2,0,3,5],[0,4,3,5],[0,0,3,1]],'7':[[0,4,3,5],[2,0,3,5]]};
      const txt='PUITS-07',cw=.24,gap=.28,KF=7,F=face(KF),w=txt.length*(3*cw+gap)-gap,y0=GY+6.2,T7=[],PP=(xx,yy)=>fp(KF,.5-xx/F.w,yy,.05);
      [...txt].forEach((ch,i)=>{for(const [a,b,c,d] of SEG[ch]){const xa=-w/2+i*(3*cw+gap)+a*cw,xb=-w/2+i*(3*cw+gap)+c*cw,ya=y0+b*cw,yb=y0+d*cw;quad(T7,PP(xa,ya),PP(xb,ya),PP(xb,yb),PP(xa,yb),'pochoir');}});m.solid(T7,{ink:false});}
    // porte latérale et grille
    {const T5=[];fq(T5,2,.35,.6,GY+1.1,GY+4.8,.05,'acierF');fq(T5,6,.2,.55,GY+5.8,GY+7.6,.05,'acierF');m.solid(T5,{ink:false});for(let i=0;i<5;i++)m.cyl(fp(6,.22,GY+6+i*.33,.12),fp(6,.53,GY+6+i*.33,.12),.07,4,'acierD');}}
  // ---------- 3. baie : portique en saillie, tunnel, tablier
  const zm=zf-5.2;
  {const IN=[[-6,-4.4],[6,-4.4],[6,3],[4.6,4.4],[-4.6,4.4],[-6,3]],OU=[[-8.2,-5.4],[8.2,-5.4],[8.2,4.6],[6.4,6.6],[-6.4,6.6],[-8.2,4.6]];
    extr(OU,IN,zm,zf+1.2,'jaune');extr(OU.map(([x,y])=>[x*1.02,y>0?y+.22:y-.05]),OU.map(([x,y])=>[x*.97,y>0?y-.1:y+.05]),zm-.3,zm+.15,'acierD');
    // toit du portique et suie
    {const T=[];for(let i=0;i<4;i++){const x=-7.6+rnd()*14,L=1+rnd()*3;quad(T,[x-.2,6.4,zm+1+rnd()*3],[x+.2,6.4,zm+1+rnd()*3],[x+.1,6.4-L,zm+.5],[x-.1,6.4-L,zm+.5],'suie');}}
    const T=[];const haz=(x0,x1,y0,y1,z,p=1.05)=>{for(let i=-3;i<(y1-y0)/p+3;i++){const ya=y0+i*p,pts=[[x0,ya],[x1,ya+(x1-x0)*.8],[x1,ya+(x1-x0)*.8+p/2],[x0,ya+p/2]].map(([x,y])=>[x,Math.max(y0,Math.min(y1,y)),z]);
        if(pts.every(q=>q[1]===y0)||pts.every(q=>q[1]===y1))continue;quad(T,pts[0],pts[1],pts[2],pts[3],i%2?'hazN':'hazJ');}};
    haz(-8,-6.25,-4.9,4.2,zm-.33);haz(6.25,8,-4.9,4.2,zm-.33);for(let i=0;i<12;i++){const x=-5.6+i*.95;quad(T,[x,4.75,zm-.33],[x+.48,4.75,zm-.33],[x+.95,6,zm-.33],[x+.48,6,zm-.33],i%2?'hazN':'hazJ');}m.solid(T,{ink:false});
    m.tube([[-5.8,3.1,zm-.1],[-4.6,4.25,zm-.1],[4.6,4.25,zm-.1],[5.8,3.1,zm-.1]],.12,'ambre',{n:5,m:20});
    // tunnel jusque dans le module, lumière chaude au fond
    const zb=-3,TT=[],Y=(y)=>y;quad(TT,[-6,-4.4,zm],[-6,-4.4,zb],[-6,3,zb],[-6,3,zm],'acierF');quad(TT,[6,-4.4,zb],[6,-4.4,zm],[6,3,zm],[6,3,zb],'acierF');
    quad(TT,[-6,3,zm],[-6,3,zb],[-4.6,4.4,zb],[-4.6,4.4,zm],'acierF');quad(TT,[4.6,4.4,zm],[4.6,4.4,zb],[6,3,zb],[6,3,zm],'acierF');quad(TT,[-4.6,4.4,zm],[-4.6,4.4,zb],[4.6,4.4,zb],[4.6,4.4,zm],'acierF');
    quad(TT,[-6,-4.4,zb],[-6,-4.4,zm],[6,-4.4,zm],[6,-4.4,zb],'acierF');quad(TT,[-6,-4.4,zb],[6,-4.4,zb],[6,3,zb],[-6,3,zb],'sombre');TT.push([[-6,3,zb],[6,3,zb],[4.6,4.4,zb],'sombre'],[[-6,3,zb],[4.6,4.4,zb],[-4.6,4.4,zb],'sombre']);m.solid(TT,{ink:false});
    for(let i=0;i<6;i++){const z=zm+1+i*2.2;extr(IN,IN.map(([x,y])=>[x*.93,y*.93-.15]),z,z+.3,'acierD');qb([-5.95,1.4,z+.6],[-5.8,1.9,z+1.6],'ambre');qb([5.8,1.4,z+.6],[5.95,1.9,z+1.6],'ambre');}
    qb([-4.2,-.4,zb-.12],[4.2,.4,zb-.04],'ambre');
    // tablier
    const za=zm-11;bx([-6.6,-5.4,za],[6.6,-4.5,zm+.3],.2,'acierC');
    const TA=[];for(const s of[-1,1]){const x0=s<0?-6.5:5.4,x1=s<0?-5.4:6.5;for(let i=0;i<12;i++){const z=za+.2+i*.92;quad(TA,[x0,-4.43,z],[x1,-4.43,z+.45],[x1,-4.43,z+.92],[x0,-4.43,z+.47],i%2?'hazN':'hazJ');}}
    for(let i=0;i<6;i++){const x=-4+rnd()*8,z=za+1+rnd()*9,r=.8+rnd()*1.2;quad(TA,[x-r,-4.435,z-r*.6],[x+r,-4.435,z-r*.6],[x+r*.7,-4.435,z+r*.6],[x-r*.8,-4.435,z+r*.5],'suie');}m.solid(TA,{ink:false});
    for(const x of[-5.6,5.6])m.cyl([x,-5.4,za+2],[x*.85,GY-6,za+9],.32,6,'acierD');m.cyl([-5,-5.6,za+4],[5,-5.6,za+4],.2,6,'acierD');
    for(const x of[-6.3,6.3]){m.cyl([x,-4.5,za+.4],[x,-3.9,za+.4],.12,6,'acierD');m.lathe([x,-3.9,za+.4],[x,-3.5,za+.4],[[0,.18],[1,.05]],6,'ambre',{ang:30});}}
  });
  // ---------- 4. fosse : lèvre de roche, coffrage, chevalement à molette, benne
  {const lip=[];for(let i=0;i<=40;i++){const a=i/40*2*Math.PI;lip.push([PC[0]+Math.cos(a)*(PR+.4),GY-.6+fbm(i*.3,2)*.4,PC[1]+Math.sin(a)*(PR+.4)]);}m.tube(lip,.45,'rocheC',{n:5,m:80});
    for(let i=0;i<10;i++){const a=i/10*2*Math.PI+.2,r=PR*.55;m.cyl([PC[0]+Math.cos(a)*r,GY-6,PC[1]+Math.sin(a)*r],[PC[0]+Math.cos(a)*r*1.35,GY-2,PC[1]+Math.sin(a)*r*1.35],.18,4,'acierD');}
    // chevalement : tour à quatre pieds sur le bord arrière de la fosse + bigue inclinée
    const hc=[PC[0]+5.5,PC[1]+1],hb=2.6,ht=1.4,y0=GY-.4,y1=17,leg=(i,y)=>{const s=lerp(hb,ht,(y-y0)/(y1-y0)),sx=i<2?-1:1,sz=i%3===0?-1:1;return[hc[0]+sx*s,y,hc[1]+sz*s];};
    for(let i=0;i<4;i++){m.cyl(leg(i,y0),leg(i,y1),.3,6,'acier');m.box(sub(leg(i,y0),[.6,.2,.6]),add(leg(i,y0),[.6,.5,.6]),.1,'acierD');}
    for(let l=0;l<6;l++){const ya=lerp(y0,y1,l/6),yb=lerp(y0,y1,(l+1)/6);for(const [i,j] of[[0,1],[1,2],[2,3],[3,0]]){m.cyl(leg(i,yb),leg(j,yb),.14,4,'acier');m.cyl(leg(i,ya),leg(j,yb),.1,4,'acierD');}}
    // bigues inclinées vers l'arrière
    const back=[hc[0]+6,GY-.2,hc[1]+3];for(const s of[-1,1]){m.cyl([hc[0]+s*1.6,y1-1,hc[1]+1],[back[0]+s*2.2,back[1],back[2]],.38,6,'acier');m.box([back[0]+s*2.2-.7,GY-.4,back[2]-.7],[back[0]+s*2.2+.7,GY+.4,back[2]+.7],.1,'acierD');}
    for(let k=1;k<5;k++){const t=k/5;m.cyl(mix([hc[0]-1.6,y1-1,hc[1]+1],[back[0]-2.2,back[1],back[2]],t),mix([hc[0]+1.6,y1-1,hc[1]+1],[back[0]+2.2,back[1],back[2]],t),.1,4,'acierD');}
    // plate-forme, garde-corps, molette à rayons
    m.box([hc[0]-2,y1,hc[1]-2],[hc[0]+2,y1+.4,hc[1]+2],.1,'acierD');for(const [a,c] of[[[-2,-2],[2,-2]],[[2,-2],[2,2]],[[2,2],[-2,2]],[[-2,2],[-2,-2]]])m.cyl([hc[0]+a[0],y1+1.2,hc[1]+a[1]],[hc[0]+c[0],y1+1.2,hc[1]+c[1]],.06,4,'acierC');
    const wc=[hc[0],y1+3.4,hc[1]];for(const dx of[-1.2,1.2]){m.cyl([wc[0]+dx,y1+.4,wc[2]-1],[wc[0]+dx,wc[1],wc[2]],.14,4,'acier');m.cyl([wc[0]+dx,y1+.4,wc[2]+1],[wc[0]+dx,wc[1],wc[2]],.14,4,'acier');}
    const WR=3.1,ring=[];for(let i=0;i<=36;i++){const a=i/36*2*Math.PI;ring.push([wc[0],wc[1]+Math.sin(a)*WR,wc[2]+Math.cos(a)*WR]);}m.tube(ring,.2,'acierC',{n:5,m:72});
    for(let i=0;i<8;i++){const a=i/8*2*Math.PI;m.cyl(wc,[wc[0],wc[1]+Math.sin(a)*WR,wc[2]+Math.cos(a)*WR],.07,4,'acierC');}m.cyl([wc[0]-1.3,wc[1],wc[2]],[wc[0]+1.3,wc[1],wc[2]],.25,10,'acierD');
    // câble jusqu'à la benne au-dessus de la fosse
    const sk=[hc[0],6,hc[1]-3.1];m.cyl([wc[0],wc[1]-WR,wc[2]-WR*.2],[sk[0],sk[1]+2.2,sk[2]],.05,3,'pneu');
    m.cyl([sk[0]-1.1,sk[1]+2.2,sk[2]],[sk[0]+1.1,sk[1]+2.2,sk[2]],.1,4,'acierD');for(const dx of[-1,1])m.cyl([sk[0]+dx,sk[1]+2.2,sk[2]],[sk[0]+dx*1.1,sk[1]+.6,sk[2]],.06,4,'acierD');
    m.lathe([sk[0],sk[1]-1,sk[2]],[sk[0],sk[1]+.8,sk[2]],[[0,.9],[.85,1.4],[1,1.5]],4,'rouille',{ang:20,ph:0});m.lathe([sk[0],sk[1]+.5,sk[2]],[sk[0],sk[1]+.95,sk[2]],[[0,1.2],[1,.4]],4,'rocheC',{ang:20,ph:0});
    // treuil d'extraction au pied
    m.box([-10,GY-.4,14.5],[-6,GY+2.4,18.5],.2,'grisD');m.cyl([-10.3,GY+3.4,16.5],[-5.7,GY+3.4,16.5],1.3,16,'acierD');m.cyl([wc[0],wc[1]+WR*.9,wc[2]+1],[-8,GY+4.6,16.5],.05,3,'pneu');}
  // ---------- 5. convoyeur couvert vers le silo, silo sur pieds
  {const a=[PC[0]-6.5,GY+1,PC[1]-1.5],SC=[-19,4],b=[SC[0]+1.5,GY+17,SC[1]+.4],d=nrm(sub(b,a)),side=nrm(crs([0,1,0],d)),up=crs(d,side),Lc=Math.hypot(...sub(b,a));
    const sec=[[-1.3,-.6],[1.3,-.6],[1.3,1.2],[0,1.9],[-1.3,1.2]],R=[];for(const t of[0,1])R.push(sec.map(([u,v])=>add(add(mix(a,b,t),mul(side,u)),mul(up,v))));m.loft(R,'gris');
    for(let k=0;k<=8;k++){const p=mix(a,b,k/8);m.cyl(add(add(p,mul(side,-1.35)),mul(up,-.6)),add(add(p,mul(side,-1.35)),mul(up,1.25)),.1,4,'acierD');m.cyl(add(add(p,mul(side,1.35)),mul(up,-.6)),add(add(p,mul(side,1.35)),mul(up,1.25)),.1,4,'acierD');}
    for(const t of[.3,.62]){const p=mix(a,b,t);for(const s of[-1,1])m.cyl([p[0]+side[0]*s*1,GY-.3,p[2]+side[2]*s*1],add(add(p,mul(side,s*1)),mul(up,-.6)),.22,6,'acier');}
    for(let k=0;k<5;k++){const p=mix(a,b,.1+k*.2);qb(add(p,[-.3,-.3,-.3]).map((v,i)=>i===1?v+.4:v),add(p,[.3,.3,.3]).map((v,i)=>i===1?v+.4:v),'suie');}
    // silo
    const y0=GY+6;for(let i=0;i<4;i++){const an=i/4*2*Math.PI+Math.PI/4,px=SC[0]+Math.cos(an)*3.2,pz=SC[1]+Math.sin(an)*3.2;m.cyl([px,GY-.4,pz],[px,y0+.5,pz],.3,6,'acier');}
    for(const [i,j] of[[0,1],[1,2],[2,3],[3,0]]){const p=k=>{const an=k/4*2*Math.PI+Math.PI/4;return[SC[0]+Math.cos(an)*3.2,0,SC[1]+Math.sin(an)*3.2];},A=p(i),B=p(j);m.cyl([A[0],GY,A[2]],[B[0],y0,B[2]],.1,4,'acierD');m.cyl([A[0],y0,A[2]],[B[0],GY,B[2]],.1,4,'acierD');}
    m.lathe([SC[0],y0-2.6,SC[1]],[SC[0],y0+13.5,SC[1]],[[0,.6],[.16,4],[.2,4.2],[.88,4.2],[.92,4],[1,.9]],24,'rouille',{ang:20});
    for(const t of[.35,.55,.75])m.lathe([SC[0],lerp(y0-2.6,y0+13.5,t),SC[1]],[SC[0],lerp(y0-2.6,y0+13.5,t)+.25,SC[1]],[[0,4.28],[1,4.28]],24,'rouilleC',{ang:20});
    m.cyl([SC[0],y0-2.6,SC[1]],[SC[0]+1.5,y0-5,SC[1]-2],.5,8,'acierD');m.lathe([SC[0],y0+13.4,SC[1]],[SC[0],y0+14.4,SC[1]],[[0,1.2],[1,.6]],10,'acierD');
    for(let i=0;i<14;i++){const y=GY+.5+i*.9;const p0=[SC[0]+4.25,y,SC[1]-.4],p1=[SC[0]+4.25,y,SC[1]+.4];m.cyl(p0,p1,.04,3,'acierC');}
    m.rock([SC[0]+2.4,GY-.4,SC[1]-3.4],[2.6,1.4,2],91,['cendre','rocheC','roche']);}
  // ---------- 6. dortoirs empilés (-X, avant) et trappe des contrebandiers
  const dortoir=(x0,x1,y0,z0,z1,ton,fen)=>{bx([x0,y0,z0],[x1,y0+3.6,z1],.35,ton);for(const zz of[z0,z1])bx([x0-.1,y0+3.4,zz-.1],[x1+.1,y0+3.7,zz+.1],.05,'acierD');
    for(const [u,v,t] of fen){qb([u-.65,y0+v-.55,z0-.14],[u+.65,y0+v+.55,z0-.02],'acierD');qb([u-.5,y0+v-.42,z0-.18],[u+.5,y0+v+.42,z0-.08],t||'ambre');}
    const T=[];for(let i=0;i<4;i++){const u=x0+.5+rnd()*(x1-x0-1),L=.8+rnd()*2;quad(T,[u-.15,y0+3.5,z0-.06],[u+.15,y0+3.5,z0-.06],[u+.05,y0+3.5-L,z0-.06],[u-.05,y0+3.5-L,z0-.06],'suie');}m.solid(T,{ink:false});};
  dortoir(-24.5,-15,GY,-17,-10.5,'gris',[[-22.6,2,'ambre'],[-20,2,'violet'],[-17.6,2]]);dortoir(-24,-15.5,GY+3.7,-16.5,-11,'grisD',[[-22,1.8],[-19.4,1.8],[-17.4,1.8]]);
  m.box([-15.2,GY+.6,-15.5],[-13.4,GY+3,-12.5],.2,'acier');m.box([-14,GY+1,-15.1],[-12.6,GY+2.6,-12.9],.15,'acierD');
  {const x=-20.2,z=-17.12;qb([x-.8,GY+.1,z-.08],[x+.8,GY+2.4,z+.02],'acierD');m.tube([[x-.85,GY+2.5,z-.12],[x,GY+3,z-.12],[x+.85,GY+2.5,z-.12]],.07,'violet',{n:4,m:10});
    m.cyl([x+1.4,GY+.2,z-.4],[x+1.4,GY+4.2,z-.4],.06,4,'acierC');m.box([x+1.1,GY+4.1,z-.7],[x+1.9,GY+4.3,z-.2],.03,'violet');
    for(let i=0;i<3;i++){const y=GY-.05+i*.25;m.box([x-.7,y,z-.6-i*.45],[x+.7,y+.25,z-.15-i*.45],.03,'acierC');}
    const T=[];const e=[x+1.2,GY+2.8,z-.05];for(let i=0;i<10;i++){const a=i/10*2*Math.PI,b=(i+1)/10*2*Math.PI;T.push([e,[e[0]+Math.cos(a)*.45,e[1]+Math.sin(a)*.45,e[2]],[e[0]+Math.cos(b)*.45,e[1]+Math.sin(b)*.45,e[2]],'violet']);}
    quad(T,[e[0]-.25,e[1]-.25,e[2]-.01],[e[0]+.25,e[1]-.25,e[2]-.01],[e[0]+.25,e[1]+.25,e[2]-.01],[e[0]-.25,e[1]+.25,e[2]-.01],'sombre');m.solid(T,{ink:false});}
  m.box([-22,GY+7.3,-15.1],[-19,GY+8.8,-12.5],.12,'acierD');m.cyl([-17,GY+7.3,-13],[-17,GY+11,-13],.06,4,'acierC');
  // fil à linge entre le dortoir et le module
  m.cyl([-15.2,GY+6.6,-12.5],[-11.4,GY+6.6,-15.4],.03,3,'acierC');for(let i=0;i<4;i++){const t=.2+i*.2,p=[lerp(-15.2,-11.4,t),GY+6.55,lerp(-12.5,-15.4,t)];quad([],p,p,p,p,'grisD');m.box([p[0]-.3,p[1]-.9,p[2]-.05],[p[0]+.3,p[1],p[2]+.05],0,i%2?'caisse':'grisD');}
  // ---------- 7. cheminées d'échappement (+X, arrière) et fumée noire
  for(const [x,z,h] of[[20.5,2.5,15],[23,5,13]]){m.box([x-1.6,GY-.4,z-1.6],[x+1.6,GY+2,z+1.6],.2,'acier');m.cyl([x,GY+2,z],[x,h,z],.85,12,'acier',{b:.1});m.cyl([x,h,z],[x,h+.6,z],1.05,12,'acierD');
    for(const y of[GY+6,h-3])m.cyl([x,y,z],[x,y+.3,z],1,12,'acierD');qb([x-.5,h-1.5,z-.88],[x+.5,h,z-.84],'suie');
    for(let k=0;k<6;k++){const y=h+1.4+k*1.8,r=.9+k*.55,ox=x-k*1.1+Math.sin(k)*.4,oz=z+k*.3;for(let q=0;q<(k>1?2:1);q++){const qx=ox+(q?r*.45:-r*.2),qz=oz+(q?-.4:.3);m.lathe([qx,y-r*.6,qz],[qx,y+r*.65,qz],[[0,.01],[.2,r*.75],[.5,r],[.8,r*.78],[1,.01]],10,'fumee',{ang:55});}}}
  m.tube([[19,GY+1,2.5],[15,GY+1,-1],[11.4,GY+1.4,-4.6]],.4,'acierC',{n:6,m:14});
  // ---------- 8. évents de soufre, réservoir, foreuse, caisses, tuyaux
  for(const [x,z,s] of[[22,-6,1],[-12,15,.8]]){m.lathe([x,GY-.6,z],[x,GY+2.6*s,z],[[0,3.4*s],[.5,2.2*s],[.85,1.2*s],[1,.9*s]],14,'soufreD',{ang:35});m.cyl([x,GY+2.5*s,z],[x,GY+2.65*s,z],.9*s,12,'lave');
    for(let k=0;k<4;k++){const y=GY+3.6*s+k*1.5,r=.7+k*.45;m.lathe([x-k*.4,y-r*.6,z+k*.2],[x-k*.4,y+r*.6,z+k*.2],[[0,.01],[.25,r*.8],[.5,r],[.75,r*.8],[1,.01]],10,'vapeurS',{ang:55});}
    for(let k=0;k<5;k++){const a=k/5*6.28+H(k,x)*.5,P=[[x+Math.cos(a)*.9*s,GY+2.4*s,z+Math.sin(a)*.9*s],[x+Math.cos(a)*2.4*s,GY+.9*s,z+Math.sin(a)*2.4*s],[x+Math.cos(a+.3)*4.6*s,GY-.2,z+Math.sin(a+.3)*4.6*s]];m.tube(P,.12,'soufre',{n:3,m:10});}}
  // réservoir couché rouillé (+X, avant)
  {const x0=16,x1=24,y=GY+2.5,z=-13;m.lathe([x0,y,z],[x1,y,z],[[0,.01],[.04,1.6],[.1,2.2],[.9,2.2],[.96,1.6],[1,.01]],20,'rouille',{ang:22});
    for(const t of[.3,.7]){const x=lerp(x0,x1,t);m.box([x-.5,GY-.2,z-1.9],[x+.5,GY+1.2,z+1.9],.12,'acierD');m.lathe([x-.08,y,z],[x+.08,y,z],[[0,2.28],[1,2.28]],20,'rouilleC',{ang:22});}
    m.tube([[x0,y,z],[x0-1.6,y,z],[x0-2.6,GY+1,z+1],[11.4,GY+1,-14.4]],.32,'acierC',{n:6,m:16});}
  // gros tuyau des évents vers le module (+X)
  m.tube([[21,GY+.6,-4.5],[18,GY+.6,-3.6],[15.6,GY+1.6,-7.6],[12.4,GY+1.6,-8.4]],.5,'acierC',{n:8,m:20});for(const p of[[19,GY+.6,-4],[14.4,GY+1.6,-7.9]])m.cyl(sub(p,[.15,0,0]),add(p,[.15,0,0]),.72,10,'acierD');
  // foreuse sur chenilles (+X, avant)
  {const c=[16.5,GY,-19];for(const z of[-1.5,1.5]){m.box([c[0]-2.4,c[1],c[2]+z-.5],[c[0]+2.4,c[1]+1,c[2]+z+.5],.4,'pneu');for(let i=0;i<4;i++)m.cyl([c[0]-1.7+i*1.13,c[1]+.5,c[2]+z-.55],[c[0]-1.7+i*1.13,c[1]+.5,c[2]+z+.55],.33,8,'acierD');}
    m.box([c[0]-2.2,c[1]+1,c[2]-1.3],[c[0]+1.4,c[1]+2.2,c[2]+1.3],.25,'jaune');m.box([c[0]-2,c[1]+2.2,c[2]-1],[c[0]-.3,c[1]+3.5,c[2]+1],.2,'jaune');qb([c[0]-2.04,c[1]+2.5,c[2]-.8],[c[0]-1.98,c[1]+3.2,c[2]+.8],'vitre');
    const m0=[c[0]+1.2,c[1]+2,c[2]],m1=[c[0]+3.4,c[1]+4.6,c[2]];m.cyl(m0,m1,.3,8,'acier');m.cyl(m1,[c[0]+4,c[1]+.4,c[2]],.3,8,'acierC');
    const HX=[];for(let k=0;k<=24;k++){const t=k/24,p=mix(m1,[c[0]+4,c[1]+.4,c[2]],t),a=k/24*Math.PI*8;HX.push([p[0]+Math.cos(a)*.45,p[1],p[2]+Math.sin(a)*.45]);}m.tube(HX,.1,'acierC',{n:4,m:60});
    m.lathe([c[0]+4,c[1]+.8,c[2]],[c[0]+4,c[1]-.2,c[2]],[[0,.45],[1,.02]],8,'acierD');for(const z of[-.6,.6])m.cyl([c[0]-2.1,c[1]+3.5,c[2]+z],[c[0]-2.1,c[1]+4.3,c[2]+z],.05,3,'acierC');}
  // caisses de minerai et fûts devant la baie (+X)
  for(const [x,z,s] of[[10,-22.6,1.1],[12.2,-23.2,.9],[10.8,-20.6,1],[10,-22.6,.75]]){const y=s===.75?GY+2.2:GY;m.box([x-s,y,z-s],[x+s,y+s*2,z+s],.1,'caisse');for(const d of[-1,1])qb([x-s-.02,y+.2,z+d*s*.6-.06],[x+s+.02,y+s*2-.2,z+d*s*.6+.06],'acierD');}
  for(const [x,z] of[[-9.6,-21.6],[-10.7,-20.6],[-9.1,-20.2]]){m.cyl([x,GY,z],[x,GY+1.8,z],.6,12,'rouilleC');m.cyl([x,GY+.6,z],[x,GY+.75,z],.63,12,'acierD');}
  m.cyl([-8.4,GY,-23],[-8.4,GY+1.2,-23],.12,6,'acierD');m.lathe([-8.4,GY+1.2,-23],[-8.4,GY+1.7,-23],[[0,.2],[1,.05]],6,'rouge',{ang:30});
  // câbles qui pendent sous le bloc
  for(const [x,z] of[[8,-20],[12,-19],[-6,-21]]){const P=[];for(let k=0;k<=8;k++){const t=k/8;P.push([x+Math.sin(t*3)*.6,GY-1-t*9,z*(1-t*.25)+Math.sin(t*2)*.5]);}m.tube(P,.12,'pneu',{n:4,m:20});}
  return m;};
