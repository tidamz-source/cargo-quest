import {Model,lerp,D,RC,C,TX,G,CL,courbe,rangees,pose} from './fab.mjs';
const PI=Math.PI,AX=587,ST=265.5/16,SH=18.4,KX=process.env.CAL?1:16/(229.4/ST);
export const def={id:'mk1',nom:'MG-6 Margrave Mk I',sous:'Cargo · Atelier Vantal',lissage:48,franc:['levre','joue'],
 tons:{sable:{tx:1},dessous:{tx:1},levre:{tx:1},joue:{tx:1},bronze:{c:'#5a4433',r:.4,m:.6},or:{c:'#d0a24a',r:.24,m:1},sombre:{c:'#3a3029',r:.45,m:.6},void:{c:'#0d0a08',r:.9},acier:{c:'#c2beb4',r:.28,m:.9},bleu:{c:'#1f4a9c',r:.08,m:.3,cc:1},glowE:{c:'#ffbf73',e:3.6}}};
export const ref={dessus:{b:[425,462,715,712],vc:AX}};
export const vues={h:{az:-218+360,el:36,z:.72},b:{az:-20,el:34,z:.72},d:{az:150,el:-28,z:.72},t:{az:180,el:8,z:.72}};
const H=[[[706.7,523.2],[706.7,523.9],[706.5,524.6]],[[705,521],[704.4,523.2],[703,526]],[[697,512.5],[695,516.5],[692,520.6]],[[684,502.5],[681,511.4],[680,517]],[[668,493.5],[665,509],[666,514.2]],[[648,484.8],[648,508],[652,513.5]],[[626,478.8],[632,510],[638,515.9]],[[604,475],[616,516],[625,521]],[[580,473.5],[602,525.5],[613,529]],[[556,475.8],[591,535.5],[603.5,539]],[[530,481.8],[583,546],[597,549]],[[504,491.3],[577,556],[592.6,558]],[[482,501],[572,565],[590.3,566]],[[462.2,511],[568.6,571.4],[589,573]],[[462,522],[569.6,574.6],[588.7,576]],[[462.2,533],[571,577.6],[588.4,578.6]],[[471,537.5],[572.2,580],[588.2,581]],[[478.5,546],[573,582.4],[588.1,583]],[[483.5,557],[573.6,584.2],[588.05,584.6]],[[486.4,570],[573.9,585.7],[588,585.9]],[[487.5,587],[574,587],[588,587]]];
const roof=courbe([[0,48],[17,46.5],[24,44],[38,36.5],[63,26],[83,20.5],[97,17],[130,15]]),us=u=>97+(u-462)*1.115,side=courbe([[97,12],[108,15.5],[120,20.5],[135,30],[146,40],[160,43.4],[175,46],[195,48],[212,47.4],[224,45],[232,37],[242,28],[255,22.5],[275,16.5],[305,11],[340,6.4],[362,3.6]]);
const botS=courbe([[97,11],[120,14],[150,16],[190,18.5],[220,15.5],[240,11.5],[260,9.5],[300,7.5],[340,5],[362,3]]),botF=courbe([[0,18.5],[30,13.5],[50,8],[65,9],[85,12.5],[105,11],[120,9]]);
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4;};
const TOP=(u,v)=>smin(roof(Math.abs(v-AX)*1.048),side(us(u)),5);
/* ---------- peinture ---------- */
const BL={c:'#b48f60',r:.6,m:.02},J={c:'#5d4a34',w:.7,h:.3,r:.7};
const mi=(...E)=>[...E,G(`translate(0 ${2*AX}) scale(1 -1)`,...E)];
const ond=[...Array(24)].map((_,i)=>{const y=481+i*4.35,a=1.5+i%3*.35,x0=478,x1=658;let d=`M${x0} ${y}`;for(let x=x0+4;x<=x1;x+=4)d+=`L${x} ${(y+Math.sin(x*.065+i*.42)*a+Math.sin(x*.027+i*.16)*2.6).toFixed(2)}`;return d;});
const PO='M476 541C484 522 500 503 524 491C552 479 590 478 622 484C645 489 665 497 678 506L679 514';
const defs=`<filter id="fd" x="-5%" y="-60%" width="110%" height="220%"><feGaussianBlur stdDeviation=".55"/></filter><clipPath id="zo"><path d="M479 541C488 524 503 507 526 495C553 483 590 482 621 488C640 492 652 497 655 503C638 500 618 502 604 511C586 525 574 543 564 564V574H486V560Z"/></clipPath>`;
const dess=[RC(420,440,730,730,BL),...[...Array(18)].map((_,i)=>C(450+i*61%250,480+i*89%215,26+i%4*9,{ry:12+i%3*6,c:i%2?'#bf9b6c':'#a98556',o:.35,f:8})),
 ...mi(CL('zo',ond.flatMap(d=>[D(d,{c:'#7d5c36',w:1.9,o:.62,f:'d'}),D(d,{c:'#e0bd8a',w:1.3,o:.5,f:'d',t:'translate(0 -1.9)'}),D(d,{h:.08,w:2.3,f:'d'})])),
  D(PO,{c:'#2c2620',w:1.7,h:.15,r:.6}),D('M568 472V481',J),D('M690 512L679 516M572 556L592 562',J),
  RC(484,573.4,566,574.4,{c:'#7a5e3c',h:.35})),TX(478,515.5,7,'MG-6',{c:'#4d3d2a',r:.6,rot:152}),TX(478,2*AX-513.5,7,'MG-6',{c:'#4d3d2a',r:.6,rot:28}),
 D('M480 587H568',{c:'#a9875a',w:.5,h:.42}),D('M574 587H590',J)];
def.tex={size:[2048,1764],nk:4.2,lum:0,defs,reg:{haut:{x:0,y:0,k:7.35,b:[434,468,712,706],art:dess}}};
def.uv=(m,p)=>['haut',462+p[2]*-ST+U0-462,AX-p[0]*ST*-1/KX];
const U0=573.75;
export default()=>{const m=new Model({s:ST,u0:U0,vc:AX,sy:592.5,dir:-1}),W=(u,v,h)=>[(v-AX)/ST*KX,h/SH,-(u-U0)/ST],n=H.length;
 const R=rangees(H,AX,2,[13,14,15]),FT=[0,.035,.1,.2,.34,.5,.68,.85,1],FS=[.12,.34,.62,1],FB=[.12,.36,.68];
 const an=R.map(({i,P:[O,C,I]})=>{const j=Math.min(i,2*n-2-i),dedans=j>15?(j-15)/(n-1-15):0,q=O.slice();q[0]+=15*Math.sin(dedans*PI/2);
  const L=Math.hypot(C[0]-q[0],C[1]-q[1]),w=Math.min(17,L*.8),K=[];const er=d=>j<=12.99?1-(1-Math.min(1,d/w))**2.6:j<14?lerp(1-(1-Math.min(1,d/w))**2.6,1,j-13):1;
  FT.forEach(x=>{const u=lerp(q[0],C[0],x),v=lerp(q[1],C[1],x);K.push(W(u,v,Math.max(.8,TOP(u,v)*er(x*L))));});const hc=TOP(...C),lp=Math.min(3,hc*.6);
  FS.forEach(x=>K.push(W(lerp(C[0],I[0],x),lerp(C[1],I[1],x),lp+(hc-lp)*(1-x)**1.55)));
  const b=Math.min(botS(us((O[0]+I[0])/2)),botF(Math.abs((O[1]+I[1])/2-AX)*1.048)),bo=j<13?.8:j<=15?11:lerp(11,5.5,dedans);K.push(W(...I,-1));
  [...FB].reverse().forEach(x=>K.push(W(lerp(O[0],I[0],x),lerp(O[1],I[1],x),-lerp(lerp(bo,1,x),b,Math.sin(PI*x)**.55))));K.push(W(...O,-bo));if(j<1.4){const f=Math.sqrt(Math.max(.02,j/1.4));K.forEach(p=>{p[1]*=f;});}return K;});
 const nt=FT.length,ns=FS.length,N=an[0].length;const jj=i=>Math.min(R[i].i,2*n-2-R[i].i);
 const T=m.loft(an,(i,k)=>k===N-1?(Math.max(jj(i),jj(Math.min(i+1,R.length-1)))>15?'bronze':'sable'):k===nt-1&&jj(i)>=13&&jj(i+1)>=13?'or':k<nt-1?'sable':k<nt+ns-1?'joue':k===nt+ns-1?'levre':'dessous',{capA:'sable',capB:'sable'});
 const haut=T.filter(t=>t[3]==='sable'||t[3]==='joue');
 // moteurs de corne
 for(const s of[1,-1]){const A=W(462,AX+s*65,.4),B=W(441,AX+s*65,.4);m.lathe(A,B,[[-.06,11.2,'sombre'],[.05,11,'sombre'],[.2,10.2,'or'],[.24,10.4,'or'],[.29,9.8,'sombre'],[.34,8.8,'acier'],[.9,8,'or'],[1,7.8,'or'],[1,6.8,'void'],[.72,6,'glowE'],[.76,.02,'glowE']].map(([t,r,k])=>[t,r/SH,k]),18,'sombre');
  for(let i=0;i<9;i++){const a=(i+.5)/9*2*PI,q=(r,t)=>[A[0]+Math.cos(a)*r/SH,A[1]+Math.sin(a)*r/SH,lerp(A[2],B[2],t)];m.bar(q(9.1,.38),q(8.4,.86),1.1/SH,.9/SH,'sombre');}}
 // fentes de la face arrière
 for(const s of[1,-1])m.loft([[-2,.2],[8,1.6],[22,1.6],[31,.2]].map(([h,w])=>{const k=(h+5.5)/42;return[[-1,0],[0,-1.4],[1,0],[0,1.6]].map(([a,b])=>W(487+13*k+b,AX+s*(23+k*3)+a*w,h));}),'or');
 for(const s of[1,-1]){const q=W(583,AX+s*28,0),{p,n:k}=pose(haut,q[0],q[2]),A=h=>p.map((v,c)=>v+k[c]*h/SH);m.lathe(A(-.6),A(.9),[[0,4/SH],[.7,4/SH],[1,3.3/SH]],4,'dessous');m.lathe(A(.6),A(1.3),[[0,2.2/SH],[1,1.8/SH]],4,'sombre');}
 // cartouches levantes : pistons, bague dorée, œil bleu
 const leve={'-0':11,'1-1':0},CA=[[505,-33.4,0],[528,-33.4,0],[550.5,-33.4,0],[505,33.4,0],[528,33.4,11],[550.5,33.4,11]];CA[0][2]=11;
 CA.forEach(([u,d,lv],i)=>{const q=W(u,AX+d,0),{p,n:nn}=pose(haut,q[0],q[2]),A=h=>p.map((v,k)=>v+nn[k]*h/SH),L=(P,k=18)=>m.lathe(A(0),A(1),P.map(([t,r,o])=>[t,r/SH,o]),k,'or');
  L([[-1,10.3,'sombre'],[1.2,10.1,'sombre'],[1.5,9.2,'void'],[.4,8.8,'void'],[.4,.05]]);m.part('cartouche_'+(i+1),A(0),{note:'coulisse sur sa normale',normale:nn.map(v=>+v.toFixed(4))});
  if(lv){L([[-1,4.2],[lv,4.2]].map(q=>[...q,'acier']),10);for(let k=0;k<3;k++){const a=k/3*2*PI+.5,X=m.frame(nn),g=h=>A(h).map((v,c)=>v+(X[0][c]*Math.cos(a)+X[1][c]*Math.sin(a))*6/SH);m.bar(g(-1),g(lv),1.6/SH,1.6/SH,'acier');}}
  L([[lv+.4,7.4,'or'],[lv+1,8.7,'or'],[lv+3.6,8.7,'or'],[lv+4.6,7.7,'or'],[lv+4.6,6.6,'sombre'],[lv+3.8,5.8,'bleu'],[lv+4.9,3.4,'bleu'],[lv+5.3,.05]]);m.part('body');});
 return m;};
