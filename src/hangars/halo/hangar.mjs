// Hangar spatial, d'apres la planche. Repere de la planche : x longueur (0 = mur arriere, 96 = ouverture), y haut, z + = droite.
// Dans le .glb : avant vers -Z, haut +Y, droite +X, origine au centre du sol. 1 unite de la planche = 1 unite.
import {Model} from '/root/skill3d/scripts/kit.mjs';
// --- cotes : tout ce qui se regle est ici ---
export const C={L:96,l:64,H:24,plat:48,flanc:16,travee:12,ep:1.02,
  octo:{L:56,l:40,c:5},cercle:24,ouv:{l:40,h:17.5,cadre:20},portique:{x:80,l:33,h:16.1},fen:{l:7,y0:2.95,y1:15.45},porte:8};
export const def={id:'hangar',nom:'Hangar',sous:'96 × 64 × 24',unite:'u',cible:{L:96,l:64,H:25.3},lissage:32,fond:'nuit',flotte:true,
  tons:{
    panneau:{c:'#5d656e',r:.5,m:.2},panneau2:{c:'#4b535c',r:.54,m:.2},arceau:{c:'#5a626d',r:.42,m:.3},sombre:{c:'#262c33',r:.6,m:.4},
    joint:{c:'#0c0f12',r:.9},cadre:{c:'#77818c',r:.36,m:.6},metal:{c:'#a3a6ae',r:.4,m:.25},metal2:{c:'#7b7f88',r:.46,m:.3},rail:{c:'#3a4048',r:.4,m:.7},
    sol:{c:'#15181b',r:.22,m:.1},peinture:{c:'#747b83',r:.5},exterieur:{c:'#4a525c',r:.6,m:.3},
    verre:{c:'#a9c4dc',r:.05,a:.1},verrefume:{c:'#16222d',r:.06,m:.2,cc:1},cabine:{c:'#5f97c9',e:.55},
    cyan:{c:'#3ccfff',e:5},magenta:{c:'#ef4dff',e:5},blanc:{c:'#fbf7f2',e:6},veille:{c:'#cfe0f0',e:1.2},champ:{c:'#5fd0ff',e:.5,a:.07},faisceau:{c:'#ef4dff',e:5,a:.75}},
  reglables:[['cyan','Néon 1'],['magenta','Néon 2'],['panneau','Coque']]};

const P=(x,y,z)=>[z,y,48-x],lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const aire=p=>p.reduce((s,q,i)=>{const r=p[(i+1)%p.length];return s+q[0]*r[1]-r[0]*q[1];},0)/2;
// retrait d'un polygone (sens direct) par decalage des aretes
function retrait(p,c){const n=p.length;return p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],e=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/l,(v[0]-u[0])/l];},n1=e(a,q),n2=e(q,b),k=1+n1[0]*n2[0]+n1[1]*n2[1];return k<.05?q:[q[0]+(n1[0]+n2[0])*c/k,q[1]+(n1[1]+n2[1])*c/k];});}
function oreilles(p){const I=p.map((_,i)=>i),T=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(I.length>3&&g++<500){let ok=0;for(let k=0;k<I.length;k++){const n=I.length,[i,j,l]=[I[(k+n-1)%n],I[k],I[(k+1)%n]],[a,b,c]=[p[i],p[j],p[l]];if(cr(a,b,c)<=1e-9)continue;if(I.some(q=>q!==i&&q!==j&&q!==l&&cr(a,b,p[q])>=-1e-9&&cr(b,c,p[q])>=-1e-9&&cr(c,a,p[q])>=-1e-9))continue;T.push([i,j,l]);I.splice(k,1);ok=1;break;}if(!ok)break;}T.push(I.slice(0,3));return T;}
const oct=(z0,z1,y0,y1,c,b=c)=>[[z1-b,y0],[z1,y0+b],[z1,y1-c],[z1-c,y1],[z0+c,y1],[z0,y1-c],[z0,y0+b],[z0+b,y0]];
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];

class M2 extends Model{
  // plaque a contour libre posee sur une surface : map(a,b,h), epaisseur h, chanfrein c
  dalle(p,map,h,c,ton,o={}){if(aire(p)<0)p=p.slice().reverse();const g=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),O=map(...g,0),e=sub(map(...g,1),O),A=sub(map(g[0]+1,g[1],0),O),B=sub(map(g[0],g[1]+1,0),O),dir=dot(cross(A,B),e)>0;
    const h0=o.h0||0,q=c?retrait(p,c):p,T=[],R=[p.map(v=>map(...v,h0))];if(o.nu)R.length=0;else if(c&&h>.5&&!o.simple)R.push(p.map(v=>map(...v,h0+h-c*.8)));R.push(q.map(v=>map(...v,h0+h)));
    const add=(a,b,c,k)=>T.push(dir?[a,b,c,k]:[a,c,b,k]),n=p.length;for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,t=o.cote||ton;if(o.sauf&&o.sauf.includes(j))continue;add(R[i][j],R[i][k],R[i+1][k],t);add(R[i][j],R[i+1][k],R[i+1][j],t);}
    const X=R[R.length-1];for(const [i,j,k] of oreilles(q))add(X[i],X[j],X[k],ton);if(o.fond)for(const [i,j,k] of oreilles(p))add(R[0][i],R[0][k],R[0][j],o.dos||ton);this.push(T);return T;}
  // nappe entre anneaux ; vers(p) = direction que la surface doit regarder en moyenne
  nappe(R,ton,vers,o={}){const T=[],n=R[0].length,tf=typeof ton==='function'?ton:()=>ton;let s=0;for(let i=0;i<R.length-1;i++)for(let j=0;j<(o.ouvert?n-1:n);j++){const k=(j+1)%n,[a,b,c,d]=[R[i][j],R[i][k],R[i+1][k],R[i+1][j]],t=tf(i,j);if(t)T.push([a,b,c,t],[a,c,d,t]);if(!o.bande0||i===0)for(const q of[[a,b,c],[a,c,d]])s+=dot(cross(sub(q[1],q[0]),sub(q[2],q[0])),vers(q[0]));}
    this.push(s<0?T.map(([a,b,c,k])=>[a,c,b,k]):T);return T;}
  // cadre : anneaux du dehors vers le dedans ; la premiere bande regarde vers l'exterieur du cadre
  cadre(R,ton){const c=R[0].reduce((s,p)=>s.map((v,i)=>v+p[i]/R[0].length),[0,0,0]);return this.nappe(R,ton,p=>sub(p,c),{bande0:1});}
  // profil ouvert (z,y) tire en x ; tige : quatre faces sans bouts, le long de l'axe ax
  profil(L,x0,x1,ton,v){return this.nappe([x0,x1].map(x=>L.map(([z,y])=>P(x,y,z))),ton,()=>v,{ouvert:1});}
  tige(x0,x1,y0,y1,z0,z1,ax,ton){const c=P((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),q=[[0,0],[1,0],[1,1],[0,1]],F=ax==='x'?[x0,x1].map(x=>q.map(([i,j])=>P(x,i?y1:y0,j?z1:z0))):ax==='y'?[y0,y1].map(y=>q.map(([i,j])=>P(i?x1:x0,y,j?z1:z0))):[z0,z1].map(z=>q.map(([i,j])=>P(i?x1:x0,j?y1:y0,z)));return this.nappe(F,ton,p=>sub(p,c).map((v,i)=>i===(ax==='x'?2:ax==='y'?1:0)?0:v));}
  // plaque percee : contour exterieur rectangle, trou octogonal
  percee(z0,z1,y0,y1,o,map,h0,h1,ton,tb=ton){const m=(a,b)=>mix(a,b,.5),H=[o[0],m(o[0],o[1]),o[1],o[2],m(o[2],o[3]),o[3],o[4],m(o[4],o[5]),o[5],o[6],m(o[6],o[7]),o[7]],E=[[o[0][0],y0],[z1,y0],[z1,o[1][1]],[z1,o[2][1]],[z1,y1],[o[3][0],y1],[o[4][0],y1],[z0,y1],[z0,o[5][1]],[z0,o[6][1]],[z0,y0],[o[7][0],y0]];
    const L=(Q,h)=>Q.map(q=>map(...q,h));this.cadre([L(E,h0),L(E,h1),L(H,h1),L(H,h0),L(E,h0)],typeof ton==='function'?ton:(i)=>i===1?tb:ton);}
  // boite en coordonnees de la planche
  b(x0,x1,y0,y1,z0,z1,c,ton,o={}){return this.box(P(x0,y0,z0),P(x1,y1,z1),c,ton,{...o,e:0});}
  cyl(p0,p1,r,n,ton,o={}){return this.lathe(p0,p1,[[0,r],[1,r]],n,ton,o);}
  // poutre collee au plafond : trois faces visibles, bouts caches par les arceaux
  poutre(x0,x1,y,h,z0,z1,b,ton){return this.nappe([x0,x1].map(x=>[[z0,y],[z0+b,y-h],[z1-b,y-h],[z1,y]].map(([z,t])=>P(x,t,z))),ton,p=>[p[0]-(z0+z1)/2,p[1]-y,0],{ouvert:1});}
}
// contour interieur a la profondeur d sous la peau : pied, genou, epaule, toit (cote droit)
const RT=Math.SQRT2;
export function contour(d,y0=0){const kx=2.7,ky=3.2,l=Math.hypot(kx,ky),z0=26.8+(2.5-d)*l/ky,z=32-d,f=y=>z0+y*kx/ky;return[[f(y0),y0],[z,(z-z0)*ky/kx],[z,48-d*RT-z],[48-d*RT-(24-d),24-d]];}
const tour8=d=>{const c=contour(d,-.06);return[...c,...c.slice().reverse().map(([z,y])=>[-z,y])];};

export default()=>{const m=new M2({s:20,u0:0,vc:0,sy:0,dir:1});
  const W=30.98,[SZ,SY]=[W,48-C.ep*RT-W],HP=C.H-C.ep; // nu interieur des murs, epaule, plafond
  const lg=(W-(48-C.ep*RT-HP))*RT;                     // longueur du pan incline
  const mur=s=>(a,b,h)=>P(a,b,s*(W-h)),pan=s=>(a,t,h)=>P(a,SY+(t-h)/RT,s*(SZ-(t+h)/RT)),plaf=(a,b,h)=>P(a,HP-h,b),sol=(a,b,h)=>P(a,h,b);
  const arr=(a,b,h)=>P(1.2+h,b,a),avt=(a,b,h)=>P(94.8-h,b,a);
  let gr=5;const rnd=()=>(gr=gr*16807%2147483647)/2147483647;

  /* ---- sol ---- */
  m.part('sol');m.b(0,96,-1.3,-.09,-32,32,0,'sombre');
  const X=[1.2,...Array.from({length:15},(_,i)=>6*(i+1)),94.8],Z=[-29.5,-24,-18,-12,-6,0,6,12,18,24,29.5];
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++)m.dalle(rect(X[i]+.026,Z[j]+.026,X[i+1]-.026,Z[j+1]-.026),sol,.09,0,'sol',{h0:-.09,nu:1});
  m.dalle(rect(94.8,-19.9,96,19.9),sol,.09,0,'metal2',{h0:-.09,nu:1});m.dalle(rect(-1.4,-4.4,1.2,4.4),sol,.09,0,'metal2',{h0:-.09,nu:1});
  /* ---- marquage : octogone, cercle, lignes ---- */
  m.part('marquage');const bandeau=(A,B,ton)=>m.cadre([A.map(q=>sol(...q,0)),A.map((q,i)=>sol(...mix(q,B[i],.5),.05)),B.map(q=>sol(...q,0))],ton);
  {const o=C.octo,O=oct(48-o.L/2,48+o.L/2,-o.l/2,o.l/2,o.c),r=k=>retrait(O,k);bandeau(r(0),r(.16),'cyan');bandeau(r(.84),r(1.),'magenta');
   const K=R=>Array.from({length:64},(_,i)=>[48+Math.cos(i/32*Math.PI)*R,Math.sin(i/32*Math.PI)*R]),R=C.cercle/2;bandeau(K(R),K(R-.16),'cyan');bandeau(K(R-.84),K(R-1),'magenta');}
  for(const s of[1,-1]){m.dalle(rect(3,s*25.2-.22,93,s*25.2+.22),sol,.02,0,'peinture',{nu:1});
    for(let k=0;k<7;k++){const x=12*k+6,z=s*22.2;if(k%2)continue;const a=1.1,g=.16;for(const [i,j] of[[1,1],[1,-1],[-1,1],[-1,-1]]){m.dalle(rect(x+i*a,z+j*a,x+i*(a-.75),z+j*(a-g)),sol,.015,0,'peinture',{nu:1});m.dalle(rect(x+i*a,z+j*(a-g),x+i*(a-g),z+j*(a-.75)),sol,.015,0,'peinture',{nu:1});}}
    for(let k=1;k<8;k++)for(let i=0;i<3;i++)m.dalle(rect(12*k-.9+i*.6,s*23.7-.3,12*k-.6+i*.6,s*23.7+.3),sol,.015,0,'peinture',{nu:1});}

  /* ---- arceaux ---- */
  m.part('arceaux');
  {const pr=[[-1.25,.6],[-1.25,1.95],[-.98,2.5],[-.5,2.5],[-.4125,2.575],[-.325,2.5],[.325,2.5],[.4125,2.575],[.5,2.5],[.98,2.5],[1.25,1.95],[1.25,.6]],
    tn=['sombre','arceau','arceau','cyan','cyan','sombre','magenta','magenta','arceau','arceau','sombre'],K=pr.map(([,d])=>tour8(d));
   for(let k=1;k<8;k++){const x=12*k;m.nappe(Array.from({length:8},(_,i)=>pr.map(([dx],j)=>P(x+dx,K[j][i][1],K[j][i][0]))),(i,j)=>tn[j],p=>[-p[0],10-p[1],0],{ouvert:1});
    m.nappe(Array.from({length:8},(_,i)=>[0,pr.length-1].map(j=>P(x+pr[j][0],K[j][i][1],K[j][i][0]))),'exterieur',p=>[p[0],p[1]-10,0],{ouvert:1});
    for(const s of[1,-1]){m.dalle(rect(x-1.4,s*26.2,x+1.4,s*29.7),sol,.22,.06,'metal2');
      for(const e of[1,-1])m.dalle(rect(s*30.3,4.2,s*30.62,5.8),(a,b,h)=>P(x+e*(1.24+h),b,a),.18,.05,'metal2');
      m.dalle([[32.7,-1.3],[32.7,15.6],[32,16.7],[32,-1.3]].map(([z,y])=>[z*s,y]),(a,b,h)=>P(x-1.1+h,b,a),2.2,0,'exterieur',{fond:1});}}}

  /* ---- parois laterales : coque, bardage, fenetres, plinthe ---- */
  const F=C.fen;
  for(const s of[1,-1]){m.part(s>0?'paroi_droite':'paroi_gauche');const w=mur(s),nu={nu:1};
    for(let k=0;k<8;k++){const a=12*k,xm=a+6,x0=k?a+1.25:1.2,x1=k<7?a+10.75:94.8,fen=k>0&&k<7,xb=a+12;
      if(fen){const o=(i,c=2.05)=>oct(xm-F.l/2+i,xm+F.l/2-i,F.y0+i,F.y1-i,c-i*.586),L=(q,h)=>q.map(p=>w(...p,h));
        m.percee(a,xb,-.09,SY,o(.72),w,-C.ep,0,(i,j)=>i===1?'joint':i===3||(i===0&&j>=4&&j<=6)?'exterieur':null);
        m.cadre([L(o(0),0),L(o(.1),.52),L(o(.45),.52),L(o(.54),.4),L(o(.76),.3),L(o(.8),-.72)],i=>i===4?'metal':i===2?'joint':'cadre');
        m.cadre([L(o(.3),-C.ep),L(o(.75),-C.ep-.22),L(o(.8),-.72)],'exterieur');
        m.dalle(o(.78),w,.05,0,'verre',{h0:-.68,nu:1});
        m.tige(xm-.09,xm+.09,F.y0+.75,F.y1-.75,s*(W+.62),s*(W+.3),'y','metal2');for(const t of[1/3,2/3]){const y=lerp(F.y0+.8,F.y1-.8,t);m.tige(xm-F.l/2+.75,xm+F.l/2-.75,y-.08,y+.08,s*(W+.6),s*(W+.32),'x','metal2');}
        const e=.07,O=o(-.16,2.1),yb=6.1,yh=12.3,Y1=O[3][1],Y0=O[0][1],c=2.19;
        for(const g of[0,1]){const f=v=>g?2*xm-v:v,q=L=>L.map(([a,b])=>[f(a),b]),xe=g?2*xm-x1:x0,xi=xm-F.l/2-.16;
          m.dalle(q(rect(xe,yb+e-.03,xi+.1,yh-e+.03)),w,.17,.06,'panneau2');
          m.dalle(q([[xe,yh+e],[xi+.1,yh+e],[xi+.1,Y1-c],[xi+c,Y1-.1],[xm-e,Y1-.1],[xm-e,SY-.25],[xe,SY-.25]]),w,.16,0,'panneau',nu);
          m.dalle(q([[xe,2.72],[xm-e,2.72],[xm-e,Y0+.1],[xi+c,Y0+.1],[xi+.1,Y0+c],[xi+.1,yb-e],[xe,yb-e]]),w,.16,0,'panneau',nu);}
      }else{m.dalle(rect(a,-.09,xb,SY),w,.001,0,'joint',nu);m.dalle(rect(a,-.09,xb,16),(p,q,h)=>w(p,q,-C.ep-h),.001,0,'exterieur',nu);
        const i0=x0+.75,i1=x1-.75,O=oct(i0,i1,3.3,15,1.9),e=.05,xc=lerp(i0,i1,.62);
        m.dalle([[i0,11.4+e],[i1,11.4+e],O[2],O[3],O[4],O[5]],w,.34,.07,'panneau');m.dalle(rect(i0,6.4+e,xc-e,11.4-e),w,.34,.07,'panneau');m.dalle(rect(xc+e,6.4+e,i1,11.4-e),w,.34,.07,'panneau2');
        m.dalle([[i0,6.4-e],O[6],O[7],O[0],O[1],[i1,6.4-e]],w,.34,.07,'panneau');m.dalle(rect(x0,2.72,x1,3.2),w,.12,0,'panneau2',nu);m.dalle(rect(x0,15.1,x1,SY-.12),w,.12,0,'panneau2',nu);
        m.dalle(rect(i0+.5,7.9,i0+.68,9.5),w,.2,.04,'metal2',{h0:.34});
        for(let i=0,x=i1-3.4;i<5;i++){const l=.25+rnd()*.5;m.dalle(rect(x,13.93,x+l,14.0),w,.37,0,'magenta',nu);x+=l+.14;}}
      m.profil([[W-.05,SY-.28],[W-.5,SY-.16],[W-.62,SY+.12],[W-.3,SY+.3]].map(([z,y])=>[z*s,y]),x0,x1,'sombre',[-s,0,0]);
      m.profil([[W,2.66],[W-.16,2.66],[28.95,.86],[28.95,.62],[29.5,.5],[29.5,-.09]].map(([z,y])=>[z*s,y]),x0,x1,'sombre',[-s,.3,0]);
      {const A=[W-.16,2.66],B=[28.95,.86],l=Math.hypot(A[0]-B[0],A[1]-B[1]),d=[(A[0]-B[0])/l,(A[1]-B[1])/l],pl=(a,t,h)=>P(a,B[1]+d[1]*t+d[0]*h,s*(B[0]+d[0]*t-d[1]*h)),n=4;
       for(let i=0;i<n;i++)m.dalle(rect(lerp(x0,x1,i/n)+.12,.18,lerp(x0,x1,(i+1)/n)-.12,l-.14),pl,.1,.045,i%3?'panneau2':'panneau');
       for(let i=0,x=xm-1.2;i<6;i++){const q=.16+rnd()*.42;m.dalle(rect(x,.70,x+q,.77),(a,b,h)=>P(a,b,s*(28.95-h)),.04,0,'veille',nu);x+=q+.1;}}
    }}

  /* ---- pans inclines ---- */
  for(const s of[1,-1]){m.part(s>0?'pan_droit':'pan_gauche');const w=pan(s),nu={nu:1};
    m.dalle([[32,16],[24,24],[48-C.ep*RT-HP,HP],[SZ,SY]].map(([z,y])=>[z*s,y]),(a,b,h)=>P(h,b,a),96,0,'exterieur',{fond:1});
    for(let k=0;k<8;k++){const a=12*k,x0=k?a+1.25:1.2,x1=k<7?a+10.75:94.8,xm=(x0+x1)/2,e=.05,q=[x0,lerp(x0,x1,.2),lerp(x0,x1,.74),x1];
      m.dalle(rect(x0,0,x1,lg),w,.02,0,'joint',nu);
      m.dalle(rect(q[1]+e,1.05,q[2]-e,lg-1.9),w,.2,.06,'panneau');for(const i of[0,2])m.dalle(rect(q[i]+(i?e:0),1.05,q[i+1]-(i<2?e:0),lg-1.9),w,.2,0,'panneau2',nu);
      m.dalle(rect(x0,.36,x1,.95),w,.14,0,'panneau2',nu);
      m.dalle(rect(xm-2.5,.98,xm+2.5,1.42),w,.34,.08,'metal2');m.dalle(rect(xm-1.4,1.15,xm+1.4,1.25),w,.36,0,'veille',nu);
      m.profil([[25.35,20.98],[24.75,20.78],[22.7,21.9],[22.5,HP]].map(([z,y])=>[z*s,y]),x0,x1,'arceau',[-s,-1,0]);}}

  /* ---- plafond ---- */
  m.part('plafond');m.b(0,96,HP,C.H,-24.05,24.05,0,'exterieur');
  for(let k=0;k<8;k++){const a=12*k,x0=k?a+1.25:1.2,x1=k<7?a+10.75:94.8,xm=(x0+x1)/2,nu={nu:1};
    m.dalle(rect(x0,-23.5,x1,23.5),plaf,.02,0,'joint',nu);
    for(const [i,z0,z1] of[[0,-11.7,-4.2],[1,-4.1,4.1],[2,4.2,11.7]])for(const [u,v] of[[x0,xm-.07],[xm+.07,x1]])m.dalle(rect(u,z0,v,z1),plaf,.22,0,i===1?'panneau2':'panneau',nu);
    m.poutre(x0,x1,HP,.62,-.4,.4,.08,'sombre');for(const z of[-8,8])m.poutre(x0,x1,HP,.5,z-.22,z+.22,.06,'sombre');
    for(const s of[1,-1]){m.dalle(rect(x0,s*12.1,x1,s*17.9),plaf,.72,.24,'panneau2',{simple:1});m.dalle(rect(xm-3.4,s*15-.75,xm+3.4,s*15+.75),plaf,.12,.06,'cadre',{h0:.72});m.dalle(rect(xm-3,s*15-.42,xm+3,s*15+.42),plaf,.03,0,'blanc',{h0:.84,nu:1});
      for(let i=0;i<4;i++){const z=s*(18.6+i*1.02);m.profil([[z-.2,HP-.05],[z,HP-.78],[z+.2,HP-.05]],x0,x1,i%2?'arceau':'sombre',[0,-1,0]);}}}
  /* ---- rails et palans ---- */
  m.part('palans');
  for(const s of[1,-1]){const z=s*15;for(const d of[-1.75,1.75])m.tige(1.2,94.8,20.88,21.4,z+d-.21,z+d+.21,'x','rail');for(let k=1;k<8;k++)m.dalle(rect(12*k-.27,z-2.1,12*k+.27,z+2.1),(a,b,h)=>P(a,21.56-h,b),.18,.05,'metal2');
    const x=54;m.b(x-2.5,x+2.5,20.1,20.8,z-1.1,z+1.1,.14,'metal');
    for(const e of[-1.95,1.95]){m.b(x+e-.45,x+e+.45,20.0,20.72,z-2.25,z+2.25,.12,'metal2',{ax:0});
      for(const d of[-1.1,1.1]){m.tige(x+e-.24,x+e+.24,18.5,20.1,z+d-.17,z+d+.17,'y','metal2');m.cyl(P(x+e,18.3,z+d-.42),P(x+e,18.3,z+d+.42),.42,16,'metal');}
      m.tige(x+e-.13,x+e+.13,18.17,18.43,z-.72,z+.72,'z','sombre');}
    m.dalle(rect(x-1.4,z-.6,x+1.4,z+.6),(a,b,h)=>P(a,20.12-h,b),.3,.08,'sombre');m.dalle(rect(x-.5,z-.3,x+.5,z+.3),(a,b,h)=>P(a,19.8-h,b),.02,0,'veille',{nu:1});
    for(const f of[1,-1])m.dalle(rect(z-.6,20.4,z+.6,20.46),(a,b,h)=>P(x+f*(2.5+h),b,a),.03,0,'cyan',{nu:1});}

  /* ---- mur arriere : sas, cabine, portes ---- */
  m.part('mur_arriere');const D={z:4.5,h:9.2},nu={nu:1};
  m.percee(-32,32,-1.3,24,oct(-D.z-.2,D.z+.2,-.3,D.h+.2,1.6,.02),arr,-1.2,0,i=>i===1?'joint':i===2?null:'exterieur');
  {const L=(q,x)=>q.map(([z,y])=>P(x,y,z)),o=(i,b=.02)=>oct(-D.z-i,D.z+i,-.09-(i>.3?.3:0),D.h+i,1.5+i*.586,b),bas=t=>(i,j)=>j===7?null:typeof t==='function'?t(i):t;
   m.cadre([L(o(1.15),1.2),L(o(.98),1.95),L(o(.54),1.95),L(o(.32),1.95),L(o(0),1.8),L(o(0),-1.55)],bas(i=>i===2?'cyan':i===4?'metal2':'cadre'));
   m.cadre([L(oct(-5.2,5.2,-1.3,9.9,1.8,.3),0),L(oct(-5.2,5.2,-1.3,9.9,1.8,.3),-2.1),L(oct(-4.6,4.6,-.9,9.3,1.6,.3),-2.7)],'exterieur');m.dalle(oct(-4.6,4.6,-.9,9.3,1.6,.3),(a,b,h)=>P(-2.4-h,b,a),.3,0,'exterieur',nu);m.dalle(oct(-4.6,4.6,-.05,9.3,1.6,.02),(a,b,h)=>P(-1.62+h,b,a),.02,0,'joint',nu);}
  const e=.07,yc=z=>48-C.ep*RT-z;
  for(const s of[1,-1]){const q=L=>L.map(([z,y])=>[z*s,y]),dl=(L,h=.18,t='panneau')=>m.dalle(q(L),arr,h,0,t,nu);
    for(const [a,b] of[[5.55,9.4],[9.4,10.85],[14.55,19.3],[19.3,28.9]]){dl(rect(a+e,0,b-e,2.05),.3,'panneau2');dl(rect(a+e,2.17,b-e,2.75),.22,'panneau2');}
    dl([[5.55,2.87],[9.4-e,2.87],[9.4-e,12.1],[e,12.1],[e,10.25],[3.5,10.25],[5.55,8.2]]);
    dl([[9.4+e,2.87],[10.85,2.87],[10.85,5.56],[11.34,6.05],[14.06,6.05],[14.55,5.56],[14.55,2.87],[19.3-e,2.87],[19.3-e,12.1],[9.4+e,12.1]],.18,'panneau2');
    dl([[12.5,12.24],[19.3-e,12.24],[19.3-e,HP],[9.4+e,HP],[9.4+e,20.3],[12.5,18.8]]);dl(rect(e,20.3,9.4-e,HP),.18,'panneau2');
    dl([[19.3+e,2.87],[26.3-e,2.87],[26.3-e,yc(26.3-e)],[yc(HP),HP],[19.3+e,HP]]);dl([[26.3+e,2.87],[W,2.87],[W,SY],[26.3+e,yc(26.3+e)]],.18,'panneau2');
    const z=12.7*s,o=(i,b=.02)=>oct(z-1.95+i,z+1.95-i,-.05,6.15-i,.55-i*.3,b),L=(q,h)=>q.map(p=>arr(...p,h));m.cadre([L(o(0),0),L(o(.06),.38),L(o(.26),.38),L(o(.34),.12)],(i,j)=>j===7?null:'cadre');m.dalle(o(.32),arr,.12,0,'panneau2',nu);m.dalle(rect(z-1.1,3.4,z+1.1,5.2),arr,.08,.05,'panneau',{h0:.12});m.dalle(rect(z-s*1.32,2.6,z-s*1.08,3.1),arr,.2,.04,'metal',{h0:.12});
    m.dalle(rect(z-.85,6.75,z+.85,7.1),arr,.34,.06,'metal2');m.dalle(rect(z-.65,6.86,z+.65,6.99),arr,.36,0,'blanc',nu);}
  {const O=(hz,y0,y1,cz,cy,x)=>[[hz-cz,y0],[hz,y0+cy],[hz,y1-cy],[hz-cz,y1],[cz-hz,y1],[-hz,y1-cy],[-hz,y0+cy],[cz-hz,y0]].map(([z,y])=>P(x,y,z));
   const A=O(12.55,12.2,20.3,2.9,1.75,1.1),B=O(12.55,12.2,20.3,2.9,1.75,2.1),K=O(9.75,13.95,18.95,.12,.12,4.4),vers=p=>[p[0],p[1]-16.2,p[2]-46];
   m.nappe([A,B,K],(i,j)=>i?(j===3?'panneau':j===7?'panneau2':'cadre'):'panneau2',vers);
   const f=(a,b,h)=>P(4.4+h,b,a);m.dalle(rect(-9.75,13.95,9.75,18.95),f,.02,0,'cadre',nu);m.dalle(rect(-9.3,14.45,9.3,18.45),f,.05,0,'cabine',nu);
   for(const [a,b] of[[-8.6,-5.4],[-4,-.7],[.7,4],[5.4,8.6]])m.dalle(rect(a,17.7,b,17.8),f,.06,0,'veille',nu);
   for(const [a,b,h] of[[-8.4,-6.6,.55],[-3.6,-1.4,.75],[1.2,3.1,.5],[5.6,8.2,.7]])m.dalle([[a,14.4],[b,14.4],[b-.25,14.95+h],[a+.25,14.95+h]],f,.065,0,'sombre',nu);
   for(const z of[-9.55,-4.7,0,4.7,9.55])m.dalle(rect(z-.13,13.95,z+.13,18.95),f,.22,.04,'metal2');for(const y of[14.2,18.7])m.dalle(rect(-9.75,y-.24,9.75,y+.24),f,.26,.07,'metal2');
   for(const s of[1,-1]){const q=[[2.1+.28*2.3,s*(12.55-.28*2.8)],[2.1+.9*2.3,s*(12.55-.9*2.8)]],n=[s*.62,0,-.78],V=(k,y,h)=>{const r=P(q[k][0],y,q[k][1]);return[r[0]+n[0]*h,r[1],r[2]+n[2]*h];},T=[V(0,14.75,.03),V(1,14.5,.03),V(1,18.4,.03),V(0,18.1,.03)];m.nappe([[T[0],T[1]],[T[3],T[2]]],'cabine',()=>n,{ouvert:1});}
   m.dalle(rect(-6,13.3,6,13.42),(a,b,h)=>P(4.72+h,b,a),.02,0,'cyan',nu);m.nappe([-9.6,9.6].map(z=>[[2.1,12.2],[4.3,13.2],[4.72,13.3],[4.72,13.95]].map(([x,y])=>P(x,y,z))),'panneau2',()=>[0,-1,-1],{ouvert:1});}
  for(const s of[1,-1]){m.part(s>0?'porte_droite':'porte_gauche',P(-1.5,0,s*4.4),{note:'coulisse en X'});const w=(a,b,h)=>P(-1.55+h,b,a*s),e=.03;
    m.dalle([[e,0],[4.4,0],[4.4,7.8],[3.05,9.15],[e,9.15]],w,.3,.08,'panneau');m.dalle([[.5,5.9],[3.9,5.9],[3.9,7.5],[2.8,8.65],[.5,8.65]],w,.1,.05,'panneau2',{h0:.3});m.dalle(rect(.5,.5,3.9,2.7),w,.1,.05,'panneau2',{h0:.3});
    const R=(r,n=8)=>Array.from({length:n+1},(_,i)=>[Math.max(e,Math.sin(i/n*Math.PI)*r),4.3-Math.cos(i/n*Math.PI)*r]);m.dalle(R(1.45),w,.16,.06,'metal2',{h0:.3});m.dalle(R(1.05),w,.12,.05,'metal',{h0:.46});m.dalle(rect(.18,3.7,.42,4.9),w,.08,.03,'cyan',{h0:.58});}

  /* ---- mur avant : ouverture ---- */
  m.part('mur_avant');const V=C.ouv,hi=oct(-V.l/2,V.l/2,-.05,V.h,2.5,2.3);
  m.percee(-32,32,-1.3,24,retrait(hi,-.2),(a,b,h)=>P(94.8+h,b,a),0,1.2,i=>i===3?'joint':i===2?null:'exterieur');
  {const he=oct(-21.9,21.9,-.09,V.cadre,3.4,.02),L=(t,x)=>he.map((p,i)=>{const q=mix(p,hi[i],t);return P(x,q[1],q[0]);});
   m.cadre([L(0,94.8),L(.06,93.75),L(.4,93.75),L(.47,93.75),L(.85,93.75),L(1,93.95),L(1,96.05)],i=>i===2?'magenta':i===4?'cyan':i===5?'metal2':'cadre');
   const L2=(k,x)=>retrait(hi,k).map(([z,y])=>P(x,y,z));m.cadre([L2(-.4,96),L2(0,96.25),L2(.14,96.1),L2(0,95.85)],i=>i?'cyan':'metal2');}
  for(const s of[1,-1]){const q=L=>L.map(([z,y])=>[z*s,y]),dl=(L,h=.18,t='panneau')=>m.dalle(q(L),avt,h,0,t,nu);
    m.dalle(q([[21.95,0],[W,0],[W,6],[25.6,6],[21.95,2.75]]),avt,1.5,.12,'panneau2',{simple:1});m.dalle(q([[23.6,3.2],[25.9,5.3],[29,5.3],[29,3.2]]),avt,.12,.05,'panneau',{h0:1.5});m.dalle(q(rect(22.5,.45,29,2.6)),avt,.1,.05,'panneau',{h0:1.5});
    dl([[21.8,2.8],[25.6-e,6.05],[25.6-e,16.55],[21.8,16.55]]);dl([[25.6+e,6],[W,6],[W,SY],[25.6+e,yc(25.6+e)]],.18,'panneau2');
    dl([[21.8,16.7],[25.6-e,16.7],[25.6-e,yc(25.6-e)],[yc(HP),HP],[14.07,HP],[14.07,19.9],[18.5,19.9],[21.8,16.75]],.18,'panneau2');dl(rect(6.57,19.9,13.93,HP));dl(rect(.07,19.9,6.43,HP),.18,'panneau2');
    m.dalle(q(rect(26.4,12.1,29.6,14.6)),avt,.12,.05,'panneau',{h0:.18});m.dalle(q(rect(27.2,9.9,28.8,10.02)),avt,.2,0,'blanc',nu);}
  m.part('champ_de_force');m.dalle(hi.map(([z,y])=>[z,Math.max(y,0)]),(a,b,h)=>P(95.4+h,b,a),.03,0,'champ',nu);

  /* ---- portique de controle ---- */
  m.part('portique',P(C.portique.x,0,0));
  {const q=C.portique,h=q.l/2,x=q.x,H=q.h,ex=[[h,0],[h,H-3.4],[h-3.4,H]],ix=[[h-1.95,0],[h-1.95,H-4.2],[h-4.15,H-1.75]],al=L=>[...L,...L.slice().reverse().map(([z,y])=>[-z,y])],E=al(ex),I=al(ix),p=1.45,sec=[[.0,-p+.22],[.0,p-.22],[.12,p],[.88,p],[1,p-.22],[1,-p+.22],[.88,-p],[.12,-p]];
   m.loft(E.map((a,i)=>sec.map(([t,d])=>{const r=mix(a,I[i],t);return P(x+d,r[1],r[0]);})),(i,j)=>j===0||j===4?'metal2':'metal');
   m.b(x-1.7,x+1.7,H-2.25,H+.05,-5.4,5.4,.3,'metal',{ax:0});m.b(x-1.1,x+1.1,H-2.42,H-2.2,-1.6,1.6,.1,'sombre',{ax:0});m.cyl(P(x,H-2.38,0),P(x,H-2.75,0),.42,12,'metal2');m.dalle(Array.from({length:10},(_,i)=>[x+.28*Math.cos(i*.2*Math.PI),.28*Math.sin(i*.2*Math.PI)]),(a,b,h)=>P(a,H-2.75-h,b),.02,0,'magenta',{nu:1});
   for(const f of[1,-1]){const w=(a,b,h)=>P(x-f*(p+h),b,a),w2=(a,b,h)=>P(x-f*(1.7+h),b,a);
    m.dalle(rect(-4.9,H-1.75,4.9,H-.3),w2,.06,.04,'metal2');
    for(const s of[1,-1]){const zc=s*(h-.975);m.dalle(rect(zc-.62,1.5,zc+.62,H-6.1),w,.05,.03,'sombre');m.dalle(rect(zc-.3,1.85,zc+.3,H-6.45),w,.09,0,'magenta');m.dalle(rect(zc-.6,H-5.9,zc+.6,H-4.2),w,.07,.04,'metal2');
      m.dalle(rect(s*5.75,H-1.32,s*12.1,H-.42),w,.05,.03,'sombre');m.dalle(rect(s*6.05,H-1.1,s*11.8,H-.64),w,.09,0,'magenta');
      const a=[h-1.75,H-3.72],b=[h-3.95,H-1.52],c=[h-3.55,H-.42],d=[h-.42,H-3.55];m.dalle([a,b,c,d].map(([z,y])=>[z*s,y]),w,.07,.05,'metal2');}}
   for(const s of[1,-1]){const zc=s*(h-.975),R=(a,b,y)=>[[a-.25,-b],[a,-b+.25],[a,b-.25],[a-.25,b],[.25-a,b],[-a,b-.25],[-a,.25-b],[.25-a,-b]].map(([i,j])=>P(x+j,y,zc+i));m.loft([R(1.62,2.05,0),R(1.62,2.05,.55),R(1.3,1.75,1.12)],'metal2');}}
  m.part('faisceau',P(C.portique.x,0,0));m.lathe(P(C.portique.x,C.portique.h-2.78,0),P(C.portique.x,.03,0),[[0,.05],[1,.17]],6,'faisceau');m.dalle(Array.from({length:16},(_,i)=>[C.portique.x+.55*Math.cos(i/8*Math.PI),.55*Math.sin(i/8*Math.PI)]),sol,.04,0,'faisceau',{nu:1});

  return m;};
