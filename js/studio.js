// The detailed look: 3D petals, stems and vases, lit on the graphics card and then turned into tiny colored characters.
// Every part of a flower is one bent sheet ("petal"). SHAPES lists the sheets; the vertex shader bends them.

// ---------- flower shapes ----------
const GA=2.399963; // golden angle
const MAT={petal:0,center:1,green:2,gold:3,dark:4,speckled:5,wood:6,pale:7};
const sheet=o=>({o:[0,0,0],az:0,d:[0,0,1],m:0,len:1,wid:.3,a:.6,b:.6,ang:1,curl:0,cup:.2,ruf:0,ord:0,sh:1,r0:0,...o});
const ring=(n,o,off=0)=>Array.from({length:n},(_,i)=>sheet({az:off+i*2*PI/n,ord:i/n*.4,...o}));
const spiral=(n,f)=>Array.from({length:n},(_,i)=>sheet({az:i*GA,ord:i/n*.6,...f(i/(n-1||1),i)}));
const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
const rod=(a,b,w,m,o)=>{const d=b.map((x,i)=>x-a[i]);return sheet({o:a,d:unit(d),len:hypot(...d),wid:w,a:.02,b:.02,ang:0,curl:0,cup:0,m,fix:1,...o})};
const blossom=(o,d,n,size,ord,m=0)=>[...ring(n,{o,d,len:size,wid:size*.42,a:.7,b:.3,ang:1.15,curl:.3,cup:.35,ord,m,fix:1}),...ring(3,{o,d,len:size*.28,wid:size*.09,a:.3,b:.3,ang:.5,ord,m:MAT.gold,fix:1})];
const SHAPES={
 Lily:()=>[...ring(3,{m:5,wid:.23,a:.75,b:.75,ang:.72,curl:1.35,cup:.3,ruf:.06,sh:.86}),...ring(3,{m:5,wid:.29,a:.75,b:.7,ang:.62,curl:1.25,cup:.38,ruf:.08,ord:.15,r0:.02},PI/3),
   ...ring(6,{hide:1,m:7,len:.66,wid:.026,a:.05,b:.05,ang:.3,curl:.45,cup:0},.3),
   ...Array.from({length:6},(_,i)=>{const a=.3+i*PI/3,r=.66*sin(.52),z=.66*cos(.52);return sheet({hide:1,m:1,o:[0,0,z],r0:r-.06,az:a,len:.15,wid:.036,a:.4,b:.4,ang:1.5})}),
   sheet({hide:1,m:7,len:.78,wid:.032,a:.02,b:.02,ang:.08,curl:.12})],
 Rose:()=>spiral(26,(t,i)=>({len:.42+.5*t,wid:.2+.34*t,a:.5,b:.16,ang:.06+.72*t**1.2,curl:-.35+1.55*t*t,cup:.95-.75*t,ruf:.03+.05*t,r0:.015+.05*t,sh:.72+.34*t})),
 Peony:()=>spiral(58,(t,i)=>({len:.4+.6*t,wid:.12+.2*t,a:.7,b:.14,ang:.08+1.25*t,curl:-.25+.5*t,cup:.75-.4*t,ruf:.16,r0:.02+.05*t,sh:1.12-.3*t})),
 Dahlia:()=>spiral(84,(t,i)=>({len:.3+.7*t,wid:.075+.055*t,a:.6,b:.5,ang:.1+1.42*t,curl:-.2+.45*t,cup:.95,r0:.02+.07*t,sh:.75+.35*t})),
 Tulip:()=>[...ring(3,{wid:.36,a:.55,b:.42,ang:.62,curl:-.95,cup:.55,ruf:.03,sh:.8}),...ring(3,{wid:.4,a:.55,b:.42,ang:.74,curl:-.98,cup:.55,ruf:.04,r0:.02},PI/3),...ring(6,{m:4,len:.4,wid:.02,ang:.15})].map(s=>({...s,len:s.len*1.35,o:[0,0,-.65]})),
 Sunflower:()=>[...ring(19,{len:.66,wid:.12,a:.5,b:.6,ang:1.42,curl:.15,cup:.35,r0:.33,sh:.78}),...ring(19,{len:.6,wid:.125,a:.5,b:.6,ang:1.2,curl:.2,cup:.4,r0:.33,ord:.2},PI/19),
   ...ring(8,{m:4,o:[0,0,.02],len:.41,wid:.21,a:.5,b:.2,ang:1.5,ord:0}),...Array.from({length:150},(_,i)=>{const t=(i+.5)/150;return sheet({m:t<.35?2:1,az:i*GA,r0:.38*sqrt(t),o:[0,0,.09*(1-t)],len:.1,wid:.024,ang:.25,sh:.6+.7*t,tiny:1})})],
 Daisy:()=>[...ring(15,{len:.78,wid:.105,a:.35,b:.16,ang:1.42,curl:.12,cup:.35,r0:.2}),...ring(12,{len:.7,wid:.1,a:.35,b:.16,ang:1.2,curl:.2,cup:.35,r0:.19,sh:.85},.2),
   ...ring(8,{m:1,o:[0,0,.03],len:.27,wid:.14,a:.5,b:.2,ang:1.5,sh:.5}),...Array.from({length:80},(_,i)=>{const t=(i+.5)/80;return sheet({m:1,az:i*GA,r0:.25*sqrt(t),o:[0,0,.12*(1-t*t)],len:.08,wid:.022,ang:.3,sh:.8+.4*(1-t),tiny:1})})],
 Poppy:()=>[...ring(3,{wid:.58,a:.6,b:.16,ang:.95,curl:.5,cup:.3,ruf:.15,sh:.85}),...ring(3,{wid:.52,len:.86,a:.6,b:.16,ang:.7,curl:.5,cup:.35,ruf:.15,ord:.2},PI/3),
   ...Array.from({length:46},(_,i)=>sheet({m:1,az:i*GA,r0:.08,len:.3+.07*(i%3),wid:.014,a:.05,b:.02,ang:.55+.12*(i%4),tiny:1})),...ring(9,{m:2,len:.2,wid:.05,a:.4,b:.3,ang:.75,curl:-1.6})],
 Hydrangea:()=>Array.from({length:52},(_,i)=>{const z=1-(i+.5)/52*1.15,r=sqrt(max(0,1-z*z)),a=i*GA,d=[r*cos(a),r*sin(a),z];return[...ring(4,{o:d.map(x=>x*.74),d,len:.27,wid:.13,a:.65,b:.3,ang:1.3,curl:.1,cup:.25,ord:i/52*.6,sh:.78+.3*((i*7)%5)/4,fix:1},i),sheet({o:d.map(x=>x*.76),d,m:3,len:.05,wid:.025,ang:.2,ord:i/52*.6,fix:1,tiny:1})]}).flat(),
 Daffodil:()=>[...ring(3,{wid:.3,a:.6,b:.5,ang:1.35,curl:.1,cup:.2,ruf:.04,sh:.9}),...ring(3,{wid:.3,a:.6,b:.5,ang:1.25,curl:.15,cup:.2,ruf:.04},PI/3),
   ...ring(9,{m:1,len:.56,wid:.13,a:.18,b:.05,ang:.2,curl:.5,cup:.3,ruf:.14,r0:.15}),...ring(6,{m:3,len:.34,wid:.018,a:.05,b:.05,ang:.12})],
 Thistle:()=>[...spiral(60,t=>({m:2,o:[0,0,-.85+.75*t],r0:.12+.3*sin(PI*min(1,.15+t*.75)),len:.24,wid:.075,a:.4,b:.7,ang:.55,curl:-.5,sh:.7+.4*t,fix:1})),
   ...spiral(110,t=>({o:[0,0,-.15],r0:.2*sqrt(t),len:.98-.25*t,wid:.022,a:.1,b:.3,ang:.75*sqrt(t),curl:.25*t,sh:.7+.45*t,tiny:1}))],
 Lavender:()=>[-.42,0,.42].flatMap((x,k)=>{const base=[0,0,-1],top=[x,(k-1)*.12,k===1?1:.72];return[rod(base,top,.018,2),...Array.from({length:40},(_,i)=>{const t=.42+.58*i/40,o=base.map((b,j)=>b+(top[j]-b)*t),a=i*GA;
   return sheet({o,d:unit([cos(a),sin(a),.75]),az:i,len:.15*(1.25-t*.6),wid:.05,a:.5,b:.35,ang:.1,cup:.5,ord:t*.7,sh:.7+.45*((i*3)%4)/3,fix:1})})]}),
 Gypsophila:()=>PUFF.flatMap(([x,y],i)=>{const o=[x,(i%5-2)*.22,-y],n=[x*.35,o[1]*.3,-.25];return[rod([0,0,-1],n,.012,2),rod(n,o,.01,2),...blossom(o,unit([x*.7,-.8,.3-y*.5]),7,.17,i/12*.6)]}),
 Blossom:()=>{const p=[[0,0,-1],[-.05,0,-.2],[.2,.1,.85],[.6,.12,.2],[-.55,-.1,.4]];return[rod(p[0],p[1],.05,6),rod(p[1],p[2],.034,6),rod([-.03,0,-.45],p[3],.028,6),rod(p[1],p[4],.028,6),
   ...[...BUDS,[.42,.45,.17],[-.4,.5,.16],[.05,-.6,.18]].flatMap(([x,y,z],i)=>blossom([x,-.1-.1*(i%3),-y],unit([x*.5,-.9,.2-y*.4]),5,z*1.2,i/10*.6))]},
 Eucalyptus:()=>[rod([0,0,-1],[0,0,1],.02,6,{curl:.12}),...Array.from({length:16},(_,i)=>{const t=i/15,a=(i&1)*PI+floor(i/2)*1.3;return sheet({o:[0,0,-.75+1.7*t],az:a,len:.44-.2*t,wid:.17-.08*t,a:.55,b:.35,ang:1-.25*t,curl:.25,cup:.15,ord:t*.7,sh:.8+.25*t,fix:1})})],
 Fern:()=>[rod([0,0,-1],[0,0,1],.018,2,{curl:.25}),...Array.from({length:44},(_,i)=>{const t=i/43,s=i&1?1:-1;return sheet({o:[0,.12*t*t,-.8+1.75*t],d:unit([s,-.15,.55]),az:PI/2,len:.66*sin(PI*min(1,.22+t*.76)),wid:.034,a:.35,b:.8,ang:.08,curl:-.3,cup:.1,ord:t*.7,sh:.75+.35*t,fix:1})})],
 Leaf:()=>[sheet({m:2,wid:.12,a:.55,b:.9,ang:.25,curl:.95,cup:.45,fix:1})],
 Loose:()=>[sheet({wid:.34,a:.6,b:.4,ang:1.2,curl:.6,cup:.3,fix:1})],
 Bow:()=>[-1,1].flatMap(q=>[sheet({d:unit([q*.42,-1,.1]),len:1.75,wid:.17,a:.04,b:.02,ang:.12*q,curl:.3,cup:.3,ruf:.05,sh:.72,fix:1}),sheet({d:unit([q,.38,.12]),len:1.35,wid:.44,a:.75,b:.3,ang:0,curl:.2,cup:.5,sh:.62,fix:1}),
   sheet({o:[0,0,.12],d:unit([q,.2,.3]),len:1.3,wid:.32,a:.75,b:.3,ang:0,curl:.3,cup:.7,sh:1.05,fix:1})]).concat(ring(8,{o:[0,0,.2],len:.3,wid:.2,a:.4,b:.3,ang:.5,curl:1.4,cup:.4,fix:1}))
};
// The last number: 1 is always open, -1 stays hidden inside a closed bud.
const packSheets=list=>Float32Array.from(list.flatMap(s=>[...s.o,s.az,...s.d,s.m,s.len,s.wid,s.a,s.b,s.ang,s.curl,s.cup,s.ruf,s.ord,s.sh,s.r0,s.fix?1:s.hide?-1:0]));

// Where a flower sits in space. The stage centre is (0,0,0) and x,y are in the same units as the flat drawing.
const MIDY=H*CH/2,VIEW=240,PIVOT=MIDY-NECK;
function place(f,i,n){const X=f.x-MX,Y=MIDY-f.y,grn=K[f.k].grn,rho=min(1,hypot(X,f.y-42)/40);return[X,Y,(grn?-5:15*sqrt(1-rho*rho)-3)+(n>1?i/(n-1)-.5:0)*9]}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function basis(z,roll=0){z=unit(z);const x=unit(cross([0,1,0],z)),y=cross(z,x),c=cos(roll),s=sin(roll);return[...x.map((v,i)=>v*c+y[i]*s),...x.map((v,i)=>-v*s+y[i]*c),...z]}
// For flowers seen from the side: z grows along the stem and -y stays turned to the viewer.
function upright(z,roll=0){z=unit(z);const y=unit([z[0]*z[2],z[1]*z[2],z[2]*z[2]-1]),x=cross(y,z),c=cos(roll),s=sin(roll);return[...x.map((v,i)=>v*c+y[i]*s),...x.map((v,i)=>-v*s+y[i]*c),...z]}
const isBud=f=>!K[f.k].side&&(f.o??1)<.6;
function facing(f,p){const bud=isBud(f),side=K[f.k].side||bud,a=f.a||0;let d=bud?unit([p[0]/30*.3,1,.35]):side?unit([p[0]*.95,p[1]-PIVOT+16,14]):unit([p[0]/34*.85,(p[1]-8)/30*.6,1]);
  if(side){const c=cos(a),s=sin(a);d=[d[0]*c+d[1]*s,d[1]*c-d[0]*s,d[2]];return upright(d,((f.x*7%1)-.5)*.6)}return basis(d,-a+(f.x*3.7%1.05))}
const turnOf=(turn,roll)=>{const c=cos(turn),s=sin(turn),C=cos(roll),D=sin(roll);return[c*C,c*D,-s,-D,C,0,s*C,s*D,c]}; // columns
const project=(p,G)=>{const q=[p[0],p[1]-PIVOT,p[2]],r=[0,1,2].map(i=>G[i]*q[0]+G[3+i]*q[1]+G[6+i]*q[2]);r[1]+=PIVOT;const w=(VIEW-r[2])/VIEW;return{x:MX+r[0]/w,y:MIDY-r[1]/w,z:r[2],k:1/w}};

// ---------- shaders ----------
const GLSL='#version 300 es\nprecision highp float;precision highp int;\n';
const VERT_COMMON=`uniform mat3 uG;uniform vec2 uScale;uniform float uPivot;out vec2 vUV;out vec3 vN,vP;flat out int vM;out float vShade;
void put(vec3 p,vec3 n){p.y-=uPivot;p=uG*p;p.y+=uPivot;vP=p;vN=uG*n;float w=(${VIEW}.-p.z)/${VIEW}.;gl_Position=vec4(p.xy*uScale,-p.z/140.*w,w);}
`;
const VERT_PETAL=GLSL+`layout(location=0)in vec2 aUV;layout(location=1)in vec4 iO;layout(location=2)in vec4 iD;layout(location=3)in vec4 iL;layout(location=4)in vec4 iA;layout(location=5)in vec4 iX;
uniform mat3 uM;uniform vec3 uAt;uniform float uSize,uOpen,uAnim,uTime,uSeed;${VERT_COMMON}
vec3 T,B,D;float al,k,cup,len,wid,nrm;
vec3 P(vec2 q){float u=q.x,v=clamp(q.y,0.,1.),th=al+k*v,K=abs(k)<.001?.001:k;
  float r=(cos(al)-cos(al+K*v))/K*len+iX.z,z=(sin(al+K*v)-sin(al))/K*len;
  float w=wid*pow(max(v,1e-4),iL.z)*pow(max(1.-v,1e-4),iL.w)*nrm;
  vec3 e=T*cos(iO.w)+B*sin(iO.w),s=B*cos(iO.w)-T*sin(iO.w),n=D*sin(th)-e*cos(th);
  float ruf=iA.w*v*v*len*(sin(u*5.+v*9.+iO.w*7.+uTime*.9)*abs(u)+.4*sin(v*13.+iO.w*3.));
  return iO.xyz+e*r+D*z+s*u*w+n*(cup*u*u*w+ruf);}
void main(){D=iD.xyz;T=normalize(cross(abs(D.y)<.9?vec3(0,1,0):vec3(1,0,0),D));B=cross(D,T);
  float g=clamp(uAnim*1.7-iX.x*.7,0.,1.);g=1.-pow(1.-g,3.);float op=iX.w>.5?1.:uOpen*g;
  al=mix(min(iA.x,.3),iA.x,op);k=mix(-min(iA.x,.3)*1.9,iA.y,op);cup=mix(max(.9,iA.z),iA.z,op);
  if(iX.w<.5)al+=.035*sin(uTime*1.25+iO.w*2.+uSeed);
  float in_=iX.w<-.5?smoothstep(.12,.45,op):1.;len=in_*iL.x*mix(iX.w>.5?0.:.45,1.,g);wid=in_*iL.y*mix(iX.w>.5?0.:.6,1.,g)*mix(.8,1.,op);
  float a=iL.z,b=iL.w;nrm=1./(pow(a/(a+b),a)*pow(b/(a+b),b));
  vec3 p=P(aUV);float s=aUV.x>0.?-1.:1.,y=aUV.y>.5?-1.:1.;vec3 du=(P(aUV+vec2(.04*s,0))-p)*s,dv=(P(aUV+vec2(0,.04*y))-p)*y;
  vec3 n=cross(du,dv);n=dot(n,n)>1e-14?normalize(n):D;vUV=aUV;vM=int(iD.w+.5);vShade=iX.y;put(uM*p*uSize+uAt,uM*n);}`;
const VERT_TUBE=GLSL+`layout(location=0)in vec2 aUV;uniform vec3 uA,uB,uC;uniform float uR,uFrom,uTo;uniform int uMat;${VERT_COMMON}
void main(){float t=mix(uFrom,uTo,aUV.y),a=aUV.x*3.14159265;vec3 p=mix(mix(uA,uB,t),mix(uB,uC,t),t),d=normalize(mix(uB-uA,uC-uB,t)+1e-5);
  vec3 x=normalize(cross(d,vec3(.01,.02,1))),y=cross(d,x),n=x*cos(a)+y*sin(a);vUV=aUV;vM=uMat;vShade=.85;put(p+n*uR,n);}`;
const VERT_BODY=GLSL+`layout(location=0)in vec2 aUV;layout(location=1)in vec3 aPos;layout(location=2)in vec3 aNor;${VERT_COMMON}
void main(){vUV=aUV;vM=0;vShade=1.;put(aPos,aNor);}`;
const LIGHT=`uniform float uLight;in vec2 vUV;in vec3 vN,vP;flat in int vM;in float vShade;out vec4 o;
const vec3 L=normalize(vec3(-.55,.75,.75));
`;
const FRAG_PETAL=GLSL+LIGHT+`uniform vec3 uC1,uC2,uGreen;uniform float uGhost,uSeed,uTime,uLit;
void main(){vec3 n=normalize(vN);float back=n.z<0.?1.:0.;if(back>.5)n=-n;float u=abs(vUV.x),v=vUV.y;
  vec3 c=vM==1?uC2:vM==2?uGreen:vM==3?vec3(1.,.78,.2):vM==4?vec3(.24,.1,.2):vM==6?vec3(.5,.31,.22):vM==7?vec3(1.,1.15,.75):uC1;
  bool pet=vM==0||vM==5;float vein=pow(abs(cos(vUV.x*(vM==2?9.:15.)*(1.-.35*v))),8.);
  float d=max(dot(n,L),0.),wrap=.14+1.02*pow(max(0.,dot(n,L)*.5+.5),1.7);
  vec3 h=normalize(L+vec3(0,0,1));float sp=pow(max(dot(n,h),0.),22.);
  float edge=smoothstep(.74,1.,max(u,smoothstep(.86,1.,v))),fres=pow(max(0.,1.-n.z),2.2);
  vec3 q=c*vShade*wrap*mix(1.,.72,back);
  if(pet){q*=mix(.5,1.08,smoothstep(0.,.6,v))*mix(.72,1.,smoothstep(0.,.3,abs(u-.16)));q=mix(q,q*.6,vein*.5);q=mix(q,mix(c,vec3(1),.35)*wrap,smoothstep(.16,.0,u)*.35*smoothstep(1.,.3,v));
    if(vM==5){q=mix(vec3(.82,.95,.62)*wrap,q,smoothstep(.04,.34,v));vec2 s=vec2(vUV.x*5.,v*17.);vec2 f=fract(s+vec2(floor(s.y)*.5,0))-.5;if(v>.16&&v<.62&&u<.75)q=mix(q,c*vec3(.45,.16,.25),smoothstep(.3,.16,length(f*vec2(.7,1.))));}
    q+=mix(c,vec3(1),.6)*(edge*.62+fres*.22)*(.5+.5*d);}
  else{q=mix(q,q*.7,vein*.3);q+=c*(edge*.3+fres*.25);}
  q+=sp*.22;q*=mix(.34,.88,smoothstep(-20.,22.,vP.z));
  float a=1.;if(vM==8){float run=pow(.5+.5*sin(v*9.-uTime*1.5+uSeed*2.4),6.);a=smoothstep(1.,.7,v)*(.35+.65*run);o=vec4(c*(.35+1.1*run)*smoothstep(1.,.75,v),a*.7);return;}
  if(uGhost>.5&&pet){float pulse=1.+.12*sin(uTime*.9+uSeed*1.7),heart=smoothstep(.42,0.,v),rib=smoothstep(.13,.0,u)*smoothstep(1.,.35,v);
    vec3 pale=mix(c,vec3(1.,.95,.88),.78);a=clamp(.36+edge*.6+fres*.4+vein*.16+heart*.45+rib*.2,0.,1.);
    q=mix(c*c,c,.35+.65*d)*(.42+.5*d+.2*vein)+pale*(edge*.95+fres*.32+rib*.24)*pulse+mix(vec3(.86,1.,.7),pale,.5)*heart*.55*pulse+sp*.25;
    if(vM==5)q=mix(q,c*.35,smoothstep(.2,.1,length((fract(vec2(vUV.x*5.,v*17.)+vec2(floor(v*17.)*.5,0))-.5)*vec2(.7,1.)))*step(.16,v)*step(v,.55)*step(u,.7)*.6);q*=mix(.55,1.,smoothstep(-20.,16.,vP.z));}
  if(pet&&uLit<1.){float f=uLit*1.45;q=q*mix(.22,1.,smoothstep(f,f-.3,v))+mix(c,vec3(1),.7)*exp(-pow((v-f)/.07,2.))*.9;} // light climbs the petal as it opens
  o=vec4(q*a,a);}`;
const FRAG_BODY=GLSL+LIGHT+`uniform vec3 uC1,uC2;uniform sampler2D uPat;uniform int uKind;uniform float uTime;
void main(){vec3 n=normalize(vN);float in_=n.z<0.?1.:0.;if(in_>.5)n=-n;float d=max(dot(n,L),0.),fres=pow(max(0.,1.-n.z),2.);vec3 h=normalize(L+vec3(0,0,1));
  float pt=texture(uPat,vec2(vUV.x*.5+.5,vUV.y)).r;vec3 c=mix(uC1,uC2,smoothstep(.35,.65,pt));float sp=pow(max(dot(n,h),0.),uKind==1?60.:34.);
  if(uKind==1){float t=vUV.y;float a=clamp(.05+fres*.75+sp,0.,1.);vec3 q=mix(c,vec3(1),.35)*(.4+fres*.6)+sp;
    float s=.27+.008*sin(vUV.x*18.+uTime*2.4);if(t>s){a=max(a,.2);q+=vec3(.15,.45,.6)*.55;}if(abs(t-s)<.012){a=.75;q=vec3(.8,.97,1.);}
    if(pt>.5){a=max(a,.6);q=c*(.45+.7*d)+fres*.2;}if(t<.035||t>.965){a=.85;q=mix(c,vec3(1),.5)*(.5+.5*d);}if(in_>.5)a*=.45;o=vec4(q*a,a);return;}
  float w=.26+.85*d;vec3 q;
  if(uKind==2){float r=floor(vUV.y*15.),s=sin((vUV.x*20.+r)*3.14159);w*=.68+.4*abs(s);w*=.55+.45*sin(fract(vUV.y*15.)*3.14159);sp*=.2;}
  if(uKind==3){sp*=.15;w=.36+.72*d;w*=mix(1.,.62,in_);}
  q=c*w+sp*.65+mix(c,vec3(1),.5)*fres*.28;if(in_>.5&&uKind!=3)q*=.18;q*=mix(.55,1.05,smoothstep(-24.,18.,vP.z));o=vec4(q,1.);}`;
const VERT_FULL=GLSL+`layout(location=0)in vec2 aUV;out vec2 q;void main(){q=vec2(aUV.x,aUV.y*2.-1.);gl_Position=vec4(q,0.,1.);}`;
const NOISE=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
const FRAG_SMOKE=GLSL+NOISE+`in vec2 q;out vec4 o;uniform vec2 uHalf,uFocus;uniform float uTime,uSmoke,uFront;uniform vec3 uTint;
float stars(vec2 p,float n,float seed,float many){vec2 g=p*n,i=floor(g),f=fract(g)-.5;float r=hs(i+seed);if(r<1.-many)return 0.;vec2 e=f-(vec2(hs(i+seed+1.3),hs(i+seed+9.1))-.5)*.5;
  float tw=pow(.5+.5*sin(uTime*(.7+r)+r*90.),3.);return(exp(-abs(e.x)*46.)*exp(-abs(e.y)*7.)+exp(-abs(e.y)*46.)*exp(-abs(e.x)*9.))*tw;}
void main(){vec2 p=q*uHalf/42.;float t=uTime*.05;vec3 c=vec3(0);
  if(uFront>.5){c+=vec3(1.,.97,.95)*stars(p+3.1,3.1,21.,.13)*1.3; // glitter: single specks that drift up
    vec2 g=(p+vec2(.06*sin(uTime*.4+p.y*3.),-uTime*.035))*13.,i=floor(g),f=fract(g)-.5;float r=hs(i+5.5);if(r>.93){vec2 e=f-(vec2(hs(i+2.),hs(i+7.))-.5)*.7;c+=mix(vec3(1.,.9,.75),uTint,r*8.-7.4)*exp(-dot(e,e)*60.)*pow(.5+.5*sin(uTime*(1.+2.*hs(i))+r*200.),2.)*.75;}
    o=vec4(c,0.);return;}
  if(uSmoke>.5){vec2 b=p-uFocus/42.;vec2 w=vec2(fb(p*.9+vec2(0,-t)),fb(p*.9+vec2(5.2,t*.7)));vec2 z=vec2(fb(p*1.2+w*2.6+vec2(1.7,-t*1.2)),fb(p*1.2+w*2.6+vec2(8.3,t)));float n=fb(p*1.1+z*2.8);
    float near=exp(-dot(b,b)*.55)+.35*smoothstep(-.6,1.4,p.y),veil=smoothstep(.3,.66,n);
    float curl=pow(1.-abs(2.*fract(n*3.2+w.x)-1.),9.),fade=smoothstep(2.1,.5,length(p*vec2(.85,.75)));
    vec3 hue=mix(vec3(.78,.4,.27),uTint,smoothstep(.3,.65,z.x));c+=hue*(veil*.2+veil*veil*.5+curl*.5*smoothstep(.3,.55,n))*near*fade;}
  c+=mix(vec3(1),uTint,.3)*stars(p,4.2,3.7,.2)*1.5;o=vec4(c,0.);}`;
const FRAG_BLUR=GLSL+`in vec2 q;out vec4 o;uniform sampler2D uTex;uniform vec2 uStep;void main(){vec2 p=q*.5+.5;vec4 s=vec4(0);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)/11.);s+=texture(uTex,p+uStep*float(i))*k;w+=k;}o=s/w;}`;
const FRAG_COPY=GLSL+`in vec2 q;out vec4 o;uniform sampler2D uTex;void main(){o=texture(uTex,q*.5+.5);}`;
const GLYPHS=" .,:;~+=i1cxoaXZ#%8B@",INK_FLOOR=.045;
const FRAG_ASCII=GLSL+`in vec2 q;out vec4 o;uniform sampler2D uCells,uGlow,uFont;uniform vec2 uCell;uniform ivec2 uGrid;uniform vec3 uBg;uniform float uLight;
void main(){vec2 px=gl_FragCoord.xy;ivec2 i=min(ivec2(px/uCell),uGrid-1);vec4 s=texelFetch(uCells,i,0);vec3 c=s.rgb;float l=max(max(c.r,c.g),c.b),N=${GLYPHS.length}.;
  float lum=uLight>.5?s.a*mix(1.,.45,dot(c,vec3(.3,.59,.11))):l;
  float g=lum<${INK_FLOOR}?0.:clamp(floor(pow(clamp(lum,0.,1.),.8)*N),1.,N-1.);
  vec2 f=fract(px/uCell);float m=texture(uFont,vec2((g+f.x)/N,f.y)).r;
  if(uLight>.5){vec3 fill=c/max(l,.02)*mix(.62,1.,l);o=vec4(mix(mix(uBg,fill,s.a*.72),fill*.42,m*s.a),1.);return;}
  vec3 hot=c*(1.12/pow(max(l,.05),.2));vec3 glow=texture(uGlow,q*.5+.5).rgb;
  o=vec4(uBg+hot*m+c*.2+glow*glow*.45+glow*.12,1.);}`;

// ---------- renderer ----------
const THREADS=[[.76,.88,.2],[1,.93,.74],[1,.72,.42],[1,.42,.16]]; // moss, cream, caramel, rust
const CHARS={Fine:225,Medium:150,Large:92};
function rgb(c){const h=c[0]/360,s=c[1]/100,l=clamp((52+c[2])/100,.1,.92),a=s*min(l,1-l),f=n=>{const k=(n+h*12)%12;return l-a*max(-1,min(k-3,9-k,1))};return[f(0),f(8),f(4)].map(v=>v**1.25)}
function Studio(cv){
  const gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)return null;
  let P,mesh,shapes,body,bodyKey,T,cell=[4,7],size=[0,0],cols=0,rows=0,css=[1,1],lost=false,last;
  const program=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));const at={};
    return{use(){gl.useProgram(p);return this},set(n,...v){const u=n in at?at[n]:at[n]=gl.getUniformLocation(p,n);if(u===null)return this;const a=v[0];if(n==='uG'||n==='uM')gl.uniformMatrix3fv(u,false,a);else if(Array.isArray(a))gl['uniform'+a.length+'fv'](u,a);else if(v.length===2)gl.uniform2f(u,...v);else gl.uniform1f(u,a);return this},
      int(n,...v){const u=gl.getUniformLocation(p,n);gl['uniform'+v.length+'i'](u,...v);return this}}};
  const buffer=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
  const patch=(nu,nv)=>{const v=[],x=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)v.push(i/nu*2-1,j/nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;x.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}return{v:buffer(new Float32Array(v)),x:buffer(new Uint16Array(x),gl.ELEMENT_ARRAY_BUFFER),n:x.length}};
  const vao=(m,inst)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    if(inst){buffer(inst);for(let i=0;i<5;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(i+1,1)}}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.x);gl.bindVertexArray(null);return{a,n:m.n,count:inst?inst.length/20:0}};
  const texture=(w,h,filter,data=null,fmt=gl.RGBA8,f=gl.RGBA)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,fmt,w,h,0,f,gl.UNSIGNED_BYTE,data);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  const target=(w,h,filter,depth)=>{const t=texture(w,h,filter),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let r;
    if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{t,f,r,w,h}};
  const drop=t=>{if(!t)return;gl.deleteTexture(t.t);gl.deleteFramebuffer(t.f);if(t.r)gl.deleteRenderbuffer(t.r)};
  function init(){P={petal:program(VERT_PETAL,FRAG_PETAL),tube:program(VERT_TUBE,FRAG_PETAL),body:program(VERT_BODY,FRAG_BODY),smoke:program(VERT_FULL,FRAG_SMOKE),blur:program(VERT_FULL,FRAG_BLUR),copy:program(VERT_FULL,FRAG_COPY),ascii:program(VERT_FULL,FRAG_ASCII)};
    const big=patch(8,14),tiny=patch(2,3);mesh={full:vao(patch(1,1)),tube:vao(patch(8,18))};shapes={};
    for(const k in SHAPES){const l=SHAPES[k]();shapes[k]=[[big,l.filter(s=>!s.tiny)],[tiny,l.filter(s=>s.tiny)]].filter(x=>x[1].length).map(([m,s])=>vao(m,packSheets(s)))}
    body=null;bodyKey='';T=null;size=[0,0]}
  // Solids of revolution: vases, and the pleated paper cone.
  function makeBody(S){const key=[S.wrap,S.vase,S.pat].join();if(key===bodyKey)return;bodyKey=key;if(body){body.parts.forEach(p=>{gl.deleteVertexArray(p.a);p.b.forEach(b=>gl.deleteBuffer(b))});gl.deleteTexture(body.pat)}body=null;
    const vase=S.wrap==='Vase',paper=PAPER.includes(S.wrap);if(!vase&&!paper)return;
    const revolve=(nt,at)=>{const na=72,pos=[],uv=[],nor=[],x=[];for(let j=0;j<=nt;j++)for(let i=0;i<=na;i++){const u=i/na*2-1,t=j/nt,p=at(u,t),a=at(u+.004,t),b=at(u,min(1,t+.004)),b0=at(u,max(0,t-.004));
        pos.push(...p);uv.push(u,t);nor.push(...unit(cross(b.map((v,k)=>v-b0[k]),a.map((v,k)=>v-p[k]))))}
      for(let j=0;j<nt;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i;x.push(a,a+1,a+na+1,a+1,a+na+2,a+na+1)}
      const a=gl.createVertexArray();gl.bindVertexArray(a);const b=[[uv,2],[pos,3],[nor,3]].map(([d,n],l)=>{const q=buffer(new Float32Array(d));gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0);return q});b.push(buffer(new Uint16Array(x),gl.ELEMENT_ARRAY_BUFFER));gl.bindVertexArray(null);return{a,b,n:x.length}};
    const pw=512,ph=128,tex=new Uint8Array(pw*ph);let parts;
    if(vase){const V=VASES[S.vase];parts=[revolve(44,(u,t)=>{const r=profile(V.p,t),a=u*PI;return[r*sin(a),MIDY-VASE_TOP-t*VASE_H,r*cos(a)]})];
      for(let j=0;j<ph;j++)for(let i=0;i<pw;i++)tex[j*pw+i]=patterned(S.pat,(i+.5)/pw*2-1,VASE_TOP+(j+.5)/ph*VASE_H,(j+.5)/ph)?255:0}
    else{const pleat=a=>1+.055*cos(a*11)+.03*cos(a*5+1);
      parts=[revolve(26,(u,t)=>{const a=u*PI,front=.5+.5*cos(a),top=47+15*front**1.5+2.2*cos(a*9),y=top+(NECK-top)*t,r=(5.5+(NECK-y)*.8)*pleat(a);return[r*sin(a),MIDY-y,r*cos(a)*.9]}),
        revolve(18,(u,t)=>{const a=u*PI,y=NECK+t*(22+1.4*cos(a*11)),r=(5.5+(y-NECK)*.58)*(1+t*.09*cos(a*11));return[r*sin(a),MIDY-y,r*cos(a)]})];
      for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const u=i/pw,v=j/ph;let on=false;if(S.wrap==='Dots'){const J=floor(v*9),X=(u*26+(J&1)*.5)%1-.5,Y=v*9%1-.5;on=hypot(X,Y)<.24}if(S.wrap==='Stripes')on=floor(u*36)&1;
        if(S.wrap==='Newsprint'){const J=floor(v*20);on=v*20%1<.55&&floor(u*18)%1===0&&(u*9%1)<.92&&rnd(floor(u*150),J)>.28}tex[j*pw+i]=on?255:0}}
    body={parts,pat:texture(pw,ph,gl.LINEAR,tex,gl.R8,gl.RED),kind:paper?3:VASES[S.vase].glass?1:VASES[S.vase].woven?2:0}}
  function font(){const c=document.createElement('canvas'),n=GLYPHS.length;c.width=cell[0]*n;c.height=cell[1];const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.font=`600 ${cell[0]*1.72}px "Azeret Mono",Menlo,Consolas,monospace`;x.textAlign='center';x.textBaseline='middle';
    for(let i=0;i<n;i++){x.save();x.beginPath();x.rect(i*cell[0],0,cell[0],cell[1]);x.clip();x.fillText(GLYPHS[i],(i+.5)*cell[0],cell[1]*.54);x.restore()}
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
  let fontTex;
  // w,h in CSS pixels, d device pixels per CSS pixel. The bouquet's own frame is fitted in the middle.
  function resize(w,h,d,chars){css=[w,h];const k=min(w/W,h/(H*CH)),cw=max(3,round(max(chars==='Fine'?1.7:2.2,k*W/CHARS[chars])*d));cell=[cw,round(cw*1.62)];cols=max(8,Math.ceil(w*d/cell[0]));rows=max(8,Math.ceil(h*d/cell[1]));
    cv.width=round(w*d);cv.height=round(h*d);size=[cv.width,cv.height];if(T)Object.values(T).forEach(drop);if(fontTex)gl.deleteTexture(fontTex);
    T={scene:target(cols*2,rows*2,gl.LINEAR,true),cells:target(cols,rows,gl.NEAREST),a:target(max(1,cols>>1),max(1,rows>>1),gl.LINEAR),b:target(max(1,cols>>1),max(1,rows>>1),gl.LINEAR)};fontTex=font();return k}
  const full=(p,to,tex)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:size[0],to?to.h:size[1]);if(tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);p.int('uTex',0)}gl.bindVertexArray(mesh.full.a);gl.drawElements(gl.TRIANGLES,mesh.full.n,gl.UNSIGNED_SHORT,0)};
  function render(S,o={}){if(lost||!T)return;last=[S,o];const{time=0,life,turn=0,roll=0,plain}=o,light=isLight(S.bg);makeBody(S);
    // the grid covers slightly more than the canvas, so scale from the grid
    const gw=cols*cell[0],gh=rows*cell[1],dpx=size[0]/css[0],k=min(css[0]/W,css[1]/(H*CH))*dpx,scale=[2*k/gw,2*k/gh],G=turnOf(turn,roll),ghost=S.look==='Ethereal'?1:0;
    gl.bindFramebuffer(gl.FRAMEBUFFER,T.scene.f);gl.viewport(0,0,T.scene.w,T.scene.h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    const lead=S.f.find(f=>!K[f.k].grn),tint=rgb(lead?COL[lead.c]:COL.Pink).map(v=>.35+v*.6);
    let haze;if(!light&&!plain){const F=S.f.filter(f=>!K[f.k].grn),mean=k=>F.length?F.reduce((a,f)=>a+f[k],0)/F.length:k==='x'?MX:42;haze=()=>P.smoke.use().set('uHalf',gw/k/2,gh/k/2).set('uFocus',mean('x')-MX,MIDY-mean('y')).set('uTime',time+20).set('uSmoke',S.smoke?1:0).set('uTint',tint);haze().set('uFront',0);full(P.smoke,T.scene)}
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    // shift so the bouquet stays centred on the canvas, not on the slightly larger grid (y is measured from the bottom)
    const common=p=>p.use().set('uG',G).set('uScale',scale).set('uPivot',PIVOT);
    const green=rgb([122,46,-8]);common(P.petal).set('uGreen',green).set('uTime',time);common(P.tube).set('uGreen',green).set('uTime',time).set('uGhost',0).set('uLit',1);
    const tube=(a,b,c,r,m,from=0,to=1,col)=>{P.tube.use().set('uA',a).set('uB',b).set('uC',c).set('uR',r).set('uFrom',from).set('uTo',to).int('uMat',m);if(col)P.tube.set('uC1',col);gl.bindVertexArray(mesh.tube.a);gl.drawElements(gl.TRIANGLES,mesh.tube.n,gl.UNSIGNED_SHORT,0)};
    const shape=(k,at,M,s,c1,c2,op,an,seed,g=0)=>{P.petal.use().set('uM',M).set('uAt',at).set('uSize',s).set('uC1',c1).set('uC2',c2).set('uOpen',op).set('uAnim',an).set('uSeed',seed).set('uGhost',g).set('uLit',an);for(const v of shapes[k]){gl.bindVertexArray(v.a);gl.drawElementsInstanced(gl.TRIANGLES,v.n,gl.UNSIGNED_SHORT,0,v.count)}};
    const V=S.wrap==='Vase'&&VASES[S.vase],n=S.f.length,jobs=[];
    S.f.forEach((f,i)=>{const l=life?life(f,i):{stem:1,open:1};if(!l.stem)return;const p=o.solo?[0,0,9]:place(f,i,n),sw=time?sin(time*1.1+i*1.7)*.8+sin(time*.63+i)*.7:0;p[0]+=sw*(p[1]-PIVOT)/55;p[1]+=time?cos(time*.9+i)*.35:0;
     
      const s=K[f.k].r*f.s*(f.k==='Tulip'?1.4:K[f.k].side?1.18:1.08),M=o.solo?(K[f.k].side?upright([.12,1,.3],.2):basis([-.25,.3,1],.3)):facing(f,p),ax=M.slice(6),root=[(i%7-3)*.8,PIVOT-2,(i%3-1)*1.6],tail=K[f.k].side?.95:isBud(f)?.5:.12,end=p.map((v,j)=>v-ax[j]*s*tail),mid=[root[0]+(end[0]-root[0])*.22,PIVOT+(end[1]-PIVOT)*.62,root[2]+(end[2]-root[2])*.5-3];
      const wood=f.k==='Blossom'||f.k==='Eucalyptus'?6:2,at=t=>root.map((v,j)=>(v*(1-t)+mid[j]*t)*(1-t)+(mid[j]*(1-t)+end[j]*t)*t);
      if(!o.solo){tube(root,mid,end,K[f.k].grn?.42:.62,wood,0,l.stem);
      if(V?.glass||S.wrap==='Just ribbon'||S.wrap==='Stems only'){const deep=V?(S.vase==='Goblet'?10:22):S.wrap==='Stems only'?46:23+(i*3%5);tube(root,[root[0]*.5,PIVOT-deep*.5,root[2]*.5],[root[0]*.4-(p[0]*(V?.1:S.wrap==='Stems only'?.05:.32)),PIVOT-deep,root[2]-1],.6,wood)}
      if(!K[f.k].grn&&l.stem>.45)for(const q of[0,1]){const t=.3+.24*q+(i%3)*.05,z=clamp((l.stem-.45)*3-q*.4),a=i*GA+q*2.6;if(z>0)shape('Leaf',at(t),basis(unit([cos(a)*.75,.62,sin(a)*.55+.25])),(19-5*q)*ease(z),green,green,1,1,i)}}
      if(S.threads&&!light&&!plain&&!K[f.k].grn&&i<14)for(let q=0;q<(n<6?5:2);q++){const a=rnd(i,q)-.5,b=rnd(q+9,i),c=THREADS[(i+q)%4],h=.5+.45*b,A=[a*7,PIVOT-(V||PAPER.includes(S.wrap)?4:S.wrap==='Stems only'?44:20+8*b),3],C=[p[0]*h+a*34,PIVOT+(p[1]-PIVOT)*(h+.12)+a*8,p[2]*.6+6*b],B=[A[0]+(C[0]-A[0])*.1-a*26,PIVOT+(C[1]-PIVOT)*(.75+.3*b),10*b];
        P.tube.use().set('uSeed',i*3+q);tube(A,B,C,.2,8,0,l.stem,c)}
      if(l.stem>.35)jobs.push({f,i,p:l.stem<1?at(l.stem):isBud(f)&&!o.solo?p.map((v,j)=>v-ax[j]*s*.45):p,s:s*(K[f.k].grn?1:.5+.5*ease(l.open*1.5))*(l.stem<1?ease((l.stem-.35)*1.6):1),M,open:l.open})});
    jobs.sort((a,b)=>a.p[2]-b.p[2]);
    const bodies=()=>{if(!body)return;common(P.body).set('uC1',rgb(COL[S.wc])).set('uC2',rgb(COL[S.rc])).set('uTime',time).int('uKind',body.kind);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,body.pat);P.body.int('uPat',0);for(const b of body.parts){gl.bindVertexArray(b.a);gl.drawElements(gl.TRIANGLES,b.n,gl.UNSIGNED_SHORT,0)}};
    if(body&&body.kind!==1)bodies();
    if(V?.handles){const[a,b,w,one]=V.handles;for(const s of one?[1]:[-1,1]){const A=[s*(profile(V.p,a)-.4),MIDY-VASE_TOP-a*VASE_H,0],C=[s*(profile(V.p,b)-.4),MIDY-VASE_TOP-b*VASE_H,0];tube(A,[s*(max(profile(V.p,a),profile(V.p,b))+w*1.5),A[1]+5,0],C,1.25,0,0,1,rgb(COL[S.wc]))}}
    const draw=j=>{const o=j.f.o??1,grn=K[j.f.k].grn,def=K[j.f.k].c1;gl.depthMask(!(ghost&&!grn));shape(j.f.k,j.p,j.M,j.s*(grn?1:.72+.28*o),rgb(COL[j.f.c]),rgb(COL[j.f.c2]||(j.f.k==='Lily'?[16,85,-8]:def||COL.Lemon)),grn?1:clamp(clamp((o-.3)/.7)**1.6+(time?.025*sin(time*.8+j.i):0)),j.open,j.i,ghost);gl.depthMask(true)};
    jobs.filter(j=>K[j.f.k].grn).forEach(draw);jobs.filter(j=>!K[j.f.k].grn).forEach(draw);
    if(!V&&!o.solo&&S.wrap!=='Stems only')shape('Bow',[0,PIVOT-1,7],basis([0,.12,1]),11,rgb(COL[S.rc]),rgb(COL[S.rc]),1,1,0),tube([-6.4,PIVOT-1,2],[0,PIVOT-2.5,11],[6.4,PIVOT-1,2],1.7,0,0,1,rgb(COL[S.rc]));
    if(time&&!plain&&!life){const F=S.f.filter(f=>!K[f.k].grn);if(F.length)for(let i=0;i<6;i++){const q=time/12+i*.19,c=floor(q),u=q-c,f=F[floor(rnd(c,i)*F.length)],z=min(1,u*8,(1-u)*8);
      shape('Loose',[f.x-MX+(rnd(i,c)-.5)*90*u+sin(u*9+i)*5,MIDY-f.y-u*(104-f.y),21+8*rnd(c+3,i)],basis(unit([sin(q*9),cos(q*7),.6+sin(q*5)]),q*8),4.2*z,rgb(COL[f.c]),rgb(COL[f.c]),1,1,i,ghost)}}
    if(body?.kind===1)bodies();
    gl.disable(gl.DEPTH_TEST);if(haze&&S.threads){gl.blendFunc(gl.ONE,gl.ONE);haze().set('uFront',1);full(P.smoke,T.scene)}gl.disable(gl.BLEND);
    P.copy.use();full(P.copy,T.cells,T.scene.t);full(P.copy,T.a,T.scene.t);
    for(let i=0;i<2;i++){const z=i?2.6:1;P.blur.use().set('uStep',z/T.a.w,0);full(P.blur,T.b,T.a.t);P.blur.set('uStep',0,z/T.a.h);full(P.blur,T.a,T.b.t)}
    const bg=BG[S.bg].slice(1).match(/../g).map(h=>parseInt(h,16)/255);
    P.ascii.use().set('uCell',cell).set('uBg',bg).set('uLight',light?1:0).int('uGrid',cols,rows).int('uCells',0).int('uGlow',1).int('uFont',2);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,fontTex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T.a.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.cells.t);full(P.ascii,null)}
  // The grid as rows of [character, color], without smoke.
  function read(S,o){render(S,{...o,plain:true,time:0});const px=new Uint8Array(cols*rows*4),light=isLight(S.bg),N=GLYPHS.length,out=[];gl.bindFramebuffer(gl.FRAMEBUFFER,T.cells.f);gl.readPixels(0,0,cols,rows,gl.RGBA,gl.UNSIGNED_BYTE,px);
    for(let j=rows-1;j>=0;j--){const r=[];for(let i=0;i<cols;i++){const[a,b,c,z]=px.subarray((j*cols+i)*4,(j*cols+i)*4+4),l=max(a,b,c)/255,v=light?z/255*(1-.55*(a*.3+b*.59+c*.11)/255):l;if(v<INK_FLOOR||z<40){r.push([' ',''])}else{const k=light?.62:1.12/max(l,.05)**.2,q=x=>min(255,round(x*k/24)*24);r.push([GLYPHS[clamp(floor(clamp(v)**.8*N),1,N-1)],`rgb(${q(a)},${q(b)},${q(c)})`])}}out.push(r)}return out}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  cv.addEventListener('webglcontextrestored',()=>{lost=false;fontTex=null;init();api.onrestore?.()});
  const api={resize,render,read,grid:()=>[cols,rows],onrestore:null,refont(){if(!T)return;gl.deleteTexture(fontTex);fontTex=font()}};
  try{init()}catch(e){console.error(e);return null}return api}
