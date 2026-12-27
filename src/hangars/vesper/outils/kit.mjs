// Outils de modélisation purs (sans dépendance). Repère : avant vers -Z, haut +Y, 1 unité = 1 m conseillé. Guide : references/kit.md
// Les points se donnent en pixels de la planche : u (longueur), vt (vue de dessus), vs (profil).
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1));
export const lerp=(a,b,t)=>a+(b-a)*t;const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const nrm=t=>norm(cross(sub(t[1],t[0]),sub(t[2],t[0])));
const mir=p=>[-p[0],p[1],p[2]],mirT=T=>T.map(([a,b,c,k])=>[mir(a),mir(c),mir(b),k]);
const orient=T=>{let v=0,o=[0,0,0];for(const t of T)for(let i=0;i<3;i++)o=add(o,t[i]);o=mul(o,1/(T.length*3||1));for(const [a,b,c] of T)v+=dot(sub(a,o),cross(sub(b,o),sub(c,o)));return v<0?T.map(([a,b,c,k])=>[a,c,b,k]):T;};
const ccw=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1];},0)>0;
const conv=P=>{const s=ccw(P)?1:-1;return P.every((p,i)=>{const q=P[(i+1)%P.length],r=P[(i+2)%P.length];return s*((q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0]))> -1e-11;});};
const ears=P=>{P=ccw(P)?P.slice():P.slice().reverse();const o=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(P.length>3&&g++<200){for(let i=0;i<P.length;i++){const n=P.length,a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];if(cr(a,b,c)<=1e-14)continue;if(P.some(p=>p!==a&&p!==b&&p!==c&&cr(a,b,p)>=0&&cr(b,c,p)>=0&&cr(c,a,p)>=0))continue;o.push([a,b,c]);P.splice(i,1);break;}}o.push(P);return o;};
const clip=(P,f)=>{const o=[];P.forEach((p,j)=>{const q=P[(j+1)%P.length],a=f(p),b=f(q);if(a>=0)o.push(p);if(a*b<0)o.push(mix(p,q,a/(a-b)));});return o;};
const VIEW={T:[0,2,1,1],B:[0,2,1,-1],P:[2,1,0,-1],Q:[2,1,0,1],F:[0,1,2,-1],R:[0,1,2,1]}; // [U,V,profondeur,sens]
export class Model{
  constructor(c){Object.assign(this,{dir:1,zN:0,eps:1},c);this.parts={};this.part('body');this.decals=[];this.texts=[];this.engines=[];this.meta={};}
  // conversions pixel -> monde
  Z(u){return this.zN+(u-this.u0)/this.s*this.dir;} X(v){return (this.vc-v)/this.s*this.dir;} Y(v){return (this.sy-v)/this.s;} L(px){return px/this.s;}
  W(u,vt,vs){return[this.X(vt),this.Y(vs),this.Z(u)];}
  part(n,piv,meta){this.cur=this.parts[n]??={g:{},l:[],piv:piv||[0,0,0],meta:meta||{}};return this;}
  push(T,plus=''){for(const [a,b,c,k] of T)(this.cur.g[k+plus]??=[]).push(a,b,c);}
  edges(T,ang=22){const m=new Map(),K=p=>p.map(v=>Math.round(v*2e4)).join();for(const t of T){const n=nrm(t);if(!isFinite(n[0]))continue;for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],x=K(a),y=K(b);if(x===y)continue;const k=x<y?x+'|'+y:y+'|'+x;(m.get(k)??m.set(k,[a,b,[]]).get(k))[2].push(n);}}
    const c=Math.cos(ang*Math.PI/180);for(const [a,b,N] of m.values())if(N.length===1||dot(N[0],N[1])<c)this.cur.l.push(a,b);}
  solid(T,o={}){T=orient(T.filter(t=>len(cross(sub(t[1],t[0]),sub(t[2],t[0])))>1e-13));if(o.inv)T=T.map(([a,b,c,k])=>[a,c,b,k]);if(o.sym)T=[...T,...mirT(T)];this.push(T,o.plus?'+':'');if(o.ink!==false)this.edges(T,o.ang);return T;}
  /* ---------- volumes ---------- */
  rings(R,tone,o={}){const T=[],n=R[0].length,tf=typeof tone==='function'?tone:()=>tone;
    for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const m=(j+1)%n,A=R[i],B=R[i+1],half=o.symm&&j>=n/2,jj=half?n-2-j:j,k=tf(i,o.symm?jj:j,half);
      if(half){T.push([A[j],A[m],B[j],k],[A[m],B[m],B[j],k]);}else T.push([A[j],A[m],B[m],k],[A[j],B[m],B[j],k]);}
    const cap=(P,inv,k)=>{for(let j=1;j<n-1;j++)T.push(inv?[P[0],P[j+1],P[j],k]:[P[0],P[j],P[j+1],k]);};
    if(o.capA!==null)cap(R[0],true,o.capA||tf(0,0));if(o.capB!==null)cap(R[R.length-1],false,o.capB||tf(R.length-2,0));return T;}
  // coque symétrique : sections [u, [vt,vs], [vt,vs], …] du haut vers le bas
  hull(S,tone,o={}){const R=S.map(([u,...p])=>{const h=p.map(([vt,vs,du=0])=>this.W(u+du,vt,vs)).map(q=>[Math.abs(q[0]),q[1],q[2]]);return[...h,...h.slice().reverse().map(mir)];});return this.solid(this.rings(R,tone,{symm:1,...o}),o);}
  // corps latéral, dupliqué en miroir
  pod(S,tone,o={}){return this.solid(this.rings(S.map(([u,...p])=>p.map(([vt,vs,du=0])=>this.W(u+du,vt,vs))),tone,o),{sym:1,...o});}
  loft(R,tone,o={}){return this.solid(this.rings(R,tone,o),o);}
  // pavé à arêtes chanfreinées, coordonnées monde, axe long ax
  box(a,b,c,tone,o={}){const ax=o.ax??2,[i,j]=[0,1,2].filter(q=>q!==ax),mn=a.map((v,k)=>Math.min(v,b[k])),mx=a.map((v,k)=>Math.max(v,b[k]));c=Math.min(c,(mx[i]-mn[i])*.45,(mx[j]-mn[j])*.45,(mx[ax]-mn[ax])*.45);const e=o.e??c*.6;
    const rg=(t,k)=>[[mx[i]-k,mn[j]+c],[mx[i]-k,mx[j]-c],[mx[i]-c,mx[j]-k],[mn[i]+c,mx[j]-k],[mn[i]+k,mx[j]-c],[mn[i]+k,mn[j]+c],[mn[i]+c,mn[j]+k],[mx[i]-c,mn[j]+k]].map(([p,q])=>{const r=[0,0,0];r[i]=p;r[j]=q;r[ax]=t;return r;});
    return this.solid(this.rings(e>0?[rg(mn[ax],e),rg(mn[ax]+e,0),rg(mx[ax]-e,0),rg(mx[ax],e)]:[rg(mn[ax],0),rg(mx[ax],0)],tone),o);}
  // pavé en pixels : u0,u1, vt0,vt1, vs0,vs1
  bx(u0,u1,t0,t1,s0,s1,c,tone,o={}){return this.box(this.W(u0,t0,s0),this.W(u1,t1,s1),this.L(c),tone,o);}
  frame(d,hint){d=norm(d);const h=hint||(Math.abs(d[1])>.9?[1,0,0]:[0,1,0]),x=norm(cross(h,d));return[x,cross(d,x),d];}
  // solide de révolution : profil [t, rayon, ton] le long de p0->p1
  lathe(p0,p1,prof,n,tone,o={}){const [x,y]=this.frame(sub(p1,p0),o.up),R=prof.map(([t,r])=>Array.from({length:n},(_,i)=>{const a=(i+(o.ph??.5))/n*2*Math.PI;return add(mix(p0,p1,t),add(mul(x,Math.cos(a)*r),mul(y,Math.sin(a)*r)));}));
    return this.solid(this.rings(R,(i)=>prof[i][2]||tone,{capA:o.capA,capB:o.capB||prof[prof.length-1][2]}),o);}
  cyl(p0,p1,r,n,tone,o={}){const L=len(sub(p1,p0)),b=Math.min((o.b??r*.18)/L,.4),k=r-(o.b??r*.18);return this.lathe(p0,p1,[[0,k],[b,r],[1-b,o.r1??r],[1,(o.r1??r)-(r-k)]],n,tone,o);}
  bar(a,b,w,h,tone,o={}){const [x,y]=this.frame(sub(b,a),o.up),P=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>add(p,add(mul(x,i*w/2),mul(y,j*h/2))));return this.solid(this.rings([P(a),P(b)],tone),{ang:30,...o});}
  truss(a,b,s,n,tone,o={}){const [x,y]=this.frame(sub(b,a),o.up),c=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>add(mul(x,i*s/2),mul(y,j*s/2))),q={ink:false,...o};q.plus=1;const w=o.w||s*.13;
    for(const k of c)this.bar(add(a,k),add(b,k),w,w,tone,{...q,ink:true});for(let i=0;i<n;i++)for(let k=0;k<4;k++){const A=mix(a,b,i/n),B=mix(a,b,(i+1)/n);this.bar(add(A,c[(k+i)%2?k:(k+1)%4]),add(B,c[(k+i)%2?(k+1)%4:k]),w*.7,w*.7,tone,q);this.bar(add(B,c[k]),add(B,c[(k+1)%4]),w*.7,w*.7,tone,q);}}
  dish(p,d,r,tone,o={}){d=norm(d);const q=add(p,mul(d,r));this.lathe(p,q,[[-.12,r*.16,'dark'],[0,r*.2],[.12,r*.62],[.34,r],[.37,r*.97],[.17,r*.6],[.08,r*.1]],o.n||10,tone,{sym:o.sym,ang:18});this.bar(add(p,mul(d,r*.08)),add(p,mul(d,r*.95)),r*.06,r*.06,'metal',{sym:o.sym});}
  // plaque convexe (aile, dérive) : contour 2D, map(a,b,h), demi-épaisseur th(a,b)
  slab(O,map,th,ch,tone,o={}){const c=[0,1].map(k=>O.reduce((s,p)=>s+p[k],0)/O.length),lay=(k,h)=>O.map(p=>{const q=[lerp(p[0],c[0],k),lerp(p[1],c[1],k)];return map(q[0],q[1],h*th(q[0],q[1]));});return this.solid(this.rings([lay(ch,-1),lay(0,-.25),lay(0,.25),lay(ch,1)],tone),{sym:1,...o});}
  // aile vue de dessus : contour px (u,vt), profil vs = fonction de vt
  wing(O,vs,th,tone,o={}){return this.slab(O,(u,v,h)=>{const p=this.W(u,v,vs(v,u));p[1]+=h;return p;},(u,v)=>this.L(typeof th==='function'?th(v):th),.06,tone,o);}
  // dérive vue de profil : contour px (u,vs), écart latéral vt = fonction de vs
  fin(O,vt,th,tone,o={}){return this.slab(O,(u,s,h)=>{const p=this.W(u,vt(s),s);p[0]+=h;return p;},()=>this.L(th),.07,tone,o);}
  // nacelle à prise d'air : contour de lèvre [vt,vs,u], profil arrière [[u,[vt,vs]…]…]
  intake(lip,S,tone,o={}){const W=q=>this.W(q[2],q[0],q[1]),A=lip.map(W),c=mul(A.reduce(add),1/A.length),ins=(k,dz)=>A.map(p=>{const q=mix(p,c,k);q[2]=p[2]+dz*this.dir;return q;}),d=this.L(o.depth||60),lt=o.lip||tone,kk=o.k||.15;
    const R=[ins(.34,d),ins(.26,d*.3),ins(kk,this.L(2)),ins(0,0),...(o.band?[ins(0,this.L(o.band))]:[]),...S.map(([u,...p])=>p.map(([vt,vs,du=0])=>this.W(u+du,vt,vs)))];
    return this.solid(this.rings(R,(i,j)=>{if(i<2)return'void';if(i===2||(o.band&&i===3))return lt;return typeof tone==='function'?tone(i-(o.band?5:4),j):tone;},{capA:'void'}),{sym:1,...o});}
  // propulseur rectangulaire : boîte vt/vs, u0 -> u1, avec tuyère creuse et lueur
  thruster(t0,t1,s0,s1,u0,u1,o={}){const a=this.W(u0,t0,s0),b=this.W(u1,t1,s1),x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),z0=a[2],z1=b[2],H=y1-y0,W=x1-x0,m=Math.min(H,W);
    const O=(k,z)=>{const c=m*.2,X0=x0+k*m,X1=x1-k*m,Y0=y0+k*m,Y1=y1-k*m;return[[X1,Y0+c],[X1,Y1-c],[X1-c,Y1],[X0+c,Y1],[X0,Y1-c],[X0,Y0+c],[X0+c,Y0],[X1-c,Y0]].map(p=>[...p,z]);},l=(t)=>lerp(z0,z1,t),t=o.tone||'dark';
    const T=this.solid(this.rings([O(0,z0),O(0,l(.3)),O(.05,l(.34)),O(.05,l(.42)),O(.02,l(.46)),O(.06,z1),O(.13,z1),O(.17,l(.93)),O(.28,l(.45))],(i)=>i<6?t:i===6?'void':'glowE',{capB:'glowE'}),{sym:o.sym??1});
    if(o.vanes!==0)for(let i=1;i<=(o.vanes||2);i++){const y=lerp(y0,y1,i/((o.vanes||2)+1));this.box([x0+m*.2,y-H*.02,l(.62)],[x1-m*.2,y+H*.02,l(.86)],0,'dark',{sym:o.sym??1,e:0,ink:false});}
    const e={p:[(x0+x1)/2,(y0+y1)/2,z1],w:W*.72,h:H*.72};this.engines.push(e);if(o.sym!==0)this.engines.push({...e,p:mir(e.p)});return T;}
  // sections symétriques en demi-largeurs : [u, [demi,vs], …]
  half(R){return R.map(([u,...p])=>[u,...p.map(([h,v,d])=>[this.vc-h,v,d||0])]);}
  // patin d'atterrissage (paire) : u, demi-largeur, haut, sol, demi-longueur
  skid(u,h,t,b,l,o={}){const p=(U,X,V,s)=>[s*X/this.s,this.Y(V),this.Z(U)],w=o.w||l*.28,e=b-t;for(const s of[1,-1]){this.bar(p(u+l*.35,h-w*.6,t,s),p(u-l*.1,h,b-e*.2,s),this.L(l*.26),this.L(l*.26),'dark');this.bar(p(u-l*.4,h-w*.5,t,s),p(u+l*.05,h,b-e*.2,s),this.L(l*.18),this.L(l*.18),'metal');
    this.loft([[u-l,b-e*.24,b-e*.1],[u-l*.75,b-e*.16,b],[u+l*.75,b-e*.16,b],[u+l,b-e*.24,b-e*.1]].map(([U,a,d])=>[[h-w/2,a],[h-w/2,d],[h+w/2,d],[h+w/2,a]].map(([X,V])=>p(U,X,V,s))),o.tone||'dark');}}
  // réacteur rond : demi-écart, hauteur, rayon, u0 -> u1
  jet(h,v,r,u0,u1,tone='dark',o={}){const X=h/this.s,A=[X,this.Y(v),this.Z(u0)],B=[X,this.Y(v),this.Z(u1)],R=this.L(r),n=o.n||16;this.lathe(A,B,[[0,R*.93],[.08,R],[.55,R],[.6,R*.94],[.66,R*.97],[1,R*.88],[1,R*.76,'void'],[.6,R*.66,'glowE'],[.59,R*.1,'glowE']],n,tone,{sym:h?1:0,ang:30});
    if(o.ribs!==0)for(let i=0;i<n;i+=2){const a=(i+.5)/n*6.2832,q=t=>[X+Math.cos(a)*R*(1.0-(t>.6?(t-.6)*.2:0)),A[1]+Math.sin(a)*R*(1.0-(t>.6?(t-.6)*.2:0)),lerp(A[2],B[2],t)];this.bar(q(.64),q(.97),R*.09,R*.09,tone,{sym:h?1:0,ink:false});}
    const e={p:[X,A[1],B[2]],w:R*1.3,h:R*1.3};this.engines.push(e);if(h)this.engines.push({...e,p:mir(e.p)});}
  // dérive inclinée animée (paire)
  tail(O,vt,th,tone,det,o={}){const c=O.reduce((a,p)=>[a[0]+p[0]/O.length,a[1]+p[1]/O.length],[0,0]),vb=Math.max(...O.map(p=>p[1])),v0=vt(vb);for(const s of[1,-1]){this.part(s>0?'finR':'finL',[s*Math.abs(this.X(v0)),this.Y(vb),this.Z(c[0])],{fin:s});const f=this.slab(O,(u,v,q)=>{const p=this.W(u,vt(v),v);p[0]=(Math.abs(p[0])+q)*s;return p;},()=>this.L(th),.07,tone,{sym:0});if(det)det(f,s);}this.part('body');}
  /* ---------- détails posés sur une surface ---------- */
  poly(V,P){return P.map(([u,v])=>V==='T'||V==='B'?[this.X(v),this.Z(u)]:V==='P'||V==='Q'||V==='S'?[this.Z(u),this.Y(v)]:[(this.fu-u)/this.fs,(this.fy-v)/(this.fsy||this.fs)]);}
  // vues : T dessus, B dessous, S flancs (les deux), P bâbord, Q tribord, F face, R arrière
  dirs(V,P,o){const Q=this.poly(V,P);if(V==='S')return o.one?[['P',Q]]:[['P',Q],['Q',Q]];if(o.one||V==='P'||V==='Q')return[[V,Q]];const m=Q.map(p=>[-p[0],p[1]]);const cen=Q.every(p=>Q.some(q=>Math.abs(p[0]+q[0])<this.L(1)&&Math.abs(p[1]-q[1])<this.L(1)));return cen?[[V,Q]]:[[V,Q],[V,m]];}
  project(H,V,Q,o){if(!conv(Q))return ears(Q).flatMap(q=>this.project(H,V,q,o));const [U,W,K,sd]=VIEW[V],P0=ccw(Q)?Q:Q.slice().reverse(),out=[],min=o.min??.3;
    for(const t of H){const n=nrm(t);if(n[K]*sd<min)continue;if(o.from!=null&&Math.min(t[0][K]*sd,t[1][K]*sd,t[2][K]*sd)<o.from)continue;let P=[t[0],t[1],t[2]];
      for(let i=0;i<P0.length&&P.length;i++){const a=P0[i],b=P0[(i+1)%P0.length];P=clip(P,p=>(b[0]-a[0])*(p[W]-a[1])-(b[1]-a[1])*(p[U]-a[0]));}
      if(P.length>2)out.push(P);}return out;}
  plate(H,V,P,tone,o={}){const h=this.L(o.h??1.2)*(this.hk||1),key=p=>p.map(v=>Math.round(v*3e4)).join(),all=[];
    for(const [vw,Q] of this.dirs(V,P,o)){const [,,K,sd]=VIEW[vw],up=(p,d)=>{const q=p.slice();q[K]+=d*sd;return q;},E=new Map(),T=[];
      for(let R of this.project(H,vw,Q,o)){R=R.filter((p,i)=>key(p)!==key(R[(i+1)%R.length]));if(R.length<3)continue;for(let i=1;i<R.length-1;i++)T.push([up(R[0],h),up(R[i],h),up(R[i+1],h),tone]);
        R.forEach((p,i)=>{const q=R[(i+1)%R.length],bk=key(q)+'|'+key(p);E.has(bk)?E.delete(bk):E.set(key(p)+'|'+key(q),[p,q]);});}
      const d=this.L(1)*(this.hk||1);for(const [a,b] of E.values()){T.push([up(a,-d),up(b,-d),up(b,h),tone],[up(a,-d),up(b,h),up(a,h),tone]);if(o.ink!==false)this.cur.l.push(up(a,h+d*.12),up(b,h+d*.12));}
      this.push(T,'+');all.push(...T);}return all;}
  seam(H,V,P,o={}){for(const [vw,Q] of this.dirs(V,P,{...o,one:o.one})){const [U,W,K,sd]=VIEW[vw],h=this.L(o.h??.5)*(this.hk||1)*sd;for(const t0 of H){const n=nrm(t0);if(n[K]*sd<(o.min??.3))continue;const f2=t0.slice(0,3).map(p=>[p[U],p[W]]),t=ccw(f2)?t0:[t0[0],t0[2],t0[1]];
      for(let s=0;s<Q.length-1;s++){let a=Q[s],b=Q[s+1],x=0,y=1;for(let i=0;i<3;i++){const p=t[i],q=t[(i+1)%3],f=m=>(q[U]-p[U])*(m[1]-p[W])-(q[W]-p[W])*(m[0]-p[U]),fa=f(a),fb=f(b);if(fa<0&&fb<0)y=-1;else if(fa<0)x=Math.max(x,fa/(fa-fb));else if(fb<0)y=Math.min(y,fa/(fa-fb));}
        if(y-x<1e-4)continue;const [p,q,w]=t,den=(q[U]-p[U])*(w[W]-p[W])-(w[U]-p[U])*(q[W]-p[W]);for(const k of[x,y]){const u=lerp(a[0],b[0],k),v=lerp(a[1],b[1],k),l1=((u-p[U])*(w[W]-p[W])-(w[U]-p[U])*(v-p[W]))/den,l2=((q[U]-p[U])*(v-p[W])-(u-p[U])*(q[W]-p[W]))/den,r=[0,0,0];r[U]=u;r[W]=v;r[K]=p[K]+l1*(q[K]-p[K])+l2*(w[K]-p[K])+h;(this.cur.j??=[]).push(r);}}}}}
  rect(a,b,c,d){return[[a,b],[c,b],[c,d],[a,d]];}
  line(H,V,P,w,tone,o={}){for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],e=o.ext?[(b[0]-a[0])/l*w*.3,(b[1]-a[1])/l*w*.3]:[0,0];this.plate(H,V,[[a[0]+n[0]-e[0],a[1]+n[1]-e[1]],[b[0]+n[0]+e[0],b[1]+n[1]+e[1]],[b[0]-n[0]+e[0],b[1]-n[1]+e[1]],[a[0]-n[0]-e[0],a[1]-n[1]-e[1]]],tone,{h:1.6,ink:false,...o});}}
  // hachures de danger dans un polygone convexe
  hazard(H,V,P,w,tone,o={}){const f=(p)=>p[0]+p[1]*(o.k??1),lo=Math.min(...P.map(f)),hi=Math.max(...P.map(f));for(let a=lo+w*.3;a<hi;a+=w*2){const Q=clip(clip(P,p=>f(p)-a),p=>a+w-f(p));if(Q.length>2)this.plate(H,V,Q,tone,{h:2,ink:false,...o});}}
  // vitre : cadre, verre et reflets
  glass(H,V,P,o={}){const c=[0,1].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length),big=P.map(p=>{const d=Math.hypot(p[0]-c[0],p[1]-c[1]);return[c[0]+(p[0]-c[0])*(1+(o.f??4)/d),c[1]+(p[1]-c[1])*(1+(o.f??4)/d)];});const hh=o.h??1.8;if(o.f!==0)this.plate(H,V,big,o.frame||'dark',{...o,h:hh-.7});this.plate(H,V,P,o.tone||'glass',{...o,h:hh});
    if(V==='T'&&this.dirs(V,P,o).length===1)o={...o,one:1};const f=p=>p[0]+p[1]*.7,lo=Math.min(...P.map(f)),hi=Math.max(...P.map(f));for(const [a,b] of o.st||[[.28,.44],[.5,.57]])for(const E of conv(P)?[P]:ears(P)){const Q=clip(clip(E,p=>f(p)-lerp(lo,hi,a)),p=>lerp(lo,hi,b)-f(p));if(Q.length>2)this.plate(H,V,Q,o.streak||'streak',{...o,h:hh+.6,ink:false});}}
  slot(H,V,a,b,c,d,o={}){const R=this.rect(a,b,c,d);if(o.fr!==0)this.plate(H,V,this.rect(a-2,b-2,c+2,d+2),o.fr||'mid',{...o,h:(o.h??1.9)-.7});this.plate(H,V,R,o.tone||'void',{h:1.9,ink:false,...o});}
  louver(H,V,a,b,c,d,n,o={}){this.plate(H,V,this.rect(a,b,c,d),'void',{...o,h:(o.h??2.2)-1.2});const v=o.v;for(let i=0;i<n;i++){const t=(i+.25)/n,w=.5/n;this.plate(H,V,v?this.rect(a,lerp(b,d,t),c,lerp(b,d,t+w)):this.rect(lerp(a,c,t),b,lerp(a,c,t+w),d),o.tone||'mid',{h:2.2,ink:false,...o});}}
  text(H,V,a,b,c,d,s,col='#1c2026',o={}){let r=this.texts.findIndex(t=>t[0]===s&&t[1]===col);if(r<0)r=this.texts.push([s,col])-1;const P=this.rect(a,b,c,d);
    this.dirs(V,P,o).forEach(([vw,Q],i)=>{const [U,W,K,sd]=VIEW[vw],p0=[Math.min(...Q.map(q=>q[0])),Math.min(...Q.map(q=>q[1]))],p1=[Math.max(...Q.map(q=>q[0])),Math.max(...Q.map(q=>q[1]))];
      for(const R of this.project(H,vw,Q,o))for(let k=1;k<R.length-1;k++)for(const p of[R[0],R[k],R[k+1]]){const fu=(p[U]-p0[0])/(p1[0]-p0[0]),fv=(p[W]-p0[1])/(p1[1]-p0[1]);let x,y;
        if(vw==='P'||vw==='Q'){x=vw==='P'?fu:1-fu;y=fv;}else if(vw==='T'){x=o.rot?fu:fv;y=o.rot?1-fv:fu;if(this.dir<0){x=1-x;y=1-y;}}else{x=1-fu;y=fv;}
        const q=p.slice();q[K]+=this.L(o.h??2.4)*(this.hk||1)*sd;this.decals.push([q,[x,y],r]);}});}
  crate(u0,u1,t0,t1,s0,s1,tone,n,o={}){const h=this.bx(u0+2,u1-2,t0+1,t1-1,s0+1,s1,1.5,tone,{e:0});for(let i=1;i<n;i++){const u=lerp(u0+3,u1-3,i/n);this.seam(h,'T',[[u,t0+6],[u,t1-6]],{one:1});this.seam(h,'S',[[u,s0+7],[u,s1-6]],{min:.8});}
    this.seam(h,'T',this.rect(u0+7,t0+6,u1-7,t1-6).concat([[u0+7,t0+6]]),{one:1});for(const u of[u0,u1-7])for(const t of[t0,t1-7])for(const y of[s0,s1-7])this.bx(u,u+7,t,t+7,y,y+7,1,o.corner||tone,{e:0});return h;}
  // octogone en travers (centre axe), en pixels : u, demi-largeur, haut, bas, chanfrein
  oct(u,w,t,b,c){const x=w/this.s,k=c/this.s,z=this.Z(u),a=this.Y(t),d=this.Y(b);return[[x-k,a],[x,a-k],[x,d+k],[x-k,d],[k-x,d],[-x,d+k],[-x,a-k],[k-x,a]].map(p=>[...p,z]);}
  halo(u,w,t,b,c,e,tone='glow'){const A=this.oct(u,w,t,b,c),B=this.oct(u-e,w,t,b,c),C=this.oct(u-e,w-e,t+e,b-e,c-e*.4),D=this.oct(u,w-e,t+e,b-e,c-e*.4);this.solid(this.rings([A,B,C,D,A],tone,{capA:null,capB:null}),{ink:false});}
  // colonnes : anneaux horizontaux [vs, [[u,v],…]]
  tower(R,tone,o={}){return this.loft(R.map(([y,P])=>P.map(([u,v])=>this.W(u,v,y))),tone,o);}
  ngon(u,v,r,n=8,ph=.5){return Array.from({length:n},(_,i)=>{const a=(i+ph)/n*2*Math.PI;return[u+Math.cos(a)*r,v+Math.sin(a)*r];});}
  cham(u0,u1,h,c,v=this.vc){return[[u0+c,v-h],[u1-c,v-h],[u1,v-h+c],[u1,v+h-c],[u1-c,v+h],[u0+c,v+h],[u0,v+h-c],[u0,v-h+c]];}
  // cadre fermé : boucles de points extérieures/intérieures sur deux plans
  frameLoop(A,B,C,D,tone,o={}){return this.solid(this.rings([A,B,C,D,A],tone,{capA:null,capB:null}),o);}
  // toile tendue
  tarp(P,sag,tone='tarp',n=6){const q=(a,b)=>{const p=mix(mix(P[0],P[1],a),mix(P[3],P[2],a),b);p[1]-=this.L(sag)*(1-(2*a-1)**2*(2*b-1)**2)*(.55+.45*Math.sin(a*3.1416)*Math.sin(b*3.1416));return p;},T=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=q(i/n,j/n),b=q((i+1)/n,j/n),c=q((i+1)/n,(j+1)/n),d=q(i/n,(j+1)/n);T.push([a,b,c,tone],[a,c,d,tone],[a,c,b,tone],[a,d,c,tone]);}this.push(T,'+');
    for(let i=0;i<n;i++)for(const [x,y]of[[q(i/n,0),q((i+1)/n,0)],[q(i/n,1),q((i+1)/n,1)],[q(0,i/n),q(0,(i+1)/n)],[q(1,i/n),q(1,(i+1)/n)]])this.cur.l.push(x,y);}
  // échafaudage en pixels
  scaff(u0,u1,v0,v1,s0,s1,n,tone='grL',o={}){const w=this.L(o.w||3);for(const u of[u0,u1])for(const v of[v0,v1])this.bar(this.W(u,v,s0),this.W(u,v,s1),w,w,tone);for(let i=0;i<=n;i++){const y=lerp(s0,s1,i/n);for(const v of[v0,v1])this.bar(this.W(u0,v,y),this.W(u1,v,y),w,w,tone,{ink:false});for(const u of[u0,u1])this.bar(this.W(u,v0,y),this.W(u,v1,y),w,w,tone,{ink:false});
    if(i<n&&o.x!==0){const z=lerp(s0,s1,(i+1)/n);for(const v of[v0,v1]){this.bar(this.W(u0,v,y),this.W(u1,v,z),w*.7,w*.7,tone,{ink:false,plus:1});this.bar(this.W(u1,v,y),this.W(u0,v,z),w*.7,w*.7,tone,{ink:false,plus:1});}}}}
  graf(H,V,x,y,k,tone,seed=3,o={}){let s=seed*7919+13;const r=()=>(s=s*16807%2147483647)/2147483647;const w=k*.13,q={min:.15,h:1.5,...o},p0=r()*6;const g=Array.from({length:7},(_,i)=>{const a=p0+i*.85;return[x+Math.cos(a)*k*.62*(.85+r()*.3),y+Math.sin(a)*k*.55*(.85+r()*.3)];});this.line(H,V,g,w,tone,q);for(let i=0;i<(o.n||5);i++){const a=p0+i*1.3+r()*.5,b=.25+r()*.3,c=.85+r()*.3;this.line(H,V,[[x+Math.cos(a)*k*b,y+Math.sin(a)*k*b*.85],[x+Math.cos(a+.35)*k*c,y+Math.sin(a+.35)*k*c*.85]],w,tone,q);}}
  // rocher à facettes
  rock(c,r,seed,tones,o={}){let s=seed;const rn=()=>(s=s*16807%2147483647)/2147483647,g=(1+Math.sqrt(5))/2;let V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(norm),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    for(let k=0;k<(o.sub??2);k++){const m={},mid=(a,b)=>{const q=a<b?a+'_'+b:b+'_'+a;return m[q]??=V.push(norm(add(V[a],V[b])))-1;};F=F.flatMap(([a,b,d])=>{const x=mid(a,b),y=mid(b,d),z=mid(d,a);return[[a,x,z],[b,y,x],[d,z,y],[x,y,z]];});}
    const am=o.am??.2,Q=V.map(v=>{const n=Math.sin(v[0]*2.3+seed)*Math.sin(v[1]*2.9+seed*.7)*Math.sin(v[2]*2.1+1)*.22,k=1+n+(rn()-.5)*am;return[c[0]+v[0]*r[0]*k,c[1]+v[1]*r[1]*k,c[2]+v[2]*r[2]*k*(v[2]*this.dir>0?o.fz||1:1)];});
    const T=F.map(([a,b,d])=>{const t=[Q[a],Q[b],Q[d]],n=nrm(t),l=n[1]*.6+n[0]*.15+(rn()-.5)*.7;return[...t,tones[l>.3?0:l>-.25?1:2]];});return this.solid(T,{ang:26,...o});}
  spike(p,d,l,r,tone){this.lathe(p,add(p,mul(norm(d),l)),[[0,r],[.45,r*.5],[1,.001]],5,tone,{ink:true,ang:50});}
  /* ---------- formes souples ---------- */
  // tuyau, câble, bras : suit une courbe passant par les points P ; r = rayon ou fonction de t (0..1)
  tube(P,r,tone,o={}){const n=o.n||16,m=o.m||Math.max(8,(P.length-1)*8),q=t=>{const x=t*(P.length-1),i=Math.min(P.length-2,Math.floor(x)),f=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f));},rr=typeof r==='function'?r:()=>r;
    const p0=q(0);let [x]=this.frame(sub(q(.001),p0),o.up);const R=[];for(let i=0;i<=m;i++){const t=i/m,p=q(t),d=norm(sub(q(Math.min(1,t+.002)),q(Math.max(0,t-.002))));x=norm(sub(x,mul(d,dot(x,d))));const y=cross(d,x);R.push(Array.from({length:n},(_,j)=>{const a=j/n*2*Math.PI;return add(p,add(mul(x,Math.cos(a)*rr(t)),mul(y,Math.sin(a)*rr(t))));}));}
    return this.solid(this.rings(R,tone),{ang:50,...o});}
  // forme organique : f(x,y,z) < 0 à l'intérieur (voir SDF), maillée dans la boîte a..b au pas h ; ton = 'x' ou {fond:'x',zones:[['y',g],…]}
  organic(f,a,b,h,tone,o={}){const N=[0,1,2].map(k=>Math.ceil((b[k]-a[k])/h)+1),id=(i,j,k)=>i+N[0]*(j+N[1]*k),F=new Float32Array(N[0]*N[1]*N[2]);if(F.length>9e6)throw Error('pas trop fin : '+F.length+' cellules');
    for(let k=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++)F[id(i,j,k)]=f(a[0]+i*h,a[1]+j*h,a[2]+k*h);
    const V=new Map(),E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],C=[0,1,2,3,4,5,6,7].map(c=>[c&1,c>>1&1,c>>2&1]),T=[],zo=tone.zones,tf=typeof tone==='function'?tone:()=>zo?tone.fond:tone;let bord=0;
    for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){const v=C.map(c=>F[id(i+c[0],j+c[1],k+c[2])]);let s=[0,0,0],n=0;for(const [p,q] of E)if(v[p]<0!==v[q]<0){const t=v[p]/(v[p]-v[q]);s=add(s,mix(C[p],C[q],t));n++;}if(n)V.set(id(i,j,k),[a[0]+(i+s[0]/n)*h,a[1]+(j+s[1]/n)*h,a[2]+(k+s[2]/n)*h]);}
    const ax=[[1,0,0],[0,1,0],[0,0,1]];for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const v0=F[id(i,j,k)];if(v0<0&&(i===1||j===1||k===1||i===N[0]-2||j===N[1]-2||k===N[2]-2))bord=1;for(let d=0;d<3;d++){const e=ax[d],v1=F[id(i+e[0],j+e[1],k+e[2])];if(v0<0===v1<0)continue;const u=ax[(d+1)%3],w=ax[(d+2)%3],g=(p,q)=>V.get(id(i-u[0]*p-w[0]*q,j-u[1]*p-w[1]*q,k-u[2]*p-w[2]*q)),A=g(0,0),B=g(1,0),D=g(1,1),G=g(0,1);if(!A||!B||!D||!G)continue;const m=mul(add(add(A,B),add(D,G)),.25),c=tf(...m);T.push(...(v0<0?[[A,B,D,c],[A,D,G,c]]:[[A,D,B,c],[A,G,D,c]]));}}
    if(bord)console.warn('  organic : la forme touche la boîte, elle sera percée ; agrandir a..b');
    // zones de couleur : [ton, g] où g<0 ; les triangles sont coupés net le long de g=0
    let O=T;if(zo){const cut=(p,q,u,v)=>{const s=p[0]-q[0]||p[1]-q[1]||p[2]-q[2];return s<0?mix(p,q,u/(u-v)):mix(q,p,v/(v-u));};for(const [ton,g] of zo){const R=[];for(const t of O){const e=[g(...t[0]),g(...t[1]),g(...t[2])],n=e.filter(v=>v<0).length;if(!n){R.push(t);continue;}if(n===3){R.push([t[0],t[1],t[2],ton]);continue;}for(const [s,c] of[[1,ton],[-1,t[3]]]){const P=[];for(let i=0;i<3;i++){const j=(i+1)%3,a=e[i]<0?1:-1,b=e[j]<0?1:-1;if(a===s)P.push(t[i]);if(a!==b)P.push(cut(t[i],t[j],e[i],e[j]));}for(let i=1;i<P.length-1;i++)R.push([P[0],P[i],P[i+1],c]);}}O=R;}}
    this.push(O);return O;}
  // objet tourné autour de la verticale : P = [[hauteur, rayon, ton?], …], le ton vaut pour le segment qui part du point ; rayon ~0 aux deux bouts pour fermer
  // les points sont reliés par une courbe ; un angle de plus de o.vif degrés (50) reste une arête franche ; o.lisse = subdivisions (1 = segments droits)
  tour(P,tone,o={}){const [cx,cy,cz]=o.c||[0,0,0],n=o.n||72,S=o.lisse??5,Q=[],N=P.length,ang=i=>{if(i<1||i>N-2)return 180;const a=[P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]],b=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]];return Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b)||1))))*57.3;},vif=P.map((_,i)=>ang(i)>(o.vif??50));
    // tangentes bornées par le plus court des deux segments : pas de bosse parasite
    const L=i=>Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])||1e-9,tg=i=>{const a=[0,1].map(k=>(P[i][k]-P[i-1][k])/L(i-1)+(P[i+1][k]-P[i][k])/L(i)),l=Math.hypot(...a)||1;return a.map(v=>v/l);};
    for(let i=0;i<N-1;i++){const l=L(i),d=[0,1].map(k=>(P[i+1][k]-P[i][k])/l),A=vif[i]?d:tg(i),B=vif[i+1]?d:tg(i+1);for(let s=0;s<S;s++){const f=s/S,f2=f*f,f3=f2*f;Q.push([0,1].map(k=>(2*f3-3*f2+1)*P[i][k]+(f3-2*f2+f)*l*A[k]+(3*f2-2*f3)*P[i+1][k]+(f3-f2)*l*B[k]).concat(P[i][2]||tone));}}Q.push(P[N-1]);
    return this.solid(this.rings(Q.map(([y,r])=>Array.from({length:n},(_,j)=>{const a=j/n*2*Math.PI;r=Math.max(r,1e-7);return[cx+Math.cos(a)*r,cy+y,cz+Math.sin(a)*r];})),i=>Q[i][2],{capA:null,capB:null}),o);}
  // construit f() dans un repère local puis pose le tout : {p:[x,y,z], rx, ry, rz en degrés, s échelle}
  pose(q,f){const P=this.cur,av={};for(const k in P.g)av[k]=P.g[k].length;const l0=P.l.length,j0=(P.j||[]).length,d0=this.decals.length;f(this);const D=Math.PI/180,[X,Y,Z]=[q.rx||0,q.ry||0,q.rz||0].map(v=>[Math.cos(v*D),Math.sin(v*D)]),s=q.s||1,o=q.p||[0,0,0],T=([x,y,z])=>{x*=s;y*=s;z*=s;[y,z]=[y*X[0]-z*X[1],y*X[1]+z*X[0]];[x,y]=[x*Z[0]-y*Z[1],x*Z[1]+y*Z[0]];[x,z]=[x*Y[0]+z*Y[1],z*Y[0]-x*Y[1]];return[x+o[0],y+o[1],z+o[2]];};
    for(const k in P.g)for(let i=av[k]||0;i<P.g[k].length;i++)P.g[k][i]=T(P.g[k][i]);for(let i=l0;i<P.l.length;i++)P.l[i]=T(P.l[i]);for(let i=j0;i<(P.j||[]).length;i++)P.j[i]=T(P.j[i]);for(let i=d0;i<this.decals.length;i++)this.decals[i][0]=T(this.decals[i][0]);return this;}
  // boîte englobante [min,max]
  bbox(){const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const k in this.parts)for(const g in this.parts[k].g)for(const p of this.parts[k].g[g])for(let i=0;i<3;i++){a[i]=Math.min(a[i],p[i]);b[i]=Math.max(b[i],p[i]);}return[a,b];}
}
/* Briques de forme organique : distance négative à l'intérieur. À combiner avec SDF.fusion(k, …) */
export const SDF={
  boule:(c,r)=>(x,y,z)=>Math.hypot(x-c[0],y-c[1],z-c[2])-r,
  ellipse:(c,r)=>(x,y,z)=>{const p=[x-c[0],y-c[1],z-c[2]],k=Math.hypot(p[0]/r[0],p[1]/r[1],p[2]/r[2]),g=Math.hypot(p[0]/r[0]**2,p[1]/r[1]**2,p[2]/r[2]**2);return g<1e-9?-Math.min(...r):k*(k-1)/g;},
  membre:(a,b,ra,rb=ra)=>(x,y,z)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=[x-a[0],y-a[1],z-a[2]],t=Math.max(0,Math.min(1,dot(p,d)/dot(d,d)));return Math.hypot(p[0]-d[0]*t,p[1]-d[1]*t,p[2]-d[2]*t)-lerp(ra,rb,t);},
  chaine:(P,k=.05)=>SDF.fusion(k,...P.slice(1).map((q,i)=>SDF.membre(P[i],q,P[i][3],q[3]))),
  pave:(c,s,r=0)=>(x,y,z)=>{const q=[Math.abs(x-c[0])-s[0]/2+r,Math.abs(y-c[1])-s[1]/2+r,Math.abs(z-c[2])-s[2]/2+r];return Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r;},
  fusion:(k,...F)=>(x,y,z)=>{let d=F[0](x,y,z);for(let i=1;i<F.length;i++){const e=F[i](x,y,z),h=Math.max(k-Math.abs(d-e),0)/(k||1e-9);d=Math.min(d,e)-h*h*k*.25;}return d;},
  creuse:(k,A,B)=>(x,y,z)=>{const d=A(x,y,z),e=-B(x,y,z),h=Math.max(k-Math.abs(d-e),0)/(k||1e-9);return Math.max(d,e)+h*h*k*.25;},
  miroir:F=>(x,y,z)=>F(Math.abs(x),y,z)
};
