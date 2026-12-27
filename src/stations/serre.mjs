import {Model,lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
// Serre Orbitale (Vesper) : pont circulaire en céramique, grand dôme géodésique planté, deux bulles (vigne, hydroponie),
// tour d'observatoire, baie d'accostage à l'avant (-Z) avec tablier, deux pétales solaires, quille avec réservoirs et grappe de graines.
export const def={id:'serre_orbitale',nom:'Serre Orbitale',sous:'Système de Vesper · avant-poste jardin',unite:'m',
  cible:{H:43},
  tons:{
    ceram:{c:'#eee9dc',r:.28,cc:1},ceramD:{c:'#d2ccbd',r:.4},
    lime:{c:'#b6ff1a',e:1.6},limeP:{c:'#9fd61a',r:.4},
    verre:{c:'#9fe6d2',r:.05,a:.26,cc:1,d:1},cadre:{c:'#e6e8e4',r:.3,m:.3},
    feuille:{c:'#3fbf6a',r:.8},feuilleC:{c:'#7ad957',r:.8},feuilleD:{c:'#2a7a3a',r:.85},palme:{c:'#4caf52',r:.8,d:1},
    tronc:{c:'#7a5a3a',r:.85},terre:{c:'#6a4a30',r:.95},herbe:{c:'#5c9a3a',r:.95},sable:{c:'#d8c79a',r:.9,d:1},eau:{c:'#4aa8d8',r:.08,cc:1},
    orchid:{c:'#b79cff',r:.5},fruit:{c:'#ff8a3a',r:.5},
    ambre:{c:'#ffc56a',e:1.8,d:1},rose:{c:'#e07aff',e:1.6},etoile:{c:'#fff2b0',e:2.6},
    laiton:{c:'#c9a24a',r:.25,m:1},acier:{c:'#8a9098',r:.4,m:.6},sombre:{c:'#202326',r:.7},
    reserv:{c:'#6aa8c8',r:.15,cc:1},graine:{c:'#a08a3a',r:.6},voile:{c:'#5fd38a',r:.2,a:.62,cc:1},blanc:{c:'#ffffff',r:.5}},
  reglables:[['ceram','Céramique'],['lime','Liserés lumineux'],['feuille','Végétation']],
  lissage:34,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const lat=(P,ton,n,c=[0,0,0])=>m.lathe([c[0],c[1],c[2]],[c[0],c[1]+1,c[2]],P.map(([y,r,k])=>k?[y,Math.max(r,.01),k]:[y,Math.max(r,.01)]),n,ton,{ang:28});
  const ring=(c,y,r,n=48)=>Array.from({length:n+1},(_,i)=>{const a=i/n*2*Math.PI;return[c[0]+Math.cos(a)*r,y,c[2]+Math.sin(a)*r];});
  const hoop=(c,y,r,t,ton,n=48)=>m.tube(ring(c,y,r,n),t,ton,{n:4,m:n*2});
  const qb=(a,b,ton)=>m.box(a,b,0,ton);
  const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);},
    crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const O=[0,0,0];
  // ---------- 1. pont circulaire
  const R=21;
  lat([[-6.6,.01],[-6.6,15],[-5.4,18.5],[-3.6,20.4],[-1.6,21],[2.4,21],[3.6,20],[4.4,18.6],[4.6,17.2],[4.6,.01]],'ceram',64);
  hoop(O,2.6,21.05,.16,'lime',64);hoop(O,-2.8,20.9,.14,'lime',64);
  // hublots ambrés en bandeaux sur la tranche
  const bande=(a0,a1,y0,y1)=>{const T=[],n=6,r=21.12;for(let i=0;i<n;i++){const A=lerp(a0,a1,i/n),B=lerp(a0,a1,(i+1)/n);
      const p=(a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];T.push([p(A,y0),p(B,y0),p(B,y1),'ambre'],[p(A,y0),p(B,y1),p(A,y1),'ambre']);}m.solid(T,{ink:false});
    for(const a of[a0,a1])m.cyl([Math.cos(a)*21.15,y0-.15,Math.sin(a)*21.15],[Math.cos(a)*21.15,y1+.15,Math.sin(a)*21.15],.18,6,'ceramD');};
  for(const [d,w] of[[200,.2],[215,.2],[232,.18],[320,.2],[336,.18],[20,.22],[160,.22],[110,.24],[70,.24]]){const a=d*Math.PI/180;bande(a-w/2,a+w/2,-.6,1.4);}
  // quille sous le pont
  lat([[-6.4,.01],[-6.4,14],[-8.4,13.2],[-10.6,10],[-12.4,6],[-13.6,2.4],[-13.9,.01]],'ceramD',40);
  hoop(O,-7.4,13.85,.14,'lime',48);
  for(const [x,z] of[[8.5,-4],[-8.5,-4],[0,8.5]]){m.cyl([x,-6.5,z],[x,-12.2,z],1.7,16,'reserv',{b:.4});m.cyl([x,-12.2,z],[x,-12.8,z],1.2,12,'acier');}
  for(const [x,z,l] of[[1.2,0,4],[-1.4,.8,3],[0,-1.2,2.4]])m.cyl([x,-13.7,z],[x,-13.7-l,z],.09,5,'acier');
  m.cyl([1.2,-17.7,0],[1.2,-18,0],.22,6,'lime');
  // grappe de graines suspendue
  {const c=[-6,-9.8,-9.5];m.tube([[c[0],c[1]+2,c[2]],[c[0]+.2,c[1],c[2]],[c[0],c[1]-1,c[2]]],.18,'tronc',{n:5,m:8});
    for(let k=0;k<4;k++){const y=c[1]-1-k*1.5,n=6-k,rr=1.1-k*.2;for(let i=0;i<n;i++){const a=i/n*2*Math.PI+k;const p=[c[0]+Math.cos(a)*rr,y,c[2]+Math.sin(a)*rr];
      m.lathe([p[0],p[1]+.7,p[2]],[p[0],p[1]-.9,p[2]],[[0,.01],[.3,.5],[.7,.4],[1,.01]],7,'graine',{ang:30});}}}
  // ---------- 2. dôme géodésique
  const DR=16.6,DY=4.6;
  {let V=[],F=[];const t=(1+Math.sqrt(5))/2;
    V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nrm);
    F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    // tourner pour avoir un sommet en haut
    const ang=Math.atan2(1,t);V=V.map(([x,y,z])=>[x*Math.cos(ang)-y*Math.sin(ang),x*Math.sin(ang)+y*Math.cos(ang),z]).map(([x,y,z])=>[z,x,y]);
    const fr=4,key=p=>p.map(v=>v.toFixed(5)).join(),VM=new Map(),PT=[];const id=p=>{p=nrm(p);const k=key(p);if(!VM.has(k)){VM.set(k,PT.length);PT.push(p);}return VM.get(k);};
    const TR=[];for(const [a,b,c] of F){const A=V[a],B=V[b],C=V[c];const g=(i,j)=>{const k=fr-i-j;return id(add(add(mul(A,k/fr),mul(B,i/fr)),mul(C,j/fr)));};
      for(let i=0;i<fr;i++)for(let j=0;j<fr-i;j++){TR.push([g(i,j),g(i+1,j),g(i,j+1)]);if(i+j<fr-1)TR.push([g(i+1,j),g(i+1,j+1),g(i,j+1)]);}}
    const W=PT.map(([x,y,z])=>{if(y<0.06){const h=Math.hypot(x,z);return[x/h,0,z/h];}return[x,y,z];}).map(([x,y,z])=>[x*DR,DY+y*DR,z*DR]);
    const keep=TR.filter(([a,b,c])=>PT[a][1]+PT[b][1]+PT[c][1]>0.05);
    m.solid(keep.map(([a,b,c])=>[W[a],W[b],W[c],'verre']),{ink:false});
    const E=new Set();for(const [a,b,c] of keep)for(const [i,j] of[[a,b],[b,c],[c,a]]){const k=i<j?i+'_'+j:j+'_'+i;if(E.has(k))continue;E.add(k);
      if(W[i][1]<DY+.01&&W[j][1]<DY+.01)continue;m.cyl(W[i],W[j],.16,4,'cadre');}}
  hoop(O,DY+.25,DR+.35,.38,'cadre',64);hoop(O,DY+.7,DR+.5,.16,'lime',64);
  // ---------- 3. jardin sous le dôme
  m.cyl([0,DY-.1,0],[0,DY+.25,0],DR-.3,48,'herbe');
  const pond=[-5,-6.5];m.cyl([pond[0],DY+.2,pond[1]],[pond[0],DY+.34,pond[1]],3.6,24,'sable');m.cyl([pond[0],DY+.3,pond[1]],[pond[0],DY+.42,pond[1]],3.1,24,'eau');
  // allée sinueuse de la baie vers le fond
  {const P=[];for(let k=0;k<=18;k++){const t=k/18;P.push([Math.sin(t*5)*4+1,DY+.3,lerp(-15,14,t)]);}const T=[];
    for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],d=nrm([b[0]-a[0],0,b[2]-a[2]]),s=[-d[2]*1.1,0,d[0]*1.1];
      T.push([add(a,s),add(b,s),add(b,mul(s,-1)),'sable'],[add(a,s),add(b,mul(s,-1)),add(a,mul(s,-1)),'sable']);}m.solid(T,{ink:false});}
  const libre=(x,z,r)=>{const h=Math.hypot(x,z);if(h+r>DR-1.2)return false;if(Math.hypot(x-pond[0],z-pond[1])<3.8+r)return false;
    const t=(z+15)/29,px=Math.sin(t*5)*4+1;if(t>-.05&&t<1.05&&Math.abs(x-px)<1.4+r)return false;return true;};
  const haut=(x,z)=>DY+Math.sqrt(Math.max(0,DR*DR-x*x-z*z));
  // palmiers et fougères arborescentes
  const palmier=(x,z,h)=>{const top=[x+.8,DY+h,z+.4];m.tube([[x,DY,z],[x+.3,DY+h*.5,z+.1],top],r=>.38-r*.18,'tronc',{n:6,m:10});
    for(let i=0;i<7;i++){const a=i/7*2*Math.PI+rnd(),L=3.2+rnd(),d=[Math.cos(a),0,Math.sin(a)],sd=[-d[2],0,d[0]],T=[];let prv=null;
      for(let k=0;k<=6;k++){const t=k/6,c=add(top,[d[0]*L*t,.9*Math.sin(t*2.2)-t*t*2.2,d[2]*L*t]),w=.75*Math.sin(Math.PI*Math.min(1,t*1.15+.05));
        const A=add(c,mul(sd,w)),B=add(c,mul(sd,-w)),C=add(c,[0,.18,0]);if(prv)T.push([prv[0],A,C,'palme'],[prv[0],C,prv[2],'palme'],[prv[2],C,B,'palme'],[prv[2],B,prv[1],'palme']);prv=[A,B,C];}
      m.solid(T,{ink:false});}};
  for(const [x,z,h] of[[-4,4,10],[3.5,7,11.5],[-9,-1,8.5],[7,-2,9],[-2,10.5,8],[10,6,7.5],[-10,7,7]])palmier(x,z,h);
  // buissons ronds, fleurs, fruits
  const buisson=(x,z,r,ton)=>{m.lathe([x,DY+.2,z],[x,DY+.2+r*1.6,z],[[0,.01],[.15,r*.8],[.5,r],[.85,r*.75],[1,.01]],8,ton,{ang:40});};
  let nb=0;for(let i=0;i<400&&nb<46;i++){const a=rnd()*2*Math.PI,d=Math.sqrt(rnd())*(DR-1.5),x=Math.cos(a)*d,z=Math.sin(a)*d,r=.8+rnd()*1.3;
    if(!libre(x,z,r)||haut(x,z)<DY+r*1.8+1)continue;const ton=['feuille','feuilleC','feuilleD'][nb%3];buisson(x,z,r,ton);nb++;
    if(nb%3===0){for(let k=0;k<3;k++){const b=rnd()*6.28;m.lathe([x+Math.cos(b)*r*.7,DY+r*1.1+k*.2,z+Math.sin(b)*r*.7],[x+Math.cos(b)*r*.7,DY+r*1.1+k*.2+.6,z+Math.sin(b)*r*.7],[[0,.01],[.5,.38],[1,.01]],6,nb%2?'orchid':'fruit',{ang:40});}}}
  // orchidées en touffes au bord de l'étang
  for(let i=0;i<9;i++){const a=i/9*6.28+.3,x=pond[0]+Math.cos(a)*4.4,z=pond[1]+Math.sin(a)*4.4;if(Math.hypot(x,z)>DR-1.6)continue;
    m.cyl([x,DY+.2,z],[x,DY+1.6,z],.06,4,'feuilleD');m.lathe([x,DY+1.4,z],[x,DY+2.1,z],[[0,.01],[.4,.45],[1,.01]],6,'orchid',{ang:40});}
  // ---------- 4. bulles latérales : vigne (gauche) et hydroponie (droite)
  const BR=7,BX=29.5,BY=-.5;
  for(const s of[-1,1]){const c=[s*BX,BY,1.5];
    m.cyl([s*20.4,BY,1.5],[s*(BX-BR+.6),BY,1.5],2.6,20,'ceram',{b:.3});m.cyl([s*23.2,BY,1.5],[s*24,BY,1.5],3,20,'ceramD',{b:.2});
    lat([[BY-BR,.01],[BY-BR,1.5],[BY-BR+1.4,4.6],[BY-3,6.4],[BY-1,6.95],[BY,7.05],[BY,.01]],'ceram',32,[c[0],0,c[2]]);
    hoop(c,BY-.35,7.12,.14,'lime',40);hoop(c,BY+.05,7.05,.22,'cadre',40);
    m.lathe([c[0],BY,c[2]],[c[0],BY+BR,c[2]],Array.from({length:9},(_,i)=>{const a=i/8*Math.PI/2;return[Math.sin(a),Math.max(.01,Math.cos(a)*6.95)];}),32,'verre',{ang:12});
    m.cyl([c[0],BY-.1,c[2]],[c[0],BY+.3,c[2]],6.8,32,s<0?'terre':'ceramD');
    if(s<0){// rangs de vigne sur piquets
      for(let r=0;r<4;r++){const z=c[2]-3.6+r*2.4,hw=Math.sqrt(Math.max(0,6.2*6.2-(z-c[2])**2))-.8;if(hw<1)continue;
        for(let k=-2;k<=2;k++){const x=c[0]+k*hw/2;m.cyl([x,BY+.3,z],[x,BY+2.6,z],.08,4,'tronc');}
        m.cyl([c[0]-hw,BY+2.3,z],[c[0]+hw,BY+2.3,z],.04,3,'acier');
        for(let k=0;k<Math.round(hw*1.6);k++){const x=c[0]-hw+.4+k*(2*hw-.8)/Math.max(1,Math.round(hw*1.6)-1);m.lathe([x,BY+1.1,z],[x,BY+2.9,z],[[0,.01],[.3,.45],[.7,.4],[1,.01]],6,k%2?'feuille':'feuilleD',{ang:40});}}}
    else{// étagères hydroponiques sous lumière rose
      for(let r=0;r<3;r++){const z=c[2]-2.8+r*2.8,hw=Math.sqrt(Math.max(0,6.2*6.2-(z-c[2])**2))-1.4;
        for(const x of[c[0]-hw,c[0]+hw])m.cyl([x,BY+.3,z],[x,BY+4.4,z],.08,4,'acier');
        for(let k=0;k<3;k++){const y=BY+1+k*1.3;qb([c[0]-hw,y,z-.5],[c[0]+hw,y+.16,z+.5],'acier');qb([c[0]-hw+.2,y+.16,z-.4],[c[0]+hw-.2,y+.5,z+.4],k%2?'feuilleC':'feuille');
          qb([c[0]-hw+.3,y+1.05,z-.12],[c[0]+hw-.3,y+1.12,z+.12],'rose');}}}}
  // ---------- 5. tour d'observatoire (arrière droit)
  {const a=58*Math.PI/180,tc=[Math.cos(a)*19,0,Math.sin(a)*19];
    lat([[2.6,.01],[2.6,3.2],[4,3],[15.6,2.5],[15.6,3.3],[16.8,3.4],[17,2.8],[18.8,2.8],[18.8,3.25],[20.3,3.25],[20.3,.01]],'ceram',28,tc);
    hoop(tc,16.3,3.42,.1,'lime',24);
    for(let i=0;i<10;i++){const b=i/10*6.28,p=[tc[0]+Math.cos(b)*3.5,16.3,tc[2]+Math.sin(b)*3.5];m.lathe([p[0],p[1]-.35,p[2]],[p[0],p[1]+.35,p[2]],[[0,.01],[.5,.22],[1,.01]],4,'etoile',{ang:10});}
    m.lathe([tc[0],20.2,tc[2]],[tc[0],23.5,tc[2]],Array.from({length:7},(_,i)=>{const q=i/6*Math.PI/2;return[Math.sin(q),Math.max(.01,Math.cos(q)*3.15)];}),24,'ceramD',{ang:14});
    // fente et lunette tournées vers l'avant-droite
    const dir=nrm([.55,0,-.83]);const sl=add(tc,[dir[0]*2.9,0,dir[2]*2.9]);
    m.tube([[sl[0],20.6,sl[2]],add(add(tc,mul(dir,2.75)),[0,22.4,0]),add(add(tc,mul(dir,1.5)),[0,23.3,0])],.5,'sombre',{n:5,m:10});
    const t0=[tc[0]+dir[0]*.6,21.6,tc[2]+dir[2]*.6],t1=[tc[0]+dir[0]*5,24.2,tc[2]+dir[2]*5];m.cyl(t0,t1,.55,12,'laiton',{r1:.7,b:.1});
    m.cyl(t1,add(t1,mul(nrm([dir[0]*4.4,2.6,dir[2]*4.4]),.25)),.62,12,'etoile');m.cyl([tc[0],20.3,tc[2]],t0,.35,6,'acier');
    for(const y of[6,10.5]){const p=add(tc,[Math.cos(a)*2.65,0,Math.sin(a)*2.65]);qb([p[0]-.3,y,p[2]-.3],[p[0]+.3,y+1.4,p[2]+.3],'ambre');}}
  // ---------- 6. baie d'accostage à l'avant et tablier
  {const zf=-27.5,zb=-16;
    m.box([-8.2,-5.4,zf],[-6,6.2,zb],.5,'ceram');m.box([6,-5.4,zf],[8.2,6.2,zb],.5,'ceram');
    m.box([-8.2,4,zf],[8.2,6.6,zb],.9,'ceram');m.box([-8.2,-5.6,zf],[8.2,-4,zb],.5,'ceram');
    qb([-6,-4,-19.5],[6,4,-19],'sombre');qb([-5.6,-3.6,-19.6],[5.6,-3.3,-19.4],'lime');
    for(const [a,b] of[[[-6.2,-4.2,zf-.15],[6.2,-3.9,zf+.15]],[[-6.2,3.9,zf-.15],[6.2,4.2,zf+.15]],[[-6.3,-4.2,zf-.15],[-6,4.2,zf+.15]],[[6,-4.2,zf-.15],[6.3,4.2,zf+.15]]])qb(a,b,'lime');
    for(let k=0;k<4;k++){const z=zf+1.6+k*2.1;qb([-6.02,2.4,z],[-5.9,3.4,z+.9],'lime');qb([5.9,2.4,z],[6.02,3.4,z+.9],'lime');}
    for(const x of[-4.6,0,4.6])qb([x-.9,6.55,zf+.8],[x+.9,6.75,zf+4],'ceramD');
    // tablier
    m.box([-6.6,-5.5,-38],[6.6,-4.6,zf+.2],.3,'ceramD');
    for(let k=0;k<4;k++){const z=-37+k*2.4;qb([-.18,-4.62,z],[.18,-4.55,z+1.3],'blanc');}
    for(const x of[-6.2,6.2]){m.tube([[x,-3.9,-37.8],[x,-3.9,zf]],.07,'acier',{n:4,m:2});
      for(let k=0;k<4;k++){const z=-37.6+k*3.2;m.cyl([x,-4.6,z],[x,-3.5,z],.09,5,'acier');m.cyl([x,-3.5,z],[x,-3.2,z],.14,6,'lime');}}}
  // ---------- 7. pétales solaires sur bras télescopiques (avant)
  for(const s of[-1,1]){const a0=[s*14.5,-3,-15],a1=[s*25,-8.2,-23.5];
    m.cyl(a0,lerp3(a0,a1,.55),.55,8,'acier',{b:.1});m.cyl(lerp3(a0,a1,.5),a1,.38,8,'cadre');m.cyl(lerp3(a0,a1,-.03),lerp3(a0,a1,.04),.9,10,'ceramD');
    const u=nrm(a1.map((v,i)=>v-a0[i])),v=nrm(crs([0,1,0],u)),n=crs(u,v),L=15,W=3.2,TH=.18,at=(x,z,y=0)=>add(add(add(a1,mul(u,x)),mul(v,z)),mul(n,y));
    m.cyl(at(-.4,0),at(.7,0),.6,10,'acier');
    const RG=[];for(let k=0;k<=12;k++){const x=.6+k/12*L,w=Math.max(.02,W*Math.pow(Math.sin(Math.PI*k/12),.85)),t=Math.max(.02,TH*Math.sin(Math.PI*k/12));
      RG.push([at(x,-w),at(x,0,t),at(x,w),at(x,0,-t)]);}m.loft(RG,'voile');
    const E1=[],E2=[],MR=[];for(let k=0;k<=12;k++){const x=.6+k/12*L,w=Math.max(.02,W*Math.pow(Math.sin(Math.PI*k/12),.85));E1.push(at(x,-w));E2.push(at(x,w));MR.push(at(x,0));}
    m.tube(E1,.12,'cadre',{n:4,m:24});m.tube(E2,.12,'cadre',{n:4,m:24});m.tube(MR,.1,'cadre',{n:4,m:24});
    for(const k of[3,6,9]){const x=.6+k/12*L,w=W*Math.pow(Math.sin(Math.PI*k/12),.85);m.tube([at(x,-w),at(x,w)],.06,'cadre',{n:3,m:2});}}
  function lerp3(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t);}
  return m;};
