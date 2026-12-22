// Paints a bouquet onto the character grid, then onto a canvas or into text.
// Shapes are placed in units, so the same bouquet can be drawn on a coarse or a fine grid.
const FINE=1.8;
const grid=(w,h,cu=1,cv=CH)=>({w,h,cu,cv,ch:Array(w*h).fill(' '),c:Array(w*h),v:new Float32Array(w*h),o:new Int16Array(w*h).fill(-1)});
const gridFor=q=>{const w=round(W*q),h=round(H*q);return grid(w,h,W/w,H*CH/h)};
// f(x,y) => [area id, brightness, color role]. Outlines appear where the id changes.
function paint(g,own,f,x0,y0,x1,y1,cols,ramp,light,shadow){
  const{cu,cv}=g,a=max(-2,floor(x0/cu)-1),b=max(-2,floor(y0/cv)-1),n=min(g.w+2,floor(x1/cu)+2)-a,m=min(g.h+2,floor(y1/cv)+2)-b;if(n<3||m<3)return;const Q=Array(n*m),far=cu<.8?3:2;
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)Q[j*n+i]=f((a+i+.5)*cu,(b+j+.5)*cv);
  if(shadow)for(let j=0;j<m;j++)for(let i=0;i<n;i++){const X=a+i,Y=b+j;if(Q[j*n+i]||X<0||Y<0||X>=g.w||Y>=g.h)continue;
    let near=(j>0&&Q[(j-1)*n+i])||(i<n-1&&Q[j*n+i+1]);for(let k=1;k<=far&&!near;k++)near=i>=k&&Q[j*n+i-k];if(near)g.v[Y*g.w+X]*=light?.75:.3}
  for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){const q=Q[j*n+i],X=a+i,Y=b+j;if(!q||X<0||Y<0||X>=g.w||Y>=g.h)continue;
    const e=z=>{const p=Q[z];return!p||p[0]>q[0]?1:0},L=e(j*n+i-1),R=e(j*n+i+1),T=e((j-1)*n+i),B=e((j+1)*n+i);
    let v=q[1],c;
    if(L+R+T+B===0||L+R+T+B>2||(L&&R)||(T&&B)){const d=clamp((light?1-v:v)+(ENV.hi?((X*7+Y*13)%5-2)*.022:0),0,.999);c=ramp[floor(d*ramp.length)]}
    else{c=T?(L?'/':R?'\\':'"'):B?(L?'\\':R?'/':'_'):L?'(':')';v+=T||L?.14:-.08}
    const k=Y*g.w+X;g.ch[k]=c;g.c[k]=cols[q[2]]||cols[0];g.v[k]=max(.04,v);g.o[k]=own}
}
// One flower. o: tilt, open (0.45 bud to 1), c2 (center color), from (where its stem starts)
function flower(g,own,k,color,cx,cy,r,light,{tilt=0,open=1,c2,from=[MX,NECK]}={}){
  const d=K[k],t=tilt+(d.side?atan2(cx-from[0],from[1]-cy)*.8:0),c=cos(t),s=sin(t),a=atan2(cx-from[0],from[1]-cy)*.8+tilt;
  r*=(d.grn?1:.4+.6*open)*(d.grn?1:.35+.65*ease(ENV.anim*1.4));
  if(open<.85&&!d.grn){const X=cx-sin(a)*r*.55,Y=cy+cos(a)*r*.55; // green cup under a bud
    paint(g,own,(x,y)=>{const e=ell(x,y,X,Y,r*.62,r*.72,a);return e<1?[1,.7-.4*e,0]:undefined},X-r,Y-r,X+r,Y+r,[GREEN],':;|%#',light,1)}
  paint(g,own,(X,Y)=>{const x=(X-cx)/r,y=(Y-cy)/r;return lit(d.f(x*c+y*s,y*c-x*s),x,y)},
    cx-r*1.15,cy-r*1.15,cx+r*1.15,cy+r*1.15,[COL[color],COL[c2]||d.c1||GREEN,GREEN,COL.Lemon],d.ramp,light,1)}
const PAPER=['Plain','Dots','Stripes','Newsprint'],WRAPS=[...PAPER,'Vase','Just ribbon','Stems only'];
const NEWS='FRESH FLOWERS TODAY * ROSES ARE RED * SPRING ARRIVES EARLY * PICK A DAISY * ';
const fold=(x,h)=>floor((x-MX)/h*3.5+20);
const WATER=[196,80,4],SHINE=[50,30,24];
const vaseCols=S=>[COL[S.wc],COL[S.rc],WATER,SHINE];
function back(g,S,light,time){
  if(S.wrap==='Vase'){const V=VASES[S.vase];
    paint(g,-1,(x,y)=>{const d=ell(x,y,MX+3,104,24,3.2);return d<1?[1,.3-.25*d,0]:undefined},16,99,74,108,[[270,20,-14]],'...::',light); // shadow on the table
    return paint(g,-1,(x,y)=>vaseBack(x,y,V,time),18,67,70,105,vaseCols(S),'.~-=',light)}
  if(!PAPER.includes(S.wrap))return;
  paint(g,-1,(x,y)=>{const h=7+(NECK-y)*.92;if(y>NECK||abs(x-MX)>h)return;const top=47+3*abs(((x/9)%2)-1)+abs(x-MX)*.12;if(y<top)return;
    return[fold(x,h),.34,0]},4,40,84,NECK,[COL[S.wc]],'.:-=+*#',light)}
function front(g,S,light,time){
  const col=[COL[S.wc],COL[S.rc]],pat=(x,y,h,base)=>{const k=(x-MX)/h;let v=base+(ENV.hi?.07*cos(k*31+sin(y*.5)):0)-.25*k-.12*((fold(x,h))&1);
    if(S.wrap==='Dots'){const j=floor(y/5.1),u=((x+(j&1)*4)%8+8)%8-4,w=y%5.1-2.5;if(hypot(u,w)<1.7)return[fold(x,h),1,1]}
    if(S.wrap==='Stripes'&&floor((k+1)*6)&1)return[fold(x,h),.85,1];
    return[fold(x,h),v,0]};
  if(PAPER.includes(S.wrap)){
    paint(g,-1,(x,y)=>{const d=abs(x-MX);if(y<=NECK){const h=7+(NECK-y)*.86;return d<h&&y>75-d*.55?pat(x,y,h,.72):undefined}
      const h=6+(y-NECK)*.62;return d<h&&y<100+2*sin(x*.9)?pat(x,y,h,.6):undefined},4,44,84,104,col,'.:-=+*#',light,1);
    if(S.wrap==='Newsprint')for(let i=0;i<g.w*g.h;i++)if(g.o[i]===-1&&g.c[i]===col[0]&&'.:-=+*#'.includes(g.ch[i])&&g.v[i]>.36){const y=floor(i/g.w);g.ch[i]=NEWS[(i%g.w+y*17)%NEWS.length];g.v[i]=y&1?.75:.95}
  }else if(S.wrap==='Vase')paint(g,-1,(x,y)=>vaseFront(x,y,VASES[S.vase],S.pat,time),14,67,74,105,vaseCols(S),VASES[S.vase].glass?'.:|=+*#':'.:-=+*o#%@',light,1);
  if(S.wrap==='Vase'||S.wrap==='Stems only')return;
  const rib=(x,y)=>{const X=x-MX,Y=y-NECK-1;if(hypot(X/2.6,Y/3)<1)return[50,.9,1];
    for(const s of[-1,1]){const d=ell(X,Y,s*8,-2+.4*sin(time*1.6+s),7,4,s*-.3);if(d<1)return[d<.45?31+s:21+s,d<.45?.25:.9-d*.3,1];
      const c=s*(1.5+Y*.42+sin(Y*.35+time*1.5)*1.2);if(Y>0&&Y<17+s*1.5&&abs(X-c)<1.8)return[11+s,.8-Y*.02,1]}
    if(abs(Y)<2.2&&abs(X)<7.5)return[5,.6,1]};
  paint(g,-1,rib,26,68,62,102,col,'-=+*%#@',light,1)}
const bend=(x0,x1,u,b)=>x0+(x1-x0)*(u+b*sin(PI*u)); // a stem's sideways path, u from flower (0) to neck (1)
function stem(g,x0,y0,x1,y1,b,i,from,light){const wide=ENV.hi?[0,1]:[0];let px;
  for(let y=y0+(y1-y0)*from;y<y1;y+=g.cv*.5){const X=bend(x0,x1,(y-y0)/(y1-y0),b)/g.cu,Y=floor(y/g.cv),d=px===undefined?0:X-px;px=X;
    for(const w of wide){const c=floor(X)+w;if(c<0||c>=g.w||Y<0||Y>=g.h)continue;const k=Y*g.w+c;g.ch[k]=d>.3?'\\':d<-.3?'/':w?'!':'|';g.c[k]=GREEN;g.v[k]=(light?.35:.5)+(i%3)*.1-w*.22;g.o[k]=-1}}}
function build(S,{q=S.hi?FINE:1,time=0,life}={}){const g=gridFor(q),light=isLight(S.bg),V=S.wrap==='Vase'&&VASES[S.vase];ENV.hi=!!S.hi;ENV.anim=1;back(g,S,light,time);
  const foot=V?.glass?(S.vase==='Goblet'?88:100):S.wrap==='Just ribbon'?101:S.wrap==='Stems only'?112:0;
  const F=S.f.map((f,i)=>{let{x,y}=f;const l=life?life(f,i):{stem:1,open:1},nx=MX+(i%7-3)*.9;
    if(time){const h=(NECK-y)/60;x+=sin(time*1.3+f.x*.07)*1.9*h+sin(time*2.9+i)*.35*h;y+=cos(time*1.1+f.x*.1)*.5*h}
    return{...f,x,y,nx,l,tip:[bend(x,nx,1-l.stem,.18),y+(NECK-y)*(1-l.stem)],sway:time?sin(time*1.7+i*1.3)*.05:0}});
  F.forEach((f,i)=>{if(!f.l.stem)return;stem(g,f.x,f.y,f.nx,NECK,.18,i,1-f.l.stem,light);
    if(foot)stem(g,f.nx,NECK,MX+(MX-f.x)*(V?.12:.3)+(i%5-2),foot-(i*3%5),0,i,0,light);
    if(S.hi&&f.l.stem>.6&&!K[f.k].grn){const u=.42+(i%3)*.1,s=i&1?1:-1,z=5.2*ease((f.l.stem-.6)*2.5),X=bend(f.x,f.nx,u,.18)+s*z*.8,Y=f.y+(NECK-f.y)*u; // a leaf on each stem
      if(Y<68)paint(g,-1,(x,y)=>{const e=ell(x,y,X,Y,z,z*.36,s*-.5);return e<1?[abs((y-Y)+s*(x-X)*.5)<.35?2:1,.75-.35*e,0]:undefined},X-z,Y-z,X+z,Y+z,[GREEN],'-~=+*%',light,1)}});
  F.forEach((f,i)=>{if(f.l.stem<.08)return;ENV.anim=f.l.open;flower(g,i,f.k,f.c,...f.tip,K[f.k].r*f.s,light,{tilt:(f.a||0)+f.sway,open:f.o??1,c2:f.c2})});
  ENV.anim=1;front(g,S,light,time);g.note=noteLines(S.note);return g}
// Things in the air: falling petals, a glint here and there, and a butterfly.
const rnd=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)};
function air(g,S,time){const light=isLight(S.bg),put=(x,y,ch,c,v)=>{const X=floor(x/g.cu),Y=floor(y/g.cv);if(X<0||Y<0||X>=g.w||Y>=g.h)return;const k=Y*g.w+X;g.ch[k]=ch;g.c[k]=c;g.v[k]=v;g.o[k]=-1};
  const F=S.f.filter(f=>!K[f.k].grn);if(!F.length)return;
  for(let i=0;i<5;i++){const T=time/11+i*.23,n=floor(T),u=T-n,f=F[floor(rnd(n,i)*F.length)],y=f.y+u*(106-f.y),x=f.x+(rnd(i,n)-.5)*40*u+sin(u*14+i)*4,c=COL[f.c],e=sin(u*22+i);
    if(u<.03)continue;const s=e>.4?['(',')']:e<-.4?['\\','_']:['~',"'"];put(x,y,s[0],c,.8);put(x+g.cu,y,s[1],c,.6)}
  for(let i=0;i<9;i++){const n=floor(time*1.6+i/9),k=floor(rnd(n,i+7)*g.w*g.h);if(g.o[k]>=0){g.ch[k]=i&1?'*':'+';g.c[k]=SHINE;g.v[k]=light?0:1}}
  const x=44+36*sin(time*.23)+6*sin(time*.9),y=26+17*sin(time*.31+1)+3*cos(time*1.7),w=.25+.75*abs(sin(time*7));
  paint(g,-1,(X,Y)=>{const a=(X-x),b=Y-y;if(abs(a)<.55&&abs(b)<2.4)return[9,.2,1];const d=min(ell(abs(a),b,2.6*w,-1.5,2.7*w,2.1,-.5),ell(abs(a),b,2*w,1.7,1.9*w,1.6,.5));
    return d<1?[a>0?2:1,1-.6*d,0]:undefined},x-7,y-5,x+7,y+5,[S.bg==='Sky'?COL.Red:COL.Blue,DARK],'.:*o@',light,1)}
function noteLines(t){t=t.trim();if(!t)return[];const out=['']
  ;for(let w of t.split(/\s+/)){while([...w].length>22){if(out.at(-1))out.push('');out[out.length-1]=[...w].slice(0,22).join('');w=[...w].slice(22).join('');out.push('')}
    const l=out.at(-1);if([...l].length+[...w].length+1>22)out.push(w);else out[out.length-1]=l?l+' '+w:w}return out.filter(Boolean)}
const NX=62; // card's left column; the box is 26 wide
const noteTop=(g,h=g.h)=>h-3-g.note.length-2;
const fontAt=px=>`600 ${px}px "Azeret Mono",Menlo,Consolas,monospace`;
function letters(x,cw,ch=cw*CH){x.font=fontAt(min(cw*CH,ch)*1.02);x.textAlign='center';x.textBaseline='middle'}
function drawCard(x,g,cw){if(!g.note.length)return;letters(x,cw);const t=noteTop(g,H),n=g.note.length+2;x.fillStyle='#f1e6d0';x.fillRect(NX*cw,t*cw*CH,26*cw,n*cw*CH);x.fillStyle='#2c3809';
  const put=(s,r)=>{for(let i=0;i<26;i++)x.fillText(s[i],(NX+i+.5)*cw,(t+r+.5)*cw*CH)},bar='+'+'-'.repeat(24)+'+';put(bar,0);put(bar,n-1);
  g.note.forEach((l,r)=>{put('|'+' '.repeat(24)+'|',r+1);x.fillText(l,(NX+13)*cw,(t+r+1.5)*cw*CH,23*cw)})}
function drawMarks(x,f,r,cw,light){const q=3;x.strokeStyle=light?'#2c3809':'#f4d8a7';x.lineWidth=max(2,cw*.28);x.beginPath();
  for(const a of[-1,1])for(const b of[-1,1]){const X=f.x+a*r,Y=f.y+b*r;x.moveTo((X-a*q)*cw,Y*cw);x.lineTo(X*cw,Y*cw);x.lineTo(X*cw,(Y-b*q)*cw)}x.stroke()}
// A still picture, cw pixels per character.
function draw(cv,g,cw,light,bg){const x=cv.getContext('2d'),ch=cw*CH;if(bg){x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height)}else x.clearRect(0,0,cv.width,cv.height);
  letters(x,cw);let last;for(let i=0;i<g.w*g.h;i++){if(g.ch[i]===' ')continue;const c=css(g.c[i],g.v[i],light);if(c!==last)x.fillStyle=last=c;x.fillText(g.ch[i],(i%g.w+.5)*cw,(floor(i/g.w)+.5)*ch)}
  if(g.note)drawCard(x,g,cv.width/W)}
// The moving picture: each colored character is drawn once, then stamped, and only cells that changed are touched.
function screen(cv){const x=cv.getContext('2d'),SHADES=20;let pw,ph,w,slots,sheet,sx,was,mode;
  const reset=()=>{slots=new Map();sheet=document.createElement('canvas');sheet.width=pw*64;sheet.height=ph*64;sx=sheet.getContext('2d');letters(sx,pw,ph);was=null};
  return{reset(){if(pw)reset()},
    size(g,cell,high){pw=cell;ph=high;w=g.w;cv.width=pw*g.w;cv.height=ph*g.h;reset()},
    show(g,light){if(mode!==light){mode=light;reset()}if(!was){x.clearRect(0,0,cv.width,cv.height);was=Array(g.w*g.h).fill('')}
      for(let i=0;i<was.length;i++){const ch=g.ch[i],s=ch===' '?0:floor(clamp(g.v[i],0,.999)*SHADES),key=ch===' '?'':ch+s+'/'+g.c[i][0]+'/'+g.c[i][1]+'/'+g.c[i][2];if(key===was[i])continue;was[i]=key;
        const X=i%w*pw,Y=floor(i/w)*ph;x.clearRect(X,Y,pw,ph);if(!key)continue;
        let n=slots.get(key);if(n===undefined){if(slots.size>=4096){reset();return this.show(g,light)}
          n=slots.size;slots.set(key,n);const u=n%64*pw,v=(n>>6)*ph;sx.save();sx.beginPath();sx.rect(u,v,pw,ph);sx.clip();sx.fillStyle=css(g.c[i],(s+.5)/SHADES,light);sx.fillText(ch,u+pw/2,v+ph/2);sx.restore()}
        x.drawImage(sheet,n%64*pw,(n>>6)*ph,pw,ph,X,Y,pw,ph)}}}}
// Rows of [character, color], for copying as text.
const gridRows=(g,light)=>Array.from({length:g.h},(_,j)=>Array.from({length:g.w},(_,i)=>{const k=j*g.w+i,ch=g.ch[k];return[ch,ch===' '?'':css(g.c[k],g.v[k],light)]}));
function finish(rows,note,light){ // writes the card at the bottom right and trims the empty edges
  if(note.length){const wide=rows[0].length,t=noteTop({note},rows.length),ink=light?'#2c3809':'#f1e6d0',bar='+'+'-'.repeat(24)+'+';
    const put=(r,s)=>rows[t+r].splice(max(0,wide-26),26,...[...s].map(ch=>[ch,ink]));put(0,bar);put(note.length+1,bar);
    note.forEach((l,r)=>{const n=24-[...l].length;put(r+1,'|'+' '.repeat(n>>1)+l+' '.repeat(n-(n>>1))+'|')})}
  for(const r of rows)r.length=r.findLastIndex(c=>c[0]!==' ')+1;
  while(rows.length&&!rows[0].length)rows.shift();while(rows.length&&!rows.at(-1).length)rows.pop();
  const pad=min(...rows.filter(r=>r.length).map(r=>r.findIndex(c=>c[0]!==' ')));return rows.map(r=>r.slice(pad))}
const cells=(g,light)=>finish(gridRows(g,light),g.note,light);
const rowsText=rows=>rows.map(r=>r.map(c=>c[0]).join('')).join('\n'),asText=g=>rowsText(cells(g));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function rowsHTML(rows,bg,px=10){const line=r=>{let o='',run='',col='';const end=()=>{o+=col?`<span style="color:${col}">${esc(run)}</span>`:run;run=''};
    for(const[ch,c]of r){if(c!==col&&ch!==' '){end();col=c}run+=ch}end();return o};
  return`<pre style="font:600 ${px}px/1.02 Menlo,Consolas,'Courier New',monospace;background:${BG[bg]};padding:16px;display:inline-block">${rows.map(line).join('\n')}</pre>`}
const asHTML=(g,bg)=>rowsHTML(cells(g,isLight(bg)),bg);
// Is this a bouquet we can draw? Guards everything read back from storage. Bouquets saved before tilt have no "a".
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const valid=s=>!!s&&Array.isArray(s.f)&&s.f.length<=60&&s.f.every(f=>f&&has(K,f.k)&&has(COL,f.c)&&[f.x,f.y,f.s,f.a??0].every(Number.isFinite)&&(f.o===undefined||f.o>=.3&&f.o<=1)&&(!f.c2||has(COL,f.c2)))
  &&WRAPS.includes(s.wrap)&&has(COL,s.wc)&&has(COL,s.rc)&&has(BG,s.bg)&&typeof s.note==='string'
  &&(!s.vase||has(VASES,s.vase))&&(!s.pat||PATTERNS.includes(s.pat))&&(!s.look||['Solid','Ethereal'].includes(s.look))&&(!s.chars||['Fine','Medium','Large'].includes(s.chars));
// Fills in what older bouquets did not have.
const complete=s=>({hi:false,vase:'Round',pat:'Plain',look:'Solid',smoke:true,threads:true,chars:'Fine',...s});
