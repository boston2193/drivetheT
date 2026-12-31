import*as T from'three';import{cyl,V2}from'../ash/kit.js';import{M}from'../geo.js';
// The bridge over the Neponset, after photos: two bridges side by side on hammerheads of concrete. Ours has an open deck, the ties lie straight on the steel and the river shows
// between them; the commuter tracks run in stones between two high girders. Rust-brown all over, with squares of paint in almost the right colour.
export const RIV=[18647,19011];
export function*river({at,abs,sep,b,rod,r,Z,track,em}){
  const[A,B]=RIV,S=[.40,.205,.15],tint=(k=.16)=>{const v=1-k/2+k*r();return S.map(q=>q*v)},N=Math.round((B-A)/3),D=(B-A)/N;
  // a plate girder: web, two flanges, stiffeners; out: the side people see
  const girder=function*(l,top,h,out){for(let i=0;i<N;i++){const s=A+(i+.5)*D,x=l(s),c=tint();b('iron').box(.06,h,D+.02,at(s,x,top-h/2),c);for(const y of[top-.03,top-h+.03])b('iron').box(.46,.06,D+.02,at(s,x,y),c.map(v=>v*1.12));b('iron').box(.32,h-.1,.05,at(s-D/2,x,top-h/2),c.map(v=>v*.9));if(i%4==0)b('iron').box(.40,h-.08,.22,at(s-D/2,x,top-h/2),c.map(v=>v*.95));
      // the patches of paint, each a little off
      if(out&&r()<.5){const w=.8+1.9*r(),q=.7+1.3*r(),k=[[.34,.30,.27],[.36,.21,.15],[.30,.14,.10],[.44,.40,.36],[.34,.25,.20]][r()*5|0];b('paint').box(.02,Math.min(q,h-.4),w,at(s,x+out*.045,top-h+.25+Math.min(q,h-.4)/2+r()*.2),k)}if(i%30==29)yield}};
  const mid=s=>-sep(s)/2,L=s=>-sep(s)-2.5,R=()=>2.5,c0=s=>7.38-(s-18646)*.0018-2.35,c1=s=>11.3-(s-18646)*.0021+2.35;
  yield*girder(L,-.32,2.5,-1);yield*girder(R,-.32,2.5,1);yield*girder(c0,.92,2.75,-1);yield*girder(c1,.92,2.75,1);
  // below us: beams across and long ones under the rails, a walkway of steel grating along each edge, posts with two lines of cable
  for(let i=0;i<=N;i++){const s=A+i*D;b('iron').box(sep(s)+5,.75,.18,at(s,mid(s),-.98),tint());b('iron').box(c1(s)-c0(s),.8,.2,at(s,(c0(s)+c1(s))/2,-1.35),tint())}yield;
  for(let i=0;i<N;i++){const s=A+(i+.5)*D;for(const t of[0,-sep(s)])for(const e of[-.76,.76])b('iron').box(.24,.52,D+.02,at(s,t+e,-.60),tint());for(const l of[1.93,-sep(s)-1.93]){b('dark').box(.9,.05,D-.03,at(s,l,-.30),[2.3,2.2,2.1]);for(let k=0;k<5;k++)b('dark').box(.9,.02,.05,at(s-D/2+(k+.5)*D/5,l,-.265),[3.2,3.1,3])}for(const l of[2.55,-sep(s)-2.55]){b('dark').box(.06,1.15,.06,at(s,l,.25),[1.7,1.2,1]);for(const y of[.35,.8])rod('dark',[s-D/2,l,y],[s+D/2,l,y],.012,[1.6,1.5,1.4],4)}}yield;
  // the abutments, square-cut, with a shelf for the ends of the girders
  for(const[s,e]of[[A,-1],[B,1]]){const y0=s<18800?-13:-9;for(const[l0,l1]of[[L(s)-1.1,R()+.9],[c0(s)-.6,c1(s)+1.1]]){const m=(l0+l1)/2,w=l1-l0;b('con').box(w,1.9,1.1,at(s+e*.75,m,-1.45),[.72,.68,.60]);b('con').box(w+.3,-2.95-y0,3.0,at(s+e*.35,m,(y0-2.95)/2),[.68,.64,.56])}}yield;
  // the piers: a hammerhead under each bridge, dark up to where the tide reaches
  for(const s of[18682,18718,18754,18790,18827,18863,18900,18937,18974]){const h=track.height(s);for(const[l0,l1,top]of[[L(s)-.5,R()+.5,-2.92],[c0(s)-.5,c1(s)+.5,-1.93]]){const m=(l0+l1)/2,w=(l1-l0)/2,y=h+top,foot=-1.2,q=[[-w,y],[-w,y-.9],[-1.75,y-2.3],[-1.75,foot],[1.75,foot],[1.75,y-2.3],[w,y-.9],[w,y]].reverse(),g=new T.ExtrudeGeometry(new T.Shape(q.map(v=>V2(...v))),{depth:1.9,bevelEnabled:false});b('con').add(g,abs(s,m,0).multiply(M(0,0,-.95)),[.74,.68,.58],.3);b('con').box(3.56,1.9,1.96,abs(s,m,.75),[.22,.21,.17]);b('con').box(5,.8,3.4,abs(s,m,.05),[.5,.47,.4]);for(const e of[-1,1])for(let k=0;k<6;k++)b('con').box(.10+.2*r(),.6+2.2*r(),.02,abs(s,m+(r()-.5)*w*1.5,y-.9).multiply(M(0,0,e*.96)),[.45,.42,.36])}yield}
  // big tan blocks along the south bank, and the timber pier for the anglers
  for(let i=0,n=0;i<4000&&n<420;i++){const s=18850+r()*70,l=18+r()*95,p=track.point(s,l),y=Z.ground(p[0],p[2]);if(y<-.6||y>1.7)continue;n++;const w=.45+.5*r(),c=.75+.35*r();b('con').add(new T.DodecahedronGeometry(w,0).scale(1,.7,1.15),abs(s,l,Math.max(y,-.1)+w*.15,r()*6),[.80*c,.72*c,.58*c],.4)}
  for(let k=0;k<14;k++){const s=18858+k*2.7;b('wood').box(2.6,.09,2.66,abs(s,66,2.35),[.55,.47,.38]);for(const e of[-1.2,1.2]){b('wood').add(cyl(.14,4.4,8),abs(s,66+e,.8),[.35,.29,.23]);b('wood').box(.07,.07,2.7,abs(s,66+e,3.35),[.55,.47,.38])}}yield}
