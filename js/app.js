// The editor: state, undo, dragging, tabs, the shelf and exports.
{
const $=i=>document.getElementById(i);
const stemsOf=l=>l.map(([k,c,x,y,s=1,a=0,o=1,c2])=>({k,c,x,y,s,a,o,...(c2&&{c2})}));
const scene=o=>complete({wrap:'Vase',vase:'Round',pat:'Plain',wc:'Blue',rc:'White',bg:'Night',note:'',hi:true,...o,f:stemsOf(o.f)});
const SCENES={
 'Forest floor':scene({vase:'Urn',pat:'Zigzag',wc:'Bark',rc:'Ochre',bg:'Forest',f:[['Fern','Moss',14,32,1.15,0],['Fern','Olive',76,32,1.15,0],['Eucalyptus','Moss',32,17,1,0],['Eucalyptus','Olive',60,17,1,0],
  ['Lily','Rust',44,16,.9,.2,.5],['Dahlia','Oxblood',22,27,1.25,.2],['Lily','Wheat',67,26,1.3,.2],['Rose','Rust',46,33,1.4,0],['Lily','Caramel',16,47,1.15,.8],['Dahlia','Ochre',72,47,1.3,.3],['Rose','Wheat',31,48,1.2,.2],['Lily','Rust',56,51,1.45,.1],['Rose','Oxblood',42,61,1.1,.3]]}),
 'Glowing lilies':scene({look:'Ethereal',wrap:'Stems only',f:[['Lily','Pink',68,48,1.8,.05,.45],['Lily','Pink',55,25,2.05,.2],['Lily','Pink',26,48,2,.75]]}),
 'Lily bouquet':scene({vase:'Ginger jar',pat:'Blossoms',f:[['Fern','Leaf',12,34,1.1,0],['Fern','Leaf',78,34,1.1,0],['Eucalyptus','Sage',30,18,1,0],['Eucalyptus','Sage',60,17,1,0],
  ['Lily','Lilac',42,14,.8,.4,.5],['Lily','Red',60,16,.75,.1,.45],['Lily','White',20,24,1.05,.2],['Lily','Lemon',72,24,1.05,.3,.85],
  ['Lily','Red',45,29,1.4,.1],['Lily','Lemon',14,46,1.05,.9],['Lily','Pink',74,45,1.2,.3],['Lily','Pink',27,44,1.45,.6],['Lily','White',58,43,1.55,0],['Lily','Coral',42,60,1.35,.45]]}),
 'Daisy bouquet':scene({wrap:'Just ribbon',rc:'Blush',f:[['Gypsophila','Blush',30,16],['Gypsophila','White',60,15],['Eucalyptus','Sage',16,28],['Eucalyptus','Sage',74,28],['Daisy','White',44,18,1.4],['Daisy','White',24,30,1.5],['Daisy','White',64,29,1.5],['Daisy','White',14,49,1.3],['Daisy','White',74,49,1.3],['Daisy','White',43,38,1.8],['Daisy','White',29,54,1.5],['Daisy','White',59,54,1.5]]}),
 'Ghost dahlias':scene({look:'Ethereal',wrap:'Stems only',f:[['Dahlia','Blush',44,28,2,.2],['Dahlia','Blush',22,52,1.35,.5],['Dahlia','Pink',68,62,1.3,.1]]})
};
const START=SCENES['Forest floor'];
const KEY='ascii-bouquet-1',SHELF='ascii-bouquet-shelf-1',COLORS=Object.keys(COL),MAX=60;
let S,sel=-1,past=[],fut=[],next='',shelf=[],tab='add';
let studio,flat,G,raf=0,births=new Map(),breeze,clock=0,before=0,turn=0,wantTurn=0,view={k:1,x:0,y:0},pose={turn:0,roll:0};
const clone=o=>JSON.parse(JSON.stringify(o));
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const save=()=>store(KEY,S);
const mark=()=>{past.push(clone(S));if(past.length>80)past.shift();fut=[]};
const change=fn=>{mark();fn();ui()};
const still=matchMedia('(prefers-reduced-motion:reduce)');

// ---------- drawing ----------
const deep=()=>S.hi&&studio; // the 3D look; without WebGL the detailed look falls back to a finer flat drawing
const STEM=900,OPEN=2300;
function life(now){if(!births.size)return;for(const[f,t]of births)if(now-t>STEM+OPEN||!S.f.includes(f))births.delete(f);if(!births.size)return;
  return f=>{const t=births.get(f);if(t===undefined)return{stem:1,open:1};const d=now-t;return{stem:ease(clamp(d/STEM)),open:clamp((d-STEM*.6)/OPEN)}}}
function bloom(list,gap=130){if(still.matches)return;const t=performance.now();list.forEach((f,i)=>births.set(f,t+i*gap))}
function render(){raf=0;const now=performance.now(),dt=min(.1,(now-before)/1000);before=now;if(breeze)clock+=dt;
  const L=life(now),f=S.f[sel];if(f)wantTurn=0;turn+=(wantTurn-turn)*min(1,dt*7+.02);if(abs(wantTurn-turn)<.002)turn=wantTurn;
  if(deep()){const m=breeze&&!f?1:0;pose.m=(pose.m||0)+(m-(pose.m||0))*min(1,dt*4+.02);pose={m:pose.m,turn:turn+.3*sin(clock*.45)*pose.m,roll:.035*sin(clock*.45+.9)*pose.m};
    studio.render(S,{time:clock,life:L,turn:pose.turn,roll:pose.roll})}
  else{pose={turn:0,roll:0};G=build(S,{time:breeze?clock:0,life:L});if(breeze&&S.hi)air(G,S,clock);if(G.w!==flat.w)sizeFlat();flat.show(G,isLight(S.bg))}
  marks();if(L||breeze||turn!==wantTurn||(deep()&&pose.m>.01&&pose.m<.99))later()}
let wait=0;const soon=()=>{if(!raf)raf=requestAnimationFrame(render)},later=()=>{clearTimeout(wait);wait=setTimeout(soon,deep()?16:55)};
const G9=()=>turnOf(pose.turn,pose.roll),seen=(f,i)=>deep()?project(place(f,i,S.f.length),G9()):{x:f.x,y:f.y,z:i,k:1};
// What is on the stage, in numbers: the bouquet, or the flower being edited.
function readout(){const f=S.f[sel],g=deep()?studio.grid():G&&[G.w,G.h],cell=(k,v)=>`<span>${k} <b>${v}</b></span>`;
  const t=(f?[[label(f.k),f.c],['x',round(f.x)],['y',round(f.y)],['size',round(f.s*100)+'%'],['tilt',round((f.a||0)*180/PI)+'\u00b0']]
    :[['stems',S.f.length+'/'+MAX],[S.wrap==='Vase'?'vase':'wrap',S.wrap==='Vase'?S.vase:S.wrap],...(g?[['characters',g[0]+'\u00d7'+g[1]]]:[])]).map(a=>cell(...a)).join('');
  if(t!==readout.t)$('read').innerHTML=readout.t=t}
function marks(){readout();const c=$('over'),x=c.getContext('2d'),d=c.width/$('fit').clientWidth;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.translate(view.x*d,view.y*d);
  drawCard(x,{note:noteLines(S.note)},view.k*d);const f=S.f[sel];if(f){const p=seen(f,sel);drawMarks(x,p,K[f.k].r*f.s*p.k*1.08,view.k*d,isLight(S.bg))}}
const dpr=()=>min(3,devicePixelRatio||1);
// Whole pixels per character keep the letters sharp; CSS then fits the canvas to the stage.
function sizeFlat(){const g=G||build(S),d=dpr(),w=view.k*W,h=view.k*H*CH,c=$('c');flat.w=g.w;flat.size(g,max(1,Math.ceil(w*d/g.w)),max(1,Math.ceil(h*d/g.h)));c.style.width=w+'px';c.style.height=h+'px'}
function size(){const b=$('fit'),w=b.clientWidth,h=b.clientHeight,d=dpr(),o=$('over');if(w<20||h<20)return;const k=min(w/W,h/(H*CH));view={k,x:(w-k*W)/2,y:(h-k*H*CH)/2};
  $('g').hidden=!deep();$('c').hidden=!!deep();o.width=round(w*d);o.height=round(h*d);o.style.width=w+'px';o.style.height=h+'px';
  if(deep()){studio.resize(w,h,min(2,d),S.chars);$('g').style.width=w+'px';$('g').style.height=h+'px'}else{G=null;sizeFlat()}soon()}
const thumb=(c,g,light,crop)=>{const t=crop?document.createElement('canvas'):c;t.width=round(g.w*(crop?6:9));t.height=round(g.h*(crop?6:9)*CH);draw(t,g,crop?6:9,light);if(crop){const u=t.width/W;c.width=c.height=234;c.getContext('2d').drawImage(t,crop[0]*u,crop[1]*u,crop[2]*u,crop[2]*u,0,0,234,234)}};
// Previews use the same renderer as the bouquet. The 3D ones borrow its canvas, so the stage is sized again afterwards.
function thumbs(){const l=isLight(S.bg),tiles=[...document.querySelectorAll('#vases button,#papers button')],picks=[...$('pick').children],color=k=>(!K[k].grn&&next)||K[k].c[0];ENV.anim=1;
  if(deep()){const shot=(b,s,o,[x,y,z])=>{studio.render(s,{plain:true,...o});const c=b.firstChild,g=$('g'),u=g.width/W;c.width=c.height=252;c.getContext('2d').drawImage(g,x*u,y*u,z*u,z*u,0,0,252,252)};
    studio.resize(W*3.2,H*CH*3.2,1,'Large');for(const b of picks){const k=b.dataset.k;shot(b,{...S,wrap:'None',f:[{k,c:color(k),x:MX,y:MIDY,s:(K[k].side?36:38)/K[k].r,a:0,o:1}]},{solo:1},[0,MIDY-44,88])}
    for(const b of tiles)shot(b,{...S,f:[],wrap:b.dataset.w,vase:b.dataset.v||S.vase},{},b.dataset.v?[20,62,48]:[14,45,60]);return size()}
  for(const b of picks){const n=26,m=round(n/CH),g=grid(n,m),k=b.dataset.k;ENV.hi=false;flower(g,0,k,color(k),n/2,n/2,n*.44,l,{from:[n/2,99]});const c=b.firstChild;c.width=c.height=252;draw(c,g,252/n,l)}
  for(const b of tiles)thumb(b.firstChild,build({...S,f:[],note:'',wrap:b.dataset.w,vase:b.dataset.v||S.vase,hi:false},{q:.75}),l,b.dataset.v?[22,64,44]:[14,45,60])}

// ---------- controls ----------
const say=(t,back)=>{const m=$('msg');clearTimeout(say.t);m.hidden=false;m.textContent=t;
  if(back){const b=document.createElement('button');b.textContent=back[0];b.onclick=()=>{m.hidden=true;back[1]()};m.append(b)}
  say.t=setTimeout(()=>m.hidden=true,back?9000:5000)};
const paint=n=>PAINT[n]||css(COL[n],.62);
const dot=(n,on,b)=>`<button class="sw" data-v="${n}" aria-label="${n}" title="${n}" aria-pressed="${on}" style="--b:${b}"></button>`;
const swatches=(id,cur,names,fn)=>{const box=$(id),left=box.scrollLeft;box.innerHTML=names.map(n=>dot(n,n===cur,id==='bgs'?BG[n]:paint(n))).join('');box.scrollLeft=left;
  box.onclick=e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(v){fn(v);$(id)?.querySelector(`[data-v="${v}"]`)?.focus({preventScroll:true})}}};
const ACTS=[['small','Smaller'],['big','Bigger'],['left','Tilt left'],['right','Tilt right'],['front','To front'],['back','To back'],['twin','Duplicate'],['del','Remove']];
const TABS=['wrap','add','card','look','keep'],STAGES=[['Bud',.45],['Half open',.7],['Open',1]],MIDDLE=['Lily','Sunflower','Daisy','Poppy','Daffodil'];
function show(id){tab=id;for(const t of TABS){const on=t===id,b=$('t-'+t);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$(t).hidden=!on||sel>=0}}
const options=(id,cur,list,fn)=>{$(id).innerHTML=list.map(t=>`<button class="o" data-o="${t}" aria-pressed="${t===cur}">${t}</button>`).join('');$(id).onclick=e=>{const t=e.target.dataset.o;if(t){fn(t);$(id)?.querySelector(`[data-o="${t}"]`)?.focus({preventScroll:true})}}};
function ui(){save();const f=S.f[sel],l=isLight(S.bg),r=document.documentElement.style;
  r.setProperty('--stage',BG[S.bg]);r.setProperty('--on',l?'#2c3809':'#f1e6d0');
  $('undo').disabled=!past.length;$('redo').disabled=!fut.length;
  $('sel').hidden=!f;$('tabs').hidden=!!f;show(tab);
  if(f){const at=$('sel').scrollTop,x=$('fc')?.scrollLeft||0,mid=MIDDLE.includes(f.k),grn=K[f.k].grn;
    $('sel').innerHTML=`<div class="head"><h2>${label(f.k)}</h2><button class="main" data-a="done">Done</button></div><div class="slide" id="fc" role="group" aria-label="Color"></div>${grn?'':'<h3>How open</h3><div class="row" id="fo"></div>'}<h3>Place and size</h3><div class="row">${ACTS.map(([a,t])=>`<button data-a="${a}">${t}</button>`).join('')}</div>${mid?'<h3>Center color</h3><div class="slide" id="fm"></div>':''}`;
    swatches('fc',f.c,COLORS,v=>change(()=>f.c=v));if(mid)swatches('fm',f.c2,COLORS,v=>change(()=>f.c2=v));
    if(!grn)options('fo',STAGES.reduce((a,b)=>abs(b[1]-(f.o??1))<abs(a[1]-(f.o??1))?b:a)[0],STAGES.map(s=>s[0]),v=>change(()=>f.o=STAGES.find(s=>s[0]===v)[1]));
    $('sel').scrollTop=at;$('fc').scrollLeft=x}
  const x=$('next').scrollLeft;swatches('next',next,COLORS,v=>{next=v;ui();thumbs()});
  $('next').insertAdjacentHTML('afterbegin',`<button class="o" id="mixed" aria-pressed="${!next}">Mixed colors</button>`);$('mixed').onclick=()=>{next='';ui();thumbs();$('mixed').focus()};$('next').scrollLeft=x;
  $('nostems').hidden=S.f.length>0;$('stems').innerHTML=S.f.map((q,i)=>`<button class="stem" data-i="${i}"><i style="--b:${paint(q.c)}"></i>${label(q.k)}</button>`).join('');
  const vase=S.wrap==='Vase';for(const b of document.querySelectorAll('#vases button,#papers button'))b.setAttribute('aria-pressed',b.dataset.w===S.wrap&&(!vase||b.dataset.v===S.vase));
  $('pats').hidden=!vase;$('wcname').textContent=vase?'Vase color':'Paper color';$('rcname').textContent=vase?'Pattern color':'Ribbon color';
  $('wcname').hidden=$('wcs').hidden=['Just ribbon','Stems only'].includes(S.wrap);$('rcname').hidden=$('rcs').hidden=S.wrap==='Stems only'||vase&&S.pat==='Plain'&&S.vase!=='Basket';
  options('patrow',S.pat,PATTERNS,v=>{change(()=>S.pat=v);thumbs()});
  swatches('wcs',S.wc,COLORS,v=>{change(()=>S.wc=v);thumbs()});swatches('rcs',S.rc,COLORS,v=>{change(()=>S.rc=v);thumbs()});
  swatches('bgs',S.bg,Object.keys(BG),v=>{change(()=>S.bg=v);thumbs()});
  options('styles',S.hi?'Detailed 3D':'Classic',['Detailed 3D','Classic'],v=>{change(()=>S.hi=v!=='Classic');size();thumbs()});
  $('fine').hidden=!deep();options('looks',S.look,['Solid','Ethereal'],v=>change(()=>S.look=v));options('sizes',S.chars,Object.keys(CHARS),v=>{change(()=>S.chars=v);size()});
  $('breeze').setAttribute('aria-pressed',breeze);$('smoke').setAttribute('aria-pressed',S.smoke);$('threads').setAttribute('aria-pressed',S.threads);$('smoke').hidden=$('threads').hidden=!deep()||l;
  if($('note').value!==S.note)$('note').value=S.note;
  const n={};S.f.forEach(q=>n[label(q.k)]=(n[label(q.k)]||0)+1);
  $('fit').setAttribute('aria-label','Your bouquet: '+(Object.entries(n).map(([k,v])=>v+' '+k).join(', ')||'empty')+(f?`. ${label(f.k)} selected, arrow keys move it`:'. Press Enter to select a flower'));
  soon()}
const add=(k,c,x,y,s=1,a=0)=>{const f={k,c,x,y,s,a,o:1};K[k].grn?S.f.unshift(f):S.f.push(f);return f};
function spot(k){ // the roomiest place in the dome
  let best,bd=-1;const grn=K[k].grn;for(let i=0;i<70;i++){const a=i*2.39996,r=grn?.75+.25*sqrt(i/70):sqrt(i/70),x=MX+cos(a)*r*29,y=40+sin(a)*r*(sin(a)>0?20:25);if(grn&&y>44)continue;
    const d=min(99,...S.f.filter(f=>!!K[f.k].grn===!!grn).map(f=>hypot(f.x-x,f.y-y)-K[f.k].r*f.s*.4))-r*3;if(d>bd||!best){bd=d;best=[x,y]}}return best}
function shuffle(){const R=n=>floor(Math.random()*n),any=a=>a[R(a.length)],mix=a=>[...a].sort(()=>Math.random()-.5).slice(0,4);
  const fl=mix(NAMES.filter(n=>!K[n].grn)),bright=COLORS.filter(c=>!['Bark','Olive','Moss','Leaf','Sage'].includes(c)),C=mix(bright);S.f=[];
  const put=(k,c)=>{const p=spot(k);add(k,c,p[0]+R(4)-2,p[1]+R(4)-2,.9+Math.random()*.25,Math.random()*.4-.2)};
  const n=9+R(4);for(let i=0;i<n;i++)put(fl[i%4],C[i%4]);for(let i=0;i<5;i++){const k=any(NAMES.filter(n=>K[n].grn));put(k,any(K[k].c))}
  S.wrap=any(['Vase','Vase','Vase',...WRAPS]);S.vase=any(Object.keys(VASES));S.pat=any(PATTERNS);S.wc=any([...C,'White','Blush']);do S.rc=any(bright);while(S.rc===S.wc)}
function step(a,b){if(!a.length)return;b.push(clone(S));S=a.pop();sel=-1;births.clear();ui();size();thumbs()}
function act(a){const f=S.f[sel];if(a==='next'){if(S.f.length){sel=(sel+1)%S.f.length;ui()}return}if(a==='done'){sel=-1;return ui()}if(!f)return;
  if(a==='twin'&&S.f.length>=MAX)return full();
  change(()=>{if(a==='small')f.s=max(.5,f.s-.12);if(a==='big')f.s=min(1.8,f.s+.12);if(a==='left')f.a-=.2;if(a==='right')f.a+=.2;
    if(a==='del'){S.f.splice(sel,1);sel=-1}
    if(a==='front'||a==='back'){S.f.splice(sel,1);a==='front'?S.f.push(f):S.f.unshift(f);sel=S.f.indexOf(f)}
    if(a==='twin'){S.f.splice(sel+1,0,{...f,x:min(80,f.x+9),y:min(70,f.y+5)});sel++}})}
const full=()=>say(`That is a full bouquet: ${MAX} stems.`);

// ---------- dragging, and two fingers to resize and turn ----------
function pointer(){const c=$('fit'),pts=new Map();let drag=null,two=null,spin=null;
  const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-view.x)/view.k,(e.clientY-r.top-view.y)/view.k]};
  const hit=([x,y])=>{let b=-1,bd=1e9;
    if(deep()){S.f.forEach((f,i)=>{const p=seen(f,i),r=K[f.k].r*f.s*p.k,d=hypot(x-p.x,y-p.y)/r;if(d<(K[f.k].grn?.6:.88)){const q=d*14-p.z;if(q<bd){bd=q;b=i}}});return b}
    if(!G)return b;bd=3.2;const X=floor(x/G.cu),Y=floor(y/G.cv),R=Math.ceil(3/G.cu);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const u=X+i,v=Y+j;if(u<0||v<0||u>=G.w||v>=G.h)continue;const o=G.o[v*G.w+u],d=hypot(i*G.cu,j*G.cv);if(o>=0&&d<bd){bd=d;b=o}}return b};
  const span=()=>{const[a,b]=[...pts.values()];return{d:max(1,hypot(b[0]-a[0],b[1]-a[1])),a:atan2(b[1]-a[1],b[0]-a[0])}};
  const moved=()=>{if(!drag.moved){drag.moved=1;mark()}};
  c.onpointerdown=e=>{if(e.button)return;const p=at(e);c.setPointerCapture(e.pointerId);
    if(pts.size>1)return;pts.set(e.pointerId,p);
    if(pts.size===2){const f=S.f[sel];if(f){drag=drag||{f,moved:0};two={...span(),s:f.s,t:f.a||0}}return}
    const i=document.body.classList.contains('full')?-1:hit(p);c.focus({preventScroll:true});drag=spin=null;if(i<0&&deep())spin={x:e.clientX,t:turn};
    if(i>=0){const f=S.f[i];drag={f,i,dx:f.x-p[0],dy:f.y-p[1],p,moved:0};c.classList.add('drag')}if(i!==sel){sel=i;soon();if(i<0)ui()}};
  c.onpointermove=e=>{if(!pts.has(e.pointerId))return;const p=at(e);pts.set(e.pointerId,p);if(spin&&pts.size===1&&!drag){wantTurn=clamp(spin.t+(e.clientX-spin.x)*.006,-1.2,1.2);return soon()}if(!drag)return;
    if(two){const n=span();moved();drag.f.s=clamp(two.s*n.d/two.d,.4,1.8);drag.f.a=two.t+atan2(sin(n.a-two.a),cos(n.a-two.a));return soon()}
    if(!drag.moved&&hypot(p[0]-drag.p[0],p[1]-drag.p[1])<1.2)return;moved();
    drag.f.x=clamp(p[0]+drag.dx,6,W-6);drag.f.y=clamp(p[1]+drag.dy,6,74);soon()};
  c.onpointerup=c.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;
    if(two){two=null;if(drag&&pts.size){const p=[...pts.values()][0];drag.p=p;drag.dx=drag.f.x-p[0];drag.dy=drag.f.y-p[1]}}
    if(!pts.size){if(drag)ui();drag=null;c.classList.remove('drag')}}}
function keys(){$('fit').onkeydown=e=>{const f=S.f[sel],d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1.7],ArrowDown:[0,1.7]}[e.key];
    if(e.key==='Enter'||e.key===' '){e.preventDefault();act('next')}else if(e.key==='Escape')act('done');
    else if(f&&d){e.preventDefault();change(()=>{f.x=clamp(f.x+d[0],6,W-6);f.y=clamp(f.y+d[1],6,74)})}else if(f&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();act('del')}};
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target.id!=='note'){e.preventDefault();e.shiftKey?step(fut,past):step(past,fut)}});
  $('tabs').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key],t=[...$('tabs').children];if(!d)return;const b=t[(t.indexOf(e.target)+d+t.length)%t.length];show(b.id.slice(2));b.focus()}}

// ---------- shelf ----------
function drawShelf(){$('none').hidden=shelf.length>0;$('shelf').innerHTML=shelf.map((_,i)=>`<div class="keep"><button data-open="${i}" aria-label="Open bouquet ${i+1}"><canvas></canvas></button><button data-drop="${i}" aria-label="Remove bouquet ${i+1}">Remove</button></div>`).join('');
  shelf.forEach((s,i)=>{const c=$('shelf').children[i].querySelector('canvas'),g=build(s);c.width=528;c.height=round(528*H*CH/W);draw(c,g,528/g.w,isLight(s.bg),BG[s.bg])})}
function shelves(){shelf=((load(SHELF)||[]).filter?.(valid)||[]).map(complete);drawShelf();
  const put=()=>{const ok=store(SHELF,shelf);drawShelf();return ok};
  $('stash').onclick=()=>{if(shelf.length>=24)return say('The shelf is full. Remove one first.');shelf.unshift(clone(S));if(put())say('On the shelf.');else{shelf.shift();drawShelf();say('This browser would not save it.')}};
  $('shelf').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.open){const s=clone(shelf[b.dataset.open]);change(()=>{S=s;sel=-1});size();thumbs();bloom(S.f,90);say('Opened. Undo brings back the one you had.')}
    else{const i=+b.dataset.drop,[s]=shelf.splice(i,1);put();say('Removed from the shelf.',['Put back',()=>{shelf.splice(i,0,s);put()}])}}}

// ---------- exports ----------
function exports(){
  const fallback=t=>{const r=$('raw');r.hidden=false;r.value=t;r.focus();r.select();say('Your browser blocked copying. Select the text below and copy it.')};
  const rows=()=>{if(!deep())return cells(build(S),isLight(S.bg));const r=finish(studio.read(S,{turn:pose.turn}),noteLines(S.note),isLight(S.bg));soon();return r};
  $('copy').onclick=async()=>{const t=rowsText(rows());try{await navigator.clipboard.writeText(t);$('raw').hidden=true;say('Copied. Paste it with a monospace font so it lines up.')}catch{fallback(t)}};
  $('copyc').onclick=async()=>{const r=rows(),b=(s,type)=>new Blob([s],{type});
    try{await navigator.clipboard.write([new ClipboardItem({'text/html':b(rowsHTML(r,S.bg,deep()?6:10),'text/html'),'text/plain':b(rowsText(r),'text/plain')})]);say('Copied with colors. Paste it into an email or a document.')}
    catch{say('Copying with colors is blocked here. Plain text or a picture still works.')}};
  exports.rows=rows}
function picture(){const c=document.createElement('canvas');c.width=1760;c.height=2176;
  if(deep()){studio.resize(880,1088,2,S.chars);studio.render(S,{time:clock||1,turn:pose.turn,roll:pose.roll});const x=c.getContext('2d');x.drawImage($('g'),0,0,1760,2176);drawCard(x,{note:noteLines(S.note)},20);size()}
  else{const g=build(S);draw(c,g,1760/g.w,isLight(S.bg),BG[S.bg])}return c}
async function files(){
  let put;const d=await window.claude?.use?.('downloads').catch(()=>null);
  if(d)put=(filename,data)=>d.save({filename,data});
  else if(!window.claude)put=async(name,data)=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)};
  else return;
  const give=async(n,b)=>{try{await put(n,b);say('Saved '+n+'.')}catch{say('The file was not saved.')}};
  $('png').hidden=$('txt').hidden=false;
  $('txt').onclick=()=>give('bouquet.txt',new Blob([rowsText(exports.rows())],{type:'text/plain'}));
  $('png').onclick=()=>{picture().toBlob(b=>give('bouquet.png',b),'image/png')}}

function start(d){
  const s=[d&&d.S,load(KEY),START].find(valid);S=complete(clone(s));breeze=!still.matches;flat=screen($('c'));studio=Studio($('g'));if(studio)studio.onrestore=size;before=performance.now();
  $('pick').innerHTML=NAMES.map(k=>`<button data-k="${k}"><canvas aria-hidden="true"></canvas>${label(k)}</button>`).join('');
  $('pick').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(S.f.length>=MAX)return full();
    change(()=>{const c=K[k].c,f=add(k,(!K[k].grn&&next)||c[S.f.filter(q=>q.k===k).length%c.length],...spot(k));bloom([f])})};
  $('sel').addEventListener('click',e=>{const a=e.target.dataset.a;if(a){act(a);($('sel').querySelector(`[data-a="${a}"]`)||$('fit')).focus({preventScroll:true})}});
  $('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.id.slice(2))};
  const tile=(w,v)=>`<button data-w="${w}"${v?` data-v="${v}"`:''}><canvas aria-hidden="true"></canvas>${v||(w==='Plain'?'Plain paper':w)}</button>`;
  $('vases').innerHTML=Object.keys(VASES).map(v=>tile('Vase',v)).join('');$('papers').innerHTML=[...PAPER,'Just ribbon','Stems only'].map(w=>tile(w)).join('');
  $('vases').onclick=$('papers').onclick=e=>{const b=e.target.closest('button');if(b)change(()=>{S.wrap=b.dataset.w;if(b.dataset.v)S.vase=b.dataset.v})};
  $('stems').onclick=e=>{const b=e.target.closest('button');if(b){sel=+b.dataset.i;ui();$('sel').scrollTop=0}};
  for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>{show(b.dataset.go);$('t-'+b.dataset.go).focus()};
  $('own').onclick=()=>{change(()=>{S={...S,f:[],wrap:'Vase',note:'',hi:true};sel=-1});size();thumbs();show('wrap');$('wrap').scrollTop=0;say('Pick a vase first, then add flowers one by one.',past.at(-1).f.length?['Undo',()=>step(past,fut)]:null)};
  $('play').onclick=()=>{sel=-1;ui();if(still.matches)return say('Your device asks for less motion, so blooming is off.');births.clear();bloom(S.f)};
  $('threads').onclick=()=>change(()=>S.threads=!S.threads);
  $('scenes').innerHTML=Object.keys(SCENES).map(n=>`<button data-s="${n}">${n}</button>`).join('');
  $('scenes').onclick=e=>{const n=e.target.dataset.s;if(!n)return;change(()=>{S=clone(SCENES[n]);sel=-1});size();thumbs();births.clear();bloom(S.f,260);say('Undo brings back the bouquet you had.')};
  const wide=on=>{sel=-1;ui();document.body.classList.toggle('full',on);$('full').setAttribute('aria-pressed',on);$('full').setAttribute('aria-label',on?'Back to editing':'Full view')};
  $('full').onclick=()=>wide(!document.body.classList.contains('full'));addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('full'))wide(false)});
  $('smoke').onclick=()=>change(()=>S.smoke=!S.smoke);
  let typing=0;$('note').onfocus=()=>typing=0;$('note').oninput=e=>{if(!typing){mark();typing=1}S.note=e.target.value;save();$('undo').disabled=false;soon()};
  $('undo').onclick=()=>step(past,fut);$('redo').onclick=()=>step(fut,past);
  $('rand').onclick=()=>{change(()=>{sel=-1;shuffle()});thumbs();bloom(S.f,90)};$('clear').onclick=()=>{change(()=>{S.f=[];sel=-1});say('Emptied. Undo brings it back.')};
  $('breeze').onclick=e=>{breeze=!breeze;ui()};
  pointer();keys();exports();new ResizeObserver(size).observe($('fit'));ui();size();thumbs();shelves();if(S.hi)bloom(S.f,110);
  document.fonts?.load('600 16px "Azeret Mono"').then(()=>{studio?.refont();flat.reset();soon();thumbs();drawShelf()}).catch(()=>{});
  window.claude?.hot?.snapshot?.(()=>({S}));files()}
const hot=window.claude?.hot;hot?.ready?hot.ready(start):start(hot?.data);
}
