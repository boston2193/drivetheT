import*as T from'three';import{loft}from'../geo.js';import{pipe,hang}from'../stationlooks.js';import{cv,ctex}from'../train.js';
// The two stations at the top of the line, both from the 1980s, both one wide platform between the tracks, after photographs.
// Davis: one tall hall of raw concrete ribs, dark brown brick beside the rails, a walkway hung above the outbound track, red brick underfoot and the big sculpture on the wall.
// Alewife: brown tiles, each a little different, maroon panels, and a long red feathered lamp over either edge of the platform.
const F=1.165,LOWR=2.42,WALK=4.35;
// a flat board that anyone can walk round: written on both sides
export const LOOK2={endpoint:()=>{const[c,g]=cv(1280,200);g.fillStyle='#f3f1ea';g.fillRect(0,0,1280,200);g.fillStyle='#c8202c';g.fillRect(0,0,1280,64);g.fillStyle='#fff';g.textAlign='center';g.font='700 46px Helvetica,Arial';g.fillText('RED LINE',640,48);g.fillStyle='#111';g.font='700 43px Helvetica,Arial';g.textAlign='left';g.fillText('\u2190 ASHMONT / BRAINTREE',36,150);g.textAlign='right';g.fillText('ASHMONT / BRAINTREE \u2192',1244,150);return ctex(c)},
  bothways:()=>{const[c,g]=cv(1280,200);g.fillStyle='#f3f1ea';g.fillRect(0,0,1280,200);g.fillStyle='#c8202c';g.fillRect(0,0,1280,64);g.fillStyle='#fff';g.textAlign='center';g.font='700 46px Helvetica,Arial';g.fillText('DAVIS',640,48);g.fillStyle='#111';g.font='700 50px Helvetica,Arial';g.textAlign='left';g.fillText('\u2190 INBOUND',60,150);g.textAlign='right';g.fillText('OUTBOUND \u2192',1220,150);return ctex(c)}};
// stairs, or two moving ones side by side, from the platform up to y1. dir = which way they climb
function*climb({b,at,s,l,w,dir,y1,moving=false}){const run=(y1-F)*1.72,n=Math.round((y1-F)/.17),up=t=>F+(y1-F)*t;
  for(let i=0;i<n;i++){const u=s+dir*run*(i+.5)/n;b(moving?'dark':'wall').box(w,.17,run/n+.02,at(u,l,up(i/n)+.085),moving?[1.1,1.1,1.12]:[1.3,1.26,1.2],.4);if(i%2==0)b('yellow').box(w,.012,.05,at(u-dir*run/n*.45,l,up(i/n)+.172),[1,1,1])}yield;
  // the cheeks: a slanted slab on either side, closed underneath down to the floor, and the hand rail on top
  const ry=dir*Math.PI/2;for(const e of[-1,1]){const sh=new T.Shape([[-.7,0],[run,0],[run,y1-F+.95],[0,1.0],[-.7,1.0]].map(q=>new T.Vector2(...q))),g=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});b(moving?'hsteel':'ceil').add(g,at(s,l+e*(w/2+.06)-dir*.06,F,ry),moving?[.95,.95,.95]:[1.25,1.18,1.04],.3);
    const L=Math.hypot(run,y1-F),m=at(s+dir*run/2,l+e*(w/2+.06),(F+y1)/2+1.0),q=new T.Matrix4().makeRotationX(Math.atan2(y1-F,run)*(dir>0?1:-1));b('dark').box(.09,.07,L,m.multiply(q),[.35,.35,.36])}yield;return s+dir*run}
const PAINT=[[.86,.66,.08],[.10,.22,.62],[.70,.09,.08],[.36,.16,.52],[.22,.42,.24]];
export function*davis({a,z,d,b,sg,em,board,at,far,track,r,sep}){
  const H=d.H,c=s=>far(s)/2,m=(a+z)/2,right=l=>()=>l,brick=[.62,.56,.52],raw=[1.0,.95,.82];
  // the wall under the walkway, the slab, its rough parapet, and the brick wall behind it
  const up=(l,y0,y1,k,o)=>{const n=Math.max(1,Math.round((y1-y0)/.6)),q=[];for(let i=0;i<=n;i++)q.push([0,y0+(y1-y0)*i/n]);loft(b(k),track,s=>q.map(p=>[l(s),p[1]]),a,z,1.7,{u0:a,...o})},down=(l,y0,y1,k,o)=>{const n=Math.max(1,Math.round((y1-y0)/.6)),q=[];for(let i=0;i<=n;i++)q.push(y1-(y1-y0)*i/n);loft(b(k),track,s=>q.map(y=>[l(s),y]),a,z,1.7,{u0:a,...o})};
  up(right(LOWR),-.5,WALK-.34,'brown',{uv:.55,col:brick});up(right(d.R),WALK,H,'brown',{uv:.55,col:[.9,.72,.62]});yield;
  loft(b('ceil'),track,()=>[[LOWR,WALK-.34],[2.02,WALK-.34]],a,z,1.7,{uv:.3,col:[.7,.66,.58]});const E=m-13+(WALK-F)*1.72;for(const[p,q]of[[a,E+1.6],[E+4.2,z]])loft(b('ceil'),track,()=>[[2.02,WALK-.34],[2.02,WALK+.4],[2.02,WALK+1.12],[2.24,WALK+1.12],[2.24,WALK]],p,q,1.7,{uv:.35,col:raw,tint:(s,x,y)=>.72+.28*Math.abs(Math.sin(s*2.6))*(.6+.4*Math.sin(s*.7))});loft(b('gray'),track,()=>[[2.02,WALK],[d.R,WALK]],a,z,1.7,{uv:.42});pipe(b('steel'),track,()=>2.13,WALK+1.24,.03,a,z,[1,1,1]);yield;
  // the other side: the same brick, all the way up, with ribs along its foot
  down(s=>far(s)-LOWR,-.5,H,'brown',{uv:.55,col:brick});yield;for(const g of[1,-1]){const l=s=>g>0?LOWR-.04:far(s)-LOWR+.04;for(let s=a+.4,n=0;s<z;s+=.8){b('ceil').box(.08,1.5,.13,at(s,l(s),.32),[.34,.31,.28]);if(++n%60==0)yield}b('wall').sweep(track,g>0?[[-.16,1.08],[-.16,1.2],[.04,1.2]]:[[-.04,1.2],[.16,1.2],[.16,1.08]],a,z,3,{lat:l,uv:.5,col:[1.2,1.15,1.05]});pipe(b('steel'),track,s=>l(s)-g*.12,1.62,.018,a,z,[1,1,1])}yield;
  // white streaks where water has run down for forty years
  for(let i=0;i<26;i++){const g=r()<.4?1:-1,s=a+3+r()*(z-a-6),h=1+r()*2.6,y=g>0?WALK-.4-h/2:H-.6-r()*2-h/2;b('prop').box(.006,h,.05+.16*r(),at(s,g>0?LOWR-.006:far(s)-LOWR+.006,y),[.62,.60,.55].map(v=>v*(.45+.4*r())))}
  // the ribs across the hall, black between them
  const w0=s=>sep(s)+d.R+LOWR;for(let s=a+.5,n=0;s<z;s+=1.02,n++){if(Math.abs(s-(m+21))<3.1)continue;b('ceil').box(w0(s),.86,.26,at(s,(d.R+far(s)-LOWR)/2,H-.42),[.86,.79,.66],.25);if(n%14==13)yield}
  {const s=m+21,w=sep(s);em.box(w*.55,.05,4.6,at(s,far(s)/2-1,H-.05),[1.15,1.22,1.30]);for(const e of[-3.0,3.0])b('ceil').box(w0(s),1.3,.3,at(s+e,(d.R+far(s)-LOWR)/2,H-.64),raw,.25)}yield;
  // the sculpture: big flat plates over one another, bright paint, and a loop
  {const s0=m+17,R2=(()=>{let q=41;return()=>(q=q*16807%2147483647)/2147483647})(),C=PAINT;for(let i=0;i<25;i++){const s=s0+i*.33+R2()*1.4-.7,y=4.6+Math.sin(i*.9)*1.0+R2()*.8-.4,q=at(s,far(s)-LOWR+.12+i%5*.055,y,Math.PI/2);const n=3+i%3,sh=new T.Shape(),k=.75+R2()*.75;for(let j=0;j<n+1;j++){const t=j/(n+1)*6.283+R2()*.5,x=Math.cos(t)*k*(.8+R2()*.6),v=Math.sin(t)*k*(.6+R2()*.5);sh[j?'lineTo':'moveTo'](x,v)}sh.closePath();b('prop').add(new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}),q,C[i%5].map(v=>v*(.85+.3*R2())))}
    const p=at(s0+9.2,far(s0+9.2)-LOWR+.42,4.3,Math.PI/2);const D=new T.Shape();D.absarc(0,0,.95,-1.571,1.571,false);D.lineTo(-.25,.95);D.lineTo(-.25,-.95);const h=new T.Path();h.absarc(0,0,.68,-1.571,1.571,false);h.lineTo(-.02,.68);h.lineTo(-.02,-.68);D.holes.push(h);b('prop').add(new T.ExtrudeGeometry(D,{depth:.05,bevelEnabled:false,curveSegments:14}),p,[.80,.10,.07])}yield;
  // small painted tiles along the wall of the walkway
  for(let s=a+6,n=0;s<z-6;s+=.62+r()*.5){b('prop').box(.012,.15,.15,at(s,d.R-.012,WALK+1.5+Math.sin(s*.4)*.22+r()*.2),[.2+.7*r(),.2+.6*r(),.2+.6*r()]);if(++n%60==0)yield}
  // up and out: the stair with an escalator on either side of it, to the level of the walkway
  const top=WALK,S0=m-13;for(const[l,mv]of[[-1.62,true],[0,false],[1.62,true]])yield*climb({b,at,s:S0,l:c(S0)+l,w:mv?1.0:1.7,dir:1,y1:top,moving:mv});
  {const e=S0+(top-F)*1.72;b('ceil').box(5.0,.3,4.6,at(e+2.3,c(e),top-.15),raw);b('ceil').box(sep(e)/2-.4,.3,2.6,at(e+2.9,(c(e)+2.4+2.1)/2,top-.15),raw);for(const l of[-2.42,2.42])b('ceil').box(.16,1.0,l<0?4.6:1.0,at(e+(l<0?2.3:.6),c(e)+l,top+.5),raw);b('ceil').box(5.0,1.0,.16,at(e+4.6,c(e),top+.5),raw);for(const u of[.5,4.2])for(const l of[-2.1,2.1])b('ceil').box(.55,top-F,.55,at(e+u,c(e)+l,(top+F)/2),raw);b('ceil').box(5.0,top-F-.2,.2,at(e+.15,c(e),(top+F)/2-.1),raw)}yield;
  // maps with a bench on both sides, black frames with a little roof
  for(const[i,o]of[[0,-52],[1,-38],[2,-25],[3,33],[4,50]]){const s=m+o,l=c(s);b('dark').box(.10,2.45,3.5,at(s,l,F+1.32),[.35,.35,.36]);b('dark').box(.95,.07,3.8,at(s,l,F+2.62),[.35,.35,.36]);for(const g of[1,-1]){const x=l+g*.06;if(i%2)for(const w of[-.95,0,.95])board('poster',s+w,x,F+1.62,.86,.95,-g,((i*2+w+2|0)%6)/6,((i*2+w+2|0)%6+1)/6);else{board('panel|Davis|'+(g>0?'OUTBOUND  TO ASHMONT/BRAINTREE':'INBOUND  TO ALEWIFE'),s-.5,x,F+1.68,1.9,1.4,-g);board('poster',s+1.1,x,F+1.65,.86,.95,-g,i/6,(i+1)/6)}for(const q of[-.14,.02,.18])b('prop').box(.13,.045,3.2,at(s,l+g*(.42+q),F+.46),[.52,.37,.21]);for(const e of[-1.4,0,1.4]){b('dark').box(.42,.44,.05,at(s+e,l+g*.42,F+.22),[.4,.4,.4]);b('dark').box(.42,.03,.05,at(s+e,l+g*.42,F+.68),[.4,.4,.4])}}}yield;
  for(let s=a+15;s<z-8;s+=30)if(Math.abs(s-m+5)>12)hang(sg,b,at,'bothways',s,c(s),4.0,3.3,.52);
  for(const g of[1,-1])for(let s=a+10,i=0;s<z-5;s+=11.5,i++){const x=s=>g>0?LOWR-.03:far(s)-LOWR+.03;if(i%3==1){b('dark').box(.05,1.5,2.6,at(s,x(s),2.45),[.3,.3,.3]);if(i%2)for(const w of[-.62,.62])board('poster',s+w,x(s)-g*.04,2.45,.95,1.05,g,((i+(w>0))%6)/6,((i+(w>0))%6+1)/6)}else board('DAVIS',s,x(s)-g*.03,2.7,2.2,.36,g)}
  // a few grey bricks in the red floor carry a line of a poem each
  for(let i=0;i<30;i++){const s=a+5+r()*(z-a-10),l=c(s)+(r()-.5)*(sep(s)-5.4);if(Math.abs(s-(S0+4))<9&&Math.abs(l-c(s))<2.8)continue;b('prop').box(.20,.004,1.0+r(),at(s,l,F+.003),[.40,.38,.36])}yield}
export function*alewife({a,z,d,b,sg,em,board,wall,at,far,track,r,sep}){
  const H=d.H,c=s=>far(s)/2,m=(a+z)/2;
  for(const g of[1,-1]){const e=s=>g>0?d.R:far(s)-d.R,X=(s,o)=>g>0?o:far(s)-o;
    wall(g,-.5,1.32,'prop',{col:[.20,.055,.062]});wall(g,1.32,3.62,'pt',{uv:.95,col:[1.35,1.2,1.12]});wall(g,3.62,H,'ceil',{uv:.3,col:[1.15,1.10,1.0]});yield;
    for(let s=a+1.3,n=0;s<z;s+=2.6){b('dark').box(.02,1.7,.05,at(s,e(s)-g*.012,.42),[.5,.4,.4]);if(++n%2==0)b('ceil').box(.03,H-3.62,.05,at(s,e(s)-g*.014,(H+3.62)/2),[.55,.52,.48])}
    pipe(b('steel'),track,s=>e(s)-g*.09,1.36,.035,a,z,[1.1,1.1,1.1]);pipe(b('prop'),track,s=>e(s)-g*.12,3.66,.075,a,z,[.70,.06,.05]);yield;
    for(let i=0;i<20;i++){const s=a+2+r()*(z-a-4),h=.5+r()*1.0;b('prop').box(.006,h,.04+.12*r(),at(s,e(s)-g*.018,1.25-h/2),[.55,.52,.48].map(v=>v*(.5+.4*r())))}
    // a black frame with a row of pictures, and the name
    for(let s=a+14,i=0;s<z-12;s+=22,i++){b('dark').box(.05,1.25,8.6,at(s+4,e(s+4)-g*.03,2.45),[.3,.3,.3]);for(let k=0;k<8;k++){const q=(k*5+i+(g>0?0:3))%6/6,u=s+.45+k*1.04;board('poster',u,e(u)-g*.062,2.45,.9,.95,g,q,q+1/6)}}
    for(let s=a+7,i=0;s<z-4;s+=22,i++)board('ALEWIFE',s,e(s)-g*.05,2.75,1.7,.27,g);for(let s=a+10;s<z-4;s+=22)board('DANGER THIRD RAIL',s,e(s)-g*.05,.86,1.1,.17,g);yield;
    // the long red lamp: rows of thin red blades on a black ladder, with the bright tubes showing between them
    for(const o of[1.86,3.02])b('dark').sweep(track,[[-.035,4.62],[-.035,4.72],[.035,4.72],[.035,4.62],[-.035,4.62]],a+3,z-3,3,{lat:s=>g>0?-o:far(s)+o,col:[.4,.4,.4]});
    for(let s=a+3.2,n=0;s<z-3;s+=.34,n++){const x=o=>g>0?-o:far(s)+o;for(const[o,y,w]of[[1.98,3.96,.30],[2.32,4.12,.34],[2.70,4.30,.38]])b('prop').box(w,.23,.018,at(s,x(o),y+.05),[.36,.028,.020]);if(n%8==0){b('dark').box(1.2,.05,.05,at(s,x(2.44),4.67),[.4,.4,.4]);for(const o of[1.86,3.02])b('dark').box(.02,H-4.7,.02,at(s,x(o),(H+4.7)/2),[.6,.6,.6])}if(n%60==59)yield}
    b('prop').sweep(track,g>0?[[-.02,3.82],[-.02,4.10]]:[[.02,4.10],[.02,3.82]],a+3,z-3,3,{lat:s=>g>0?-1.82:far(s)+1.82,col:[.36,.028,.020]});b('prop').sweep(track,g>0?[[.02,4.10],[.02,3.82]]:[[-.02,3.82],[-.02,4.10]],a+3,z-3,3,{lat:s=>g>0?-1.82:far(s)+1.82,col:[.36,.028,.020]});yield}
  // the ceiling: shallow beams of rough concrete
  for(let s=a+2.7,n=0;s<z;s+=5.44){b('ceil').box(sep(s)+2*d.R,.26,.5,at(s,c(s),H-.12),[.92,.86,.72],.25);if(++n%8==0)yield}
  // granite: two bands along the floor, a round piece at the foot of each climb
  for(const o of[-2.7,2.7])loft(b('prop'),track,s=>[[c(s)+o-.17,F+.004],[c(s)+o+.17,F+.004]],a,z,3,{col:[.55,.54,.51]});const st=[[a+24,-1],[z-25,1]];for(const[s]of st)b('prop').add(new T.CylinderGeometry(2.6,2.6,.008,40),at(s-Math.sign(s-m)*1.2,c(s),F+.006),[.55,.54,.51]);yield;
  for(const[s,dir]of st){for(const[l,mv]of[[-1.45,true],[0,false],[1.45,true]])yield*climb({b,at,s,l:c(s)+l,w:mv?1.0:1.5,dir,y1:H,moving:mv});const run=(H-F)*1.72;/* the well it goes up through: dark, with a frame */b('dark').box(4.8,.05,run*.62,at(s+dir*run*.72,c(s),H-.29),[.10,.10,.10]);for(const l of[-2.45,2.45])b('ceil').box(.16,.5,run*.62,at(s+dir*run*.72,c(s)+l,H-.42),[1.1,1.02,.88]);b('ceil').box(5.0,.5,.16,at(s+dir*run*.41,c(s),H-.42),[1.1,1.02,.88]);b('ceil').box(5.0,H-F,.18,at(s+dir*(run+.1),c(s),(H+F)/2),[1.1,1.02,.88]);em.box(1.2,.05,.16,at(s+dir*run*.43,c(s),H-.70),[4.2,4.1,3.7]);hang(sg,b,at,'EXIT',s-dir*1.6,c(s),3.75,1.5,.3);yield}
  // stainless pillars with a ring of wood to sit on, square bins, maps between them
  for(let i=0,s=m-30;s<=m+31;s+=15,i++){const l=c(s);b('hsteel').add(new T.CylinderGeometry(.82,.82,2.5,28),at(s,l,F+1.25),[1.05,1.05,1.05]);b('hsteel').add(new T.CylinderGeometry(.9,.9,.12,28),at(s,l,F+2.5),[.8,.8,.8]);b('ceil').box(.5,H-F-2.5,.5,at(s,l,(H+F+2.5)/2),[1.1,1.02,.88]);
    b('prop').add(new T.CylinderGeometry(1.42,1.42,.07,28),at(s,l,F+.46),[.50,.34,.18]);b('dark').add(new T.CylinderGeometry(1.22,1.22,.40,24),at(s,l,F+.2),[.35,.35,.35]);for(const g of[1,-1])b('dark').box(.5,.86,.5,at(s+g*2.3,l,F+.43),[.4,.4,.4]);
    if(i%2==0){const t=s+7.5;if(t<m+31){b('dark').box(.10,2.3,2.7,at(t,c(t),F+1.25),[.35,.35,.36]);for(const g of[1,-1]){board('panel|Alewife|RED LINE - ASHMONT/BRAINTREE',t-.35,c(t)+g*.06,F+1.55,1.75,1.29,-g);board('poster',t+1.0,c(t)+g*.06,F+1.5,.72,.8,-g,i/6,(i+1)/6)}}}}yield;
  pipe(b('dark'),track,c,4.35,.05,a+38,z-38,[.9,.9,.9]);
  for(const s of[m-21,m+20])hang(sg,b,at,'endpoint',s,c(s),3.72,4.4,.69);
  // the end of the Red Line, in red: hundreds of thin glowing tubes over the other track
  for(let i=0;i<230;i++){const s=a+7+r()*30,l=far(s)-1.5+r()*2.5,h=.4+.3*r(),y=4.72+.27*Math.sin(s*.45)+.1*r();em.box(.014,h,.014,at(s,l,y),[2.3,.17,.06]);if(i%60==59)yield}yield}
