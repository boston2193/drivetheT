import{calmly,learn}from'./rest.js';import{lean,PHONE}from'./phone.js';import{SPUD}from'./fade.js';import{redWays,backWays}from'./exitsign.js';import{noPass,endGate}from'./gate.js';import{stopAt}from'./drive.js';import{IN,SUM,Flip,turnStops}from'./flip.js';
import * as T from 'three';
import{Builder,M,rng,loft,flip}from './geo.js';
import{bakedMat}from './light.js';
import{tubeMat}from './grime.js';import{fate}from './tubes.js';
import{signTexture,plate,panel,posterSheet,CARDINAL}from './signs.js';
import{PLAT,speedSign}from './tunnel.js';
import{tlogo,cv,ctex}from './train.js';import{stationMats,LOOKS,OWN,LIGHTS,vault,lampShape,own,arches}from './stationlooks.js';import{cutWall,cable,frames,nookAt,baysAt,cases,tags,markMat}from './nooks.js';import{clutter,fixture,haloMesh}from'./clutter.js';import{prep,span,blocked,exitLamps,wayOut}from'./exits.js';import{RED}from'./exitplan.js';import{SPLIT,plan,splitLamps,split}from'./split.js';
// The rest of the Red Line: Porter to Kendall, and Park Street to Broadway. Nine kilometres is too much to keep in memory, so it is
// built in short pieces while you ride: the next few hundred metres are put together a few milliseconds at a time, the ones behind are thrown away.
const HALF=68,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const st=(n,k)=>{const p=PLAT.find(q=>q.name==n);return[p.s-HALF,p.s+HALF,k,p]};
const FIX=[[2600,0,'tube'],st('Porter','porter'),[0,0,'tube'],st('Harvard','harvard'),[0,4640,'tube'],[4640,0,'box'],st('Central','central'),[0,7290,'box'],
  [9790,0,'arch'],st('Downtown Crossing','dtx'),[0,0,'box'],st('South Station','south'),[0,0,'arch'],st('Broadway','broadway'),[0,0,'arch'],st('Andrew','andrew'),[0,13568,'box']];
FIX.forEach((f,i)=>{if(f[3])return;f[0]=f[0]||FIX[i-1][1];f[1]=f[1]||FIX[i+1][0]});
export const PIECES=[];for(const[a,b,k,p]of FIX){if(p){PIECES.push({a,b,k,p,st:true});continue}const n=Math.max(1,Math.round((b-a)/110));for(let i=0;i<n;i++)PIECES.push({a:a+(b-a)*i/n,b:a+(b-a)*(i+1)/n,k})}
// where the other track runs in a tube of its own and cannot be seen
export const apart=s=>s<4650;
export const LSIGNS=IN?[[2892,40],[3618,25],[3864,40],[3928,25],[7996,25],[8190,40],[9652,25],[10300,40],[11568,25],[820,40],[1270,25],[1470,40],[2660,25]]:[[2850,40],[4118,25],[4768,40],[6228,25],[6424,40],[7400,25],[10492,40],[10556,25],[10802,40],[11528,25],[11762,40],[12950,25],[13150,40]];
const sub=(p,d=.9)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/d));for(let k=1;k<=n;k++)o.push([0,1,2].map(q=>(a[q]??1)+((b[q]??1)-(a[q]??1))*k/n))}return o};
// the signs that say how far it is to the next way out
const WAYS=redWays(PLAT),BACK=IN?backWays(turnStops(PLAT)):null;
const DIM={porter:{R:6,H:4.5},harvard:{R:6.1,H:4.55},central:{R:5.84,H:4.35},dtx:{R:5.7,H:4.35},south:{R:6.5,H:4.85},broadway:{R:2.2,H:4.5},andrew:{R:5.54,H:4.4}};
export function buildLine(track,ug,scene){
  const m=stationMats(ug.mats),tm=ug.tm,lamps=ug.lamps,sep=s=>track.sep(s),G=new T.Group();scene.add(G);
  const sec={
    tube(){const x=2.2,u=[[-.5,.5],[.4,.75],[1.2,1],[2,1],[2.75,1]],p=u.map(([y,k])=>[x,y,k]);for(let i=1;i<12;i++){const a=i/12*Math.PI;p.push([x*Math.cos(a),2.75+1.7*Math.sin(a)])}return p.concat(u.reverse().map(([y,k])=>[-x,y,k]))},
    box(s){const w=sep(s),a=2.08+.45*ss(6225,6290,s)*(1-ss(6390,6450,s)),L=-w-a;return NB(s,[[a,-.5,.5],[a,.4,.75],[a,3.9],[a-.35,4.35],[L+.35,4.35],[L,3.9],[L,.4,.75],[L,-.5,.5]])},
    arch(s){const w=sep(s),k=ss(4.5,7,w),h=w/2+2.1+.5*ss(10540,10610,s)*(1-ss(10800,10870,s)),c=-w/2,y0=2.3+1.3*k,r=3-2.45*k,p=[[c+h,-.5,.5],[c+h,.5,.8],[c+h,(y0+.5)/2],[c+h,y0]];for(let i=1;i<18;i++){const a=i/18*Math.PI;p.push([c+h*Math.cos(a),y0+r*Math.sin(a)])}p.push([c-h,y0],[c-h,(y0+.5)/2],[c-h,.5,.8],[c-h,-.5,.5]);return p}};
  // the same number of points in every slice, whatever the width
  const cnt=[1,4,1,5,1,4,1],NB=(s,p)=>{const o=[p[0]];for(let i=1;i<p.length;i++)for(let k=1,n=cnt[i-1];k<=n;k++)o.push([0,1,2].map(q=>(p[i-1][q]??1)+((p[i][q]??1)-(p[i-1][q]??1))*k/n));return o};
  const edge=(k,s,g)=>k=='tube'?g*2.2:k=='arch'?(()=>{const w=sep(s),h=2.1+.5*ss(10540,10610,s)*(1-ss(10800,10870,s));return g>0?h:-w-h})():(()=>{const a=2.08+.45*ss(6225,6290,s)*(1-ss(6390,6450,s));return g>0?a:-sep(s)-a})();
  const atOf=track=>(s,l,y,ry=0)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry,Math.atan(track.frame(s).grade))},at=atOf(track),rail=IN?new Flip(track):track,north=c=>IN&&c.k=='tube';// north: a tube built along the northbound track, in metres of the ride
  // ---- every lamp on the line is placed at once, because each piece is lit by its neighbours' lamps too
  WAYS.glow(lamps,track,apart);if(BACK)BACK.glow(lamps,rail,u=>apart(SUM-u));const r0=rng(77);for(const c of PIECES){c.l=[];if(c.st&&RED[c.k]){const R=DIM[c.k].R;c.X=prep(RED[c.k],{}).map(e=>({...e,s:c.p.s+e.o,fl:1.165,top:1.165+e.h,x:s=>e.g>0?R:-sep(s)-R}));exitLamps(track,c.X,(p,q)=>lamps.add(p,q))}if(!c.st){const nt=north(c),A=nt?SUM-c.b:c.a,Z=nt?SUM-c.a:c.b,tr=nt?rail:track;for(let s=A+2+r0()*2;s<Z;s+=5.4){const two=c.k!='tube'&&r0()<.25;for(const g of two?[1,-1]:[1]){const y=c.k=='box'?3.3:2.75,e=edge(c.k,s,g)-g*(c.k=='tube'?.10:.13),u=r0(),ft=fate(r0()),dead=!ft,q=u<.2?.45+.25*r0():u<.5?.75+.2*r0():.95+.25*r0(),w=u<.62?[1.08,.88,.56]:[1.02,.98,.86],C=w.map((v,i)=>v*4.6*q*(ft<0&&i==2?-.8-.4*u:1));c.l.push({s,l:e,y,g,c:dead?[.05,.045,.035]:C,dead});if(!dead){const f=tr.frame(s),w=SUM-s;lamps.tube({s:nt?w:s,p:tr.point(s,e,y),yaw:tr.yaw(s),c:C,wall:nt?rail.off(w)[0]-edge(c.k,s,g)+sep(w)/2:edge(c.k,s,g)+sep(s)/2},[-g*.5*f.rx,-g*.5*f.rz])}}}}
    else if(SPLIT[c.k]){c.X=plan(c.k,c.p.s);exitLamps(track,c.X,(p,q)=>lamps.add(p,q));c.l=splitLamps(c.k,c,r0,(p,q)=>lamps.add(track.point(...p),q))}
    else if(LIGHTS[c.k]){const d=DIM[c.k],W=c.k=='dtx'?[1,.98,.84]:c.k=='broadway'?[1,.97,.80]:[1,.98,.92];for(const[t,L,l,y,k]of LIGHTS[c.k](d))for(let dark=0,s=c.a+L/2+(t[0]=='x'?.3:0);s<c.b-.2;s+=L){const w=sep(s),x=t[0]=='c'?-w/2:t[0]=='d'?(t[1]?-w+l:l):t[1]?-w-l:l,u=r0(),q=c.k=='dtx'?u<.34&&!dark?.02:u<.58?.5:.85+.2*r0():u<.04?.05:u<.12?.5:.9+.15*r0();dark=q<.1;c.l.push({s,l:x,y,q,w:q<.6?[1,.85,.62]:W,st:1,t:t[0],L});const n=k*q*(c.k=='dtx'?1.9:L/2.72);lamps.add(track.point(s,x,y-(t[0]=='c'?.75:.25)),[4.3*n*W[0],4.2*n*W[1],3.7*n*W[2]])}}
    else{const d=DIM[c.k],rows=c.k=='porter'?[[3.2,5.0],['n',5.0]]:c.k=='harvard'?[[2.3,d.H-.2],[4.4,d.H-.2],[-1.75,3.95]]:c.k=='broadway'?[['i',d.H-.25],['j',d.H-.25]]:[[2.75,d.H-.25],['n',d.H-.25]];
      for(let s=c.a+1.3;s<c.b;s+=2.72)for(const[l,y]of rows){const w=sep(s),x=l=='n'?-w-(c.k=='porter'?3.2:2.75):l=='i'?-2.55:l=='j'?-w+2.55:l,u=r0(),q=u<.04?.05:u<.13?.5:.9+.15*r0(),k=c.k=='porter'?1.45:c.k=='harvard'?l<0?.5:.85:1;c.l.push({s,l:x,y,q,w:q<.6?[1,.85,.62]:[1,.98,.92],st:1});lamps.add(track.point(s,x,y-.2),[4.3*q*k,4.2*q*k,3.7*q*k])}}}
  // ---- textures shared by the stations
  // Central: panels of fused coloured glass
  const glass=(()=>{const[c,g]=cv(1024,512),R=rng(31);g.fillStyle='#1c1410';g.fillRect(0,0,1024,512);for(let y=0;y<32;y++)for(let x=0;x<64;x++){const h=(18+40*Math.sin(x*.13+y*.21)+170*(Math.sin(x*.31)*Math.cos(y*.27)>.35)+30*R()+360)%360;g.fillStyle=`hsl(${h},${62+R()*25}%,${30+R()*32}%)`;g.fillRect(x*16+1,y*16+1,14,14)}return ctex(c)})();
  // Central: white tile framed in blue with little diamonds at the corners, and the bright mosaics
  const tileset=(w,h,n,m,f)=>{const[c,g]=cv(w,h),R=rng(57),a=w/n,b=h/m;g.fillStyle='#23262c';g.fillRect(0,0,w,h);for(let y=0;y<m;y++)for(let x=0;x<n;x++){const[H,S,L]=f(x,y,R);g.fillStyle=`hsl(${H},${S}%,${L+(R()-.5)*6}%)`;g.fillRect(x*a+1.5,y*b+1.5,a-3,b-3);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x*a+1.5,y*b+1.5,a-3,3)}return[c,g,a,b]};
  const mosaic=(()=>{const N=40,Mh=16,q=[];const R=rng(83);for(let i=0;i<9;i++)q.push([1+i*4.4+R(),2+R()*4,3.4+R()*2.6,6+R()*6,[[4,82,38],[22,92,50],[44,96,52],[22,92,50],[6,85,36]][Math.floor(R()*5)]]);
    return ctex(tileset(1280,512,N,Mh,(x,y,r)=>{if(y==0||y==Mh-1)return r()<.5?[222,60,16]:[0,0,7];for(const[a,b,w,h,c]of q)if(x>=a&&x<a+w&&y>=b&&y<b+h)return r()<.16?[0,0,7]:c;return r()<.2?[0,0,7]:r()<.5?[224,72,24]:[222,70,32]})[0])})();
  const framed=(()=>{const N=44,Mh=16,[c,g,a,b]=tileset(1408,512,N,Mh,(x,y)=>{const e=Math.min(x,y,N-1-x,Mh-1-y);return e==1?(x+y)%2?[221,50,44]:[221,46,50]:e==2?[4,66,38]:[44,16,86]});for(const x of[1,N-3])for(const y of[1,Mh-3]){const X=(x+1)*a,Y=(y+1)*b;g.fillStyle='#2c4f9e';g.fillRect(X-a,Y-b,2*a,2*b);g.fillStyle='#e9b422';g.beginPath();g.moveTo(X,Y-b);g.lineTo(X+a,Y);g.lineTo(X,Y+b);g.lineTo(X-a,Y);g.fill();g.fillStyle='#b3201f';g.fillRect(X-7,Y-7,14,14)}return ctex(c)})();
  const sm=new Map(),smat=t=>sm.get(t)||sm.set(t,bakedMat(new T.MeshStandardMaterial({map:LOOKS[t]?LOOKS[t]():t=='poster'?posterSheet():t.startsWith('panel')?panel(...t.slice(6).split('|')):t.startsWith('plate')?plate(...t.slice(6).split('|')):t=='glass'?glass:t=='mosaic'?mosaic:t=='framed'?framed:/^\d/.test(t)?speedSign(+t):signTexture(t),roughness:t=='glass'?.12:.35,envMapIntensity:.4}))).get(t);
  sm.set('ways',WAYS.material());if(BACK)sm.set('waysN',BACK.material());sm.set('nopass',bakedMat(new T.MeshStandardMaterial({map:noPass(),roughness:.45,envMapIntensity:.4})));sm.set('waylit',WAYS.cover());const tube=tubeMat(),black=new T.MeshBasicMaterial({color:0x000000,side:T.DoubleSide});
  // ---- one piece, a little at a time
  function*make(c){if(north(c))yield*build(c,rail,atOf(rail),SUM-c.b,SUM-c.a,true);else yield*build(c,track,at,c.a,c.b,false)}
  function*build(c,track,at,a,z,nt){
    const WS=nt?BACK:WAYS,B={},S={},b=k=>B[k]||(B[k]=new Builder()),sg=k=>S[k]||(S[k]=new Builder()),em=new Builder(),r=rng(Math.round(c.a)),{k}=c,both=k!='tube'&&k!='harvard'&&k!='porter',far=s=>-sep(s),zero=()=>0;
    // a flat board on the wall: g = 1 on the right, -1 on the left; part = which slice of the picture
    const board=(t,s,l,y,w,h,g,u0=0,u1=1)=>{let v0=0,v1=1;if(t=='poster'){h*=1.12;w=Math.min(w,h*.70);const row=Math.floor(s/9)&1;v0=row*.5;v1=v0+.5;[u0,u1]=u0<u1?[Math.round(u0*6)/6,Math.round(u0*6)/6+1/6]:[u0,u1]}sg(t).quad(track.point(s+g*w/2,l,y-h/2),track.point(s-g*w/2,l,y-h/2),track.point(s-g*w/2,l,y+h/2),track.point(s+g*w/2,l,y+h/2),[u0,v0,u1,v0,u1,v1,u0,v1])};
    // track
    for(const lt of both?[zero,far]:[zero]){b('ballast').sweep(track,[[-2.05,-.2,.7],[-1.2,-.165,.9],[-.5,-.185,.8],[.5,-.185,.8],[1.2,-.165,.9],[2.05,-.2,.7]],a,z,2.4,{lat:lt,uv:.45,smooth:true});
      for(const q of[-.7525,.7525]){b('rust').sweep(track,[[q-.07,-.17],[q-.012,-.13],[q-.012,-.04],[q-.034,-.03],[q-.034,-.004]],a,z,3,{lat:lt});b('rust').sweep(track,[[q+.034,-.004],[q+.034,-.03],[q+.012,-.04],[q+.012,-.13],[q+.07,-.17]],a,z,3,{lat:lt});b('steel').sweep(track,[[q-.034,-.004],[q-.026,0],[q+.026,0],[q+.034,-.004]],a,z,3,{lat:lt,smooth:true})}
      const e=lt==zero&&k!='harvard'?1:-1,q=1.42*e;b('rust').sweep(track,[[q-.045,-.03],[q-.04,.075],[q+.04,.075],[q+.045,-.03]],a,z,3,{lat:lt,col:[1.4,1.3,1.2]});b('paint').sweep(track,e>0?[[q-.1,.15],[q-.1,.185],[q+.13,.185],[q+.13,-.02]]:[[q-.13,-.02],[q-.13,.185],[q+.1,.185],[q+.1,.15]],a,z,3,{lat:lt,col:[.62,.6,.55]});yield;
      let n=0;for(let s=a;s<z;s+=.61){const h=.75+.5*r();b('wood').box(2.5,.17,.23,at(s,lt(s),-.245),[h,h*.97,h*.93],.5);if(++n%40==0)yield}}
    // the ground between tracks that stand apart
    if(both&&sep((a+z)/2)>4.6&&k!='broadway')loft(b('wall'),track,s=>[[far(s)+1.95,-.21],[far(s)+1.95,-.02],[-1.95,-.02],[-1.95,-.21]],a,z,3);
    yield;
    const bulk=(s,outer,inner,mat)=>{const sh=new T.Shape([...outer,...inner.slice().reverse()].map(q=>new T.Vector2(q[0],q[1]))),g=new T.ShapeGeometry(sh),h=g.clone();b(mat).add(g,at(s,0,0),[1,1,1],.2);flip(h);b(mat).add(h,at(s,0,0),[1,1,1],.2)};
    if(!c.st){
      const N={},Wy={},busy=g=>[...cases(a,z,a+17+g*7,43),...IN&&!nt?g<0?LSIGNS.map(q=>SUM-q[0]):[]:g>0?LSIGNS.map(q=>q[0]):[]],own=k=='tube',DR=WS.doors(a,z);for(const g of[1,-1]){Wy[g]=WS.spots(a,z,g,busy(g));N[g]=nookAt(a,z,g,[...busy(g),...Wy[g],...DR])}const y0=k=='tube'?{1:.42}:{},ed=(s,g)=>edge(k,s,g),BY={};for(const g of[1,-1])BY[g]=k=='box'?N[g]:baysAt(a,z,g,N[g],[...busy(g),...Wy[g],...DR]);for(const g of[1,-1]){for(const s of Wy[g])WS.hang(sg(nt?'waysN':'ways'),b('dark'),track,at,ed,s,g,own);for(const s of DR)WS.door(sg(nt?'waysN':'ways'),sg('waylit'),b('dark'),track,at,ed,s,g,own&&g>0?.42:0)}const Nd={};for(const g of[1,-1])Nd[g]=[...N[g],...DR].sort((p,q)=>p-q);
      yield*cutWall(b('wall'),track,sec[k],a,z,1.5,{uv:.2,smooth:k!='box',tint:(s,x,y)=>(.62+.5*Math.sin(s*.31+x)*Math.sin(s*.087)*.5+.25)*(y>3?.72:y<.9?.7:1)*(k=='tube'?1.25:1)},BY,y0);frames(b('prop'),track,ed,N,y0);yield;tags(sg('tags'),track,ed,a,z,{1:[...N[1],...DR],[-1]:[...N[-1],...DR]},r,6,k=='tube'?.6:.5);yield;
      if(k=='tube'){// where one day's concrete met the next, and a low walkway along the right side
        for(let s=a+2;s<z;s+=7.2){loft(b('wall'),track,()=>sec.tube().map(p=>[p[0]*.994,1.6+(p[1]-1.6)*.994,.4]),s-.07,s+.07,.14,{uv:.2,smooth:true});yield}
        loft(b('wall'),track,()=>[[1.86,-.4],[1.86,.42],[2.21,.42]],a,z,3,{col:[.8,.8,.78]})}
      if(k=='box'){for(let s=Math.ceil((a+.5)/3)*3;s<z-.3;s+=3){const x=far(s)/2,q=.75+.5*r();for(const e of[-1,1])b('beam').box(.035,4,.32,at(s,x+e*.14,2),[q,q,q],.5);b('beam').box(.26,4,.035,at(s,x,2),[q*.8,q*.8,q*.8],.5);b('wall').box(.5,.55,.55,at(s,x,.02),[.9,.9,.9]);b('wall').box(sep(s)+4.1,.34,.34,at(s,x,4.2),[.8,.8,.8]);if(s%15==0)yield}
        b('beam').sweep(track,[[.17,3.72],[-.17,3.72],[-.17,4.1],[.17,4.1],[.17,3.72]],a,z,3,{lat:s=>far(s)/2,uv:.5,col:[.8,.8,.8]})}
      // cables on brackets, the red fire main, equipment cases
      for(const g of[1,-1]){const e=s=>edge(k,s,g),run=(y,q,col,off,i,L)=>cable(b('dark'),track,ed,g,a,z,2,{y,q,col,off,i,sag:s=>.04*Math.abs(Math.sin(s*.87))},L);
        for(const[i,[y,q,c]]of[[1.25,.032,[.4,.4,.42]],[1.42,.042,[1.3,.7,.3]],[1.62,.026,[.9,.9,.95]],[1.88,.046,[.55,.55,.57]]].entries()){run(y,q,c,.1,i,Nd[g]);yield}run(2.46,g<0?.062:.045,g<0?[2.9,.35,.25]:[1.1,1.1,1.1],.15,0,[]);yield;
        for(let s=a+2;s<z;s+=3.6)if(!DR.some(q=>Math.abs(q-s)<1.1))b('dark').box(.05,1.2,.07,at(s,e(s)-g*.03,1.7),[1,.95,.85]);for(let s=a+17+g*7;s<z-4;s+=43){b('dark').box(.24,.85,.6,at(s,e(s)-g*.2,1.75),[1.7,1.75,1.7]);b('dark').box(.03,.09,.05,at(s+.2,e(s)-g*.33,1.75),[3,3,3])}yield}
      for(const[s,n]of LSIGNS)if((IN&&!nt?SUM-s:s)>=a&&(IN&&!nt?SUM-s:s)<z){const at=atOf(rail),l=k=='tube'?1.98:1.80;b('white').box(.03,.5,.36,at(s,l+.03,2.62),[.25,.25,.25]);const w=new Builder(),q=at(s,l-.2,2.62),V=[[-.17,-.24],[.17,-.24],[.17,.24],[-.17,.24]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(q).toArray());sg(''+n).quad(...V,[0,0,1,0,1,1,0,1]);b('dark').box(.42,.04,.04,at(s-.03,l-.05,2.62))}
      const halo=[];for(const q of c.l)fixture({metal:b('dark'),em,halo,at},q.s,q.l,q.y,q.g,q.c,q.dead);{const h=haloMesh(track,halo);if(h)c.g.add(h)}yield;
      yield*clutter({b,track,at,edge:ed,sec:sec[k],a,z,bays:BY,keep:Nd,lamps:c.l.map(q=>[q.s,q.g,q.y]),far:both?far:null,seed:Math.round(a)+7,low:y0,duct:k!='box'});
      if(IN&&k=='box'&&a==4640){/* the two tubes from Harvard end here, side by side */const o=sec.box(a),sh=new T.Shape([[o[0][0]+.3,-.55],[o[0][0]+.3,5],[-7.2,5],[-7.2,-.55]].map(q=>new T.Vector2(...q)));sh.holes.push(new T.Path(sec.tube().map(([x,y])=>new T.Vector2(x*.99-sep(a),Math.max(-.54,y)))));const g=new T.ShapeGeometry(sh),h=g.clone();flip(h);for(const q of[g,h])b('wall').add(q,at(a+.02,0,0),[1.1,1.06,1],.2);const f=new T.PlaneGeometry(3.9,4.1);for(const e of[0,Math.PI])sg('dark0').add(f,at(a+.08,0,1.75,e),[0,0,0])}
    }else yield*station(c,{b,sg,em,board,bulk,r,far,zero});
    if(c.a==2600){const q=new T.Mesh(new T.PlaneGeometry(24,12),black);q.applyMatrix4(at(a+.5,nt?0:-3,2));c.g.add(q)}
    // turn the shapes into meshes, working out the light and the dirt on each corner a slice at a time
    const todo=[...Object.entries(B).map(([k,b])=>[b,m[k]||tm[k]]),...Object.entries(S).map(([k,b])=>[b,smat(k)])],F=new Map(),fr=s=>F.get(s)||F.set(s,Object.assign(track.frame(s),{c:track.sep(s)/2})).get(s),o=[];
    for(const[b,mt]of todo){if(!b.p.length)continue;const g=b.geometry();yield;const P=g.attributes.position,n=P.count,L=new Float32Array(n*3),D=new Float32Array(n*4),A=mt.userData?.grime?new Float32Array(n*3):null;let px=1e9,py=0,pz=0;
      for(let i=0;i<n;i++){if(i%900==899)yield;const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(Math.abs(x-px)+Math.abs(y-py)+Math.abs(z-pz)>.06){lamps.at(x,y,z,o,!!A);px=x;py=y;pz=z}L[i*3]=o[0];L[i*3+1]=o[1];L[i*3+2]=o[2];D[i*4]=o[3];D[i*4+1]=o[4];D[i*4+2]=o[5];if(c.b>13500)D[i*4+3]=lamps.sky(x,z);
        if(A){const w=ug.sOf(x,z),s=nt?SUM-w:w,f=fr(s),dx=x-f.x,dz=z-f.z,d=dx*f.tx+dz*f.tz,l=dx*f.rx+dz*f.rz;A[i*3]=nt?w-d:s+d;A[i*3+1]=nt?rail.off(w)[0]-l+sep(w)/2:l+f.c;A[i*3+2]=y-f.y-f.grade*d}}
      g.setAttribute('aL',new T.BufferAttribute(L,3));g.setAttribute('aD',new T.BufferAttribute(D,4));if(A)g.setAttribute('aG',new T.BufferAttribute(A,3));const q=new T.Mesh(g,mt);q.receiveShadow=false;c.g.add(q);yield}
    if(em.p.length)c.g.add(new T.Mesh(em.geometry(),tube));
  }
  // ---- stations
  function*station(c,{b,sg,em,board:board0,bulk,r,far,zero}){
    // the gates at the ends of the platforms (js/gate.js); the front of the train stops just short of the one ahead
    {const p=c.p||PLAT.find(q=>Math.abs(q.s-(c.a+c.b)/2)<2),G=(wall,s,end,l0,l1)=>endGate({wall,box:(w,h,d,s,l,y,q=[1.5,1.5,1.55])=>b('dark').box(w,h,d,at(s,l,y),q),sign:sg('nopass'),at,track,s,end,l0,l1}),k=c.k,O={porter:[-1.64,-6.4],harvard:[1.64,7.95],broadway:[-1.64,s=>far(s)+1.64]}[k]||[1.64,DIM[k].R-.02],f=stopAt(p)+1.15;
      const[w1,w0]={porter:[0,1],central:[1,0],dtx:[0,1],south:[1,0],andrew:[0,1]}[k]||[0,0];G(w1,p.s+f,c.b,...O);G(w0,p.s-66.6,c.a,...O);if(!OWN.has(k)&&k!='broadway'&&k!='harvard'&&k!='porter')for(const g of[1,-1])G(g>0?1-w1:1-w0,p.s+g*66.4,g>0?c.b:c.a,s=>far(s)-1.64,s=>far(s)-DIM[k].R+.02);
      if(IN&&(k=='harvard'||k=='porter')){const at=atOf(rail),u=SUM-p.s;for(const[s,end]of[[u+66.35,SUM-c.a],[u-66.6,SUM-c.b]])endGate({box:(w,h,d,s,l,y,q=[1.5,1.5,1.55])=>b('dark').box(w,h,d,at(s,l,y),q),sign:sg('nopass'),at,track:rail,s,end,l0:-1.64,l1:k=='harvard'?-5.95:-5.25})}yield}
    if(SPLIT[c.k]){const i=PIECES.indexOf(c);yield*split({k:c.k,c,b,sg,em,board:board0,bulk,r,track,sec,prev:PIECES[i-1],next:PIECES[i+1]});return}
    const XO=c.X||[],board=(t,s,l,y,w,h,g,...q)=>{if(!(blocked(XO,g,s,w,y-h/2)&&Math.abs(l-(g>0?DIM[c.k].R:far(s)-DIM[c.k].R))<.5))board0(t,s,l,y,w,h,g,...q)};
    const{a,b:z,k,p}=c,d=DIM[k],name=p.name.toUpperCase().replace('/',' / '),L=s=>k=='harvard'?-2.15:far(s)-d.R,top=s=>{if(k=='central')return vault(d,sep(s));if(k!='porter')return[[d.R,d.H],[d.R*.4,d.H],[(d.R+L(s))/2,d.H],[L(s)*.6,d.H],[L(s),d.H]];const w=d.R-L(s),o=[];for(let i=0;i<=24;i++){const v=i/24*Math.PI;o.push([d.R-w/2+w/2*Math.cos(v),d.H+5.2*Math.sin(v)])}return o},rim=s=>k=='central'?[[d.R,-.55],[d.R,5.05],[L(s),5.05],[L(s),-.55]]:[[d.R,-.55],...top(s),[L(s),-.55]];
    loft(b('ceil'),track,top,a,z,1.7,{uv:.25,smooth:k=='porter'||k=='central',col:k=='porter'?[1.15,1.1,1.02]:k=='harvard'?[.26,.25,.24]:k=='dtx'?[.30,.275,.235]:k=='south'?[.30,.225,.16]:k=='andrew'?[.36,.33,.29]:k=='broadway'?[.60,.53,.43]:[1.9,1.76,1.5]});if(k=='central')for(const s of[a,z]){const v=top(s),sh=new T.Shape([[d.R,5.06],...v,[L(s),5.06]].map(q=>new T.Vector2(...q))),g=new T.ShapeGeometry(sh),h=g.clone();b('ceil').add(g,at(s,0,0),[1.3,1.2,1],.2);flip(h);b('ceil').add(h,at(s,0,0),[1.3,1.2,1],.2)}yield;
    const i=PIECES.indexOf(c);for(const[s,q]of[[a,PIECES[i-1]],[z,PIECES[i+1]]]){if(!q)continue;if(k=='porter'){const n=sec.tube();// two round tubes in one wide wall
          const sh=new T.Shape(rim(s).map(q=>new T.Vector2(...q)));for(const l of[0,far(s)]){const h=new T.Path(n.map(q=>new T.Vector2(q[0]*.99+l,Math.max(-.54,q[1]))));sh.holes.push(h)}const g=new T.ShapeGeometry(sh),h=g.clone();b('wall').add(g,at(s,0,0),[1,1,1],.2);flip(h);b('wall').add(h,at(s,0,0),[1,1,1],.2);const f=new T.PlaneGeometry(6,7);sg('dark0').add(f,at(s+(s==a?-.6:.6),far(s),1.5,s==a?0:0),[0,0,0]);sg('dark0').add(f,at(s+(s==a?-.6:.6),far(s),1.5,Math.PI),[0,0,0])}else bulk(s,rim(s),sec[q.k](s),'wall')}
    yield;
    // platforms: concrete edge, yellow strip, floor
    const plat=(g0,e,back,floor,tint=[1,1,1])=>{const q=Math.sign(back(a)-g0(a)-e),F=v=>q<0?v.slice().reverse():v,E=(f,B,o={})=>loft(b(B),track,s=>F(f(s)),a,z,1.7,o);E(s=>[[g0(s)+e,-.5,.35],[g0(s)+e,.4,.8],[g0(s)+e,1.165]],'ceil');E(s=>[[g0(s)+e,1.166],[g0(s)+e+q*.61,1.166]],'yellow',{uv:1.64});E(s=>{const x=g0(s)+e+q*.61,y=back(s),o=[];for(let i=0;i<=6;i++)o.push([x+(y-x)*i/6,1.165]);return o},floor,{uv:{pt:.62,herr:.8,paver:.8,brown:.7,quarry:.85}[floor]||.42,col:tint})};
    const fl={central:'brown',porter:'pt',dtx:'paver',south:'quarry',andrew:'brown',harvard:'paver'}[k]||'gray',ft=k=='harvard'?[.95,.93,.90]:k=='dtx'?[1.2,1.12,1.02]:[1,1,1];
    if(k!='broadway')plat(zero,1.64,()=>d.R,fl,ft);if(k=='porter'||k=='central'||k=='dtx'||k=='south'||k=='andrew')plat(far,-1.64,L,fl,ft);
    if(k=='broadway'){plat(zero,-1.64,s=>far(s)/2,'herr');plat(far,1.64,s=>far(s)/2,'herr');for(const s of[a,z])b('wall').box(sep(s)-3.3,1.6,.1,at(s+(s==a?.05:-.05),far(s)/2,.36),[.45,.44,.42])}yield;
    const wall=(g,y0,y1,B,o={})=>{for(const[p,v,Y0,Y1]of span(XO,g,a,z,y0,y1))loft(b(B),track,s=>{const x=(g>0?d.R:L(s))-g*(o.off||0),n=Math.max(1,Math.round((Y1-Y0)/.6)),q=[];for(let i=0;i<=n;i++)q.push([x,Y0+(Y1-Y0)*i/n]);return g>0?q:q.reverse()},p,v,1.7,{uv:.5,u0:a,...o})};
    if(OWN.has(k))yield*own({k,a,z,d,b,sg,board,wall,at,L,far,track,r,sep,XO});if(k=='central')yield*arches({a,z,b,at,far,track});
    const low=k=='broadway'||k=='harvard'?-.5:1.1;
    if(!OWN.has(k))for(const g of[1,-1]){const x=s=>(g>0?d.R:L(s)),y0=g<0?low:k=='broadway'?-.5:1.1,V=2.45;
      if(k=='porter'){wall(g,1.1,d.H,'wall',{col:[1.9,1.85,1.75]});wall(g,2.75,3.15,'red',{off:.03})}
      else if(k=='harvard'){if(g>0){ // tan tile above a low shining maroon wall with a ledge to lean on; the name runs along a thin red and white band
          wall(g,1.1,d.H,'white',{col:[1.0,.80,.52],uv:.36});wall(g,1.1,2.02,'white',{off:.34,col:[.34,.055,.05],uv:.8});loft(b('white'),track,()=>[[d.R,2.02],[d.R-.34,2.02]],a,z,1.7,{uv:.8,col:[.42,.07,.06]});wall(g,3.05,3.30,'red',{off:.05});wall(g,3.30,3.42,'prop',{off:.05,col:[.85,.85,.82]});
          loft(b('ceil'),track,()=>[[d.R-.34,1.168],[d.R-.80,1.168]],a,z,1.7,{uv:.5,col:[1.5,1.45,1.35]})}
        else{wall(g,y0,d.H,'ceil',{col:[1.75,1.55,1.25],uv:.3});wall(g,1.55,1.80,'red',{off:.02});for(let s=a+1.36;s<z;s+=2.72)b('dark').box(.02,3.4,.05,at(s,L(s)+.012,2.1),[1.2,1.1,1]);loft(b('prop'),track,s=>[[L(s)+.42,3.98],[L(s)+.42,4.22],[L(s),4.22]].reverse(),a,z,1.7,{col:[.20,.18,.16]})}yield}
      else if(k=='south'){wall(g,y0,d.H,'white',{col:[.86,.88,.90],uv:.25});wall(g,3.05,3.48,'red',{off:.02})}
      else{wall(g,y0,d.H,'white');wall(g,2.95,3.33,'red',{off:.02})}yield;
      if(k=='central'){ // blue tile round every way out, striped with red
        const strip=(s0,s1,y,h,col,off)=>{for(const[p,v,y0,y1]of span(XO,g,Math.max(a,s0),Math.min(z,s1),y,h))loft(b('white'),track,s=>{const l=x(s)-g*off,n=Math.max(1,Math.round((y1-y0)/.6)),q=[];for(let i=0;i<=n;i++)q.push([l,y0+(y1-y0)*i/n]);return g>0?q:q.reverse()},p,v,1.7,{uv:.5,col})};
        for(const e of XO)if(e.g==g&&e.hole){const c=e.s,w=e.w/2+1.3;strip(c-w,c+w,1.1,2.95,[.27,.42,.86],.022);strip(c-w,c+w,3.33,d.H,[.27,.42,.86],.022);for(const y of[1.35,2.62])strip(c-w,c+w,y,y+.13,[.72,.10,.08],.03)}wall(g,1.1,1.36,'white',{off:.018,col:[.34,.46,.80]});yield}
      const Y=k=='porter'?2.95:k=='harvard'?g>0?3.18:1.675:k=='south'?3.26:3.14;for(let s=a+6;s<z-3;s+=13.5)board(name,s,x(s)-g*(k=='harvard'&&g>0?.075:.045),Y,k=='harvard'?1.7:V,k=='harvard'?.25:.36,g);if(k=='harvard'&&g>0)for(let s=a+12;s<z-3;s+=13.5)board(name,s,d.R-.36,1.72,1.7,.25,g);
      // the big panels with the maps, and the names that hang over the platform
      const NM={porter:'Porter',harvard:'Harvard',central:'Central'}[k],ds=CARDINAL[g>0?'+':'-'];if(NM&&(k!='harvard'||g>0)){for(let s=a+19.2;s<z-6;s+=27)board('panel|'+NM+'|'+ds,s,x(s)-g*(k=='harvard'?.09:.05),(k=='porter'?3.18:k=='harvard'?3.44:3.36)-(k=='harvard'?.66:.80),k=='harvard'?1.80:2.18,k=='harvard'?1.32:1.60,g);
        if(k!='harvard')for(const s of[a+17,a+72]){const l=g>0?2.75:far(s)-2.75,Yh=3.52,w=2.0,h=.453,key='plate|'+NM.toUpperCase()+'|'+(k=='porter'&&g>0?'TO ASHMONT & BRAINTREE VIA PARK':ds);b('dark').box(w+.07,h+.07,.09,at(s,l,Yh),[.5,.5,.5]);for(const e of[-1,1])b('dark').box(.03,1.0,.03,at(s,l+e*w*.42,Yh+h/2+.5),[1,1,1]);for(const f of[1,-1]){const q=at(s-f*.05,l,Yh,f>0?0:Math.PI);sg(key).quad(...[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([X,Y])=>new T.Vector3(X,Y,0).applyMatrix4(q).toArray()),[0,0,1,0,1,1,0,1])}}}
      for(let s=a+12.5,i=0;s<z-6;s+=13.5,i++){if(k=='central'){const e=XO.some(q=>q.g==g&&Math.abs(q.s-s)<q.w/2+3.4);if(e)continue;if(i%2){board('framed',s,x(s)-g*.03,2.14,4.3,1.56,g);board('mosaic',s,x(s)-g*.045,2.14,3.5,1.08,g)}else{board('framed',s,x(s)-g*.03,2.14,4.3,1.56,g);const q=(i+(g>0?0:1))%6/6;for(const w of[-.6,.6])board('poster',s+w,x(s)-g*.045,2.14,.95,1.0,g,(q+(w>0)/6)%1,(q+(w>0)/6)%1+1/6)}}else if(k=='harvard'&&g>0){const q=i%6/6;for(const w of[-.6,.6])board('poster',s+w,x(s)-g*.06,2.52,.8,.86,g,(q+(w>0)/6)%1,(q+(w>0)/6)%1+1/6)}else{const q=(i*2+(g>0?0:1))%6/6;board('poster',s,x(s)-g*.04,k=='broadway'||k=='harvard'&&g<0?2.35:2.25,.95,1.0,g,q,q+1/6);board('poster',s-1.05,x(s)-g*.04,k=='broadway'||k=='harvard'&&g<0?2.35:2.25,.95,1.0,g,(q+1/6)%1,(q+1/6)%1+1/6)}}
      yield}
    // columns
    const col=(l,B,w,tint,step=5.44)=>{let n=0;return(function*(){for(let s=a+3;s<z-1;s+=step){b(B).box(w,d.H-1.1,w,at(s,l(s),(d.H+1.165)/2),tint);b('dark').box(w+.08,.18,w+.08,at(s,l(s),1.25),[1.5,1.5,1.5]);if(++n%8==0)yield}})()};
    if(k=='harvard'){let n=0;for(let s=a+.62;s<z;s+=1.36){b('ceil').box(d.R+2.1,.46,.2,at(s,(d.R-2.15)/2,d.H-.2),[.42,.40,.37]);if(++n%16==0)yield}
      for(const c of[a+30,z-46]){const w=9;b('white').box(.36,1.0,w,at(c,3.95,1.165+.5),[.36,.06,.055],.8);b('white').box(.44,.06,w+.06,at(c,3.95,2.19),[.46,.08,.07],.8);for(const e of[-1,1]){b('white').add(new T.CylinderGeometry(.18,.18,1.0,16),at(c+e*w/2,3.95,1.665),[.36,.06,.055]);b('white').add(new T.CylinderGeometry(.22,.22,.06,16),at(c+e*w/2,3.95,2.19),[.46,.08,.07])}}
      for(const s of[a+22,z-34])for(const g of[1,-1]){const q=at(s-g*.05,2.7,3.55,g>0?0:Math.PI),v=[[-1.15,-.17],[1.15,-.17],[1.15,.17],[-1.15,.17]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(q).toArray());sg(name).quad(...v,[0,0,1,0,1,1,0,1]);if(g>0){b('dark').box(2.4,.40,.08,at(s,2.7,3.55),[.6,.6,.6]);for(const e of[-1,1])b('dark').box(.03,.8,.03,at(s,2.7+e,4.1))}}}
    // Porter: ribs across the great concrete shell
    if(k=='porter')for(let s=a+3;s<z;s+=6.8){loft(b('wall'),track,s=>top(s).map(([x,y])=>{const c=(d.R+L(s))/2;return[c+(x-c)*.975,d.H+(y-d.H)*.965]}),s-.35,s+.35,.7,{uv:.25,smooth:true,col:[1.5,1.45,1.35]});for(const q of[-.35,.35])loft(b('wall'),track,()=>top(s).map(([x,y])=>{const c=(d.R+L(s))/2;return[c+(x-c)*.975,d.H+(y-d.H)*.965]}),s+q-.01,s+q+.01,.02,{col:[1,1,1]});yield}
    for(const q of c.l){if(q.t){lampShape(q,em,b,at,d);continue}if(k=='harvard'){if(q.l<0)em.box(.09,.06,2.6,at(q.s,q.l-.12,4.06),[2.6*q.q,2.3*q.q,1.7*q.q]);else{em.box(1.45,.05,.42,at(q.s,q.l,d.H-.06),[3.1*q.q*q.w[0],3.05*q.q*q.w[1],2.8*q.q*q.w[2]]);em.box(1.45,.05,.42,at(q.s+1.36,q.l,d.H-.06),[2.6*q.q,2.55*q.q,2.3*q.q])}continue}em.box(.17,.05,2.3,at(q.s,q.l,q.y),[5*q.q*q.w[0],5*q.q*q.w[1],4.6*q.q*q.w[2]]);b('dark').box(.27,.07,2.4,at(q.s,q.l,q.y+.06),[2.4,2.4,2.4]);if(k=='porter'&&Math.round((q.s-a)/2.72)%2==0)b('dark').box(.03,3.2,.03,at(q.s,q.l,q.y+1.6))}yield;
    // benches: wood on steel, and at Downtown Crossing the blocks of granite people sit on
    const bench=(s,l,g)=>{b('dark').box(.48,.06,2.4,at(s,l,1.165+.46),[2.2,1.3,.7]);for(const e of[-1,0,1])b('steel').box(.4,.44,.06,at(s+e,l,1.165+.22));b('dark').box(.05,.4,2.4,at(s,l+g*.24,1.165+.75),[2.2,1.3,.7])},bin=(s,l)=>b(k=='harvard'?'dark':'steel').add(new T.CylinderGeometry(k=='harvard'?.36:.28,k=='harvard'?.36:.25,.95,18),at(s,k=='harvard'?l-.75:l,1.165+.48),[.5,.5,.52]);
    if(!OWN.has(k))for(let s=a+16;s<z;s+=27){if(k!='harvard'&&!blocked(XO,1,s,2.6))bench(s,d.R-.45,1);if(k!='harvard'&&!blocked(XO,-1,s,2.6))bench(s,L(s)+.45,-1)}
    for(const s of[a+25,z-30]){bin(s,k=='broadway'?far(s)/2:d.R-.5);if(k!='harvard'&&k!='broadway')bin(s,L(s)+.5)}
    // stairs up to the street at two places along the platform wall
    for(const e of XO)yield*wayOut({b,sg,em,tk:track},e);
    if(k!='broadway'&&!XO.length)for(const s of[a+41,z-41])for(const g of k=='harvard'?[1]:[1,-1]){const x=(g>0?d.R:L(s))-g*(k=='harvard'?.36:.02);b('dark').box(.05,2.35,2.6,at(s,x,2.33),[.35,.34,.33]);for(const e of[-1.35,1.35])b('steel').box(.09,2.45,.09,at(s+e,x-g*.03,2.38));b('red').box(.07,.42,2.8,at(s,x-g*.03,3.72));board('EMERGENCY EXIT',s,x-g*.075,3.72,2.3,.32,g)}
  }
  sm.set('tags',markMat());sm.set('dark0',bakedMat(new T.MeshStandardMaterial({color:0,roughness:1,envMapIntensity:0})));
  // ---- the stream
  const live=new Set();let job=null,it=null;
  const drop=c=>{if(job==c)job=it=null;c.g.traverse(o=>o.geometry?.dispose());G.remove(c.g);c.g=null;c.ok=false;live.delete(c)},begin=c=>{c.g=new T.Group();c.g.visible=false;live.add(c);job=c;it=make(c)},done=()=>{lean(job.g,{keep:true});G.add(job.g);job.ok=true;job=it=null};
  const hold=c=>{const g=c.g,p=learn(g);if(p){c.wait=g;p.then(()=>{if(c.wait==g)c.wait=null})}return p};/* not shown until the graphics chip knows it */
  const near=(c,s)=>c.a>s?c.a-s:c.b<s?s-c.b:0,/* what lies behind and ahead */lo=(s,b,f)=>IN?s-f:s-b,hi=(s,b,f)=>IN?s+b:s+f;
  return{group:G,live,PIECES,
    update(s,ms=2.5){for(const c of live)if(c.a>hi(s,650,1950)||c.b<lo(s,650,1950))drop(c);const t=performance.now();while(performance.now()-t<ms){if(!it){let q=null,e=1e9;for(const c of PIECES)if(!c.g&&c.a<hi(s,250,PHONE?850:1300)&&c.b>lo(s,250,PHONE?850:1300)){const d=near(c,s);if(d<e){e=d;q=c}}if(!q)return true;begin(q)}if(it.next().done){for(const o of job.g.children)o.visible=false;job.hid=job.g.children.slice();const c=job;done();hold(c)}}return false},
    // everything close to s, right now
    async settle(s,back=160,fwd=330){for(const c of live)if(c.a>hi(s,650,1950)||c.b<lo(s,650,1950))drop(c);if(it){await calmly(it);done()}for(const c of PIECES)if(!c.g&&c.a<hi(s,back,fwd)&&c.b>lo(s,back,fwd)){begin(c);await calmly(it);done();await learn(c.g)}},
    flush(s,back=160,fwd=330){for(const c of live)if(c.a>hi(s,650,1950)||c.b<lo(s,650,1950))drop(c);if(it){while(!it.next().done);done()}for(const c of PIECES)if(!c.g&&c.a<hi(s,back,fwd)&&c.b>lo(s,back,fwd)){begin(c);while(!it.next().done);done()}},
    // a finished piece is handed to the graphics card one part per frame, so the picture never stops for it
    show(s,on){G.visible=on;if(!on)return;const R=PHONE||SPUD.on?460:980;let q=null,e=R+20;for(const c of live)if(c.g){const d=near(c,s);c.g.visible=c.ok&&d<R;if(c.ok&&c.hid?.length&&d<e&&(!c.wait||d<60)){e=d;q=c}}if(q)q.hid.pop().visible=true}}
}
