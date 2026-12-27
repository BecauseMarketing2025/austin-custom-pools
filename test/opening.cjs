// node test/opening.cjs <width> <height> <out> : the Home opening at set moments, then along the scroll, then the phone menu
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../site'),T={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
(async()=>{const [w,h,out]=process.argv.slice(2);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:+w<800});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver|ERR_FAILED/.test(m.text()))console.log(m.text().slice(0,300))});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route(/wixstatic/,r=>/f757a755/.test(r.request().url())?r.fulfill({path:'/tmp/st/aerial.jpg',contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}}):r.abort());
await p.goto(`http://localhost:${s.address().port}/index.html`);await p.waitForFunction('window.__acpHero',null,{timeout:20000});await p.waitForTimeout(1500);
const shot=async(n)=>p.screenshot({path:`${out}${n}.jpg`,type:'jpeg',quality:80});let i=0;
for(const t of [.4,1.1,1.7,2.4,4.2]){await p.evaluate(t=>__acpHero.still(t),t);await p.waitForTimeout(900);await shot('a'+i++)}i=0;
for(const k of [.15,.3,.45,.58,.64,.7,.8,.95]){await p.evaluate(k=>{const e=document.querySelector('.hero');scrollTo({top:k*(e.offsetHeight-innerHeight),behavior:'instant'})},k);await p.waitForTimeout(900);await shot('b'+i++)}
if(+w<1100){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);await p.click('.burger');for(const [n,t] of [[0,250],[1,350],[2,2500]]){await p.waitForTimeout(t);await shot('m'+n)}await p.mouse.click(200,560);await p.waitForTimeout(500);await shot('m3');await p.click('.dw summary');await p.waitForTimeout(700);await shot('m4');await p.click('.burger');await p.waitForTimeout(1500);console.log('menu hidden',await p.evaluate(()=>getComputedStyle(document.querySelector('.drawer')).visibility))}
await b.close();s.close()})();
