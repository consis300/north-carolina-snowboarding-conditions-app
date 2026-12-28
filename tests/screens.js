const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
// node tests/screens.js [real]   screenshots with made-up numbers, or with data/ and reports/
const A=path.join(__dirname,'..','app')+'/',real=process.argv[2];
const load=()=>{const J=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..','app',p))),ids=['beech','sugar','app','cat','hatley','sapphire'],O=d=>Object.fromEntries(ids.map(i=>[i,J(d+'/'+i+'.json')]));return{W:O('data'),R:O('reports'),grid:J('data/grid.json'),alerts:J('data/alerts.json').list}};

const demo=(real)=>{const ids=['beech','sugar','app','cat','hatley','sapphire'];
 if(real)return real;
 const t0=new Date(Date.now()-3*864e5-5*36e5).toISOString().slice(0,10),W={},R={};
 ids.forEach((id,q)=>{const h={t:[],wb:[],s:[],r:[],d:[],c:[],g:[]};for(let i=0;i<264;i++){const t=30+q*2+9*Math.sin((i%24-9)/24*6.28)+6*Math.sin(i/40);const st=i>110&&i<130,rn=i>170&&i<182;h.t.push(Math.round(t));h.wb.push(Math.round(t-4));h.s.push(st?.4-q*.05:0);h.r.push(rn?.05:0);h.d.push(2);h.c.push(st?73:rn?61:i%30<12?0:3);h.g.push(18)}W[id]={at:Date.now()-36e5,src:'TEST',t0,h}});
 R.sugar={status:'open',lo:28,hi:58,runs:10,lifts:5,asOf:'TEST',via:'skisugar.com',url:'https://skisugar.com'};R.cat={status:'closed',asOf:'TEST',via:'x'};
 const nx=17,ny=15,g=k=>Array.from({length:255},(_,i)=>Math.max(0,k*(1-Math.hypot((i%17)-11,(i/17|0)-5)/6)));
 return{W,R,grid:{nx,ny,n:37.45,s:33.95,w:-84.6,e:-80.5,p2:g(2),n3:g(5),n7:g(12),gd:g(1)},alerts:[{event:'Winter Storm Warning',ids:['beech','sugar'],end:Date.now()+9e7}]}};
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});
(async()=>{const s=http.createServer((q,r)=>{const f=A+(q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp'}[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8123);
 const b=await chromium.launch(),D=demo(real?load():null);
 for(const [n,w,h,hash,sch,full] of [['p-home',390,844,'','light',1],['p-map',390,844,'#map','light'],['p-sugar',390,844,'#sugar','light',1],['p-crowds',360,780,'#crowds','dark',1],['w-home',1280,820,'','light'],['w-dark',1280,820,'#sugar','dark'],['m-home',720,900,'','light'],['p-hat',360,780,'#hatley','light',1]]){
  const p=await b.newPage({viewport:{width:w,height:h},colorScheme:sch});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&console.log(n,m.text()));
  await p.addInitScript(d=>{window.__demo=d},D);await p.goto('http://localhost:8123/'+hash);await p.waitForTimeout(900);
  if(!await p.locator('.pin').count())throw Error(n+': page did not load');const o=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(o[0]>o[1])console.log(n,'OVERFLOW',o);
  if(full)await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(__dirname,'out',n+'.png'),fullPage:!!full});await p.close()}
 await b.close();s.close()})();
