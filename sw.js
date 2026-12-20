const files={"runtime-2eb278f19f96/bin/clang.wasm.gz": "b1174438d9a67b7ff11e623541b9a0572c024a9e798084b9b021dd9da2da0874", "runtime-2eb278f19f96/bin/lld.wasm.gz": "f842a9b5df3c6d326f0260bfd313c11c2e22bc8b8ae0387deede9a4af55779cd", "runtime-2eb278f19f96/bin/memfs.wasm.gz": "cbca9e27ceafbca840603a39fc71e4f83bfb085237c8eab84fd0401ac76806c7", "runtime-2eb278f19f96/bin/sysroot.tar.gz": "195e8083bace1baf86014f134a210db354cd77825988eaac7d262161cf496c4f", "runtime-2eb278f19f96/compiler.js": "69e7d9c99786850f315ff17b286435dd0bc9b424f0a51b30c1f11fabb8a0f483", "runtime-2eb278f19f96/runtime-manifest.v1.json": "1420808d0391ff2d8a2fdf2a9f6bbce8f728e06b1ed1651029ed80b226101444", "worker.b34c1eafb538.js": "b34c1eafb53808106d075d50f45d2396a53919232da287597f700f8c63efa5b2", "index.html": "b1052a8cfb6f694737cb00f3cbc37936a256a2b3ea2f6e52a233da7251d3e639"};
const prefix='yanma-offline-',cacheName=prefix+'b1052a8cfb6f69';
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
let running;
async function prepare(port){
 const cache=await caches.open(cacheName);
 const names=Object.keys(files);
 let done=0;
 for(const path of names){
  const url=new URL(path==='index.html'?'./':path,self.registration.scope);
  const saved=await cache.match(url);
  if(!saved){
   const response=await fetch(url,{cache:'default'});
   if(!response.ok)throw Error(path);
   const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
   if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==files[path])throw Error(path);
   await cache.put(url,response)
  }
  port.postMessage({progress:++done,total:names.length})
 }
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
}
self.addEventListener('message',event=>{
 if(event.data!=='prepare'||!event.ports[0])return;
 const port=event.ports[0];
 running??=prepare(port).finally(()=>{running=null});
 event.waitUntil(running.then(()=>port.postMessage({ok:true}),()=>port.postMessage({ok:false})))
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const name=req.url.slice(self.registration.scope.length).split(/[?#]/)[0]||'index.html';
 if(!Object.hasOwn(files,name))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const cached=await cache.match(new URL(name==='index.html'?'./':name,self.registration.scope));
  if(!cached)return fetch(req);
  if(name!=='index.html')return cached;
  try{const fresh=await fetch(req,{signal:AbortSignal.timeout(4000)});if(fresh.ok)return fresh}catch{}
  return cached
 })())
});