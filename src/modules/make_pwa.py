import re,hashlib,json,os
D='/home/claude/pwa';s=open('/home/claude/fret-neon/index.html').read()
fonts=''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;font-display:swap;src:url(fonts/{f}-latin-{w}-normal.woff2) format('woff2')}}\n" for fam,f,ws in [('Chakra Petch','chakra-petch',(500,600,700)),('Barlow','barlow',(400,500,600,700))] for w in ws)
head='''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0b0d13">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Cargo Quest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" href="icons/icon-192.png">
<style>'''+fonts+'''</style>'''
s=re.sub(r'<link rel="preconnect"[^>]*>\n<link rel="preconnect"[^>]*>\n<link href="https://fonts.googleapis.com[^>]*>',head,s,1)
s=s.replace('<title>Cargo Quest — prototype</title>','<title>Cargo Quest</title>')
s=s.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js')
tail='''<script>
if('serviceWorker' in navigator)addEventListener('load',()=>{const had=!!navigator.serviceWorker.controller;let done=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done){done=true;location.reload();}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update();setInterval(()=>r.update(),300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update();});}).catch(()=>{});});
(function(){const standalone=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone;
 const go=()=>{try{if(!standalone&&document.documentElement.requestFullscreen&&!document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{});}catch(e){}};
 addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#bStart'))go();},true);})();
</script>
</body>'''
assert s.count('</body>')==1
s=s.replace('</body>',tail)
open(D+'/index.html','w').write(s)
files=['./','index.html','three.min.js','manifest.webmanifest']+['fonts/'+f for f in sorted(os.listdir(D+'/fonts'))]+['icons/'+f for f in sorted(os.listdir(D+'/icons'))]
h=hashlib.sha1(s.encode()).hexdigest()[:10]
open(D+'/sw.js','w').write(f'''const V='cargoquest-{h}';const FILES={json.dumps(files)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{{cache:'reload'}})))).then(()=>self.skipWaiting()));}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));}});
// page : réseau d'abord (mises à jour), cache si hors ligne ; le reste : cache d'abord
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){{e.respondWith(fetch(r,{{cache:'no-store'}}).then(res=>{{const c=res.clone();caches.open(V).then(x=>x.put('index.html',c));return res;}}).catch(()=>caches.match('index.html')));return;}}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));}});
''')
json.dump({"name":"Cargo Quest","short_name":"Cargo Quest","description":"Livraisons spatiales en cel shading","lang":"fr","start_url":"./","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"landscape","background_color":"#0b0d13","theme_color":"#0b0d13",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icons/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(D+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
print('ok',h)
