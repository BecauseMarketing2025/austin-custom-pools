// The element inside a Wix-like box (overflow hidden, capped width): is it full width, and do the pinned scenes stay put?
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../site'),B='https://becausemarketing2025.github.io/austin-custom-pools/';
const T={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2'};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const w of [2000,390]){const p=await b.newPage({viewport:{width:w,height:844}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(B)){const f=path.join(root,new URL(u).pathname.replace('/austin-custom-pools',''));return r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)],headers:{'access-control-allow-origin':'*'}})}
if(u.startsWith('https://www.austincustompools.net/'))return r.fulfill({contentType:'text/html',body:`<body style="margin:0"><div style="overflow:hidden"><div style="max-width:1600px;margin:0 auto;overflow:hidden"><acp-site></acp-site></div></div><script src="${B}embed/acp-site.js"></script>`});r.abort()});
await p.goto('https://www.austincustompools.net/');await p.waitForTimeout(2500);
console.log(w,await p.evaluate(async()=>{const r=document.querySelector('acp-site').getBoundingClientRect(),v=document.querySelector('.build'),s=v.querySelector(':scope > *');scrollTo({top:v.getBoundingClientRect().top+scrollY+1500,behavior:'instant'});await new Promise(r=>setTimeout(r,600));return {left:r.left,width:r.width,full:document.documentElement.clientWidth,pinnedTop:s.getBoundingClientRect().top,sideScroll:document.documentElement.scrollWidth-innerWidth}}));await p.close()}
await b.close()})();
