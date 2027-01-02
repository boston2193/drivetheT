import * as T from 'three';
import{M,rng}from'../geo.js';
// What makes each trolley's outside its own, from photos: the 7's ribbed bumper that wraps round the nose, its pill-shaped lamp housings and the rust that comes through
// the paint; the red leaf on the 7's and 8's front door that quotes the law to drivers; the bolts and ribs on the 9.
const BLK=[.014,.014,.015],CH=[.50,.51,.51],U1=[0,0,1,0,1,1,0,1];
// where the red leaf sits on the picture sheet (1024 x 512)
// how wide the metal is on either side of the glass in one door leaf, from photos: the glass is well under half the leaf, with nearly round ends (user: "each leaf and window is really wide"). n leaves in the doorway, each w wide
export const leafRim=(type,n,w)=>type==10?.15:n>2?w*.285:n==1?w*.29:w*.245,leafEnd=(type,n,w)=>type==10?.12:(w/2-leafRim(type,n,w))*.94;
export const STOP=[330/1024,0,402/1024,0,402/1024,1,330/1024,1];export const STOP8=STOP.map((v,i)=>i%2?v:v+76/1024),stopOn=type=>type==8?STOP8:STOP;
// From the user's photo of 3626: the whole leaf is red from top to bottom, its windows too (a film you half see through), each with a thin white rim; thin serif letters stand in them, STATE above and LAW below
export function stopLeaf(g,type=7){const x=type==8?406:330,w=72,H=type==8?[.42,2.345]:[.41,2.41],Y=y=>512-(y-H[0])/(H[1]-H[0])*512,m=x+w/2+3,win=type==8?[[1.18,2.22],[.56,1.05]]:[[1.62,2.30],[.80,1.38]];g.fillStyle='#b00c1f';g.fillRect(x,0,w,512);
  for(const[a,e]of win){g.fillStyle='#8c1c26';g.beginPath();g.roundRect(m-16,Y(e),32,Y(a)-Y(e),14);g.fill();g.strokeStyle='#efe6df';g.lineWidth=1.8;g.stroke()}
  g.fillStyle='#f6efe8';g.textAlign='center';g.textBaseline='middle';g.font='400 17px "Times New Roman",Times,serif';g.fillText('STATE',m-2,Y(win[0][1])-9,62);g.fillText('LAW',m-2,Y(win[1][0])+11,46);
  for(const[k,[a,e]]of win.entries()){const h=Y(a)-Y(e);[...(k?'OP':'ST')].forEach((c,i)=>{g.save();g.translate(m,Y(e)+h*(i?.745:.265));g.scale(k==0?.92:1,h/2/62);g.font='400 74px "Times New Roman",Times,serif';g.fillText(c,0,3,25);g.restore()})}}
export function trim(type,S,{b,P,K,PR,pl,h,cab,rear,L,front,face}){const r=rng(type*97+(rear?13:0)+(cab?1:5));
  // a rail that follows the nose from one side, round the front, to the other
  const wrap=(k,y,out,rad,c,back,n=5)=>{const w=pl(PR,y),pts=[];for(const[x]of S.plan)pts.push([x*w/1.32+out*(x>.9?.8:0),y,front(x,y)-out-h]);const ds=[];for(let d=S.plan[0][1]+.22;d<back;d+=.45)ds.push(d);ds.push(back);for(const d of ds)pts.unshift([w*K(d)+out,y,d-h]);const line=[...pts,...pts.slice().reverse().filter(p=>p[0]>.001).map(p=>[-p[0],p[1],p[2]])];for(let i=0;i<line.length-1;i++)b[k].bar(line[i],line[i+1],rad,c,n)};
  if(cab&&type==7){// three rubber ribs across the face, and no further
    for(let i=0;i<3;i++){const y=.485+i*.056,p=S.plan.map(([x])=>[x*.985,y,front(x,y)-.050-h]),l=[...p,...p.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])];for(let j=0;j<l.length-1;j++)b.dark.bar(l[j],l[j+1],.029,[.034,.033,.032],6)}
    {const x0=.305,x1=.485,z=x=>front(x,.95)-h-.006;b.sign.quad([x1,.885,z(x1)],[x0,.885,z(x0)],[x0,1.065,z(x0)],[x1,1.065,z(x1)],[0,0,.146,0,.146,.375,0,.375],[1,1,1])}}
  if(cab&&type==9){
    for(let i=0;i<=11;i++)for(const y of[2.485,2.785]){const x=(i/11-.5)*1.62;b.dark.add(new T.CylinderGeometry(.009,.009,.012,6),M(x,y,front(x,y)-h-.006,0,Math.PI/2),[.42,.43,.43])}for(const x of[-1.02,1.02])for(let i=0;i<9;i++){const y=1.42+i*.12;b.dark.add(new T.CylinderGeometry(.008,.008,.012,6),M(x,y,front(x,y)-h-.008,0,Math.PI/2),[.36,.37,.37])}}
  if(cab&&type<9)for(const g of[1,-1])for(const q of(g>0?S.Rd:S.Ld)){// the door gear shows at the top corners and the foot; behind the door, a lamp that says it is open
    const m=(q.a+q.b)/2,X=(d,y,o)=>g*(pl(PR,y)*K(d)+o);for(const d of[q.a+.05,q.b-.05])b.dark.box(X(d,2.5,.0),2.50,d-h,.05,.10,.10,0,[.05,.045,.042]);for(const d of[m-.05,m+.05])b.dark.box(X(d,.5,-.02),.415,d-h,.05,.13,.035,0,[.10,.085,.07]);
    const d=q.b+.12;b.dark.add(new T.BoxGeometry(.02,.19,.075),M(X(d,2.62,.006),2.52,d-h),BLK);for(const[y,c]of[[2.57,[.55,.04,.02]],[2.49,[.10,.16,.42]]])b.lamp.add(new T.CylinderGeometry(.024,.024,.02,10),M(X(d,2.6,.012),y,d-h,0,0,Math.PI/2),c)}
  if(type==7&&cab){// paint gives up first along the belt, under the windows and by the wheels
    for(const g of[1,-1])for(let i=0;i<7;i++){const y=[1.42,1.36,.72,1.60,.80,2.62,1.44][i]+(r()-.5)*.10,d=2.75+r()*(L-3.1),s=.03+r()*r()*.085,N=22,p=[],f1=r()*6,f2=r()*6,f3=r()*6;if([...(g>0?S.Rd:S.Ld)].some(q=>d>q.a-.25&&d<q.b+.25)||y>1.5&&(g>0?S.R_:S.L_).some(q=>y<2.5&&d>q.a-.16&&d<q.b+.16))continue;
      for(let j=0;j<N;j++){const t=j/N*6.2832,R=s*(.85+.28*Math.sin(t*2+f1)+.17*Math.sin(t*3+f2)+.10*Math.sin(t*5+f3)+r()*.07);p.push([d+Math.cos(t)*R*1.15,y+Math.sin(t)*R*(Math.sin(t)<0?1.35:.8)])}for(const[k,o,c]of[[1.16,.0045,[.30,.24,.18]],[1,.006,[.105,.040,.018]]]){const V=q=>P(g,d+(q[0]-d)*k,y+(q[1]-y)*k,o),C=P(g,d,y,o);for(let j=0;j<N;j++){const A=V(p[j]),B=V(p[(j+1)%N]);g>0?b.dark.quad(C,B,A,A,U1,c):b.dark.quad(C,A,B,B,U1,c)}}}}}
