// The editor: state, undo, dragging, tabs, the shelf and exports.
{
const $=i=>document.getElementById(i);
const START={f:[['Fern','Leaf',17,38],['Fern','Leaf',71,38],['Eucalyptus','Sage',30,19],['Eucalyptus','Sage',59,18],['Gypsophila','White',45,14],['Lavender','Violet',74,23],['Lavender','Violet',14,24],
  ['Hydrangea','Blue',62,31],['Sunflower','Marigold',28,34],['Tulip','Coral',45,28],['Daisy','White',16,50],['Lily','Coral',72,48],['Peony','Pink',35,53],['Rose','Red',54,48],['Daisy','Lemon',56,63]].map(([k,c,x,y])=>({k,c,x,y,s:1,a:0})),
  wrap:'Plain',wc:'Blush',rc:'Red',bg:'Pond',note:'For you, one character at a time'};
const KEY='ascii-bouquet-1',SHELF='ascii-bouquet-shelf-1',COLORS=Object.keys(COL),MAX=60;
let S,sel=-1,past=[],fut=[],grow=null,breeze=false,G,cw=1,raf=0,next='',shelf=[],tab='add';
const clone=o=>JSON.parse(JSON.stringify(o)),clamp=(v,a,b)=>max(a,min(b,v));
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const save=()=>store(KEY,S);
const mark=()=>{past.push(clone(S));if(past.length>80)past.shift();fut=[]};
const change=fn=>{mark();fn();ui()};
const still=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- drawing ----------
function render(){raf=0;const now=performance.now();
  if(grow){grow.v=1-(1-min(1,(now-grow.t)/380))**3}
  G=build(S,{grow,t:breeze?now/1000:0});draw($('c'),G,cw,isLight(S.bg),{sel:S.f[sel]});
  if(grow&&grow.v>=1)grow=null;if(grow)soon();else if(breeze)setTimeout(soon,90)}
const soon=()=>{if(!raf)raf=requestAnimationFrame(render)};
function size(){const b=$('fit'),c=$('c'),w=floor(min(b.clientWidth,b.clientHeight*W/(H*CH))),d=min(3,devicePixelRatio||1);if(w<1)return;
  c.style.width=w+'px';c.style.height=w*H*CH/W+'px';c.width=round(w*d);c.height=round(w*d*H*CH/W);cw=c.width/W;soon()}
function thumbs(){for(const b of $('pick').children){const n=26,m=round(n/CH),g=grid(n,m),c=b.firstChild,k=b.dataset.k,l=isLight(S.bg);c.width=c.height=234;flower(g,0,k,(!K[k].grn&&next)||K[k].c[0],n/2,n/2,11.4,l,n/2,99);draw(c,g,9,l)}}

// ---------- controls ----------
const say=(t,back)=>{const m=$('msg');clearTimeout(say.t);m.hidden=false;m.textContent=t;
  if(back){const b=document.createElement('button');b.textContent=back[0];b.onclick=()=>{m.hidden=true;back[1]()};m.append(b)}
  say.t=setTimeout(()=>m.hidden=true,back?9000:5000)};
const dot=(n,on,b)=>`<button class="sw" data-v="${n}" aria-label="${n}" title="${n}" aria-pressed="${on}" style="--b:${b}"></button>`;
const swatches=(id,cur,names,fn)=>{const box=$(id),left=box.scrollLeft;box.innerHTML=names.map(n=>dot(n,n===cur,id==='bgs'?BG[n]:css(COL[n],.62))).join('');box.scrollLeft=left;
  box.onclick=e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(v){fn(v);$(id)?.querySelector(`[data-v="${v}"]`)?.focus({preventScroll:true})}}};
const ACTS=[['small','Smaller'],['big','Bigger'],['left','Tilt left'],['right','Tilt right'],['front','To front'],['back','To back'],['twin','Duplicate'],['del','Remove']];
function show(id){tab=id;for(const b of $('tabs').children){const on=b.id==='t-'+id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$(b.id.slice(2)).hidden=!on||sel>=0}}
function ui(){save();const f=S.f[sel],l=isLight(S.bg),r=document.documentElement.style;
  r.setProperty('--stage',BG[S.bg]);r.setProperty('--on',l?'#3b0b22':'#fff3f6');
  $('undo').disabled=!past.length;$('redo').disabled=!fut.length;
  $('sel').hidden=!f;$('tabs').hidden=!!f;show(tab);
  if(f){const at=$('sel').scrollTop,x=$('fc')?.scrollLeft||0;
    $('sel').innerHTML=`<div class="head"><h2>${label(f.k)}</h2><button class="main" data-a="done">Done</button></div><div class="slide" id="fc"></div><div class="row" style="margin-top:12px">${ACTS.map(([a,t])=>`<button data-a="${a}">${t}</button>`).join('')}</div>`;
    swatches('fc',f.c,COLORS,v=>change(()=>f.c=v));$('sel').scrollTop=at;$('fc').scrollLeft=x}
  const x=$('next').scrollLeft;swatches('next',next,COLORS,v=>{next=v;ui();thumbs()});
  $('next').insertAdjacentHTML('afterbegin',`<button class="o" id="mixed" aria-pressed="${!next}">Mixed colors</button>`);$('mixed').onclick=()=>{next='';ui();thumbs();$('mixed').focus()};$('next').scrollLeft=x;
  $('wraps').innerHTML=WRAPS.map(w=>`<button class="o" data-w="${w}" aria-pressed="${w===S.wrap}">${w}</button>`).join('');
  swatches('wcs',S.wc,COLORS,v=>change(()=>S.wc=v));swatches('rcs',S.rc,COLORS,v=>change(()=>S.rc=v));
  swatches('bgs',S.bg,Object.keys(BG),v=>{change(()=>S.bg=v);thumbs()});
  if($('note').value!==S.note)$('note').value=S.note;
  const n={};S.f.forEach(q=>n[label(q.k)]=(n[label(q.k)]||0)+1);
  $('c').setAttribute('aria-label','Your bouquet: '+(Object.entries(n).map(([k,v])=>v+' '+k).join(', ')||'empty')+(f?`. ${label(f.k)} selected, arrow keys move it`:'. Press Enter to select a flower'));
  soon()}
const add=(k,c,x,y,s=1,a=0)=>{const f={k,c,x,y,s,a};K[k].grn?S.f.unshift(f):S.f.push(f);return f};
function spot(k){ // the roomiest place in the dome
  let best,bd=-1;const grn=K[k].grn;for(let i=0;i<70;i++){const a=i*2.39996,r=grn?.75+.25*sqrt(i/70):sqrt(i/70),x=MX+cos(a)*r*29,y=40+sin(a)*r*(sin(a)>0?20:25);if(grn&&y>44)continue;
    const d=min(99,...S.f.filter(f=>!!K[f.k].grn===!!grn).map(f=>hypot(f.x-x,f.y-y)-K[f.k].r*f.s*.4))-r*3;if(d>bd||!best){bd=d;best=[x,y]}}return best}
function shuffle(){const R=n=>floor(Math.random()*n),any=a=>a[R(a.length)],mix=a=>[...a].sort(()=>Math.random()-.5).slice(0,4);
  const fl=mix(NAMES.filter(n=>!K[n].grn)),bright=COLORS.slice(0,10),C=mix(bright);S.f=[];
  const put=(k,c)=>{const p=spot(k);add(k,c,p[0]+R(4)-2,p[1]+R(4)-2,.9+Math.random()*.25,Math.random()*.4-.2)};
  const n=9+R(4);for(let i=0;i<n;i++)put(fl[i%4],C[i%4]);for(let i=0;i<5;i++){const k=any(NAMES.filter(n=>K[n].grn));put(k,any(K[k].c))}
  S.wrap=any(WRAPS);S.wc=any([...C,'White','Blush']);do S.rc=any(bright);while(S.rc===S.wc)}
function step(a,b){if(!a.length)return;b.push(clone(S));S=a.pop();sel=-1;ui();thumbs()}
function act(a){const f=S.f[sel];if(a==='next'){if(S.f.length){sel=(sel+1)%S.f.length;ui()}return}if(a==='done'){sel=-1;return ui()}if(!f)return;
  if(a==='twin'&&S.f.length>=MAX)return full();
  change(()=>{if(a==='small')f.s=max(.5,f.s-.12);if(a==='big')f.s=min(1.8,f.s+.12);if(a==='left')f.a-=.2;if(a==='right')f.a+=.2;
    if(a==='del'){S.f.splice(sel,1);sel=-1}
    if(a==='front'||a==='back'){S.f.splice(sel,1);a==='front'?S.f.push(f):S.f.unshift(f);sel=S.f.indexOf(f)}
    if(a==='twin'){S.f.splice(sel+1,0,{...f,x:min(80,f.x+9),y:min(70,f.y+5)});sel++}})}
const full=()=>say(`That is a full bouquet: ${MAX} stems.`);

// ---------- dragging, and two fingers to resize and turn ----------
function pointer(){const c=$('c'),pts=new Map();let drag=null,two=null;
  const at=e=>{const r=c.getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
  const hit=([x,y])=>{let b=-1,bd=3.2;const X=floor(x),Y=floor(y/CH);for(let j=-2;j<3;j++)for(let i=-3;i<4;i++){const u=X+i,v=Y+j;if(u<0||v<0||u>=W||v>=H)continue;const o=G.o[v*W+u],d=hypot(i,j*CH);if(o>=0&&d<bd){bd=d;b=o}}return b};
  const span=()=>{const[a,b]=[...pts.values()];return{d:max(1,hypot(b[0]-a[0],b[1]-a[1])),a:atan2(b[1]-a[1],b[0]-a[0])}};
  const moved=()=>{if(!drag.moved){drag.moved=1;mark()}};
  c.onpointerdown=e=>{if(!G||e.button)return;const p=at(e);c.setPointerCapture(e.pointerId);
    if(pts.size>1)return;pts.set(e.pointerId,p);
    if(pts.size===2){const f=S.f[sel];if(f){drag=drag||{f,moved:0};two={...span(),s:f.s,t:f.a||0}}return}
    const i=hit(p);c.focus({preventScroll:true});drag=null;
    if(i>=0){const f=S.f[i];drag={f,i,dx:f.x-p[0],dy:f.y-p[1],p,moved:0};c.classList.add('drag')}if(i!==sel){sel=i;soon();if(i<0)ui()}};
  c.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=at(e);pts.set(e.pointerId,p);if(!drag)return;
    if(two){const n=span();moved();drag.f.s=clamp(two.s*n.d/two.d,.5,1.8);drag.f.a=two.t+atan2(sin(n.a-two.a),cos(n.a-two.a));return soon()}
    if(!drag.moved&&hypot(p[0]-drag.p[0],p[1]-drag.p[1])<1.2)return;moved();
    drag.f.x=clamp(p[0]+drag.dx,6,W-6);drag.f.y=clamp(p[1]+drag.dy,6,74);soon()};
  c.onpointerup=c.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;
    if(two){two=null;if(drag&&pts.size){const p=[...pts.values()][0];drag.p=p;drag.dx=drag.f.x-p[0];drag.dy=drag.f.y-p[1]}}
    if(!pts.size){if(drag)ui();drag=null;c.classList.remove('drag')}}}
function keys(){$('c').onkeydown=e=>{const f=S.f[sel],d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1.7],ArrowDown:[0,1.7]}[e.key];
    if(e.key==='Enter'||e.key===' '){e.preventDefault();act('next')}else if(e.key==='Escape')act('done');
    else if(f&&d){e.preventDefault();change(()=>{f.x=clamp(f.x+d[0],6,W-6);f.y=clamp(f.y+d[1],6,74)})}else if(f&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();act('del')}};
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target.id!=='note'){e.preventDefault();e.shiftKey?step(fut,past):step(past,fut)}});
  $('tabs').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key],t=[...$('tabs').children];if(!d)return;const b=t[(t.indexOf(e.target)+d+t.length)%t.length];show(b.id.slice(2));b.focus()}}

// ---------- shelf ----------
function drawShelf(){$('none').hidden=shelf.length>0;$('shelf').innerHTML=shelf.map((_,i)=>`<div class="keep"><button data-open="${i}" aria-label="Open bouquet ${i+1}"><canvas></canvas></button><button data-drop="${i}" aria-label="Remove bouquet ${i+1}">Remove</button></div>`).join('');
  shelf.forEach((s,i)=>{const c=$('shelf').children[i].querySelector('canvas');c.width=352;c.height=round(352*H*CH/W);draw(c,build(s),4,isLight(s.bg),{bg:BG[s.bg]})})}
function shelves(){shelf=(load(SHELF)||[]).filter?.(valid)||[];drawShelf();
  const put=()=>{const ok=store(SHELF,shelf);drawShelf();return ok};
  $('stash').onclick=()=>{if(shelf.length>=24)return say('The shelf is full. Remove one first.');shelf.unshift(clone(S));if(put())say('On the shelf.');else{shelf.shift();drawShelf();say('This browser would not save it.')}};
  $('shelf').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.open){const s=clone(shelf[b.dataset.open]);change(()=>{S=s;sel=-1});thumbs();say('Opened. Undo brings back the one you had.')}
    else{const i=+b.dataset.drop,[s]=shelf.splice(i,1);put();say('Removed from the shelf.',['Put back',()=>{shelf.splice(i,0,s);put()}])}}}

// ---------- exports ----------
function exports(){
  const fallback=t=>{const r=$('raw');r.hidden=false;r.value=t;r.focus();r.select();say('Your browser blocked copying. Select the text below and copy it.')};
  $('copy').onclick=async()=>{const t=asText(build(S));try{await navigator.clipboard.writeText(t);$('raw').hidden=true;say('Copied. Paste it with a monospace font so it lines up.')}catch{fallback(t)}};
  $('copyc').onclick=async()=>{const g=build(S),t=asText(g),b=(s,type)=>new Blob([s],{type});
    try{await navigator.clipboard.write([new ClipboardItem({'text/html':b(asHTML(g,S.bg),'text/html'),'text/plain':b(t,'text/plain')})]);say('Copied with colors. Paste it into an email or a document.')}
    catch{say('Copying with colors is blocked here. Plain text or a picture still works.')}}}
async function files(){
  let put;const d=await window.claude?.use?.('downloads').catch(()=>null);
  if(d)put=(filename,data)=>d.save({filename,data});
  else if(!window.claude)put=async(name,data)=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)};
  else return;
  const give=async(n,b)=>{try{await put(n,b);say('Saved '+n+'.')}catch{say('The file was not saved.')}};
  $('png').hidden=$('txt').hidden=false;
  $('txt').onclick=()=>give('bouquet.txt',new Blob([asText(build(S))],{type:'text/plain'}));
  $('png').onclick=()=>{const c=document.createElement('canvas');c.width=1760;c.height=2176;draw(c,build(S),20,isLight(S.bg),{bg:BG[S.bg]});c.toBlob(b=>give('bouquet.png',b),'image/png')}}

function start(d){
  const s=[d&&d.S,load(KEY),START].find(valid);S=clone(s);
  $('pick').innerHTML=NAMES.map(k=>`<button data-k="${k}"><canvas aria-hidden="true"></canvas>${label(k)}</button>`).join('');
  $('pick').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(S.f.length>=MAX)return full();
    change(()=>{const c=K[k].c,f=add(k,(!K[k].grn&&next)||c[S.f.filter(q=>q.k===k).length%c.length],...spot(k));if(!still.matches)grow={f,t:performance.now(),v:0}})};
  $('sel').addEventListener('click',e=>{const a=e.target.dataset.a;if(a){act(a);($('sel').querySelector(`[data-a="${a}"]`)||$('c')).focus({preventScroll:true})}});
  $('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.id.slice(2))};
  $('wraps').onclick=e=>{const w=e.target.dataset.w;if(w){change(()=>S.wrap=w);$('wraps').querySelector(`[data-w="${w}"]`).focus()}};
  let typing=0;$('note').onfocus=()=>typing=0;$('note').oninput=e=>{if(!typing){mark();typing=1}S.note=e.target.value;save();$('undo').disabled=false;soon()};
  $('undo').onclick=()=>step(past,fut);$('redo').onclick=()=>step(fut,past);
  $('rand').onclick=()=>change(()=>{sel=-1;shuffle()});$('clear').onclick=()=>{change(()=>{S.f=[];sel=-1});say('Emptied. Undo brings it back.')};
  $('breeze').onclick=e=>{breeze=!breeze;e.currentTarget.setAttribute('aria-pressed',breeze);soon()};
  pointer();keys();exports();new ResizeObserver(size).observe($('fit'));ui();size();thumbs();shelves();
  document.fonts?.load('600 16px "Azeret Mono"').then(()=>{soon();thumbs();drawShelf()}).catch(()=>{});
  window.claude?.hot?.snapshot?.(()=>({S}));files()}
const hot=window.claude?.hot;hot?.ready?hot.ready(start):start(hot?.data);
}
