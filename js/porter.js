import * as T from 'three';
import{loft,M,flip}from'./geo.js';import{CARDINAL}from'./signs.js';import{IN}from'./flip.js';
// Porter, from photos: one great round shell of pale ribbed panels holds both platforms. Yours is the upper one, on the LEFT of the train, with the curved wall
// close on the right; a white railing looks down on the northbound platform, a flight of stairs lower. Stairs and an escalator climb from the middle.
// x = metres right of your track, y = height over your rails
const CX=-5.9,CY=.8,A=8.9,B=7.6,F=1.165,F2=-2.40,RL=-6.6,LT=-11.9,LE=-10.26;
export const PORTER={rows:[[-1.9,7.12,2.0],[-9.4,7.05,1.5]],clear:[13,43,-2.95]};
const wx=y=>CX+A*Math.sqrt(Math.max(0,1-((y-CY)/B)**2)),wy=x=>CY+B*Math.sqrt(Math.max(0,1-((x-CX)/A)**2));
// below its waist the far side stands steeper, so that it keeps clear of the northbound trains
const BL=14,lx=y=>CX-A*Math.sqrt(Math.max(0,1-((y-CY)/(y<CY?BL:B))**2));
const shell=(k=1)=>{const a0=Math.asin((.95-CY)/B),a1=Math.PI+Math.asin((CY+4.1)/B),o=[];for(let i=0;i<=34;i++){const a=a0+(a1-a0)*i/34;const y=CY+B*k*Math.sin(a);o.push([a>Math.PI?CX+(lx(CY+B*Math.sin(a))-CX)*k:CX+A*k*Math.cos(a),y])}return o};
export function*porter({c,b,sg,em,r,track,sec,prev,next}){
  const{a,b:z}=c,p0=c.p.s,at=(s,l,y,ry=0)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry,Math.atan(track.frame(s).grade))},V3=q=>new T.Vector3(...q);
  const line=(x0,y0,x1,y1,m=.9)=>{const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/m)),o=[];for(let i=0;i<=n;i++)o.push([x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);return o},sw=(B,P,o={},p=a,e=z)=>loft(b(B),track,()=>P,p,e,1.7,o);
  const bar=(P,Q,q=.026,col=[.84,.83,.79])=>{const p=V3(track.point(...P)),e=V3(track.point(...Q)),d=e.clone().sub(p),L=d.length();b('prop').add(new T.CylinderGeometry(q,q,L,8),new T.Matrix4().compose(p.add(e).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),col)};
  // ---- the shell, the black kerb along your track, and the conduits that cross it every few metres
  sw('rib',shell(),{uv:.25,smooth:true,col:[1,1,1]});yield;sw('wall',[[2.06,-.5],[2.06,.55],[2.06,.95],[wx(.95)+.02,.95]],{uv:.4,col:[.30,.28,.27]});
  // the same kerb and pipe along the northbound track
  sw('wall',[[lx(-3.0)-.02,-3.0],[LT-2.06,-3.0],[LT-2.06,-3.4],[LT-2.06,-4.1]],{uv:.4,col:[.30,.28,.27]});b('prop').sweep(track,[[-.03,-.03],[-.03,.03],[.03,.03],[.03,-.03],[-.03,-.03]],a,z,3,{lat:()=>lx(-2.8)+.08,y:()=>-2.86,col:[.62,.61,.57]});
  for(let s=a+3.4,i=0;s<z;s+=6.8,i++){loft(b('prop'),track,()=>shell(.994),s-.035,s+.035,.07,{smooth:true,col:i%3?[.24,.235,.22]:[.42,.41,.38]});yield}
  b('prop').sweep(track,[[-.03,-.03],[-.03,.03],[.03,.03],[.03,-.03],[-.03,-.03]],a,z,3,{lat:()=>wx(1.12)-.06,y:()=>1.06,col:[.62,.61,.57]});
  for(const[s,q]of[[a,prev],[z,next]])if(q){const n=sec.tube(),sh=new T.Shape([[4.2,-4.8],[4.2,9.6],[-16,9.6],[-16,-4.8]].map(q=>new T.Vector2(...q)));for(const[l,h]of[[0,0],[LT,F2-F]])sh.holes.push(new T.Path(n.map(q=>new T.Vector2(q[0]*.99+l,q[1]+h))));const g=new T.ShapeGeometry(sh,1),k=g.clone();b('wall').add(g,at(s,0,0),[1.1,1.06,1],.2);flip(k);b('wall').add(k,at(s,0,0),[1.1,1.06,1],.2);
      const f=new T.PlaneGeometry(5.4,6),e=s==a?-1:1;for(const t of[0,Math.PI])sg('dark0').add(f,/* the tube you do not drive in is only a black hole */IN?at(s+e*1.2,0,1.9,t):at(s+e*1.2,LT,F2-F+1.9,t),[0,0,0])}yield;
  // ---- your platform
  sw('ceil',[[-1.64,F],[-1.64,.4,.8],[-1.64,-.5,.35]]);sw('yellow',[[-2.25,F+.001],[-1.64,F+.001]],{uv:1.64});sw('pt',line(RL,F,-2.25,F,.8),{uv:.62});yield;
  // brown kerb and the white pipe railing
  const s0=p0+15,gap=[[p0-7.2,p0-4.6]],open=s=>gap.some(g=>s>g[0]&&s<g[1]),runs=[[a,gap[0][0]],[gap[0][1],z]];
  for(const[p,e]of runs){sw('tan',[[RL,F],[RL,F+.34]].reverse().map(([x,y])=>[x+.18,y]),{uv:.8,col:[.55,.30,.19]},p,e);sw('tan',[[RL,F+.34],[RL+.18,F+.34]],{uv:.8,col:[.60,.34,.22]},p,e);
    for(const[i,y]of[.50,.68,.86,1.04].entries())b('prop').sweep(track,[[-.022,-.022],[-.022,.022],[.022,.022],[.022,-.022],[-.022,-.022]],p,e,2.4,{lat:()=>RL+.09+i*.055,y:()=>F+y,col:[.84,.83,.79]});
    b('prop').sweep(track,[[-.035,-.03],[-.035,.03],[.035,.03],[.035,-.03],[-.035,-.03]],p,e,2.4,{lat:()=>RL+.29,y:()=>F+1.19,col:[.86,.85,.81]});for(let s=p+.12;s<=e;s+=1.95)bar([s,RL+.07,F+.34],[s,RL+.30,F+1.17],.030)}yield;
  sw('tan',line(RL,F2-.02,RL,F+.34,.7),{uv:.8,col:[.62,.36,.22]});sw('wall',[[RL-.01,F-.55],[RL-.01,F-.02]],{uv:.3,col:[1.5,1.44,1.32]});yield;
  // ---- downstairs: the northbound platform and its track
  sw('pt',line(LE+.61,F2,RL,F2,.8),{uv:.62});sw('yellow',[[LE,F2+.001],[LE+.61,F2+.001]],{uv:1.64});sw('ceil',[[LE,F2-1.7,.35],[LE,F2-.7,.8],[LE,F2]]);b('ballast').sweep(track,[[-2.3,-.2,.7],[-1.2,-.165,.9],[1.2,-.165,.9],[2.0,-.2,.7]],a,z,2.4,{lat:()=>LT,y:()=>F2-F,uv:.45,smooth:true});
  for(const q of[-.7525,.7525])b('steel').sweep(track,[[q-.05,-.17],[q-.034,0],[q+.034,0],[q+.05,-.17]],a,z,3,{lat:()=>LT,y:()=>F2-F});for(let s=a+.4,n=0;s<z;s+=.61){b('wood').box(2.5,.17,.23,at(s,LT,F2-F-.245),[.8,.78,.75],.5);if(++n%60==0)yield}
  // ---- pictures and names on the leaning wall across the track
  const lean=(t,s,y0,y1,w,uv)=>{const l=y=>wx(y)-.05;sg(t).quad(track.point(s+w/2,l(y0),y0),track.point(s-w/2,l(y0),y0),track.point(s-w/2,l(y1),y1),track.point(s+w/2,l(y1),y1),uv||[0,0,1,0,1,1,0,1])},back=(s,y0,y1,w,k=.05)=>{const ym=(y0+y1)/2,q=at(s,wx(ym)-.022,ym),tl=Math.atan2(wx(y0)-wx(y1),y1-y0);b('dark').box(.03,y1-y0+k*2,w+k*2,q.multiply(M(0,0,0,0,0,tl)),[.55,.55,.55])};
  const post=(s,n,y0,y1,w)=>{const u=n%6/6,v=n%12<6?0:.5;back(s,y0,y1,w);lean('poster',s,y0,y1,w,[u,v,u+1/6,v,u+1/6,v+.5,u,v+.5])};
  for(let s=a+7,i=0;s<z-6;s+=17,i++){for(let k=0;k<5;k++)post(s+(k-2)*1.24,i*5+k*7,2.10,3.42,.98);if(s+8.5<z-2)lean('PORTER',s+8.5,2.52,2.86,1.9);yield}
  // and on the far wall, for the people downstairs and the trains to Alewife
  {const L=(t,s,y0,y1,w,uv)=>sg(t).quad(track.point(s-w/2,lx(y0)+.06,y0),track.point(s+w/2,lx(y0)+.06,y0),track.point(s+w/2,lx(y1)+.06,y1),track.point(s-w/2,lx(y1)+.06,y1),uv||[0,0,1,0,1,1,0,1]),B_=(s,y0,y1,w,k=.05)=>{const ym=(y0+y1)/2;b('dark').box(.03,y1-y0+k*2,w+k*2,at(s,lx(ym)+.03,ym).multiply(M(0,0,0,0,0,Math.atan2(lx(y0)-lx(y1),y1-y0))),[.55,.55,.55])};
    for(let s=a+7,i=0;s<z-6;s+=17,i++){for(let k=0;k<4;k++){const n=i*5+k*7+3,u=n%6/6,v=n%12<6?0:.5;B_(s+(k-1.5)*1.24,-1.5,-.18,.98);L('poster',s+(k-1.5)*1.24,-1.5,-.18,.98,[u,v,u+1/6,v,u+1/6,v+.5,u,v+.5])}if(s+8.5<z-2){B_(s+8.5,-1.02,-.68,1.9,.03);L('PORTER',s+8.5,-1.02,-.68,1.9)}yield}}
  // ---- the way up: stairs, an escalator, and the brown tiled block they climb into
  const W0=RL+.35,W1=-3.35,S=s0,N=24,S1=S+N*.29,Y1=F+N*.17,block=[S1,S1+13.5],bm=[.62,.36,.22];
  {const mid=-4.85;for(let i=0;i<N;i++){const y=F+i*.17,s=S+i*.29;b('pt').box(1.18,.17,.30,at(s+.145,(mid+W1-.12)/2,y+.085),[1.5,1.4,1.3],.8);b('yellow').box(1.16,.012,.05,at(s+.03,(mid+W1-.12)/2,y+.176),[.8,.8,.8]);b('steel').box(.92,.17,.30,at(s+.145,(W0+.22+mid-.22)/2,y+.085),[.36,.37,.38])}yield;
    // the sides of both flights: brown tile below, steel and a black handrail on the escalator, white pipe on the stairs
    const side=(x,d1,B,col,g)=>{for(let i=0;i<8;i++){const p=i/8,e=(i+1)/8,s=t=>S-.15+(S1-S+.15)*t,Y=t=>F+(Y1-F)*t,q=[[s(p),x,F-.02],[s(e),x,F-.02],[s(e),x,Y(e)+d1],[s(p),x,Y(p)+d1]].map(v=>track.point(...v)),h=t=>(Y(t)+d1-F)*.8,u=[s(p)*.8,0,s(e)*.8,0,s(e)*.8,h(e),s(p)*.8,h(p)];b(B).quad(...q,u,col);b(B).quad(q[1],q[0],q[3],q[2],[u[2],u[3],u[0],u[1],u[6],u[7],u[4],u[5]],col)}};
    side(W1,.42,'tan',bm);side(W1-.12,.42,'tan',bm);side(mid,.42,'tan',bm);for(const x of[W0,W0+.2,mid-.02,mid-.2])side(x,.88,'steel',[.70,.71,.73]);
    for(const x of[W1-.06,mid+.10]){bar([S-.3,x,F+.95],[S1,x,Y1+.95]);for(let i=1;i<N;i+=5)bar([S+i*.29,x,F+i*.17+.3],[S+i*.29,x,F+i*.17+.95],.02)}for(const x of[W0+.1,mid-.11]){bar([S-.5,x,F+.93],[S1+.1,x,Y1+.96],.045,[.03,.03,.032]);bar([S-.5,x,F+.93],[S-.5,x,F+.1],.045,[.03,.03,.032])}yield;
    // the block: a doorway of light at the top of the stairs, an elevator and maps on the side you can see from the train
    const L=block[1]-block[0],top=9.2,xm=(W0-.1+W1)/2,bw=W1-W0+.1;const face=(x,s,e,y0,y1,g)=>loft(b('tan'),track,()=>{const q=line(x,y0,x,y1,.8);return g>0?q.reverse():q},s,e,1.5,{uv:.8,col:bm});
    face(W1,block[0],block[1],F-.02,8.3,1);face(W0-.1,block[0],block[1],F-.02,8.4,-1);for(const e of[0,1])b('tan').box(bw,e?top-F:Y1-F,.1,at(block[e]+(e?-.05:.05),xm,e?(top+F)/2:(Y1+F)/2),bm,.8);
    const dh=Y1+2.35;b('tan').box(bw,top-dh,.1,at(block[0]+.05,xm,(top+dh)/2),bm,.8);b('pt').box(bw-.1,.06,5,at(block[0]+2.5,xm,Y1-.03),[1.4,1.3,1.2],.62);b('ceil').box(bw-.1,.06,5,at(block[0]+2.5,xm,dh+.02),[1.6,1.5,1.4]);b('tan').box(bw-.1,2.5,.08,at(block[0]+5,xm,Y1+1.2),[.9,.55,.36],.8);for(const e of[.8,2.4,4])em.box(1.5,.05,.18,at(block[0]+e,xm,dh-.05),[4.2,4.0,3.5]);
    const flat=(t,s,l,y,w,h,g=1,uv)=>{const q=at(s,l,y,g>0?0:Math.PI);sg(t).quad(...[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([X,Y])=>V3([X,Y,0]).applyMatrix4(q).toArray()),uv||[0,0,1,0,1,1,0,1])},on=(t,s,y,w,h)=>sg(t).quad(track.point(s-w/2,W1+.04,y-h/2),track.point(s+w/2,W1+.04,y-h/2),track.point(s+w/2,W1+.04,y+h/2),track.point(s-w/2,W1+.04,y+h/2),[1,0,0,0,0,1,1,1]);
    // seen from the train the left end of a board is the far one, so the picture runs the other way along the track
    const onT=(t,s,y,w,h)=>sg(t).quad(track.point(s-w/2,W1+.04,y-h/2),track.point(s+w/2,W1+.04,y-h/2),track.point(s+w/2,W1+.04,y+h/2),track.point(s-w/2,W1+.04,y+h/2),[0,0,1,0,1,1,0,1]);
    onT('panel|Porter|'+CARDINAL['+'],block[0]+2.4,2.60,2.18,1.60);onT('PORTER',block[0]+10.8,2.90,2.0,.34);for(const w of[-.6,.6]){const u=(w>0?1:4)/6;sg('poster').quad(track.point(block[0]+10.8+w-.45,W1+.035,1.62),track.point(block[0]+10.8+w+.45,W1+.035,1.62),track.point(block[0]+10.8+w+.45,W1+.035,2.62),track.point(block[0]+10.8+w-.45,W1+.035,2.62),[u,.5,u+1/6,.5,u+1/6,1,u,1])}
    const e=block[0]+6.8;b('steel').box(.10,2.5,2.0,at(e,W1+.02,F+1.25),[.55,.56,.58]);for(const q of[-.44,.44])b('steel').box(.04,2.12,.84,at(e+q,W1+.085,F+1.08),[.9,.9,.92]);b('dark').box(.02,2.12,.02,at(e,W1+.11,F+1.08),[.3,.3,.3]);onT('ELEVATOR',e,F+2.72,1.7,.26);b('dark').box(.05,.3,.12,at(e-1.2,W1+.03,F+1.15));
    // the big red pipe that makes Porter Porter: out of the block, along above the railing, and down to the lower platform
    {const X=RL-.95,y=Y1+.6,e0=block[0]+3,e1=block[0]-6.5,red=[1,1,1],C=(q,l,Q)=>b('red').add(new T.CylinderGeometry(q,q,l,26),Q,red);C(.62,e0-e1,at((e0+e1)/2,X,y).multiply(M(0,0,0,0,Math.PI/2)));for(const s of[e0-.2,(e0+e1)/2,e1+.1])C(.70,.14,at(s,X,y).multiply(M(0,0,0,0,Math.PI/2)));b('red').add(new T.TorusGeometry(1.0,.62,18,20,Math.PI/2),at(e1,X,y-1.0,Math.PI/2),red);C(.62,y-1-F2,at(e1-1,X,(y-1+F2)/2));for(const h of[y-1.05,F2+.2,1.0])C(.70,.14,at(e1-1,X,h));b('tan').box(1.4,top-F2,.1,at(e0,X-.0,(top+F2)/2),bm,.8);b('tan').box(.1,top-F2,block[1]-e0,at((e0+block[1])/2,X-.7,(top+F2)/2),bm,.8)}yield;
    // from the lower platform up to yours, through the gap in the railing
    {const n=21,g=gap[0],q0=g[0]-n*.29,x=RL-.72;for(let i=0;i<n;i++){const y=F2+i*.17;b('pt').box(1.2,.17,.30,at(q0+i*.29+.145,x,y+.085),[1.5,1.4,1.3],.8);b('yellow').box(1.18,.012,.05,at(q0+i*.29+.03,x,y+.176),[.8,.8,.8])}b('pt').box(1.44,.12,g[1]-g[0],at((g[0]+g[1])/2,x,F-.06),[1.4,1.3,1.2],.62);b('tan').box(1.4,F-F2-.1,.1,at(g[1],x,(F+F2)/2),bm,.8);bar([q0-.2,x-.64,F2+.95],[g[0],x-.64,F+1.0]);for(let i=0;i<=n;i+=4)bar([q0+i*.29,x-.64,F2+i*.17],[q0+i*.29,x-.64,F2+i*.17+.98],.022);for(const h of[.5,.75,1.0]){bar([g[0],x-.64,F+h],[g[1],x-.64,F+h]);bar([g[1],x-.64,F+h],[g[1],RL+.1,F+h])}}yield;
    // ---- signs over the platform
    const hung=(k,s,l,y,w,h)=>{b('dark').box(w+.07,h+.07,.09,at(s,l,y),[.5,.5,.5]);for(const e of[-1,1])b('dark').box(.03,1.3,.03,at(s,l+e*w*.42,y+h/2+.65),[1,1,1]);flat(k[0],s-.05,l,y,w,h,1);flat(k[1]||k[0],s+.05,l,y,w,h,-1)},IN='plate|RED LINE|INBOUND  TO ASHMONT & BRAINTREE';
    for(const s of[p0-47,p0+3.4])hung([IN],s,-3.6,3.72,2.2,.50);hung(['EXIT TO STREET','EXIT TO STREET'],S-1.4,-4.6,3.72,2.3,.34);hung(['EXIT','EXIT'],p0-22,-4.2,3.72,1.4,.34)}yield;
  // going north you stop down here: lamps along the brown wall over the lower platform
  if(IN)for(let s=a+2.7;s<z-1;s+=5.4){b('dark').box(.12,.16,2.5,at(s,RL-.07,.50),[1.6,1.6,1.6]);em.box(.07,.10,2.3,at(s,RL-.14,.48),[4.6,4.5,4.0])}
  // ---- seats against the railing, bins, lamps
  for(let s=a+12;s<z-4;s+=15){if(s>S-4&&s<block[1]+1||open(s+1.2)||open(s-1.2))continue;b('dark').box(.46,.06,2.4,at(s,RL+.72,F+.46),[2.2,1.3,.7]);for(const e of[-1,0,1])b('steel').box(.38,.44,.06,at(s+e,RL+.72,F+.22));b('dark').add(new T.CylinderGeometry(.30,.28,.92,18),at(s+2.2,RL+.72,F+.46),[.5,.5,.52])}
  for(const e of c.l){const v=e.q,w=e.w;em.box(.17,.05,2.5,at(e.s,e.l,e.y),[5*v*w[0],4.9*v*w[1],4.4*v*w[2]]);b('dark').box(.30,.08,2.72,at(e.s,e.l,e.y+.07),[2.2,2.2,2.2]);if(Math.round(e.s)%2==0)b('dark').box(.03,wy(e.l)-e.y,.03,at(e.s,e.l,(wy(e.l)+e.y)/2),[1.4,1.4,1.4])}}
