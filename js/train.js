import{crrc}from'./rollsign.js';import{dayGlass}from'./dayglass.js';import * as T from 'three';
import{Builder,M,rng}from './geo.js';
import{surface,fbm}from './textures.js';
import{patch,dynU,sample}from './light.js';
import{tall,sitting,lift,crowdMesh,personShader}from './people.js';import{SPARE,aboard}from'./crowds.js';
import{halfOf}from'./cabskin.js';import{mark,turn,endGlow,endMat,endPanes}from'./ends.js';import{noseKit,exitSign,sticker}from'./noses.js';import{wear}from'./beacon/wear.js';import{cabin,cardMaterial,seats,railShader,lampAt}from './interior.js';
// CRRC 1900-series Red Line cars, built from reference photos. Local space: -z forward, y=0 at rail top.
export const CAR=21.2,GAP=.55,PITCH=CAR+GAP,HW=1.56,FLOOR=1.15;
export const DOORS=[-6.7,-2.05,2.6,7.25];const WINS=[[-4.375,.98],[.275,.98],[4.925,.98],[9.25,.62]];
const HL=CAR/2,NOSE=.62;
// The sides are flat and lean in a little, then there is a real shoulder, and the roof is a low gable with a soft top: no loaf of bread (the user, 2 Jan, and a straight-on photo of the first 1900)
const PROF=[[.80,1.450],[.92,1.512],[1.15,1.545],[1.65,1.562],[2.2,1.552],[2.6,1.530],[3.0,1.499],[3.25,1.472]]; // y,halfwidth
const fx=y=>{for(let i=1;i<PROF.length;i++)if(y<=PROF[i][0]){const[a,A]=PROF[i-1],[b,B]=PROF[i];return A+(B-A)*Math.max(0,(y-a)/(b-a))}return 1.5};
/* one soft arch from shoulder to shoulder: between the loaf it was and the ruler it became (the user, 2 Jan 2027: "a little too straight") */const ROOF=[[1.472,3.25],[1.456,3.300],[1.420,3.346],[1.360,3.392],[1.20,3.482],[.98,3.580],[.77,3.655],[.52,3.717],[.26,3.750],[0,3.76]];
export const half19=halfOf(PROF,ROOF);
const D0=1.02,D1=3.03,DW=.72; // door opening: sill, head, half width
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const ctex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
export const rr=(x0,x1,y0,y1,r,P=T.Shape)=>{const s=new P();s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.absarc(x1-r,y0+r,r,-1.5708,0);s.lineTo(x1,y1-r);s.absarc(x1-r,y1-r,r,0,1.5708);s.lineTo(x0+r,y1);s.absarc(x0+r,y1-r,r,1.5708,3.14159);s.lineTo(x0,y0+r);s.absarc(x0+r,y0+r,r,3.14159,4.71239);return s};
export function tlogo(g,x,y,r,fg,bg){g.fillStyle=fg;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=bg;g.beginPath();g.arc(x,y,r*.88,0,7);g.fill();g.fillStyle=fg;g.fillRect(x-r*.58,y-r*.46,r*1.16,r*.33);g.fillRect(x-r*.175,y-r*.46,r*.35,r*1.08)}
export function ledTexture(text,w=512,h=128,dots=22){const[c,g]=cv(w,h),[d,D]=cv(Math.round(dots*w/h),dots);g.fillStyle='#050504';g.fillRect(0,0,w,h);D.fillStyle='#fff';D.font=`700 ${dots*.86}px Helvetica,Arial`;D.textAlign='center';D.textBaseline='middle';D.fillText(text,d.width/2,dots*.54,d.width*.94);const q=D.getImageData(0,0,d.width,dots).data,p=h/dots;for(let j=0;j<dots;j++)for(let i=0;i<d.width;i++){const on=q[(j*d.width+i)*4]>105;g.fillStyle=on?'#ffa21c':'#1a1206';g.beginPath();g.arc((i+.5)*p,(j+.5)*p,p*.42,0,7);g.fill()}return ctex(c)}
const IN={benches:[[-4.375,2.85],[.275,2.85],[4.925,2.85],[9.13,1.42]],seat:[.50,.025,.032],shell:[.27,.28,.29],wall:[.43,.43,.42],trim:[.21,.215,.22],sill:[.07,.072,.076],pole:[.76,.47,.02],style:2,lamp:1.05,lw:.17,glow:[1.3,1.3,1.26],mid:[.27,.275,.28]};
// What sets one fleet of this family apart: where doors, windows and benches go, how long and wide the car is, and its colour. The Orange Line's 1400s are the same car, a little smaller, with three doors
export const STD={DOORS,WINS,IN,seams:[-9.0,-7.75,-5.35,-3.35,-.72,1.27,3.95,5.9,8.35],signs:[0,2],kx:1,kz:1,paint:0xa3101b,css:'#b3131c',logo:'#c4141f',seat:.45};
export const ORANGE={DOORS:[-5.6,.2,6.0],WINS:[[-7.02,.80],[-3.65,1.3],[-1.75,1.3],[2.15,1.3],[4.05,1.3],[7.9,.9],[9.25,.62]],IN:{...IN,benches:[[-7.2,1.45],[-2.7,3.9],[3.1,3.9],[8.37,2.94]],seat:[.60,.155,.008],shell:[.62,.24,.03],trim:[.215,.215,.22]},seams:[-9.0,-6.44,-4.75,-2.70,-.65,1.05,3.10,5.15,6.85,8.65],signs:[1,4],kx:.904,kz:.934,paint:0xe0640a,css:'#de6208',logo:'#ee7410',seat:-2.7};
// ---- shared geometry for every car
export function shared(Z=STD){
  const{DOORS,WINS,IN}=Z;let G0=Z.geo;if(G0)return G0;
  const sil=new Builder(),red=new Builder(),blk=new Builder(),gls=new Builder(),inn=new Builder(),lit=new Builder(),und=new Builder(),whl=new Builder(),roof=new Builder(),scr=new Builder(),card=new Builder(),stl=new Builder();
  // side skin: grid of panels with true openings
  const zs=[-HL+NOSE,-9.95,-9.86,-8.82];for(const d of DOORS)zs.push(d-DW,d+DW);for(const[c,w]of WINS)zs.push(c-w/2,c+w/2);zs.push(HL-NOSE);zs.sort((a,b)=>a-b);
  const ys=[.80,.92,1.02,1.35,1.64,1.66,2.04,2.35,2.7,3.0,3.03,3.10,3.25],inD=z=>DOORS.some(d=>Math.abs(z-d)<DW),inW=z=>WINS.some(([c,w])=>Math.abs(z-c)<w/2)||z>-9.86&&z<-8.82;
  for(const s of[-1,1])for(let i=0;i<zs.length-1;i++)for(let j=0;j<ys.length-1;j++){const a=zs[i],b=zs[i+1],y0=ys[j],y1=ys[j+1],zc=(a+b)/2,yc=(y0+y1)/2;if(b-a<.001)continue;if(inD(zc)&&yc>D0&&yc<D1||inW(zc)&&yc>2.04&&yc<3.0)continue;
    const B=yc<1.65&&!inD(zc)&&yc>.92?red:sil,x0=fx(y0)*s,x1=fx(y1)*s,q=[[x0,y0,a],[x0,y0,b],[x1,y1,b],[x1,y1,a]],uv=[a*.5,y0*.5,b*.5,y0*.5,b*.5,y1*.5,a*.5,y1*.5];
    s<0?B.quad(...q,uv):B.quad(q[1],q[0],q[3],q[2],[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]])}
  // panel seams, sill rail and drip rail
  /* the trim along the side stops at every doorway: it used to run straight across the open doors */const strip=(x,y,w,h)=>{let a=-(CAR-.9)/2+.2;const end=-a;for(const d of[...DOORS].sort((p,q)=>p-q)){const b=d-DW;if(b>a)sil.box(w,h,b-a,M(x,y,(a+b)/2));a=Math.max(a,d+DW)}if(end>a)sil.box(w,h,end-a,M(x,y,(a+end)/2))};for(const s of[-1,1]){strip(s*1.555,1.65,.03,.035);sil.box(.045,.04,CAR-1.3,M(s*1.497,3.235,0));sil.box(.03,.05,CAR-1.3,M(s*1.5,.86,0));
    for(const z of Z.seams)for(const[a,b]of[[.94,1.15],[1.15,1.65],[1.67,2.2],[2.2,2.6],[2.6,3.0],[3.0,3.2]])blk.box(.008,(b-a)*1.01,.010,M(s*(fx((a+b)/2)-.001),(a+b)/2,z,0,0,Math.atan((fx(a)-fx(b))/(b-a))*s),[.7,.7,.7])}
  // window units: rounded black gasket, tinted glass
  const frame=(z,w,y0,y1,s,sliding,sign)=>{const sh=rr(-w/2-.045,w/2+.045,y0-.045,y1+.045,.11);sh.holes.push(rr(-w/2+.03,w/2-.03,y0+.03,y1-.03,.085,T.Path));const g=new T.ExtrudeGeometry(sh,{depth:.035,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:6}),yc=(y0+y1)/2,tilt=(fx(y1)-fx(y0))/(y1-y0);
    const m=M(s*(fx(yc)-.012),yc,z,s*Math.PI/2).multiply(M(0,-yc,0)),k=new T.Matrix4().makeRotationX(0);blk.add(g,m.multiply(k));
    const pg=new T.PlaneGeometry(w-.02,y1-y0-.02);gls.add(pg,M(s*(fx(yc)-.004),yc,z,s*Math.PI/2,s*0));if(sliding)blk.box(.03,y1-y0,.05,M(s*(fx(yc)+.004),yc,z));
    if(sign)scr.add(new T.PlaneGeometry(w-.1,.235),M(s*(fx(yc)-.03),y1-.16,z,s*Math.PI/2))};
  for(const s of[-1,1]){frame(-9.34,1.04,2.04,3.0,s,true);WINS.forEach(([c,w],i)=>frame(c,w,2.04,3.0,s,false,Z.signs.includes(i)))}
  // door pockets
  for(const s of[-1,1])for(const d of DOORS){for(const e of[-1,1])blk.box(.10,D1-D0,.04,M(s*1.505,(D0+D1)/2,d+e*(DW-.012)));blk.box(.10,.05,DW*2,M(s*1.47,D1-.01,d));sil.box(.16,.035,DW*2,M(s*1.49,D0,d),[.8,.8,.8])}
  // door leaves, drawn for the centre-closed position; [front leaf, rear leaf] x [body, gasket, glass]
  const leaf=e=>s=>{const b=new Builder(),k=new Builder(),g=new Builder();for(const d of DOORS){const c=d+e*(DW/2-.004),W=DW-.012,sh=rr(-W/2,W/2,D0+.02,D1-.02,.015);sh.holes.push(rr(-.215,.215,1.90,2.84,.09,T.Path));const q=new T.ExtrudeGeometry(sh,{depth:.032,bevelEnabled:false,curveSegments:6});const U=q.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*.5,U.getY(i)*.5);
      b.add(q,M(s*1.474,0,c,s*Math.PI/2));const f=rr(-.235,.235,1.88,2.86,.105);f.holes.push(rr(-.195,.195,1.92,2.82,.075,T.Path));k.add(new T.ExtrudeGeometry(f,{depth:.012,bevelEnabled:false,curveSegments:6}),M(s*1.504,0,c,s*Math.PI/2));k.box(.04,D1-D0-.05,.022,M(s*1.49,(D0+D1)/2,d+e*.012));k.box(.004,.62,.05,M(s*1.470,2.42,d+e*.052),[75,56,2]);g.add(new T.PlaneGeometry(.41,.92),M(s*1.496,2.37,c,s*Math.PI/2))}return[b,k,g].map(x=>x.geometry())};
  const leaves={};for(const s of[-1,1])leaves[s]=[leaf(-1)(s),leaf(1)(s)];
  // ribbed roof
  {const z0=-HL+NOSE,z1=HL-NOSE,pts=[...ROOF.map(([x,y])=>[-x,y]),...ROOF.slice(0,-1).reverse()];let u=0;for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);roof.quad([a[0],a[1],z1],[b[0],b[1],z1],[b[0],b[1],z0],[a[0],a[1],z0],[0,u/3.2,0,(u+l)/3.2,8,(u+l)/3.2,8,u/3.2]);u+=l}
    /* the air conditioning sits inside the roof: from outside there is only its grille, level with the metal around it. Nothing sticks up (the user, 2 Jan 2027) */
    const ry=x=>{x=Math.abs(x);for(let i=1;i<ROOF.length;i++)if(x>=ROOF[i][0]){const[a,A]=ROOF[i-1],[b,B]=ROOF[i];return B+(A-B)*(x-b)/(a-b||1)}return ROOF[ROOF.length-1][1]},XS=[-.62,...ROOF.flatMap(([x])=>x<.6?[-x,x]:[]),.62].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.01),flat=(z0,z1,u,col)=>{for(let i=1;i<XS.length;i++){const a=XS[i-1],b=XS[i];roof.quad([a,ry(a)+u,z1],[b,ry(b)+u,z1],[b,ry(b)+u,z0],[a,ry(a)+u,z0],[0,0,0,0,0,0,0,0],col)}};
    for(const z of[-4.9,5.3]){flat(z-1.72,z+1.72,.004,[.62,.62,.62]);for(let k=0;k<11;k++)flat(z-1.56+k*.3,z-1.44+k*.3,.007,[.16,.16,.16])}}
  G0={};
  // interior: pale walls, red benches, yellow poles, twin light strips
  inn.box(2.9,.05,CAR-1.3,M(0,1.12,.3),[.075,.095,.105]);inn.quad([-1.38,3.22,-9],[1.38,3.22,-9],[1.38,3.22,10.15],[-1.38,3.22,10.15],[0,0,0,0,0,0,0,0],[.62,.62,.60]);inn.box(2.9,2.3,.05,M(0,2.1,-8.62),[.05,.05,.055]);
  cabin(inn,lit,card,{x:1.40,cx:1.20,top:3.06,ceil:3.21,skin:fx,wins:WINS,wy:[2.04,3.0],rad:.085,doors:DOORS,dw:DW,dy:D1,z0:-8.55,z1:HL-.45,stl,...IN});
  // trucks and underframe
  for(const z of[-7.0,7.0]){for(const x of[-1.0,1.0]){const f=new T.Shape([[-1.5,.42],[-1.5,.56],[-1.1,.62],[-.6,.5],[.6,.5],[1.1,.62],[1.5,.56],[1.5,.42],[1.1,.34],[-1.1,.34]].map(q=>new T.Vector2(...q)));const g=new T.ExtrudeGeometry(f,{depth:.13,bevelSize:.015,bevelThickness:.015,bevelSegments:1});und.add(g,M(x-Math.sign(x)*.06,.02,z,Math.PI/2),[1.7,1.65,1.6]);
      und.add(new T.CylinderGeometry(.23,.25,.24,20),M(x,.74,z),[.55,.55,.55]);und.add(new T.CylinderGeometry(.27,.27,.03,20),M(x,.86,z),[1.8,1.8,1.8]);for(const w of[-1.05,1.05]){und.add(new T.CylinderGeometry(.13,.13,.12,14),M(x*1.07,.36,z+w,0,0,Math.PI/2),[1.9,1.9,1.85]);und.add(new T.CylinderGeometry(.075,.075,.2,10),M(x,.56,z+w*.72),[1.6,1.2,.35])}
      und.add(new T.CylinderGeometry(.035,.035,.75,8),M(x*1.05,.6,z+.35,0,1.1),[1.9,1.6,.4])}
    for(const w of[-1.05,1.05]){for(const x of[-.75,.75]){whl.add(new T.CylinderGeometry(.355,.355,.12,40),M(x,.355,z+w,0,0,Math.PI/2),[.62,.6,.58]);whl.add(new T.CylinderGeometry(.385,.385,.028,40),M(x*.915,.355,z+w,0,0,Math.PI/2),[.55,.53,.5]);und.add(new T.CylinderGeometry(.2,.2,.125,24),M(x*1.004,.355,z+w,0,0,Math.PI/2),[.8,.55,.4])}und.add(new T.CylinderGeometry(.07,.07,1.5,12),M(0,.355,z+w,0,0,Math.PI/2),[.8,.7,.6]);und.box(.7,.38,.5,M(.1,.42,z+w*.55),[.9,.9,.95])}
    for(const s of[-1,1]){und.box(.2,.07,.55,M(s*1.22,.25,z),[1.5,1.1,.6]);und.box(.26,.03,.2,M(s*1.42,.115,z),[1.9,1.8,1.7])}und.box(2.0,.22,.55,M(0,.66,z))}
  const r=rng(9);for(const s of[-1,1])for(const[z,w,h]of[[-4.3,1.5,.5],[-2.5,1.7,.44],[-.5,1.9,.52],[1.6,1.6,.4],[3.6,1.8,.5],[5.0,.6,.36]]){und.box(.72,h,w,M(s*1.02,.82-h/2,z),[1.5+r(),1.5+r()*.6,1.6]);for(let k=0;k<4;k++)und.box(.02,h*.6,.03,M(s*1.39,.82-h/2,z-w*.3+k*w*.2),[.4,.4,.4]);und.box(.02,.05,w*.5,M(s*1.39,.80-h*.9,z),[2.4,2.4,2.4])}
  for(const x of[-.3,.1,.42])und.add(new T.CylinderGeometry(.035,.035,9,8),M(x,.62,0,0,Math.PI/2),[1.3,1.2,1.1]);und.box(2.9,.14,CAR-1.2,M(0,.86,.2),[.6,.6,.6]);
  return Z.geo=Object.assign(G0,{sil:sil.geometry(),red:red.geometry(),blk:blk.geometry(),gls:gls.geometry(),inn:inn.geometry(),stl:stl.geometry(),lit:lit.geometry(),und:und.geometry(),whl:whl.geometry(),roof:roof.geometry(),scr:scr.geometry(),card:card.geometry(),leaves,cab:cabEnd()});
}
// ---- cab end: red shell curving into a glossy black mask, lamps, gates, steps, coupler
function outline(k,ky=k){const p=[];const add=(x,y)=>p.push([x*k,2.2+(y-2.2)*ky]);for(const[y,x]of PROF)add(-x,y);for(const[x,y]of ROOF.slice(1))add(-x,y);for(const[x,y]of ROOF.slice(0,-1).reverse())add(x,y);for(const[y,x]of PROF.slice().reverse())add(x,y);return p}
// A raised rounded frame that follows the curve of the front: outer size, band width, height above the skin.
export function ring(b,zf,x0,x1,y0,y1,r,w,h,col){
  const pt=(o,t)=>{const a0=x0-o,a1=x1+o,b0=y0-o,b1=y1+o,q=Math.max(.012,r+o),W=a1-a0-2*q,H=b1-b0-2*q,C=q*Math.PI/2,L=2*(W+H)+4*C;let d=t*L;
    for(const[l,f]of[[W,u=>[a0+q+u,b0]],[C,u=>[a1-q+Math.sin(u/q)*q,b0+q-Math.cos(u/q)*q]],[H,u=>[a1,b0+q+u]],[C,u=>[a1-q+Math.cos(u/q)*q,b1-q+Math.sin(u/q)*q]],[W,u=>[a1-q-u,b1]],[C,u=>[a0+q-Math.sin(u/q)*q,b1-q+Math.cos(u/q)*q]],[H,u=>[a0,b1-q-u]],[C,u=>[a0+q-Math.cos(u/q)*q,b0+q-Math.sin(u/q)*q]]]){if(d<=l)return f(d);d-=l}return[a0+q,b0]};
  const N=72,P=(o,t,z)=>{const[x,y]=pt(o,t);return[x,y,zf(x)-z]};for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N,u=[0,0,0,0,0,0,0,0];b.quad(P(w,c,h),P(w,a,h),P(0,a,h),P(0,c,h),u,col);b.quad(P(w,c,-.02),P(w,a,-.02),P(w,a,h),P(w,c,h),u,col);b.quad(P(0,c,h),P(0,a,h),P(0,a,-.02),P(0,c,-.02),u,col)}}
// What you see through the cab windows: a dim lit cab with the motorperson in the right-hand seat.
export function cabGlow(E,X,Y,p,wins,k=1){const c=(r,g,b)=>`rgb(${r*k|0},${g*k|0},${b*k|0})`;for(const[x0,x1,y0,y1,r]of wins){E.save();E.beginPath();E.roundRect(X(x0),Y(y1),(x1-x0)*p,Y(y0)-Y(y1),r);E.clip();const g=E.createLinearGradient(0,Y(y1),0,Y(y0));g.addColorStop(0,c(30,28,25));g.addColorStop(.35,c(46,43,38));g.addColorStop(1,c(10,10,10));E.fillStyle=g;E.fillRect(0,0,2000,2000);
    E.fillStyle=c(20,19,18);E.fillRect(X(-.62),Y(2.9),.05*p,p*2);E.fillRect(X(.55),Y(2.9),.05*p,p*2);E.fillStyle=c(74,70,60);E.fillRect(X(-1.1),Y(2.82),.42*p,.05*p);
    const m=X(-.86);E.fillStyle=c(9,9,11);E.beginPath();E.roundRect(m-.2*p,Y(2.42),.4*p,p,30);E.fill();E.fillStyle=c(30,34,44);E.beginPath();E.roundRect(m-.24*p,Y(2.30),.48*p,p,46);E.fill();E.fillStyle=c(120,92,14);E.fillRect(m-.15*p,Y(2.27),.07*p,p);E.fillRect(m+.08*p,Y(2.27),.07*p,p);E.fillStyle=c(74,50,36);E.beginPath();E.ellipse(m,Y(2.46),.085*p,.115*p,0,0,7);E.fill();E.fillStyle=c(12,12,14);E.beginPath();E.ellipse(m,Y(2.525),.095*p,.06*p,0,3.1,6.3);E.fill();E.fillRect(m-.1*p,Y(2.53),.2*p,.018*p);
    E.fillStyle=c(16,17,18);E.fillRect(X(-1.4),Y(1.98),.95*p,p);E.fillStyle=c(20,60,84);E.fillRect(X(-1.12),Y(1.97),.2*p,.02*p);E.fillStyle=c(28,26,23);E.fillRect(X(.78),Y(2.7),.34*p,p*.5);E.restore()}}
// The glass of the front: the two big windows [inner edge, outer edge, bottom, top], the door's [half its width, bottom, top], the sign's
const CW=[.615,1.335,1.95,3.085],CD=[.335,1.95,3.085],CS=[.665,3.205,3.53],BOWC=.24,RIM=.958;
function cabEnd(){
  const red=new Builder(),chr=new Builder(),blk=new Builder(),lit=new Builder(),tail=new Builder(),F=-HL;
  // loft rings: [scale, z]
  /* a crisp fold round the front, and only a thin rim of colour outside the black */const rings=[[1,F+NOSE],[1.004,F+NOSE-.02],[1.002,F+.26],[.998,F+.15],[.988,F+.085],[.972,F+.060],[RIM-.006,F+.055]],O=rings.map(([k,z])=>outline(k,k<1?1-(1-k)*.8:k).map(([x,y])=>[x,y,z+BOWC*Math.pow(Math.abs(x)/1.56,2.4)*(z<F+.3?1:0)])),n=O[0].length;
  const P=[],I=[],C=[],U=[];O.forEach((o,i)=>o.forEach((q,k)=>{P.push(...q);C.push(1,1,1);U.push(k/n,i/6)}));for(let i=0;i<O.length-1;i++)for(let k=0;k<n-1;k++){const a=i*n+k,b=a+n;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();red.add(g,M());
  // mask: polar grid, bowed back toward the corners
  const zf=(x)=>F+.055+BOWC*Math.pow(Math.abs(x)/1.56,2.4),mask=(()=>{const o=outline(RIM,1-(1-RIM)*.8),p=[],u=[],ix=[],R=12,cy=2.05,c=o.concat([o[0]]),m=c.length;for(let r=0;r<=R;r++)for(const[x0,y0]of c){const t=r/R,x=x0*t,y=cy+(y0-cy)*t;p.push(x,y,zf(x));u.push(.5-x/3.12,(y-.75)/3.05)}for(let r=0;r<R;r++)for(let k=0;k<m-1;k++){const a=r*m+k,b=a+m;ix.push(a,a+1,b,a+1,b+1,b)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];q.setIndex(ix);q.computeVertexNormals();return q})();
  const K=noseKit({blk,chr,F,zf,kb:115,kc:1.5}),{on,mb,mc}=K,G=[.42,.42,.44];
  // rounded rubber round the big windows, the door's and the sign, held by a row of screws
  for(const g of[-1,1]){const x0=g>0?CW[0]:-CW[1],x1=g>0?CW[1]:-CW[0];ring(blk,zf,x0,x1,CW[2],CW[3],.12,.052,.026,G);ring(blk,zf,x0+.012,x1-.012,CW[2]+.012,CW[3]-.012,.11,.014,.034,[1.1,1.1,1.14]);for(let i=0;i<5;i++)for(const y of[CW[2]-.026,CW[3]+.026])K.bolt(x0+.10+i*(x1-x0-.20)/4,y,.030,.007,mc(.16));for(let i=0;i<7;i++)for(const x of[x0-.026,x1+.026])K.bolt(x,CW[2]+.12+i*(CW[3]-CW[2]-.24)/6,.030,.007,mc(.16));K.bolt((x0+x1)/2,CW[3]-.05,.012,.022,mc(.55))}
  ring(blk,zf,-CD[0],CD[0],CD[1],CD[2],.10,.045,.032,[1.0,1.0,1.02]);ring(blk,zf,-CS[0],CS[0],CS[1],CS[2],.05,.045,.028,[.6,.6,.62]);ring(blk,zf,-CS[0]-.05,CS[0]+.05,CS[1]-.05,CS[2]+.05,.08,.012,.012,[1.5,1.5,1.5]);
  // the door: its joints, two levers, hinges, handrails
  for(const x of[-.455,.455])blk.box(.026,2.17,.04,on(x,2.065),[.35,.35,.36]);for(const x of[-.438,.438])blk.box(.008,2.15,.03,on(x,2.065,.026),[3,3,3.1]);blk.box(.90,.030,.04,on(0,3.150),[.5,.5,.5]);
  for(const y of[1.70,2.66]){chr.box(.052,.115,.020,on(.392,y,.020),mc(.72));chr.add(new T.CylinderGeometry(.008,.019,.17,10),on(.300,y,.060).multiply(M(0,0,0,0,0,Math.PI/2)),mc(.78));chr.add(new T.CylinderGeometry(.018,.018,.05,10),on(.388,y,.038).multiply(M(0,0,0,0,Math.PI/2)),mc(.70))}
  for(const y of[1.25,2.05,2.85]){blk.box(.050,.15,.030,on(-.455,y,.018),[2.2,2.2,2.3]);for(const e of[-.05,.05])K.bolt(-.455,y+e,.036,.007,mc(.30))}
  for(const s of[-1,1]){K.rail(s*.522,1.24,2.64,.0165,mc(.74),mb(.045,.048,.055));
    // lamps: a round cluster in a polished dish, red bars outside of it and beside the sign
    chr.add(new T.CylinderGeometry(.138,.146,.030,36),on(s*.775,1.285,.008).multiply(M(0,0,0,0,Math.PI/2)),mc(.62));K.lamp(lit,s*.775,1.285,.088,{c:mc(.80),w:.016,screws:0,flat:.35,out:.020});for(let i=0;i<8;i++){const a=i*.785;chr.add(new T.SphereGeometry(.0085,7,5),on(s*.775,1.285,.026).multiply(M(Math.cos(a)*.122,Math.sin(a)*.122,0)),mc(.30))}
    K.bars(tail,s*1.055,1.290);K.bars(tail,s*1.020,3.300);K.gateNew(s);K.stepNew(s)}
  K.wiper(.765,1.815,1.02,.02,-1);
  lit.box(.155,.034,.03,on(0,3.640,.012),[.9,.42,.05]);chr.add(new T.TorusGeometry(.03,.006,6,20),on(0,3.640,.014).multiply(new T.Matrix4().makeScale(3.1,1,1)),mc(.45));
  // the ribbed step across the front, grey as a tyre, with the painted corners showing on either side; the coupler
  for(let k=0;k<4;k++){const q=new T.Shape(),w=1.17-k*.012;q.moveTo(-w,.16);q.quadraticCurveTo(0,-.56,w,.16);q.lineTo(w,.5);q.lineTo(-w,.5);blk.add(new T.ExtrudeGeometry(q,{depth:.040,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:1,curveSegments:26}),M(0,.958-k*.062,F+.10,0,Math.PI/2),mb(.070,.074,.082))}blk.box(1.7,.20,.10,M(0,.84,F+.12),mb(.02));K.tread(.968,.46,-.02,.14);K.coupler({crrc:true});for(const x of[-.86,.86])blk.box(.22,.24,.20,M(x,.60,F+.14),mb(.05));
  // the end that meets the other car of the pair looks just the same, with its lamps out
  {const B=mark(blk);turn(blk,[0,0],blk,null,B);turn(lit,[0,0],blk,[5,5,5]);turn(tail,[0,0],blk,[8,.35,.3]);turn(red);turn(chr)}
  return{red:red.geometry(),mask,chr:chr.geometry(),blk:blk.geometry(),lit:lit.geometry(),tail:tail.geometry()};
}
const ORNG=[.98,.50,2.16,2.84];
function maskMaps(dest,num,Z=STD){
  const W=1024,H=1000,[a,A]=cv(W,H),[e,E]=cv(W,H),[o,O]=cv(W,H),X=x=>(x/3.12+.5)*W,Y=y=>H-(y-.75)/3.05*H,p=W/3.12;A.fillStyle='#0b0c0e';A.fillRect(0,0,W,H);O.fillStyle='rgb(0,46,20)';O.fillRect(0,0,W,H);E.fillStyle='#000';E.fillRect(0,0,W,H);
  const box=(g,x0,x1,y0,y1,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(X(x0),Y(y1),(x1-x0)*p,(y1-y0)*H/3.05,r);g.fill()};
  /* the red comes round the lower corners */for(const q of[[-1.6,-1.16],[1.16,1.6]]){box(A,q[0],q[1],.70,1.10,10,Z.css);box(O,q[0],q[1],.70,1.10,10,'rgb(0,80,10)')}box(A,-.42,.42,.98,3.145,8,'#131518');box(O,-.42,.42,.98,3.145,8,'rgb(0,95,30)');
  for(const q of[[-CW[1]-.03,-CW[0]+.03,CW[2]-.03,CW[3]+.03],[CW[0]-.03,CW[1]+.03,CW[2]-.03,CW[3]+.03],[-CD[0]-.025,CD[0]+.025,CD[1]-.025,CD[2]+.025]]){box(A,q[0]-.03,q[1]+.03,q[2]-.03,q[3]+.03,34,'#040405');box(O,q[0]-.03,q[1]+.03,q[2]-.03,q[3]+.03,34,'rgb(0,170,0)');box(A,...q,28,'#0f161a');box(O,...q,28,'rgb(0,8,110)')}
  const FW=[[-CW[1],-CW[0],CW[2],CW[3],38],[CW[0],CW[1],CW[2],CW[3],38]],FD=[-CD[0],CD[0],CD[1],CD[2],32];cabGlow(E,X,Y,p,FW,.62);const gr=E.createLinearGradient(0,Y(CD[2]),0,Y(CD[1]));gr.addColorStop(0,'#4a463e');gr.addColorStop(1,'#14120f');box(E,...FD,gr);
  // stickers, latch plates and panel joints on the black mask
  A.strokeStyle='#26282b';A.lineWidth=3;for(const x of[-.47,.47]){A.beginPath();A.moveTo(X(x),Y(3.17));A.lineTo(X(x),Y(1.0));A.stroke()}A.beginPath();A.moveTo(0,Y(3.165));A.lineTo(W,Y(3.165));A.moveTo(0,Y(1.03));A.lineTo(W,Y(1.03));A.stroke();
  exitSign(A,E,X,Y,p,0,3.000,.20);sticker(A,X,Y,p,0,1.875,.19,.030,'#2a6b52',['PUSH DOOR TO OPEN']);sticker(A,X,Y,p,.80,1.835,.07,.05,'#c8c8c4',['','']);sticker(A,X,Y,p,.33,2.35,.05,.10,'#b9b9b4',[]);
  tlogo(A,X(0),Y(1.56),62,Z.logo,'#131518');box(A,-.235,.235,1.115,1.305,4,'#050506');A.fillStyle='#f4f4f1';A.textAlign='center';A.font='700 58px Helvetica,Arial';A.fillText(num,X(0),Y(1.148));
  {const g=A.createLinearGradient(0,Y(1.55),0,H);g.addColorStop(0,'rgba(96,88,78,0)');g.addColorStop(1,'rgba(96,88,78,.26)');A.fillStyle=g;A.fillRect(0,Y(1.55),W,H)}
  box(A,-CS[0]-.02,CS[0]+.02,CS[1]-.02,CS[2]+.02,12,'#020202');const l=crrc(dest);E.drawImage(l,X(-.66),Y(3.512),1.32*p,.290*H/3.05);const dim=mode=>{const[d,D]=cv(W/2,H/2);D.scale(.5,.5);D.fillStyle='#000';D.fillRect(0,0,W,H);endGlow(D,X,Y,p,[...FW,FD],mode=='pax'?.42:.62,mode,Z==STD?'#4a0d10':'#6a3408');if(mode=='cab')D.drawImage(l,X(-.66),Y(3.512),1.32*p,.290*H/3.05);return ctex(d)};return{map:ctex(a),em:ctex(e),orm:new T.CanvasTexture(o),cab:dim('cab'),pax:Z.pax??=dim('pax')};
}
let TX;export const tx=()=>TX||(TX={brush:(()=>{const f=fbm(6,4,3),g=fbm(64,3,8);const s=surface((x,y)=>{const n=f(x,y),q=g(x*.06,y);return[q*.35+n*.1,.78+.1*q+.06*n,.79+.1*q+.06*n,.8+.1*q+.06*n,.20+.16*q+.22*n,1]},{bump:.18});for(const k of['map','normalMap','roughnessMap'])s[k].repeat.set(.5,1);return s})(),
  ribs:(()=>{const s=surface((x,y)=>{const w=y*30%1,r=w<.55?1:0,k=.74*(.8+.2*r);return[r*.6+Math.sin(w*6.28)*.12,k,k*1.01,k*1.03,.5,1]},{size:512,bump:1.1});return s})()});
// Everything a train of any fleet needs once its cars exist: follow the track, pick up light, work the doors.
export const WRECK={close:4.6,wait:.55,slam:.42};
export function rig(track,list,U,DZ,open,post,kz=1/* how long a car is, next to a Red Line one */,uneven=false){const CAR_=CAR*kz,PITCH_=CAR_+GAP,TR=7*kz;
  const v=new T.Vector3();
  // the red light on every door post inside (js/interior.js puts the plate there): it flashes while the doors chime and shut, and nothing shows outside
  const lamp=new T.MeshBasicMaterial({color:new T.Color(2.4,.10,.012)}),n=DZ.length,bulbs=(s,L)=>{const b=new Builder();for(const j of L){const[x,y,z]=lampAt(post,s,DZ[j],j,n);b.add(new T.SphereGeometry(.0205,14,7,0,Math.PI*2,0,Math.PI/2),M(x-s*.002,y,z,0,0,s*Math.PI/2))}const m=new T.Mesh(b.geometry(),lamp);m.visible=m.castShadow=false;return m};
  if(post)for(const c of list){const u=c.userData,inner=u.leaves[1][0].parent;u.door={};for(const s of[-1,1])inner.add(u.door[s]=bulbs(s,DZ.map((_,j)=>j)))}
  // which doors are chiming: right and left in the direction of travel
  const flash=(r,l)=>{if(post)for(const c of list){const u=c.userData;for(const s of[-1,1])u.door[s].visible=!!((u.flip?-s:s)>0?r:l)}};
  // one door that has given up: {i car, s side of travel, j door}. Its leaves stay where they are while the others slide, and its light stays on. fault() mends it
  let bad=null;const fault=q=>{if(bad){for(const[m,g]of bad.was)m.geometry=g;for(const m of bad.own)m.parent.remove(m);bad=null}if(!q||!post)return;const u=list[q.i].userData,s=u.flip?-q.s:q.s;bad={q,was:[],own:[]};
    const cut=(g,keep)=>{if(!g.index)g.setIndex(new T.BufferAttribute(Uint32Array.from({length:g.attributes.position.count},(_,i)=>i),1));const N=g.index.count/n,a=g.index.array,o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(new T.BufferAttribute(keep?a.slice(q.j*N,(q.j+1)*N):Uint32Array.from([...a.slice(0,q.j*N),...a.slice((q.j+1)*N)]),1));o.boundingSphere=g.boundingSphere;o.boundingBox=g.boundingBox;return o};
    for(const g of u.leaves[s])for(const m of[...g.children]){const w=m.geometry,e=new T.Mesh(cut(w,true),m.material);e.castShadow=m.castShadow;e.receiveShadow=true;e.renderOrder=m.renderOrder;bad.was.push([m,w]);m.geometry=cut(w,false);g.parent.add(e);bad.own.push(e)}
    const l=bulbs(s,[q.j]);l.visible=true;l.scale.setScalar(1.0004);u.leaves[s][0].parent.add(l);bad.own.push(l)};
  const ra=[0,0,0],rb=[0,0,0];const place=(s,lat=()=>0,dir=1,rough=null,body=null)=>{list.forEach((c,i)=>{const mid=s-dir*(CAR_/2+i*PITCH_);if(rough){rough(mid+dir*TR,ra);rough(mid-dir*TR,rb)}const a=track.point(mid+dir*TR,lat(mid+dir*TR)+(rough?ra[1]:0)),b=track.point(mid-dir*TR,lat(mid-dir*TR)+(rough?rb[1]:0));if(rough){a[1]+=ra[0];b[1]+=rb[0]}c.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);const dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2];c.rotation.set(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dx,-dz),rough?.7*ra[2]+.3*rb[2]:0,'YXZ');if(body){const q=body.at(i),e=c.rotation.y;c.rotation.x+=q.p;c.rotation.z+=q.r;c.position.y+=q.y;c.position.x-=Math.sin(e)*q.x;c.position.z-=Math.cos(e)*q.x}c.updateMatrixWorld()})};
  const relight=lamps=>list.forEach((c,i)=>{for(const k of[0,1]){v.set(0,0,k?5.4:-5.4).applyMatrix4(c.matrixWorld);sample(U,i*2+k,v.x,v.y,v.z,lamps,2.3)}});
  // side: +1 right-hand platform in the direction of travel, -1 left, 0 both
  // left: opening of the left side when the two sides move separately (o is then the right side)
  // shut (only the wrecks have it): seconds since they began to close. In every car one leaf slams at once; the other thinks about it, then drags itself across in lurches
  const limp=(t,late)=>{const u=Math.max(0,Math.min(1,(t-WRECK.wait-late)/(WRECK.close-WRECK.wait-.35)));return 1-u+Math.sin(u*Math.PI*8)/(Math.PI*8)*.94},bang=(t,late)=>{const u=Math.max(0,Math.min(1,(t-late)/WRECK.slam));return 1-u*u};
  const doors=(o,side,left,shut)=>{for(const[n,c]of list.entries()){const u=c.userData;for(const s of[-1,1]){const t=left!=null?((u.flip?-s:s)>0?o:left)*open:(side==0||s==(u.flip?-side:side))?o*open:0;const q=t/open;if(uneven&&shut!=null&&t>0){const late=[0,.13,.05,.22,.09,.30][n%6],k=n%2^(s>0?0:1);u.leaves[s][k].position.z=(k?1:-1)*open*bang(shut,late);u.leaves[s][1-k].position.z=(k?-1:1)*open*limp(shut,late);continue}/* uneven: one tired leaf runs ahead of the other */u.leaves[s][0].position.z=-(uneven?open*Math.pow(q,1.55):t);u.leaves[s][1].position.z=uneven?open*Math.pow(q,.62):t}}};
  // where the doors that work are, on one side (side 0: every door there is)
  const doorS=(s,side=0)=>list.flatMap((c,i)=>DZ.flatMap((d,j)=>bad&&side&&bad.q.i==i&&bad.q.s==side&&bad.q.j==j?[]:[s-CAR_/2-i*PITCH_-(i%2?-d:d)*kz]));
  return{place,relight,doors,doorS,flash,fault};
}
// where the poles stand along a car (js/interior.js puts them there): at the ends of the benches, and on the old cars two more along each long bench
/* where the passenger view sits, in metres of the car: between two doors, whether there are three of them or four */export const seatAt=k=>k==1900?.45:k==1800?.95:-2.15;
export const poleZ=(b,style)=>b.flatMap(([c,w])=>[c-w/2-.035,c+w/2+.035,...(style<2&&w>3?[c-w/6,c+w/6]:[])]).filter(z=>Math.abs(z)<8.2);
// Riders: one to a seat, and some standing. In the car with the passenger camera nobody sits or stands on top of the viewer.
export function ride(inner,rm,r,zs,seed,near,eye,stand,x=1.13,px=.91,poles=[],room=[-8,8.5]){const free=[];for(const s of[-1,1])for(const z of zs)if(!(near&&s>0&&Math.abs(z-eye)<1.15))free.push([s,z]);for(let i=free.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[free[i],free[j]]=[free[j],free[i]]}
  const n=Math.min(free.length,13),n2=SPARE?free.length:n,r2=rng(seed+5),m=crowdMesh(n2,rm,seed+1,true,near?1:.55);for(let k=0;k<n2;k++){const R=k<n?r:r2,h=sitting(R);m.setMatrixAt(k,M(free[k][0]*x,1.165+lift(h),free[k][1]+(R()-.5)*.05,free[k][0]*Math.PI/2+(R()-.5)*.2,0,0,h))}m.userData.riders='sit';const all=[m],usual=[n];
  // most of those standing have a hand round one of the real poles; the rest trust their balance in the aisle
  if(stand){const L=[],H=poles.flatMap(z=>[[-1,z],[1,z]]).filter(([s,z])=>!near||Math.abs(z-eye)>1.5);for(let i=H.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[H[i],H[j]]=[H[j],H[i]]}const ok=(x,z)=>L.every(q=>Math.hypot(q[0]-x,q[1]-z)>.62);let g=0;
    for(const[s,z]of H){if(L.length>=Math.round(stand*.75))break;const a=-s*Math.PI/2+(r()-.5)*.9,c=Math.cos(a),n=Math.sin(a),k=tall(r),x=s*px-(.209*c+.378*-n)*k,w=z-(-.209*n-.378*c)*k;if(Math.abs(x)<.58&&ok(x,w))L.push([x,w,a,k])}const held=L.length;
    while(L.length<stand&&g++<200){const z=room[0]+r()*(room[1]-room[0]),x=(r()<.5?-1:1)*(.08+r()*.26);if(!(near&&Math.abs(z-eye)<2.4)&&ok(x,z)||g>190)L.push([x,z,(r()<.5?-1:1)*(1.2+r()*.7),tall(r)])}
    /* a full car: more of them down the aisle */for(let i=0;SPARE&&i<400&&L.length<stand+12;i++){const z=room[0]+r2()*(room[1]-room[0]),x=(r2()<.5?-1:1)*(.10+r2()*.38);if(!(near&&Math.abs(z-eye)<2.4)&&ok(x,z))L.push([x,z,(r2()<.5?-1:1)*(1.2+r2()*.7),tall(r2)])}
    const q=crowdMesh(L.length,rm,seed+2,false,near?1:.55,i=>i<held);q.userData.riders='stand';L.forEach((p,k)=>q.setMatrixAt(k,M(p[0],1.15,p[1],p[2],0,0,p[3])));all.push(q);usual.push(stand)}
  all.forEach((q,i)=>{q.castShadow=false;q.computeBoundingSphere();q.frustumCulled=true;inner.add(q);aboard(q,usual[i],i>0)})}
export function makeTrain(track,{dest='ASHMONT',cars=6,first=1904,riders=true,seed=1,spec=STD}={}){
  const Z=spec,{DOORS,IN}=Z,S=shared(Z),B=tx(),U=dynU(),root=new T.Group(),P=(m,o)=>patch(m,U,o),st=(o)=>P(new T.MeshStandardMaterial(o));
  const mm=maskMaps(dest,String(first),Z),mats={
    sil:st({...B.brush,color:0xc9cac8,metalness:.80,roughness:1,normalScale:new T.Vector2(.35,.35),vertexColors:true}),red:st({color:Z.paint,roughness:.33,metalness:.08,vertexColors:true}),blk:st({color:0x17181a,roughness:.5,metalness:.15,vertexColors:true}),
    gls:dayGlass(st({depthWrite:false,color:0x1b2526,roughness:.03,metalness:0,transparent:true,opacity:.42,side:T.DoubleSide,envMapIntensity:1.6})),inn:P(new T.MeshStandardMaterial({roughness:.7,vertexColors:true,emissive:0xffffff,envMapIntensity:.1})),
    lit:new T.MeshBasicMaterial({vertexColors:true}),und:st({color:0x1c1b1a,roughness:.82,metalness:.25,vertexColors:true}),whl:st({color:0xa5a3a0,roughness:.35,metalness:.9,vertexColors:true}),
    roof:st({map:B.ribs.map,normalMap:B.ribs.normalMap,color:0x7d8084,roughness:.6,metalness:.5,vertexColors:true}),chr:st({color:0xd4d6d8,roughness:.3,metalness:.85,vertexColors:true}),
    mask:st({map:mm.map,roughnessMap:mm.orm,metalnessMap:mm.orm,roughness:1,metalness:1,emissiveMap:mm.em,emissive:0xffffff,emissiveIntensity:2.2,envMapIntensity:1.3}),maskC:0,maskP:0,scr:new T.MeshBasicMaterial({map:ctex(crrc(dest,98,21,8,true))}),
    head:new T.MeshBasicMaterial({color:new T.Color(9,8.7,8)}),tailOn:new T.MeshBasicMaterial({color:new T.Color(2.5,.030,.022)}),tailOff:st({color:0x4a0a08,roughness:.25}),/* the bars of the leading car burn too (every photo of the user's) */markOn:new T.MeshBasicMaterial({color:new T.Color(1.9,.028,.020)})};
  mats.stl=P(new T.MeshStandardMaterial({roughness:.35,metalness:.1,vertexColors:true,envMapIntensity:.3}),railShader);mats.stl.customProgramCacheKey=()=>'rail';
  for(const[k,m]of[['maskC',mm.cab],['maskP',mm.pax]])mats[k]=st({map:mm.map,roughnessMap:mm.orm,metalnessMap:mm.orm,roughness:1,metalness:1,emissiveMap:m,emissive:0xffffff,emissiveIntensity:2.2,envMapIntensity:1.3});
  mats.scr.color.setScalar(1.8);mats.lit.color.setScalar(1);
  wear(mats.sil,.55,.45);wear(mats.red,.55,.45);wear(mats.roof,.7,.45);
  mats.inn.onBeforeCompile=(f=>s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vColor.rgb*.34;/* a little dimmer in here (user) */')})(mats.inn.onBeforeCompile);mats.inn.customProgramCacheKey=()=>'inn';
  const rm=P(new T.MeshStandardMaterial({roughness:.8,emissive:0xffffff,envMapIntensity:.1}),personShader),old=rm.onBeforeCompile;rm.onBeforeCompile=s=>{old(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vP*.42;')};rm.customProgramCacheKey=()=>'rider';
  const list=[],r=rng(seed*31),lights=[];
  for(let i=0;i<cars;i++){
    const c=new T.Group(),q={sky:1,L:[0,0,0,0,1,0]};c.userData=q;const A=i==0,END=i==cars-1,flip=i%2==1; // cars run in back-to-back pairs, cabs outward
    const inner=new T.Group();if(flip)inner.rotation.y=Math.PI;inner.scale.set(Z.kx,1,Z.kz);c.add(inner);
    const add=(g,m,p=inner,sh=true)=>{const e=new T.Mesh(g,m);e.castShadow=sh;e.receiveShadow=true;p.add(e);return e};
    for(const k of['sil','red','blk','roof','und','whl','inn','stl']){const e=add(S[k],mats[k]);e.name=k;if(k=='whl')e.scale.x=1/Z.kx/* the rails are as far apart as ever */}for(const[g,m]of[[S.lit,mats.lit],[S.card,cardMaterial()],[S.scr,mats.scr]])add(g,m,inner,false).name='trimmings';const gl=add(S.gls,mats.gls,inner,false);gl.renderOrder=4;
    q.leaves={};for(const s of[-1,1]){q.leaves[s]=[-1,1].map((e,k)=>{const g=new T.Group();inner.add(g);S.leaves[s][k].forEach((x,j)=>{const m=add(x,[mats.sil,mats.blk,mats.gls][j],g,j==0);if(j==2)m.renderOrder=4});return g})}q.flip=flip;q.glassDoors={z:Z.DOORS,w:DW,k:inner.scale.z};
    add(S.cab.red,mats.red);add(S.cab.mask,A?mats.mask:mats.maskC);add(S.cab.mask,mats.maskP).rotation.y=Math.PI;{const w=ORNG;add(endPanes(Z==STD?1900:1400,i,{z0:-8.55,z1:HL-.45,a:w,b:w}),endMat(Z==STD?1900:1400),inner,false).name='trimmings'}add(S.cab.chr,mats.chr);add(S.cab.blk,mats.blk);const lead=A&&!flip,rear=END&&flip;
    const lamp=add(S.cab.lit,lead?mats.head:mats.blk,inner,false);lamp.visible=true;add(S.cab.tail,rear?mats.tailOn:lead?mats.markOn:mats.tailOff,inner,false);
    // fleet number and T roundel on each flank
    const[pc,pg]=cv(256,420);pg.clearRect(0,0,256,420);pg.fillStyle='#0c0d0e';pg.fillRect(40,8,176,72);pg.fillStyle='#f2f2ef';pg.font='700 62px Helvetica,Arial';pg.textAlign='center';pg.fillText(String(first+i),128,66);tlogo(pg,128,270,118,Z==STD?'#a3101b':'#17181a','#c9cbcd');const pm=st({map:ctex(pc),transparent:true,roughness:.4,metalness:.3});
    for(const s of[-1,1]){const e=add(new T.PlaneGeometry(.52,.853),pm,inner,false);e.position.set(s*1.562,2.56,Z==STD?-8.0:-8.08);e.rotation.y=s*Math.PI/2;e.renderOrder=2}
    if(riders)ride(inner,rm,r,seats(IN),seed*100+i*7,i==2,.45,8,1.13,.91,poleZ(IN.benches,2));
    root.add(c);list.push(c);
  }
  const{place,relight,doors,doorS,flash,fault}=rig(track,list,U,DOORS,.665,{x:1.40,top:3.06,style:2,dw:DW},Z.kz);
  let xmas=null;const holiday=on=>{if(on&&!xmas)xmas=string(list,{kx:Z.kx,kz:Z.kz});if(xmas)xmas.set(on)};
  return{group:root,cars:list,place,relight,doors,doorS,flash,fault,holiday,twinkle:t=>xmas&&xmas.tick(t),len:cars*(CAR*Z.kz+GAP)-GAP,mats};
}
// The holiday lights of 2026: nothing but strings of red and green bulbs, along the edge of the roof of every car and round the front of the first (after press photos). No wrap, no wreath, no pictures.
// kx, kz: how much narrower and shorter the car is than a Red Line one; old: the flat fronts; w(y): half the width at height y; top: height of the string; half: half a car's length; F: where the front is
export function string(cars,{kx=1,kz=1,old=false,top=old?3.0:3.2,half=10.1*kz,F=-10.68*kz,w=()=>(old?1.51:1.5)*kx,door=.46*kx,bow=0/* how far the front curves back at the corners */}={}){
  const g=new T.SphereGeometry(.026,8,6),C=[[4.2,.10,.07],[.12,3.2,.35]],m=new T.MeshBasicMaterial(),sets=[];
  cars.forEach((c,i)=>{const p=[],n=Math.round(half*2/.34);for(const s of[-1,1])for(let j=0;j<=n;j++){const z=-half+half*2*j/n;p.push([s*(w(top)+.01),top-.035*Math.abs(Math.sin(z*3)),z,C[j%2]])}
    if(i==0&&old){const line=(x,y,X,Y,k)=>{const n=Math.round(Math.hypot(X-x,Y-y)/.17);for(let j=0;j<=n;j++)p.push([x+(X-x)*j/n,y+(Y-y)*j/n,F+bow*Math.pow(Math.abs(x+(X-x)*j/n)/(1.55*kx),2.6),k<2?C[k]:C[j%2]])};for(const s of[-1,1]){line(s*(w(1.2)-.11),1.2,s*(w(1.9)-.09),1.9,0);line(s*(w(1.9)-.09),1.9,s*(w(top)-.13),top,0);line(s*door,1.2,s*door,top,1)}line(-w(top)+.2,top+.08,w(top)-.2,top+.08,2)}
    else if(i==0){const o=outline(.95,.955);for(let k=1;k<o.length-1;k++){const[x,y]=o[k],[a,b]=o[k+1];for(const t of[0,.5]){const X=x+(a-x)*t,Y=y+(b-y)*t;p.push([X*kx,Y,(-10.63+BOWC*Math.pow(Math.abs(X)/1.56,2.4))*kz,C[0]])}}for(const x of[-.44,.44])for(let y=1.1;y<3.1;y+=.2)p.push([x*kx,y,-10.62*kz,C[1]])}
    const q=new T.InstancedMesh(g,m,p.length),col=new T.Color();p.forEach(([x,y,z,k],j)=>{q.setMatrixAt(j,M(x,y,z));q.setColorAt(j,col.setRGB(...k))});q.userData={p};c.add(q);sets.push(q)});
  const col=new T.Color();return{set:v=>sets.forEach(q=>q.visible=v),tick:t=>sets.forEach((q,i)=>{if(!q.visible)return;q.userData.p.forEach((k,j)=>{const w=.45+.75*Math.pow(.5+.5*Math.sin(t*2.2+j*1.7+i),2);q.setColorAt(j,col.setRGB(k[3][0]*w,k[3][1]*w,k[3][2]*w))});q.instanceColor.needsUpdate=true})};
}
