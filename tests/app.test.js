const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const A=path.join(__dirname,'..','app')+'/';
const load=()=>{const J=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..','app',p))),ids=['beech','sugar','app','cat','hatley','sapphire'],O=d=>Object.fromEntries(ids.map(i=>[i,J(d+'/'+i+'.json')]));return{W:O('data'),R:O('reports'),grid:J('data/grid.json'),alerts:J('data/alerts.json').list}};

fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});
(async()=>{const s=http.createServer((q,r)=>{const f=A+(q.url.slice(1)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.css':'text/css','.js':'text/javascript'}[path.extname(f)]||'image/webp'});r.end(fs.readFileSync(f))}).listen(8124);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(D=>{const C={weather:{...D.W,grid:D.grid,alerts:{list:D.alerts}},reports:D.R,checkins:{}},subs=[];const snap=c=>({docs:Object.entries(C[c]).map(([id,d])=>({id,data:()=>Object.freeze({...d}),exists:true}))});
 const col=c=>({onSnapshot:f=>{subs.push([c,f]);setTimeout(()=>f(snap(c)),50)},where(){return this}});const fire=c=>subs.filter(x=>x[0]===c).forEach(x=>x[1](snap(c)));
 window.claude={use:async n=>n==='db'?{collection:col,doc:q=>{const[c,i]=q.split('/');return{set:async d=>{C[c][i]=d;fire(c)},delete:async()=>{delete C[c][i];fire(c)}}}}:null}},load());
await p.goto('http://localhost:8124/');await p.waitForTimeout(700);const T=q=>p.locator(q).innerText();
console.log('home:',(await T('h1')),'|',await T('.why'));
await p.tap('#tabs a[href="#crowds"]');await p.waitForTimeout(200);console.log('crowds:',await T('h1'));
await p.selectOption('#pm','cat');await p.tap('[data-post="2"]');await p.waitForTimeout(200);console.log('posted:',await T('#pmsg'),'| row:',(await p.locator('.wk').nth(3).innerText()).split('\n')[0]);
await p.tap('#undo');await p.waitForTimeout(200);console.log('undone:',await T('#pmsg'));
await p.evaluate(()=>location.hash='map');await p.waitForTimeout(200);await p.tap('[data-layer="p2"]');await p.waitForTimeout(200);await p.tap('#zin');await p.screenshot({path:path.join(__dirname,'out','map.png')});
await p.tap('#pin-hatley');await p.waitForTimeout(300);console.log('pin ->',await T('h1'));await p.tap('.days [data-day="5"]');await p.waitForTimeout(150);console.log(await p.locator('h2').allInnerTexts());
const n=await b.newPage();await n.goto('http://localhost:8124/');await n.waitForTimeout(500);console.log('no db:',await n.locator('.alert').first().innerText());
await b.close();s.close()})()
