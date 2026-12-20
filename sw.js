const files={"app.29cd1a51da66.js":"29cd1a51da66b1fd038299b01603f40ce4c6f29948158cba5c61d0063a841122","catalog.e8a775da5d62.json":"e8a775da5d6297a3ee6fd2dc2c5f3bd926115ffd12cf0fff7e1c3f8e581e2c12","CodeMirror-LICENSE.txt":"168a4becc968f5001e2ee2e0291b6e4daabafc1894a11ade1e11d56e96096e07","editor.9f2ca6bcf35d.js":"9f2ca6bcf35dbc41243616a373a1c9d98b429e8f22e502dc40913e9700c0752b","index.html":"3db31cc25b43571d43492e7ececbf2d6c6a438b5142c21f502a566a5a57de8b3","LICENSE":"cccf6b6fdb3dc9d59be406ad89f05b44aa54a233f75ebc302aee6f6563f2f617","runtime-2eb278f19f96/bin/clang.wasm.gz":"b1174438d9a67b7ff11e623541b9a0572c024a9e798084b9b021dd9da2da0874","runtime-2eb278f19f96/bin/lld.wasm.gz":"f842a9b5df3c6d326f0260bfd313c11c2e22bc8b8ae0387deede9a4af55779cd","runtime-2eb278f19f96/bin/memfs.wasm.gz":"cbca9e27ceafbca840603a39fc71e4f83bfb085237c8eab84fd0401ac76806c7","runtime-2eb278f19f96/bin/sysroot.tar.gz":"195e8083bace1baf86014f134a210db354cd77825988eaac7d262161cf496c4f","runtime-2eb278f19f96/compiler.js":"ad11c047428e9f0ad72283923bcbdc6eb3a116f4b3c01ada3466fb90135b4d6a","runtime-2eb278f19f96/runtime-manifest.v1.json":"1420808d0391ff2d8a2fdf2a9f6bbce8f728e06b1ed1651029ed80b226101444","set0.adac86c139df.json":"adac86c139dfa941e82de49b391188ff18cb9daeff14e1ded350940e91beda98","set10.c5d2989ad638.json":"c5d2989ad6385d164f69db14d90783b68ac5d3ada9d77bd99336f6f4be0d9fc4","set100.d9af59efb1a1.json":"d9af59efb1a1bbc2f762e0767099455e7a4183aa2b5d11528181cbb179d390b2","set110.20d2703e8996.json":"20d2703e899680be57aed5d897e6dbc57fa8336a43e9620a946567d92749b62e","set120.3b5015232676.json":"3b5015232676426d19c9987ebf4e0011cfdfca04b7d8800b6b4e6ad8d0e41eb4","set130.6a62dbc1899c.json":"6a62dbc1899ca33b0b88a44821978658f36f520d0c07cfd413d0f299312fd7e8","set20.0a74719e582a.json":"0a74719e582a57c5d9a3e83fb4337869466e9cf7cf42e0263fc4ba8c08b2b41d","set30.8d450107c9be.json":"8d450107c9bef9697a8dd552992c85c841d3f754923b1270e6d37ae1d60b2e16","set40.aff94bdee494.json":"aff94bdee494cf02bf3a23f0e6ab5b06a6d4c1d0b5f67900dbceb32c04cd4a20","set50.7930c708b2ce.json":"7930c708b2ce2b902f543afe8474fb65ee08cd86eee86ca68b1d699a744d65d9","set60.4413b9b443b0.json":"4413b9b443b0e4e3d5ca7235eecaaec93d045b2bfdc26c107bcd165254f7fc37","set70.a06b14dd549d.json":"a06b14dd549d26b937ccd9d2b6ca9bd9399e05df9a68cf4f7fd53cc4cb850bf1","set80.de16b5a2cf10.json":"de16b5a2cf10099904ee9adb4f5000998d898273e400d8f3ef43f61fc5b4f96f","set90.139786e65286.json":"139786e65286a56b7501f96f991ec2f8a33b9f379b09e1def202b2e81824f271","style.47a41c851f5b.css":"47a41c851f5bb161d22d8e9df3d85622555eb335bd4f4ee7424f54ef9d05156a","THIRD-PARTY-NOTICES.md":"3fcb0bb5521ed2a4e769794a2c27413b62f3f7a2decb11e395a7e484eadb6ae2","worker.b34c1eafb538.js":"b34c1eafb53808106d075d50f45d2396a53919232da287597f700f8c63efa5b2"};
const prefix='yanma-offline-',cacheName=prefix+'7479efaf096076';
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