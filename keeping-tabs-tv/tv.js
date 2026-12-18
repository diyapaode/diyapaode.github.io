/* Keeping Tabs TV: this week's design news, read out by an anchor on an old television.
   Reads ../design-folder/news.json (the same file the main site uses), so it updates itself each morning. */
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
const EVC='#f2d0b8';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'#';
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const key=d=>d.toISOString().slice(0,10);
const add=(s,n)=>{const d=parse(s);d.setUTCDate(d.getUTCDate()+n);return key(d)};
const monday=s=>{const d=parse(s);return add(s,-((d.getUTCDay()+6)%7))};
const dayMonth=s=>{const d=parse(s);return d.getUTCDate()+' '+MONTHS[d.getUTCMonth()]};
const spokenDay=s=>{const d=parse(s);return DAYS[d.getUTCDay()]+' '+dayMonth(s)};
const shortDay=s=>{const d=parse(s);return DAYS[d.getUTCDay()].slice(0,3)+' '+d.getUTCDate()+' '+MONTHS[d.getUTCMonth()].slice(0,3)};
const weekSpoken=m=>{const e=add(m,6),a=parse(m),b=parse(e);return a.getUTCMonth()==b.getUTCMonth()?a.getUTCDate()+' to '+dayMonth(e):dayMonth(m)+' to '+dayMonth(e)};
const weekShort=m=>{const e=add(m,6),a=parse(m),b=parse(e);const M=x=>MONTHS[x.getUTCMonth()].slice(0,3);return a.getUTCMonth()==b.getUTCMonth()?a.getUTCDate()+'–'+b.getUTCDate()+' '+M(b):a.getUTCDate()+' '+M(a)+' – '+b.getUTCDate()+' '+M(b)};
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const num=n=>NUM[n]||String(n);
const plural=(n,w)=>num(n)+' '+(n==1?w:w.replace(/y$/,'ie')+'s');
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const lc=t=>t.split(' ').map(w=>/^[A-Z]{2,}$/.test(w)?w:w.toLowerCase()).join(' ');
const london=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,hour:+p.hour,min:p.minute}};
const live=(it,n)=>it.date<n.date||(it.date==n.date&&n.hour>=8);
const currentWeek=n=>{let m=monday(n.date);if(m==n.date&&n.hour<8)m=add(m,-7);return m};
const sentences=t=>(String(t||'').match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g)||[]).map(s=>s.trim()).filter(Boolean);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the anchor, drawn in the site's ink style ---------- */
const K='stroke="#111" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"';
$('anchor').innerHTML=`<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet">
<g ${K}>
 <path d="M58 300c2-58 34-86 92-90 58 4 90 32 92 90z" fill="#e7a08e"/>
 <path d="M126 211l24 44 24-44" fill="#f4efe2"/>
 <path d="M126 211l-12 22 18 6M174 211l12 22-18 6" fill="#d8897a"/>
 <path d="M86 300c0-30 6-52 18-66M214 300c0-30-6-52-18-66" fill="none" stroke-width="2.6"/>
 <rect x="139" y="176" width="22" height="38" rx="8" fill="#c98e6a"/>
 <circle cx="112" cy="272" r="5" fill="var(--c)"/>
</g>
<g class="head">
 <g ${K}>
  <path d="M104 152c-8-52 18-80 48-80s56 26 46 80l4 44c-10 8-22 4-26-6l-2-44c-20-2-40-12-52-26-4 24-4 46-2 70-4 10-16 12-24 4z" fill="#2f2622"/>
  <ellipse cx="150" cy="142" rx="38" ry="45" fill="#d9a07a"/>
  <path d="M112 128c10-28 34-40 64-34 14 4 22 14 24 30-22-2-46-12-58-28-6 14-16 24-30 32z" fill="#2f2622"/>
  <circle cx="111" cy="150" r="4.5" fill="var(--c)"/><circle cx="189" cy="150" r="4.5" fill="var(--c)"/>
 </g>
 <circle cx="128" cy="160" r="7" fill="#f2a6a0" opacity=".55"/><circle cx="172" cy="160" r="7" fill="#f2a6a0" opacity=".55"/>
 <path d="M124 126q9-5 17 0M159 126q9-5 17 0" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>
 <circle cx="134" cy="141" r="3.6" fill="#111"/><circle cx="166" cy="141" r="3.6" fill="#111"/>
 <g class="lids"><rect x="124" y="133" width="20" height="15" rx="6" fill="#d9a07a"/><rect x="156" y="133" width="20" height="15" rx="6" fill="#d9a07a"/></g>
 <g fill="rgba(255,255,255,.14)" stroke="#111" stroke-width="3"><rect x="120" y="131" width="27" height="21" rx="8"/><rect x="153" y="131" width="27" height="21" rx="8"/></g>
 <path d="M147 140h6" stroke="#111" stroke-width="3"/>
 <path d="M150 146l-3 10h5" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
 <ellipse class="mouth" cx="150" cy="171" rx="9" ry="6" fill="#6b2a2a" stroke="#111" stroke-width="2.4"/>
</g>
<g ${K}>
 <path class="desk" d="M6 236h288l-8 64H14z" fill="var(--c)"/>
 <path d="M2 228h296v10H2z" fill="#f4efe2"/>
 <rect x="112" y="252" width="76" height="30" rx="6" fill="#f4efe2"/>
 <path d="M196 226c4-14 30-14 34 0" fill="#f4efe2" stroke-width="2.6"/>
 <path d="M60 226l22-14 30 6-18 10z" fill="#fffdf6" stroke-width="2.6"/>
</g>
<text x="150" y="273" text-anchor="middle" font-family="VT323,monospace" font-size="21" fill="#111">KT·TV</text>
</svg>`;

/* a quiet city at night behind the desk */
(()=>{let s='<circle cx="330" cy="58" r="22" fill="#fde8a6" opacity=".75"/><circle cx="341" cy="51" r="20" fill="var(--studio)"/>';
 let x=-6,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 while(x<410){const w=24+rnd()*34,h=60+rnd()*120,y=300-h;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#283052"/>`;
  for(let yy=y+10;yy<292;yy+=13)for(let xx=x+5;xx<x+w-7;xx+=10)if(rnd()<.34)s+=`<rect class="win${rnd()<.3?' c':''}" x="${xx}" y="${yy}" width="5" height="6" opacity="${(.35+rnd()*.5).toFixed(2)}"/>`;
  x+=w+2+rnd()*6}
 for(let i=0;i<26;i++)s+=`<circle cx="${(rnd()*400).toFixed(0)}" cy="${(rnd()*120).toFixed(0)}" r="${(rnd()*1.2+.4).toFixed(1)}" fill="#f4efe2" opacity="${(.2+rnd()*.5).toFixed(2)}"/>`;
 $('sky').innerHTML=s})();

/* ---------- sound: speech, dial clicks and static ---------- */
let soundOn=true,voice=null,ac=null;
const synth='speechSynthesis' in window?speechSynthesis:null;
const pickVoice=()=>{if(!synth)return;const vs=synth.getVoices().filter(v=>/^en/i.test(v.lang));if(!vs.length)return;
 const pref=[/Google UK English Female/i,/Serena/i,/Kate/i,/Martha/i,/Stephanie/i,/Libby|Sonia|Maisie/i,/Daniel/i,/Google UK English Male/i,/Samantha/i,/Google US English/i];
 for(const p of pref){const v=vs.find(v=>p.test(v.name));if(v){voice=v;return}}
 voice=vs.find(v=>/en-GB/i.test(v.lang))||vs[0]};
if(synth){pickVoice();synth.addEventListener?.('voiceschanged',pickVoice)}
const audio=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state=='suspended')ac.resume();return ac};
const tick=()=>{if(!soundOn)return;const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=1900;g.gain.setValueAtTime(.05,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.035);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.04)};
const hiss=d=>{if(!soundOn)return;const a=audio();if(!a)return;const len=Math.floor(a.sampleRate*d),b=a.createBuffer(1,len,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<len;i++)c[i]=Math.random()*2-1;
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=900;g.gain.setValueAtTime(.06,a.currentTime);g.gain.linearRampToValueAtTime(0,a.currentTime+d);s.connect(f).connect(g).connect(a.destination);s.start()};

/* static on the glass */
const snow=$('snow'),sx=snow.getContext('2d');let snowT=0;
const showSnow=ms=>{if(reduce){return}snow.width=160;snow.height=120;snow.classList.add('show');const img=sx.createImageData(160,120);const end=performance.now()+ms;cancelAnimationFrame(snowT);
 const f=t=>{for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255|0;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255}sx.putImageData(img,0,0);if(t<end)snowT=requestAnimationFrame(f);else snow.classList.remove('show')};snowT=requestAnimationFrame(f)};

/* ---------- state ---------- */
let CH=[],ch=0,on=false,WEEK='',DATA=null,first=true;
let prog=[],idx=0,playing=false,token=0,current=null;
const screen=$('screen'),pic=$('pic'),anchor=$('anchor');

function build(){
 const n=london();
 const items=(DATA.items||[]).filter(x=>live(x,n));
 let wk=currentWeek(n);
 if(!items.some(x=>monday(x.date)==wk)){const past=[...new Set(items.map(x=>monday(x.date)))].filter(w=>w<wk).sort();if(past.length)wk=past.pop()}
 WEEK=wk;
 const week=items.filter(x=>monday(x.date)==wk).sort((a,b)=>b.date.localeCompare(a.date));
 CH=[{name:'Guide',color:'#bfc9ff',stories:[]}];
 for(const[t,c]of THEMES){const l=week.filter(x=>x.theme==t);if(l.length)CH.push({name:t,color:c,stories:l})}
 const evs=(DATA.events||[]).filter(e=>(e.end||e.start)>=n.date||e.highlights).sort((a,b)=>a.start.localeCompare(b.start));
 if(evs.length)CH.push({name:'Conferences',color:EVC,events:true,stories:evs.map(e=>({id:e.id,title:e.name,source:e.mode,date:e.start,format:e.cost,url:e.url,art:'calendar',
  summary:(e.highlights?e.highlights+' ':'')+e.about,when:e.dateText||(e.start==e.end||!e.end?spokenDay(e.start):e.start.slice(0,7)==e.end.slice(0,7)?parse(e.start).getUTCDate()+' to '+dayMonth(e.end):dayMonth(e.start)+' to '+dayMonth(e.end)),mode:e.mode,cost:e.cost}))});
 renderKeys();renderDial();
 $('tk').innerHTML=week.map(x=>`<span>${esc(x.title)}</span>`).join('')||'<span>Fresh notes land every morning at 8</span>';
 $('tk').style.setProperty('--dur',Math.max(30,week.length*7)+'s');
}

/* ---------- left keys ---------- */
function renderKeys(){
 $('keys').innerHTML=CH.map((c,i)=>`<button type="button" class="key" data-ch="${i}" aria-pressed="false" style="--kc:${c.color}"><span class="no">${String(i).padStart(2,'0')}</span><span class="nm">${esc(c.name)}</span><span class="lamp"></span>${i?`<span class="ct">${c.stories.length} ${c.events?'coming up':c.stories.length==1?'story':'stories'}</span>`:'<span class="ct">What\'s on</span>'}</button>`).join('');
}

/* ---------- the dial ---------- */
let angles=[];
function renderDial(){
 const n=CH.length,span=Math.min(270,(n-1)*42),start=-span/2;
 angles=CH.map((_,i)=>n==1?0:start+i*span/(n-1));
 $('ring').innerHTML=angles.map((a,i)=>{const r=a*Math.PI/180,lx=50+43*Math.sin(r),ly=50-43*Math.cos(r);
  return `<span class="t" data-i="${i}" style="left:${lx}%;top:${ly}%"><b>${i}</b></span>`}).join('');
 const k=$('knob');k.setAttribute('aria-valuemax',n-1);
 setKnob(angles[ch]||0);
}
const setKnob=a=>{$('knob').style.transform=`rotate(${a}deg)`};
const nearest=a=>{let b=0;angles.forEach((x,i)=>{if(Math.abs(x-a)<Math.abs(angles[b]-a))b=i});return b};

(()=>{const k=$('knob');let drag=null;
 const ang=e=>{const r=$('dial').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;return Math.atan2(e.clientX-cx,cy-e.clientY)*180/Math.PI};
 k.addEventListener('pointerdown',e=>{e.preventDefault();k.setPointerCapture(e.pointerId);drag={a0:ang(e),k0:angles[ch]||0,moved:false,last:ch};k.classList.add('drag')});
 k.addEventListener('pointermove',e=>{if(!drag)return;let d=ang(e)-drag.a0;if(d>180)d-=360;if(d<-180)d+=360;if(Math.abs(d)>3)drag.moved=true;
  const lo=angles[0],hi=angles[angles.length-1],a=Math.max(lo-8,Math.min(hi+8,drag.k0+d));setKnob(a);const i=nearest(a);if(i!=drag.last){drag.last=i;tick();previewLcd(i)}});
 const up=e=>{if(!drag)return;k.classList.remove('drag');const d=drag;drag=null;
  if(!d.moved){tune((ch+1)%CH.length);return}
  tune(d.last,true)};
 k.addEventListener('pointerup',up);k.addEventListener('pointercancel',up);
 k.addEventListener('keydown',e=>{const m={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(m){e.preventDefault();tune(Math.max(0,Math.min(CH.length-1,ch+m)))}
  if(e.key=='Home'){e.preventDefault();tune(0)}if(e.key=='End'){e.preventDefault();tune(CH.length-1)}});
 let wt=0;$('dial').addEventListener('wheel',e=>{e.preventDefault();const now=performance.now();if(now-wt<260)return;wt=now;tune(Math.max(0,Math.min(CH.length-1,ch+(e.deltaY>0?1:-1))))},{passive:false});
})();

const lcd=$('lcd');
const previewLcd=i=>{lcd.textContent=`CH ${String(i).padStart(2,'0')} · ${CH[i].name}`};

/* ---------- screen pieces ---------- */
const setColor=c=>{document.documentElement.style.setProperty('--c',c)};
function showGuide(){
 pic.className='pic guide';
 $('chName').textContent='Guide · week of '+weekShort(WEEK);
 $('ots').innerHTML=`<ol class="guide-list"><li class="gh"><span>What's on</span><span>${CH.length-1} ch</span></li>${CH.slice(1).map((c,i)=>`<li><button type="button" data-ch="${i+1}" style="--gc:${c.color}"><span class="n">${String(i+1).padStart(2,'0')}</span><span>${esc(c.name)}</span><span class="k">${c.stories.length}</span></button></li>`).join('')}</ol>`;
 third(`This week · ${weekShort(WEEK)}`,'What would you like to tune into today?');
 setMore(null);
}
function showStory(c,s,i){
 pic.className='pic story';
 $('chName').textContent=`CH ${String(ch).padStart(2,'0')} · ${c.name}`;
 $('ots').innerHTML=`<div class="card"><div class="art">${window.ART?ART(s.art,c.events?'':s.theme,esc(s.title)):''}</div><div class="meta"><span>Story ${i+1} of ${c.stories.length}</span><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">Read more ↗</a></div></div>`;
 const kick=c.events?`Coming up · ${s.when} · ${s.mode} · ${s.cost}`:`${shortDay(s.date)} · ${s.source} · ${s.format||''}`;
 third(kick,`<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.title)}</a>`,true);
 setMore(s);
}
function third(kick,h,html){const t=$('third');t.classList.remove('show');void t.offsetWidth;t.innerHTML=`<p class="kick">${esc(kick)}</p><h2>${html?h:esc(h)}</h2>`;t.classList.add('show')}
function setMore(s){const m=$('more');current=s;if(s){m.href=safeUrl(s.url);m.setAttribute('aria-disabled','false');m.removeAttribute('tabindex');m.setAttribute('aria-label','Read more: '+s.title+' on '+(s.source||'the event site'))}else{m.href='#';m.setAttribute('aria-disabled','true');m.setAttribute('tabindex','-1');m.removeAttribute('aria-label')}}

/* captions with the spoken word lit up */
let capWords=[];
function caption(text){const cap=$('cap');let pos=0;capWords=[];
 const html=text.split(/(\s+)/).map(w=>{const start=pos;pos+=w.length;if(/^\s+$/.test(w)||!w)return w;capWords.push(start);return `<span class="w" data-s="${start}">${esc(w)}</span>`}).join('');
 cap.innerHTML=text?`<span>${html}</span>`:''}
function lightWord(ci){const ws=$('cap').querySelectorAll('.w');let k=-1;ws.forEach((w,i)=>{if(+w.dataset.s<=ci)k=i});ws.forEach((w,i)=>w.classList.toggle('on',i==k))}

/* ---------- narration ---------- */
function speak(text,my){
 return new Promise(res=>{
  caption(text);
  const words=text.split(/\s+/).length,est=900+words*330;
  let done=false;const fin=()=>{if(done)return;done=true;clearInterval(iv);clearTimeout(guard);anchor.classList.remove('talk');res()};
  let iv=0,guard=0;
  if(soundOn&&synth&&!document.hidden&&synth.getVoices().length){
   const u=new SpeechSynthesisUtterance(text);if(voice)u.voice=voice;u.lang=voice?.lang||'en-GB';u.rate=1.02;u.pitch=1.05;
   u.onstart=()=>{if(my==token)anchor.classList.add('talk')};
   u.onboundary=e=>{if(my==token&&e.name!='sentence')lightWord(e.charIndex)};
   u.onend=u.onerror=()=>setTimeout(fin,180);
   window.__utt=u;synth.speak(u);
   guard=setTimeout(fin,est*2.6+4000);
   anchor.classList.add('talk');
  }else{
   anchor.classList.add('talk');let w=0;const ws=capWords;lightWord(0);
   iv=setInterval(()=>{w++;if(w<ws.length)lightWord(ws[w]);else{anchor.classList.remove('talk')}},330);
   guard=setTimeout(fin,est);
  }
  speak.cancel=fin;
 });
}
async function run(from){
 const my=++token;playing=true;setPlay();
 for(idx=from;idx<prog.length;idx++){
  if(my!=token)return;
  const seg=prog[idx];if(seg.show)seg.show();
  await speak(seg.text,my);
  if(my!=token)return;
  await new Promise(r=>setTimeout(r,seg.gap??260));
 }
 if(my!=token)return;
 playing=false;setPlay();anchor.classList.remove('talk');
}
function stop(){token++;if(synth)synth.cancel();speak.cancel&&speak.cancel();anchor.classList.remove('talk');}
const setPlay=()=>{const b=$('play');b.classList.toggle('paused',!playing);b.setAttribute('aria-label',playing?'Pause':'Play')};

function greeting(){const h=london().hour;return h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
function guideProgram(){
 const themes=CH.slice(1).filter(c=>!c.events),total=themes.reduce((a,c)=>a+c.stories.length,0);
 const names=themes.map(c=>lc(c.name));
 const list=names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0]||'';
 const p=[];
 if(first){
  p.push({show:showGuide,text:`${greeting()}, and welcome to Keeping Tabs TV. I'm Tabs, and these are your design highlights for the week of ${weekSpoken(WEEK)}.`});
  if(total)p.push({text:`This week we have ${plural(total,'story')} across ${plural(themes.length,'channel')}: ${list}.`});
  if(CH.at(-1)?.events)p.push({text:`There's also a channel of conferences you can tune into.`});
  p.push({text:`So, what would you like to tune into today? Turn the dial, or press one of the channel buttons.`,gap:0});
 }else{
  p.push({show:showGuide,text:`You're back at the guide. What would you like to tune into next?`,gap:0});
 }
 return p;
}
function channelProgram(c){
 const p=[];const n=c.stories.length;
 c.stories.forEach((s,i)=>{
  const show=()=>{showStory(c,s,i);idxStory=i};
  let open;
  if(c.events){
   open=i==0?`Channel ${num(ch)}, conferences. ${cap1(plural(n,'event'))} coming up. First, ${s.title}, ${s.when}.`:`${i==n-1?'And finally':'Next'}, ${s.title}, ${s.when}.`;
  }else{
   open=i==0?`Channel ${num(ch)}, ${lc(c.name)}. ${cap1(plural(n,'story'))} this week. First, from ${s.source}: ${s.title}.`:`${i==n-1&&n>2?'And finally':'Next'}, from ${s.source}: ${s.title}.`;
  }
  p.push({show,text:open,story:i,gap:420});
  const M={'online':'online','livestream':'streamed live','in person':'in person'};
  const extra=c.events?[`It's ${M[String(s.mode).toLowerCase()]||String(s.mode).toLowerCase()}, and ${/^free$/i.test(s.cost)?'free to join':/^paid$/i.test(s.cost)?'a paid ticket':String(s.cost).charAt(0).toLowerCase()+String(s.cost).slice(1)}.`]:[];
  for(const t of sentences(s.summary).concat(extra))p.push({text:t,story:i});
  p[p.length-1].gap=900;
 });
 p.push({text:`That's everything on ${c.events?'the conferences channel':lc(c.name)}. Press read more for any story, or turn the dial to another channel.`,gap:0});
 return p;
}
let idxStory=0;

/* ---------- tuning ---------- */
let tuneT=0;
function tune(i,fromDrag){
 if(!CH.length)return;
 i=Math.max(0,Math.min(CH.length-1,i));
 if(!on){ch=i;setKnob(angles[i]);power(true);return}
 const same=i==ch&&!fromDrag&&prog.length;
 ch=i;setKnob(angles[i]);previewLcd(i);marks();
 if(same&&i!=0)return;
 tick();stop();hiss(.32);showSnow(340);
 $('cap').innerHTML='';
 clearTimeout(tuneT);
 tuneT=setTimeout(()=>{
  const c=CH[i];setColor(c.color);
  prog=i==0?guideProgram():channelProgram(c);first=false;
  run(0);
 },320);
}
function marks(){
 document.querySelectorAll('.key').forEach(k=>k.setAttribute('aria-pressed',String(on&&+k.dataset.ch==ch)));
 document.querySelectorAll('.ring .t').forEach(t=>t.classList.toggle('on',on&&+t.dataset.i==ch));
 $('knob').setAttribute('aria-valuenow',ch);$('knob').setAttribute('aria-valuetext',`Channel ${ch}, ${CH[ch]?.name||''}`);
}

function power(v){
 if(v==on||!CH.length)return;
 on=v;$('power').setAttribute('aria-pressed',String(v));$('led').classList.toggle('on',v);lcd.classList.toggle('dim',!v);
 if(v){
  audio();
  if(synth){synth.cancel();/* wake up speech on iOS within the tap */const u=new SpeechSynthesisUtterance(' ');u.volume=0;synth.speak(u)}
  screen.classList.remove('off','going');screen.classList.add('on');hiss(.5);
  const c=CH[ch];setColor(c.color);previewLcd(ch);marks();
  prog=ch==0?guideProgram():channelProgram(c);first=false;
  setTimeout(()=>run(0),reduce?0:650);
 }else{
  stop();playing=false;setPlay();
  screen.classList.remove('on');screen.classList.add('going');
  setTimeout(()=>{if(!on){screen.classList.add('off');screen.classList.remove('going');$('cap').innerHTML='';$('third').classList.remove('show')}},450);
  lcd.textContent='CH '+String(ch).padStart(2,'0')+' · Off';setMore(null);marks();
 }
}

/* ---------- buttons ---------- */
$('power').addEventListener('click',()=>power(!on));
$('wake').addEventListener('click',()=>power(true));
document.addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(b){tune(+b.dataset.ch)}});
$('play').addEventListener('click',()=>{
 if(!on){power(true);return}
 if(playing){stop();playing=false;setPlay()}
 else{const at=idx>=prog.length?0:idx;let s=at;while(s>0&&prog[s].story!=null&&!prog[s].show)s--;run(s)}
});
const jump=d=>{
 if(!on||ch==0)return;
 const starts=prog.map((p,i)=>p.show?i:-1).filter(i=>i>=0);
 let cur=starts.filter(i=>i<=Math.min(idx,prog.length-1)).pop()??0;let k=starts.indexOf(cur);
 if(d<0&&idx-cur>1&&playing){k=k}else k+=d;
 if(k<0)k=0;if(k>=starts.length){tune(ch);return}
 stop();tick();showSnow(160);run(starts[k]);
};
$('prev').addEventListener('click',()=>jump(-1));
$('next').addEventListener('click',()=>jump(1));
$('more').addEventListener('click',()=>{if(playing){stop();playing=false;setPlay()}});
$('ots').addEventListener('click',e=>{if(e.target.closest('a')&&playing){stop();playing=false;setPlay()}});
$('third').addEventListener('click',e=>{if(e.target.closest('a')&&playing){stop();playing=false;setPlay()}});
$('snd').addEventListener('click',()=>{
 soundOn=!soundOn;$('snd').setAttribute('aria-pressed',String(soundOn));$('sndT').textContent=soundOn?'Sound on':'Captions only';
 if(on&&playing){const at=idx;stop();run(at)}
});
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==' '&&!e.target.closest('button,a,[role=slider]')){e.preventDefault();$('play').click()}
 if(/^[0-9]$/.test(e.key)&&+e.key<CH.length)tune(+e.key);
 if(e.key=='Escape'&&on)power(false);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();playing=false;setPlay()}});

/* clock */
const clock=()=>{const n=london();$('clock').textContent=String(n.hour).padStart(2,'0')+':'+n.min};clock();setInterval(clock,15000);

/* ---------- data ---------- */
fetch('../design-folder/news.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(d=>{DATA=d;build();marks();lcd.textContent='CH 00 · Off';lcd.classList.add('dim');
 const q=new URLSearchParams(location.search).get('ch');if(q){const i=CH.findIndex(c=>c.name.toLowerCase()==q.toLowerCase());if(i>0){ch=i;setKnob(angles[i])}}
 setInterval(()=>{const n=london();if(currentWeek(n)!=WEEK&&!playing)build()},60000);
}).catch(()=>{$('wake').innerHTML='<span>No signal. Refresh to try again.</span>'});
setPlay();setMore(null);
}
