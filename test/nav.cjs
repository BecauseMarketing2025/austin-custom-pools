// Moving between pages like Wix does: the page code swaps the element without a reload. Checks the wave, the clean-up and the back button.
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../site'),B='https://becausemarketing2025.github.io/austin-custom-pools/';
const T={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2'};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const spa of [true,false]){const p=await b.newPage({viewport:{width:1300,height:780}});p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&console.log(m.text().slice(0,200)));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(B)){const f=path.join(root,u.slice(B.length).split('?')[0]);return r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)],headers:{'access-control-allow-origin':'*'}})}
if(u.startsWith('https://www.austincustompools.net/'))return r.fulfill({contentType:'text/html',body:`<body style="margin:0"><div id="w"></div><script src="${B}embed/acp-site.js"></script><script>for(const t of ['click','mousedown','pointerdown'])w.addEventListener(t,e=>e.stopPropagation(),true);const put=()=>{const s=document.createElement('acp-site');w.replaceChildren(s);if(${spa}){s.setAttribute('nav','1');s.addEventListener('acp-nav',e=>{history.pushState(0,'',e.detail.to);setTimeout(put,300)})}};put();addEventListener('popstate',()=>setTimeout(put,300))</script>`});
if(/media/.test(u))return r.fulfill({path:'/tmp/st/aerial.jpg',contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}});r.abort()});
await p.goto('https://www.austincustompools.net/?rc=test-site');await p.waitForSelector('.acp.js h1');await p.waitForTimeout(1500);await p.evaluate(()=>{window.mark=1});
const st=()=>p.evaluate(()=>[location.pathname+location.search,document.querySelector('.acp h1')?.textContent.slice(0,30),'same page '+!!window.mark,'wave '+!!window.__acpWash?.on,'y '+scrollY,'canvases '+document.querySelectorAll('canvas').length]);
await p.evaluate(()=>scrollTo(0,300));const tag=spa?'w':'x';
await p.click('.nav a[href*=remodel]',{noWaitAfter:true});
await p.waitForTimeout(300);if(spa)await p.screenshot({path:`/tmp/${tag}0.jpg`,type:'jpeg'}).catch(()=>{});await p.waitForTimeout(300);await p.waitForFunction(()=>window.__acpWash?.on&&document.querySelector('.acp h1')?.textContent.includes('Better'));for(const i of [1,2,3]){await p.waitForTimeout(180);await p.screenshot({path:`/tmp/${tag}${i}.jpg`,type:'jpeg'})}
await p.waitForTimeout(3500);console.log(await st());
if(spa){for(const s of ['projects','features','process','remodel']){await p.evaluate(s=>document.querySelector(`footer a[href*="/${s}"]`).click(),s);await p.waitForTimeout(4500);console.log(await st())}}
await p.goBack();await p.waitForTimeout(4500);console.log('back',await st());await p.close()}
await b.close()})();
