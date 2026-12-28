import * as T from 'three';
import{blocked}from'./exits.js';import{M,rng,loft}from './geo.js';
import{surface,fbm}from './textures.js';
import{grimy}from './grime.js';
import{cv,ctex}from './train.js';import{plate,panel,CARDINAL}from'./signs.js';
// What makes each station itself, worked out from photos: Downtown Crossing (black ceiling, stained square tile, red posts, black signboards between the tracks),
// South Station (bronze ceiling, tan tile, pink murals, red brick floor), Broadway (an island between two rows of thick white-tiled posts with stepped
// maroon tops, herringbone brick, panelled walls across the tracks) and Central (cream vaults over each track, arches between them, pipes everywhere).
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function stationMats(m){if(m.sq)return m;const f1=fbm(4,6,161),f2=fbm(16,5,162),std=s=>new T.MeshStandardMaterial({...s,roughness:1,metalness:0,vertexColors:true}),id=(a,b)=>((Math.sin(a*91.7+b*37.3)*43758.5)%1+1)%1;
  const grid=(c,j,n,ro=.3,vary=.1,gap=.035)=>surface((x,y)=>{const X=x*n,Y=y*n,i=Math.floor(X),k=Math.floor(Y),u=X-i,v=Y-k,e=ss(.0,gap,Math.min(u,1-u,v,1-v)),q=(.86+.14*f1(x,y))*(1-vary/2+vary*id(i%n,k%n));return[e*.4,...[0,1,2].map(a=>(j[a]+(c[a]-j[a])*e)*q),ro+(1-e)*.5+.12*f1(x,y)]},{bump:.7});
  m.sq=grimy(std(grid([.80,.79,.73],[.10,.09,.08],8)),'sq');m.tan=grimy(std(grid([.60,.47,.37],[.30,.24,.20],4,.34,.06,.02)),'sq4');
  // Harvard's glazed tiles: upright, twice as tall as wide, in straight rows, with dark joints; and its big brushed steel columns
  m.hv=grimy(std(surface((x,y)=>{const X=x*8,Y=y*4,i=Math.floor(X),k=Math.floor(Y),u=X-i,v=Y-k,e=ss(0,.045,Math.min(u,1-u))*ss(0,.022,Math.min(v,1-v)),q=(.88+.12*f1(x,y))*(.93+.14*id(i%8,k%4));return[e*.4,...[0,1,2].map(a=>([.13,.12,.10][a]+([.80,.79,.75][a]-[.13,.12,.10][a])*e)*q),.17+(1-e)*.6+.10*f1(x,y)]},{bump:.7})),'sqv');
  m.hsteel=grimy(std(surface((x,y)=>{const n=f1(x*2%1,y),g=f2(x,y*.12),k=.46+.13*n+.06*g;return[g*.05,k,k*.985,k*.94,.26+.16*n]},{bump:.15})),'mark');m.hsteel.metalness=.25;m.hpan=grimy(std(surface((x,y)=>{const n=f1(x,y),g=f2(x,y),k=.40+.16*n+.05*g;return[n*.1,k,k*.95,k*.86,.62+.2*g]},{bump:.4})),'soot');
  // Kendall's cream floor tiles, and Porter's big square ones in every shade of brown
  m.kt=grimy(std(grid([.50,.41,.33],[.22,.18,.15],8,.36,.12,.03)),'floor');m.pt=grimy(std(grid([.27,.155,.095],[.07,.06,.055],8,.36,.85,.04)),'floor');
  // Porter's shell: long pale ribbed panels, butted end to end, each a little different and dirty along its joints
  m.rib=grimy(std(surface((x,y)=>{const Y=y*8,k=Math.floor(Y),v=Y-k,X=x*1+(k*.37)%1,i=Math.floor(X),u=X-i,n=f1(x,y),g=f2(x*.25,y),gr=ss(0,.07,Math.min(v,1-v)),en=ss(0,.006,Math.min(u,1-u)),rb=.5+.5*Math.cos(v*6.283*3),q=(.42+.11*n+.07*g)*(.86+.24*id(k,i%4))*(.66+.34*gr)*(.72+.28*en)*(.95+.05*rb);return[gr*.30+rb*.07*gr,q,q*.985,q*.93,.86]},{bump:.8})),'rib');
  // 45-degree herringbone of tan bricks: a brick is 1 x 2 cells
  m.herr=grimy(std(surface((x,y)=>{const N=12,X=x*N,Y=y*N,i=Math.floor(X),k=Math.floor(Y),d=((i-k)%4+4)%4,u=X-i,v=Y-k,g=.07;let e=1;// d 0,1: a brick lying down (its left and right half); 2,3: one standing up (its top and bottom half)
    const L=d!=1,Rr=d!=0,B=d!=3,Tt=d!=2;if(d<2){e=Math.min(ss(0,g,v),ss(0,g,1-v),L?ss(0,g,u):1,Rr?ss(0,g,1-u):1)}else e=Math.min(ss(0,g,u),ss(0,g,1-u),d==2?ss(0,g,1-v):1,d==3?ss(0,g,v):1);
    const bi=d==1?i-1:i,bk=d==2?k-1:k,q=(.80+.25*f1(x,y))*(.86+.28*id((bi+N)%N,(bk+N)%N));return[e*.4,...[0,1,2].map(a=>([.12,.10,.08][a]+([.47,.35,.23][a]-[.12,.10,.08][a])*e)*q),.42+(1-e)*.4]},{bump:.7})),'floor');
  const brick=(c,j,rows,cols,vary)=>surface((x,y)=>{const r=Math.floor(y*rows),u=x*cols+(r%2)*.5,U=u-Math.floor(u),W=y*rows-r,e=ss(0,.09,Math.min(Math.min(U,1-U)*rows/cols,W,1-W)),q=(.84+.2*f1(x,y))*(1-vary/2+vary*id(r,Math.floor(u)%cols));return[e*.4,...[0,1,2].map(a=>(j[a]+(c[a]-j[a])*e)*q),.45+(1-e)*.4]},{bump:.7});
  m.paver=grimy(std(brick([.27,.26,.25],[.09,.085,.08],12,6,.3)),'floor');m.quarry=grimy(std(brick([.40,.22,.16],[.17,.12,.10],8,4,.18)),'floor');m.brown=grimy(std(brick([.27,.185,.145],[.09,.075,.065],12,6,.5)),'floor');
  // Broadway's far walls: rows of raised cream panels with grimy frames
  m.panel=grimy(std(surface((x,y)=>{const X=x*3,Y=y*3,u=X-Math.floor(X),v=Y-Math.floor(Y),d=Math.min(u,1-u,v,1-v),n=f1(x,y),lip=ss(.035,.06,d)*(1-ss(.10,.13,d)),gap=1-ss(.0,.022,d),k=(.50+.16*n)*(1-.80*gap)*(.86+.14*ss(.10,.13,d))*(1-.35*ss(.5,.75,f2(x,y)));return[lip*.55-gap*.5,k,k*.95,k*.84,.6+.2*n]},{bump:1.6})),'dust');
  // South Station's ceiling: long bronze-coloured metal panels
  m.bronze=grimy(std(surface((x,y)=>{const X=x*3,u=X-Math.floor(X),v=y*1,e=ss(0,.012,Math.min(u,1-u))*ss(0,.008,Math.min(v,1-v)),n=f1(x,y),k=(.21+.05*n)*(.35+.65*e);return[e*.2,k*1.18,k*.84,k*.56,.40+.12*n]},{bump:.5})),'soot');return m}
const board2=plate;
export const LOOKS={'dtx+':()=>board2('DOWNTOWN CROSSING','RED LINE - ASHMONT/BRAINTREE'),'dtx-':()=>board2('DOWNTOWN CROSSING','RED LINE - ALEWIFE'),'bwy':()=>board2('BROADWAY','\u2190 INBOUND     OUTBOUND \u2192'),'pdtx+':()=>panel('Downtown Crossing',CARDINAL['+']),'pdtx-':()=>panel('Downtown Crossing',CARDINAL['-']),'pso+':()=>panel('South Station','OUTBOUND  TO ASHMONT/BRAINTREE',{flip:true}),'pso-':()=>panel('South Station','INBOUND  TO ALEWIFE',{flip:true}),'pbw+':()=>panel('Broadway','OUTBOUND'),'pbw-':()=>panel('Broadway','INBOUND'),'bwy+':()=>board2('BROADWAY','OUTBOUND'),'bwy-':()=>board2('BROADWAY','INBOUND'),'south+':()=>board2('RED LINE','OUTBOUND  TO ASHMONT/BRAINTREE'),'south-':()=>board2('RED LINE','INBOUND  TO ALEWIFE'),
  // the pink pictures along South Station's walls: engines and the old station front, printed in one colour
  mural:()=>{const[c,g]=cv(1024,640),R=rng(207),G=g.createLinearGradient(0,0,0,540);G.addColorStop(0,'#e6c3b9');G.addColorStop(1,'#b9857c');g.fillStyle=G;g.fillRect(0,0,1024,640);const ink=(a,l=26)=>`hsla(4,38%,${l}%,${a})`;
    for(let i=0;i<26;i++){g.fillStyle=`hsla(8,45%,88%,${.05+.08*R()})`;g.beginPath();g.ellipse(230+i*22+R()*50,150-i*2+R()*60,50+R()*70,24+R()*36,R(),0,7);g.fill()}
    g.fillStyle=ink(.35,46);g.fillRect(560,150,464,240);for(let i=0;i<14;i++){g.fillStyle=ink(.45,36);g.fillRect(575+i*33,176,13,190)}g.fillStyle=ink(.4,40);g.beginPath();g.moveTo(690,150);g.lineTo(800,84);g.lineTo(910,150);g.fill();
    g.strokeStyle=ink(.55,28);g.lineWidth=5;for(let i=-9;i<14;i++){g.beginPath();g.moveTo(470+i*14,392);g.lineTo(300+i*150,540);g.stroke()}
    g.fillStyle=ink(.85,20);g.beginPath();g.roundRect(120,240,330,120,40);g.fill();g.fillRect(400,190,120,190);g.fillRect(170,186,34,64);g.fillRect(280,212,44,34);g.beginPath();g.moveTo(120,340);g.lineTo(60,410);g.lineTo(150,410);g.fill();for(const x of[190,270,350,450]){g.beginPath();g.arc(x,392,38,0,7);g.fill()}g.strokeStyle='rgba(240,205,195,.7)';g.lineWidth=4;for(const x of[190,270,350,450]){g.beginPath();g.arc(x,392,27,0,7);g.stroke()}g.beginPath();g.moveTo(180,396);g.lineTo(455,396);g.stroke();
    for(let i=0;i<9000;i++){g.fillStyle=`rgba(${R()<.5?'90,40,36':'255,225,215'},.10)`;g.fillRect(R()*1024,R()*540,2,2)}g.fillStyle='#a8121c';g.fillRect(0,540,1024,100);g.fillStyle='#f4f2ee';g.font='700 62px Helvetica,Arial';g.textAlign='center';g.fillText('SOUTH STATION',512,612);return ctex(c)}};
// Kendall's long black history panels
export const history=()=>{const[c,g]=cv(2048,400),R=rng(311);g.fillStyle='#101112';g.fillRect(0,0,2048,400);for(let i=0;i<7;i++){const x=40+i*286;if(i%3==0){g.fillStyle='#d8d6cf';g.font='700 26px Helvetica,Arial';g.fillText(['On time, 1912','Under repair, 1987','Any day now'][i/3|0],x,84);for(let k=0;k<11;k++)g.fillRect(x,108+k*22,150+R()*70,6)}else{g.fillStyle=`hsl(40,4%,${52+R()*22}%)`;g.fillRect(x,70,246,250);for(let k=0;k<9;k++){g.fillStyle=`hsla(40,4%,${10+R()*40}%,.85)`;const w=18+R()*34,h=40+R()*150;g.fillRect(x+k*27,320-h,w>246-k*27?246-k*27:w,h)}g.fillStyle='rgba(20,20,20,.8)';g.fillRect(x,296,246,24)}}return ctex(c)};
export const OWN=new Set(['dtx','south','broadway']);
// Where the lights hang: t = x a fitting across the platform, i a strip along it, d a round lamp, c the glow over Broadway's middle aisle
export const LIGHTS={dtx:d=>[['x',4.08,3.75,d.H-.50,2.3],['x-',4.08,3.75,d.H-.50,2.3]],south:d=>[['i',2.45,2.22,d.H-.42,1.45],['i-',2.45,2.22,d.H-.42,1.45]],broadway:d=>[['c',2.72,0,d.H-.10,1.15],['d',5.44,-2.35,d.H-.62,.95],['d-',5.44,2.35,d.H-.62,.95]],central:d=>[['i',2.72,2.3,3.92,1.15],['i-',2.72,2.3,3.92,1.15]]};
export const vault=(d,w)=>{const c=-w/2,o=[],half=(x0,y0,x1,y1)=>{const mid=(x0+x1)/2,h=(x0-x1)/2;for(let i=0;i<=16;i++){const q=i/16*Math.PI,C=Math.cos(q),S=Math.sin(q);o.push([mid+h*Math.sign(C)*Math.pow(Math.abs(C),.8),y0+(y1-y0)*i/16+1.42*Math.pow(S,.75)])}};half(d.R,3.42,c+.24,3.12);half(c-.24,3.12,-w-d.R,3.42);return o};
export function lampShape(q,em,b,at,d){const e=[5*q.q*q.w[0],5*q.q*q.w[1],4.6*q.q*q.w[2]],dk=[2.2,2.2,2.2];
  if(q.t=='x'){em.box(1.75,.05,.15,at(q.s,q.l,q.y),e);b('dark').box(1.85,.07,.26,at(q.s,q.l,q.y+.06),dk);for(const x of[-.7,.7])b('dark').box(.02,.42,.02,at(q.s,q.l+x,q.y+.28),dk)}
  else if(q.t=='d'){em.add(new T.CylinderGeometry(.13,.13,.03,14),at(q.s,q.l,q.y),e);b('dark').add(new T.CylinderGeometry(.17,.17,.26,14),at(q.s,q.l,q.y+.14),[2.6,2.4,2.0]);b('dark').box(.03,.4,.03,at(q.s,q.l,q.y+.46),dk)}
  else if(q.t=='c'){for(const x of[-.72,.72])em.box(.10,.04,2.6,at(q.s,q.l+x,q.y),e)}
  else{em.box(.20,.05,q.L-.12,at(q.s,q.l,q.y),e);b('dark').box(.36,.10,q.L,at(q.s,q.l,q.y+.08),dk)}}
// ---- the stations themselves. x = everything station() already knows how to make
const pipe=(b,track,l,y,r,a,z,col,ds=6)=>{const p=[];for(let i=0;i<=8;i++){const q=Math.PI-i/8*2*Math.PI;p.push([Math.cos(q)*r,y+Math.sin(q)*r])}b.sweep(track,p,a,z,ds,{lat:l,col,smooth:true})};
const hang=(sg,b,at,t,s,l,y,w,h)=>{b('dark').box(w+.08,h+.08,.10,at(s,l,y),[.5,.5,.5]);for(const g of[1,-1]){const q=at(s-g*.056,l,y,g>0?0:Math.PI),v=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(q).toArray());sg(typeof t=='string'?t:t[g>0?0:1]).quad(...v,[0,0,1,0,1,1,0,1])}for(const e of[-1,1])b('dark').box(.03,.9,.03,at(s,l+e*w*.42,y+h/2+.45),[1,1,1])};
export function*own(x){const{k,a,z,d,b,sg,board,wall,at,L,far,track,r,XO=[]}=x,H=d.H,c=s=>far(s)/2;
  if(k=='dtx'){for(const g of[1,-1]){const e=s=>g>0?d.R:L(s);wall(g,1.1,H,'sq',{uv:.8,col:[.90,.88,.82]});wall(g,2.98,3.28,'red',{off:.03});wall(g,2.80,2.98,'prop',{off:.03,col:[.50,.49,.45]});wall(g,1.1,1.32,'dark',{off:.02,col:[.8,.75,.7]});yield;
      for(let s=a+8,i=0;s<z-4;s+=10.88,i++)i%2?board(g>0?'pdtx+':'pdtx-',s,e(s)-g*.055,2.50,2.15,1.58,g):board(g>0?'dtx+':'dtx-',s,e(s)-g*.05,3.04,2.15,.488,g);
      for(let s=a+14,i=0;s<z-6;s+=10.88,i++){const q=(i*2+(g>0?0:1))%6/6;for(const w of[-.62,.62])board('poster',s+w,e(s)-g*.04,2.10,.9,.98,g,(q+(w>0)/6)%1,(q+(w>0)/6)%1+1/6)}
      // thick red posts, the low beam they carry, and the pipes that hang behind them
      const l=s=>g>0?4.15:far(s)-4.15;loft(b('ceil'),track,s=>[[l(s)+.30,H-.02],[l(s)+.30,H-.52],[l(s)-.30,H-.52],[l(s)-.30,H-.02]],a,z,2.4,{uv:.25,col:[.34,.31,.27]});
      let n=0;for(let s=a+3;s<z-1;s+=5.44){b('red').box(.52,H-1.6,.52,at(s,l(s),(H-.5+1.165)/2),[.80,.72,.72]);b('dark').box(.56,.16,.56,at(s,l(s),1.24),[.9,.85,.8]);b('ceil').box(d.R-1.9,.40,.34,at(s,g>0?(d.R+1.9)/2:far(s)-(d.R+1.9)/2,H-.18),[.30,.275,.235]);if(++n%5==0)yield}
      for(const[o,y,q,t]of[[4.72,H-.40,.105,[.62,.60,.54]],[5.02,H-.30,.06,[.40,.38,.34]],[5.20,H-.52,.045,[.42,.20,.13]],[2.72,H-.16,.035,[.20,.19,.18]],[2.86,H-.16,.035,[.20,.19,.18]]])pipe(b('prop'),track,s=>g>0?o:far(s)-o,y,q,a,z,t);yield}
    // between the tracks: black steel posts, a girder, and signboards hung from it
    for(let s=a+.6,n=0;s<z;s+=2.72){b('dark').box(.20,H,.24,at(s,c(s),H/2),[.62,.56,.50]);b('ceil').box(x.sep(s)+3.4,.34,.26,at(s,c(s),H-.16),[.20,.185,.16]);if(++n%10==0)yield}
    b('dark').sweep(track,[[-.13,3.62],[-.13,3.98],[.13,3.98],[.13,3.62],[-.13,3.62]],a,z,3,{lat:c,col:[.55,.5,.45]});
    for(let s=a+.6+1.36,i=0;s<z-1;s+=2.72,i++){if(i%4==0){b('dark').box(.07,.66,2.44,at(s,c(s),2.92),[.22,.22,.22]);board('dtx+',s,c(s)+.04,2.92,2.3,.52,-1);board('dtx-',s,c(s)-.04,2.92,2.3,.52,1)}else if(i%4==2){b('dark').box(.07,1.05,2.1,at(s,c(s),2.15),[.22,.22,.22]);const q=i%6/6;for(const g of[1,-1])for(const w of[-.5,.5])board('poster',s+w,c(s)-g*.04,2.15,.86,.95,g,(q+(w>0)/6)%1,(q+(w>0)/6)%1+1/6)}}yield;
    for(const s of[a+17,a+72])for(const g of[1,-1])hang(sg,b,at,g>0?'dtx+':'dtx-',s,g>0?2.95:far(s)-2.95,3.36,2.0,.45);
    // black benches against the wall, and the terrazzo blocks
    for(let s=a+16;s<z-6;s+=21.76)for(const g of[1,-1]){if(blocked(XO,g,s+5,13))continue;const l=g>0?d.R-.42:L(s)+.42;b('dark').box(.46,.07,2.5,at(s,l,1.165+.45),[.5,.5,.5]);b('dark').box(.05,.42,2.5,at(s,l+g*.22,1.165+.72),[.5,.5,.5]);for(const e of[-1,1])b('dark').box(.4,.44,.07,at(s+e,l,1.165+.22),[.5,.5,.5]);for(const e of[8.4,9.6,10.8]){b('hpan').box(.50,.46,.62,at(s+e,l,1.165+.23),[1.05,1.0,.98],1.2);b('hpan').box(.54,.05,.66,at(s+e,l,1.165+.485),[1.35,1.28,1.25],1.2)}}yield}
  if(k=='south'){for(const g of[1,-1]){const e=s=>g>0?d.R:L(s),F=q=>g>0?q:q.map(([l,y])=>[-l,y]).reverse(),P=f=>s=>F(f).map(([l,y])=>[g>0?l:l+far(s),y]);wall(g,1.1,H-.38,'tan',{uv:.8,col:[1.25,1.12,.98]});wall(g,1.1,1.62,'tan',{uv:.8,off:.02,col:[.55,.38,.34]});yield;
      loft(b('bronze'),track,P([[d.R,H-.40],[5.2,H-.40],[3.9,H-.40],[2.46,H-.40]]),a,z,1.7,{uv:.33,col:[1.15,1.08,1.0]});loft(b('bronze'),track,P([[2.46,H-.40],[2.46,H-.02]]),a,z,1.7,{uv:.33});loft(b('prop'),track,P([[2.03,H-.02],[2.03,H-.40],[1.98,H-.40],[1.98,H-.02]]),a,z,3,{col:[.60,.59,.55]});yield;
      for(let s=a+12,i=0;s<z-5;s+=11,i++){if(i%4==1){const q=(i+(g>0?0:1))%6/6;for(const w of[-.62,.62])board('poster',s+w,e(s)-g*.04,2.5,.95,1.05,g,(q+(w>0)/6)%1,(q+(w>0)/6)%1+1/6)}else if(i%4==3)board(g>0?'pso+':'pso-',s,e(s)-g*.05,2.55,2.35,1.726,g);else board('mural',s,e(s)-g*.045,2.72,3.7,2.31,g)}
      for(let s=a+2.7;s<z;s+=5.44)b('prop').box(d.R-2.3,.004,.42,at(s,g>0?(d.R+2.3)/2:far(s)-(d.R+2.3)/2,1.170),[.30,.285,.26]);
      for(const s of[a+14,a+71])hang(sg,b,at,g>0?'south+':'south-',s,g>0?4.35:far(s)-4.35,3.88,3.0,.52);yield}
    // the wall between the tracks: tile at the foot, a steel rail, dark openings above
    b('wall').sweep(track,[[-.17,-.2],[-.17,1.62],[.17,1.62],[.17,-.2]],a,z,2.4,{lat:c,uv:.5,col:[2.2,2.0,1.85]});b('dark').sweep(track,[[-.12,2.45],[-.12,2.86],[.12,2.86],[.12,2.45],[-.12,2.45]],a,z,3,{lat:c,col:[2.4,1.0,.8]});yield;
    for(let s=a+.6,n=0;s<z;s+=2.72){b('dark').box(.20,H-1.6,.24,at(s,c(s),(H+1.6)/2),[1.1,.95,.85]);if(n%2==0)b('ceil').box(x.sep(s)+3.9,.26,.30,at(s,c(s),H-.12),[.55,.52,.48]);if(++n%10==0)yield}
    for(const l of[-1.75,-1.62,-1.49])pipe(b('prop'),track,()=>l,H-.14,.035,a,z,[.38,.20,.13]);
    for(let s=a+16;s<z-6;s+=27)for(const g of[1,-1]){if(blocked(XO,g,s,2.6))continue;const l=g>0?d.R-.42:L(s)+.42;b('dark').box(.46,.06,2.5,at(s,l,1.165+.46),[.6,.6,.6]);b('dark').box(.04,.36,2.5,at(s,l+g*.22,1.165+.74),[.6,.6,.6]);for(const e of[-1,1])b('dark').box(.4,.44,.07,at(s+e,l,1.165+.22),[.6,.6,.6])}yield}
  if(k=='broadway'){for(const g of[1,-1]){const e=s=>g>0?d.R:L(s);wall(g,-.5,.92,'wall',{uv:.3,col:[.35,.33,.31]});wall(g,.92,3.22,'panel',{uv:.435,off:.05,u0:a});wall(g,3.22,H,'ceil',{uv:.3,col:[.42,.38,.32]});loft(b('panel'),track,s=>{const q=[[e(s),3.22],[e(s)-g*.05,3.22]];return g>0?q.reverse():q},a,z,1.7);yield;
      for(let s=a+9,i=0;s<z-5;s+=6.9,i++){const q=(i+(g>0?0:3))%6/6;if(i%3==2)i%6==2?board(g>0?'bwy+':'bwy-',s,e(s)-g*.085,2.55,2.2,.5,g):board(g>0?'pbw+':'pbw-',s,e(s)-g*.10,2.16,2.1,1.54,g);else{b('dark').box(.05,1.32,.94,at(s,e(s)-g*.075,2.12),[.35,.35,.35]);board('poster',s,e(s)-g*.105,2.12,1.0,1.1,g,q,q+1/6)}}yield;
      // two rows of thick tiled posts, each with its stepped maroon crown and one odd coloured tile
      const l=s=>c(s)+g*1.72,TL=[[.34,.44,.36],[.05,.08,.22],[.48,.34,.08],[.40,.13,.10],[.30,.38,.40]];let n=g>0?0:2;
      for(let s=a+3;s<z-1;s+=4.53){const w=.62,X=l(s),P=(h,y,u,B,col,o=.006)=>{b(B).box(w+o*2,h,u,at(s,X,y),col);b(B).box(u,h,w+o*2,at(s,X,y),col)};b('sq').box(w,H-1.165,w,at(s,X,(H+1.165)/2),[1,1,1],.8);b('red').box(w+.03,.20,w+.03,at(s,X,H-.42),[1.1,1,1]);b('sq').box(w+.012,.32,w+.012,at(s,X,H-.16),[.55,.10,.08],.8);
        P(.16,H-.60,.46,'prop',[.17,.028,.026]);P(.16,H-.76,.31,'prop',[.17,.028,.026]);P(.16,H-.92,.155,'prop',[.17,.028,.026]);P(1.28,1.165+.64,.10,'prop',[.36,.215,.18]);P(.19,1.165+1.40,.19,'prop',TL[n%5],.010);b('dark').box(w+.03,.10,w+.03,at(s,X,1.215),[.8,.75,.7]);if(++n%5==0)yield}
      // beams from the posts out over the track, thickening where they meet the posts
      for(let s=a+3;s<z-1;s+=4.53){const x0=e(s),x1=l(s),W=Math.abs(x0-x1);b('ceil').box(W,.34,.46,at(s,(x0+x1)/2,H-.16),[.66,.59,.49]);b('ceil').box(1.1,.24,.46,at(s,x1+g*.8,H-.44),[.66,.59,.49])}yield;
      for(const[o,y]of[[2.9,H-.14],[3.05,H-.14]])pipe(b('prop'),track,s=>c(s)+g*o,y,.04,a,z,[.24,.21,.18])}
    // cream slats across the middle aisle with the lights above them, and a dark spine down the centre
    for(let s=a+.4,n=0;s<z;s+=.453){b('prop').box(2.75,.26,.025,at(s,c(s),H-.36),[.80,.77,.58]);if(++n%40==0)yield}b('dark').sweep(track,[[-.10,H-.56],[-.10,H-.2],[.10,H-.2],[.10,H-.56],[-.10,H-.56]],a,z,3,{lat:c,col:[.35,.33,.3]});
    for(const g of[1,-1])b('prop').sweep(track,[[-.04,H-.52],[-.04,H-.16],[.04,H-.16],[.04,H-.52]],a,z,3,{lat:s=>c(s)+g*1.38,col:[.62,.59,.46]});yield;
    for(let s=a+14;s<z-6;s+=27.18)hang(sg,b,at,'bwy',s,c(s),3.34,2.5,.52);
    // slatted wooden benches between the posts
    for(let s=a+3+2.265+4.53;s<z-6;s+=13.59)for(const g of[1,-1]){const l=c(s)+g*1.72;for(const o of[-.18,0,.18])b('prop').box(.15,.045,3.4,at(s,l+o,1.165+.47),[.42,.29,.16]);for(const e of[-1.4,0,1.4])b('dark').box(.42,.45,.07,at(s+e,l,1.165+.22),[.5,.5,.5]);for(const e of[-.6,.8])b('dark').box(.44,.03,.03,at(s+e,l,1.165+.70),[.4,.4,.4])}yield}}
// Central: the arches between the tracks, the panels at their feet, and pipes under the vaults
export function*arches(x){const{a,z,b,at,far,track}=x,c=s=>far(s)/2,W=3.4,n=Math.round((z-a)/W),w=(z-a)/n;for(let i=0;i<n;i++){const s=a+i*w,sh=new T.Shape([[0,-.2],[w,-.2],[w,3.16],[0,3.16]].map(q=>new T.Vector2(...q))),h=new T.Path(),p=.29,m=w/2,u=w/2-p;h.moveTo(p,.02);h.lineTo(p,2.15);for(let j=1;j<14;j++){const q=Math.PI*(1-j/14);h.lineTo(m+u*Math.cos(q),2.15+.72*Math.sin(q))}h.lineTo(w-p,2.15);h.lineTo(w-p,.02);sh.holes.push(h);
    b('ceil').add(new T.ExtrudeGeometry(sh,{depth:.46,bevelEnabled:false}),at(s,c(s)-.23,0,Math.PI/2),[1.75,1.6,1.32],.25);b('dark').box(.16,1.15,w-.8,at(s+w/2,c(s+w/2),.38),[.55,.52,.5]);if(i%5==4)yield}
  for(const g of[1,-1])for(const[o,y,r,t]of[[2.75,4.42,.045,[.42,.40,.36]],[2.90,4.42,.03,[.42,.40,.36]],[3.02,4.42,.03,[.36,.34,.30]],[3.18,4.40,.055,[.50,.47,.42]],[3.36,4.40,.04,[.36,.34,.30]],[5.35,3.62,.05,[.50,.47,.42]]]){pipe(b('prop'),track,s=>g>0?o:far(s)-o,y,r,a,z,t);yield}
  for(const g of[1,-1])for(let s=a+2;s<z;s+=5.44)b('dark').box(.85,.04,.05,at(s,g>0?3.05:far(s)-3.05,4.34),[1.6,1.5,1.4])}
