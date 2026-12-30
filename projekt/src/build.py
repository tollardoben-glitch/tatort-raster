import base64,os
d=os.path.dirname(os.path.abspath(__file__));r=lambda n:open(os.path.join(d,n),encoding='utf-8').read()
f=''
for fam,w,n in [('Special Elite',400,'special-elite-latin-400-normal'),('Vollkorn',400,'vollkorn-latin-400-normal'),('Vollkorn',600,'vollkorn-latin-600-normal'),('Vollkorn',900,'vollkorn-latin-900-normal')]:
    b=base64.b64encode(open(os.path.join(d,'fonts',n+'.woff2'),'rb').read()).decode()
    f+="@font-face{font-family:'%s';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(fam,w,b)
h=r('app.html')
for k,v in [('FONTS',f),('CSS',r('style.css')),('ENGINE',r('engine.js')),('STORIES',r('stories.js')),('ART',r('art.js')),('EXTRA',r('extra.js')),('ICH',r('ich.js')),('APP',r('app.js'))]: h=h.replace('/*%s*/'%k,v)
o=os.path.join(d,'..','tatort-raster.html');open(o,'w',encoding='utf-8').write(h);print(os.path.getsize(o)//1024,'KB')

# Installierbare Web-App (Ordner pwa/)
import hashlib,json
p=os.path.join(d,'..','pwa')
head="""<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Tatort-Raster">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
</head>"""
reg="<script>if('serviceWorker' in navigator)addEventListener('load',function(){var had=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',function(){if(had&&document.getElementById('game').hidden&&document.getElementById('ov').hidden)location.reload()});navigator.serviceWorker.register('sw.js').catch(function(){})})</script>\n</body>"
i=h.index('</head>');q=h[:i]+head+h[i+7:]
i=q.rindex('</body>');q=q[:i]+reg+q[i+7:]
open(os.path.join(p,'index.html'),'w',encoding='utf-8').write(q)
open(os.path.join(p,'manifest.webmanifest'),'w',encoding='utf-8').write(json.dumps({"id":"./","name":"Tatort-Raster","short_name":"Tatort-Raster","description":"Krimi-Logikrätsel: Verdächtige platzieren, Mörder anklagen.","lang":"de-CH","start_url":"./","scope":"./","display":"standalone","background_color":"#1c1829","theme_color":"#1c1829","categories":["games"],"icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-maskable.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=1))
v=hashlib.sha1(q.encode()).hexdigest()[:10]
open(os.path.join(p,'sw.js'),'w').write("""var C='tatort-raster-%s',F=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(u){return new Request(u,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('tatort-raster-')===0&&n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;var nav=e.request.mode==='navigate';e.respondWith(caches.open(C).then(function(c){return c.match(nav?'./':e.request,{ignoreSearch:true})}).then(function(r){return r||fetch(e.request)}))});
"""%v)
