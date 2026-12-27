// voir.mjs : quels triangles la caméra de l'escale voit-elle, et avec combien de pixels ?
import fs from 'fs';import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('/home/claude/.npm-global/lib/node_modules/playwright');
const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];let b;try{b=await chromium.launch({args});}catch{b=await chromium.launch({args,executablePath:'/usr/bin/google-chrome'});}
const p=await b.newPage();p.on('pageerror',e=>console.log('ERREUR',e.message));const R='/root/.cache/modelisation-3d/node_modules/three/build/';
await p.route('**/*',r=>{const u=new URL(r.request().url()).pathname;if(u==='/')return r.fulfill({contentType:'text/html',body:'<canvas id=c></canvas>'});if(u==='/pos')return r.fulfill({body:fs.readFileSync('jeu/pos.f32')});return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(R+u.slice(1))});});
await p.goto('http://m/');
const res=await p.evaluate(async()=>{const T=await import('/three.module.js'),pos=new Float32Array(await(await fetch('/pos')).arrayBuffer()),n=pos.length/9,W=1600,g=new T.BufferGeometry(),c=new Uint8Array(n*9);
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=i+1;c[i*9+k*3]=v&255;c[i*9+k*3+1]=v>>8&255;c[i*9+k*3+2]=v>>16;}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('co',new T.BufferAttribute(c,3,true));
 const R=new T.WebGLRenderer({canvas:document.querySelector('#c'),antialias:false}),S=new T.Scene();S.add(new T.Mesh(g,new T.ShaderMaterial({vertexShader:'attribute vec3 co;varying vec3 v;void main(){v=co;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'})));
 const mx=new Uint32Array(n),e=20,out=[];let nb=0;
 for(const [asp,larg] of[[2.16,1],[1.78,1],[1.2,1],[.56,0]])for(const ang of[.12,.3,.41,.5,.59,.75,.95])for(const hub of[1,1.08,.8])for(const h of[larg?.3:.42,larg?.2:.3,larg?.42:.55]){
  const H=Math.round(asp>1?W/asp:1400),w=Math.round(H*asp);R.setSize(w,H,false);const rt=new T.WebGLRenderTarget(w,H),fov=larg?50:54,cam=new T.PerspectiveCamera(fov+ (ang===.5?0:6),asp,.1,400),d=Math.min(e*(larg?1.62:2.35)*hub,43),cy=3;
  cam.position.set(Math.min(28,Math.sin(ang)*d),cy+e*h,Math.cos(ang)*d);cam.lookAt(0,cy+e*.07,-e*.1);cam.updateMatrixWorld();R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.render(S,cam);const px=new Uint8Array(w*H*4);R.readRenderTargetPixels(rt,0,0,w,H,px);rt.dispose();const k=new Uint32Array(n);for(let i=0;i<px.length;i+=4){const v=px[i]|px[i+1]<<8|px[i+2]<<16;if(v)k[v-1]++;}for(let i=0;i<n;i++)if(k[i]>mx[i])mx[i]=k[i];nb++;}
 return{mx:Array.from(mx),nb};});
fs.writeFileSync('jeu/vus.json',JSON.stringify(res.mx));console.log(res.nb,'vues,',res.mx.filter(v=>v>0).length,'triangles vus sur',res.mx.length);await b.close();
