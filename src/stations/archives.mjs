import {Model} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
import {aides} from './aides.mjs';
// Archives Lentes (Sablier) : tour d'archives en céramique sable et laiton, fenêtres en ogive éclairées,
// anneaux de stockage à capsules et engrenages, coupole à pendule et cristal, quille à contrepoids, anneau d'eau,
// atelier latéral avec grue, baie à l'avant (-Z) dans une annexe à cadre de laiton.
export const def={id:'archives_lentes',nom:'Archives Lentes',sous:'Système du Sablier · Guilde des horlogers',unite:'m',
  cible:{H:68},
  tons:{
    sable:{c:'#e9d3a8',r:.5,cc:.4},sableD:{c:'#cdb68a',r:.6},sableS:{c:'#b49c72',r:.7,d:1},
    laiton:{c:'#b8893a',r:.3,m:.9},laitonC:{c:'#d4a85a',r:.25,m:.9},bronze:{c:'#5a3e22',r:.45,m:.7},bronzeF:{c:'#4a3320',r:.5,m:.6,d:1},
    ambre:{c:'#ffc56a',e:2},ambreD:{c:'#d89a3a',e:1.2,d:1},etagere:{c:'#6a4420',r:.8,d:1},
    cyan:{c:'#86c8ff',e:2.4},cristal:{c:'#9fdcff',e:3,cc:1},eau:{c:'#9fd4e8',r:.05,a:.5,cc:1},verre:{c:'#cfe6ee',r:.05,a:.28,cc:1,d:1},
    cadran:{c:'#f2e6c8',r:.4,d:1},aiguille:{c:'#2a1c10',r:.5,d:1},sombre:{c:'#171108',r:.8,d:1},interieur:{c:'#3a2a18',r:.8},
    acier:{c:'#7a7468',r:.4,m:.6},pneu:{c:'#1c1a18',r:.9}},
  reglables:[['sable','Céramique'],['laiton','Laiton'],['ambre','Fenêtres']],
  lissage:34,fond:'nuit',flotte:true};

export default()=>{const m=new Model({s:1,u0:0,vc:0,sy:0});
  const {rnd,H,fbm,add,sub,mul,nrm,crs,mix,qb,bx,quad,extr,anneau,engrenage,lerp}=aides(m,31);
  const O=[0,0,0];
  const lat=(P,ton,n=40,c=O)=>m.lathe([c[0],c[1],c[2]],[c[0],c[1]+1,c[2]],P.map(([y,r])=>[y,Math.max(r,.01)]),n,ton,{ang:28});
  const bande=(y0,y1,r,ton='laiton',n=48)=>lat([[y0,.01],[y0,r],[y1,r],[y1,.01]],ton,n);
  // ---------- 1. tour : étages en tambours, bandes de laiton
  lat([[-8.5,.01],[-8.5,8.4],[-7.6,9.3],[-6.5,9.5],[7,9.5],[7,.01]],'sable',56);
  bande(6.9,7.8,9.85);bande(-7.2,-6.6,9.6,'laitonC');
  lat([[7.8,.01],[7.8,8.2],[15,8.2],[15,.01]],'sable',48);bande(15,15.7,8.55);
  lat([[15.7,.01],[15.7,7.6],[22.5,7.6],[22.5,.01]],'sable',48);bande(22.5,23.2,7.95);
  lat([[23.2,.01],[23.2,7],[28,7],[28,.01]],'sable',44);
  lat([[28,.01],[28,7.6],[28.8,7.6],[29.2,6.6],[29.4,.01]],'laiton',44);
  // rivets sur les bandes
  for(const [y,r,n] of[[7.35,9.86,40],[15.35,8.56,34],[22.85,7.96,32]])for(let i=0;i<n;i++){const a=i/n*2*Math.PI;const p=[Math.cos(a)*(r+.02),y,Math.sin(a)*(r+.02)];m.box(sub(p,[.08,.08,.08]),add(p,[.08,.08,.08]),0,'bronze');}
  // fenêtres en ogive : lueur ambrée, étagères, encadrement
  const ogive=(r,a,y0,h,w,{cadre=true}={})=>{const T=[],c=[Math.cos(a),0,Math.sin(a)],t=[-Math.sin(a),0,Math.cos(a)],P=(u,y,off)=>add(add(mul(c,r+off),mul(t,u)),[0,y,0]);
    const arc=(off,ww,ton,y0b,yh)=>{quad(T,P(-ww,y0b,off),P(ww,y0b,off),P(ww,yh,off),P(-ww,yh,off),ton);const n=6;for(let k=0;k<n;k++){const a0=k/n*Math.PI,a1=(k+1)/n*Math.PI;T.push([P(0,yh,off),P(Math.cos(a0)*ww,yh+Math.sin(a0)*ww*1.2,off),P(Math.cos(a1)*ww,yh+Math.sin(a1)*ww*1.2,off),ton]);}};
    if(cadre)arc(.04,w+.22,'bronzeF',y0-.2,y0+h);arc(.07,w,'ambreD',y0,y0+h);
    for(let k=1;k<4;k++){const yy=y0+k*h/4;quad(T,P(-w,yy,.09),P(w,yy,.09),P(w,yy+.1,.09),P(-w,yy+.1,.09),'etagere');}quad(T,P(-.05,y0,.1),P(.05,y0,.1),P(.05,y0+h+w*1.15,.1),P(-.05,y0+h+w*1.15,.1),'etagere');
    quad(T,P(-w-.3,y0-.35,.12),P(w+.3,y0-.35,.12),P(w+.3,y0-.15,.12),P(-w-.3,y0-.15,.12),'laiton');m.solid(T,{ink:false});};
  for(let i=0;i<16;i++)ogive(8.2,i/16*2*Math.PI+.1,9,4,.62);
  for(let i=0;i<14;i++)ogive(7.6,i/14*2*Math.PI+.3,17.2,3.6,.58);
  for(let i=0;i<12;i++)ogive(7,i/12*2*Math.PI,24.3,2.4,.5);
  // hublots du corps bas (en évitant l'annexe, l'atelier et le cadran)
  for(let i=0;i<20;i++){const a=i/20*2*Math.PI;const d=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(d+Math.PI/2)<.55||Math.abs(d)<.45||Math.abs(d+Math.PI/2-.86)<.4)continue;ogive(9.5,a,3.2,1.4,.42);}
  // pilastres et joints du corps bas
  for(let i=0;i<24;i++){const a=i/24*2*Math.PI,d=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(d+Math.PI/2)<.5||Math.abs(d)<.42||Math.abs(d+Math.PI/2-.86)<.32)continue;const c=[Math.cos(a)*9.52,0,Math.sin(a)*9.52],t=[-Math.sin(a),0,Math.cos(a)],T=[];
    quad(T,add(add(c,mul(t,-.07)),[0,-6.4,0]),add(add(c,mul(t,.07)),[0,-6.4,0]),add(add(c,mul(t,.07)),[0,6.8,0]),add(add(c,mul(t,-.07)),[0,6.8,0]),'sableS');m.solid(T,{ink:false});}
  for(const y of[-2.4,1.8])bande(y,y+.12,9.52,'sableD',56);
  // ---------- 2. coupole à pendule, cristal, flèche
  {const y0=29.4,y1=35,rc=5;for(let i=0;i<8;i++){const a=i/8*2*Math.PI;const p=[Math.cos(a)*rc,0,Math.sin(a)*rc];m.cyl([p[0],y0,p[2]],[p[0],y1,p[2]],.28,8,'laiton');m.cyl([p[0],y0,p[2]],[p[0],y0+.5,p[2]],.45,8,'bronze');}
    anneau([0,y1+.2,0],rc,.8,.5,'laiton',{n:40});anneau([0,y0+.15,0],rc+.4,1.2,.3,'bronze',{n:40});
    for(let i=0;i<8;i++){const a=i/8*2*Math.PI,P=[];for(let k=0;k<=8;k++){const q=k/8*Math.PI/2;P.push([Math.cos(a)*rc*Math.cos(q),y1+.4+Math.sin(q)*3.6,Math.sin(a)*rc*Math.cos(q)]);}m.tube(P,.16,'laiton',{n:5,m:16});}
    anneau([0,y1+2.4,0],rc*.72,.3,.2,'laiton',{n:32});
    // pendule
    m.cyl([0,y1+.2,0],[0,y0+1.6,0],.07,5,'laiton');m.lathe([0,y0+.6,0],[0,y0+2.2,0],[[0,.01],[.2,.6],[.5,.8],[.8,.6],[1,.01]],14,'laitonC',{ang:40});
    // cage et cristal
    const yc=y1+4;m.cyl([0,yc-.1,0],[0,yc+.3,0],1,10,'bronze');for(let i=0;i<4;i++){const a=i/4*2*Math.PI+Math.PI/4;m.cyl([Math.cos(a)*.95,yc+.2,Math.sin(a)*.95],[Math.cos(a)*.3,yc+3.6,Math.sin(a)*.3],.07,4,'laiton');}
    m.lathe([0,yc+.3,0],[0,yc+3.4,0],[[0,.01],[.35,.75],[1,.01]],6,'cristal',{ang:10});
    m.lathe([0,yc+3.5,0],[0,yc+10.5,0],[[0,.35],[.1,.22],[.6,.1],[1,.01]],8,'laiton',{ang:30});m.lathe([0,yc+4.8,0],[0,yc+5.4,0],[[0,.15],[.5,.4],[1,.15]],8,'laitonC');}
  // ---------- 3. quille à contrepoids, anneau d'eau
  lat([[-8.5,.01],[-8.5,8.2],[-9.6,7.6],[-11.4,6.4],[-11.4,6.9],[-12.2,6.9],[-12.2,5.8],[-14.6,4.8],[-14.6,5.3],[-15.4,5.3],[-15.4,4.2],[-17.6,3],[-17.6,3.4],[-18.3,3.4],[-18.3,2.4],[-20.4,1.4],[-21.6,.6],[-22.2,.01]],'laiton',36);
  for(const y of[-11.8,-15,-18])bande(y-.15,y+.15,y===-11.8?6.95:y===-15?5.35:3.45,'bronze',36);
  {const R=10.6,y=-10.6,P=[];for(let i=0;i<=48;i++){const a=i/48*2*Math.PI;P.push([Math.cos(a)*R,y,Math.sin(a)*R]);}m.tube(P,1.3,'eau',{n:12,m:96});
    for(let i=0;i<6;i++){const a=i/6*2*Math.PI+.3,c=[Math.cos(a)*R,y,Math.sin(a)*R],d=[Math.cos(a),0,Math.sin(a)],t=[-Math.sin(a),0,Math.cos(a)];
      m.cyl(sub(c,mul(t,.35)),add(c,mul(t,.35)),1.5,14,'laiton',{b:.1});m.cyl(add(c,mul(d,-1.4)),add([Math.cos(a)*7.4,y+.6,Math.sin(a)*7.4],[0,0,0]),.28,6,'bronze');}}
  // ---------- 4. anneaux de stockage, capsules, engrenages
  const capsule=(c,h,r)=>{m.lathe([c[0],c[1],c[2]],[c[0],c[1]+h,c[2]],[[0,.01],[.06,r*.8],[.16,r],[.84,r],[.94,r*.8],[1,.01]],14,'laiton',{ang:28});
    m.cyl([c[0],c[1]+h*.48,c[2]],[c[0],c[1]+h*.52,c[2]],r+.06,14,'bronze');m.cyl([c[0],c[1]-.25,c[2]],[c[0],c[1]+.05,c[2]],r*.6,10,'bronze');
    const o=nrm([c[0],0,c[2]]),p=add(c,[o[0]*(r+.02),h*.3,o[2]*(r+.02)]),t=[-o[2],0,o[0]],T=[];quad(T,add(p,mul(t,-.35)),add(p,mul(t,.35)),add(add(p,mul(t,.35)),[0,.45,0]),add(add(p,mul(t,-.35)),[0,.45,0]),'bronzeF');m.solid(T,{ink:false});};
  {const R=29.5,y=8.2;anneau([0,y,0],R,2.4,1.4,'laiton',{n:96});anneau([0,y+.75,0],R,1.4,.2,'bronze',{n:96});
    for(let i=0;i<120;i++){const a=i/120*2*Math.PI,r0=R-1.2;const p=[Math.cos(a)*(r0-.25),y,Math.sin(a)*(r0-.25)],d=[Math.cos(a),0,Math.sin(a)];m.cyl(add(p,[0,-.6,0]),add(p,[0,.6,0]),.22,4,'bronze');}
    for(let i=0;i<8;i++){const a=i/8*2*Math.PI+Math.PI/8,d=[Math.cos(a),0,Math.sin(a)];m.cyl(add(mul(d,9.6),[0,y,0]),add(mul(d,R-1.3),[0,y,0]),.4,4,'bronze');m.cyl(add(mul(d,9.6),[0,y-1.2,0]),add(mul(d,16),[0,y-.2,0]),.18,4,'bronze');
      m.cyl(add(mul(d,R-1.6),[0,y,0]),add(mul(d,R+.2),[0,y,0]),.55,10,'laitonC');}
    for(let i=0;i<10;i++){const a=i/10*2*Math.PI;capsule([Math.cos(a)*R,y+.7,Math.sin(a)*R],3.2,.95);}
    // engrenages : grande roue sur l'anneau, pignon près de la tour (avant droit, -X)
    const a=Math.PI+.62,d=[Math.cos(a),0,Math.sin(a)];engrenage(add(mul(d,25.6),[0,y+4.6,0]),d,3.8,.9,22,'laiton','bronze');engrenage(add(mul(d,13.6),[0,y+3.2,0]),d,2.4,.8,16,'laitonC','bronze');
    m.cyl(add(mul(d,9.6),[0,y+3.2,0]),add(mul(d,26.6),[0,y+4.6,0]).map((v,i)=>i===1?y+3.2:v),.35,8,'bronze');
    for(const s of[-1,1]){const t=[-d[2]*s*1,0,d[0]*s*1];m.cyl(add(add(mul(d,25.6),[0,y+.7,0]),mul(t,.9)),add(add(mul(d,25.6),[0,y+4.6,0]),mul(t,.6)),.2,6,'bronze');}}
  {const R=20,y=17.6,tilt=.2;anneau([0,y,0],R,1.8,1,'laiton',{n:80,tilt});const T=(x,yy,z)=>[x,y+yy*Math.cos(tilt)-z*Math.sin(tilt),yy*Math.sin(tilt)+z*Math.cos(tilt)];
    for(let i=0;i<8;i++){const a=i/8*2*Math.PI+.2,p=T(Math.cos(a)*R,.5,Math.sin(a)*R);capsule(p,2.4,.75);}
    for(let i=0;i<4;i++){const a=i/4*2*Math.PI+Math.PI/4,p=T(Math.cos(a)*(R-.9),0,Math.sin(a)*(R-.9)),q=[Math.cos(a)*7.8,y,Math.sin(a)*7.8];m.cyl(q,p,.3,4,'bronze');}
    for(let i=0;i<80;i++){const a=i/80*2*Math.PI,p=T(Math.cos(a)*(R-1.05),0,Math.sin(a)*(R-1.05));m.box(sub(p,[.15,.4,.15]),add(p,[.15,.4,.15]),0,'bronze');}}
  {const R=13,y=25.4,tilt=-.16;anneau([0,y,0],R,1,.7,'laitonC',{n:64,tilt});for(let i=0;i<3;i++){const a=i/3*2*Math.PI+.5,p=[Math.cos(a)*(R-.5),y-Math.sin(a)*(R-.5)*Math.sin(tilt)*0,Math.sin(a)*(R-.5)*Math.cos(tilt)];
      const pp=[p[0],y+Math.sin(a)*(R-.5)*Math.sin(-tilt)*-1,p[2]];m.cyl([Math.cos(a)*7.1,y,Math.sin(a)*7.1],pp,.22,4,'bronze');}}
  // ---------- 5. annexe d'accostage, cadran, tablier
  const zm=-17.5,zb=-9.68;
  {const IN=[[-6,-4.4],[6,-4.4],[6,3.4],[5,4.4],[-5,4.4],[-6,3.4]],OU=[[-8,-5.6],[8,-5.6],[8,4.4],[6.6,6],[-6.6,6],[-8,4.4]];
    extr(OU,IN,zm+1.2,zb+.5,'sable');extr(OU.map(([x,y])=>[x*1.04,y>0?y+.3:y-.2]),OU.map(([x,y])=>[x*.97,y>0?y-.1:y+.1]),zm,zm+1.4,'laiton');
    extr(OU.map(([x,y])=>[x*1.02,y>0?y+.15:y-.1]),OU.map(([x,y])=>[x*.99,y]),zb+.2,zb+.9,'laiton');
    // néons bleus des montants et du linteau
    for(const x of[-6.25,6.25])m.cyl([x,-3.6,zm-.05],[x,3.2,zm-.05],.14,6,'cyan');m.tube([[-5,4.65,zm-.05],[5,4.65,zm-.05]],.12,'cyan',{n:5,m:4});
    // frise gravée sur le cadre
    {const T=[];for(let i=0;i<9;i++){const x=-6.2+i*1.55;T.push([[x,5.05,zm-.08],[x+.75,5.65,zm-.08],[x+1.5,5.05,zm-.08],'bronzeF']);}for(const s of[-1,1])for(let i=0;i<6;i++){const y=-4.6+i*1.5,x=s*7.3;T.push([[x-.4,y,zm-.08],[x,y+.7,zm-.08],[x+.4,y,zm-.08],'bronzeF']);}m.solid(T,{ink:false});}
    // intérieur : parois sombres, nervures, fond
    const TT=[];quad(TT,[-6,-4.4,zm+1.2],[-6,-4.4,zb],[-6,3.4,zb],[-6,3.4,zm+1.2],'bronzeF');quad(TT,[6,-4.4,zb],[6,-4.4,zm+1.2],[6,3.4,zm+1.2],[6,3.4,zb],'bronzeF');
    quad(TT,[-5,4.4,zm+1.2],[-5,4.4,zb],[5,4.4,zb],[5,4.4,zm+1.2],'bronzeF');quad(TT,[-6,3.4,zm+1.2],[-6,3.4,zb],[-5,4.4,zb],[-5,4.4,zm+1.2],'bronzeF');quad(TT,[5,4.4,zm+1.2],[5,4.4,zb],[6,3.4,zb],[6,3.4,zm+1.2],'bronzeF');
    quad(TT,[-6,-4.4,zb],[-6,-4.4,zm+1.2],[6,-4.4,zm+1.2],[6,-4.4,zb],'bronzeF');quad(TT,[-6,-4.4,zb],[6,-4.4,zb],[6,3.4,zb],[-6,3.4,zb],'sombre');TT.push([[-6,3.4,zb],[6,3.4,zb],[5,4.4,zb],'sombre'],[[-6,3.4,zb],[5,4.4,zb],[-5,4.4,zb],'sombre']);m.solid(TT,{ink:false});
    for(let i=0;i<3;i++){const z=zm+2.4+i*2;qb([-5.95,1.6,z],[-5.8,2.2,z+1.1],'cyan');qb([5.8,1.6,z],[5.95,2.2,z+1.1],'cyan');}qb([-3.5,-.15,zb+.03],[3.5,.15,zb+.1],'cyan');
    // trois cadrans sur le flanc +X de l'annexe
    for(let i=0;i<3;i++){const z=zm+2.4+i*2.1,c=[8.05,1.4,z];m.cyl(c,[8.3,1.4,z],.8,16,'laiton');m.cyl([8.3,1.4,z],[8.34,1.4,z],.62,16,'cadran');m.box([8.34,1.35,z-.04],[8.4,1.9,z+.04],0,'aiguille');}
    m.box([8,-3.4,zm+2],[8.4,-1.6,zm+7.4],.08,'bronze');
    // tablier à filets dorés et bleus
    const za=zm-9;bx([-6.6,-5.4,za],[6.6,-4.5,zm+.6],.2,'sableD');const TA=[];for(const x of[-4,4])quad(TA,[x-.08,-4.43,za+.4],[x+.08,-4.43,za+.4],[x+.08,-4.43,zm],[x-.08,-4.43,zm],'laitonC'.replace('laitonC','etagere'));
    m.solid(TA,{ink:false});for(const x of[-4.8,-1.6,1.6,4.8]){m.box([x-.08,-4.47,za+.4],[x+.08,-4.42,zm-.2],0,x%3?'laitonC':'cyan');}
    for(let i=0;i<5;i++){const z=za+.8+i*1.9;m.box([-6.3,-4.47,z],[6.3,-4.42,z+.12],0,'laitonC');}
    for(const x of[-6.2,6.2])m.cyl([x,-5.4,za+1.5],[x*.6,-9,zm+.6],.25,6,'bronze');}
  // cadran d'horloge sur le corps, entre l'annexe et l'atelier
  {const a=-Math.PI/2+.86,c=[Math.cos(a)*9.55,2.9,Math.sin(a)*9.55],o=[Math.cos(a),0,Math.sin(a)],t=[-o[2],0,o[0]];m.cyl(c,add(c,mul(o,.5)),2.6,32,'laiton');m.cyl(add(c,mul(o,.45)),add(c,mul(o,.55)),2.2,32,'cadran');
    const P=(u,v,off)=>add(add(add(c,mul(o,off)),mul(t,u)),[0,v,0]),T=[];for(let i=0;i<12;i++){const q=i/12*2*Math.PI,l=i%3?.25:.45,s=Math.sin(q),cq=Math.cos(q);quad(T,P(s*1.9-cq*.06,cq*1.9+s*.06,.57),P(s*1.9+cq*.06,cq*1.9-s*.06,.57),P(s*(1.9-l)+cq*.06,cq*(1.9-l)-s*.06,.57),P(s*(1.9-l)-cq*.06,cq*(1.9-l)+s*.06,.57),'aiguille');}
    quad(T,P(-.07,0,.6),P(.07,0,.6),P(.07+1.0,1.2,.6),P(-.07+1.0,1.2,.6),'aiguille');quad(T,P(-.06,0,.61),P(.06,0,.61),P(.06-.3,-1.6,.61),P(-.06-.3,-1.6,.61),'aiguille');m.solid(T,{ink:false});m.cyl(add(c,mul(o,.55)),add(c,mul(o,.72)),.2,10,'laiton');}
  // ---------- 6. atelier latéral (+X) et grue
  {const x0=8.6,x1=23.5,y0=-6.6,y1=-.4,z0=-4.6,z1=4.6;bx([x0,y0,z0],[x1,y1,z1],1.6,'sable');bx([x0,y1-.2,z0+.4],[x1-.5,y1+.5,z1-.4],.4,'laiton');bx([x0,y0-.3,z0+.3],[x1-.3,y0+.4,z1-.3],.3,'bronze');
    // verrière avec l'intérieur
    const T=[];quad(T,[x0+3.2,y0+1.2,z0-.02],[x1-1.8,y0+1.2,z0-.02],[x1-1.8,y1-1.2,z0-.02],[x0+3.2,y1-1.2,z0-.02],'verre');m.solid(T,{ink:false});
    bx([x0+3,y0+1,z0+.05],[x1-1.6,y1-1,z0+3.4],0,'interieur');
    for(const x of[x0+3.2+4.1,x0+3.2+8.3])m.box([x-.1,y0+1.1,z0-.15],[x+.1,y1-1.1,z0+.05],0,'laiton');m.box([x0+3,y0+1,z0-.2],[x1-1.6,y0+1.25,z0+.05],0,'laiton');m.box([x0+3,y1-1.25,z0-.2],[x1-1.6,y1-1,z0+.05],0,'laiton');
    for(const [x,w] of[[x0+5,2.2],[x0+9.6,2.6]]){m.box([x,y0+1,z0+.6],[x+w,y0+2.2,z0+1.6],.05,'bronze');m.box([x+.3,y0+2.2,z0+.8],[x+.9,y0+2.8,z0+1.3],.05,'laitonC');m.box([x+w-.6,y0+2.2,z0+1],[x+w-.4,y0+3.6,z0+1.2],0,'ambre');}
    for(let i=0;i<2;i++){const c=[x0+1.6,y0+3+i*1.4,z0-.02];m.cyl(c,[c[0],c[1],c[2]-.25],.55,14,'laiton');m.cyl([c[0],c[1],c[2]-.25],[c[0],c[1],c[2]-.3],.42,14,'cadran');}
    // tuyaux vers la tour
    for(const y of[y0+1.4,y0+2.2])m.tube([[x0+1,y,z0-.1],[x0-.4,y,z0-.6],[8.6,y,-3.6]],.18,'laiton',{n:6,m:10});
    m.cyl([x1-4,y1+.4,0],[x1-4,y1+2.4,0],.35,10,'bronze');m.cyl([x1-4,y1+2.4,0],[x1-4,y1+2.8,0],.6,10,'laiton');
    // grue de manutention : socle, flèche, câble, capsule suspendue
    const g=[x1-1.6,y1+.5,0];m.cyl(g,add(g,[0,1.2,0]),1.1,14,'bronze');m.box([g[0]-.8,g[1]+1.2,g[2]-.6],[g[0]+.8,g[1]+2.6,g[2]+.6],.2,'laiton');
    const t1=[g[0]+6.2,g[1]+6,g[2]-.6];for(const dz of[-.35,.35])m.cyl([g[0],g[1]+2.2,g[2]+dz],[t1[0],t1[1],t1[2]+dz],.22,6,'laiton');for(let k=1;k<6;k++){const p=mix([g[0],g[1]+2.2,g[2]],t1,k/6);m.cyl([p[0],p[1],p[2]-.35],[p[0],p[1],p[2]+.35],.08,4,'bronze');}
    m.cyl([g[0]-.6,g[1]+2,g[2]],[g[0]-.6,g[1]+4.6,g[2]],.16,6,'laiton');m.cyl([g[0]-.6,g[1]+4.6,g[2]],t1,.05,3,'pneu');
    m.cyl(t1,[t1[0],t1[1]-5.6,t1[2]],.05,3,'pneu');m.cyl([t1[0]-.4,t1[1]-5.6,t1[2]],[t1[0]+.4,t1[1]-5.6,t1[2]],.1,4,'bronze');capsule([t1[0],t1[1]-9,t1[2]],3,.9);}
  // ---------- 7. poussière d'or et petits éclats
  for(const [x,y,z,s] of[[-36,4,-14,1.2],[34,22,-18,.9],[38,-6,10,1.4],[-32,-14,16,1],[-28,30,-8,.7],[30,-18,-20,.8]])m.rock([x,y,z],[s,s*.8,s*.9],Math.round(x*7+y+z*3),['sableD','sableS'.replace('sableS','sable'),'bronze']);
  return m;};
