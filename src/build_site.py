# Builds the hosted site into the folder above src/: one page, its pictures, and a worker that keeps it playable offline
import hashlib,json,os,re,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'..'));os.chdir(here)
subprocess.run([sys.executable,'build.py'],check=True)
h=lambda f:hashlib.sha256(open(os.path.join(root,f),'rb').read()).hexdigest()[:10]
A={}
for d in('web','vendor','icons'):
    for f in sorted(os.listdir(os.path.join(root,d))):
        if not f.startswith('LICENSE'):A[f'{d}/{f}']=h(f'{d}/{f}')
t=open('index.html').read()
t=re.sub(r'<meta name="claude:search"[^>]*>\n','',t)
v=lambda f:f'{f}?v={A[f]}'
fonts=''.join("@font-face{font-family:'%s';font-weight:%d;font-display:swap;src:url(%s) format('woff2')}"%(n,w,v('vendor/'+f)) for n,w,f in[('Alfa Slab One',400,'alfa-slab-one.woff2')]+[('Barlow Semi Condensed',w,f'barlow-semi-condensed-{w}.woff2') for w in(500,600,700)])
t=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>',f'''<meta name="description" content="A 3D war strategy game for one player against computer generals, or two to four players passing one phone.">
<meta name="theme-color" content="#11100f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Thunder"><meta name="format-detection" content="telephone=no">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="{v('icons/icon-180.png')}"><link rel="icon" type="image/png" href="{v('icons/icon-192.png')}">
<style>{fonts}</style>''',t)
t=re.sub(r'<script src="https://cdn[^"]*"></script>',lambda m:f'<script>window.ASSETS={json.dumps({k:x for k,x in A.items() if k.startswith("web/")},separators=(",",":"))}</script>\n<script src="{v("vendor/three.min.js")}"></script>',t)
assert 'https://cdn' not in t and 'googleapis' not in t
t=t.replace('</body>',"<script>if('serviceWorker'in navigator&&/^https:/.test(location.protocol)||location.hostname==='127.0.0.1')addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker&&navigator.serviceWorker.register('sw.js').catch(()=>{}),4000))</script>\n</body>")
open(os.path.join(root,'index.html'),'w').write(t)
json.dump({'name':'Tabletop Thunder','short_name':'Thunder','description':'Conquer the map, one battle at a time.','start_url':'./','scope':'./','display':'standalone','background_color':'#11100f','theme_color':'#11100f','icons':[{'src':v(f'icons/icon-{s}.png'),'sizes':f'{s}x{s}','type':'image/png','purpose':'any maskable'} for s in(192,512)]},open(os.path.join(root,'manifest.webmanifest'),'w'),indent=1)
open(os.path.join(root,'sw.js'),'w').write('''/* Offline play. Files carry a fingerprint in their address, so a stored one never goes stale; the page itself is always checked online first */
const NAME='tabletop-thunder',FILES='''+json.dumps([v(f) for f in A])+''',KEEP=new Set(FILES.map(f=>new URL(f,self.registration.scope).href)),HOME=new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NAME);await c.add(new Request(HOME,{cache:'no-cache'}));const q=[...KEEP];await Promise.all([0,1,2,3].map(async()=>{for(let u;u=q.shift();)if(!await c.match(u))await c.add(u)}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(NAME);for(const r of await c.keys())if(r.url!==HOME&&!KEEP.has(r.url))await c.delete(r);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(NAME);const net=fetch(r).then(async x=>{if(x.ok)await c.put(HOME,x.clone());return x});net.catch(()=>{});const old=await c.match(HOME);if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(s=>setTimeout(()=>s(old),4000))])})());return}
 if(KEEP.has(r.url)||new URL(r.url).origin===location.origin&&/[?&]v=/.test(r.url))e.respondWith((async()=>{const c=await caches.open(NAME),m=await c.match(r.url);if(m)return m;const x=await fetch(r);if(x.ok)c.put(r.url,x.clone());return x})())});
''')
print('built',len(t),'bytes,',len(A),'files')
