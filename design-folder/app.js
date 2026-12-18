
{
const THEMES=[
 ['Branding and identity','#ff5fa2'],
 ['AI and tools','#dcec3a'],
 ['UX research','#3d5afe',1],
 ['Practitioner process','#ff7a1a'],
 ['Industry and careers','#1fc8a9'],
 ['Spaces and exhibitions','#a26bff',1],
 ['Illustration and craft','#ffd21f']
];
const COL=Object.fromEntries(THEMES.map(t=>[t[0],t[1]]));
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'#';
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const key=d=>d.toISOString().slice(0,10);
const add=(s,n)=>{const d=parse(s);d.setUTCDate(d.getUTCDate()+n);return key(d)};
const monday=s=>{const d=parse(s);return add(s,-((d.getUTCDay()+6)%7))};
const nice=(s,day)=>{const d=parse(s);return (day?DAYS[d.getUTCDay()]+' ':'')+d.getUTCDate()+' '+MON[d.getUTCMonth()]};
const weekLabel=m=>{const e=add(m,6),a=parse(m),b=parse(e);return a.getUTCMonth()==b.getUTCMonth()?a.getUTCDate()+'–'+nice(e)+' '+b.getUTCFullYear():nice(m)+' – '+nice(e)+' '+b.getUTCFullYear()};
const FIRST='2026-12-14';

/* UK clock: an issue opens Monday 08:00 London; each note goes live at 08:00 London on its date */
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,hour:+p.hour}};
const live=(it,n)=>it.date<n.date||(it.date==n.date&&n.hour>=8);
const currentWeek=n=>{let m=monday(n.date);if(m==n.date&&n.hour<8)m=add(m,-7);return m};

let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('df-saved')||'[]'))}catch(e){}
const store=()=>{try{localStorage.setItem('df-saved',JSON.stringify([...saved]))}catch(e){}};

const card=(it,wk)=>`<article class="file">
<div class="art" style="color:${COL[it.theme]||'#dcec3a'}">${ART(it.art,it.theme,esc(it.title))}</div>
<div class="fbody"><p class="kick">${esc(nice(it.date,1))} · ${esc(it.region)} · ${esc(it.format)}</p>
<h3>${esc(it.title)}</h3><p class="s">${esc(it.summary)}</p>
<div class="fmeta"><a href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener">Read on ${esc(it.source)} →</a>
<button class="save" type="button" data-id="${esc(it.id)}" aria-pressed="${saved.has(it.id)}" aria-label="Save ${esc(it.title)}"><svg fill="none"><use href="#sv"/></svg></button></div></div></article>`;

const XS=[2,30,14,44,8,36,22,50];
const stack=(folds,cls)=>`<div class="stack${cls?' '+cls:''}">${folds.map((f,i)=>`<section class="fold${f.dark?' dk':''}"${f.id?` id="${f.id}"`:''} style="--c:${f.color};--x:${XS[i%XS.length]};z-index:${i+1}"><h3 class="ftab"><button type="button" class="fbtn">${esc(f.label)} <span>${f.count}</span></button></h3><div class="fwrap"><div class="fin">${f.inner}</div></div></section>`).join('')}</div>`;

const themeFolds=items=>THEMES.map(([t,c,d])=>{const l=items.filter(x=>x.theme==t).sort((a,b)=>b.date.localeCompare(a.date));return l.length?{label:t,color:c,dark:d,count:l.length,inner:`<div class="files">${l.map(x=>card(x)).join('')}</div>`}:null}).filter(Boolean);

let openAll=false,ITEMS=[],ARCH=[],EVENTS=[],state={theme:'',week:'',region:'',format:'',source:'',q:'',saved:false};

function eventsFold(evs,n){
 const up=evs.filter(e=>e.end>=n.date).sort((a,b)=>a.start.localeCompare(b.start));
 const past=evs.filter(e=>e.end<n.date&&e.highlights).sort((a,b)=>b.end.localeCompare(a.end));
 const dt=e=>e.dateText||(e.start==e.end?nice(e.start):parse(e.start).getUTCMonth()==parse(e.end).getUTCMonth()?parse(e.start).getUTCDate()+'–'+nice(e.end):nice(e.start)+' – '+nice(e.end));
 const one=(e,p)=>`<article class="file ev"><div class="art" style="color:#ff3b30">${ART('calendar')}</div><div class="fbody"><p class="kick">${esc(dt(e))} ${esc(e.start.slice(0,4))} · ${esc(e.mode)} · ${esc(e.cost)}</p><h3>${esc(e.name)}</h3><p class="s">${esc(e.about)}</p>${p?`<p class="s hl"><b>Highlights:</b> ${esc(e.highlights)}</p>`:''}<div class="fmeta"><a href="${esc(safeUrl(e.url))}" target="_blank" rel="noopener">${p?'Watch back':'Details and registration'} →</a></div></div></article>`;
 const all=up.map(e=>one(e)).join('')+past.map(e=>one(e,1)).join('');
 return {id:'events',label:'Conferences to tune into',color:'#ff3b30',dark:1,count:up.length+past.length,inner:`<div class="files">${all||'<p class="empty">No conferences listed right now.</p>'}</div>`};
}

function renderWeek(items,wk,n){
 $('weekTitle').textContent='This week, '+weekLabel(wk);
 $('next').textContent='The next issue opens on Monday '+nice(add(wk,7))+' at 8:00 UK time.';
 const lead=items.find(x=>x.lead)||[...items].sort((a,b)=>b.date.localeCompare(a.date))[0];
 if(lead){$('leadKicker').textContent=lead.theme+' · '+nice(lead.date,1);$('leadTitle').textContent=lead.title;$('leadSum').textContent=lead.summary;$('leadLink').href=safeUrl(lead.url);$('leadLink').textContent='Read on '+lead.source+' →';$('leadPic').style.color=COL[lead.theme]||'#dcec3a';$('leadPic').innerHTML=ART(lead.art,lead.theme,esc(lead.title))}
 const folds=themeFolds(items);folds.push(eventsFold(EVENTS,n));
 const cls=openAll?'':'collapsed';
 $('week').innerHTML=items.length?stack(folds,cls):'<p class="empty">Nothing filed yet this week. The first notes land at 8:00.</p>'+stack([eventsFold(EVENTS,n)],cls);
}

function opts(id,vals,all){$(id).innerHTML=`<option value="">${esc(all)}</option>`+vals.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}

function setupArchive(){
 const weeks=[...new Set(ARCH.map(x=>monday(x.date)))].sort().reverse();
 $('fWeek').innerHTML='<option value="">All weeks</option>'+weeks.map(w=>`<option value="${esc(w)}">Week of ${esc(nice(w))} ${w.slice(0,4)}</option>`).join('');
 opts('fFormat',[...new Set(ARCH.map(x=>x.format))].sort(),'All formats');
 opts('fSource',[...new Set(ARCH.map(x=>x.source))].sort(),'All sources');
 const max=Math.max(1,...weeks.map(w=>ARCH.filter(x=>monday(x.date)==w).length));
 $('timeline').innerHTML=weeks.map(w=>{const c=ARCH.filter(x=>monday(x.date)==w).length;return`<button type="button" data-w="${esc(w)}" aria-pressed="false"><b>${esc(nice(w))}</b>${c} note${c==1?'':'s'}<i style="width:${Math.round(c/max*100)}%"></i></button>`}).join('');
 $('tabs').innerHTML=[['','#fffdf6'],...THEMES].map(([t,c,d],i)=>`<button type="button" data-t="${esc(t)}" aria-pressed="${!t}" class="${d?'dk':''}" style="--c:${c};z-index:${10-i}">${esc(t||'All themes')}</button>`).join('');
}

function match(x){
 const s=state,q=s.q.trim().toLowerCase();
 return(!s.theme||x.theme==s.theme)&&(!s.week||monday(x.date)==s.week)&&(!s.region||x.region==s.region)&&(!s.format||x.format==s.format)&&(!s.source||x.source==s.source)&&(!s.saved||saved.has(x.id))&&(!q||[x.title,x.summary,x.source,x.theme].join(' ').toLowerCase().includes(q));
}

function renderArchive(){
 const rows=ARCH.filter(match).sort((a,b)=>b.date.localeCompare(a.date));
 document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==state.theme));
 document.querySelectorAll('#timeline button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w==state.week));
 $('fSaved').setAttribute('aria-pressed',state.saved);
 $('count').textContent=ARCH.length?`${rows.length} of ${ARCH.length} archived notes`:'The archive starts filling up once this week closes.';
 $('weeks').innerHTML=rows.length?stack(themeFolds(rows)):(ARCH.length?'<p class="empty" style="margin-top:30px">No notes match these filters. Try clearing one.</p>':'');
 try{localStorage.setItem('df-filters',JSON.stringify({...state,q:''}))}catch(e){}
}

const setOpen=v=>{openAll=v;const s=document.querySelector('#week .stack');if(s)s.classList.toggle('collapsed',!v);const h=$('hint');if(h)h.textContent=v?'Scroll back up to the masthead to close the folders again.':(matchMedia('(hover:none)').matches?'Tap the folders to open them all.':'Hover over a folder to peek inside, or click to open them all.')};
let wentDown=false;
addEventListener('scroll',()=>{if(!$('week'))return;const hb=document.querySelector('header').offsetHeight;if(scrollY>hb)wentDown=true;if(wentDown&&scrollY<40){wentDown=false;setOpen(false)}},{passive:true});
document.addEventListener('click',e=>{
 if(!openAll&&e.target.closest('#week .stack')){setOpen(true);if(e.target.closest('.fbtn'))return}
 const s=e.target.closest('.save');
 if(s){const id=s.dataset.id;saved.has(id)?saved.delete(id):saved.add(id);store();document.querySelectorAll(`.save[data-id="${CSS.escape(id)}"]`).forEach(b=>b.setAttribute('aria-pressed',saved.has(id)));if(state.saved)renderArchive();return}
 const t=e.target.closest('#tabs button');if(t){state.theme=t.dataset.t;renderArchive();return}
 const w=e.target.closest('#timeline button');if(w){state.week=state.week==w.dataset.w?'':w.dataset.w;$('fWeek').value=state.week;renderArchive();return}
});
if($('weeks')){[['fWeek','week'],['fRegion','region'],['fFormat','format'],['fSource','source']].forEach(([id,k])=>$(id).addEventListener('change',e=>{state[k]=e.target.value;renderArchive()}));
$('fQ').addEventListener('input',e=>{state.q=e.target.value;renderArchive()});
$('fSaved').addEventListener('click',()=>{state.saved=!state.saved;renderArchive()});
$('fReset').addEventListener('click',()=>{state={theme:'',week:'',region:'',format:'',source:'',q:'',saved:false};['fWeek','fRegion','fFormat','fSource','fQ'].forEach(i=>$(i).value='');renderArchive()});}

addEventListener('claude:export',e=>e.detail.setRows('#weeks',ARCH.filter(match).map(x=>({Date:x.date,Title:x.title,Summary:x.summary,Theme:x.theme,Region:x.region,Format:x.format,Source:x.source,Link:x.url,Saved:saved.has(x.id)?'Yes':''}))));

/* fit the masthead title to the full width of the screen */
const fit=()=>{for(const h of document.querySelectorAll('h1,.h1s')){h.style.fontSize='100px';const box=h.parentElement,cs=getComputedStyle(box),w=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);h.style.fontSize=Math.max(28,Math.floor(100*w/h.scrollWidth))+'px'}};
fit();(document.fonts?.ready||Promise.resolve()).then(fit);addEventListener('resize',fit);
let WK='';
function draw(DATA){
 const n=now();WK=currentWeek(n);
 ITEMS=(DATA.items||[]).filter(x=>live(x,n));
 ARCH=ITEMS.filter(x=>monday(x.date)<WK);
 const latest=ITEMS.map(x=>x.date).sort().pop();
 if(latest&&$('pub')){const d=parse(latest);$('pub').textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
 EVENTS=DATA.events||[];
 if($('week'))renderWeek(ITEMS.filter(x=>monday(x.date)==WK),WK,n);
 if(!$('weeks'))return;
 setupArchive();
 try{const f=JSON.parse(localStorage.getItem('df-filters')||'null');if(f){Object.assign(state,f,{q:''});[['fWeek','week'],['fRegion','region'],['fFormat','format'],['fSource','source']].forEach(([i,k])=>{$(i).value=state[k];if($(i).value!==state[k])state[k]=''})}}catch(e){}
 renderArchive();
}
fetch('news.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(DATA=>{
 draw(DATA);
 if($('week'))setOpen(openAll);
 /* if the page is left open over Monday 8:00, roll the issue over by itself */
 setInterval(()=>{const n=now();if(currentWeek(n)!=WK)draw(DATA)},60000);
}).catch(()=>{($('week')||$('weeks')).innerHTML='<p class="empty">The news file did not load. Refresh to try again.</p>'});
}
