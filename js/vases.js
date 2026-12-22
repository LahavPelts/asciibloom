// Vase shapes and patterns. A profile lists [height from 0 (rim) to 1 (foot), half width]; the outline is smooth between them.
const VASE_TOP=71,VASE_H=33;
const VASES={
 Round:{p:[[0,10],[.1,8],[.55,19.5],[.92,12],[1,12]]},
 Tall:{p:[[0,11],[.08,9],[.3,12],[.7,9.5],[.93,8],[1,10]]},
 Urn:{p:[[0,12],[.07,12],[.14,8],[.42,17],[.78,6],[.88,5],[.94,10],[1,11]],handles:[.1,.46,6]},
 Pitcher:{p:[[0,10],[.1,9],[.25,8],[.62,15.5],[.94,11],[1,12]],handles:[.1,.62,8,1]},
 'Ginger jar':{p:[[0,8.5],[.09,8],[.14,11],[.32,18],[.6,15.5],[.93,9.5],[1,11]]},
 'Glass jar':{p:[[0,11],[.09,11],[.13,10],[.2,14],[.95,14],[1,12.5]],glass:1},
 Goblet:{p:[[0,14],[.3,15.5],[.55,10],[.66,3],[.86,2.6],[.93,9],[1,11.5]],glass:1},
 Basket:{p:[[0,17],[.1,16.5],[.6,14],[1,11.5]],woven:1}
};
const PATTERNS=['Plain','Bands','Dots','Zigzag','Blossoms','Scales'];
function profile(p,t){let i=1;while(i<p.length-1&&p[i][0]<t)i++;const[a,h]=p[i-1],[b,k]=p[i],u=(1-cos(PI*clamp((t-a)/(b-a))))/2;return h+(k-h)*u}
// Second color at this spot of the vase? u goes around the body, y is height in units.
function patterned(pat,u,y,t){
  if(pat==='Plain'||t<.1||t>.95)return false;
  if(pat==='Bands')return floor(y/2.6)%3===0;
  if(pat==='Dots'){const j=floor(y/5),X=((u*7+(j&1)*.5)%1+1)%1-.5;return hypot(X*5,y%5-2.5)<1.55}
  if(pat==='Zigzag')return abs(((y+abs(((u*6)%1+1)%1-.5)*7)%8)-4)<1.3;
  if(pat==='Blossoms'){const j=floor(y/8.5),X=(((u*4+(j&1)*.5)%1+1)%1-.5)*8.5,Y=y%8.5-4.25,R=hypot(X,Y);return R<.8?false:R<2.2+1.5*abs(cos(atan2(Y,X)*2.5))}
  const j=floor(y/3.6),X=(((u*7+(j&1)*.5)%1+1)%1-.5)*4.6,Y=y%3.6;return abs(hypot(X,Y)-2.5)<.55}
// Everything behind the stems: the dark mouth, and water in glass.
function vaseBack(x,y,V,time){const t=(y-VASE_TOP)/VASE_H,X=x-MX,h0=V.p[0][1];
  if(ell(X,y,0,VASE_TOP,h0,2.3)<1)return[1,.12,0];
  if(!V.glass||t<.05||t>(V.p.length>6?.58:.95))return;const h=profile(V.p,t)-.8;if(abs(X)>h)return;
  const top=.27+.012*sin(X*.7+time*2.4);if(t<top)return;if(t<top+.05)return[3,.95,2];
  return cos(X*.9+sin(y*.7+time*1.3)*1.4)*cos(y*.8-time*.6)>.45?[4,.35,2]:undefined}
function vaseFront(x,y,V,pat,time){const t=(y-VASE_TOP)/VASE_H,X=x-MX;
  if(t<0||t>1){const d=ell(X,y,0,VASE_TOP,V.p[0][1],2.3);return t<0&&d<1&&d>.8?[2,.95,0]:undefined}
  const h=profile(V.p,t),d=X/h;
  if(abs(d)<=1){
    if(t<.07&&ell(X,y,0,VASE_TOP,V.p[0][1],2.3)<.8)return; // the opening shows the stems going in
    const u=Math.asin(clamp(d,-1,1))/PI,glint=.5+.5*cos(time*.7+t*2);
    if(V.glass){const solid=V.p.length>6&&t>.6;
      if(abs(d)>1-1.3/h||t<.09||t>.95||solid)return[5,.75-.35*d+(solid?.1*cos(X):0),0];
      if(abs(d+.62)<.07&&t>.16&&t<.5)return[6,.8+.2*glint,3];if(abs(d-.7)<.04&&t>.2)return[7,.6,3];
      return patterned(pat,u,y,t)&&t<.95?[8,.7-.3*d,1]:undefined}
    if(V.woven){if(t<.12)return[9+floor((X+y*1.4)/2.4+20),.8-.3*d,1];const j=floor(y/2.3),i=floor((u*18+40)+(j&1)*.5);
      return[i*50+j,.82-.4*abs(d+.25)+.22*cos((u*18+(j&1)*.5)*2*PI)*.6,patterned(pat,u,y,t)?1:0]}
    let v=.8-.55*abs(d+.35)**1.2+(d>.86?.14:0)-.1*t;            // light from the left, a little bounce on the right
    if(abs(d+.48)<.075&&t>.16&&t<.72)v=.95+.05*glint;            // glossy streak
    if(ENV.hi&&abs(d+.3)<.03&&t>.3&&t<.5)v=.95;
    const on=patterned(pat,u,y,t);return[on?12:t<.07?10:t>.94?11:9,on?v+.06:v,on?1:0]}
  if(V.handles){const[a,b,w,one]=V.handles,s=X>0?1:-1;if(one&&s<0)return;const ya=VASE_TOP+a*VASE_H,yb=VASE_TOP+b*VASE_H,cy=(ya+yb)/2,ry=(yb-ya)/2,hx=min(profile(V.p,a),profile(V.p,b));
    const R=ell(abs(X),y,hx,cy,w+4,ry+1);if(R<1&&R>.68&&abs(X)>hx-1)return[20+s,.85-.5*abs(R-.84)*4-(s>0?.15:0),0]}}
