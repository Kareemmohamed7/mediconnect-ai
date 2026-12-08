const puppeteer=require('puppeteer-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'dist');const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(ROOT,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(ROOT,'index.html');r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
(async()=>{await new Promise(r=>server.listen(4174,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const pg=await b.newPage();await pg.setViewport({width:390,height:844});
await pg.goto('http://127.0.0.1:4174/signup',{waitUntil:'networkidle0'});
await pg.evaluate(()=>{const els=[...document.querySelectorAll('form .input')];const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
[['منى',0],['01012345678',1],['m2@example.com',2],['12345678',3]].forEach(([v,i])=>{set.call(els[i],v);els[i].dispatchEvent(new Event('input',{bubbles:true}));});
[...document.querySelectorAll('button')].find(b=>b.innerText.includes('إنشاء الحساب')).click();});
await new Promise(r=>setTimeout(r,1500));
await pg.goto('http://127.0.0.1:4174/home',{waitUntil:'networkidle0'});
const out=await pg.evaluate(()=>{const w=document.documentElement.clientWidth;const res=[];
document.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&(r.right>w+1||r.left<-1)){
let chain=[];let n=e;for(let i=0;i<5&&n;i++){chain.push(n.tagName.toLowerCase()+(n.className&&typeof n.className==='string'?'.'+n.className.trim().split(/\s+/).join('.'):'')+'['+Math.round(n.getBoundingClientRect().width)+']');n=n.parentElement;}
res.push({chain:chain.join(' < '),txt:(e.innerText||'').slice(0,40),st:getComputedStyle(e.parentElement).display+'/'+getComputedStyle(e.parentElement).flexWrap});}});
return {scrollW:document.documentElement.scrollWidth,w,res};});
console.log(JSON.stringify(out,null,1));await b.close();server.close();})();
