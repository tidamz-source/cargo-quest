// Outils partagés par les stations (bruit, anneaux fermés, couches posées, cadres extrudés)
import {lerp} from '/root/.claude/skills/synced/03c46fc0-728e-424f-8f6e-c27a20df1879_9745a3eb-d32b-4ed1-98ad-6c89de003a46/modelisation-3d-6-etapes/scripts/kit.mjs';
export {lerp};
export const aides=(m,graine=17)=>{
  let seed=graine;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const H=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;};
  const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return lerp(lerp(H(i,j),H(i+1,j),u),lerp(H(i,j+1),H(i+1,j+1),u),v);};
  const fbm=(x,z)=>(vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.3+vn(x*4.3+1,z*4.3+9)*.15);
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},
    crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const qb=(a,b,ton)=>m.box(a,b,0,ton),bx=(a,b,c,ton)=>m.box(a,b,c,ton);
  const quad=(T,a,b,c,d,ton)=>{T.push([a,b,c,ton],[a,c,d,ton]);};
  const sphereish=(poleA,R,poleB,tone)=>{const T=[],n=R[0].length;for(let i=0;i<n;i++){const j=(i+1)%n;T.push([poleA,R[0][j],R[0][i],tone(0,i,poleA)]);}
    for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,c=mul(add(add(R[r][i],R[r][j]),add(R[r+1][i],R[r+1][j])),.25),t=tone(r+1,i,c);T.push([R[r][i],R[r][j],R[r+1][j],t],[R[r][i],R[r+1][j],R[r+1][i],t]);}
    const L=R[R.length-1];for(let i=0;i<n;i++){const j=(i+1)%n;T.push([L[i],L[j],poleB,tone(R.length,i,poleB)]);}return m.solid(T,{ink:false});};
  const couche=(c,y0,contour,ep,{N=64,NS=14,lip=.06,drop=.45,ton=()=>'neige'}={})=>{const R=[];
    for(let k=1;k<=NS;k++){const s=k/NS,ring=[];for(let i=0;i<N;i++){const [ex,ez]=contour(i/N*2*Math.PI),x=c[0]+ex*s,z=c[1]+ez*s;ring.push([x,y0+ep(x,z,s),z]);}R.push(ring);}
    R.push(R[R.length-1].map(([x,y,z])=>{const dx=x-c[0],dz=z-c[1];return[c[0]+dx*(1+lip),y0-drop*.4+(y-y0)*.35,c[1]+dz*(1+lip)];}));
    R.push(R[R.length-1].map(([x,y,z])=>{const dx=x-c[0],dz=z-c[1];return[c[0]+dx/(1+lip)*.995,y0-drop,c[1]+dz/(1+lip)*.995];}));
    return sphereish([c[0],y0+ep(c[0],c[1],0),c[1]],R,[c[0],y0-drop,c[1]],(r,i,p)=>ton(p,r));};
  const rectC=(hx,hz)=>t=>{const dx=Math.sin(t),dz=-Math.cos(t),k=Math.min(hx/Math.abs(dx||1e-9),hz/Math.abs(dz||1e-9));return[dx*k,dz*k];};
  const extr=(O,I,z0,z1,ton)=>{const T=[],n=O.length;for(let i=0;i<n;i++){const j=(i+1)%n,o0=O[i],o1=O[j],i0=I[i],i1=I[j];
      quad(T,[o0[0],o0[1],z0],[o1[0],o1[1],z0],[i1[0],i1[1],z0],[i0[0],i0[1],z0],ton);quad(T,[i0[0],i0[1],z1],[i1[0],i1[1],z1],[o1[0],o1[1],z1],[o0[0],o0[1],z1],ton);
      quad(T,[o1[0],o1[1],z0],[o0[0],o0[1],z0],[o0[0],o0[1],z1],[o1[0],o1[1],z1],ton);quad(T,[i0[0],i0[1],z0],[i1[0],i1[1],z0],[i1[0],i1[1],z1],[i0[0],i0[1],z1],ton);}return m.solid(T,{ink:false});};
  const ring=(c,y,r,n=48)=>Array.from({length:n+1},(_,i)=>{const a=i/n*2*Math.PI;return[c[0]+Math.cos(a)*r,y,c[2]+Math.sin(a)*r];});
  // tore à section rectangulaire (anneau plat), dans le plan horizontal puis incliné autour de X
  const anneau=(c,r,w,h,ton,{n=64,tilt=0}={})=>{const ct=Math.cos(tilt),st=Math.sin(tilt),T=(x,y,z)=>[c[0]+x,c[1]+y*ct-z*st,c[2]+y*st+z*ct],R=[];
    const sec=[[r-w/2,-h/2],[r+w/2,-h/2],[r+w/2,h/2],[r-w/2,h/2]];
    for(let i=0;i<n;i++){const a=i/n*2*Math.PI;R.push(sec.map(([rr,yy])=>T(Math.cos(a)*rr,yy,Math.sin(a)*rr)));}
    const Tr=[];for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<4;k++){const l=(k+1)%4;quad(Tr,R[i][k],R[j][k],R[j][l],R[i][l],ton);}}return m.solid(Tr,{ink:false});};
  // roue dentée verticale : centre, axe (normale), rayon, épaisseur, dents
  const engrenage=(c,ax,r,e,nd,ton,tonD)=>{ax=nrm(ax);m.cyl(sub(c,mul(ax,e/2)),add(c,mul(ax,e/2)),r,Math.max(16,nd),ton,{b:.05});
    const u=nrm(crs(ax,Math.abs(ax[1])>.9?[1,0,0]:[0,1,0])),v=crs(ax,u);
    for(let i=0;i<nd;i++){const a=i/nd*2*Math.PI,d=add(mul(u,Math.cos(a)),mul(v,Math.sin(a))),p=add(c,mul(d,r+.25*r/4));m.cyl(sub(p,mul(ax,e/2)),add(p,mul(ax,e/2)),r*.09,4,ton);}
    m.cyl(sub(c,mul(ax,e*.9)),add(c,mul(ax,e*.9)),r*.25,12,tonD);for(let i=0;i<5;i++){const a=i/5*2*Math.PI,d=add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));m.cyl(add(c,add(mul(d,r*.55),mul(ax,e*.52))),add(c,add(mul(d,r*.55),mul(ax,e*.6))),r*.16,10,tonD);}};
  return{rnd,H,vn,fbm,sm,add,sub,mul,nrm,crs,mix,qb,bx,quad,sphereish,couche,rectC,extr,ring,anneau,engrenage,lerp};};
