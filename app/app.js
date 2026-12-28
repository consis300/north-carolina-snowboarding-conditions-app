"use strict";
{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=v=>typeof v==='number'&&isFinite(v)?v:null;
/* Published resort facts. dx/dy place each map label, in px from its dot. */
const M=[
 {id:'beech',n:'Beech Mountain',s:'Beech',at:'Banner Elk',lat:36.1885,lon:-81.879,top:5506,drop:830,runs:17,dx:-54,dy:-38,url:'https://www.beechmountainresort.com',cap:1,note:'The highest ski area in eastern North America, so it often holds colder air than its neighbours. Has terrain parks.'},
 {id:'sugar',n:'Sugar Mountain',s:'Sugar',at:'Banner Elk',lat:36.1262,lon:-81.869,top:5300,drop:1200,runs:21,dx:22,dy:42,url:'https://skisugar.com',cap:1,note:'The biggest vertical in the state. Day sessions run 9am to 4:30pm and night sessions 6 to 10pm; slopes close in between.'},
 {id:'app',n:'Appalachian Ski Mtn',s:'App Ski',at:'Blowing Rock',lat:36.1725,lon:-81.6655,top:4000,drop:365,runs:13,dx:58,dy:-34,url:'https://appskimtn.com/slope-report',cap:1,note:'Short runs with several terrain parks. Night sessions run 5 to 10pm, later on Fridays and Saturdays. Reserve tickets online first.'},
 {id:'cat',n:'Cataloochee',s:'Cataloochee',at:'Maggie Valley',lat:35.5615,lon:-83.0955,top:5400,drop:740,runs:18,dx:-50,dy:27,url:'https://www.cataloochee.com',cap:1,note:'The closest big hill to the Smokies, with a beginner park and a harder one. Night hours change by day, so check before driving up.'},
 {id:'hatley',n:'Hatley Pointe',s:'Hatley',at:'Mars Hill',lat:35.954,lon:-82.5055,top:4700,drop:700,runs:21,dx:-66,dy:-10,url:'https://hatleypointe.com',cap:.88,note:'Formerly Wolf Ridge. Open 9am to 9pm in the regular season. Tickets are sold online only and the number per day is capped.'},
 {id:'sapphire',n:'Sapphire Valley',s:'Sapphire',at:'Sapphire',lat:35.1105,lon:-83.0425,top:3400,drop:200,runs:2,dx:52,dy:30,url:'https://www.onthesnow.com/north-carolina/sapphire-valley/ski-resort',cap:.85,note:'One small beginner hill plus a learning area. Sources disagree on whether boards are allowed, so call before you go.'}];
const TOWNS=[['Asheville',35.5951,-82.5515],['Boone',36.2168,-81.6746],['Johnson City',36.3134,-82.3535],['Hickory',35.7332,-81.3412]];
const BORDER=[[[-81.676,36.588],[-81.375,36.574],[-81.178,36.572],[-80.837,36.559],[-80.704,36.562],[-80.295,36.544]],[[-80.797,34.82],[-80.783,34.936],[-80.933,35.107],[-81.041,35.044],[-81.059,35.062],[-81.034,35.104],[-81.041,35.149],[-81.239,35.16],[-81.615,35.174],[-82.29,35.199],[-82.373,35.182],[-82.391,35.215],[-82.434,35.171],[-82.459,35.178],[-82.531,35.155],[-82.552,35.16],[-82.656,35.119],[-82.757,35.068],[-82.782,35.086],[-83.109,35.001]],[[-84.322,34.989],[-83.618,34.987],[-83.622,34.992],[-83.109,35.001]],[[-84.322,34.989],[-84.289,35.225],[-84.211,35.266],[-84.2,35.244],[-84.099,35.247],[-84.02,35.301],[-84.038,35.35],[-84.006,35.372],[-84.02,35.41],[-83.959,35.463],[-83.913,35.476],[-83.884,35.517],[-83.826,35.524],[-83.773,35.562],[-83.485,35.568],[-83.446,35.611],[-83.367,35.639],[-83.349,35.661],[-83.313,35.655],[-83.256,35.696],[-83.241,35.726],[-83.184,35.73],[-83.155,35.764],[-83.08,35.789],[-82.994,35.774],[-82.9,35.873],[-82.911,35.927],[-82.875,35.952],[-82.821,35.922],[-82.75,36.006],[-82.631,36.066],[-82.595,36.031],[-82.613,35.971],[-82.559,35.954],[-82.459,36.007],[-82.405,36.087],[-82.351,36.117],[-82.29,36.135],[-82.247,36.131],[-82.215,36.159],[-82.147,36.149],[-82.132,36.106],[-82.078,36.106],[-82.028,36.13],[-81.91,36.302],[-81.834,36.348],[-81.795,36.358],[-81.766,36.338],[-81.705,36.338],[-81.741,36.402],[-81.716,36.458],[-81.694,36.468],[-81.709,36.537],[-81.676,36.588]]];
const LV=['','Quiet','Steady','Busy','Packed'];
const LAYERS=[['p2','Last 2 days','Snow that fell in the last 48 hours'],['n3','Next 3 days','Forecast snow, next 3 days'],['n7','Next 7 days','Forecast snow, next 7 days'],['gd','On the ground','Natural snow on the ground now']];
const W={},R={};let grid=null,alerts=[],checks=[],db=null,state='load',mine=null;
let day=0,sort='best',layer='n7';
try{sort=localStorage.cpSort||sort;layer=localStorage.cpLayer||layer}catch{}
const keep=(k,v)=>{try{localStorage[k]=v}catch{}};

/* ---------- time: every array starts at local midnight in North Carolina ---------- */
const ny=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{d:Date.UTC(p.year,p.month-1,p.day),h:+p.hour}};
const dateOf=i=>new Date(ny().d+i*864e5);
const f=(i,o)=>dateOf(i).toLocaleDateString('en-US',{timeZone:'UTC',...o});
const wdn=i=>f(i,{weekday:'short'})+' '+f(i,{day:'numeric'});
const dname=i=>i===0?'Today':i===1?'Tomorrow':f(i,{weekday:'long'});
const base=w=>Math.round((ny().d-Date.parse(w.t0+'T00:00Z'))/864e5)*24;
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<2?'just now':m<60?m+' min ago':m<2880?Math.round(m/60)+' hr ago':Math.round(m/1440)+' days ago'};
const hr=h=>(h%12||12)+(h%24<12?'a':'p');
const sum=(a,i,j)=>{let s=0;for(let k=Math.max(0,i);k<j&&k<a.length;k++)s+=a[k]||0;return s};
const bd=r=>r.lo===r.hi||num(r.hi)==null?num(r.lo)+'″':`${num(r.lo)}–${num(r.hi)}″`;
const inch=v=>v<.05?'0″':(v<10?v.toFixed(1).replace('.0',''):Math.round(v))+'″';

/* ---------- forecast summaries ---------- */
function span(id,a,b){const w=W[id];if(!w)return null;const o=base(w)+a,e=base(w)+b,h=w.h;if(o<0||o>=h.t.length)return null;
 const T=h.t.slice(o,e).filter(x=>x!=null);if(!T.length)return null;
 const s=sum(h.s,o,e),r=sum(h.r,o,e);let ice=false,mk=0,g=0;const cs={};
 for(let k=o;k<e&&k<h.t.length;k++){if(h.r[k]>.01&&h.t[k]<=32)ice=true;if(h.wb[k]!=null&&h.wb[k]<=28)mk++;g=Math.max(g,h.g[k]||0);const c=h.c[k];cs[c]=(cs[c]||0)+1}
 const c=+Object.entries(cs).sort((x,y)=>y[1]-x[1])[0][0];
 return{hi:Math.round(Math.max(...T)),lo:Math.round(Math.min(...T)),s,r,ice,mk,g:Math.round(g),k:s>=.1?(r>=.05?'mix':'snow'):r>=.03?(ice?'ice':'rain'):c>=45&&c<49?'fog':c>=3?'cloud':c===2?'part':'sun'}}
const dayOf=(id,i)=>span(id,i*24+6,i*24+18),full=(id,i)=>span(id,i*24,i*24+24);
const KN={mix:'Snow and rain',snow:'Snow',ice:'Freezing rain',rain:'Rain',fog:'Fog',moon:'Clear night',cloud:'Cloudy',part:'Partly cloudy',sun:'Clear'};
const CL='M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.200 11.200 3.500 3.500 0 0 0 7 18z',UP='M7 14h10a3.600 3.600 0 0 0 .5-7.150A5.500 5.500 0 0 0 7 8a3 3 0 0 0 0 6z';
const IC={cloud:CL,fog:UP+'M5 18h14M8 21h8',part:'M8.500 6.500a3.500 3.500 0 0 1 6-.5M10 1.500v1M5 4l.7.7M3.500 9h1'+CL,sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5',rain:UP+'M8 17.500l-1 3M12.500 17.500l-1 3M17 17.500l-1 3',snow:UP+'M8 18v.01M12 18v.01M16 18v.01M10 21v.01M14 21v.01',mix:UP+'M8 18v.01M9 21v.01M13 17.500l-1 3M17 17.500l-1 3',ice:UP+'M8 17v3M12 17v4M16 17v3'};
IC.moon='M19 14.500A8 8 0 1 1 10 5a6.500 6.500 0 0 0 9 9.500z';
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="${KN[k]}"${k==='snow'?' stroke-width="2.2"':''}><path d="${IC[k]}"/></svg>`;

/* ---------- crowd estimate ---------- */
function holiday(i){const d=dateOf(i),m=d.getUTCMonth()+1,n=d.getUTCDate(),y=d.getUTCFullYear(),wd=d.getUTCDay();
 const third=mo=>{const a=new Date(Date.UTC(y,mo-1,1)).getUTCDay();return 1+(8-a)%7+14};
 if(m===12&&n===25)return['Christmas Day',45];
 if(m===12&&n>=26||m===1&&n===1)return['Holiday week',wd===0||wd===6?90:82];
 if(m===1&&n===2)return wd===0||wd===6?['New Year weekend',90]:['Holiday week',62];
 if(m===1&&n===3&&wd===0)return['New Year weekend',72];
 if(m===12&&n>=19&&n<25)return['Holiday break',wd===0||wd===6?78:60];
 for(const[mo,nm]of[[1,'MLK weekend'],[2,"Presidents' weekend"]])if(m===mo){const t=third(mo);if(n===t)return[nm,78];if(n===t-1||n===t-2)return[nm,94]}
 return null}
const CURVE=[.62,.88,1,.96,1,.95,.78,.58,.5,.62,.64,.5,.35];
function crowdDay(m,i){const h=holiday(i),wd=dateOf(i).getUTCDay();let v=h?h[1]:[60,22,22,24,28,38,76][wd];const x=dayOf(m.id,i),p=span(m.id,i*24-18,i*24+8),why=[h?h[0]:wd===0||wd===6?'weekend':'regular '+f(i,{weekday:'long'})];
 if(p&&p.s>=3){v*=1.2;why.push('fresh snow draws people')}
 if(x){if(x.r>=.1){v*=.62;why.push('rain keeps people away')}else if(x.hi>=55){v*=.85;why.push('warm day')}}
 const r=R[m.id];if(r&&num(r.runs)&&r.runs/m.runs<.5){v*=1.1;why.push('fewer runs open, so lines bunch up')}
 return{v:Math.min(100,v*m.cap),why}}
const lvl=v=>v<30?1:v<55?2:v<78?3:4;
const recent=id=>checks.filter(c=>c.m===id&&Date.now()-c.t<108e5);
function live(id){const a=recent(id);if(!a.length)return null;return{l:Math.max(1,Math.min(4,Math.round(a.reduce((s,c)=>s+c.lv,0)/a.length))),n:a.length,t:Math.max(...a.map(c=>c.t))}}
const shut=id=>R[id]?.status==='closed';
const tag=(m,i)=>{if(i===0&&shut(m.id))return'<span class="crowd l0">Closed</span>';const c=i===0&&live(m.id);const l=c?c.l:lvl(crowdDay(m,i).v);return`<span class="crowd l${l}">${LV[l]}${c?' now':''}</span>`};

/* ---------- ranking ---------- */
function score(m,i){const x=dayOf(m.id,i),r=R[m.id];if(!x)return -99;const p=span(m.id,Math.max(-24,i*24-18),i*24+16);
 return 50+Math.min(p?p.s:0,10)*4-crowdDay(m,i).v*.35-Math.min(x.r*120,45)-(x.hi>48?(x.hi-48)*1.5:0)-(x.g>40?14:0)+(r&&num(r.runs)?r.runs/m.runs*18:4)+m.drop/60-(shut(m.id)?60:0)-(!r||r.status==='unknown'?30:0)}
function best(){let b=null;for(const m of M)for(let i=0;i<7;i++){if(i===0&&ny().h>=15)continue;const s=score(m,i);if(s>-90&&(!b||s>b.s))b={m,i,s}}return b}
function because(m,i){const x=dayOf(m.id,i),c=lvl(crowdDay(m,i).v),r=R[m.id],p=span(m.id,Math.max(-24,i*24-18),i*24+16),o=[];
 if(p&&p.s>=.5)o.push(inch(p.s)+' of fresh snow');o.push(['','quiet slopes','steady crowds','busy slopes','packed slopes'][c]);
 o.push(x.r>=.05?'some rain':'no rain to speak of');o.push(`${x.lo} to ${x.hi}°F through the day`);if(r&&num(r.runs))o.push(`${r.runs} runs open at last report`);
 const s=o.join(', ');return s[0].toUpperCase()+s.slice(1)+'.'}

/* ---------- views ---------- */
const dayBar=()=>`<div class="days" role="group" aria-label="Day">${[0,1,2,3,4,5,6].map(i=>`<button data-day="${i}" aria-pressed="${i===day}">${i?wdn(i):'Today'}</button>`).join('')}</div>`;
const alertBox=id=>alerts.filter(a=>(a.end||Infinity)>Date.now()&&(!id||(a.ids||[]).includes(id))).map(a=>`<p class="alert">${esc(a.event)}${id?'':' near '+(a.ids||[]).map(k=>esc(M.find(m=>m.id===k)?.s)).join(', ')}${a.end?' until '+esc(new Date(a.end).toLocaleString('en-US',{timeZone:'America/New_York',weekday:'long',hour:'numeric'})):''}</p>`).join('');
function rep(id){const r=R[id];if(!r||r.status==='unknown')return'<span class="soft">No current report</span>';const a=[];a.push(r.status==='closed'?'Closed':'Open');const m=M.find(x=>x.id===id);
 if(num(r.runs)!=null)a.push(`${r.runs} of ${m.runs} runs`);if(num(r.lo)!=null)a.push(`${bd(r)} base`);return a.map(x=>`<span>${x}</span>`).join('')}
function home(){const b=best();const L=M.map(m=>({m,x:dayOf(m.id,day),d:full(m.id,day),c:crowdDay(m,day).v,s:score(m,day)}));
 L.sort({best:(a,b)=>b.s-a.s,snow:(a,b)=>(b.d?.s||0)-(a.d?.s||0),quiet:(a,b)=>a.c-b.c,high:(a,b)=>b.m.top-a.m.top}[sort]);
 return alertBox()+(b?`<h1>Best bet: ${b.m.n}, ${b.i<2?dname(b.i).toLowerCase():dname(b.i)}</h1><p class="why">${because(b.m,b.i)}</p>`:'<h1>North Carolina snow, mountain by mountain</h1>')
 +dayBar()+`<div class="sort"><label for="sort" class="soft">Sort by</label><select id="sort">${[['best','Best to ride'],['snow','Most new snow'],['quiet','Least crowded'],['high','Highest summit']].map(([v,t])=>`<option value="${v}"${v===sort?' selected':''}>${t}</option>`).join('')}</select></div>`
 +L.map(({m,x,d})=>`<a class="mt" href="#${m.id}"><div><h3>${m.n}</h3><div class="soft sm">${m.at}, ${m.top.toLocaleString()} ft summit</div></div><div class="big num">${d?inch(d.s):'–'}<small>new snow</small></div><div class="facts" style="grid-column:1/-1">${tag(m,day)}${x?`<span>${icon(x.k)}${x.lo}–${x.hi}°F</span>`:''}${rep(m.id)}</div></a>`).join('')+foot()}
function foot(){const a=Object.values(W).map(w=>w.at),t=a.length?Math.min(...a):0;
 return`<footer>${t?`<p>Forecast issued ${ago(t)} by ${esc(Object.values(W)[0].src||'NOAA')}, adjusted to the top of each mountain. Recent snowfall is NOAA’s estimate, not a stake reading. Resort reports are read from the web and carry their own dates.</p>`:''}<p>Ski areas make most of their own snow here, so runs can be open with no natural snow around. Check the resort before you drive.</p></footer>`}
function detail(m){const r=R[m.id],c=crowdDay(m,day),lv=day===0&&live(m.id),x=full(m.id,day),n7=span(m.id,ny().h,ny().h+168),p2=span(m.id,ny().h-48,ny().h);
 let o=`<a class="back" href="#mountains"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>All mountains</a>${alertBox(m.id)}<h1>${m.n}</h1><p class="why soft">${m.at}, North Carolina</p>`;
 o+=`<div class="figs">${[[n7?inch(n7.s):'–','forecast, next 7 days'],[p2?inch(p2.s):'–','fell in last 2 days'],[r&&num(r.lo)!=null?bd(r):'–','resort base depth'],[r&&num(r.runs)!=null?`${r.runs} of ${m.runs}`:'–','runs open'],[r&&num(r.lifts)!=null?`${r.lifts}${num(r.liftsOf)?' of '+r.liftsOf:''}`:'–','lifts open']].map(([a,b])=>`<div class="fig"><div class="num">${a}</div><small>${b}</small></div>`).join('')}</div>`;
 o+=r&&r.status!=='unknown'?`<p class="sm soft" style="margin-top:14px">${r.status==='closed'?'Reported closed. ':''}Resort report from ${esc(r.asOf)}, via ${/^https:\/\//.test(r.url||'')?`<a href="${esc(r.url)}">${esc(r.via)}</a>`:esc(r.via)}.${r.note?' '+esc(r.note):''}</p>`:`<p class="sm soft" style="margin-top:14px">No trustworthy report found for today.${r?.note?' '+esc(r.note):''} <a href="${m.url}">Check the resort</a>.</p>`;
 if(W[m.id]){const H=[];for(let i=0;i<7;i++)for(const n of[0,1])H.push([i,n,span(m.id,i*24+(n?18:6),i*24+(n?30:18))]);const mx=Math.max(2,...H.map(h=>h[2]?.s||0));
 o+=`<h2>Snow, day and night</h2>${H.filter(h=>h[2]).map(([i,n,s])=>`<div class="half ${n?'n':'d'}"><span>${n?'Night':`<b>${i?wdn(i):'Today'}</b>`}</span><span>${n?s.lo:s.hi}°F</span>${icon(n&&s.k==='sun'?'moon':s.k)}<span class="bar">${s.s>=.05?`<i style="width:${s.s/mx*52}%"></i>${inch(s.s)}`:''}${s.r>=.02?`<span class="r">${s.r.toFixed(2)}″ ${s.ice?'icy rain':'rain'}</span>`:''}</span></div>`).join('')}`;
 o+=`<h2>${dname(day)}, hour by hour</h2>${dayBar()}${hours(m)}`}
 o+=`<h2>How crowded, ${dname(day).toLowerCase().replace(/^(\w)(\w+day)$/,(a,b,z)=>a==='today'?a:b.toUpperCase()+z)}</h2><p>${day===0&&shut(m.id)?'The mountain was reported closed. If it opens, expect ':'Expect '}<b>${LV[lvl(c.v)].toLowerCase()}</b> slopes at the peak: ${c.why.join(', ')}.${lv?` Riders on the hill say <b>${LV[lv.l].toLowerCase()}</b> (${lv.n} ${lv.n>1?'reports':'report'}, latest ${ago(lv.t)}).`:''}</p>${curve(m)}${poster(m.id)}`;
 o+=`<h2>How steep it is</h2><img class="terr" src="slope-${m.id}.webp" alt="Slope steepness map around ${m.n}" width="663" height="488"><div class="keyrow">${[['#f4e28c','Flat, carry speed (under 5°)'],['#78be82','Easy (5–14°)'],['#5c92de','Moderate (14–22°)'],['#4a4a60','Steep (22–30°)'],['#bc3048','Very steep (over 30°)']].map(([k,t])=>`<span style="--k:${k}">${t}</span>`).join('')}</div><p class="sm soft" style="margin-top:10px">About 1.6 miles across, north up, with a line every 100 feet. This shows the whole hillside, not just the marked runs.</p>`;
 o+=`<h2>Know before you go</h2><p>${m.note}</p><p>${m.top.toLocaleString()} ft summit, ${m.drop.toLocaleString()} ft of vertical, ${m.runs} runs. <a href="${m.url}">${m.id==='sapphire'?'Resort listing':'Resort site'}</a></p>`;
 return o+foot()}
function hours(m){const w=W[m.id],o=base(w)+day*24,h=w.h,T=h.t.slice(o,o+24);if(T.length<24)return'<p class="soft">No hourly forecast that far out.</p>';
 const lo=Math.min(...T),hi=Math.max(...T),Y=t=>72-(t-lo)/Math.max(8,hi-lo)*46,now=day===0?ny().h:-1;
 const kind=k=>h.s[k]>=.02?(h.r[k]>=.01?'mix':'snow'):h.r[k]>=.01?(h.t[k]<=32?'ice':'rain'):h.c[k]>=45&&h.c[k]<49?'fog':h.c[k]>=3?'cloud':h.c[k]===2?'part':'sun';
 return`<div class="scroll" id="hs" tabindex="0" aria-label="Hourly forecast"><div class="hrs"><svg class="line" viewBox="0 0 1200 92"><polyline fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" points="${T.map((t,i)=>i*50+25+','+Y(t)).join(' ')}"/></svg>${T.map((t,i)=>{const k=o+i;return`<div class="${i===now?'now':''}"><span class="soft">${hr(i)}</span>${icon((q=>q==='sun'&&(i<7||i>17)?'moon':q)(kind(k)))}<span class="t" style="top:${Y(t)-25}px">${Math.round(t)}°</span><span style="color:var(--blue);font-weight:600">${h.s[k]>=.02?h.s[k].toFixed(1)+'″':''}</span><span class="soft">${Math.round(h.g[k]||0)}</span><span class="${h.wb[k]<=28?'mk':''}"></span></div>`}).join('')}</div></div><p class="sm soft" style="margin-top:8px">From top: temperature, new snow in inches, wind gusts in mph. A blue band along the bottom marks hours cold and dry enough to make snow${(n=>n?` (${n} that day)`:'; there are none that day')(h.wb.slice(o,o+24).filter(v=>v<=28).length)}.</p>`}
function curve(m){const v=crowdDay(m,day).v,now=day===0?ny().h:-1;return`<div class="curve">${CURVE.map((k,i)=>{const s=v*k;return`<div class="${i+9===now?'now':''}" title="${hr(i+9)}m: ${LV[lvl(s)]}"><i class="l${lvl(s)}" style="height:${Math.max(5,s)}px"></i>${hr(i+9)}</div>`}).join('')}</div><div class="facts sm" style="margin-top:8px">${[1,2,3,4].map(l=>`<span class="crowd l${l}">${LV[l]}</span>`).join('')}<span class="soft">Estimate, 9am to 9pm</span></div>`}
function poster(id){return site?'':`<div class="post"><h3>On the hill? Say how it is</h3>${id?'':`<p style="margin:12px 0 0"><label for="pm" class="soft">Mountain </label><select id="pm">${M.map(m=>`<option value="${m.id}">${m.n}</option>`).join('')}</select></p>`}<div class="lv">${[1,2,3,4].map(l=>`<button class="l${l}" data-post="${l}" data-m="${id||''}">${LV[l]}</button>`).join('')}</div><div class="sm soft" id="pmsg" role="status">${mine?`Posted “${LV[mine.lv]}” for ${esc(M.find(m=>m.id===mine.m).n)}. <button id="undo" style="color:var(--blue)">Undo</button>`:'Counts for three hours and shows to everyone who can open this app.'}</div></div>`}
function crowds(){let q=null;for(const m of M)if(R[m.id]?.status==='open'&&m.id!=='sapphire')for(let i=0;i<7;i++){const v=crowdDay(m,i).v;if(!q||v<q.v)q={m,i,v}}
 return`<h1>${q?`Quietest pick: ${q.m.n}, ${q.i<2?dname(q.i).toLowerCase():dname(q.i)}`:'Crowds this week'}</h1><p class="why">Peak crowd expected each day. Tap a mountain for its hour-by-hour curve.</p><div style="margin-top:18px">${M.map(m=>{const c=live(m.id);return`<div class="wk"><a href="#${m.id}">${m.n}</a> ${c?`<span class="crowd l${c.l}">${LV[c.l]} now</span> <span class="sm soft">rider report ${ago(c.t)}</span>`:shut(m.id)?'<span class="sm soft">reported closed</span>':''}<div>${[0,1,2,3,4,5,6].map(i=>{const l=lvl(crowdDay(m,i).v);return`<div class="c l${l}"><small>${f(i,{weekday:'short'})}</small>${LV[l]}</div>`}).join('')}</div></div>`}).join('')}</div>${poster('')}<h2>Dodge the lines</h2><p>Weekdays beat weekends. The first hour after opening and the night session have the shortest lines. The big crowd dates are Christmas to New Year, MLK weekend and Presidents’ weekend.</p><h2>Where the crowd numbers come from</h2><p>No North Carolina resort publishes a live head count. The estimate starts from the day of the week and holidays, then adjusts for fresh snow, rain, warm weather, how many runs are open and ticket caps.${site?'':' A rider report from the last three hours replaces it.'}</p>${foot()}`}

/* ---------- map ---------- */
const mapEl=$('#map'),BW=2000,BH=2104,merc=a=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360)),N=merc(37.45),S0=merc(33.95);
const X=lon=>(lon+84.6)/4.1*BW,Y=lat=>(N-merc(lat))/(N-S0)*BH;
let v={k:.3,x:0,y:0},touched=false;
const pad=()=>innerWidth>=900?[90,130,70,190]:document.body.classList.contains('map-open')?[74,130,52,170]:[74,112,52,122];
function clamp(){const w=mapEl.clientWidth,h=mapEl.clientHeight;v.k=Math.min(3,Math.max(w/BW,h/BH,v.k));v.x=Math.min(0,Math.max(w-BW*v.k,v.x));v.y=Math.min(0,Math.max(h-BH*v.k,v.y))}
function fit(){const w=mapEl.clientWidth,h=mapEl.clientHeight,[l,t,r,b]=pad(),xs=M.map(m=>X(m.lon)),ys=M.map(m=>Y(m.lat)),a=Math.min(...xs),c=Math.min(...ys),dx=Math.max(...xs)-a,dy=Math.max(...ys)-c;
 v.k=Math.max(w/BW,h/BH,Math.min((w-l-r)/dx,(h-t-b)/dy));v.x=l+(w-l-r-dx*v.k)/2-a*v.k;v.y=t+(h-t-b-dy*v.k)/2-c*v.k;paint()}
const pinV=m=>{const h=ny().h;if(layer==='gd'){const w=W[m.id];return w?w.h.d[base(w)+h]:null}const s=span(m.id,...{p2:[h-48,h],n3:[h,h+72],n7:[h,h+168]}[layer]);return s&&s.s};
function paint(){clamp();$('#world').style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`;const P=(la,lo)=>[X(lo)*v.k+v.x,Y(la)*v.k+v.y],far=Math.min(1,Math.max(0,(v.k-1)/1.2)),w=mapEl.clientWidth;let L='';
 for(const m of M){const e=$('#pin-'+m.id),[x,y]=P(m.lat,m.lon);let px=x+m.dx*(1-far*.4),half=e.offsetWidth/2+6;if(x>0&&x<w)px=Math.max(half,Math.min(w-half,px));const py=y+m.dy;e.style.left=px+'px';e.style.top=py+'px';L+=`<line x1="${x}" y1="${y}" x2="${px}" y2="${py}"/><circle cx="${x}" cy="${y}" r="6"/>`}
 $('#leads').innerHTML=L;document.querySelectorAll('.town').forEach((e,i)=>{const[x,y]=P(TOWNS[i][1],TOWNS[i][2]);e.style.left=x+'px';e.style.top=y+'px';e.hidden=TOWNS[i][0]==='Boone'&&v.k<.8||TOWNS[i][0]==='Johnson City'&&v.k<.4})}
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
const RAMP=()=>dark()?[[.1,42,92,160],[1,62,134,222],[3,112,178,248],[6,176,214,255],[12,255,255,255]]:[[.1,132,186,244],[1,84,150,232],[3,40,104,208],[6,24,62,158],[12,34,22,98]];
function colour(q,Z){if(q<=Z[0][0])return Z[0].slice(1);for(let i=1;i<Z.length;i++)if(q<=Z[i][0]){const a=Z[i-1],b=Z[i],t=(q-a[0])/(b[0]-a[0]);return[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)}return Z.at(-1).slice(1)}
const unpack=g=>{const o={...g};for(const[k]of LAYERS)if(typeof g[k]==='string')o[k]=Array.from(atob(g[k]),c=>c.charCodeAt(0)/10);return o};
function snow(){const c=$('#snow'),w=c.width=400,h=c.height=421,g=c.getContext('2d'),Z=RAMP();const a=grid&&grid[layer];if(!a||!a.length)return;const im=g.createImageData(w,h),{nx,ny:nyy,w:gw,e:ge,n:gn,s:gs}=grid;
 for(let j=0;j<h;j++){const my=N-(j+.5)/h*(N-S0),lat=(Math.atan(Math.exp(my))*2-Math.PI/2)*180/Math.PI,fy=Math.min(nyy-1.001,Math.max(0,(gn-lat)/(gn-gs)*(nyy-1))),y0=fy|0,ty=fy-y0;
 for(let i=0;i<w;i++){const lon=-84.6+(i+.5)/w*4.1,fx=Math.min(nx-1.001,Math.max(0,(lon-gw)/(ge-gw)*(nx-1))),x0=fx|0,tx=fx-x0,G=(r,q)=>a[r*nx+q]||0;
 const q=(G(y0,x0)*(1-tx)+G(y0,x0+1)*tx)*(1-ty)+(G(y0+1,x0)*(1-tx)+G(y0+1,x0+1)*tx)*ty;if(q<.05)continue;const C=colour(q,Z),o=(j*w+i)*4;im.data[o]=C[0];im.data[o+1]=C[1];im.data[o+2]=C[2];im.data[o+3]=Math.min(1,(q-.05)*5)*(105+Math.min(q,8)*9)}}
 g.putImageData(im,0,0)}
function mapUI(){$('#layers').innerHTML=LAYERS.map(([k,t])=>`<button data-layer="${k}" aria-pressed="${k===layer}">${t}</button>`).join('');
 const Z=RAMP(),any=grid&&Math.max(0,...(grid[layer]||[]))>=.05;$('#scale').innerHTML=`<div class="sm" style="margin-top:4px">${LAYERS.find(l=>l[0]===layer)[2]}${grid&&!any?': none anywhere on this map':''}</div><i style="background:linear-gradient(90deg,${Z.map((z,i)=>`rgb(${z.slice(1)}) ${i*25}%`).join()})"></i><span>${['trace','1″','3″','6″','12″+'].map(t=>`<b style="font-weight:500">${t}</b>`).join('')}</span>`;
 {const u=dark()?'relief-night.webp':'relief-day.webp',e=$('#relief');if(e.getAttribute('src')!==u)e.src=u}
 for(const m of M){const q=pinV(m);$('#pin-'+m.id).innerHTML=`${m.s}<b>${q==null?'–':inch(q)}</b>`}snow();paint()}
$('#pins').innerHTML=TOWNS.map(t=>`<span class="town">${t[0]}</span>`).join('')+M.map(m=>`<a class="pin" id="pin-${m.id}" href="#${m.id}" draggable="false" style="color:inherit;text-decoration:none;font-weight:600;font-size:15px">${m.s}</a>`).join('');
$('#lines').setAttribute('viewBox',`0 0 ${BW} ${BH}`);$('#lines').innerHTML=BORDER.map(r=>`<path d="M${r.map(([o,a])=>X(o).toFixed(1)+' '+Y(a).toFixed(1)).join('L')}"/>`).join('');
function zoom(f,cx=mapEl.clientWidth/2,cy=mapEl.clientHeight/2){const k=v.k;v.k*=f;const w=mapEl.clientWidth,h=mapEl.clientHeight;v.k=Math.min(3,Math.max(w/BW,h/BH,v.k));const q=v.k/k;v.x=cx-(cx-v.x)*q;v.y=cy-(cy-v.y)*q;touched=true;paint()}
const pt=new Map();let moved=0;
mapEl.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0});
addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const q=[e.clientX,e.clientY];
 if(pt.size===2){const o=[...pt].find(([k])=>k!==e.pointerId)[1],b=mapEl.getBoundingClientRect(),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d(q,o)/Math.max(1,d(p,o)),(q[0]+o[0])/2-b.left,(q[1]+o[1])/2-b.top);moved=9}
 else{v.x+=q[0]-p[0];v.y+=q[1]-p[1];moved+=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);if(moved>4)touched=true;paint()}pt.set(e.pointerId,q)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>pt.delete(e.pointerId));
mapEl.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
mapEl.addEventListener('wheel',e=>{if(innerWidth<900&&!document.body.classList.contains('map-open'))return;e.preventDefault();const b=mapEl.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0016),e.clientX-b.left,e.clientY-b.top)},{passive:false});
$('#zin').onclick=()=>zoom(1.5);$('#zout').onclick=()=>zoom(1/1.5);
const sized=new ResizeObserver(()=>touched?paint():fit());sized.observe(mapEl);

/* ---------- shell ---------- */
const TI={mountains:'M2 20 9 7l4 6 2.500-4L22 20z',map:'M9 4 3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20',crowds:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 11a3 3 0 1 0-1-5.800M18 14.500c2.300.7 3.500 2.700 3.500 5.500'};
let was='';
function draw(){const h=location.hash.slice(1),m=M.find(x=>x.id===h),view=m?'detail':['map','crowds'].includes(h)?h:'mountains',el=$('#main'),sx=$('#hs')?.scrollLeft,dx=el.querySelector('.days')?.scrollLeft;
 document.body.classList.toggle('map-open',view==='map');
 $('#tabs').innerHTML=Object.entries({mountains:'Mountains',map:'Map',crowds:'Crowds'}).map(([k,t])=>`<a href="#${k}"${k===(m?'mountains':view)?' aria-current="page"':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${TI[k]}"/></svg>${t}</a>`).join('');
 if(state==='load')el.innerHTML='<p class="wait">Loading the latest conditions…</p>';
 else el.innerHTML=(state==='none'?'<p class="alert">Live conditions could not load. Check your connection and reopen the app.</p>':!Object.keys(W).length?'<p class="alert">No forecast has been saved yet. It appears here after the first update.</p>':'')+(m?detail(m):view==='crowds'?crowds():home());
 if(was!==h){if(innerWidth<900)scrollTo(0,m||view==='crowds'?$('#mapwrap').offsetHeight:0);el.scrollTop=0;was=h}
 const s=$('#hs');if(s)s.scrollLeft=sx??Math.max(0,((day===0?ny().h:8)-1)*50);if(dx)el.querySelectorAll('.days').forEach(d=>d.scrollLeft=dx);mapUI()}
addEventListener('hashchange',draw);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.day){day=+b.dataset.day;draw();document.querySelector(`[data-day="${day}"]`)?.focus({preventScroll:true})}
 else if(b.dataset.layer){layer=b.dataset.layer;keep('cpLayer',layer);mapUI();$(`[data-layer=${layer}]`).scrollIntoView({block:'nearest',inline:'nearest'})}
 else if(b.dataset.post){const m=b.dataset.m||$('#pm').value,msg=$('#pmsg');if(!db){msg.textContent='Reports need a signed-in Claude account. Nothing was posted.';return}
  msg.textContent='Posting…';const d={m,lv:+b.dataset.post,t:Date.now()},id=d.t.toString(36)+Math.random().toString(36).slice(2,8);
  try{await db.doc('checkins/'+id).set(d);mine={...d,id};draw()}catch{msg.textContent='That did not post. The owner needs to give you edit access to this app.'}}
 else if(b.id==='undo'&&mine){try{await db.doc('checkins/'+mine.id).delete();mine=null;draw()}catch{$('#pmsg').textContent='Could not undo. Try again.'}}});
document.addEventListener('change',e=>{if(e.target.id==='sort'){sort=e.target.value;keep('cpSort',sort);draw();$('#sort').focus()}});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',mapUI);
const themed=new MutationObserver(mapUI);themed.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
setInterval(()=>{if(state==='ok'&&!document.hidden)draw()},6e5);

/* ---------- data ---------- */
function take(w){if(w&&w.h&&Array.isArray(w.h.t)&&/^\d{4}-\d\d-\d\d$/.test(w.t0))return w}
function onWeather(s){for(const d of s.docs){const x=d.data();if(d.id==='grid')grid=unpack(x);else if(d.id==='alerts')alerts=x.list||[];else if(M.some(m=>m.id===d.id)&&take(x))W[d.id]=x}state='ok';draw()}
/* Outside Claude (for example on GitHub Pages) the same documents are plain files beside the page. */
let site=false;
async function fromFiles(){const J=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw 0;return r.json()};
 const all=async(dir,ids)=>(await Promise.allSettled(ids.map(async id=>({id,v:await J(dir+'/'+id+'.json')})))).filter(x=>x.status==='fulfilled').map(x=>({id:x.value.id,data:()=>x.value.v}));
 const ids=M.map(m=>m.id),[w,q]=await Promise.all([all('data',[...ids,'grid','alerts']),all('reports',ids)]);
 if(!w.length){if(state==='load')state='none';draw();return}
 site=true;for(const d of q)R[d.id]=d.data();onWeather({docs:w})}
document.addEventListener('visibilitychange',()=>{if(site&&!document.hidden)fromFiles()});
function onReports(s){for(const d of s.docs)R[d.id]=d.data();if(state==='ok')draw()}
draw();
(async()=>{const local=window.__demo;if(local){Object.assign(W,local.W);Object.assign(R,local.R);grid=unpack(local.grid);alerts=local.alerts;state='ok';draw();return}
 const t=setTimeout(()=>{if(state==='load'){state='none';draw()}},12000);
 try{db=await window.claude?.use('db')}catch{}
 if(!db){clearTimeout(t);await fromFiles();return}
 const bad=()=>{if(state==='load'){state='none';draw()}};
 db.collection('weather').onSnapshot(s=>{clearTimeout(t);onWeather(s)},bad);
 db.collection('reports').onSnapshot(onReports,()=>{});
 db.collection('checkins').where('t','>',Date.now()-108e5).onSnapshot(s=>{checks=s.docs.map(d=>d.data()).filter(c=>num(c.t)&&num(c.lv));if(state==='ok')draw()},()=>{})})();
}
