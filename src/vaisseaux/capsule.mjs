import {Model,lerp,D,RC,C,TX,G} from './fab.mjs';
const PI=Math.PI,R0=76.5,CY=551.5;
export const def={id:'capsule',nom:'Capsule d’extraction',sous:'EXT-04 · Agence gouvernementale',lissage:34,
 tons:{coque:{tx:1},face:{tx:1},acier:{c:'#8b9096',r:.45,m:.4},gris:{c:'#6d7278',r:.5,m:.5},sombre:{c:'#3b4048',r:.55,m:.35},void:{c:'#090a0c',r:.9},blanc:{c:'#c4c3bb',r:.48,m:.05},metal:{c:'#8e8d88',r:.34,m:.9},jaune:{c:'#e2a22b',r:.42},verre:{c:'#1c2320',r:.06,m:.3,cc:1},vert:{c:'#2fe86a',e:3.4},vertG:{c:'#35ff72',e:2.6}}};
export const ref={profil:{b:[80,452,356,650]},face:{b:[850,452,1030,650],fu:938.5,sy:550.5},arriere:{b:[1085,452,1271,650],fu:1179,sy:550.5}};
export const vues={h:{az:-142,el:16,z:.8},b:{az:-38,el:14,z:.8},d:{az:140,el:-18,z:.8},t:{az:180,el:4,z:.8}};
/* développé de la coque : u en long, a = arc depuis le dessus (0) ; bâbord = a négatif */
const T=2*PI*R0,Q=T/4;
const BL={c:'#c0bfb7',r:.5,m:.05},J={c:'#4d4f51',w:.55,r:.7},VE={c:'#6f8a4c',r:.5};
const riv=(x,y)=>[C(x,y,1.15,{c:'#8d8c86',r:.4,m:.6}),C(x,y,.55,{c:'#4c4d4e',r:.6})];
const globe=(x,y,r,p)=>{const w=r*.062;return[C(x,y,r,{...p,w:w*1.6}),D(`M${x-r} ${y}H${x+r}M${x} ${y-r}V${y+r}`,{...p,w}),C(x,y,r*.38,{...p,ry:r,w}),C(x,y,r*.74,{...p,ry:r,w}),...[.36,.7].map(k=>D([1,-1].map(s=>`M${x-r*Math.sqrt(1-k*k)} ${y+s*r*k}Q${x} ${y+s*r*(k-.16)} ${x+r*Math.sqrt(1-k*k)} ${y+s*r*k}`).join(''),{...p,w})),C(x,y,r*.93,{...p,w:w*2.2,da:`${r*.42} ${r*.12}`,o:.75})];};
const rouille=(x,y,a,b,o)=>[C(x,y,a,{ry:b,c:'#8a6446',o:o*.7,f:'r'}),C(x+a*.15,y+b*.1,a*.62,{ry:b*.6,c:'#4a3122',o:o*.85,f:'r'}),C(x-a*.4,y-b*.2,a*.35,{ry:b*.4,c:'#96684a',o:o*.8,f:'r'}),D([...Array(7)].map((_,i)=>`M${x-a+i*a*.3} ${y+(i%3-1)*b*.5}q${a*.2} ${(i%2-.5)*2} ${a*.5} ${i%3-1}`).join(''),{c:'#5b3c29',w:.7,o:o*.8,cap:'round'})];
const cote=fl=>{const X=x=>x;return[
 globe(161,0,19.5,{c:'#7d8184',r:.55}),
 RC(228,-22,234,2,VE),TX(263,-8,17,'EXT-04',{c:'#55595d',r:.55,flip:fl,font:'Liberation Sans Narrow'}),TX(263,1.6,8.6,'EXTRACTION',{c:'#55595d',r:.55,flip:fl}),
 ...[0,1,2,3,4].map(i=>RC(231+i*4,-41,233.4+i*4,-33,{c:'#2b2d30',r:.7,rx:1})),
 TX(139,24,4.2,'PRESS. 101 kPa',{c:'#7f9a5c',flip:fl}),D('M136 12l5 5l-5 5z',{c:'#7f9a5c'}),
 rouille(268,20,20,9,.8),rouille(284,-34,12,5,.55),rouille(118,30,8,5,.4),rouille(290,42,10,14,.5),
 ];};
const coque=[RC(90,-T/2-20,360,T/2+20,BL),
 RC(90,-T,126,T,{c:'#9da1a6',r:.48,m:.3}),RC(300,-T,360,T,{c:'#474c55',r:.5,m:.45}),RC(195,-T,222,T,{c:'#bcbbb4',r:.5,m:.1}),
 RC(189,-T,195.4,T,VE),RC(221,-T,226,T,{c:'#b1b0aa',r:.5}),RC(190.6,-T,192,T,{c:'#4f6136'}),RC(226,-T,226.8,T,VE),
 ...[-T/8*3,-T/8,T/8,T/8*3].flatMap(a=>[D(`M126 ${a-14}H190M226 ${a-14}H300M126 ${a+14}H190M226 ${a+14}H300`,J),...[131,186,230,296].flatMap(x=>[riv(x,a-17),riv(x,a-11),riv(x,a+11),riv(x,a+17)])]),
 D(`M131 ${-T}V${T}M295 ${-T}V${T}M301.5 ${-T}V${T}M124 ${-T}V${T}`,J),
 G(`translate(0 ${-Q}) scale(1 -1)`,cote(0)),G(`translate(0 ${Q})`,cote(1)),
 // trappes dessus / dessous
 ...[0,T/2,-T/2].flatMap(a=>[RC(141,a-16,177,a+16,{c:'#c2c1ba',r:.5,rx:4}),RC(141,a-16,177,a+16,{...J,rx:4}),RC(233,a-24,287,a+24,{c:'#c6c5be',r:.5,rx:4}),RC(233,a-24,287,a+24,{...J,rx:4}),...[[146,-11],[172,-11],[146,11],[172,11],[238,-19],[282,-19],[238,19],[282,19]].map(([x,y])=>riv(x,a+y))]),
 rouille(240,T/2-30,20,12,.5),rouille(160,-T/2+34,18,10,.45),
 ...[...Array(8)].flatMap((_,i)=>[RC(111,i*T/8-T/2-3,118,i*T/8-T/2+3,{c:'#33373d',r:.6,rx:1}),RC(306,i*T/8-T/2-3,312,i*T/8-T/2+3,{c:'#202329',r:.6,rx:1})]),
 ...[...Array(30)].map((_,i)=>D(`M${130+i*53%165} ${-T/2+i*97%T}h${2+i%4*2}l1 ${i%3-1}`,{c:i%2?'#8a7f70':'#a9a7a0',w:.5+i%3*.3,o:.6}))];
const face=[C(0,0,90,{c:'#8f949a',r:.5,m:.3}),C(0,0,60,{c:'#4e5257',w:1}),C(0,0,44.5,{c:'#9ba0a5',r:.45,m:.3}),C(0,0,44.5,{c:'#4e5257',w:.9}),C(0,0,41,{c:'#6d7176',w:.5}),
 ...[...Array(12)].map((_,i)=>{const a=(i+.5)/12*2*PI;return riv(Math.cos(a)*56,Math.sin(a)*56);}),rouille(-22,24,8,4,.35),rouille(30,-30,7,4,.3),RC(-9,28,-1,29.6,{c:'#5a5d60'}),RC(-9,31,3,32.2,{c:'#c98f2a'}),C(20,30,7,{ry:4,c:'#6c6f73',o:.5,f:2})];
def.tex={size:[2048,2048],lum:0,defs:'<filter id="fr" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.1" result="b"/><feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="b" in2="n" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter>',reg:{coque:{x:0,y:0,k:5.4,ky:4.05,b:[100,-T/2-10,320,T/2+10],art:coque},face:{x:1210,y:0,k:6,b:[-64,-64,64,64],art:face}}};
def.uv=(m,p,n,c,t)=>{const s=m.s,u=m.u0+p[2]*s;if(t==='face')return['face',-p[0]*s,-p[1]*s];const f=q=>Math.atan2(q[0],q[1]);let a=f(p);const b=f(c);if(a-b>PI)a-=2*PI;if(b-a>PI)a+=2*PI;return['coque',u,a*R0];};
export default()=>{const m=new Model({s:253/4,u0:217.5,vc:0,sy:CY}),bo=m.box.bind(m);m.box=(a,b,c,t)=>bo(a,b,c,t,{e:0});const s=m.s,A=[0,0,m.Z(0)],B=[0,0,m.Z(1)],W=(x,r,u)=>[x/s,r/s,m.Z(u)];
 const L=(P,t,o={})=>m.lathe(A,B,P.map(([u,r,k])=>[u,r/s,k]),o.n||40,t,{ph:0,...o}),autour=(a,f)=>m.pose({rz:-a},f);
 // coque : trappe, chanfreins, ceinture, collier
 L([[101,.05,'face'],[101,58.4,'face'],[101.6,59.6,'coque'],[105,60.6,'coque'],[107,62.4,'coque'],[123.4,75.6,'coque'],[126,76.5,'coque'],[194,76.5,'blanc'],[195,79.4,'blanc'],[199.5,79.8,'blanc'],[200.5,79,'gris'],[200.5,75.4,'gris'],[215.6,75.4,'gris'],[215.6,79,'blanc'],[216.6,79.8,'blanc'],[221,79.4,'blanc'],[222,76.5,'coque'],[300,76.5,'coque'],[303,75.2,'coque'],[318,63.4,'sombre'],[319.4,62.6,'sombre'],[336,57.6,'sombre'],[337,52.4,'sombre'],[341.6,51,'sombre'],[342.6,49.4,'sombre'],[342.6,43,'void'],[336,41,'sombre'],[336,37.4,'sombre'],[330,35.6,'void'],[324,30,'sombre'],[324,17,'gris'],[327,15.6,'gris'],[327,11,'void'],[322,9.4,'void'],[322,.05]],'coque',{capB:'void'});
 // porte blindée
 const ec=(x,y,P,n,t)=>m.lathe([x/s,y/s,m.Z(0)],[x/s,y/s,m.Z(1)],P.map(([u,r,k])=>[u,r/s,k]),n,t,{});
 L([[101.2,45.4],[98.6,44.6],[97.6,43,'face'],[97.6,.05,'face']].map((q,i)=>i<2?[...q,'acier']:q),'acier',{n:32});
 const px=0,py=15.8;ec(px,py,[[97.8,18.4],[94.8,18],[93.8,16.4],[93.8,13.6],[95.4,12.8,'verre'],[94.8,.05,'verre']],24,'gris');
 for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;ec(Math.cos(a)*15.4,py+Math.sin(a)*15.4,[[94,1],[93,.8],[93,.02]],5,'metal');}
 // loquets, charnières, levier
 for(const a of[43,137,223,317])autour(a,()=>{m.box(W(-3.6,39,101),W(3.6,50,95),1/s,'sombre');m.bar(W(0,49,95.4),W(0,33,94.6),4/s,2.6/s,'gris');ec(0,34,[[96.6,2.9],[92.8,2.6],[92.8,.02]],8,'metal');});
 for(const y of[13,-14.6])m.box([44.5/s,(y-3)/s,m.Z(100.8)],[35/s,(y+3)/s,m.Z(94.6)],.8/s,'gris');
 m.bar([-27/s,2/s,m.Z(95)],[-17/s,-12/s,m.Z(94)],3.2/s,2.4/s,'sombre');ec(-27,2,[[97.8,4],[93.6,3.6],[93.6,.02]],10,'gris');
 // mains courantes
 for(const a of[0,90,180,270])autour(a,()=>{const h=a%180?17:16.4,r=a%180?49.6:51,q=(t,e,u)=>W(Math.sin(t)*r*1.0,Math.cos(t)*(r+e),u),k=h/r;m.tube([q(-k,0,100.5),q(-k*.97,0,93.8),q(-k*.8,0,91.2),q(0,0,91),q(k*.8,0,91.2),q(k*.97,0,93.8),q(k,0,100.5)],1.75/s,'jaune',{n:6,m:10});for(const g of[-1,1])ec(...[q(g*k,0,0)].map(v=>[v[0]*s,v[1]*s])[0],[[101,3.4],[98.4,3],[98.4,.02]],8,'sombre');});
 // ceinture : traverses
 for(let i=0;i<16;i++)autour(i*22.5+11.25,()=>m.box(W(-2.2,74,200),W(2.2,78.6,216),1/s,'blanc',{e:0}));
 for(let i=0;i<8;i++)autour(i*45,()=>m.box(W(-9,74.5,202),W(9,77.6,214),1.2/s,i%2?'sombre':'gris'));
 // anneaux : oreilles de remorquage et points d'accroche
 const oreille=(x,r0,r1,w,u0,u1,rt,t)=>{const n=10,O=Array.from({length:n},(_,i)=>{const a=(i+.5)/n*2*PI;let X=Math.cos(a)*w,Y=Math.sin(a)*w;if(Y<0){X=Math.sign(X)*Math.min(w*1.25,Math.abs(X)*1.25);Y=Y*(r1-w-r0)/w;}return[x+X,r1-w+Y];}),I=Array.from({length:n},(_,i)=>{const a=(i+.5)/n*2*PI;return[x+Math.cos(a)*rt,r1-w+Math.sin(a)*rt];}),f=(P,u)=>P.map(([a,b])=>W(a,b,u));m.frameLoop(f(O,u0),f(O,u1),f(I,u1),f(I,u0),t);};
 for(const a of[90,180,270])autour(a,()=>{oreille(0,77,92.5,7,203.5,212.5,3.3,'metal');m.box(W(-10,77,200.6),W(10,80.4,215.4),1.2/s,'sombre');});
 for(const a of[45,135,225,315])autour(a,()=>{m.box(W(-9.5,76,199.6),W(9.5,81,216.4),1.6/s,'sombre');oreille(0,80,89.5,5.6,204.5,211.5,2.6,'metal');for(const [x,u]of[[-7,202.4],[7,213.6]])m.lathe(W(x,80.8,u),W(x,82,u),[[0,1.3/s],[1,1/s]],6,'metal');});
 // balise verte
 m.lathe(W(0,77,208),W(0,94,208),[[0,8.4],[.2,8.4],[.24,7.6],[.34,7.4,'vert'],[.36,6,'vertG'],[.78,5.6,'vertG'],[.94,3.6,'vertG'],[.96,.02]].map(([t,r,k])=>[t,r/s,k]),14,'sombre');
 for(let i=0;i<6;i++){const a=i/6*2*PI,q=(r,h)=>[Math.cos(a)*r/s,h/s,m.Z(208)+Math.sin(a)*r/s];m.bar(q(7,82.4),q(6.3,93.2),1/s,1/s,'sombre');}
 m.lathe(W(0,92.6,208),W(0,94.6,208),[[0,6.8/s],[.6,6.6/s],[1,4.6/s]],12,'sombre');
 // blocs de propulseurs de manœuvre
 for(const [av,U]of[[1,131],[0,295]])for(const a of[45,135,225,315])autour(a,()=>{const d=av?1:-1,u=x=>U+d*x,sc=(x,w,h,c)=>[[w,70],[w,h-c],[w-c,h],[c-w,h],[-w,h-c],[-w,70]].map(([X,r])=>W(X,r,u(x)));
  m.loft([sc(-1,9.4,87.4,3),sc(1,10,88.4,3.4),sc(19,10,88,3.4),sc(33,7,80,2)],'blanc');m.box(W(-8.6,74,u(-7)),W(8.6,86.4,u(-.8)),2/s,'sombre');
  for(const x of[-4.4,4.4])m.lathe(W(x,81.4,u(-3)),W(x,84,u(-15)),[[0,3.7],[.55,3.7,'gris'],[.6,4.2,'gris'],[1,4.2],[1,3.2,'void'],[.5,.02]].map(([t,r,k])=>[t,r/s,k]),8,'sombre',{});
  for(const [x,y]of[[-7,6],[7,6],[-7,17],[7,17]])0;});
 // collier d'amarrage : verrous et témoins
 for(let i=0;i<8;i++)autour(i*45,()=>{m.loft([[319,6.6,55,66.4],[321,7.4,55,67],[333,6.6,52,63.4],[336.4,5.6,50,60]].map(([u,w,a,b])=>[[w,a],[w,b-1.4],[w-1.4,b],[1.4-w,b],[-w,b-1.4],[-w,a]].map(([x,r])=>W(x,r,u))),'gris');m.box(W(-3,46,341.8),W(3,50.4,344.6),.8/s,'gris');
  m.lathe(W(0,64.4,328),W(0,66.6,329),[[0,2.4/s],[1,2/s]],8,'void',{capB:'metal'});});
 for(const a of[0,90,180,270])autour(a,()=>m.box(W(-3.4,69.4,306.6),W(3.4,73.4,310.4),.7/s,'vert'));
 for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;ec(Math.cos(a)*24,Math.sin(a)*24,[[324,1.5],[325.2,1.3],[325.2,.02]],5,'metal');}
 return m;};
