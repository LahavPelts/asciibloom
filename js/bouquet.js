// Paints a bouquet onto the character grid, then onto a canvas or into text.
// ---------- painting onto the character grid ----------
const grid=(w,h)=>({w,h,ch:Array(w*h).fill(' '),c:Array(w*h),v:new Float32Array(w*h),o:new Int16Array(w*h).fill(-1)});
function paint(g,own,f,x0,y0,x1,y1,cols,ramp,light,shadow){
  const a=floor(x0)-1,b=floor(y0/CH)-1,n=floor(x1)+2-a,m=floor(y1/CH)+2-b,Q=Array(n*m);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)Q[j*n+i]=f(a+i+.5,(b+j+.5)*CH);
  if(shadow)for(let j=0;j<m;j++)for(let i=0;i<n;i++){const X=a+i,Y=b+j;if(Q[j*n+i]||X<0||Y<0||X>=g.w||Y>=g.h)continue;
    if((i>1&&Q[j*n+i-1])||(i>2&&Q[j*n+i-2])||(j>0&&Q[(j-1)*n+i])||(i<n-1&&Q[j*n+i+1]))g.v[Y*g.w+X]*=light?.75:.3}
  for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){const q=Q[j*n+i],X=a+i,Y=b+j;if(!q||X<0||Y<0||X>=g.w||Y>=g.h)continue;
    const e=z=>{const p=Q[z];return!p||p[0]>q[0]?1:0},L=e(j*n+i-1),R=e(j*n+i+1),T=e((j-1)*n+i),B=e((j+1)*n+i);
    let v=q[1],c;
    if(L+R+T+B===0||L+R+T+B>2||(L&&R)||(T&&B)){const d=max(0,min(.999,light?1-v:v));c=ramp[floor(d*ramp.length)]}
    else{c=T?(L?'/':R?'\\':'"'):B?(L?'\\':R?'/':'_'):L?'(':')';v+=T||L?.14:-.08}
    const k=Y*g.w+X;g.ch[k]=c;g.c[k]=cols[q[2]]||cols[0];g.v[k]=max(.04,v);g.o[k]=own}
}
function flower(g,own,k,color,cx,cy,r,light,px=MX,py=NECK,tilt=0){
  const d=K[k],t=tilt+(d.side?atan2(cx-px,py-cy)*.8:0),c=cos(t),s=sin(t);
  paint(g,own,(X,Y)=>{const x=(X-cx)/r,y=(Y-cy)/r,u=x*c+y*s,v=y*c-x*s;return lit(d.f(u,v),x,y)},
    cx-r*1.15,cy-r*1.15,cx+r*1.15,cy+r*1.15,[COL[color],d.c1||GREEN,GREEN,COL.Lemon],d.ramp,light,1)}
const PAPER=['Plain','Dots','Stripes','Newsprint'],WRAPS=[...PAPER,'Vase','Just ribbon'];
const NEWS='FRESH FLOWERS TODAY * ROSES ARE RED * SPRING ARRIVES EARLY * PICK A DAISY * ';
const fold=(x,h)=>floor((x-MX)/h*3.5+20);
function back(g,S,light){if(!PAPER.includes(S.wrap))return;
  paint(g,-1,(x,y)=>{const h=7+(NECK-y)*.92;if(y>NECK||abs(x-MX)>h)return;const top=47+3*abs(((x/9)%2)-1)+abs(x-MX)*.12;if(y<top)return;
    return[fold(x,h),.34,0]},4,40,84,NECK,[COL[S.wc]],'.:-=+*#',light)}
function front(g,S,light){
  const col=[COL[S.wc],COL[S.rc]],pat=(x,y,h,base)=>{const k=(x-MX)/h;let v=base-.25*k-.12*((fold(x,h))&1);
    if(S.wrap==='Dots'){const j=floor(y/5.1),u=((x+(j&1)*4)%8+8)%8-4,w=y%5.1-2.5;if(hypot(u,w)<1.7)return[fold(x,h),1,1]}
    if(S.wrap==='Stripes'&&floor((k+1)*6)&1)return[fold(x,h),.85,1];
    return[fold(x,h),v,0]};
  if(PAPER.includes(S.wrap)){
    paint(g,-1,(x,y)=>{const d=abs(x-MX);if(y<=NECK){const h=7+(NECK-y)*.86;return d<h&&y>75-d*.55?pat(x,y,h,.72):undefined}
      const h=6+(y-NECK)*.62;return d<h&&y<100+2*sin(x*.9)?pat(x,y,h,.6):undefined},4,44,84,104,col,'.:-=+*#',light,1);
    if(S.wrap==='Newsprint')for(let i=0;i<g.w*g.h;i++)if(g.o[i]===-1&&g.c[i]===col[0]&&'.:-=+*#'.includes(g.ch[i])&&g.v[i]>.36){const y=floor(i/W);g.ch[i]=NEWS[(i%W+y*17)%NEWS.length];g.v[i]=y&1?.75:.95}
  }else if(S.wrap==='Vase')paint(g,-1,(x,y)=>{const t=(y-71)/33,h=t<.12?11-t*20:8.6+11*sin(PI*min(1,(t-.12)*.98))**.8;const d=(x-MX)/h;
    if(t<0||t>1||abs(d)>1)return;if(t<.09)return[2,.9,0];return[1,abs(d+.45)<.1&&t>.3&&t<.8?1:.68-.4*d-.15*t,0]},20,70,68,105,col,'.:-=+*#',light,1);
  if(S.wrap==='Vase')return;
  const rib=(x,y)=>{const X=x-MX,Y=y-NECK-1;if(hypot(X/2.6,Y/3)<1)return[50,.9,1];
    for(const s of[-1,1]){const d=ell(X,Y,s*8,-2,7,4,s*-.3);if(d<1)return[d<.45?31+s:21+s,d<.45?.25:.9-d*.3,1];
      const c=s*(1.5+Y*.42+sin(Y*.35)*1.2);if(Y>0&&Y<17+s*1.5&&abs(X-c)<1.8)return[11+s,.8-Y*.02,1]}
    if(abs(Y)<2.2&&abs(X)<7.5)return[5,.6,1]};
  paint(g,-1,rib,26,68,62,102,col,'-=+*%#@',light,1)}
function stems(g,F,S,light){const line=(x0,y0,x1,y1,b,i)=>{let px;for(let y=max(y0,0);y<y1;y+=CH*.5){const t=(y-y0)/(y1-y0),x=x0+(x1-x0)*(t+b*sin(PI*t)),X=floor(x),Y=floor(y/CH);if(X<0||X>=W||Y>=H)continue;
      const d=px===undefined?0:x-px;px=x;const k=Y*W+X;g.ch[k]=d>.3?'\\':d<-.3?'/':'|';g.c[k]=GREEN;g.v[k]=.4+(i%3)*.12;g.o[k]=-1}};
  F.forEach((f,i)=>{line(f.x,f.y,MX+(i%7-3)*.9,NECK,.18,i);if(S.wrap==='Just ribbon')line(MX+(i%7-3)*.9,NECK,MX+(MX-f.x)*.3+(i%5-2),99+(i*3%5),0,i)})}
function build(S,o={}){const g=grid(W,H),light=isLight(S.bg);back(g,S,light);
  const F=S.f.map((f,i)=>{let{x,y}=f;if(o.t){const h=(NECK-y)/60;x+=sin(o.t*1.3+f.x*.07)*2*h;y+=cos(o.t*1.1+f.x*.1)*.5*h}return{...f,x,y,s:f.s*(o.grow&&o.grow.f===S.f[i]?o.grow.v:1)}});
  stems(g,F,S,light);F.forEach((f,i)=>flower(g,i,f.k,f.c,f.x,f.y,K[f.k].r*f.s,light,MX,NECK,f.a||0));front(g,S,light);
  g.note=noteLines(S.note);return g}
function noteLines(t){t=t.trim();if(!t)return[];const out=['']
  ;for(let w of t.split(/\s+/)){while([...w].length>22){if(out.at(-1))out.push('');out[out.length-1]=[...w].slice(0,22).join('');w=[...w].slice(22).join('');out.push('')}
    const l=out.at(-1);if([...l].length+[...w].length+1>22)out.push(w);else out[out.length-1]=l?l+' '+w:w}return out.filter(Boolean)}
const NX=62; // card's left column; the box is 26 wide
const noteTop=g=>H-3-g.note.length-2;
function draw(cv,g,cw,light,{bg,sel}={}){
  const x=cv.getContext('2d'),{w,h}=g;if(bg){x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height)}else x.clearRect(0,0,cv.width,cv.height);
  x.font=`600 ${cw*CH*1.02}px "Azeret Mono",Menlo,Consolas,monospace`;x.textAlign='center';x.textBaseline='middle';
  let last;for(let i=0;i<w*h;i++){if(g.ch[i]===' ')continue;const c=css(g.c[i],g.v[i],light);if(c!==last)x.fillStyle=last=c;x.fillText(g.ch[i],(i%w+.5)*cw,(floor(i/w)+.5)*cw*CH)}
  if(g.note?.length){const t=noteTop(g),n=g.note.length+2,ink='#3b0b22';x.fillStyle='#fff8ee';x.fillRect(NX*cw,t*cw*CH,26*cw,n*cw*CH);x.fillStyle=ink;
    const put=(s,r)=>{for(let i=0;i<26;i++)x.fillText(s[i],(NX+i+.5)*cw,(t+r+.5)*cw*CH)};
    const bar='+'+'-'.repeat(24)+'+';put(bar,0);put(bar,n-1);
    g.note.forEach((l,r)=>{put('|'+' '.repeat(24)+'|',r+1);x.fillText(l,(NX+13)*cw,(t+r+1.5)*cw*CH,23*cw)})}
  if(sel){const r=K[sel.k].r*sel.s*1.08,q=3;x.strokeStyle=light?'#3b0b22':'#fff';x.lineWidth=max(2,cw*.28);x.beginPath();
    for(const a of[-1,1])for(const b of[-1,1]){const X=sel.x+a*r,Y=sel.y+b*r;x.moveTo((X-a*q)*cw,Y*cw);x.lineTo(X*cw,Y*cw);x.lineTo(X*cw,(Y-b*q)*cw)}x.stroke()}
}
// Rows of [character, color]; the card is written over the bouquet.
function cells(g,light){const rows=[];
  for(let j=0;j<g.h;j++)rows.push(Array.from({length:g.w},(_,i)=>{const k=j*g.w+i,ch=g.ch[k];return[ch,ch===' '?'':css(g.c[k],g.v[k],light)]}));
  if(g.note.length){const t=noteTop(g),ink=light?'#3b0b22':'#fff8ee',bar='+'+'-'.repeat(24)+'+';
    const put=(r,s)=>rows[t+r].splice(NX,26,...[...s].map(ch=>[ch,ink]));put(0,bar);put(g.note.length+1,bar);
    g.note.forEach((l,r)=>{const n=24-[...l].length;put(r+1,'|'+' '.repeat(n>>1)+l+' '.repeat(n-(n>>1))+'|')})}
  const wide=r=>r.findLastIndex(c=>c[0]!==' ')+1;for(const r of rows)r.length=wide(r);
  while(rows.length&&!rows[0].length)rows.shift();while(rows.length&&!rows.at(-1).length)rows.pop();
  const pad=min(...rows.filter(r=>r.length).map(r=>r.findIndex(c=>c[0]!==' ')));return rows.map(r=>r.slice(pad))}
const asText=g=>cells(g).map(r=>r.map(c=>c[0]).join('')).join('\n');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function asHTML(g,bg){const line=r=>{let o='',run='',col='';const end=()=>{o+=col?`<span style="color:${col}">${esc(run)}</span>`:run;run=''};
    for(const[ch,c]of r){if(c!==col&&ch!==' '){end();col=c}run+=ch}end();return o};
  return`<pre style="font:600 10px/1.02 Menlo,Consolas,'Courier New',monospace;background:${BG[bg]};padding:16px;display:inline-block">${cells(g,isLight(bg)).map(line).join('\n')}</pre>`}
// Is this a bouquet we can draw? Guards everything read back from storage. Bouquets saved before tilt have no "a".
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const valid=s=>!!s&&Array.isArray(s.f)&&s.f.length<=60&&s.f.every(f=>f&&has(K,f.k)&&has(COL,f.c)&&[f.x,f.y,f.s,f.a??0].every(Number.isFinite))
  &&WRAPS.includes(s.wrap)&&has(COL,s.wc)&&has(COL,s.rc)&&has(BG,s.bg)&&typeof s.note==='string';
