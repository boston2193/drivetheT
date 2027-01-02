import{CHOP}from'./wind.js';import{BARE,TWIG,SNOW,thin}from './snow.js';
import * as T from 'three';import{BRT}from'./branch.js';
import{Builder,M,rng}from './geo.js';
import{leafTexture,waterNormals}from './textures.js';import{SEASON,leafy}from'./season.js';
import{brickSurface}from './bricks.js';
import{Water}from 'three/addons/objects/Water.js';
export const GROUND=2.2,RLX=[[1050,3560],[2350,3560],[2350,5400],[1050,5400]],ASHLAND=[[100,5400],[2350,5400],[2350,9000],[100,9000]]/* from there on js/ash */;
const LAT0=42.3614,LON0=-71.0755,KX=111320*Math.cos(LAT0*Math.PI/180),KY=110950;
export const geo=(la,lo)=>[(lo-LON0)*KX,-(la-LAT0)*KY];
const hc=geo(42.3583,-71.0663);
export const hill=(x,z)=>24*Math.exp(-((x-hc[0])**2+(z-hc[1])**2)/(2*190*190));
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(a[i],a[i+1]));return o};

export function facadeMaterial(U){
  const m=new T.MeshStandardMaterial({roughness:.9});
  const br=brickSurface();
  m.onBeforeCompile=s=>{
    s.uniforms.uLit=U.lit;s.uniforms.uBr={value:br.map};s.uniforms.uBn={value:br.normalMap};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aB;attribute vec2 aW;flat varying vec4 vB;varying vec2 vW;/* flat: blended across the wall, the building's number came out a hair different from dot to dot, and its lit windows flickered on and off */`).replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aB;vW=aW;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uLit;uniform sampler2D uBr,uBn;flat varying vec4 vB;varying vec2 vW;
float gBr;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float pI(float x,float a,float b){return floor(x)*(b-a)+clamp(fract(x)-a,0.,b-a);}
float pulse(float x,float a,float b,float w){w=max(w,1e-3);return(pI(x+.5*w,a,b)-pI(x-.5*w,a,b))/w;}
float gRough,gMetal,gWin;vec3 gEmit;vec2 gTilt;`)
    .replace('#include <color_fragment>',`
{ float st=floor(vB.x+.5);bool GL=st>2.5&&st<3.5||st>4.5&&st<5.5;float sd=vB.y,H=vB.z;gRough=.9;gMetal=0.;gEmit=vec3(0);gWin=0.;gTilt=vec2(0);gBr=0.;
  vec3 wall;vec2 cell;vec4 win;float r2=fract(sd*17.3),r3=fract(sd*53.7);
  if(st>9.5){/* what stands on the old roofs: brick, slate, green copper, white wood */wall=r2<.40?vec3(.25,.105,.075):r2<.62?vec3(.10,.10,.115):r2<.78?vec3(.22,.40,.34):r2<.93?vec3(.60,.59,.56):vec3(.34,.24,.16);wall*=.85+.3*r3;wall*=1.-.25*step(.82,fract(vW.y*1.9))*step(.62,1.-r2);diffuseColor.rgb=wall;}
  else if(st>8.5){vec2 g9=abs(fract(vW*vec2(.16,.105)+sd)-.5);wall=mix(vec3(.16,.155,.15),vec3(.34,.33,.31),r2)*(.93+.10*sin(vW.x*.21+sd*30.)*sin(vW.y*.17+sd*11.));wall*=1.-.16*(1.-smoothstep(.004,.004+fwidth(vW.x)*.2,min(g9.x,g9.y)));gRough=.95;diffuseColor.rgb=wall;
   if(vB.w>.5){float f=clamp(vW.y/max(H,1.),0.,1.);vec3 cc=r2<.40?vec3(1.,.93,.80):r2<.58?vec3(.35,.55,1.):r2<.74?vec3(1.,.55,.18):r2<.86?vec3(.55,.30,1.):vec3(1.,.16,.10);gEmit=cc*(.05+.30*(1.-f))*step(.34,r3);}}
  else{
   if(st<.5){wall=r2<.35?vec3(.27,.125,.09):r2<.6?vec3(.33,.18,.13):r2<.8?vec3(.22,.115,.09):vec3(.42,.35,.28);cell=vec2(2.3+.5*r3,3.3);win=vec4(.28,.72,.24,.76);}
   else if(st<1.5){wall=r2<.4?vec3(.38,.17,.11):r2<.65?vec3(.52,.42,.32):r2<.85?vec3(.46,.44,.41):vec3(.30,.13,.09);cell=vec2(3.1+r3,3.5);win=r3<.28?vec4(.03,.97,.32,.76):vec4(.2,.8,.25,.78);}
   else if(st<2.5){wall=r2<.35?vec3(.50,.46,.40):r2<.7?vec3(.36,.34,.32):vec3(.34,.22,.16);cell=vec2(1.7+.9*r3,3.75);win=r3<.3?vec4(.04,.96,.3,.78):r3<.55?vec4(.12,.88,.06,.94):vec4(.2,.8,.2,.8);}
   else if(st<3.5){wall=vec3(.10,.13,.15);cell=vec2(1.55,3.95);win=vec4(.035,.965,.02,.98);}
   else if(st>6.5){/* a shed: ribbed sheet or big concrete panels, a stripe of the firm's colour, a row of small windows high up on some */wall=r2<.34?vec3(.52,.50,.45):r2<.58?vec3(.60,.60,.58):r2<.76?vec3(.42,.38,.31):r2<.9?vec3(.36,.40,.42):vec3(.40,.20,.15);cell=vec2(4.6+2.*r3,max(H,4.));win=r3<.55?vec4(.22,.78,.62,.76):vec4(2.);
    float fr=clamp(fwidth(vW.x)*9.-.4,0.,1.);if(r3<.62)wall*=1.-.16*(1.-fr)*pow(.5+.5*sin(vW.x*20.9),3.);else wall*=1.-.30*(1.-smoothstep(.02,.02+fwidth(vW.x),abs(fract(vW.x/6.1)-.5)*6.1))*(1.-fr*.5);
    float sb=smoothstep(H-1.5,H-1.45,vW.y);if(r2>.2&&r2<.7)wall=mix(wall,r3<.3?vec3(.10,.16,.26):r3<.6?vec3(.30,.07,.05):vec3(.12,.21,.13),sb);wall*=1.-.22*smoothstep(1.1,0.,vW.y);wall*=.94+.12*h1(vec2(floor(vW.x*.7),sd*31.))*(1.-fr);}
   else if(st>4.5&&st<5.5){wall=vec3(.20,.25,.25);cell=vec2(1.75,3.9);win=vec4(.03,.97,.03,.97);} // Hancock tower
   else if(st>5.5){wall=vec3(.46,.41,.37);cell=vec2(3.0,3.75);win=vec4(.16,.84,.30,.78);} // Prudential
   else{wall=mix(vec3(.55,.49,.39),vec3(.46,.44,.41),r2);cell=vec2(2.9,4.);win=vec4(.32,.68,.2,.8);}
   vec2 q=vW/cell,w=fwidth(q);float gx=pulse(q.x,win.x,win.y,w.x),gy=pulse(q.y,win.z,win.w,w.y),k=gx*gy;
   if(H-vW.y<1.4||(st>.5&&vW.y<.4))k=0.;
   vec2 id=floor(q);float far=clamp(max(w.x,w.y)*1.6-.5,0.,1.);
   float grime=.86+.14*sin(vW.x*.13+sd*40.)*sin(vW.y*.07+sd*9.);wall*=grime;
   if(st<1.5)wall*=1.+.35*(1.-far)*(pulse(q.y,win.w,win.w+.06,w.y)*gx);
   if(st>.5&&st<2.5)wall*=1.-.18*(1.-far)*pulse(q.y,0.,.08,w.y);
   if(H-vW.y<1.0)wall*=1.25;
   if(st<.5&&r2<.8||st>.5&&st<1.5&&(r2<.4||r2>=.85)){gBr=1.-k;vec3 bk=texture2D(uBr,vW*.42+sd*7.).rgb/.57;wall*=bk*(.86+.28*h1(floor(vW*vec2(.21,.13))+sd));}
   float spand=GL?pulse(q.y,.80,1.,w.y):0.;
   vec3 tint=r2<.45?vec3(.30,.44,.50):r2<.75?vec3(.26,.36,.44):vec3(.40,.46,.46);if(st>4.5&&st<5.5)tint=vec3(.66,.80,.78);
   vec3 glass=GL?mix(tint,tint*.7,spand):vec3(.035,.042,.05);
   // close up a window has a frame, a rail across the middle, a blind somebody left half down, and a shadow under its lintel
   float nr=1.-far,fx=(fract(q.x)-win.x)/(win.y-win.x),fy=(fract(q.y)-win.z)/(win.w-win.z),wx=w.x/(win.y-win.x),wy=w.y/(win.w-win.z),rl=0.;
   if(!GL){float e=.055*min(1.,1.3/((win.y-win.x)*cell.x)),fr=1.-smoothstep(e,e+wx,fx)*smoothstep(e,e+wx,1.-fx)*smoothstep(.04,.04+wy,fy)*smoothstep(.04,.04+wy,1.-fy);float pn=max(1.,floor((win.y-win.x)*cell.x/1.25)),px=abs(fract(fx*pn+.5)-.5)/pn;fr=max(fr,(1.-smoothstep(.012,.012+wx,px))*step(1.5,pn));fr=max(fr,(1.-smoothstep(.022,.022+wy,abs(fy-.5)))*step(st,1.5));
    float bh=h1(id*2.31+sd*7.),bl=step(.42,bh)*smoothstep(0.,wy+.01,fy-(1.-fract(bh*13.7)*.85));rl=bl*nr;glass=mix(glass,mix(vec3(.30,.285,.25),vec3(.22,.235,.25),fract(bh*31.))*(.9+.1*sin(fy*120.)),bl*nr*.85);
    glass*=1.-.55*nr*smoothstep(.80,.98,fy);glass=mix(glass,(fract(sd*29.3)<.55?vec3(.42,.41,.37):vec3(.055,.06,.062)),fr*nr);
    if(st<2.5){float sl=pulse(q.y,win.z-.045,win.z,w.y)*pulse(q.x,win.x-.03,win.y+.03,w.x);wall=mix(wall,vec3(.42,.40,.35),sl*nr*.7);wall*=1.-.22*nr*gx*smoothstep(.12,0.,abs(fract(q.y)-win.z+.10))*h1(id+3.3);}}
   diffuseColor.rgb=mix(wall,glass,k);gWin=k;
   gRough=mix(.9,GL?.13:.24+.4*rl,k);gMetal=k*(GL?.82:.35*(1.-rl));
   gTilt=(vec2(h1(id+sd),h1(id.yx+sd*3.))-.5)*(GL?.035:.05)*k*(1.-far);
   // night. Offices: a few whole floors still lit, some wings with the cleaners in, single desks; homes: here and there. Far away several windows share a dot and go on and off as a group, floor by floor, never as one even grey sheet
   float office=step(1.5,st),lv=max(0.,log2(max(max(w.x,w.y)*1.15,1e-4)));vec2 l2=max(vec2(0.),log2(max(w*1.15,vec2(1e-4)))),lf=fract(l2);vec3 em=vec3(0);/* across and up each on their own: windows are narrow and floors are high, and grouped both ways at once the panes came out chopped in halves */
   if(uLit>.01)for(int i=0;i<4;i++){vec2 ij=vec2(float(i&1),float(i>>1)),ww=mix(1.-lf,lf,ij);float wt=ww.x*ww.y;if(wt<.004)continue;vec2 l=exp2(floor(l2)+ij),c=floor(q/l);float fl=h1(vec2(c.y*7.13,sd*131.)),zn=h1(vec2(floor(c.x/(3.+floor(r2*5.))),c.y)+sd*57.),pb=office>.5?(fl>.85?.90:zn>.74?.62:.13):.34+.16*zn;
    float on=step(1.-pb*clamp(uLit*2.3,0.,1.),h1(c+sd*91.+3.*l.x+11.*(l.y-1.))),br=.30+.70*h1(c*3.1+sd);vec3 tone=office>.5?mix(mix(vec3(1.,.84,.62),vec3(.90,.95,1.),smoothstep(.3,.8,r3)),vec3(1.,.72,.42),step(.86,h1(c*1.7+sd))):mix(vec3(1.,.62,.28),vec3(1.,.83,.58),h1(c*1.7+sd));if(office<.5&&h1(c*4.7+sd)>.95)tone=vec3(.42,.60,1.);
    em+=wt*mix(on*br,pb*.62*step(.02,uLit),clamp(lv*.34,0.,.78))*tone;}
   // some glass towers have a line of light running all the way up between the windows instead of lit rooms
   if(GL&&st<4.&&H>62.&&r3<.34){float ln=1.-smoothstep(.10,.10+w.x*.5+.02,abs(fract(q.x*.5)-.25)*2.);em=em*.40+vec3(.86,.95,1.)*ln*min(1.,.45/max(w.x,.01))*2.1*smoothstep(.10,.30,uLit);}
   // the ceiling lights are at the top of the room, a blind keeps most of it in, and something always stands on the windowsill
   float room=mix(1.,(.50+.75*smoothstep(0.,1.,fy))*(1.-.62*rl)*mix(1.,.55,step(fy,.16+.12*h1(vec2(floor(q.x*7.),id.y)))*step(st,2.5)),nr);
   gEmit=k*em*room*(1.-.93*(GL?pulse(q.y,.70,1.,w.y):0.))*(office>.5?.29:.30);/* between two floors of a glass tower there is a dark strip: without it the lit rooms of neighboring floors ran together into zigzags */
   // the lobby stays on all night, and tall towers wear a coloured crown
   if(H>34.&&office>.5){float lb=1.-smoothstep(5.,5.6,vW.y);gEmit=mix(gEmit,mix(vec3(1.,.80,.54),vec3(.93,.96,1.),r2)*(.15+.22*gx),lb*max(k,.25));}
   if(H>72.&&r3>.34){vec3 cc=r2<.40?vec3(1.,.93,.80):r2<.58?vec3(.35,.55,1.):r2<.74?vec3(1.,.55,.18):r2<.86?vec3(.55,.30,1.):vec3(1.,.16,.10);float cr=smoothstep(H-9.,H-.5,vW.y);gEmit+=cc*cr*(.05+.15*gx);}
   // street lamps reach the bottom of every wall
   gEmit+=(1.-k)*wall*vec3(1.,.66,.36)*exp(-max(vW.y,0.)/4.5)*.16;
  }}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRough;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gMetal;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(gBr>.01){vec3 bn=texture2D(uBn,vW*.42+vB.y*7.).xyz*2.-1.;vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),tx=normalize(cross(up,normal)+1e-4);normal=normalize(normal+(tx*bn.x+up*bn.y)*gBr);}\nif(gWin>.01){vec3 tx=normalize(cross(vec3(0.,1.,0.),normal)+1e-4);normal=normalize(normal+tx*gTilt.x+vec3(0.,1.,0.)*gTilt.y);}')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.3;')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gEmit*uLit*4.;');
  };
  return m;
}
export function buildBuildings(list,U){
  const P=[],N=[],W=[],B=[],I=[],r=rng(3),red=[];
  const wall=(a,b,y0,y1,st,sd,H,u0,base,cr=0)=>{const dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz);if(l<.05)return l;const k=P.length/3,nx=dz/l,nz=-dx/l;
    P.push(a.x,y0,a.y, b.x,y0,b.y, b.x,y1,b.y, a.x,y1,a.y);for(let i=0;i<4;i++){N.push(nx,0,nz);B.push(st,sd,H,cr)}
    W.push(u0,y0-base,u0+l,y0-base,u0+l,y1-base,u0,y1-base);I.push(k,k+2,k+1,k,k+3,k+2);return l};
  const roof=(p,y,sd,flip)=>{const k=P.length/3;for(const q of p){P.push(q.x,y,q.y);N.push(0,flip?-1:1,0);W.push(q.x,q.y);B.push(9,sd,0,0)}
    let t;try{t=T.ShapeUtils.triangulateShape(p,[])}catch{return}for(const[a,b,c]of t)flip?I.push(k+a,k+b,k+c):I.push(k+a,k+c,k+b)};
  for(const b of list){
    const p=pairs(b.slice(3)),sd=r();b.sd=sd;/* js/closeup.js puts sills and lintels on the same windows */let st=b[0],cx=0,cz=0;for(const q of p){cx+=q.x/p.length;cz+=q.y/p.length}if(Math.hypot(cx-31,cz-1345)<30&&b[1]>200)st=5;else if(Math.hypot(cx+576,cz-1580)<30&&b[1]>200)st=6;
    const base=b.y??GROUND+hill(cx,cz),top=base+b[1],bot=b[2]>0?base+b[2]:b.y!=null?b.y-.3:GROUND-1;let u=0;
    for(let i=0;i<p.length;i++)u+=wall(p[i],p[(i+1)%p.length],bot,top,st,sd,b[1],u,base);
    roof(p,top,sd);if(b[2]>0)roof(p,bot,sd,true);
    if(b[1]>26&&b[2]<1){const s=.45+r()*.2,h=3+r()*4,q=p.map(v=>new T.Vector2(cx+(v.x-cx)*s,cz+(v.y-cz)*s));for(let i=0;i<q.length;i++)wall(q[i],q[(i+1)%q.length],top,top+h,9,sd,h,0,top,b[1]>72?1:0);roof(q,top+h,sd);
      /* a mast on some, and a red lamp for the aeroplanes on every tall one */if(b[1]>88){const mast=b[1]>105&&r()<.6?9+r()*16:0;if(mast){const c=[[-.35,-.35],[.35,-.35],[.35,.35],[-.35,.35]].map(e=>new T.Vector2(cx+e[0],cz+e[1]));for(let i=0;i<4;i++)wall(c[i],c[(i+1)%4],top+h,top+h+mast,9,sd,mast,0,top+h)}red.push(cx,top+h+mast+.8,cz);if(b[1]>165)for(const k of[0,p.length>>1])red.push(p[k].x,top+1,p[k].y)}}
    if(st>0&&st<4&&b[1]<60&&b[2]<1&&p.length<40&&Math.hypot(cx,cz)<1500){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.y);z1=Math.max(z1,q.y)}const ins=(x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].y>z)!=(p[j].y>z)&&x<(p[j].x-p[i].x)*(z-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c;return c};
      if((x1-x0)*(z1-z0)>350)for(let k=0;k<5;k++){const x=x0+(x1-x0)*(.15+.7*r()),z=z0+(z1-z0)*(.15+.7*r()),a=1+r()*1.8,e=1+r()*2.6,h=1.2+r()*1.8;if(![[-a,-e],[a,-e],[a,e],[-a,e]].every(q=>ins(x+q[0]*1.3,z+q[1]*1.3)))continue;const c=[[-a,-e],[a,-e],[a,e],[-a,e]].map(q=>new T.Vector2(x+q[0],z+q[1]));for(let i=0;i<4;i++)wall(c[i],c[(i+1)%4],top,top+h,9,sd,h,0,top);roof(c,top+h,(sd+k*.17)%1)}}
    /* Beacon Hill from the river is all roofs: rows of chimneys with pots, dormers, stair heads, decks with a railing, skylights, copper gone green (after the user's own film) */
    if(st<2&&b[1]<27&&b[2]<1&&cx>90&&cx<900&&cz>-60&&cz<780){const q=rng(Math.floor(sd*1e6)),X0=Math.min(...p.map(e=>e.x)),X1=Math.max(...p.map(e=>e.x)),Z0=Math.min(...p.map(e=>e.y)),Z1=Math.max(...p.map(e=>e.y)),A=(X1-X0)*(Z1-Z0);
      let e=[1,0],bl=0;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],l=a.distanceTo(c);if(l>bl){bl=l;e=[(c.x-a.x)/l,(c.y-a.y)/l]}}
      const ins=(x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].y>z)!=(p[j].y>z)&&x<(p[j].x-p[i].x)*(z-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c;return c},tint=k=>{/* a seed whose colour is the one asked for */for(let i=0;i<60;i++){const s=q(),v=s*17.3%1;if(v>=k[0]&&v<k[1])return s}return.02},BR=[0,.40],SL=[.40,.62],CU=[.62,.78],WH=[.78,.93],WD=[.93,1];
      const box=(x,z,a,d,h,k,y=top)=>{const c=[[-a,-d],[a,-d],[a,d],[-a,d]].map(o=>new T.Vector2(x+o[0]*e[0]-o[1]*e[1],z+o[0]*e[1]+o[1]*e[0]));if(!c.every(o=>ins(o.x,o.y)))return false;const s=tint(k);for(let i=0;i<4;i++)wall(c[i],c[(i+1)%4],y,y+h,10,s,h,0,y);const n=B.length;roof(c,y+h,s);for(let i=n;i<B.length;i+=4)B[i]=10;return true};
      for(let i=0,n=Math.min(16,3+Math.floor(A/42));i<n;i++){const x=X0+(X1-X0)*q(),z=Z0+(Z1-Z0)*q(),v=q();
        if(v<.46){const h=1.6+q()*1.7;if(box(x,z,.42+.5*q(),.34,h,BR))for(const o of[-.22,.22])box(x+e[0]*o,z+e[1]*o,.10,.10,.45,WD,top+h)}
        else if(v<.62)box(x,z,1.2+.7*q(),1.5+q(),2.2+.5*q(),q()<.5?WH:q()<.5?CU:SL);else if(v<.74)box(x,z,.55,.8,.45,WH);
        else if(v<.88){/* a deck */const w=1.9+q(),d=1.5+q();if(box(x,z,w,d,.28,WD))for(const[a,f,m,g]of[[w,.03,0,d],[w,.03,0,-d],[.03,d,w,0],[.03,d,-w,0]])box(x+m*.97*e[0]-g*.97*e[1],z+m*.97*e[1]+g*.97*e[0],a*.96,f<.1?f:f*.96,.06,q()<.5?WH:SL,top+1.15)}
        else box(x,z,1.5+2*q(),1.1+q(),1.1+q(),q()<.5?CU:SL)}}
    if(st==0&&b[1]<20&&cx>-300&&!(cx>90&&cx<900&&cz>-60&&cz<780)&&r()<.7)for(let k=0;k<2;k++){const q=p[Math.floor(r()*p.length)],x=q.x+(cx-q.x)*.2,z=q.y+(cz-q.y)*.2,a=.5,c=[[-a,-1],[a,-1],[a,1],[-a,1]].map(e=>new T.Vector2(x+e[0],z+e[1]));for(let i=0;i<4;i++)wall(c[i],c[(i+1)%4],top,top+1.8,9,sd,2,0,top);roof(c,top+1.8,sd)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  g.setAttribute('aW',new T.Float32BufferAttribute(W,2));g.setAttribute('aB',new T.Float32BufferAttribute(B,4));g.setIndex(I);
  const m=new T.Mesh(g,facadeMaterial(U));m.castShadow=m.receiveShadow=true;
  if(red.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(red,3));const pm=new T.PointsMaterial({color:0xffffff,size:4.2,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false}),e=new T.Points(q,pm);pm.onBeforeCompile=s=>{/* a lamp a mile off is a pinprick */s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vD;').replace('#include <fog_vertex>','#include <fog_vertex>\nvD=-mvPosition.z;gl_PointSize=size*clamp(700./vD,.42,1.15);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;').replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a*=clamp(1500./vD,.28,1.);');s.fragmentShader=s.fragmentShader.replace('#include <map_particle_fragment>','diffuseColor.a*=smoothstep(.5,.12,length(gl_PointCoord-.5));')};e.frustumCulled=false;e.onBeforeRender=()=>{const n=U.lit.value>.2,t=performance.now()/1000;pm.color.setRGB(n?3.2*(.35+.65*Math.max(0,Math.sin(t*2.1))**2):0,n?.10:0,n?.06:0);pm.opacity=n?1:0};m.add(e)}
  return m;
}
function flat(poly,holes,y,mat,s=.12){
  const all=[...poly,...holes.flat()],t=T.ShapeUtils.triangulateShape(poly,holes),g=new T.BufferGeometry(),P=[],N=[],V=[],C=[],I=[];
  for(const q of all){P.push(q.x,y,q.y);N.push(0,1,0);V.push(q.x*s,q.y*s);C.push(1,1,1)}
  for(const[a,b,c]of t){const A=all[a],B=all[b],D=all[c],cr=(B.x-A.x)*(D.y-A.y)-(B.y-A.y)*(D.x-A.x);cr>0?I.push(a,c,b):I.push(a,b,c)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
  const m=new T.Mesh(g,mat);m.receiveShadow=true;return m;
}
function ribbon(b,pts,w,y,col=[1,1,1],s=.12){ // flat strip along a polyline, mitred
  const n=pts.length;let L=[];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(n-1,i+1)],dx=c.x-a.x,dz=c.y-a.y,l=Math.hypot(dx,dz)||1;L.push([pts[i].x-dz/l*w,pts[i].y+dx/l*w,pts[i].x+dz/l*w,pts[i].y-dx/l*w])}
  for(let i=0;i<n-1;i++){const A=L[i],B=L[i+1];b.quad([A[2],y,A[3]],[A[0],y,A[1]],[B[0],y,B[1]],[B[2],y,B[3]],[A[2]*s,A[3]*s,A[0]*s,A[1]*s,B[0]*s,B[1]*s,B[2]*s,B[3]*s],col)}
}
export function buildLand(w,mats,track){
  const G=new T.Group(),river=pairs(w.river),R=[[-7000,-6000],[7000,-6000],[7000,12000],[-7000,12000]].map(q=>new T.Vector2(...q));
  const cut=[],c2=[];for(let s=7850;s<=8012;s+=9){const a=track.point(s,5.1),b=track.point(s,-track.sep(s)-5.1);cut.push(new T.Vector2(a[0],a[2]));c2.unshift(new T.Vector2(b[0],b[2]))}
  // open ground: patches of lawn between paler paving
  const gm=mats.ground.clone();gm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vG;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
{float n=vn(vG*.021)*.62+vn(vG*.055)*.38,g=smoothstep(.40,.43,n);float d=.72+.35*vn(vG*.35)+.25*vn(vG*1.7);diffuseColor.rgb=mix(diffuseColor.rgb*.62,vec3(.085,.125,.04)*d,g);}`)};gm.customProgramCacheKey=()=>'ground';
  G.add(flat(R,[river,[...cut,...c2],/* the ground round JFK/UMass is laid by js/rlx, and south of it by js/ash */[...RLX.slice(0,2),.../* and east of that by js/brt */BRT?[[2350,6800],[6990,6800],[6990,11990],[2350,11990]]:[],...ASHLAND.slice(2),ASHLAND[0],RLX[3]].map(q=>new T.Vector2(...q))],GROUND,gm));
  for(const i of w.islands)G.add(flat(pairs(i),[],GROUND-.6,mats.grass));
  for(const i of w.parks)G.add(flat(pairs(i),[],GROUND+.14,mats.grass));
  const pond=new T.MeshStandardMaterial({color:0x1a2a2c,roughness:.08,metalness:.2,vertexColors:true});for(const i of w.ponds)G.add(flat(pairs(i),[],GROUND+.22,pond));
  const b=new Builder(),g=new Builder(),rd=new Builder(),ln=new Builder();
  for(const ring of[river,...w.islands.map(pairs)]){let L=0;for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],l=a.distanceTo(c);
      const q=[[a.x,-2,a.y],[c.x,-2,c.y],[c.x,GROUND+.35,c.y],[a.x,GROUND+.35,a.y]],uv=[L*.25,0,(L+l)*.25,0,(L+l)*.25,1,L*.25,1];b.quad(...q,uv);b.quad(q[1],q[0],q[3],q[2],[uv[2],0,uv[0],0,uv[0],1,uv[2],1]);L+=l;
      if(ring==river&&l<400&&l>.5&&Math.min(a.x,c.x)>-1200){const k=(T.ShapeUtils.area(ring)>0?1:-1)*30/l,nx=(c.y-a.y)*k,nz=-(c.x-a.x)*k,y=GROUND+.12,A=[a.x,y,a.y],B=[c.x,y,c.y],D=[c.x+nx,y,c.y+nz],E=[a.x+nx,y,a.y+nz],w=q=>[q[0]*.12,q[2]*.12];k>0?g.quad(A,B,D,E,[...w(A),...w(B),...w(D),...w(E)]):g.quad(A,E,D,B,[...w(A),...w(E),...w(D),...w(B)])}}}
  G.add(b.mesh(mats.granite,false),g.mesh(mats.grass,false));
  // streets stop at the edge of the railway cutting and the bridge approach instead of running over the tracks
  const near=[];for(let s=7846;s<8086;s+=3){const f=track.frame(s);near.push([f.x,f.z,f.rx,f.rz,track.sep(s)/2,s])}
  const blocked=(x,z,h)=>{let b=1e9,q;for(const n of near){const d=(n[0]-x)**2+(n[1]-z)**2;if(d<b){b=d;q=n}}if(b>900)return false;const along=Math.abs((x-q[0])*q[3]-(z-q[1])*q[2]);if((q[5]<7847||q[5]>8083)&&along>3)return false;const l=Math.abs((x-q[0])*q[2]+(z-q[1])*q[3]+q[4]);return l<(q[5]>7955?16.2:5.9)+h};
  for(const r of w.roads){const p=pairs(r.slice(1));if(p.length<2)continue;let run=[];const flush=()=>{if(run.length>1){ribbon(rd,run,r[0]/2,GROUND+.3);if(r[0]>9)ribbon(ln,run,.09,GROUND+.36,[.75,.56,.12])}run=[]};
    if(!p.some((a,i)=>i&&near.some(n=>{const b=p[i-1],dx=a.x-b.x,dy=a.y-b.y,t=Math.min(1,Math.max(0,((n[0]-b.x)*dx+(n[1]-b.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(b.x+dx*t-n[0],b.y+dy*t-n[1])<34}))){run=p;flush();continue}
    for(let i=0;i<p.length;i++){const a=p[i],b=p[Math.min(i+1,p.length-1)],n=Math.max(1,Math.ceil(a.distanceTo(b)/3));for(let k=0;k<n;k++){const q=a.clone().lerp(b,k/n);if(blocked(q.x,q.y,r[0]/2))flush();else if(!run.length||run[run.length-1].distanceTo(q)>.5)run.push(q)}}flush()}
  const rm=rd.mesh(mats.asphalt,false);G.add(rm,ln.mesh(mats.paint,false));
  return G;
}
/* lite: a sixth of the leaves, each much bigger, for woods that nobody walks up to */export function buildTrees(list,lite){
  const r=rng(12),P=[],N=[],V=[],C=[],I=[],cards=lite?16:96,v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  /* a crown is a handful of boughs with air between them, not a ball */const LB=[[0,7.6,.2,1.75],[1.9,6.3,.5,1.65],[-1.7,6.6,-.7,1.6],[.3,5.9,-2.0,1.6],[-.5,5.7,2.0,1.7],[2.1,4.5,-1.0,1.35],[-2.2,4.7,.9,1.4],[.2,4.6,.1,1.7]].map(l=>[l[0]*1.12,l[1],l[2]*1.12,l[3]]);
  for(let k=0;k<cards;k++){const l=LB[k%8],a=r()*6.283,u=r()*2-1,rr=Math.pow(r(),.4),h=Math.sqrt(1-Math.min(1,u*u)),c=new T.Vector3(l[0]+Math.cos(a)*h*l[3]*rr,l[1]+u*l[3]*.85*rr,l[2]+Math.sin(a)*h*l[3]*rr);q.setFromEuler(e.set(r()*6.3,r()*6.3,r()*6.3));
    const b=P.length/3,s=(.74+r()*.55)*(lite?1.75:1);for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(x*s,y*s,0).applyQuaternion(q).add(c);P.push(v.x,v.y,v.z);{const w=v.clone().sub(new T.Vector3(l[0],l[1]-.5,l[2])).normalize();v.sub(new T.Vector3(0,4.6,0)).normalize().lerp(w,.45).normalize()}N.push(v.x,v.y,v.z);V.push(x*.5+.5,y*.5+.5);const d=(.62+.86*rr*(.55+.45*(u+1)/2))*(.80+.28*Math.min(1,(c.y-3)/4.5));C.push(d,d,d)}I.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
  BARE();const keep=lite?.62:.36,tex=leafTexture(),mat=leafy(new T.MeshStandardMaterial({map:tex,alphaTest:.42,side:T.DoubleSide,roughness:.8,vertexColors:true}));
  // double-sided cards keep their outward "canopy" normal so the crown shades as one soft volume
  mat.onBeforeCompile=s=>{thin(s,keep);s.uniforms.uBare=TWIG;s.fragmentShader=s.fragmentShader.replace('#include <normal_pars_fragment>','#include <normal_pars_fragment>\nuniform sampler2D uBare;').replace('#include <map_fragment>','bool wi=uSnow.x>.5||uSeason.w>.5;if(wi){vec4 tw=texture2D(uBare,vMapUv);vec2 dd=max(abs(dFdx(vMapUv)),abs(dFdy(vMapUv)))*512.;float ml=max(0.,log2(max(max(dd.x,dd.y),1.)));tw.rgb/=max(tw.a,.02);tw.a=clamp(tw.a*(1.+ml*.20),0.,1.);diffuseColor*=vec4(tw.rgb*.75,tw.a);}else{\n#include <map_fragment>\n}').replace('#include <color_fragment>','if(!wi){\n#include <color_fragment>\n}').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.15;')};
  const leaves=new T.InstancedMesh(g,mat,list.length),tg=new T.CylinderGeometry(.13,.24,4.4,7);tg.translate(0,2.2,0);
  const trunk=new T.InstancedMesh(tg,new T.MeshStandardMaterial({color:0x33271d,roughness:1}),list.length),c=new T.Color();
  list.forEach(([x,z,s,y0=GROUND],i)=>{const kind=r(),low=s<.62/* a bush or a young tree: green down to the ground */,sx=s*1.15*(low?1.05+.5*r():.86+.34*r()),sy=s*1.15*(low?.8+.5*r():kind<.22?1.25+.2*r():.9+.28*r()),m=new T.Matrix4().makeRotationFromEuler(e.set((r()-.5)*.09,r()*6.3,(r()-.5)*.09)).scale(v.set(sx,sy,sx*(.88+.24*r()))).setPosition(x,y0-.1-(low?2.5*sy:0),z);leaves.setMatrixAt(i,m);trunk.setMatrixAt(i,m);const k=r(),t=r();leaves.setColorAt(i,t<.12?c.setRGB(.42+.1*k,.62+.1*k,.48):t<.2?c.setRGB(1.12,.92,.42+.2*k):c.setRGB(.60+.40*k,.72+.22*r(),.46+.36*r()))});
  leaves.castShadow=leaves.receiveShadow=trunk.castShadow=true;leaves.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.42,side:T.DoubleSide});leaves.customDepthMaterial.onBeforeCompile=s=>thin(s,keep);mat.customProgramCacheKey=leaves.customDepthMaterial.customProgramCacheKey=()=>'crown'+keep;
  const G=new T.Group();G.add(leaves,trunk);G.winter=(on=SNOW.on)=>{leaves.customDepthMaterial.map=on||SEASON.bare?BARE():tex};G.winter();SEASON.tell.push(()=>G.winter());return G;
}
export function buildLandmarks(mats){
  const G=new T.Group(),b=new Builder(),gold=new T.MeshStandardMaterial({color:0xd9a02c,roughness:.22,metalness:1});
  let[x,z]=geo(42.35835,-71.06372);const y=GROUND+hill(x,z)+36; // State House: the top of the lantern is about 50 m above the hill, clear of every roof around it
  b.box(20,34,20,M(x,y-10.5,z,.4),[.62,.30,.22]);b.box(18.6,1.0,18.6,M(x,y+6.4,z,.4),[1,.95,.85]);for(let i=0;i<20;i++){const t=i*.31416;b.add(new T.CylinderGeometry(.34,.40,4.4,8),M(x+Math.cos(t)*8.3,y+8.3,z+Math.sin(t)*8.3),[1,.97,.90])}b.add(new T.CylinderGeometry(8,8,5,32),M(x,y+8,z),[1,.95,.85]);
  const dome=new T.Mesh(new T.SphereGeometry(7.8,40,20,0,6.3,0,1.571),gold);dome.position.set(x,y+10.5,z);dome.scale.y=1.05;const lan=new T.Mesh(new T.CylinderGeometry(1,1.2,4,12),gold);lan.position.set(x,y+20,z);G.add(dome,lan);
  [x,z]=geo(42.35905,-71.05335);b.box(17,150,17,M(x,75,z,.35),[1,.95,.84]);b.add(new T.ConeGeometry(11,24,4),M(x,163,z,.35+.785),[.55,.5,.42]);b.box(.8,14,.8,M(x,180,z),[.5,.5,.5]);
  // Prudential: overhanging top floors, red-lit plant room and the twin masts
  [x,z]=[-576,1580];b.box(60,9,60,M(x,226,z,.33),[.62,.57,.52]);b.box(46,8,46,M(x,234,z,.33),[.40,.10,.08]);b.box(1.4,58,1.4,M(x+4,266,z),[.7,.7,.7]);b.box(.8,30,.8,M(x-12,252,z+6),[.7,.7,.7]);for(let k=0;k<4;k++)b.box(3.4-k*.7,.6,3.4-k*.7,M(x+4,250+k*9,z),[.7,.25,.2]);
  // 111 Huntington's open lattice dome
  {const X=-491,Z=1655,Y=152,k=[1.1,1.12,1.12],tb=(g,m)=>b.add(g,m,k);for(let i=0;i<9;i++)tb(new T.TorusGeometry(13.5,.42,5,28,Math.PI),M(X,Y,Z,i/9*Math.PI));for(const a of[.02,.35,.7,1.05])tb(new T.TorusGeometry(13.5*Math.cos(a),.38,5,36),M(X,Y+13.5*Math.sin(a),Z,0,Math.PI/2));b.add(new T.CylinderGeometry(15,16.5,16,8),M(X,Y-8,Z),[.95,.93,.88]);b.box(.6,14,.6,M(X,Y+19,Z),k)}
  // the Hatch Shell on the Esplanade (the Museum of Science: js/museum.js)
  [x,z]=geo(42.35735,-71.07375);for(let i=0;i<5;i++){const g=new T.SphereGeometry(8+i*1.5,28,10,0,Math.PI,0,Math.PI/2);b.add(g,M(x,GROUND,z,2.5).multiply(M(0,0,i*1.2)),[1.05,1.0,.9])}
  // the Citgo sign over Kenmore Square
  {const[c,q]=[document.createElement('canvas')].map(c=>[c,c.getContext('2d')])[0];c.width=c.height=256;q.fillStyle='#f4f4f4';q.fillRect(0,0,256,256);const f=(h,p)=>{q.fillStyle=h;q.beginPath();p.forEach(([a,b],i)=>i?q.lineTo(a,b):q.moveTo(a,b));q.fill()};f('#e8461c',[[128,24],[222,182],[34,182]]);f('#c21d12',[[128,24],[222,182],[128,182]]);f('#ff7a3a',[[128,96],[178,182],[78,182]]);q.fillStyle='#1d3f94';q.font='700 60px Helvetica,Arial';q.textAlign='center';q.fillText('CITGO',128,242);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;[x,z]=geo(42.34868,-71.09575);const m=new T.Mesh(new T.PlaneGeometry(22,22),new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.35,roughness:.6}));m.position.set(x,44,z);m.lookAt(0,30,0);G.add(m);b.box(20,34,20,M(x,17,z),[.7,.6,.5])}
  [x,z]=geo(42.35015,-71.0731);b.add(new T.ConeGeometry(13,26,4),M(x,163,z,.785+.3),[.6,.6,.6]);b.box(17,40,17,M(x,131,z,.3),[.95,.88,.76]);b.box(13,8,13,M(x,151,z,.3),[.9,.84,.74]);b.box(.9,18,.9,M(x,182,z),[.8,.8,.8]); // old Hancock beacon
  // Zakim Bridge: two inverted-Y towers with cable fans
  const A=geo(42.36745,-71.0629),C=geo(42.3699,-71.0632),cab=[];
  for(const[tx,tz]of[geo(42.36805,-71.06302),geo(42.36935,-71.06315)]){for(const s of[-1,1]){const g=new T.BoxGeometry(5,62,5);b.add(g,M(tx+s*13,28,tz,0,0,s*.42),[1.5,1.47,1.4])}b.box(6,46,6,M(tx,76,tz),[1.5,1.47,1.4]);b.add(new T.ConeGeometry(3.5,9,4),M(tx,103,tz,.785),[1.5,1.47,1.4]);
    for(let i=1;i<14;i++)for(const s of[-1,1])for(const w of[-1,1])cab.push(tx,96-i*2.4+2,tz,tx+w*15,14,tz+s*i*9)}
  b.box(38,3,360,M((A[0]+C[0])/2,13,(A[1]+C[1])/2,.06),[.9,.9,.9]);
  const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cab,3));G.add(new T.LineSegments(cg,new T.LineBasicMaterial({color:0xb9b4aa,transparent:true,opacity:.5})));
  G.add(b.mesh(mats.granite));return G;
}
export function buildBoats(n=34){
  const G=new T.Group(),r=rng(41),hb=new Builder(),sb=new Builder();
  for(let i=0;i<n;i++){const x=-190+r()*470,z=75+r()*480,ry=.6+r()*1.1,m=M(x,0,z,ry);if(x>330-z*.3)continue;
    const g=new T.SphereGeometry(1,12,6,0,6.3,1.5,1.7);g.scale(2.6,.8,.85);g.translate(0,.45,0);hb.add(g,m,[.9,.9,.88]);hb.add(new T.CylinderGeometry(.05,.06,7.4,6),m.clone().multiply(M(.6,4,0)),[.6,.6,.6]);
    const c=r()<.22?[.85,.15,.13]:[.98,.97,.93];for(let k=0;k<8;k++){const a=k/8,d=(k+1)/8,f=(t,u)=>{const len=2.7*(1-t*.97),q=new T.Vector3(.55-len*u,1+6.2*t,.45*Math.sin(u*2.4)*(1-t*.6)).applyMatrix4(m);return[q.x,q.y,q.z]};
      for(let j=0;j<4;j++){sb.quad(f(a,j/4),f(a,(j+1)/4),f(d,(j+1)/4),f(d,j/4),[0,0,0,0,0,0,0,0],c)}}}
  G.add(hb.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.35})),sb.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide,emissive:0x2a2620})));return G;
}
export function buildWater(w,U,size=1024){
  const g=flat(pairs(w.river),[],0,null).geometry,wn=waterNormals();
  // Water expects a plane in local XY with +Z up
  const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i),-p.getZ(i),0);g.computeVertexNormals();
  const m=new Water(g,{textureWidth:size,textureHeight:size,waterNormals:wn,sunDirection:U.sun.clone(),sunColor:0xffc27a,waterColor:0x0b1f26,distortionScale:9,fog:true,clipBias:.002});
  m.rotation.x=-Math.PI/2;
  const mt=m.material;mt.uniforms.size.value=6;mt.uniforms.distortionScale=CHOP;
  mt.fragmentShader=mt.fragmentShader.replace('vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );','float dst=length(eye-worldPosition.xyz);float chop=mix(1.0,.34,clamp(dst/900.,0.,1.));vec3 surfaceNormal = normalize( noise.xzy * vec3( chop, 1.0, chop ) );')
    .replace('sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );','sunLight( surfaceNormal, eyeDirection, 220.0, 5.0, 0.12, diffuseLight, specularLight );')
    .replace('float reflectance = 0.02 + 0.98 *','float reflectance = 0.03 + 0.80 *');
  return m;
}

// Extra street trees for the open ground near the line, kept clear of buildings, streets, water and the tracks.
export function fillTrees(w,list,track,max=900){
  const r=rng(91),out=[],cell=new Map(),K=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40),river=w.river,poly=(P,x,z,o=0)=>{let c=false;for(let i=o,j=P.length-2;i<P.length;j=i,i+=2)if((P[i+1]>z)!=(P[j+1]>z)&&x<(P[j]-P[i])*(z-P[i+1])/(P[j+1]-P[i+1])+P[i])c=!c;return c};
  const put=(k,v)=>(cell.get(k)||cell.set(k,[]).get(k)).push(v);
  for(const b of list){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=3;i<b.length;i+=2){x0=Math.min(x0,b[i]);x1=Math.max(x1,b[i]);z0=Math.min(z0,b[i+1]);z1=Math.max(z1,b[i+1])}for(let i=Math.floor((x0-4)/40);i<=Math.floor((x1+4)/40);i++)for(let j=Math.floor((z0-4)/40);j<=Math.floor((z1+4)/40);j++)put(i+','+j,[x0-4,x1+4,z0-4,z1+4])}
  for(const q of w.roads)for(let i=1;i<q.length-3;i+=2){const n=Math.ceil(Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1])/6)||1;for(let k=0;k<n;k++){const x=q[i]+(q[i+2]-q[i])*k/n,z=q[i+1]+(q[i+3]-q[i+1])*k/n,h=q[0]/2+4;for(const a of[-1,0,1])for(const c of[-1,0,1])if((a||c)?K(x+a*h,z+c*h)!=K(x,z)&&!(a&&c):1)put(K(x+a*h,z+c*h),[x-h,x+h,z-h,z+h])}}
  const line=[];for(let s=7700;s<9100;s+=12)line.push(track.xz(s));
  for(let i=0;i<9000&&out.length<max;i++){const s=7640+r()*1360,l=(r()<.5?-1:1)*(27+r()*330),f=track.frame(s),x=f.x+f.rx*l,z=f.z+f.rz*l;if((cell.get(K(x,z))||[]).some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))continue;let wet=false;for(const[a,b]of[[0,0],[7,0],[-7,0],[0,7],[0,-7]])wet=wet||poly(river,x+a,z+b);if(wet||line.some(p=>Math.hypot(p[0]-x,p[1]-z)<25))continue;out.push([x,z,.6+r()*.6])}
  return out;
}
