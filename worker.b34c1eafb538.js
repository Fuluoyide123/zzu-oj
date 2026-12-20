const root=new URL('./runtime-2eb278f19f96/',location.href);
const nativeFetch=self.fetch.bind(self);
self.fetch=async (resource,options)=>{
 let response,last;
 for(let attempt=0;attempt<3;attempt++){
  try{
   response=await nativeFetch(resource,options);
   if(response.ok)return response;
   last=new Error('HTTP '+response.status);
   if(response.status<500&&response.status!==429)break;
  }catch(e){last=e}
  if(attempt<2){postMessage({type:'retry',n:attempt+1});await new Promise(resolve=>setTimeout(resolve,800*(attempt+1)))}
 }
 throw last;
};
importScripts(new URL('compiler.js',root).href);
let compiler,index=0,overflow=false;
self.startCase=()=>postMessage({type:'start',index});
self.guard=n=>{if(n>65536){overflow=true;throw Error('输出超限')}};
self.onmessage=async({data:{code,tests,rule}})=>{
 try{
 if(!compiler) compiler=await clangWasm.createCompiler('cpp',{std:'gnu++17',baseUrl:root,onProgress:v=>postMessage({type:'load',v})});
 postMessage({type:'compile'});
 let verdict='AC';
 for(index=0;index<tests.length;index++){
  overflow=false;
  const [input,expected]=tests[index];
  let result=await compiler.run(code,input);
  const {stdout,stderr,errors,exitCode,runMs,compileMs}=result;
  if(overflow)throw Error('输出超限');
  if(errors.length)return postMessage({type:'end',status:'CE',detail:errors.join('\n').slice(0,6000)});
  let ok=expected==null||check(stdout,expected,input,rule);
  let status=exitCode!==0?'RE':ok?'AC':'WA';
  postMessage({type:'case',index,status,stdout,stderr,runMs,compileMs});
  if(status==='WA')verdict='WA';
  if(status==='RE')return postMessage({type:'end',status});
 }
 postMessage({type:'end',status:verdict});
 }catch(e){postMessage({type:'end',status:overflow?'OLE':compiler?'RE':'ERR',detail:String(e).slice(0,1500)})}
};
function check(actual,expected,input,rule){
 if(rule==='peak'){
  const [n,m,...a]=input.trim().split(/\s+/).map(Number),v=actual.trim().split(/\s+/);
  if(v.length!==2||!v.every(x=>/^\d+$/.test(x)))return false;
  const [x,y]=v.map(Number),j=x*m+y;
  return x<n&&y<m&&(!x||a[j]>a[j-m])&&(x===n-1||a[j]>a[j+m])&&(!y||a[j]>a[j-1])&&(y===m-1||a[j]>a[j+1]);
 }
 if(rule==='exact'||rule==='char'){
  const norm=s=>s.replace(/\r/g,'').replace(/\n+$/,'');
  return norm(actual)===norm(expected)
 }
 if(typeof rule==='number')return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(actual.trim())&&Math.abs(Number(actual)-Number(expected))<=rule;
 return actual.trim().replace(/\s+/g,' ')===expected.trim().replace(/\s+/g,' ')
}
