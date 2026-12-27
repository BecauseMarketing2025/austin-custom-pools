const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../site'),T={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css'};
const s=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1440,height:820}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route(/wixstatic/,r=>/video/.test(r.request().url())?r.abort():r.fulfill({path:'/tmp/st/g'+(r.request().url().length%35)+'.jpg',contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}}));
const U=`http://localhost:${s.address().port}/`;await p.goto(U+'review.html');await p.waitForTimeout(900);
await p.hover('.nav>button[data-m=build]');await p.waitForTimeout(1000);await p.hover('.ml:nth-child(3)');await p.waitForTimeout(800);await p.screenshot({path:'/tmp/m0.jpg',type:'jpeg'});
await p.hover('.nav>button[data-m=features]');await p.waitForTimeout(1100);await p.screenshot({path:'/tmp/m1.jpg',type:'jpeg'});
await p.keyboard.press('Escape');await p.waitForTimeout(700);console.log('closed',await p.$$eval('.mega.on',x=>x.length));
// form: validation, steps, preview message
const f=p.locator('.form');await f.scrollIntoViewIfNeeded();await p.click('.next');console.log('1',await p.textContent('.msg'));await p.click('.opts label:has-text("A new pool")');await p.click('.next');await p.click('.opts label:has-text("Infinity edge")');await p.click('.next');await p.click('.next');console.log('2',await p.textContent('.msg'));
for(const [k,v] of Object.entries({firstName:'Test',lastName:'Person',email:'t@example.com',phone:'5550100'}))await p.fill(`[name=${k}]`,v);await p.waitForTimeout(400);await p.screenshot({path:'/tmp/m2.jpg',type:'jpeg'});await p.click('.next');await p.waitForTimeout(200);console.log('3',await p.textContent('.msg'));
// inside an iframe, with a page that answers like Wix will
await p.setContent(`<iframe src="${U}review.html" style="width:1300px;height:780px"></iframe><script>onmessage=e=>{if(e.data.type==='acp-lead'){window.L=e.data.lead;e.source.postMessage({type:'acp-lead-result',id:e.data.id,ok:true},'*')}}</script>`);
const fr=p.frameLocator('iframe');await fr.locator('.opts label',{hasText:'A new pool'}).click();await fr.locator('.next').click();await fr.locator('.next').click();for(const [k,v] of Object.entries({firstName:'Test',lastName:'P',email:'t@example.com',phone:'5550100'}))await fr.locator(`[name=${k}]`).fill(v);await fr.locator('.next').click();await p.waitForTimeout(300);console.log('iframe',await fr.locator('.form h3').textContent(),JSON.stringify(await p.evaluate(()=>window.L)));
// gallery viewer + links
await p.goto(U+'new-construction.html');await p.waitForTimeout(500);await p.locator('.grid button').first().scrollIntoViewIfNeeded();await p.waitForTimeout(1200);await p.locator('.grid button').first().click();console.log('lb',await p.$eval('.lb',e=>!e.hidden));await p.keyboard.press('ArrowRight');await p.keyboard.press('Escape');console.log('lb closed',await p.$eval('.lb',e=>e.hidden));
for(const n of fs.readdirSync(root).filter(x=>x.endsWith('.html'))){const h=fs.readFileSync(path.join(root,n),'utf8');for(const m of h.matchAll(/href="([^"#:]+\.html)(#[^"]*)?"/g))if(!fs.existsSync(path.join(root,m[1])))console.log('BROKEN',n,m[1]);for(const m of h.matchAll(/href="#([^"]+)"/g))if(!h.includes(`id="${m[1]}"`))console.log('NOANCHOR',n,m[1])}
await b.close();s.close()})();
