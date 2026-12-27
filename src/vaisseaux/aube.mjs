import {Model,lerp,D,RC,C,TX,G} from './fab.mjs';
const PI=Math.PI;
export const def={id:'aube',nom:'AV-1 Aube',sous:'Paquebot · Chantiers d’Aval',lissage:38,
 tons:{coque:{tx:1},anneau:{tx:1},gris:{c:'#85878a',r:.45,m:.3},sombre:{c:'#33363b',r:.5,m:.7},void:{c:'#0b0c0f',r:.9},tuy:{c:'#74787f',r:.36,m:.85},glowE:{c:'#8fc4ff',e:3.4},chaud:{c:'#ffc37a',e:2.6},hublot:{c:'#1a1512',r:.12,m:.3},or:{c:'#c39a55',r:.28,m:.9}}};
export const ref={profil:{b:[62,462,436,642]},dessus:{b:[463,462,837,642],u0:650,vc:552},face:{b:[880,462,1052,642],fu:966,sy:552},arriere:{b:[1097,462,1269,642],fu:1183,sy:552}};
export const vues={h:{az:-138,el:14},b:{az:-42,el:22},c:{az:-165,el:12,z:.2,at:[0,.3,-6.6]},e:{az:-120,el:28,z:.3,at:[0,1.6,.6]},t:{az:-150,el:55}};
/* ---------- peinture ---------- */
const BL={c:'#dcdad4',r:.36,m:.05},LG='#8f8f8c',J={c:'#77787a',w:.35,h:.3},OR={c:'#c9a264',r:.3,m:.6,w:1.5},SA={c:'#d99583',r:.4,m:.05,w:2.4};
const hub=(x,y)=>[RC(x-2.3,y-3.1,x+2.3,y+3.1,{c:'#a9a7a2',r:.4,m:.5,rx:2.1}),RC(x-1.7,y-2.5,x+1.7,y+2.5,{c:'#ffcf94',e:'#b87a3c',r:.2,m:0,rx:1.6}),RC(x-1.7,y+.4,x+1.7,y+2.5,{c:'#c98a4e',e:'#6a3c14',r:.2,rx:1.2})];
/* développé continu du fuselage : u en long, a = angle x 35 depuis le dessus ; aucune couture sauf sous le ventre */
const SE=[[74,557.1,558.9,.9],[74.3,555.4,560.4,2.7],[75.2,552.6,562.2,5.6],[78,548.6,565,9.8],[80,546.2,567,13],[86,541.8,571,19],[90,539.2,573.1,21.8],[94,537,574.8,24],[98.6,534.4,576.5,26.4],[104,531.8,578.4,28.4],[116,526.4,581.6,31.8],[130,522.2,583.8,34],[145,520,584.8,35.2],[160,519,585,35.5],[210,519,585,35.5],[250,519,585,35.5],[310,519.5,585,35.5]],E0=2.15,RA=35;
const th=(u,vs)=>{let i=0;while(i<SE.length-2&&u>SE[i+1][0])i++;const A=SE[i],B=SE[i+1],f=Math.max(0,Math.min(1,(u-A[0])/(B[0]-A[0]))),t=lerp(A[1],B[1],f),b=lerp(A[2],B[2],f),c=((t+b)/2-vs)/((b-t)/2);let lo=0,hi=PI;for(let k=0;k<30;k++){const a=(lo+hi)/2,q=(Math.sin(a)**E0+Math.abs(Math.cos(a))**E0)**(-1/E0);Math.cos(a)*q>c?lo=a:hi=a;}return lo*RA;};
// nez étiré dans la texture (longueur réelle du galbe), pour un contour de verrière net
const UU=(()=>{const n=SE.findIndex(q=>q[0]===98.6),o=[];o[n]=98.6;for(let i=n-1;i>=0;i--)o[i]=o[i+1]-1.9*Math.hypot(SE[i+1][0]-SE[i][0],SE[i+1][3]-SE[i][3]);return u=>{if(u>=98.6)return u;let i=0;while(i<n-1&&u>SE[i+1][0])i++;return lerp(o[i],o[i+1],(u-SE[i][0])/(SE[i+1][0]-SE[i][0]));};})();
const seq=(a,b,n)=>[...Array(n+1)].map((_,i)=>lerp(a,b,i/n)),pl=P=>'M'+P.map(([u,v])=>[UU(u),v].map(v=>v.toFixed(3)).join(' ')).join('L'),bez=(a,b,c,d,n=18)=>seq(0,1,n).map(t=>[0,1].map(k=>(1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*d[k]));
const sur=P=>P.map(([u,v])=>[u,th(u,v)]);
// verrière d'un seul tenant : bord bas, pointe latérale, bord haut
const cote=[...seq(0,1,60).map(t=>77.95+43.05*t**2.6).map((u,i)=>[u,i?th(u,548.6):0]),...sur([[132.4,541.6],[129,537.4]]),...seq(127,102,16).map(u=>[u,th(u,537.4)]),...bez([102,th(102,537.4)],[99.2,th(102,537.4)*.8],[98.2,th(102,537.4)*.45],[98.2,0],8).slice(1)];
const verr=(k=1)=>pl([...cote,...cote.slice().reverse().map(([u,a])=>[u,-a])])+'Z';
const reflet=pl([[77.95,0],...seq(78.4,121,34).map(u=>[u,th(u,548.6)]),...seq(124,79.4,34).map(u=>[u,th(u,546.8-1.6*Math.sin((u-79.4)/44.6*PI))]),[79.2,0]])+'Z';
const deux=(...E)=>[...E,G('scale(1 -1)',...E)];
const vw=th(200,536),fus=[RC(0,-140,440,140,BL),
 ...deux(...[[160,th(200,519)-9,210,vw+7],[285,8,330,vw+16],[UU(95),64,140,84],[210,70,250,92],[330,34,372,58]].map(q=>RC(...q,{c:'#d2d0ca',r:.4,m:.07})),RC(0,82,440,140,{c:'#c9c8c4',r:.42,m:.08}),
  // rayures : une seule courbe échantillonnée sur la surface
  D(pl(sur([[96,558],[150,558],...bez([150,558],[185,558],[176,543],[214,543]).slice(1),...seq(222,310,6).map(u=>[u,543])]).concat([[340,th(310,543)-1],[372,th(310,543)-4],[398,th(310,543)-6]])),SA),D(pl(sur([[96,561.2],[156,561.2],...bez([156,561.2],[191,561.2],[184,546.4],[218,546.4]).slice(1),[300,546.4]])),OR),
  ...[...Array(9)].map((_,i)=>hub(167+i*8.8,vw)),...[...Array(5)].map((_,i)=>hub(292+i*8.8,vw)),
  D(`M160 ${vw-13}H248M279 ${vw-13}H330M160 82H248M279 82H398M100 82H110M210 ${vw+9}V82`,J),
  RC(292,48,305,63,{c:'#aeb0b1',r:.45,m:.3}),RC(292,48,305,63,J),RC(138,vw+1,146,vw+4.4,{c:'#9a9c9e',r:.4,m:.5}),RC(143,22,151,24.4,{c:'#a5a6a7',r:.4,m:.5}),RC(236,24,245,31,{c:'#b5b5b2',r:.4,m:.3}),
  D('M123 88L126 80H143V94',J),RC(168,75,173,76.6,{c:'#8b8c8d'}),RC(176,75,181,76.6,{c:'#8b8c8d'}),RC(340,36,345,37.6,{c:'#8b8c8d'})),
 // lignes de tôle circulaires, d'un seul trait
 ...[95,160,210,285,320,356].map(u=>D(`M${UU(u)} -140V140`,J)),
 // dessus : trappe, capot, prise d'air
 D('M160 -13H137C127 -13 121 -8 121 0C121 8 127 13 137 13H160',J),RC(147,-3.6,154,3.6,J),D('M323 -5L349 -4V4L323 5Z',{c:'#76797d',r:.45,m:.5}),D('M327 -3L346 -2.4V2.4L327 3Z',{c:'#4c5055',r:.5,m:.5}),
 // ventre : trappes
 ...[-1,1].map(s=>G(`translate(0 ${s*PI*RA})`,RC(108,-7,130,7,{c:'#b4b4b2',r:.45,m:.2}),RC(108,-7,130,7,J),RC(300,-11,320,11,{c:'#aeb0b1',r:.45,m:.3}),RC(300,-11,320,11,J))),
 // verrière
 D(verr(),{c:'#4b4c50',r:.4,m:.5,w:2.6}),D(verr(),{c:'#1d1a19',r:.06,m:.4,e:'#120a05'}),...deux(D(reflet,{c:'#6b4a30',e:'#2c190b',r:.08,m:.3,o:.55}),
  D(pl(sur(seq(0,1,8).map(t=>[lerp(103,110.5,t),lerp(549.4,536.8,t)]))),{c:'#4b4c50',r:.4,m:.5,w:1.7}),D(pl([[84.4,th(84.4,549.2)],[90,th(84.4,549.2)*.78],[99,th(102,537.4)*.62]]),{c:'#4b4c50',r:.4,m:.5,w:2.1})),D(verr(),{c:'#4b4c50',r:.4,m:.5,w:1.1}),
 // marquages, lus dans le bon sens de chaque côté
 ...[-1,1].map(s=>G(`translate(0 ${s*th(120,554)}) scale(1 ${s})`,TX(121,2.3,8.2,'AV-1 AUBE',{c:'#3d3d3f',r:.5,flip:s>0}))),...[-1,1].map(s=>G(`translate(0 ${s*th(145,568)}) scale(1 ${s})`,TX(143,1,3.1,'Chantiers d’Aval',{c:'#5c5a58',r:.5,flip:s>0})))];
const aile=[RC(720,480,815,625,{c:'#a8abad',r:.38,m:.5}),...[1,-1].map(s=>[D(`M757 ${552+s*39}H797V${552+s*51.5}H757Z`,{c:'#1c2c48',r:.16,m:.5}),D([763,769,775,781,787].map(x=>`M${x} ${552+s*39}V${552+s*51.5}`).join('')+`M757 ${552+s*45.2}H797`,{c:'#6d7f99',w:.3,r:.3,m:.6}),D(`M757 ${552+s*39}H797V${552+s*51.5}H757Z`,{c:'#e0ded8',w:.7,r:.4}),D(`M742 ${552+s*39}L757 ${552+s*51.5}`,J)])];
// un secteur de 45° de l'anneau : a = 0..64 (arc), b = 0..82 (développé du profil)
const PR=[[-13,79],[-10,83],[-6.5,83.6],[6.5,83.6],[10,83],[13,79],[13,72],[10.5,69.4],[-10.5,69.4],[-13,72]];
const dev=[0];for(let i=0;i<PR.length;i++){const p=PR[i],q=PR[(i+1)%PR.length];dev.push(dev[i]+Math.hypot(p[0]-q[0],p[1]-q[1]));}
const an=[RC(0,-2,64,90,{c:'#d9d7d1',r:.36,m:.05}),RC(0,dev[2],64,dev[3],{c:'#8c8f92',r:.42,m:.5}),
 RC(4,dev[2]+1.6,28,dev[3]-1.6,{c:'#aeb0b1',r:.4,m:.4,rx:1.6}),RC(36,dev[2]+1.6,60,dev[3]-1.6,{c:'#aeb0b1',r:.4,m:.4,rx:1.6}),RC(29.5,dev[2]+2.4,34.5,dev[3]-2.4,{c:'#55595e',r:.45,m:.6,rx:1}),
 ...[4,28,36,60].map(x=>RC(x-1.1,dev[1]+1,x+1.1,dev[1]+2.6,{c:'#ffcf94',e:'#ffb066',r:.3})),...[4,28,36,60].map(x=>RC(x-1.1,dev[3]+1,x+1.1,dev[3]+2.6,{c:'#ffcf94',e:'#ffb066',r:.3})),
 // flancs : bandeaux lumineux
 ...[[dev[5],dev[6]],[dev[9],dev[10]]].flatMap(([a,b])=>{const c=(a+b)/2;return[3,18.5,34,49.5].map(x=>[RC(x,c-1.9,x+12.5,c+1.9,{c:'#77797b',r:.4,m:.5,rx:1.8}),RC(x+1,c-1.1,x+11.5,c+1.1,{c:'#ffe0b4',e:'#ffc284',r:.3,rx:1.1})]);}),
 // face intérieure : hublots habités
 RC(0,dev[7]+2,64,dev[8]-2,{c:'#6f6a64',r:.5,m:.3}),...[...Array(12)].map((_,i)=>RC(1.4+i*5.33,dev[7]+4,4.6+i*5.33,dev[8]-4,{c:'#ffcd8f',e:'#f0a050',r:.3,rx:.6})),
 D(`M0 -2V90M64 -2V90M32 0V${dev[2]}`,J)];
def.tex={size:[2320,1880],lum:2.2,reg:{fus:{x:0,y:0,k:6.0,b:[Math.floor(UU(74))-1,-118,404,118],art:fus},aile:{x:0,y:1430,k:4.2,b:[718,498,813,606],art:aile},anneau:{x:500,y:1430,k:5.2,b:[0,0,64,82],art:an}}};
def.uv=(m,p,n,c,t)=>{const u=m.u0+(p[2]-m.zN)*m.s,vs=m.sy-p[1]*m.s,vt=m.vc-p[0]*m.s;if(t==='anneau'){const a0=Math.atan2(c[1],c[0]),k=Math.floor(a0/(PI/4)+1e-6),A=((Math.atan2(p[1],p[0])-k*PI/4+3*PI)%(2*PI)-PI)/(PI/4)*64;const f=q=>{const z=(q[2]-m.Z(263))*m.s,r=Math.hypot(q[0],q[1])*m.s;return[z,r];};
  const cz=f(c),pz=f(p);let bi=0,bd=1e9;for(let i=0;i<PR.length;i++){const P=PR[i],Q=PR[(i+1)%PR.length],d=[Q[0]-P[0],Q[1]-P[1]],l=Math.hypot(...d),h=Math.abs((cz[0]-P[0])*d[1]-(cz[1]-P[1])*d[0])/l,tt=((cz[0]-P[0])*d[0]+(cz[1]-P[1])*d[1])/l/l;if(tt>-.1&&tt<1.1&&h<bd){bd=h;bi=i;}}
  const P=PR[bi],Q=PR[(bi+1)%PR.length],l=Math.hypot(Q[0]-P[0],Q[1]-P[1]);return['anneau',Math.max(0,Math.min(64,A)),dev[bi]+((pz[0]-P[0])*(Q[0]-P[0])+(pz[1]-P[1])*(Q[1]-P[1]))/l];}
 if(t==='aile')return['aile',u+401,vt];
 const g=q=>TH.get(q.map(v=>Math.round(v*1e4)).join())??0;let a=g(p);const T3=n.t?n.t.map(g):[a];if(Math.max(...T3)-Math.min(...T3)>PI&&a<0)a+=2*PI;return['fus',UU(u),a*RA];};
const TH=new Map();
def.tons.aile={tx:1};
/* ---------- volumes ---------- */
export default()=>{const m=new Model({s:350/17,u0:249,vc:552,sy:552}),s=m.s,Y=v=>m.Y(v),Z=u=>m.Z(u),P=(x,v,u)=>[x/s,Y(v),Z(u)];
 // fuselage : sections rondes qui deviennent un triangle arrondi à l'arrière
 const tri=(x,y)=>{const V=[[0,529.5],[19.5,560.5],[-19.5,560.5]];let d=1e9,ins=1;for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3],e=[b[0]-a[0],b[1]-a[1]],q=[x-a[0],y-a[1]],t=Math.max(0,Math.min(1,(q[0]*e[0]+q[1]*e[1])/(e[0]**2+e[1]**2)));d=Math.min(d,Math.hypot(q[0]-e[0]*t,q[1]-e[1]*t));if(e[0]*q[1]-e[1]*q[0]<0)ins=0;}return(ins?-d:d)-19.5;};
 const rT=a=>{let lo=5,hi=60;for(let i=0;i<30;i++){const r=(lo+hi)/2;tri(Math.sin(a)*r,551.5-Math.cos(a)*r)<0?lo=r:hi=r;}return lo;};
 const N=19,sec=([u,t,b,w],k=0)=>[u,...Array.from({length:N},(_,j)=>{const a=(j+.5)/N*PI,S=Math.sin(a),K=Math.cos(a),q=(Math.abs(S)**E0+Math.abs(K)**E0)**(-1/E0),cy=(t+b)/2,x=S*q*w,y=cy-K*q*(b-t)/2,r=rT(a),X=lerp(x,S*r,k),V=lerp(y,551.5-K*r,k);for(const s of[1,-1])TH.set([s*X/m.s,m.Y(V),m.Z(u)].map(v=>Math.round(v*1e4)).join(),s*a);return[552-X,V];})];
 m.hull([...SE.map(q=>sec(q)),sec([326,518.5,584.5,35.5],.22),sec([340,516,583.5,35.5],.62),sec([352,512,582,35.5],.92),sec([362,510,580,35.5],1),sec([400,510,580,35.5],1)],'coque',{capA:'coqueU',capB:'sombre'});
 // collerette moteur
 const col=(u,k)=>Array.from({length:24},(_,j)=>{const a=(j+.5)/24*2*PI,r=rT(a>PI?2*PI-a:a)*k;return P(Math.sin(a)*r,551.5-Math.cos(a)*r,u);});
 m.loft([col(399,.99),col(400.5,1.035),col(404,1.035),col(405,.985),col(410,.97),col(411,.9)],i=>i<3?'coqueU':'gris');
 m.jet(0,531,12.6,406,424,'tuy',{n:16});m.jet(18.6,560,12.6,406,424,'tuy',{n:16});
 // réservoirs d'épaule, fuseau ventral, hanches
 const fus=(x,v,L,o)=>m.lathe(P(x,v,0),P(x,v,1),L.map(([u,r,t])=>[u,r/s,t]),o.n||12,'coqueU',{sym:x?1:0,...o});
 fus(24,531,[[337,.4],[341,3],[347,5.4],[356,7.4],[364,8],[383,8],[384,7.2,'sombre'],[387,7.2,'sombre'],[388,8,'gris'],[393,7,'gris'],[394,5,'void'],[391,3,'void']],{n:12});
 fus(0,580.5,[[333,.4],[338,3],[346,5.4],[356,7],[388,7.4],[391,6.4,'sombre'],[394,5,'sombre']],{n:12});
 const ell=(u,x,v,rx,ry,n=12)=>Array.from({length:n},(_,j)=>{const a=j/n*2*PI;return P(x+Math.cos(a)*rx,v+Math.sin(a)*ry,u);});
 m.loft([[309,.6,.8],[314,3.2,5],[325,5.6,9.5],[342,8,14],[362,9,16.6],[398,9,16.6],[404,7,14]].map(([u,a,b])=>ell(u,31.5+a*.12,558,a,b)),'coqueU',{sym:1,capB:'sombre'});
 // ailes solaires
 m.slab([[321,33],[346,54],[404.5,54],[406,36]],(u,x,h)=>{const p=P(x,556.5,u);p[1]+=h;return p;},(u,x)=>lerp(2.3,1,(x-33)/21)/s,.05,'aile');
 // moyeu et selles
 for(const [v,d,A,B,w] of[[519,1,226,313,13],[585,-1,235,300,12]])for(const [u0,u1] of[[A,249],[B,277.4]]){const e=Math.sign(u1-u0);
  m.loft([[0,-6,.4],[3,-1.5,.62],[7,2.4,.84],[12,4.6,.97],[17,5.2,1],[Math.abs(u1-u0),5.2,1]].map(([q,h,k])=>[[w*k,-10],[w*k,h-1.8],[w*k-1.8,h],[1.8-w*k,h],[-w*k,h-1.8],[-w*k,-10]].map(([x,y])=>P(x,v-d*y,u0+e*q))),'coqueU',{capB:'gris'});}
 // anneau d'habitat
 const na=64,R=[];for(let i=0;i<=na;i++){const a=i/na*2*PI;R.push(PR.map(([z,r])=>[Math.cos(a)*r/s,Math.sin(a)*r/s,Z(263.2)+z/s]));}m.part('anneau',[0,0,Z(263.2)],{note:'anneau tournant (axe Z)'});
 m.lathe([0,0,Z(0)],[0,0,Z(1)],[[251,34.6,'gris'],[251,37.4,'gris'],[252.6,38.9,'coqueU'],[258,38.9,'gris'],[258.6,38.2,'gris'],[267.8,38.2,'gris'],[268.4,38.9,'coqueU'],[273.8,38.9,'gris'],[275.4,37.4,'gris'],[275.4,34.6,'gris']].map(([t,q,k])=>[t,q/s,k]),48,'gris',{capA:null,capB:null});m.loft(R,'anneau',{capA:null,capB:null});
 // rayons
 for(let k=0;k<8;k++){const a=k*PI/4,d=[Math.cos(a),Math.sin(a)],e=[-d[1],d[0]];const q=(r,w,l)=>[[w,l-1],[w-.7,l],[.7-w,l],[-w,l-1],[-w,1-l],[.7-w,-l],[w-.7,-l],[w,1-l]].map(([x,z])=>[(d[0]*r+e[0]*x)/s,(d[1]*r+e[1]*x)/s,Z(263.2)+z/s]);
  m.loft([q(37,6,8.6),q(42,5.4,8),q(43,3.4,6),q(48,2.4,4),q(62,2.1,3.4),q(66,3,5),q(67,4.4,7),q(71,4.4,7)],i=>i<2||i>4?'gris':'coqueU');}
 m.part('body');
 // sas latéraux : bulbe et grand hublot annulaire
 m.loft([[182,.6,1],[187,2.6,4.6],[196,4.4,8.4],[208,6.2,11.4],[222,7.4,13],[233,6.4,11.6],[240,3.6,7],[243,.8,2]].map(([u,a,b])=>ell(u,33.4,560,a,b,14)),'coqueU',{sym:1});
 m.lathe([38/s,Y(560),Z(224)],[43/s,Y(560),Z(224)],[[0,11.6/s,'gris'],[.55,11.2/s,'gris'],[.75,10.2/s,'gris'],[.7,9.2/s,'chaud'],[.7,7.6/s,'gris'],[.95,6.8/s,'gris'],[.95,5.4/s,'sombre'],[.7,4.8/s,'gris'],[.8,.02,'gris']],20,'gris',{sym:1});
 return m;};
def.tons.coqueU={c:'#dcdad4',r:.36,m:.05};
