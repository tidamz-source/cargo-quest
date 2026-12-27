import {Model,lerp,D,RC,C,TX,G,CL,courbe,rangees,pose} from './fab.mjs';
const PI=Math.PI,AX=554.5,ST=311/19,SH=17.05,U0=596.5,YD=562.5;
export const def={id:'mk2',nom:'MG-6 Margrave Mk II',sous:'Cargo · Atelier Vantal',lissage:48,franc:['or','joue'],
 tons:{sable:{tx:1},joue:{tx:1},dessous:{tx:1},bronze:{c:'#7a5238',r:.3,m:.9},or:{c:'#c99a46',r:.24,m:1},sombre:{c:'#2d2824',r:.45,m:.6},void:{c:'#0a0908',r:.9},nuit:{c:'#1d2430',r:.16,m:.5,cc:.8},verre:{c:'#141c28',r:.05,m:.4,cc:1},lum:{c:'#8fd0ff',e:1.7},glowE:{c:'#ffb765',e:3.6}}};
export const ref={dessus:{b:[430,460,765,650],vc:AX}};
export const vues={x:{az:-110,el:40,z:.24,at:[0,1.6,1]},y:{az:60,el:30,z:.24,at:[0,1.6,1]},h:{az:-128,el:36,z:.72},b:{az:-128+180,el:34,z:.72},d:{az:-140,el:-28,z:.72},t:{az:-90,el:4,z:.72}};
const HA=[[[446,514.5],[447.4,518.4],[449,522.6]],[[456,504],[458,511],[460,520]],[[470,492.5],[474,503.5],[474,516.5]],[[487,483],[492,497.5],[488,514.2]],[[505,475.5],[511,494],[502,516]],[[523,470.6],[528,496],[515,522]],[[541,469],[540,500],[523.5,528]],[[560,470.5],[549.5,505],[529,534]],[[578,476],[556.5,512],[532.5,539]],[[592,485.6],[562,519.5],[535,543]],[[602.5,491.8],[566.5,527],[536.7,546.5]],[[612,493.8],[569.5,534.5],[537.7,549]],[[612,512],[572,542],[538.2,551]],[[612,533],[573.3,548.5],[538.5,552.8]],[[612,554.5],[573.8,554.5],[538.6,554.5]]];
const HB=[[[747,517.5],[746,521],[744,524.6]],[[737,507],[735,515.6],[733,521]],[[724,497.4],[719,511.5],[719,518]],[[708,487.6],[703,507],[706,517.6]],[[692,480.4],[688,506],[694,520]],[[676,477],[675,509],[684,525]],[[660,477],[664,515],[677,530.5]],[[645,480.6],[656,523],[672.5,536.5]],[[632,487.6],[651,529.5],[670.3,541]],[[621.5,492.2],[648,535.5],[669,544.5]],[[612,493.8],[646,541],[668.3,547.5]],[[612,512],[644.6,546],[667.8,550.3]],[[612,533],[643.8,550.5],[667.6,552.6]],[[612,554.5],[643.5,554.5],[667.5,554.5]]];
const us=u=>71+(u-441)*1.042,Hv={A:courbe([[469,5],[495,22],[509,32],[521,46],[532,51.5],[543,46],[556,36],[572,28],[590,20],[610,14],[640,5]]),B:courbe([[469,5],[500,13],[520,17],[540,21],[556,24.5],[572,29],[588,32.5],[600,30],[612,24],[622,17],[636,5]])},
 Hu={A:courbe([[74,5.2],[100,8.5],[130,12],[150,15.5],[160,18.5],[170,23.5],[180,30.5],[190,39],[200,47],[210,51.5]]),B:courbe([[278,34],[291,32.5],[305,27.5],[330,18.5],[350,13],[380,7.5],[394,5]])},WA=courbe([[493,3],[505,12.5],[520,20],[537,25],[554.5,27],[572,25.5],[589,21],[604,13],[616,3]]);
const bas=courbe([[74,4],[100,7],[130,10],[160,14.5],[180,19],[200,20],[220,17.5],[240,11],[255,6.5],[270,9],[285,15],[302,20],[320,17],[340,11],[370,5.5],[394,4]]);
const ASS=27.5;
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4;},FB=courbe([[0,0],[.05,.14],[.14,.31],[.33,.55],[.55,.75],[.78,.92],[1,1]]);
/* ---------- peinture ---------- */
const BL={c:'#a3917a',r:.55,m:.06},J={c:'#4f4336',w:.6,h:.3,r:.7},OF={c:'#b98a48',r:.3,m:.9,w:.8,h:.35};
// ondulations : filets partant de la crête vers le bord
const ond=(cx,cy,R0,R1,a0,a1,n,w)=>[...Array(n)].map((_,i)=>{const a=lerp(a0,a1,(i+.5)/n);let d='';for(let k=0;k<=14;k++){const r=lerp(R0,R1*(.86+.14*Math.sin(i*2.3)),k/14),b=a+Math.sin(k*.42+i*.6)*.022+(k/14)*w;d+=(k?'L':'M')+(cx+Math.cos(b)*r).toFixed(2)+' '+(cy+Math.sin(b)*r).toFixed(2);}return d;});
const O1=[...ond(520,AX,56,106,-1.75,1.62,62,.12)],O2=[...ond(697,AX,56,92,1.35,PI*2-1.35,56,.1)];
const poly=(A,k)=>A.map(r=>r[k]),mir=P=>P.slice().reverse().map(([u,v])=>[u,2*AX-v]),dd=P=>'M'+P.map(p=>p.join(' ')).join('L')+'Z';
const zone=A=>{const O=poly(A,0),Q=poly(A,1);return dd([...O,...mir(O),...mir(Q).reverse().reverse().slice().reverse(),...Q.slice().reverse()].slice(0));};
const anneau=A=>{const O=[...poly(A,0),...mir(poly(A,0))],Q=[...poly(A,1),...mir(poly(A,1))];return dd([...O,...Q.reverse()]);};
const rip=d=>[D(d,{c:'#8a745a',w:1.7,o:.45,f:1}),D(d,{c:'#cdbba0',w:1,o:.45,f:1,t:'translate(1.3 -1.1)'}),D(d,{h:.12,w:1.9,f:1})];
const joue=(A,p)=>{const Q=[...poly(A,1),...mir(poly(A,1))],I=[...poly(A,2),...mir(poly(A,2))];return D(dd([...Q,...I.reverse()]),p);};
const dess=[RC(420,440,780,670,BL),...[...Array(18)].map((_,i)=>C(450+i*61%290,480+i*89%150,26+i%4*9,{ry:12+i%3*6,c:i%2?'#af9d85':'#97846d',o:.4,f:8})),
 CL('z1',O1.flatMap(rip)),CL('z2',O2.flatMap(rip)),joue(HA,{c:'#9b8d7a',r:.36,m:.3}),
 D('M612 490V537M612 572V619',{...OF,w:1.1}),
 D('M478 517L513 517M514 495L513 516M541 553L560 548M541 580L560 587M452 512L451 521M452 597L451 588M722 517V513M722 592V596M731 503L745 516M733 605L744 594',J),
 // visière dorée
 D('M538 501C547 503 556 516 561 524C567 532 572 540 571.5 549C567 540 561 535 556 528C552 520 548 509 538 501Z',{c:'#3a2d1c',r:.5,m:.5}),D('M541 502.6C548 505 555 516 560 524C566 532 570.4 539 570.6 546C566 538 561 533 557 527C553 519 549 509 541 502.6Z',{c:'#e3b452',r:.2,m:.7,e:'#7a5516'}),D('M545 505C551 510 556 518 561 526',{c:'#f3d58c',r:.14,m:.8,w:1,e:'#a87a2a'}),
 D('M652 598.5C660 600 670 604 677 606C675 609.5 672 610 668 608.6C662 606.5 655 604 651 601Z',{c:'#3a2d1c',r:.5,m:.5}),D('M654 600C661 601 669 604.6 675 606.4C672 608.4 669 607.8 666 606.6C661 605 657 603 654 600Z',{c:'#e3b452',r:.2,m:.7,e:'#7a5516'})];
const vent=[RC(420,440,780,670,{c:'#93826d',r:.6,m:.05}),...[...Array(16)].map((_,i)=>C(450+i*61%290,480+i*89%150,26+i%4*9,{ry:12+i%3*6,c:i%2?'#a08e78':'#85755f',o:.4,f:8})),D('M470 505C500 488 530 482 560 484C590 488 600 500 612 502C625 500 640 490 660 490C690 492 715 505 735 516M470 604C500 621 530 627 560 625C590 621 600 609 612 607C625 609 640 619 660 619C690 617 715 604 735 593',{c:'#b98a48',r:.3,m:.8,w:.9}),D('M560 472V637M612 494V615M660 478V631M575 530H650M575 579H650M575 530V579M650 530V579',J),RC(586,538,638,571,{c:'#6a5d4d',r:.5,m:.3,rx:5}),RC(586,538,638,571,{...J,rx:5}),...[0,1,2,3,4,5].map(i=>RC(594+i*6.4,543,597+i*6.4,566,{c:'#2a241d',r:.6,rx:1.2})),RC(545,495,556,507,{c:'#3a3129',r:.5,rx:2}),RC(545,602,556,614,{c:'#3a3129',r:.5,rx:2})];
def.tex={size:[2048,2000],nk:4.6,lum:.6,defs:`<clipPath id="z1"><path d="${anneau(HA.slice(4))}"/></clipPath><clipPath id="z2"><path d="${anneau(HB.slice(3))}"/></clipPath>`,reg:{haut:{x:0,y:0,k:6.35,b:[435,462,757,648],art:dess},bas:{x:0,y:1186,k:4.35,b:[435,462,757,648],art:vent}}};
def.uv=(m,p,n,c,t)=>[t==='dessous'?'bas':'haut',U0+p[2]*ST,AX-p[0]*ST];
export default()=>{const m=new Model({s:ST,u0:U0,vc:AX,sy:YD}),W=(u,v,h)=>[(AX-v)/ST,h/SH,(u-U0)/ST];
 const FT=[0,.05,.14,.28,.45,.64,.83,1],FS=[.1,.3,.56,.82,.92,1],FBo=[.1,.32,.66];let haut=[];
 const corps=(H0,c,vi)=>{const n=H0.length,R=rangees(H0,AX,2,vi),wst=vi[0];
  const an=R.map(({i,P:[O,Q,I]})=>{const j=Math.min(i,2*n-2-i),w=j>wst?1:0,k=Math.max(0,Math.min(1,(j-wst)/1.5)),K=[],h=smin(Hv[c](Q[1]),Hu[c](us(Q[0])),4),E=w?WA(O[1]):1,L=lerp(0,1,k);
   FT.forEach(x=>{const f=lerp(FB(x),x*x*(3-2*x)*.75+x*.25,L);const pu=lerp(O[0],Q[0],x),pv=lerp(O[1],Q[1],x),z=Math.max(0,Math.min(1,(Math.hypot(pu-612.4,pv-AX)-21)/15));K.push(W(pu,pv,lerp(ASS,E+(h-E)*f,z*z*(3-2*z))));});const lp=Math.min(3.4,h*.7);
   FS.forEach(x=>K.push(W(lerp(Q[0],I[0],x),lerp(Q[1],I[1],x),lp+(h-lp)*(1-x)**1.5)));K.push(W(...I,-1.6));const b=bas(us((O[0]+I[0])/2)),bo=w?6.5:1.6;
   [...FBo].reverse().forEach(x=>K.push(W(lerp(O[0],I[0],x),lerp(O[1],I[1],x),-lerp(lerp(bo,1.6,x),b,Math.sin(PI*x)**.6))));K.push(W(...O,-bo));return K;});
  const nt=FT.length,ns=FS.length,N=an[0].length,jj=i=>Math.min(R[i].i,2*n-2-R[i].i);
  let T=m.rings(an,(i,k)=>k===N-1?(Math.max(jj(i),jj(Math.min(i+1,R.length-1)))>wst?'x':'or'):k<nt-1?'sable':k<nt+ns-1?(c==='B'?(k===nt-1?'joue':'nuit'):k>=nt+ns-3&&jj(i)>3?(k===nt+ns-2?'sombre':'bronze'):'joue'):k===nt+ns-1?'or':'dessous',{capA:'sombre',capB:'sombre'});
  // orientation cherchée sur la forme fermée, puis cloison du col retirée
  const g=m.cur.g,av={};T=m.solid(T);delete g.x;m.cur.l=[];haut.push(...T.filter(t=>t[3]==='sable'));};
 corps(HA,'A',[11,12,13,14]);corps(HB,'B',[10,11,12,13]);
 // moteurs de corne
 for(const s of[1,-1]){for(const [u,v,du,dv,r,av]of[[447.4,518.6,-6.4,3.6,4.4,1],[745.6,521,6.4,3.6,5,0]]){const f=v=>AX+s*(v-AX),h=av?.4:.4,A=W(u-du*.5,f(v-dv*.5),h),B=W(u+du,f(v+dv),h);
  m.lathe(A,B,[[0,r*.98,'bronze'],[.5,r*1.06,'bronze'],[.86,r*.94,'or'],[1,r*.84,'or'],[1,r*.66,'void'],[.8,r*.56,av?'or':'glowE'],[.84,.03,av?'or':'glowE']].map(([t,q,k])=>[t,q/SH,k]),16,'bronze');}}
 // cartouches en spirale
 const P=(u,v)=>{const q=W(u,v,0);return pose(haut,q[0],q[2]);};let nc=0;
 for(const [u,v,r]of[[520,620,6.9],[541.5,618.5,7.8],[562,611.5,7.8],[581,598.5,7.9],[596,582,7.9],[627.5,527,7.8],[640,510.4,7.8],[658.5,499.6,7.6],[679,495.4,6.8]]){const {p,n}=P(u,v),A=h=>p.map((q,k)=>q+n[k]*h/SH),L=(S,k)=>m.lathe(A(0),A(1),S.map(([t,q,o])=>[t,q*r/7.8/SH,o]),k,'bronze');m.part('cartouche_'+(++nc),A(0));
  L([[-2.5,8.6,'sombre'],[.9,8.3,'bronze'],[2.2,7.4,'bronze'],[2.6,6.4,'bronze'],[1.8,5.4,'or'],[1.8,4.9,'verre'],[2.8,2.8,'verre'],[3.1,.03]],16);
  L([[2.1,4.1,'or'],[2.75,3.7,'or'],[2.7,2.9,'lum'],[3.7,1.9,'lum'],[4,.03]],12);m.part('body');}
 // cartouche maîtresse et couronne dentée
 {const N=36,B=[...Array(N)].map((_,i)=>{const a=i/N*2*PI,q=W(612.4+Math.cos(a)*19,AX+Math.sin(a)*19,0);return pose(haut,q[0],q[2]).p;}),c=W(612.4,AX,0);
  // plan moyen du siège : la couronne suit la coque et reste au-dessus partout
  let sx=0,sz=0,xx=0,zz=0,my=0;for(const p of B){const x=p[0]-c[0],z=p[2]-c[2];sx+=x*p[1];sz+=z*p[1];xx+=x*x;zz+=z*z;my+=p[1]/N;}const gx=sx/xx,gz=sz/zz,l=Math.hypot(gx,1,gz),n=[-gx/l,1/l,-gz/l],D=B.map(p=>(p[0]-c[0])*n[0]+(p[1]-my)*n[1]+(p[2]-c[2])*n[2]),hi=Math.max(...D),lo=Math.min(...D);console.log('  siège : relief',((hi-lo)*SH).toFixed(1),'px');
  const O=[c[0],my,c[2]].map((v,k)=>v+n[k]*hi),A=h=>O.map((v,k)=>v+n[k]*h/SH),X=m.frame(n),g=(a,r,h)=>A(h).map((v,k)=>v+(X[0][k]*Math.cos(a)+X[1][k]*Math.sin(a))*r/ST),L=(S,k,t='bronze')=>m.lathe(A(0),A(1),S.map(([h,r,o])=>[h,r/ST,o]),k,t);
  L([[-(hi-lo)*SH-4,20.4,'or'],[.5,20.4,'or'],[1,19.6,'sombre'],[1,.05]],32,'or');
  m.part('maitresse',A(0),{note:'couronne tournante, sur sa normale',normale:n.map(v=>+v.toFixed(4))});
  L([[1.3,15.6,'sombre'],[1.6,16.2,'bronze'],[3.6,16.2,'bronze'],[4.8,15,'bronze'],[5,13.4,'or'],[4.4,12.6,'sombre'],[4,12,'verre'],[5.6,9.6,'verre'],[6.4,7.4,'or'],[7,7.1,'or'],[6.9,6.2,'verre'],[7.4,4.4,'lum'],[8,2.6,'lum'],[8.3,.04]],32);
  for(let i=0;i<24;i++){const a=i/24*2*PI;m.bar(g(a,15.6,2.6),g(a,18.6,2.4),2.1/ST,2/SH,'bronze',{up:n});}m.part('body');}
 return m;};
