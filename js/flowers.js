// Colors and flower shapes. No DOM here, so tests can load it in Node.
const {PI,abs,sin,cos,hypot,floor,round,min,max,atan2,sqrt}=Math;
// The picture is a W x H grid of characters. Shapes use units: 1 wide per column, CH tall per row.
const W=88,H=64,CH=1.7,MX=44,NECK=79;

// ---------- colors: hue, saturation, lightness shift ----------
// The first eight are the forest palette the page itself is drawn in.
const COL={Rust:[17,94,-7],Oxblood:[4,90,-14],Ochre:[44,86,-11],Moss:[66,76,-13],Caramel:[31,46,6],Wheat:[38,78,24],Bark:[22,62,-26],Olive:[73,70,-22],Red:[354,88,-8],Coral:[14,95,2],Pink:[334,88,6],Blush:[346,80,16],Marigold:[36,98,2],Lemon:[52,95,4],White:[45,35,24],Lilac:[282,68,10],Violet:[262,78,2],Blue:[212,85,4],Leaf:[128,48,-6],Sage:[158,26,4]};
const PAINT={Rust:'#ad3707',Oxblood:'#770c04',Ochre:'#b28710',Moss:'#8d9c16',Caramel:'#c69b6e',Wheat:'#f4d8a7',Bark:'#53270d',Olive:'#51640f'}; // their exact swatches
const BG={Night:'#060408',Forest:'#0b0f04',Bark:'#1c0d04',Pond:'#0c3236',Plum:'#3a0d2e',Ink:'#15161c',Butter:'#ffe894',Sky:'#bfe6f5',White:'#ffffff'};
const isLight=bg=>['Butter','Sky','White'].includes(bg);
const css=(c,v,light)=>{v=max(0,min(1,v));const l=light?14+v*32-(c[0]>35&&c[0]<60?5:0):34+v*42+c[2];return`hsl(${c[0]+(v-.5)*14|0} ${c[1]}% ${min(96,l)|0}%)`};
const GREEN=COL.Leaf,GOLD=[42,95,4],BROWN=[24,60,-14],DARK=[290,30,-16];

// Set by the painter before each flower: fine drawing on or off, and how far the opening animation has come.
const ENV={hi:false,anim:1};
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=t=>1-(1-clamp(t))**3;
const seq=(i,n)=>ENV.anim>=1?1:ease(ENV.anim*1.8-i/n*.8); // petal i of n opens in turn
// ---------- flowers: f(x,y) in a unit circle, y down => [petal id, brightness, color role] or null ----------
const ell=(x,y,cx,cy,rx,ry,t=0)=>{x-=cx;y-=cy;const c=cos(t),s=sin(t);return hypot((x*c+y*s)/rx,(y*c-x*s)/ry)};
const petals=(x,y,n,off,w,p=.8,len=1)=>{ // slender petals from the middle
  const st=2*PI/n,a=atan2(y,x)-off,i=round(a/st),d=a-i*st,id=(i+n*2)%n,r=hypot(x,y)/(len*seq(id,n)||1e-6),al=r*cos(d),lat=r*sin(d);
  if(al<=0||al>=1)return;const hw=w*sin(PI*al**p),t=lat/hw;if(abs(lat)<hw)return{i:id,al,t,vein:ENV.hi?(abs(t)<.13?-.2:.09*cos(al*30-abs(t)*7)):0}};
const rings=(x,y,rad,ns,dep)=>{ // overlapping round petals, like a rose
  const r=hypot(x,y),a=atan2(y,x),n=rad.length;
  for(let k=n-1;k>=0;k--){const st=2*PI/ns[k],m=a-k*.9,i=round(m/st),t=(m-i*st)/(st/2),R=rad[k]*(1-dep*t*t)*seq(n-1-k,n);
    if(r<R){const inn=rad[k+1]||0,vein=ENV.hi?.07*cos(t*11)*(r/R)+(r>R*.93?.14:0)-(abs(t)>.86?.12:0):0;
      return[k*20+((i+ns[k]*2)%ns[k])+1,.18+.75*max(0,(r-inn*.75)/(R-inn*.75))-.12*abs(t)+vein,0]}}};
const lit=(q,x,y)=>q&&[q[0],q[1]-(x+y)*.13,q[2]];
const seg=(x,y,x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,t=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)));return hypot(x-x1-t*dx,y-y1-t*dy)};
const PUFF=[[0,-.85],[-.4,-.7],[.42,-.72],[-.75,-.35],[.78,-.4],[-.18,-.42],[.24,-.35],[-.48,-.1],[.52,-.05],[0,-.02],[-.85,.05],[.86,.1]];
const BUDS=[[.2,-.8,.21],[-.55,-.42,.24],[.12,-.36,.25],[.62,-.24,.23],[-.22,.02,.22],[.32,.2,.2],[-.3,-.78,.17]];
const K={
 Rose:{r:11,c:['Red','Pink','Blush','Coral'],ramp:':=+o#%@',f:(x,y)=>rings(x,y,[1,.8,.58,.38,.18],[5,5,4,3,2],.16)},
 Peony:{r:13,c:['Pink','Blush','White','Coral'],ramp:'-~+*&%8',f:(x,y)=>rings(x,y,[1,.86,.7,.54,.36,.2],[9,8,7,6,5,3],.17)},
 Tulip:{r:11,side:1,c:['Coral','Lemon','Violet','Red'],ramp:':;!il%#',f:(x,y)=>{
   let d=ell(x,y,0,.08,.4,.92);if(d<1&&abs(x)<.44*(y+1.02))return[1,.95-.45*d*d+(-y)*.12+(ENV.hi?.1*cos(x*26)*(1-y)*.6:0),0];
   for(const s of[-1,1]){d=ell(x,y,s*.38,.12,.36,.86,s*.2);if(d<1)return[2+s,.62-.35*d+(ENV.hi?.08*cos((x-s*y*.2)*26):0),0]}}},
 Sunflower:{r:13,c:['Marigold','Lemon','Coral'],ramp:'-=+*#%@',f:(x,y)=>{const r=hypot(x,y);
   if(r<.4)return[99,r>.29?.75:.3+(ENV.hi?.32*cos(13*atan2(y,x)+r*46)*cos(21*atan2(y,x)-r*46)+.12:.4*((floor(x*13)+floor(y*8))&1)),1];
   const a=petals(x,y,13,0,.2,.95);if(a)return[a.i+1,.95-.35*abs(a.t)-.3*(1-a.al)+a.vein,0];
   const b=petals(x,y,13,PI/13,.2,.95,.95);if(b)return[b.i+30,.35+b.vein*.6,0]},c1:BROWN},
 Daisy:{r:9,c:['White','Lemon','Pink','Blue'],ramp:'-~=+*#@',f:(x,y)=>{if(hypot(x,y)<.28)return[99,.85-(x+y),1];
   const a=petals(x,y,10,.3,.25,1.35);if(a)return[a.i+1,.95-.3*abs(a.t)-.25*(1-a.al)+a.vein,0]},c1:GOLD},
 Lily:{r:13,c:['Coral','White','Pink','Marigold'],ramp:'.:;+x%#',f:(x,y)=>{
   for(let k=0;k<6;k++){const a=k*PI/3+.3,d=hypot(x-.36*cos(a),y-.36*sin(a));if(d<.075)return[80+k,.9,1]}
   if(hypot(x,y)<.1)return[79,.8,2];
   let a=petals(x,y,3,-PI/2,.31,.9);if(a&&ENV.hi&&a.al<.62&&cos(a.al*34)*cos(a.t*9)>.62)return[a.i+1,.12,0];if(a)return[a.i+1,abs(a.t)<.14?.4:(.95-.3*a.t*a.t-.3*(1-a.al)),0];
   a=petals(x,y,3,PI/2,.31,.9,.98);if(a)return[a.i+9,abs(a.t)<.14?.25:.62-.3*(1-a.al),0]},c1:[18,90,-6]},
 Poppy:{r:11,c:['Red','Coral','Marigold','White'],ramp:':-=*%#@',f:(x,y)=>{const r=hypot(x,y),a=atan2(y,x);
   if(r<.15)return[99,.75,2];if(r<.3)return[98,cos(a*12)>0?.5:.05,1];return rings(x,y,[1,.82],[4,3],.2)},c1:DARK},
 Hydrangea:{r:13,c:['Blue','Lilac','Violet','Pink'],ramp:'.:+*oO@',f:(x,y)=>{const r=hypot(x,y),q=.36;let b=9,B;
   if(r>1.05)return;const j0=round(y/(q*.86));
   for(let j=j0-1;j<=j0+1;j++){const o=(j&1)*q/2,i=round((x-o)/q),cx=i*q+o,cy=j*q*.86,d=hypot(x-cx,y-cy);if(d<b){b=d;B=[cx,cy,(i+5)*12+(j+5)]}}
   if(hypot(B[0],B[1])>.86)return;const z=.215*(seq((B[2]*7)%19,19)||1e-6),X=(x-B[0])/z,Y=(y-B[1])/z,a=atan2(Y,X)+B[2],R=hypot(X,Y);
   if(R<.24)return[B[2]*5+4,1,3];if(R>.72+.36*abs(sin(a*2)))return r<.9?[9999,.08,0]:undefined;
   return[B[2]*5,.5+.35*R-.35*r,0]}},
 Lavender:{r:13,side:1,grn:1,c:['Violet','Lilac','Blue'],ramp:':i*%&#@',f:(x,y)=>{
   for(const o of[-.34,0,.34]){const X=x-o-(o*.5)*-y,top=-1+abs(o)*.7,bot=.45;if(y>bot-(bot-top)*ease(ENV.anim)&&y<bot){const n=floor((y-top)/.2),u=((y-top)/.2)%1,w=.17*sin(PI*min(1,.18+(y-top)/(bot-top)*.75));
     if(abs(X)<w*(.6+.7*u))return[n*2+(X>0?1:0)+1+o*90,.9-u*.5-X*1.5,0]}
    if(y>=bot&&y<1&&abs(x-o*(1-(y-bot)/.55)*.78)<.045)return[900,.5,2]}}},
 Gypsophila:{r:12,side:1,grn:1,c:['White','Blush','Lilac'],ramp:'.:+*oO@',f:(x,y)=>{
   for(let i=0;i<12;i++){const d=hypot(x-PUFF[i][0],y-PUFF[i][1]);if(d<.135*seq(i,12))return[i+1,1-d*2.5,0]}
   for(const p of PUFF)if(y>1-2*ease(ENV.anim*1.5)&&seg(x,y,0,.95,p[0],p[1])<.032)return[90,.45,2]}},
 Eucalyptus:{r:15,side:1,grn:1,c:['Sage','Leaf'],ramp:':-=o0%@',f:(x,y)=>{if(y<1-2.1*ease(ENV.anim))return;
   for(let i=0;i<5;i++)for(const s of[-1,1]){const cy=.62-i*.35,z=1-i*.1,d=ell(x,y,s*.27*z,cy-.08,.25*z,.17*z,s*-.5);if(d<1)return[i*2+(s>0)+1,.85-.4*d-(s>0?.2:0)+(ENV.hi?.1*cos((x-s*y)*22):0),0]}
   if(ell(x,y,0,-.95,.1,.14)<1)return[40,.9,0];if(abs(x)<.035&&y>-1&&y<1)return[90,.35,2]}},
 Fern:{r:16,side:1,grn:1,c:['Leaf','Sage'],ramp:'-~=+/%#',f:(x,y)=>{if(y<1-2.1*ease(ENV.anim))return;
   if(abs(x)<.03&&y<1&&y>-1)return[90,.8,0];const w=.62*sqrt(max(0,(y+1.02)/2)),q=y+abs(x)*.75,n=floor((q+1)/.17),u=((q+1)/.17)%1;
   if(abs(x)<w&&u<.68&&q>-1&&y<.9)return[n*2+(x>0)+1,.8-u*.5-(x>0?.2:0),0]}}
};
Object.assign(K,{
 Dahlia:{r:13,c:['Coral','Violet','Pink','Lemon'],ramp:'-=+*%#@',f:(x,y)=>{
   const L=[[5,.34,.36],[8,.58,.24],[10,.8,.2],[12,1,.17]];
   for(let k=0;k<4;k++){const[n,len,w]=L[k],q=petals(x,y,n,k*.4,w,1.1,len);if(q&&(k===0||q.al>.35))return[k*20+q.i+1,.35+.6*q.al-.2*abs(q.t)+q.vein*.7,0]}
   if(hypot(x,y)<.62)return[99,.12,0]}},
 Daffodil:{r:11,c:['Lemon','White','Marigold'],ramp:'-~=+*%@',f:(x,y)=>{const r=hypot(x,y),a=atan2(y,x);
   if(r<.2)return[99,.2,1];if(r<.4+.035*cos(a*9))return[98,.55+r,1];
   let q=petals(x,y,3,-PI/2,.36,1);if(q)return[q.i+1,.95-.3*abs(q.t)-.2*(1-q.al)+q.vein,0];
   q=petals(x,y,3,PI/2,.36,1,.97);if(q)return[q.i+9,.62-.25*abs(q.t)+q.vein,0]},c1:[26,98,2]},
 Thistle:{r:10,side:1,c:['Lilac','Violet','Pink'],ramp:':!i|%#@',f:(x,y)=>{
   const d=ell(x,y,0,.36,.44,.4);if(d<1)return[60+floor((x+y)*5)+floor((x-y)*5)*9+60,.8-.4*d,2];
   const Y=y-.42,r=hypot(x,Y),a=atan2(x,-Y),n=floor((a+1)/.18);if(abs(a)<.85&&r<1.3-.16*(n&1)-.25*a*a)return[n+1,.35+.45*r-.08*(n&1),0];
   if(abs(x)<.06&&y>0&&y<1)return[200,.5,2]}},
 Blossom:{r:14,side:1,grn:1,c:['Blush','White','Pink'],ramp:'.-+*oO@',f:(x,y)=>{
   for(let i=0;i<7;i++){const[p,q,b]=BUDS[i],z=b*(seq(i,7)||1e-6),X=(x-p)/z,Y=(y-q)/z,R=hypot(X,Y),a=atan2(Y,X)+i;
     if(R<.26)return[i*8+7,.9,3];if(R<.72+.3*abs(cos(a*2.5)))return[i*8+floor(((a+7)/(2*PI/5))%5)+1,.95-.35*(1-R),0]}
   if(y>1-2*ease(ENV.anim*1.5)&&min(seg(x,y,.05,1,-.05,.2),seg(x,y,-.05,.2,.2,-.85),seg(x,y,0,.45,.6,-.2),seg(x,y,-.05,.2,-.55,-.4))<.04)return[90,.6,1]},c1:[24,45,-8]}
});
const NAMES=['Rose','Peony','Tulip','Sunflower','Daisy','Lily','Poppy','Hydrangea','Dahlia','Daffodil','Thistle','Lavender','Gypsophila','Blossom','Eucalyptus','Fern'];
const LABEL={Gypsophila:"Baby's breath",Blossom:'Cherry blossom'},label=k=>LABEL[k]||k;

