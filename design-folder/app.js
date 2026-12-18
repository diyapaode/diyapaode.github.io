
{
const THEMES=[
 ['Branding and identity','#f7bfd4'],
 ['AI and tools','#e6efa6'],
 ['UX research','#bfc9ff'],
 ['Practitioner process','#ffcfa8'],
 ['Industry and careers','#b2e6d8'],
 ['Spaces and exhibitions','#d9c8ff'],
 ['Illustration and craft','#fde8a6']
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
const stack=(folds,cls)=>`<div class="stack${cls?' '+cls:''}">${folds.map((f,i)=>`<section class="fold${f.dark?' dk':''}"${f.id?` id="${f.id}"`:''}${f.theme?` data-theme="${esc(f.theme)}"`:''} style="--c:${f.color};--x:${XS[i%XS.length]};z-index:${i+1}"><h3 class="ftab"><button type="button" class="fbtn">${esc(f.label)} <span>${f.count}</span></button></h3><div class="fwrap"><div class="fin">${f.inner}</div></div></section>`).join('')}</div>`;

const themeFolds=items=>THEMES.map(([t,c,d])=>{const l=items.filter(x=>x.theme==t).sort((a,b)=>b.date.localeCompare(a.date));return l.length?{theme:t,label:t,color:c,dark:d,count:l.length,inner:`<div class="files">${l.map(x=>card(x)).join('')}</div>`}:null}).filter(Boolean);

let openAll=false,ITEMS=[],ARCH=[],EVENTS=[],state={theme:'',week:'',region:'',format:'',source:'',q:'',saved:false};

function eventsFold(evs,n){
 const up=evs.filter(e=>e.end>=n.date).sort((a,b)=>a.start.localeCompare(b.start));
 const past=evs.filter(e=>e.end<n.date&&e.highlights).sort((a,b)=>b.end.localeCompare(a.end));
 const dt=e=>e.dateText||(e.start==e.end?nice(e.start):parse(e.start).getUTCMonth()==parse(e.end).getUTCMonth()?parse(e.start).getUTCDate()+'–'+nice(e.end):nice(e.start)+' – '+nice(e.end));
 const one=(e,p)=>`<article class="file ev"><div class="art" style="color:#ff8f80">${ART('calendar')}</div><div class="fbody"><p class="kick">${esc(dt(e))} ${esc(e.start.slice(0,4))} · ${esc(e.mode)} · ${esc(e.cost)}</p><h3>${esc(e.name)}</h3><p class="s">${esc(e.about)}</p>${p?`<p class="s hl"><b>Highlights:</b> ${esc(e.highlights)}</p>`:''}<div class="fmeta"><a href="${esc(safeUrl(e.url))}" target="_blank" rel="noopener">${p?'Watch back':'Details and registration'} →</a></div></div></article>`;
 const all=up.map(e=>one(e)).join('')+past.map(e=>one(e,1)).join('');
 return {id:'events',label:'Conferences to tune into',color:'#ffbdb3',count:up.length+past.length,inner:`<div class="files">${all||'<p class="empty">No conferences listed right now.</p>'}</div>`};
}

let peekT=0,hideT=0;
function setupPeek(){
 const wk=$('week'),st=wk&&wk.querySelector('.stack');if(!st)return;
 let clip=$('ovclip');if(!clip){clip=document.createElement('div');clip.id='ovclip';clip.className='ovclip';clip.innerHTML='<article class="ov" id="peek"><h3 class="ftab"><span class="fbtn"></span></h3><button type="button" class="ovx" aria-label="Put the folder back">×</button><div class="ovbody"></div></article>';document.body.appendChild(clip)}
 const pk=$('peek');
 const place=()=>{const r=st.querySelector('.fold').getBoundingClientRect(),top=document.querySelector('.dateline').getBoundingClientRect().bottom;clip.style.top=top+'px';clip.style.height=Math.max(160,r.top-44-top)+'px'};
 const show=f=>{if(openAll)return;place();pk.style.setProperty('--c',f.style.getPropertyValue('--c'));pk.style.setProperty('--x',f.style.getPropertyValue('--x'));pk.querySelector('.fbtn').innerHTML=f.querySelector('.fbtn').innerHTML;pk.querySelector('.ovbody').innerHTML=f.querySelector('.fin').innerHTML;
  const fresh=!clip.classList.contains('up');st.querySelectorAll('.fold').forEach(x=>x.classList.toggle('on',x==f));
  if(fresh){clip.classList.add('up')}else{pk.classList.remove('swap');void pk.offsetWidth;pk.classList.add('swap')}};
 const hide=()=>{clip.classList.remove('up');st.querySelectorAll('.fold.on').forEach(x=>x.classList.remove('on'))};
 window.__hidePeek=hide;
 if(matchMedia('(hover:none)').matches)return;
 st.addEventListener('mouseover',e=>{const t=e.target.closest('.fbtn');if(!t)return;const f=t.closest('.fold');clearTimeout(hideT);clearTimeout(peekT);if(f.classList.contains('on'))return;peekT=setTimeout(()=>show(f),clip.classList.contains('up')?260:80)});
 st.addEventListener('mouseout',e=>{if(e.target.closest('.fbtn')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.fbtn')))clearTimeout(peekT)});
 const leave=e=>{const to=e.relatedTarget;if(to&&(to.closest&&(to.closest('#ovclip')||to.closest('#week .stack'))))return;clearTimeout(peekT);hideT=setTimeout(hide,380)},stay=()=>{clearTimeout(hideT)};
 st.addEventListener('mouseleave',leave);clip.addEventListener('mouseleave',leave);clip.addEventListener('mouseenter',stay);st.addEventListener('mouseenter',stay);
 clip.addEventListener('click',e=>{if(e.target.closest('.ovx')){hide();return}if(!e.target.closest('a,button'))setOpen(true)});
 addEventListener('keydown',e=>{if(e.key=='Escape')hide()});
 addEventListener('resize',()=>clip.classList.contains('up')&&place());
}
function renderWeek(items,wk,n){
 const folds=themeFolds(items);folds.push(eventsFold(EVENTS,n));
 const cls=openAll?'':'collapsed';
 $('week').innerHTML=items.length?stack(folds,cls):'<p class="empty">Nothing filed yet this week. The first notes land at 8:00.</p>'+stack([eventsFold(EVENTS,n)],cls);
}

const FILTERS=[['theme','Theme'],['week','Week'],['region','Region'],['format','Format'],['source','Source']];
const chipRow=(id,k,vals,label,color)=>{$(id).innerHTML=[['',label]].concat(vals.map(v=>[v[0],v[1]])).map(([v,t])=>`<button type="button" data-k="${k}" data-v="${esc(v)}" aria-pressed="false">${color&&v?`<i style="background:${COL[v]}"></i>`:''}${esc(t)}${v&&k!='theme'&&k!='week'?'':''}</button>`).join('')};
const cnt=(k,v)=>ARCH.filter(x=>(k=='week'?monday(x.date):x[k])==v).length;

function setupArchive(){
 const weeks=[...new Set(ARCH.map(x=>monday(x.date)))].sort().reverse();
 chipRow('cTheme','theme',THEMES.filter(([t])=>cnt('theme',t)).map(([t])=>[t,`${t} (${cnt('theme',t)})`]),'All themes',1);
 chipRow('timeline','week',weeks.map(w=>[w,`Week of ${nice(w)} ${w.slice(0,4)} (${cnt('week',w)})`]),'All time');
 chipRow('cRegion','region',['UK','Global'].filter(v=>cnt('region',v)).map(v=>[v,v]),'UK and global');
 chipRow('cFormat','format',[...new Set(ARCH.map(x=>x.format))].sort().map(v=>[v,v]),'All formats');
 chipRow('cSource','source',[...new Set(ARCH.map(x=>x.source))].sort().map(v=>[v,v]),'All sources');
}

function match(x){
 const s=state,q=s.q.trim().toLowerCase();
 return(!s.theme||x.theme==s.theme)&&(!s.week||monday(x.date)==s.week)&&(!s.region||x.region==s.region)&&(!s.format||x.format==s.format)&&(!s.source||x.source==s.source)&&(!s.saved||saved.has(x.id))&&(!q||[x.title,x.summary,x.source,x.theme].join(' ').toLowerCase().includes(q));
}

function renderArchive(){
 const rows=ARCH.filter(match).sort((a,b)=>b.date.localeCompare(a.date));
 document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',state[b.dataset.k]==b.dataset.v));
 $('fSaved').setAttribute('aria-pressed',state.saved);
 const act=FILTERS.filter(([k])=>state[k]).map(([k,l])=>`<button type="button" class="tag" data-clear="${k}">${esc(k=='week'?'Week of '+nice(state[k]):state[k])} <span aria-hidden="true">×</span><span class="vh"> remove</span></button>`);
 if(state.saved)act.push(`<button type="button" class="tag" data-clear="saved">Saved only <span aria-hidden="true">×</span></button>`);
 if(state.q.trim())act.push(`<button type="button" class="tag" data-clear="q">“${esc(state.q.trim())}” <span aria-hidden="true">×</span></button>`);
 $('count').innerHTML=ARCH.length?`<b>${rows.length} ${rows.length==1?'story':'stories'}</b>${act.length?' '+act.join(' ')+' <button type="button" class="clear" data-clear="all">Clear all</button>':''}`:'The archives fill up once this week closes.';
 $('weeks').innerHTML=rows.length?stack(themeFolds(rows)):(ARCH.length?'<p class="empty" style="margin-top:30px">Nothing matches. Try removing a filter above.</p>':'');
}

const setOpen=v=>{const was=openAll;openAll=v;if(v&&window.__hidePeek)window.__hidePeek();document.body.classList.toggle('open',v);if(v&&!was){const st=document.querySelector('#week .stack');st&&st.classList.add('rise');requestAnimationFrame(()=>{const t=$('this-week');t&&scrollTo({top:t.getBoundingClientRect().top+scrollY-8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});setTimeout(()=>st&&st.classList.remove('rise'),900)}const s=document.querySelector('#week .stack');if(s)s.classList.toggle('collapsed',!v);const h=$('hint');if(h)h.textContent=v?'Scroll back up to the masthead to close the folders again.':(matchMedia('(hover:none)').matches?'Tap the folders to open them all.':'Hover over a folder to peek inside, or click to open them all.')};
let wentDown=false;
addEventListener('scroll',()=>{if(!$('week'))return;const hb=document.querySelector('header').offsetHeight;if(scrollY>hb)wentDown=true;if(wentDown&&scrollY<40){wentDown=false;setOpen(false)}},{passive:true});
document.addEventListener('click',e=>{
 if(!openAll&&e.target.closest('#week .stack')){setOpen(true);if(e.target.closest('.fbtn'))return}
 const s=e.target.closest('.save');
 if(s){const id=s.dataset.id;saved.has(id)?saved.delete(id):saved.add(id);store();document.querySelectorAll(`.save[data-id="${CSS.escape(id)}"]`).forEach(b=>b.setAttribute('aria-pressed',saved.has(id)));if(state.saved)renderArchive();return}
 const c=e.target.closest('.chips button');if(c){const k=c.dataset.k,v=c.dataset.v;state[k]=state[k]==v?'':v;renderArchive();return}
 const x=e.target.closest('[data-clear]');if(x){const k=x.dataset.clear;if(k=='all'){state={theme:'',week:'',region:'',format:'',source:'',q:'',saved:false};$('fQ').value=''}else if(k=='saved')state.saved=false;else if(k=='q'){state.q='';$('fQ').value=''}else state[k]='';renderArchive();return}
 const ft=e.target.closest('#weeks .fbtn');if(ft){const t=ft.closest('.fold').dataset.theme;if(t){state.theme=state.theme==t?'':t;renderArchive();scrollTo({top:$('fbar').offsetTop-10,behavior:'smooth'})}return}
});
if($('weeks')){$('fQ').addEventListener('input',e=>{state.q=e.target.value;renderArchive()});
$('fSaved').addEventListener('click',()=>{state.saved=!state.saved;renderArchive()});}

addEventListener('claude:export',e=>e.detail.setRows('#weeks',ARCH.filter(match).map(x=>({Date:x.date,Title:x.title,Summary:x.summary,Theme:x.theme,Region:x.region,Format:x.format,Source:x.source,Link:x.url,Saved:saved.has(x.id)?'Yes':''}))));

/* fit the masthead title to the full width of the screen */
const fit=()=>{for(const h of document.querySelectorAll('h1,.h1s')){h.style.letterSpacing='0';h.style.fontSize='';h.style.display='inline-block';const box=h.parentElement,cs=getComputedStyle(box),w=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),n=h.textContent.length,nat=h.scrollWidth;if(nat>w){h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*w/nat*.98)+'px'}else{h.style.letterSpacing=Math.min((w-nat)/n*.97,parseFloat(getComputedStyle(h).fontSize)*.2)+'px'}}};
fit();(document.fonts?.ready||Promise.resolve()).then(fit);addEventListener('resize',fit);
let WK='';
function draw(DATA){
 const n=now();WK=currentWeek(n);
 ITEMS=(DATA.items||[]).filter(x=>live(x,n));
 ARCH=ITEMS.filter(x=>monday(x.date)<WK);
 const latest=ITEMS.map(x=>x.date).sort().pop();
 if(latest&&$('pub')){const d=parse(latest);$('pub').innerHTML='<span class="dl">'+esc(d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}))+'</span><span class="ds">'+esc(d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}))+'</span>'}
 EVENTS=DATA.events||[];
 const qs=(DATA.quotes||[]).filter(q=>q.week<=WK).sort((a,b)=>b.week.localeCompare(a.week));
 if(qs[0]&&$('qText')){$('qText').textContent=qs[0].text;$('qWho').textContent=qs[0].who+(qs[0].role?', '+qs[0].role:'')}
 if($('week'))renderWeek(ITEMS.filter(x=>monday(x.date)==WK),WK,n);
 if(!$('weeks'))return;
 setupArchive();
 renderArchive();
}
fetch('news.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(DATA=>{
 draw(DATA);
 if($('week')){setOpen(openAll);setupPeek()}
 /* if the page is left open over Monday 8:00, roll the issue over by itself */
 setInterval(()=>{const n=now();if(currentWeek(n)!=WK)draw(DATA)},60000);
}).catch(()=>{($('week')||$('weeks')).innerHTML='<p class="empty">The news file did not load. Refresh to try again.</p>'});
}
