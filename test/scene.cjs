const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../site');const s=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(8123);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:640}});p.on('console',m=>console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/t.html');await p.waitForFunction('window.ok',null,{timeout:20000}).catch(()=>{});
for(const v of process.argv.slice(2)){const t=Date.now();const u=await p.evaluate(v=>{b.still(+v);return document.getElementById('c').toDataURL('image/jpeg',.85)},v);fs.writeFileSync('/tmp/s_'+v+'.jpg',Buffer.from(u.split(',')[1],'base64'));console.log(v,Date.now()-t,'ms')}
await b.close();s.close()})();
