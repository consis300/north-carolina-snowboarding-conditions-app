// The page as a plain website: no Claude, data from files, served from a sub-folder like GitHub Pages.
const {chromium,devices}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),R=path.join(__dirname,'..');
(async()=>{const s=http.createServer((q,r)=>{const u=q.url.split('?')[0].replace(/^\/repo\//,'')||'index.html',f=path.join(R,/^(data|reports)\//.test(u)?'':'app',u);if(!q.url.startsWith('/repo/')||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'image/'+path.extname(f).slice(1)});r.end(fs.readFileSync(f))}).listen(8125);
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage();let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});p.on('response',r=>{if(r.url().includes('8125')&&r.status()>399){bad++;console.log('MISSING',r.url())}});
await p.goto('http://localhost:8125/repo/');await p.waitForSelector('.mt');console.log(await p.locator('h1').innerText(),'|',await p.locator('.mt').count(),'mountains | alerts shown as errors:',await p.locator('.alert',{hasText:'could not load'}).count());
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});await p.waitForTimeout(500);await p.screenshot({path:path.join(__dirname,'out','site.png')});
await p.tap('.mt >> nth=0');await p.waitForSelector('.half');console.log('detail:',await p.locator('h1').innerText());
await p.tap('#tabs a[href="#crowds"]');await p.waitForSelector('.wk');console.log('report buttons on the website:',await p.locator('.post').count());
await b.close();s.close();if(bad)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
