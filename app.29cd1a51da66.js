const $=id=>document.getElementById(id);
const oldTemplate='#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // 在这里编写代码\n    \n    return 0;\n}\n';
let cm,loadingEditor,routeNumber=0;
const sections=["set0.adac86c139df.json","set10.c5d2989ad638.json","set20.0a74719e582a.json","set30.8d450107c9be.json","set40.aff94bdee494.json","set50.7930c708b2ce.json","set60.4413b9b443b0.json","set70.a06b14dd549d.json","set80.de16b5a2cf10.json","set90.139786e65286.json","set100.d9af59efb1a1.json","set110.20d2703e8996.json","set120.3b5015232676.json","set130.6a62dbc1899c.json"],loading=new Map();
async function getJSON(file){
 const response=await fetch(file);
 if(!response.ok)throw Error('HTTP '+response.status);
 return response.json()
}
function loadSet(i){
 const k=Math.floor(i/10);
 if(!loading.has(k)){
  loading.set(k,getJSON('./'+sections[k]).then(items=>{
   items.forEach((entry,j)=>Object.assign(tasks[10*k+j],entry))
  }).catch(e=>{loading.delete(k);throw e}))
 }
 return loading.get(k)
}
function loadEditor(){
 if(cm)return Promise.resolve();
 if(!loadingEditor){
  loadingEditor=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');
   tag.src='./editor.9f2ca6bcf35d.js';
   tag.onload=()=>{
    try{cm=CodeMirror($('editor'),{mode:'text/x-c++src',lineNumbers:true,matchBrackets:true,autoCloseBrackets:true,indentUnit:4,tabSize:4,extraKeys:{Tab:c=>c.somethingSelected()?c.indentSelection('add'):c.replaceSelection('    '),'Ctrl-Enter':()=>go(false)}});
cm.on('change',()=>{if(!changing)$('saved').textContent=save('code'+id,cm.getValue())?'已保存到本机':'保存失败'});
     resolve()
    }catch(error){reject(error)}
   };
   tag.onerror=()=>{tag.remove();reject(Error('编辑器加载失败'))};
   document.head.appendChild(tag)
  }).catch(error=>{loadingEditor=null;throw error})
 }
 return loadingEditor
}
function mobileMode(write){
 $('workspace').classList.toggle('writing',write);
 $('readTask').setAttribute('aria-pressed',String(!write));
 $('writeCode').setAttribute('aria-pressed',String(write));
 if(write)requestAnimationFrame(()=>cm?.refresh())
}
$('retry').onclick=()=>route();
$('readTask').onclick=()=>mobileMode(false);
$('writeCode').onclick=()=>mobileMode(true);
window.addEventListener('resize',()=>cm?.refresh());
$('offline').onclick=async()=>{
 const note=$('offnote'),btn=$('offline');
 if(!navigator.serviceWorker||!window.caches){note.textContent='当前环境不支持离线缓存。请使用 HTTPS 或本机回环地址。';return}
 btn.disabled=true;
 note.textContent='正在准备离线练习，请保持页面打开…';
 try{
  await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  const reg=await navigator.serviceWorker.ready;
  if(reg.waiting)throw Error('有新版可用。请关闭本站所有标签页，重新打开后再准备离线练习。');
  await new Promise((resolve,reject)=>{
   const channel=new MessageChannel();
   let timer;
   function reset(){clearTimeout(timer);timer=setTimeout(()=>reject(Error('下载超时，请重试。')),180000)}
   reset();
   channel.port1.onmessage=({data})=>{
    if(data.progress){note.textContent='已校验 '+data.progress+' / '+data.total+' 个文件';reset();return}
    clearTimeout(timer);channel.port1.close();
    if(data.ok)resolve();else reject(Error('下载或校验失败，请检查网络与可用空间后重试。'))
   };
   reg.active.postMessage('prepare',[channel.port2])
  });
  note.textContent='离线练习已准备好。请用同一浏览器和网址访问，清理缓存后需重新准备。'
 }catch(e){note.textContent=e.message}
 finally{btn.disabled=false}
};
let tasks=[],id=0,group=0,busy=false,worker,timer,changing=false;
const key=k=>'yanma.v1.'+k;
function read(k){try{return localStorage.getItem(key(k))}catch{return null}}
function save(k,v){try{localStorage.setItem(key(k),v);return true}catch{$('local').textContent='无法保存';return false}}
const no=i=>'P'+(1001+i),status=i=>Number(read('status'+i))||0;
let page=0,matched=[],pageSize=15;
function movePage(p){page=p;list();window.scrollTo(0,0)}
$('pgPrev').onclick=()=>movePage(page-1);
$('pgNext').onclick=()=>movePage(page+1);
$('jump').onchange=()=>movePage(+$('jump').value);
let year=0;
function selectGroup(next){
 group=next;page=0;
 [...$('tabs').children].forEach((b,i)=>b.classList.toggle('selected',group===i));
 $('search').value='';$('filter').selectedIndex=0;
 if(group!==3){year=0;$('variants').checked=false}
 list()
}
$('yearbuttons').onclick=e=>{if(e.target.dataset.y!==undefined){year=+e.target.dataset.y;page=0;list()}};
$('variants').onchange=()=>{page=0;list()};
function list(){
 $('years').hidden=group!==3;
 const inYear=t=>t.year&&(!year||t.year===year);
 const primary=tasks.map((t,i)=>inYear(t)&&!t.variant?i:-1).filter(i=>i>=0);
 $('yearscore').textContent='主卷已通过 '+primary.filter(i=>status(i)===2).length+' / '+primary.length+' 题';
 [...$('yearbuttons').children].forEach(b=>b.classList.toggle('active',+b.dataset.y===year));
 const query=$('search').value.trim().toLowerCase(),f=$('filter').selectedIndex;
 matched=tasks.map((_,i)=>i).filter(i=>{
 const t=tasks[i];
 return (group!==3||(inYear(t)&&(!t.variant||$('variants').checked)))&&(!group||group===t.group)&&(!f||status(i)===f-1)&&(no(i)+' '+html(t.title)+' '+html(t.tag)+' '+t.vol+'篇 '+t.num).toLowerCase().includes(query)
 });
 const pages=Math.max(1,Math.ceil(matched.length/pageSize));
 page=Math.max(0,Math.min(page,pages-1));
 $('total').textContent='共 '+matched.length+' 题';
 $('jump').innerHTML=Array.from({length:pages},(_,k)=>'<option value="'+k+'">第 '+(k+1)+' / '+pages+' 页</option>').join('');
 $('jump').value=page;
 $('pgPrev').disabled=page===0;$('pgNext').disabled=page===pages-1;
 let done=tasks.filter((_,i)=>status(i)===2).length;
 $('progress').textContent='已通过 '+done+' / '+tasks.length+' 题　 ·　'+Math.round(done*100/tasks.length)+'%';
 $('track').innerHTML='<i class="fill" style="width:'+100*done/tasks.length+'%"></i>';
 $('resume').textContent=read('last')===null?'开始练习　→':'继续练习　→';
 $('rows').innerHTML=matched.slice(page*pageSize,(page+1)*pageSize).map(i=>{
  const t=tasks[i],s=status(i);
  return '<button class="row" data-i="'+i+'"><span>'+no(i)+'</span><b>'+html(t.title)+(t.year?'<small class="yearbadge">'+t.year+' · '+(t.variant?'变体':t.num.split(' · ')[1])+'</small>':'')+'</b><span>'+html(t.tag)+'</span><span><i style="font-style:normal" class="pill '+(!t.hard?'':'mid')+'">'+(!t.hard?'简单':'中等')+'</i></span><span class="'+['muted','bad','ok'][s]+'">'+['未提交','待通过','✓ 已通过'][s]+'</span><span>›</span></button>'
 }).join('')||'<footer>没有匹配的题目，试试其他关键词或筛选条件。</footer>'
}
$('tabs').onclick=e=>{if(e.target.tagName!=='BUTTON')return;const next=[...$('tabs').children].indexOf(e.target);selectGroup(next);history.replaceState(null,'',next===3?'#past':location.pathname)};
$('search').oninput=$('filter').onchange=()=>{page=0;list()};
$('rows').onclick=e=>{let b=e.target.closest('button');if(b)location.hash=no(+b.dataset.i)};
$('resume').onclick=()=>location.hash=no(tasks[Number(read('last'))]?Number(read('last')):0);
$('help').onclick=()=>$('guide').showModal();
$('home').onclick=$('all').onclick=()=>{selectGroup(0);location.hash=''};
$('back').onclick=()=>location.hash=group===3?'past':'';
$('prev').onclick=()=>location.hash=no(matched[matched.indexOf(id)-1]);
$('next').onclick=()=>location.hash=no(matched[matched.indexOf(id)+1]);
function report(v,d,cls=''){
 $('verdict').textContent=v;$('verdict').className=cls;$('detail').textContent=d;$('report').scrollTop=0
}
function html(value){
 const span=document.createElement('span');span.textContent=value;return span.innerHTML;
}
async function route(){
 const ticket=++routeNumber;
 $('retry').hidden=true;
 $('pending').hidden=true;
 $('rows').removeAttribute('aria-busy');
 document.title='研码 · C++ 机试练习';
 $('inspect').hidden=true;$('results').close();
 if(busy)stop();
 const i=Number(location.hash.slice(2))-1001,t=tasks[i];window.scrollTo(0,0);
 $('workspace').hidden=!t;$('catalog').hidden=!!t;
 if(!t){if(location.hash==='#past'&&group!==3)selectGroup(3);else if(location.hash!=='#past'&&group===3)selectGroup(0);else list();return}
 $('workspace').hidden=true;
 $('pending').hidden=false;
 $('pendingNote').textContent='正在加载题目和编辑器…';
 try{await Promise.all([loadEditor(),loadSet(i)])}
 catch(error){
  if(ticket===routeNumber){
   $('pendingNote').textContent='题目加载失败，请检查网络后重试。';
   $('retry').hidden=false;
  }
  return
 }
 if(ticket!==routeNumber)return;
 $('pending').hidden=true;
 $('workspace').hidden=false;
 Object.assign(t,tasks[i]);
 document.title=no(i)+' '+t.title+' · 研码';
 id=i;save('last',i);
 mobileMode(false);
 if(!matched.includes(i)){
  if(t.year){year=t.year;$('variants').checked=!!t.variant;selectGroup(3)}
  else selectGroup(0)
 }
 const pos=matched.indexOf(i);page=Math.floor(pos/pageSize);
 $('prev').disabled=pos<=0;$('next').disabled=pos===matched.length-1;
 $('crumb').textContent=(t.year?t.num:t.vol+'篇 '+t.num)+'　/　'+no(i);
 $('statement').innerHTML='<small>'+no(i)+'　 /　'+t.vol+' '+html(t.num)+'　 /　'+html(t.tag)+'</small><h2>'+html(t.title)+'</h2><span class="pill">'+(!t.hard?'简单':'中等')+'</span>　<small>'+t.tests.length+' 个测试点　·　每组 3 秒</small><h3>题目描述</h3><p>'+html(t.desc)+'</p><h3>输入格式</h3><p>'+html(t.inp)+'</p><h3>输出格式</h3><p>'+html(t.op)+'</p><h3>数据范围</h3><p>'+html(t.lim)+'</p><h3>样例输入</h3><pre>'+html((t.tests[0][0].trimEnd()||'（无输入）'))+'</pre><h3>样例输出</h3><pre>'+html(t.tests[0][1])+'</pre>';
 if(t.year){
 const note=document.createElement('p');note.className='edition';
 note.textContent=t.variant?'变体 · '+t.variant:'主卷 · 根据配套题册和参考答案整理，数据范围为本站练习约定。';
 $('statement').querySelector('h3').before(note);
 }
 $('statement').scrollTop=0;const draft=read('code'+i);changing=true;cm.setValue(draft && draft!==oldTemplate ? draft : '');cm.clearHistory();changing=false;
 cm.refresh();cm.setCursor(0,0);cm.scrollTo(0,0);
 $('saved').textContent=cm.getValue()?'已恢复草稿':'自动保存';
 $('stdin').value=t.tests[0][0];report('运行结果','运行可查看自定义输出，提交将检查全部测试点。');
 $('state').textContent=status(i)===2?'✓ 本题已通过':'本地编译 · Clang'
}

$('reset').onclick=()=>{if(confirm('确定清空当前题目的代码？')){cm.setValue('');cm.setCursor(0,0);cm.focus()}};
$('sample').onclick=()=>$('stdin').value=tasks[id].tests[0][0];
function lock(on){
 busy=on;$('stop').hidden=!on;
 for(const x of ['run','submit','reset','stdin','sample'])$(x).disabled=on;
 cm.setOption('readOnly',on)
}
function stop(){clearTimeout(timer);worker?.terminate();worker=null;lock(false);$('state').textContent='已停止';report('已停止','可以修改代码后重试。')}
$('stop').onclick=stop;$('run').onclick=()=>go(false);$('submit').onclick=()=>go(true);
const labels={AC:'通过',WA:'答案错误',CE:'编译错误',RE:'运行错误',TLE:'运行超时',OLE:'输出超限',ERR:'工具加载失败'};
function go(submit){
 if(busy||!cm||!tasks[id]?.tests)return;
 let tests=submit?tasks[id].tests:[[$('stdin').value,null]],count=0,index=0,ms=0,out='',compile=0;
 const cases=[];
 $('inspect').hidden=true;
 lock(true);report('准备中','首次运行需下载约 29 MB 的编译工具，代码留在当前浏览器。');
 function finish(s,msg=''){
  clearTimeout(timer);
  if(['TLE','ERR','RE','OLE'].includes(s)){worker?.terminate();worker=null}
  lock(false);
  if(submit&&s!=='ERR'&&status(id)!==2)save('status'+id,s==='AC'?2:1);
  let caption=s==='AC'&&!submit?'运行完成':s+' · '+labels[s];
  if(submit&&s!=='CE'&&s!=='ERR'){
   if(!cases[index]&&s!=='AC')cases[index]={status:s,stdout:msg||labels[s]};
   $('inspect').hidden=false;
   $('inspect').onclick=()=>showCases(tests,cases,count);
  }
  let note=submit&&s!=='CE'&&s!=='ERR'?'已通过 '+count+' / '+tests.length+' 组'+(['CE','ERR','AC'].includes(s)?'':s==='WA'?'　首错 #'+(cases.findIndex(c=>c.status==='WA')+1):'　中止 #'+(index+1))+'\n':'';
  $('state').textContent=compile?'编译 '+compile+' ms · 执行 '+ms+' ms':'本地编译 · Clang';
  report(caption,note+(msg||out||(s==='AC'?'全部测试通过。':'请检查程序后重试。')),s==='AC'?'ok':'bad')
 }
 function wait(n,s,m){clearTimeout(timer);timer=setTimeout(()=>finish(s,m),n)}
 $('state').textContent='准备编译器…';wait(180000,'ERR','下载超时，请检查网络后重试。');
 try{
 worker??=new Worker('worker.b34c1eafb538.js');
 worker.onerror=e=>finish('ERR',e.message||'请检查网络并刷新网页。');
 worker.onmessage=({data:d})=>{
 if(d.type==='retry')$('state').textContent='网络重试 '+d.n+'/2';
 if(d.type==='load'){
  $('state').textContent='加载 '+Math.round(d.v*100)+'%';
  wait(180000,'ERR','编译器加载超时，请检查网络后重试。')
 }
 if(d.type==='compile'){$('state').textContent='编译中…';report('正在编译','C++17 · WebAssembly');wait(60000,'ERR','编译超时，请简化代码后重试。')}
 if(d.type==='start'){
  index=d.index;$('state').textContent=submit?'测试 '+(index+1)+' / '+tests.length:'运行中…';wait(3000,'TLE','单组超过 3 秒，请检查循环及算法耗时。')
 }
 if(d.type==='case'){
  clearTimeout(timer);ms+=d.runMs;compile+=d.compileMs;
  cases[index]=d;
  if(d.status==='AC')count++;
  if(!submit)out=(d.stdout||'（无标准输出）')+(d.stderr?'\n标准错误\n'+d.stderr:'');
  else if(d.status!=='AC'&&!out)out=('输入\n'+tests[index][0].slice(0,300)+'\n参考输出\n'+(tests[index][1]||'（空）').slice(0,300)+'\n实际输出\n'+(d.stdout||'（空）').slice(0,300)+'\n'+d.stderr).slice(0,1600);
  wait(60000,'ERR','处理超时，请重新运行。')
 }
 if(d.type==='end')finish(d.status,d.detail)
 };
 worker.postMessage({code:cm.getValue(),tests,rule:tasks[id].peak?'peak':tasks[id].exact?'exact':tasks[id].char?'char':tasks[id].eps||null})
 }catch(e){finish('ERR',e.message)}
}
async function boot(){
 try{
  tasks=await getJSON('./catalog.e8a775da5d62.json');
  onhashchange=route;await route();
 }catch{
  $('rows').textContent='题库加载失败。';
  const btn=document.createElement('button');btn.textContent='重新加载';btn.onclick=boot;$('rows').append(btn)
 }
}
boot();
function showCases(tests,cases,count){
 const box=$('points');box.replaceChildren();
 $('score').textContent=no(id)+' · 通过 '+count+' / '+tests.length;
 function select(i){
  const item=cases[i];
  [...box.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  $('pointTitle').textContent='测试点 #'+(i+1)+'　'+labels[item.status]+(item.runMs==null?'':'　'+item.runMs+' ms');
  $('given').textContent=tests[i][0];
  $('expected').textContent=tests[i][1]||'（空）';
  $('actual').textContent=item.stdout||item.stderr||'（空）';
  for(const k of ['given','expected','actual'])$(k).scrollTop=0;
  $('reuse').onclick=()=>{$('stdin').value=tests[i][0];$('results').close();$('stdin').focus()};
 }
 tests.forEach((_,i)=>{
  let b=document.createElement('button'),item=cases[i];
  b.disabled=!item;b.textContent=(i+1)+' · '+(item?.status||'未测');
  b.className=!item?'':item.status==='AC'?'ok':'bad';
  b.onclick=()=>select(i);box.append(b)
 });
 select(Math.max(0,cases.findIndex(c=>c.status!=='AC')));
 $('results').showModal();$('results').scrollTop=0
}
