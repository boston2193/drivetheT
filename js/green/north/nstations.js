import*as T from'three';import{M,loft,flip}from'../../geo.js';import{endGate}from'../../gate.js';import{IN}from'../../flip.js';import{hIn}from'./ntrack.js';import{PHONE}from'../../phone.js';
// The two stations under the North End and the Garden, after photos and the published layouts. Both halls are drawn along the outbound track, whichever way you go.
// Haymarket: one island between two low concrete vaults that meet over a row of brick piers.
// North Station: a hall two storeys high. Outbound at the bottom, across the platform from the Orange Line; inbound on the shelf above, where everybody goes first by mistake.
const FL=.30,GRN=[.01,.20,.085],ORG=[.80,.17,.008];
export const HAY=[-101,14],NOR=[-517,-351];
const P0=-83,P1=4,Q0=-504,Q1=-375,U1=-360;// platforms
export const UP=5.5,TOP=10.7,SL=-12.3,OT=-20.8,OY=-.865,FAR=-31;// upper rails, ceiling, edge of the upper floor, the Orange Line's track and its height, the far wall
const arch=(x0,x1,y,h,n=11)=>{const o=[],c=(x0+x1)/2,w=Math.abs(x1-x0)/2;for(let i=0;i<=n;i++){const t=i/n*Math.PI;o.push([c+w*Math.cos(t)*Math.sign(x0-x1),y+h*Math.pow(Math.sin(t),.62)])}return o};
const SW=.62;
const hay=(s,far)=>{const m=far/2;return[[2.4,-.5,.5],[2.4,.4,.7],[2.4,1.5],...arch(2.4,m+SW,2.62,2.12),...arch(m-SW,far-2.4,2.62,2.12),[far-2.4,1.5],[far-2.4,.4,.7],[far-2.4,-.5,.5]]};
// lamps: [{s,l,y,q,w,L}]
export function nLamps(c,track,lamps,r){const sep=s=>track.sep(s),o=[],put=(s,l,y,k,q=1,w=[1,.98,.90])=>{o.push({s,l,y,q,w});lamps.add(track.point(s,l,y-.2),[k*q*w[0],k*.98*q*w[1],k*.9*q*w[2]])},dim=()=>{const u=r();return u<.05?.05:u<.17?.55:.9+.15*r()};
  if(c.k=='nhay'){for(let s=c.a+1.2;s<c.b;s+=3.4){const on=s>P0-2&&s<P1+2;for(const l of[-2.9,-sep(s)+2.9])if(on||r()<.4)put(s,l,3.72,on?4.6:2,dim(),r()<.2?[1,.9,.7]:[1,.98,.9])}}
  else for(let s=c.a+1.6,i=0;s<c.b;s+=4.2,i++){const on=s>Q0-3&&s<Q1+14;for(const[l,y,k]of[[-2.7,4.62,4.2],[-8.6,4.62,3.6],[-14.4,6.6,6.6],[-17.8,6.6,6.6],[-24.4,6.6,6],[-28.4,6.6,5],[-7.8,TOP-1.15,6],[-11.2,TOP-1.15,5]]){if(!on&&i%3)continue;if(PHONE&&i%2&&l<-20)continue;put(s,l,y,k,dim())}}
  return o}
// a wall across the hall with openings in it
const wallAcross=(b,at,s,outer,holes,key='wall',col=[1,1,1])=>{const V=q=>q.map(p=>new T.Vector2(p[0],p[1])),sh=new T.Shape(V(outer));for(const h of holes)sh.holes.push(new T.Path(V(h)));const g=new T.ShapeGeometry(sh),h=g.clone();b(key).add(g,at(s,0,0),col,.2);flip(h);b(key).add(h,at(s,0,0),col,.2)},hole=(l,y=0)=>[[l-2.29,y-.49],[l+2.29,y-.49],[l+2.29,y+4.1],[l+1.9,y+4.49],[l-1.9,y+4.49],[l-2.29,y+4.1]];
const lampsOut=(c,{b,em,at})=>{for(const q of c.l){em.box(.17,.05,2.3,at(q.s,q.l,q.y),[5*q.q*q.w[0],5*q.q*q.w[1],4.6*q.q*q.w[2]]);b('dark').box(.27,.07,2.4,at(q.s,q.l,q.y+.06),[2.2,2.2,2.2])}};
const seat=(b,at,s,l,g=1)=>{b('dark').box(.46,.06,2.2,at(s,l,FL+.46),[1.5,1.5,1.55]);for(const e of[-.9,0,.9])b('steel').box(.38,.44,.06,at(s+e,l,FL+.22));b('dark').box(.05,.4,2.2,at(s,l+g*.24,FL+.75),[1.5,1.5,1.55])},bin=(b,at,s,l,y=FL)=>b('steel').add(new T.CylinderGeometry(.28,.25,.95,16),at(s,l,y+.48),[.42,.5,.44]);
const hang=(sg,b,track,at,key,s,l,y,top,back)=>{for(const g of[1,-1]){const q=at(s-g*.04,l,y,g>0?0:Math.PI),v=[[-1.1,-.25],[1.1,-.25],[1.1,.25],[-1.1,.25]].map(([x,z])=>new T.Vector3(x,z,0).applyMatrix4(q).toArray());sg(g>0?key:back||key).quad(...v,[0,0,1,0,1,1,0,1])}b('dark').box(2.28,.58,.06,at(s,l,y),[.6,.6,.6]);for(const e of[-.9,.9])b('dark').box(.03,top-y-.25,.03,at(s,l+e,(top+y+.25)/2))};
const inS=(c,s)=>s>=c.a&&s<c.b;
export function*buildHay(c,{b,sg,em,board,track,at,r,black}){const{a,b:z}=c,far=s=>-track.sep(s),mid=s=>far(s)/2,A=Math.max(a,P0),Z=Math.min(z,P1),L=(k,fn,u,v,ds,o)=>{if(v-u>.05)loft(b(k),track,fn,u,v,ds,o)};
  L('conc',s=>hay(s,far(s)),a,z,1.5,{uv:.2,col:[1.55,1.50,1.38],tint:(s,x,y)=>(.86+.16*Math.sin(s*.9+x)*Math.sin(s*.31))*(y<.7?.62:1)});yield;
  L('ballast',s=>[[far(s)-2.35,-.31],[mid(s)-1,-.32],[mid(s)+1,-.32],[2.35,-.31]],a,z,2.4,{uv:.45,col:[.55,.55,.53]});
  // the platform
  for(const[f,q]of[[()=>-1.5,-1],[s=>far(s)+1.5,1]]){const F=v=>q<0?v.slice().reverse():v;L('ceil',s=>F([[f(s),-.5,.35],[f(s),0,.8],[f(s),FL]]),A,Z,1.7);L('yellow',s=>F([[f(s),FL+.001],[f(s)+q*.61,FL+.001]]),A,Z,1.7,{uv:1.64})}
  L('conc',s=>{const x=far(s)+2.11,y=-2.11,o=[];for(let i=0;i<=9;i++)o.push([x+(y-x)*i/9,FL]);return o},A,Z,1.7,{uv:.17,col:[1.5,1.44,1.36]});yield;
  for(const s of[P0,P1])if(inS(c,s))b('wall').box(-far(s)-3,1.0,.1,at(s,mid(s),-.21),[.45,.44,.42]);
  // brick: the piers, and stretches of wall between them; the beam they carry has the name on it
  const ST=[[-61,1],[-20,-1]],stair=s=>ST.some(([q,d])=>(s-q)*d>-1.3&&(s-q)*d<10.4);
  for(let s=-97,n=0;s<13;s+=6.4,n++){if(!inS(c,s)||stair(s))continue;const y0=s>P0&&s<P1?FL:-.5;b('brk').box(.92,2.66-y0,1.55,at(s,mid(s),(2.66+y0)/2),[1.25,1.05,.95],.5);b('conc').box(1.2,.20,1.85,at(s,mid(s),2.58),[1.3,1.25,1.15]);if(y0>0){b('dark').box(1.0,.16,1.63,at(s,mid(s),FL+.08),[.9,.9,.9]);
      if(n%2==0)for(const g of[1,-1]){const u=(n%6)/6;b('dark').box(.04,1.3,.95,at(s,mid(s)+g*.475,1.45),[.4,.4,.4]);board('poster',s,mid(s)+g*.50,1.45,.82,1.2,-g,u,u+1/6)}}}yield;
  for(const g of[1,-1])L('tint',s=>{const x=mid(s)+g*(SW+.03),p=[[x,2.64],[x,3.12]];return g>0?p.reverse():p},a,z,2.4,{col:[.80,.81,.79]});
  for(const g of[1,-1]){L('tint',s=>{const x=mid(s)+g*(SW+.045),p=[[x,2.98],[x,3.12]];return g>0?p.reverse():p},a,z,2.4,{col:GRN});for(let s=P0+5;s<P1-2;s+=9.6)if(inS(c,s))board((g>0?'W|':'E|')+'Haymarket',s,mid(s)+g*(SW+.06),2.80,1.75,.34,-g)}yield;
  // the walls across the tracks: shallow niches between ribs, a white and green band
  for(const g of[1,-1]){const e=s=>g>0?2.4:far(s)-2.4,F=(p)=>g>0?p:p.reverse();for(let s=Math.ceil(a/3.1)*3.1;s<z;s+=3.1){if(!inS(c,s))continue;b('conc').box(.15,3.1,.40,at(s,e(s)-g*.07,1.05),[1.3,1.25,1.15]);b('conc').box(.12,.18,2.7,at(s+1.55,e(s)-g*.06,.55),[1.0,.97,.9]);b('dark').box(.02,1.35,2.2,at(s+1.55,e(s)-g*.012,1.32),[.75,.72,.66]);if(r()<.4)b('dark').box(.012,.5+r(),.2+.3*r(),at(s+.6+r()*1.8,e(s)-g*.02,1.6),[.9,.8,.62])}
    L('tint',s=>F([[e(s)-g*.16,2.14],[e(s)-g*.16,2.60]]),a,z,2.4,{col:[.78,.79,.77]});L('tint',s=>F([[e(s)-g*.175,2.46],[e(s)-g*.175,2.60]]),a,z,2.4,{col:GRN});for(let s=P0+3.6;s<P1;s+=12.4)if(inS(c,s))board((g>0?'W|':'E|')+'Haymarket',s,e(s)-g*.19,2.32,1.9,.40,g);for(let s=P0+9.8,i=0;s<P1-2;s+=12.4,i++)if(inS(c,s)){b('dark').box(.05,1.5,2.0,at(s,e(s)-g*.15,1.25),[.4,.4,.4]);board((g>0?'W#':'E#')+'Haymarket',s,e(s)-g*.18,1.25,1.9,1.4,g)}yield}
  // stairs up to the bus station and the Orange Line, between brick walls
  for(const[s0,d]of ST){if(!inS(c,s0))continue;const W=2.3,m=mid(s0);for(const e of[-1,1])b('brk').box(.28,4.4-FL,10,at(s0+d*5,m+e*(W/2+.14),(4.4+FL)/2),[1.25,1.05,.95],.5);b('brk').box(W+.56,1.9,.3,at(s0+d*.15,m,3.45),[1.25,1.05,.95],.5);b('brk').box(W+.56,4.4-FL,.3,at(s0+d*10,m,(4.4+FL)/2),[1.25,1.05,.95],.5);for(let i=0;i<16;i++)b('gray').box(W,.17,.34,at(s0+d*(.5+i*.32),m,FL+.085+i*.17),[1.3,1.3,1.3]);for(const e of[-1,1])b('steel').box(.05,.05,5.6,at(s0+d*3,m+e*(W/2-.08),FL+2.1).multiply(M(0,0,0,0,d*.49)),[.8,.8,.8]);
    b('white').box(W,.05,5,at(s0+d*7,m,3.9),[.9,.9,.86]);const q=at(s0-d*.02,m,2.78,d>0?0:Math.PI);b('dark').box(2.5,.42,.06,at(s0,m,2.78),[.5,.5,.5]);sg(d>0?'BUSES  ORANGE LINE':'EXIT TO THE MARKET').quad(...[[-1.2,-.18],[1.2,-.18],[1.2,.18],[-1.2,.18]].map(([x,y])=>new T.Vector3(x,y,.0).applyMatrix4(q).toArray()),[0,0,1,0,1,1,0,1])}yield;
  for(const s of[-72,-38,-8])if(inS(c,s))for(const g of[1,-1])seat(b,at,s,mid(s)+g*1.15,-g);for(const s of[-66,-30])if(inS(c,s))bin(b,at,s,mid(s)+1.1);
  for(const s of[-74,-34,-6])if(inS(c,s)){hang(sg,b,track,at,'W|Haymarket',s,-3.0,3.0,4.5,'W|Haymarket');hang(sg,b,track,at,'E|Haymarket',s,far(s)+3.0,3.0,4.5,'E|Haymarket')}
  lampsOut(c,{b,em,at});
  for(const[s,e]of[[P0+1.8,P0],[P1-1.8,P1]])if(inS(c,s)){for(const[l0,l1]of[[-1.5,mid(s)+.1],[far(s)+1.5,mid(s)-.1]])endGate({box:(w,h,t,q,l,y)=>b('dark').box(w,h,t,at(q,l,y),[1.5,1.5,1.55]),sign:sg('nopass'),at,track,s,end:e,l0,l1,F:FL})}yield;
  // both ends: the tunnel you came by is open, the other one is dark
  for(const s of HAY)if(s==a||s==z){const H=[hole(0),hole(far(s))];wallAcross(b,at,s,hay(s,far(s)),H,'wall',[1.1,1.05,.95]);dark(c,at,s,s==a?-1:1,IN?0:far(s),0,black)}}
// the mouth of a tunnel that is not yours: nothing in it
const dark=(c,at,s,d,l,y,black)=>{const m=new T.Mesh(new T.PlaneGeometry(4.6,5),black);m.applyMatrix4(at(s+d*1.2,l,y+2));c.g.add(m)};
export function*buildNor(c,{b,sg,em,board,track,at,r,black}){const{a,b:z}=c,sep=s=>track.sep(s),A=Math.max(a,Q0),Z=Math.min(z,Q1),ZU=Math.min(z,U1),L=(k,fn,ds=2,o={},u=a,v=z)=>{if(v-u>.05)loft(b(k),track,fn,u,v,ds,o)},IW=s=>-sep(s)+2.42,BR=[1.0,1.0,1.0];
  // ---- below: a wall of ribbed metal that leans over the train, and the floor above as its roof
  L('silver',()=>[[2.42,-.5,.5],[2.46,.6,.7],[2.44,1.7],[2.30,2.7],[1.98,3.5],[1.45,4.15],[.7,4.62],[.0,4.80]],2,{uv:.2,smooth:true,col:[1.05,1.07,1.12]});
  for(let s=Math.ceil(a/1.2)*1.2;s<z;s+=1.2){for(const[x,y,h,q]of[[2.40,1.05,2.6,-.02],[2.10,3.05,1.0,-.38],[1.40,4.12,1.05,-.82]])b('dark').box(.035,h,.05,at(s,x,y).multiply(M(0,0,0,0,0,-q)),[1.9,2,2.1])}for(const[x,y]of[[2.42,1.1],[2.27,2.7],[1.66,3.9]])b('dark').sweep(track,[[.03,-.03],[.03,.03],[-.03,.03],[-.03,-.03],[.03,-.03]].map(([p,q])=>[x+p,y+q]),a,z,3,{col:[1.9,2,2.1]});yield;
  L('conc',()=>[[0,4.80],[-4,4.78],[-8,4.78],[SL,4.78]],2.2,{uv:.2,col:[1.35,1.30,1.22]});L('conc',()=>[[SL,4.78],[SL,UP+.32]].reverse(),2.2,{col:[1.6,1.56,1.46]});L('tint',()=>[[SL-.02,4.98],[SL-.02,5.40]].reverse(),2.4,{col:GRN});
  // ---- the shelf: platform, its edge, the bed of the inbound track, brick behind it
  const uE=s=>-sep(s)-1.5,fl=(k,f0,f1,y,n,o,u,v)=>L(k,s=>{const x=f0(s),q=f1(s),p=[];for(let i=0;i<=n;i++)p.push([x+(q-x)*i/n,y]);return p},1.8,o,u,v);
  fl('terrazzo',()=>SL,s=>uE(s)-.61,UP+FL,4,{uv:.4,col:[1.15,1.05,.88]},a,z);fl('yellow',s=>uE(s)-.61,uE,UP+FL+.002,1,{uv:1.64},Math.max(a,Q0),ZU);L('ceil',s=>[[uE(s),UP+FL],[uE(s),UP-.4,.5]],1.8);fl('ballast',s=>uE(s),IW,UP-.27,4,{uv:.45,col:[.6,.6,.58]});
  L('brk',s=>[[IW(s),UP-.4,.6],[IW(s),UP+1.4],[IW(s),UP+3],[IW(s),TOP]],1.8,{uv:.5,col:BR});L('tint',s=>[[IW(s)-.03,UP+2.52],[IW(s)-.03,UP+3.0]],2.4,{col:[.80,.81,.79]});L('tint',s=>[[IW(s)-.04,UP+2.86],[IW(s)-.04,UP+3.0]],2.4,{col:GRN});yield;
  // its rails
  {const ut={frame:s=>({...track.frame(s),y:hIn(s)}),yaw:s=>track.yaw(s)},lat=s=>-sep(s),y=s=>hIn(s)-track.height(s);b('ballast').sweep(ut,[[-1.5,-.21,.7],[-.5,-.185,.8],[.5,-.185,.8],[1.5,-.21,.7]],a,z,2.4,{lat,uv:.45,smooth:true});for(const q of[-.7525,.7525]){b('rust').sweep(ut,[[q-.07,-.17],[q-.012,-.13],[q-.012,-.04],[q-.034,-.03],[q-.034,-.004]],a,z,2.4,{lat});b('rust').sweep(ut,[[q+.034,-.004],[q+.034,-.03],[q+.012,-.04],[q+.012,-.13],[q+.07,-.17]],a,z,2.4,{lat});b('gleam').sweep(ut,[[q-.034,-.004],[q-.026,0],[q+.026,0],[q+.034,-.004]],a,z,2.4,{lat,smooth:true})}
    for(let s=a;s<z;s+=.61){const h=.6+.5*r();b('wood').box(2.4,.17,.23,at(s,lat(s),y(s)-.245),[h,h*.97,h*.93],.5)}b('dark').sweep(ut,[[-.012,4.12],[0,4.135],[.012,4.12],[0,4.105],[-.012,4.12]],a,z,2.4,{lat,col:[1.3,1,.7]})}yield;
  // ---- the lower platform, shared with the Orange Line
  const E=(k,p,o,u=A,v=Z)=>L(k,()=>p,1.8,o,u,v);E('ceil',[[-1.5,FL],[-1.5,0,.8],[-1.5,-.5,.35]]);E('yellow',[[-2.11,FL+.001],[-1.5,FL+.001]],{uv:1.64});fl('terrazzo',()=>-18.4,()=>-2.11,FL,9,{uv:.4,col:[1.2,1.08,.90]},A,Z);E('yellow',[[-19.01,FL+.001],[-18.4,FL+.001]],{uv:1.64});E('ceil',[[-19.01,-1.3,.35],[-19.01,-.4,.8],[-19.01,FL]]);
  for(const s of[Q0,Q1])if(inS(c,s)||s==z)b('wall').box(17.5,1.6,.12,at(s,-10.25,-.51),[.5,.49,.46]);
  // the Orange Line's side: its track, the platform beyond, orange on the wall
  fl('ballast',()=>FAR,()=>-1.5,OY-.27,8,{uv:.45,col:[.5,.5,.48]});{const lat=()=>OT,J=(k,p,o={})=>b(k).sweep(track,p.map(([x,y,q])=>q==null?[x,y+OY]:[x,y+OY,q]),a,z,2.4,{lat,...o});J('ballast',[[-1.7,-.23,.7],[-.5,-.185,.8],[.5,-.185,.8],[1.7,-.23,.7]],{uv:.45,smooth:true});for(const q of[-.7525,.7525]){J('rust',[[q-.07,-.17],[q-.012,-.13],[q-.012,-.04],[q-.034,-.03],[q-.034,-.004]]);J('rust',[[q+.034,-.004],[q+.034,-.03],[q+.012,-.04],[q+.012,-.13],[q+.07,-.17]]);J('gleam',[[q-.034,-.004],[q-.026,0],[q+.026,0],[q+.034,-.004]],{smooth:true})}J('rust',[[-1.45,-.02],[-1.46,.10],[-1.38,.10],[-1.37,-.02]]);J('wood',[[-1.56,.16],[-1.56,.20],[-1.28,.20],[-1.28,.16]],{col:[1.8,1.6,1.1]});for(let s=a;s<z;s+=.61)b('wood').box(2.5,.17,.23,at(s,OT,OY-.245),[.8,.77,.72],.5)}yield;
  E('ceil',[[-22.6,FL],[-22.6,-.4,.8],[-22.6,-1.3,.35]]);E('yellow',[[-23.21,FL+.001],[-22.6,FL+.001]],{uv:1.64});fl('terrazzo',()=>FAR,()=>-23.21,FL,4,{uv:.4,col:[1.2,1.08,.90]},A,Z);
  L('brk',()=>[[FAR,TOP],[FAR,7],[FAR,3.6],[FAR,1.6],[FAR,-1.3,.5]],1.8,{uv:.5,col:BR});L('tint',()=>[[FAR+.03,3.2],[FAR+.03,2.74]],2.4,{col:ORG});for(let s=Q0+7;s<Q1-3;s+=12.5)if(inS(c,s))board('norO',s,FAR+.06,2.97,2.6,.42,-1);
  // the roof: concrete beams, dark between them
  L('conc',s=>[[IW(s),TOP],[-10,TOP],[-20,TOP],[FAR,TOP]],2.6,{uv:.2,col:[.62,.60,.56]});for(let s=Math.ceil(a/3.8)*3.8;s<z;s+=3.8)b('conc').box(-FAR-2.6,.62,.5,at(s,(FAR-2.6)/2,TOP-.31),[1.05,1.0,.93]);yield;
  // ---- pillars that open out like trumpets: a row under the shelf, a row right up to the roof on each side of the Orange Line's track
  const horn=(s,l,y0,y1,q=.34)=>{const P=[[q+.08,0],[q+.08,.14],[q,.2],[q,y1-y0-1.25],[q+.07,y1-y0-.85],[q+.24,y1-y0-.42],[q+.62,y1-y0]].map(p=>new T.Vector2(...p));b('conc').add(new T.LatheGeometry(P,18),at(s,l,y0),[1.75,1.70,1.58],2)};
  for(let s=Math.ceil((a-2)/8.4)*8.4+2;s<z-1;s+=8.4){if(s<a+1)continue;horn(s,-9.9,FL,4.78);horn(s,-16.2,s>Q0&&s<Q1?FL:OY-.2,TOP-.6,.38);horn(s,-26.6,s>Q0&&s<Q1?FL:OY-.2,TOP-.6,.38);horn(s,SL+.95,UP+FL,TOP-.6,.30);yield}
  // the railing along the shelf
  for(let s=Math.ceil(a/1.5)*1.5;s<z;s+=1.5)if(!STAIR.some(([q,d])=>{const e=(s-q)*d-8.7;return e>-1&&e<3.4}))b('steel').box(.05,1.08,.05,at(s,SL+.1,UP+FL+.54));for(const y of[.18,.62,1.08])for(let u=a;u<z;u+=2.1)if(!STAIR.some(([q,d])=>{const e=(u+1-q)*d-8.7;return e>-1&&e<3.4}))b('steel').box(.045,.045,2.12,at(u+1.05,SL+.1,UP+FL+y));
  // ---- up from the lower platform to the shelf: steps, and a moving stair that is not
  for(const[s0,d]of STAIR){if(!inS(c,s0))continue;const l=-13.9,n=31,rise=UP/n,run=.285;for(let i=0;i<n;i++){const s=s0+d*i*run;b('gray').box(1.35,rise,run+.03,at(s,l+.72,FL+rise*(i+.5)),[1.5,1.5,1.48]);b('dark').box(1.0,rise,run+.03,at(s,l-.62,FL+rise*(i+.5)),[1.7,1.7,1.75]);b('yellow').box(1.0,.01,.04,at(s,l-.62,FL+rise*(i+1)-.005));if(i%2==0)for(const o of[-1.2,1.42])b('conc').box(.07,rise*i+.2,run*2+.02,at(s+d*run/2,l+o,FL+(rise*i+.2)/2),[1.3,1.25,1.15])}yield;
    const ang=Math.atan2(UP,n*run),len=Math.hypot(UP,n*run);for(const o of[-1.2,-.06,.06,1.42]){const e=at(s0+d*n*run/2,l+o,FL+UP/2).multiply(M(0,0,0,0,d*ang));b(o<0?'dark':'steel').box(.07,.09,len,e.clone().multiply(M(0,.95,0)),o<0?[.5,.5,.5]:[1,1,1]);if(o<.05)b('silver').box(.05,.75,len,e.clone().multiply(M(0,.50,0)),[.75,.76,.78])}
    const e0=s0+d*(n*run+1.6);b('conc').box(3.4,.5,3.4,at(e0,l+.05,UP+FL-.26),[1.4,1.35,1.25]);b('terrazzo').box(3.4,.02,3.4,at(e0,l+.05,UP+FL),[1.15,1.05,.88]);for(const y of[.18,.62,1.08]){b('steel').box(.045,.045,3.4,at(e0,l-1.6,UP+FL+y));b('steel').box(3.3,.045,.045,at(e0+d*1.65,l+.05,UP+FL+y))}for(const h of[-1.6,1.6])horn(e0+h*.9,l-1.2,FL,UP+FL-.5,.2);
    const q=at(s0-d*.9,l,3.55,d>0?0:Math.PI);b('dark').box(3.3,.5,.07,at(s0-d*.86,l,3.55),[.5,.5,.5]);sg('UPSTAIRS: INBOUND GREEN LINE').quad(...[[-1.6,-.22],[1.6,-.22],[1.6,.22],[-1.6,.22]].map(([x,y])=>new T.Vector3(x,y,.0).applyMatrix4(q).toArray()),[0,0,1,0,1,1,0,1]);for(const e of[-1.4,1.4])b('dark').box(.03,TOP-4.4,.03,at(s0-d*.86,l+e,(TOP+3.2)/2),[1,1,1]);yield}
  // ---- signs, seats, machines
  for(let s=Q0+14,i=0;s<Q1-6;s+=23,i++){if(!inS(c,s))continue;hang(sg,b,track,at,'W|North Station',s,-3.6,3.35,4.78,'W|North Station');hang(sg,b,track,at,'E|North Station',s,uE(s)-2.1,UP+3.3,TOP-.4,'E|North Station');hang(sg,b,track,at,'norP',s+4,-17.2,3.3,TOP-.4,'norP')}
  for(let s=Q0+8;s<U1-4;s+=11.5)if(inS(c,s))board('E|North Station',s,IW(s)-.06,UP+2.67,1.7,.34,1);for(let s=Q0+13.6,i=0;s<U1-4;s+=11.5,i++)if(inS(c,s)){const u=i%6/6;b('dark').box(.05,1.4,2.0,at(s,IW(s)-.03,UP+1.55),[.4,.4,.4]);if(i%3==0)board('E#North Station',s,IW(s)-.06,UP+1.55,1.8,1.32,1);else for(const e of[-.47,.47])board('poster',s+e,IW(s)-.06,UP+1.55,.82,1.22,1,(u+(e>0)/6)%1,(u+(e>0)/6)%1+1/6)}
  for(let s=Q0+20,i=0;s<Q1-9;s+=19,i++){if(!inS(c,s)||STAIR.some(([q,d])=>(s-q)*d>-3&&(s-q)*d<13))continue;seat(b,at,s,-7.2,1);seat(b,at,s,-15,-1);bin(b,at,s+2,-7.2);seat(b,at,s+5,SL+2.2-.0,1);
    b('dark').box(.24,2.1,2.5,at(s+6,-9.9,FL+1.3),[.5,.5,.5]);for(const g of[1,-1])for(const e of[-.6,.6]){const u=((i*2+(e>0)+(g>0?0:3))%6)/6;board('adlit',s+6+e,-9.9+g*.13,FL+1.38,1.05,1.6,-g,u,u+1/6)}}yield;
  lampsOut(c,{b,em,at});for(const q of c.l)if(q.y>5&&q.y<8)for(const e of[-.9,.9])b('dark').box(.02,TOP-q.y,.02,at(q.s+e,q.l,(TOP+q.y)/2),[1,1,1]);
  for(const[s,e]of[[Q0+1.8,Q0],[Q1-1.8,Q1]])if(inS(c,s)){const K={box:(w,h,t,q,l,y)=>b('dark').box(w,h,t,at(q,l,y),[1.5,1.5,1.55]),sign:sg('nopass'),at,track,s,end:e,F:FL};endGate({...K,l0:-1.5,l1:-19})}yield;
  for(const s of NOR)if(Math.abs(s-a)<.1||Math.abs(s-z)<.1){const d=Math.abs(s-a)<.1?-1:1,f=-sep(s);wallAcross(b,at,s,[[2.46,-1.4],[2.46,4.8],[IW(s)+.02,4.8],[IW(s)+.02,TOP+.1],[FAR,TOP+.1],[FAR,-1.4]],[hole(0),hole(f,hIn(s)-track.height(s)),hole(OT,OY)],'wall',[1.15,1.1,1]);dark(c,at,s,d,OT,OY,black);dark(c,at,s,d,IN?0:f,IN?0:hIn(s)-track.height(s),black)}}
const STAIR=[[-487,1],[-399,-1]];
