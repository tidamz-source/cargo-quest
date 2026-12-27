import {Model,lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
// Havre de Lumen : sanctuaire ancien. Œuf central sous résille dorée, trois pétales qui portent la couronne,
// terrasse de chapelles et de jardins, porte en ogive à l'avant (-Z), couronne de six monolithes.
export const def={id:'havre_lumen',nom:'Havre de Lumen',sous:'Système de Lumen · sanctuaire ancien',unite:'m',
  cible:{H:110},
  tons:{
    ivoire:{c:'#eee6d2',r:.45},ivoireD:{c:'#cfc5ae',r:.5},pierre:{c:'#b9ae96',r:.6},
    or:{c:'#d9b86a',r:.28,m:1},bronze:{c:'#8a6a3c',r:.4,m:.8},
    verre:{c:'#bfe6dc',r:.06,a:.35},vert:{c:'#5e7a4a',r:.9},
    teal:{c:'#6bffd8',e:2.4},tealD:{c:'#3fb79c',e:1.2},ambre:{c:'#ffc56a',e:1.8},blanc:{c:'#ffffff',e:3},
    acier:{c:'#5b5f66',r:.5,m:.6},sombre:{c:'#2a2a2e',r:.7}},
  reglables:[['ivoire','Céramique'],['or','Dorures'],['teal','Lumière intérieure']],
  lissage:36,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  const qb=(a,b,ton)=>{const [x0,y0,z0]=a,[x1,y1,z1]=b,P=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]],T=[];
    for(const [i,j,k,l] of F)T.push([P[i],P[j],P[k],ton],[P[i],P[k],P[l],ton]);return m.solid(T,{ink:false});};
  const lat=(P,ton,n,c=[0,0,0])=>m.lathe([c[0],c[1],c[2]],[c[0],c[1]+1,c[2]],P.map(([y,r,k])=>k?[y,Math.max(r,.01),k]:[y,Math.max(r,.01)]),n,ton,{ang:28});
  const ring=(y,r,n=48)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return[Math.cos(a)*r,y,Math.sin(a)*r];});
  // ---------- 1. terrasse : plateau à gradins et dessous en cône
  lat([[33,.01],[33,24],[32.2,26.5],[31,27],[29.6,30.5],[28.2,31],[26.6,32.8],[24.8,33],[23.4,32.6],[21.6,30],[19.6,24],[17.4,18],[14.8,15],[12.2,12],[9.6,10.6],[6.6,7.4],[4,5.2],[1.6,3],[.6,.01]],'ivoire',32);
  // anneau doré au bord de la terrasse
  lat([[30.2,.01],[30.2,32.6],[31.4,32.6],[31.4,31.4],[30.6,31.4],[30.6,.01]],'or',32);
  // ---------- 2. œuf du sanctuaire
  const EY=52,ERY=24,ERX=16.5,egg=t=>{const a=t*Math.PI,y=EY-Math.cos(a)*ERY,s=Math.sin(a);return [y,Math.max(.01,s*ERX*(1-.12*Math.cos(a)))];};
  lat(Array.from({length:13},(_,i)=>egg(i/12)),'ivoire',24);
  // fentes de lumière : quatre lames verticales
  for(let i=0;i<4;i++){const a=(i+.5)/4*2*Math.PI+Math.PI/4,P=[];for(let k=0;k<=8;k++){const t=lerp(.28,.72,k/8),[y,r]=egg(t);P.push([Math.cos(a)*(r+.25),y,Math.sin(a)*(r+.25)]);}
    const w=1.4,R=P.map(p=>{const tx=-Math.sin(a),tz=Math.cos(a),nx=Math.cos(a),nz=Math.sin(a);return[[p[0]-tx*w,p[1],p[2]-tz*w],[p[0]-tx*w+nx*.5,p[1],p[2]-tz*w+nz*.5],[p[0]+tx*w+nx*.5,p[1],p[2]+tz*w+nz*.5],[p[0]+tx*w,p[1],p[2]+tz*w]];});m.loft(R,'teal');}
  // résille dorée : arcs en ogive qui se croisent sur l'œuf
  for(let i=0;i<6;i++){const a0=i/6*2*Math.PI,P=[];for(let k=0;k<=12;k++){const t=k/12,[y,r]=egg(lerp(.1,.92,t)),a=a0+Math.sin(t*Math.PI)*.75;P.push([Math.cos(a)*(r+.45),y,Math.sin(a)*(r+.45)]);}m.tube(P,.42,'or',{n:3,m:16});
    const Q=P.map((p,k)=>{const t=k/12,[y,r]=egg(lerp(.1,.92,t)),a=a0-Math.sin(t*Math.PI)*.75;return[Math.cos(a)*(r+.45),y,Math.sin(a)*(r+.45)];});m.tube(Q,.42,'or',{n:3,m:16});}
  lat([[EY-ERY-.4,.01],[EY-ERY-.4,9],[EY-ERY+2.6,11],[EY-ERY+2.6,.01]],'or',24);
  lat([[EY+ERY-2.2,.01],[EY+ERY-2.2,5.6],[EY+ERY+.6,4.2],[EY+ERY+1.4,.01]],'teal',16);
  // ---------- 3. trois pétales qui montent vers la couronne
  const CY=100;
  for(let i=0;i<3;i++){const a=i/3*2*Math.PI+Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),R=[];
    const path=t=>{const r=lerp(23,7.5,t)+Math.sin(t*Math.PI)*9,y=lerp(30,CY+6,t);return[r,y];};
    for(let k=0;k<=10;k++){const t=k/10,[r,y]=path(t),w=lerp(4.6,.7,t)*(1+.5*Math.sin(t*Math.PI)),d=lerp(2.4,.5,t);
      const c=[ca*r,y,sa*r],tx=-sa,tz=ca;R.push([[c[0]-tx*w,y,c[2]-tz*w],[c[0]+ca*d,y,c[2]+sa*d],[c[0]+tx*w,y,c[2]+tz*w],[c[0]-ca*d,y,c[2]-sa*d]]);}
    m.loft(R,'ivoireD');
    // filet doré sur la tranche extérieure
    const G=[];for(let k=0;k<=10;k++){const [r,y]=path(k/10),d=lerp(2.6,.5,k/10);G.push([ca*(r+d),y,sa*(r+d)]);}m.tube(G,.35,'or',{n:4,m:16});}
  // couronne et balise
  m.tube([...ring(CY-2,8.6,12),ring(CY-2,8.6,12)[0]],.7,'or',{n:5,m:36});
  m.tube([...ring(CY+.4,8.6,12),ring(CY+.4,8.6,12)[0]],.35,'or',{n:4,m:36});
  m.lathe([0,CY-7,0],[0,CY+8,0],[[0,.01],[.5,2.4],[1,.01]],4,'teal',{ang:10});
  m.lathe([0,CY-3,0],[0,CY+3,0],[[0,.01],[.5,1],[1,.01]],4,'blanc',{ang:10});
  // ---------- 4. chapelles et jardins sur la terrasse
  const chapelle=(a,r,w,h,d)=>{const ca=Math.cos(a),sa=Math.sin(a);m.pose({p:[ca*r,33,sa*r],ry:-a*180/Math.PI-90},()=>{
      m.box([-w/2,0,-d/2],[w/2,h,d/2],.25,'ivoire');
      m.solid([[[-w/2-.2,h,-d/2-.2],[w/2+.2,h,-d/2-.2],[0,h+w*.55,-d/2-.2],'or'],[[w/2+.2,h,d/2+.2],[-w/2-.2,h,d/2+.2],[0,h+w*.55,d/2+.2],'or'],
        [[-w/2-.2,h,-d/2-.2],[0,h+w*.55,-d/2-.2],[0,h+w*.55,d/2+.2],'pierre'],[[-w/2-.2,h,-d/2-.2],[0,h+w*.55,d/2+.2],[-w/2-.2,h,d/2+.2],'pierre'],
        [[w/2+.2,h,-d/2-.2],[w/2+.2,h,d/2+.2],[0,h+w*.55,d/2+.2],'pierre'],[[w/2+.2,h,-d/2-.2],[0,h+w*.55,d/2+.2],[0,h+w*.55,-d/2-.2],'pierre']],{ink:true});
      qb([-w*.18,h*.25,-d/2-.12],[w*.18,h*.72,-d/2-.02],'ambre');});};
  const CH=[[200,25,5,4.5,5],[225,26,4,4,4],[248,25,5.5,5,5],[300,25,5,4.5,5],[322,26.5,4,4,4],[345,25,5,5,5],[20,26,4.5,4.5,4.5],[95,25,5,4.6,5],[118,26.5,4,4,4],[160,25.5,4.5,4.6,4.5]];
  for(const [deg,r,w,h,d] of CH)chapelle(deg*Math.PI/180,r,w,h,d);
  for(const deg of[52,142]){const a=deg*Math.PI/180,c=[Math.cos(a)*24.5,33,Math.sin(a)*24.5];
    m.cyl([c[0],c[1]-.2,c[2]],[c[0],c[1]+.8,c[2]],5.4,16,'or');lat([[0,.01],[0,4.4],[1.6,3.6],[2.4,.01]],'vert',12,[c[0],c[1]+.6,c[2]]);
    m.lathe([c[0],c[1]+.8,c[2]],[c[0],c[1]+6.4,c[2]],[[0,5],[.4,4.6],[.75,3.2],[1,.01]],14,'verre');}
  // ---------- 5. porte d'accostage en ogive, à l'avant
  {const zf=-38,W=7.5,H0=33,Hs=11,Ht=21,arch=(w,h,z)=>{const P=[];P.push([-w,H0-.5,z]);for(let k=0;k<=8;k++){const t=k/8,a=t*Math.PI/2;P.push([-w*Math.cos(a)*(1-t*.08),H0+Hs+Math.sin(a)*(Ht-Hs)*(t<1?1:1),z]);}
      for(let k=7;k>=0;k--){const p=P[k+1];P.push([-p[0],p[1],z]);}P.push([w,H0-.5,z]);return P;};
    // pointe de l'ogive : on fait converger les deux arcs
    const og=(w,h,z)=>{const P=[[-w,H0-.5,z]];for(let k=0;k<=8;k++){const t=k/8,x=-w*(1-t*t*.35-t*.65),y=H0+Hs+(Ht-Hs)*Math.sin(t*Math.PI*.36)/Math.sin(Math.PI*.36);P.push([x,y,z]);}
      for(let k=7;k>=0;k--){const p=P[k+1];P.push([-p[0],p[1],z]);}P.push([w,H0-.5,z]);return P;};
    const o1=og(W+3,0,zf),o2=og(W+3,0,zf+14),i2=og(W,0,zf+14),i1=og(W,0,zf);
    m.frameLoop(o1,o2,i2,i1,'ivoire');
    m.frameLoop(og(W+3.8,0,zf-1.2),og(W+3.8,0,zf+1),og(W+2.6,0,zf+1),og(W+2.6,0,zf-1.2),'or');
    // rideau de lumière et fond du hall
    const cur=og(W-.2,0,zf+2.5);const T=[];for(let k=1;k<cur.length-1;k++)T.push([[0,H0,zf+2.5],cur[k],cur[k+1],'tealD']);m.push(T);m.push(T.map(([a,b,c,t])=>[a,c,b,t]));
    m.box([-W,H0-.6,zf],[W,H0+.2,zf+14],.1,'pierre');
    for(let k=0;k<5;k++)for(const s of[-1,1])qb([s*(W-1)-.4,H0+.2,zf+1+k*2.6],[s*(W-1)+.4,H0+.4,zf+1.8+k*2.6],'teal');
    // passerelle qui relie la porte à la terrasse
    m.box([-W-3,H0-2.4,zf+10],[W+3,H0-.4,-22],.6,'ivoireD');}
  // ---------- 6. couronne de six monolithes, bras et fil de lumière
  const RM=52,MY=24;
  for(let i=0;i<6;i++){const a=i/6*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),c=[ca*RM,MY,sa*RM];
    m.lathe([c[0],MY-15,c[2]],[c[0],MY+15,c[2]],[[0,.01],[.12,2.6],[.88,2.6],[1,.01]],6,'ivoire',{ang:20});
    m.lathe([c[0],MY-9,c[2]],[c[0],MY+9,c[2]],[[0,2.7],[1,2.7]],6,'pierre',{ang:20,capA:null,capB:null});
    for(const y of[MY-5,MY+1,MY+6])qb([c[0]-sa*.9-ca*2.75,y,c[2]+ca*.9-sa*2.75],[c[0]+sa*.9-ca*2.6,y+2.2,c[2]-ca*.9-sa*2.6],'tealD');
    m.bar([ca*29,MY,sa*29],[ca*(RM-2.6),MY,sa*(RM-2.6)],1.2,1.6,'ivoireD');
    m.box([ca*(RM-3.2)-1,MY-1.2,sa*(RM-3.2)-1],[ca*(RM-3.2)+1,MY+1.2,sa*(RM-3.2)+1],.2,'or');}
  m.tube([...ring(MY,RM-.2,24),ring(MY,RM-.2,24)[0]],.28,'teal',{n:3,m:60});
  // ---------- 7. ajouts humains sous la terrasse : mâts, berceaux de fret, conduites
  for(const [x,z,l] of[[-4,3,16],[5,-2,12],[1,6,10],[-7,-5,9]]){m.bar([x,14,z],[x,14-l,z],.45,.45,'acier');qb([x-.5,14-l-.8,z-.5],[x+.5,14-l,z+.5],'teal');}
  for(const deg of[30,150,270]){const a=deg*Math.PI/180,c=[Math.cos(a)*14,17,Math.sin(a)*14];m.box([c[0]-3,c[1]-2.4,c[2]-2],[c[0]+3,c[1]+1.2,c[2]+2],.3,'acier');m.box([c[0]-2.4,c[1]-2,c[2]-1.6],[c[0]+2.4,c[1]+.8,c[2]+1.6],.3,'bronze');}
  m.tube([[-12,22,-8],[-16,16,-2],[-12,15,8],[-4,14,12]],.5,'sombre',{n:5,m:14});
  m.tube([[14,22,6],[16,17,-2],[10,15,-10]],.5,'sombre',{n:5,m:12});
  return m;};
