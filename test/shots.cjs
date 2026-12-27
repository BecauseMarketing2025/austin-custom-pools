// node test/shots.cjs <page> <width> <height> <outprefix> <scroll,scroll,...|sel:...>
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../site'),T={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURI(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const src=fs.readFileSync(path.join(__dirname,'../build.py'),'utf8');const pick=(u)=>{if(/a89db1032/.test(u))return'lake.jpg';if(/6c64548b|24ec0bdb|9501e63f|f56c1e10/.test(u))return'b.jpg';if(/bdc3a817|c6d1be11|03e22633|a14747b5/.test(u))return'a.jpg';let h=0;for(const c of u.match(/media\/([^/]+)/)[1])h=(h*31+c.charCodeAt(0))%35;return'g'+h+'.jpg'};
(async()=>{const [pg,w,h,out,list]=process.argv.slice(2);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,hasTouch:+w<800,isMobile:+w<800});const p=await c.newPage();
p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver|ERR_FAILED/.test(m.text()))console.log(m.text().slice(0,300))});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route(/wixstatic/,r=>/video/.test(r.request().url())?r.abort():r.fulfill({path:'/tmp/st/'+pick(r.request().url()),contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}}));
await p.goto(`http://localhost:${s.address().port}/${pg}.html`);await p.waitForTimeout(2600);
console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'height',await p.evaluate(()=>document.documentElement.scrollHeight));
let i=0;for(const x of (list||'0').split(',')){const m=x.match(/^(.+?)@([\d.-]+)$/);await p.evaluate(([x,m])=>{let y;if(m){const e=document.querySelector(m[0]),r=e.getBoundingClientRect();y=r.top+scrollY+(+m[1])*(r.height-innerHeight>0?r.height-innerHeight:1)}else y=+x*innerHeight;scrollTo({top:y,behavior:'instant'})},[x,m&&[m[1],m[2]]]);await p.waitForTimeout(1500);await p.screenshot({path:`${out}${i++}.jpg`,type:'jpeg',quality:80})}
await b.close();s.close()})();
