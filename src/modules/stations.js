/* ---------- STATIONS : 10 architectures détaillées (rainures, baies vitrées, docks) ---------- */
const stTexC={};
function stTex(kind){if(stTexC[kind])return stTexC[kind];const R=mulberry(kind.length*977+kind.charCodeAt(0)*31);
  const mk=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;return c;};const cm=mk(),ce=mk(),x=cm.getContext('2d'),e=ce.getContext('2d');
  x.fillStyle='#e6e8ec';x.fillRect(0,0,512,256);e.fillStyle='#000';e.fillRect(0,0,512,256);
  // panneaux légèrement contrastés
  for(let i=0;i<26;i++){const w=32*(1+Math.floor(R()*3)),h=32*(1+Math.floor(R()*2)),px=Math.floor(R()*16)*32,py=Math.floor(R()*8)*32;x.fillStyle=R()<0.5?'#d3d6dc':'#f2f3f5';x.fillRect(px,py,w,h);}
  // rainures : lignes sombres + liseré clair
  x.fillStyle='#7d838d';for(let y=0;y<256;y+=64)x.fillRect(0,y,512,4);for(let xx=0;xx<512;xx+=128)x.fillRect(xx,0,3,256);
  x.fillStyle='#ffffff';for(let y=0;y<256;y+=64)x.fillRect(0,y+4,512,1);
  x.fillStyle='#9aa0a8';for(let xx=64;xx<512;xx+=128)for(let y=0;y<256;y+=64)x.fillRect(xx,y,2,64*(R()<0.5?1:0));
  const win=(y,h,n,p,cols)=>{const step=512/n;for(let i=0;i<n;i++){const wx=i*step+step*0.2,ww=step*0.6;x.fillStyle='#1b2028';x.fillRect(wx-2,y-2,ww+4,h+4);x.fillStyle='#2c3440';x.fillRect(wx,y,ww,h);
      if(R()<p){e.fillStyle=cols[Math.floor(R()*cols.length)];e.fillRect(wx,y,ww,h);}}};
  if(kind==='hab'){win(18,12,32,0.75,['#ffd89a','#ffd89a','#9ff3ff']);win(82,12,32,0.7,['#ffd89a','#ffe9c4']);win(146,12,32,0.6,['#ffd89a','#9ff3ff']);win(210,12,32,0.7,['#ffd89a']);}
  else if(kind==='band'){x.fillStyle='#1b2028';x.fillRect(0,104,512,48);win(110,36,16,0.85,['#ffd89a','#ffe9c4','#9ff3ff']);}
  else if(kind==='baie'){x.fillStyle='#141820';x.fillRect(0,70,512,116);e.fillStyle='#3a6f8a';e.fillRect(0,74,512,108);for(let i=0;i<512;i+=42){x.fillStyle='#c9ced6';x.fillRect(i,70,6,116);e.fillStyle='#000';e.fillRect(i,70,6,116);}
    e.fillStyle='#ffd89a';for(let i=0;i<14;i++)e.fillRect(R()*512,150+R()*24,10,6);}
  else if(kind==='ind'){for(let i=-4;i<40;i++){x.fillStyle=i%2?'#f2b632':'#22252b';x.beginPath();x.moveTo(i*28,212);x.lineTo(i*28+28,212);x.lineTo(i*28+52,250);x.lineTo(i*28+24,250);x.fill();}
    win(30,8,12,0.5,['#ffb36b']);x.fillStyle='#8a9099';for(let i=0;i<8;i++)x.fillRect(R()*480,90+R()*90,24,10);}
  else if(kind==='solaire'){x.fillStyle='#1b2c55';x.fillRect(0,0,512,256);x.strokeStyle='#5f7fc4';x.lineWidth=2;for(let i=0;i<=512;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.stroke();}for(let j=0;j<=256;j+=32){x.beginPath();x.moveTo(0,j);x.lineTo(512,j);x.stroke();}
    e.fillStyle='#0a1430';e.fillRect(0,0,512,256);}
  const t=new THREE.CanvasTexture(cm),te=new THREE.CanvasTexture(ce);for(const q of[t,te]){q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=4;}
  return stTexC[kind]={map:t,em:te};}
function SM(col,kind,rx,ry){const t=stTex(kind),m=t.map.clone(),e=t.em.clone();for(const q of[m,e]){q.needsUpdate=true;q.repeat.set(rx||1,ry||1);}
  return new THREE.MeshToonMaterial({color:col,map:m,emissive:0xffffff,emissiveMap:e,gradientMap:grad});}
function stKit(col){const hull=0xc3c8d0,c=new THREE.Color(col);
  const M={g:toon(0x3a3f48),d:toon(0x23272e),l:toon(0x8a909a),a:SM(new THREE.Color(hull).lerp(c,0.3),'ind',1,1),acc:toon(col,c.clone().multiplyScalar(0.3)),w:new THREE.MeshBasicMaterial({color:col}),y:new THREE.MeshBasicMaterial({color:0xffd08a}),
    r:new THREE.MeshBasicMaterial({color:0xff3b4a}),v:new THREE.MeshBasicMaterial({color:0x4dff9a}),hab:SM(hull,'hab',4,1),band:SM(hull,'band',3,1),baie:SM(hull,'baie',2,1),ind:SM(0xb7bcc4,'ind',2,1),pan:SM(0xffffff,'solaire',2,1),
    glass:new THREE.MeshToonMaterial({color:new THREE.Color(col).lerp(new THREE.Color(0x9ff3ff),0.6),gradientMap:grad,transparent:true,opacity:0.42,depthWrite:false,emissive:0x0a2030})};
  const add=(par,geo,m,p,r,s)=>{const o=new THREE.Mesh(geo,typeof m==='string'?M[m]:m);if(p)o.position.set(p[0],p[1],p[2]);if(r)o.rotation.set(r[0],r[1],r[2]);if(s)o.scale.set(s[0],s[1],s[2]);par.add(o);return o;};
  // rainure circulaire
  const groove=(par,R,y,t)=>add(par,new THREE.TorusGeometry(R,t||0.12,6,48),'d',[0,y,0],[Math.PI/2,0,0]);
  // dock : bras + pince d'amarrage + feux, orienté vers l'angle a
  const dock=(par,a,R,y,len)=>{const h=new THREE.Group();h.rotation.y=-a;h.position.y=y;par.add(h);len=len||6;
    add(h,new THREE.BoxGeometry(len,1.1,1.6),'l',[R+len/2,0,0]);add(h,new THREE.BoxGeometry(len*0.9,0.3,0.5),'d',[R+len/2,0.7,0]);
    add(h,new THREE.CylinderGeometry(1.6,1.9,1.4,16),'g',[R+len+0.6,0,0],[0,0,Math.PI/2]);add(h,new THREE.TorusGeometry(1.5,0.16,6,24),'y',[R+len+1.35,0,0],[0,Math.PI/2,0]);
    add(h,new THREE.SphereGeometry(0.28,6,4),'r',[R+len+0.6,1.9,0]);add(h,new THREE.SphereGeometry(0.28,6,4),'v',[R+len+0.6,-1.9,0]);return h;};
  const lathe=(par,pts,m,seg,p)=>add(par,new THREE.LatheGeometry(pts.map(([r,y])=>new V2(r,y)),seg||32),m,p);
  // module habitable : cylindre à hublots, rainures, capots, liseré d'accent, support
  const pod=(par,p,ry,len,r)=>{const h=new THREE.Group();h.position.set(p[0],p[1],p[2]);h.rotation.y=ry;par.add(h);
    add(h,new THREE.CylinderGeometry(r,r,len,14),SM(hull,'band',2,0.5),null,[Math.PI/2,0,0]);
    for(const z of[-len/2,len/2])add(h,new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),'l',[0,0,z],[z>0?Math.PI/2:-Math.PI/2,0,0],[1,0.45,1]);
    for(const z of[-len*0.3,len*0.3])add(h,new THREE.TorusGeometry(r*1.01,0.08,4,20),'d',[0,0,z]);
    add(h,new THREE.TorusGeometry(r*1.02,0.14,4,20),'acc',[0,0,0]);
    add(h,new THREE.BoxGeometry(r*0.5,r*0.9,len*0.4),'g',[0,-r*1.1,0]);
    add(h,new THREE.BoxGeometry(0.08,r*1.4,len*0.5),'l',[r*1.05,r*0.2,0]);return h;};
  const ant=(par,y,h)=>{add(par,new THREE.CylinderGeometry(0.22,0.22,h,6),'l',[0,y+h/2,0]);add(par,new THREE.SphereGeometry(0.5,8,6),'y',[0,y+h,0]);add(par,new THREE.BoxGeometry(3,0.12,0.12),'l',[0,y+h*0.7,0]);};
  return {M,add,groove,dock,lathe,ant,pod};}

const STD={
  roue(K,s){const{add,groove,dock,lathe,ant}=K;
    lathe(s,[[0,-11],[2.4,-10.6],[4.2,-8],[4.2,8],[2.4,10.6],[0,11]],'hab');for(const y of[-6,-2,2,6])groove(s,4.25,y,0.14);
    const ring=add(s,new THREE.TorusGeometry(16,2.3,12,64),'hab',null,[Math.PI/2,0,0]);ring.material=SM(0xc3c8d0,'hab',8,1);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(s,new THREE.TorusGeometry(2.38,0.14,6,16),'d',[Math.cos(a)*16,0,Math.sin(a)*16],[0,-a,0]);}
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const sp=add(s,new THREE.CylinderGeometry(0.7,0.7,12,8),'l',[Math.cos(a)*10,0,Math.sin(a)*10],[0,0,Math.PI/2]);sp.rotation.y=-a;sp.rotation.order='YXZ';sp.rotation.set(0,-a,Math.PI/2);}
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;K.pod(s,[Math.cos(a)*16,3.6,Math.sin(a)*16],-a,4.6,1.25);}
    dock(s,0,4.2,-8,5);dock(s,Math.PI,4.2,-8,5);ant(s,11,9);return 19;},
  gyro(K,s){const{add,groove,dock,ant}=K;
    add(s,new THREE.SphereGeometry(6.5,32,20),'hab').material=SM(0xc3c8d0,'hab',3,1.5);groove(s,6.55,0,0.18);
    for(const t of[0.6,-0.6]){const g=new THREE.Group();g.rotation.x=t;s.add(g);add(g,new THREE.TorusGeometry(14,1.3,10,64),'band',null,[Math.PI/2,0,0]).material=SM(0xc3c8d0,'band',10,1);
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;if(i%2)K.pod(g,[Math.cos(a)*14,1.6,Math.sin(a)*14],-a,3.2,0.9);else add(g,new THREE.BoxGeometry(1.8,1.8,3),'l',[Math.cos(a)*14,0,Math.sin(a)*14],[0,-a,0]);}
      for(const a of[0,Math.PI])add(g,new THREE.CylinderGeometry(0.45,0.45,7.5,6),'l',[Math.cos(a)*10,0,Math.sin(a)*10],[0,0,Math.PI/2]);}
    dock(s,Math.PI/2,6,0,6);dock(s,-Math.PI/2,6,0,6);ant(s,6,7);return 16;},
  aiguille(K,s){const{add,groove,dock,lathe,ant}=K;
    lathe(s,[[0,-18],[1.2,-16],[3,-12],[4.4,-9],[3,-6],[3,4],[6,7],[6.4,9],[3.2,11],[2.2,16],[0,19]],'hab');
    for(const y of[-10.5,-7.5,5,10])groove(s,y>0?6.1:4.3,y,0.16);
    for(const [y,r] of[[-2,9],[1.5,7]]){add(s,new THREE.CylinderGeometry(r,r,1.4,32),'band',[0,y,0]).material=SM(0xc3c8d0,'band',6,0.35);add(s,new THREE.CylinderGeometry(r*0.98,r*0.98,0.2,32),'d',[0,y+0.8,0]);}
    for(let i=0;i<3;i++)dock(s,i/3*Math.PI*2,9,-2,5);ant(s,19,6);return 14;},
  soucoupe(K,s){const{add,groove,dock,lathe,ant}=K;
    lathe(s,[[0,-3.6],[6,-3.8],[13,-2],[17,-0.4],[17.4,0.3],[14,1.8],[8,3.4],[4.5,5.6],[0,6.4]],'hab',48).material=SM(0xc3c8d0,'hab',10,1.2);
    add(s,new THREE.CylinderGeometry(17.2,17.2,0.9,64,1,true),'band',[0,0,0]).material=SM(0xc3c8d0,'band',14,0.4);
    for(const r of[6,10,13.5])groove(s,r,r<9?3.1-r*0.12:2.4-r*0.1,0.12);
    lathe(s,[[0,5.6],[3.8,5.8],[3.2,8],[0,8.8]],'glass',32);
    for(let i=0;i<3;i++){const a=i/3*Math.PI*2+0.5;add(s,new THREE.CylinderGeometry(0.6,0.9,7,8),'l',[Math.cos(a)*7,-6.5,Math.sin(a)*7]);dock(s,a,7,-10,4);}
    ant(s,8.8,5);return 18;},
  grappe(K,s){const{add,groove,dock}=K;
    add(s,new THREE.SphereGeometry(7,32,20),'hab').material=SM(0xc3c8d0,'hab',3,1.6);for(const y of[-3.5,3.5])groove(s,Math.sqrt(49-y*y)+0.05,y,0.14);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2,y=(i%2?3:-3),p=[Math.cos(a)*12.5,y,Math.sin(a)*12.5];
      const tr=add(s,new THREE.CylinderGeometry(0.5,0.5,6,6),'l',[Math.cos(a)*8.8,y*0.6,Math.sin(a)*8.8]);tr.rotation.set(0,-a,Math.PI/2);tr.rotation.order='YXZ';tr.rotation.set(0,-a,Math.PI/2);
      add(s,new THREE.SphereGeometry(3.4,20,14),i%3===0?'a':'baie',p).material=i%3===0?K.M.a:SM(0xc3c8d0,'baie',2,1);groove(s,3.45,0,0.1).position.set(p[0],p[1],p[2]);}
    dock(s,Math.PI/6,7,-5,6);dock(s,Math.PI/6+Math.PI,7,5,6);return 16;},
  croix(K,s){const{add,dock,ant}=K;const R=mulberry(77);
    add(s,new THREE.BoxGeometry(6,20,6),'ind').material=SM(0xb7bcc4,'ind',1,2.5);for(const y of[-6,0,6])add(s,new THREE.BoxGeometry(6.4,0.4,6.4),'d',[0,y,0]);
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.y=i*Math.PI/2;s.add(h);add(h,new THREE.BoxGeometry(17,1.2,2),'l',[11.5,0,0]);
      for(const z of[-1.4,1.4])add(h,new THREE.BoxGeometry(17,0.25,0.25),'d',[11.5,1.2,z]);
      for(let k=0;k<4;k++)for(let j=0;j<1+Math.floor(R()*3);j++)add(h,new THREE.BoxGeometry(2.6,1.4,2.2),R()<0.4?'a':R()<0.5?'g':'l',[6+k*3.2,1.4+j*1.5,0]);
      add(h,new THREE.BoxGeometry(0.4,4,0.4),'y',[19.5,1.5,1.2]);add(h,new THREE.BoxGeometry(0.4,4,0.4),'y',[19.5,1.5,-1.2]);add(h,new THREE.BoxGeometry(0.4,0.4,2.8),'y',[19.5,3.5,0]);}
    dock(s,Math.PI/4,4.2,-8,5);dock(s,-3*Math.PI/4,4.2,-8,5);ant(s,10,6);return 20;},
  serre(K,s){const{add,groove,lathe,dock,ant}=K;
    lathe(s,[[0,-7],[5,-7.2],[10,-4],[10.4,0],[9.6,0.6],[0,0.6]],'ind',40).material=SM(0xb7bcc4,'ind',6,1);groove(s,10.45,-1.6,0.16);groove(s,8,-5.2,0.14);
    add(s,new THREE.SphereGeometry(9.4,40,20,0,Math.PI*2,0,Math.PI/2),'glass',[0,0.6,0]);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const fr=add(s,new THREE.TorusGeometry(9.45,0.12,4,40,Math.PI),'l',[0,0.6,0],[0,a,0]);}
    const gm=toon(0x3fbf6a,0x0a2a12),gm2=toon(0x7ad957,0x0a2a12);for(let i=0;i<9;i++){const a=i*2.4,r=2+i%3*2.2;add(s,new THREE.SphereGeometry(1.4+(i%3)*0.5,10,8),i%2?gm:gm2,[Math.cos(a)*r,2+(i%3)*0.9,Math.sin(a)*r]);}
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.y=i*Math.PI/2+Math.PI/4;s.add(h);add(h,new THREE.BoxGeometry(5,0.4,0.4),'l',[12.5,-3.5,0]);add(h,new THREE.BoxGeometry(8,0.15,4.2),'pan',[19,-3.5,0]);}
    dock(s,0,6,-6.5,5);lathe(s,[[0,-7],[2.2,-7.5],[2.6,-11],[0,-12]],'l',16);ant(s,9.6,4);return 16;},
  raffinerie(K,s){const{add,dock}=K;
    const tr=(x1,y1,z1,x2,y2,z2,t)=>{const a=new V3(x1,y1,z1),b=new V3(x2,y2,z2),l=a.distanceTo(b),o=add(s,new THREE.BoxGeometry(t||0.5,l,t||0.5),'g');o.position.copy(a).add(b).multiplyScalar(0.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),b.clone().sub(a).normalize());};
    for(const x of[-9,9])for(const z of[-3,3])tr(x,-8,z,x,8,z,0.7);for(const y of[-8,0,8])for(const z of[-3,3])tr(-9,y,z,9,y,z,0.6);
    for(let i=0;i<4;i++)tr(-9+i*4.5,-8,-3,-9+(i+1)*4.5,0,-3,0.35);for(let i=0;i<4;i++)tr(-9+i*4.5,0,3,-9+(i+1)*4.5,8,3,0.35);
    for(const [x,y] of[[-5,-4],[0,-4],[5,4]]){add(s,new THREE.SphereGeometry(3.4,20,14),'ind',[x,y,0]).material=SM(0xd8b04a,'ind',1,1);K.groove(s,3.45,0,0.12).position.set(x,y,0);}
    add(s,new THREE.CylinderGeometry(2,2,12,16),'ind',[-4,5,0],[0,0,Math.PI/2]).material=SM(0xb7bcc4,'ind',2,1);
    add(s,new THREE.CylinderGeometry(0.8,1.1,10,8),'l',[7,13,0]);const fl=add(s,new THREE.ConeGeometry(1.2,3,8),new THREE.MeshBasicMaterial({color:0xff9a2b}),[7,19.4,0]);
    add(s,new THREE.BoxGeometry(4,7,4),'ind',[0,-12,0]).material=SM(0xb7bcc4,'hab',1,1);dock(s,0,9,-6,4);dock(s,Math.PI,9,6,4);return 17;},
  cylindre(K,s){const{add,groove,lathe,dock,ant}=K;
    add(s,new THREE.CylinderGeometry(5,5,26,40,1,true),'baie').material=SM(0xc3c8d0,'baie',3,2);
    for(const y of[-13,-6.5,0,6.5,13])groove(s,5.05,y,0.2);
    lathe(s,[[5,13],[4.6,15],[2.6,17],[0,17.6]],'hab',40);lathe(s,[[0,-17.6],[2.6,-17],[4.6,-15],[5,-13]],'hab',40);
    for(let i=0;i<3;i++){const h=new THREE.Group();h.rotation.y=i/3*Math.PI*2;s.add(h);const m=add(h,new THREE.BoxGeometry(0.2,22,5.4),new THREE.MeshToonMaterial({color:0xdfe9ff,gradientMap:grad,emissive:0x203048}),[7.4,-2,0]);m.rotation.z=-0.22;
      add(h,new THREE.BoxGeometry(2.6,0.4,0.4),'l',[5.8,-14,0]);}
    for(let i=0;i<3;i++)dock(s,i/3*Math.PI*2+Math.PI/3,5,-15.5,4);ant(s,17.6,5);return 12;},
  cristal(K,s,col){const{add,dock}=K;
    const core=add(s,new THREE.OctahedronGeometry(9,0),toon(0x1c1a26,0x0a0612),null,null,[1,1.7,1]);
    const eg=new THREE.EdgesGeometry(core.geometry);const ln=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:col}));ln.scale.set(1.01,1.71,1.01);s.add(ln);
    for(const y of[-5,0,5])add(s,new THREE.TorusGeometry(9*(1-Math.abs(y)/15.3)+0.15,0.14,4,4),'w',[0,y,0],[Math.PI/2,0,Math.PI/4]);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2,sh=add(s,new THREE.OctahedronGeometry(1.6,0),toon(0x2a2638,0x120a20),[Math.cos(a)*14,Math.sin(i*1.7)*4,Math.sin(a)*14],[0.3*i,a,0],[0.6,1.8,0.6]);}
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.y=i*Math.PI/2;s.add(h);add(h,new THREE.BoxGeometry(5,0.25,1.6),'w',[8,0,0],[0,0,0.12]);}
    dock(s,Math.PI/4,5,-9,5);return 14;},
};
const ST_DESIGN={prime:'roue',kest:'gyro',ombra:'raffinerie',vesper:'serre',thal:'soucoupe',corvus:'aiguille',veil:'cristal',lumen:'cylindre',
  prime_1:'croix',prime_2:'grappe',kest_1:'aiguille',ombra_1:'croix',vesper_1:'serre',thal_1:'gyro',thal_2:'soucoupe',corvus_1:'raffinerie'};
function buildStationFor(st,col){const g=new THREE.Group(),spin=new THREE.Group();g.add(spin);const K=stKit(col);
  const kind=ST_DESIGN[st.id]||Object.keys(STD)[[...st.id].reduce((a,c)=>a+c.charCodeAt(0),0)%10];
  const inner=new THREE.Group();spin.add(inner);let r=STD[kind](K,inner,col);const sc=st.main?1:0.6;inner.scale.setScalar(sc);r*=sc;
  const bea=new THREE.Mesh(new THREE.TorusGeometry(st.main?30:16,st.main?0.2:0.15,4,72),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.5}));bea.rotation.x=Math.PI/2;g.add(bea);
  g.userData={spin,bea,r,kind,mats:K.M};return g;}
