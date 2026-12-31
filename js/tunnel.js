import{rest,calmly}from'./rest.js';import * as T from 'three';
import{redWays}from'./exitsign.js';import{noPass,endGate}from'./gate.js';import{prep,span,blocked,exitLamps,wayOut}from'./exits.js';import{RED}from'./exitplan.js';import{Builder,M,rng,loft,flip,whereabouts}from './geo.js';
import{Lamps,bakedMat}from './light.js';
import{surface,fbm}from './textures.js';
import{buildTrack}from './bridge.js';import{signTexture,plate,panel,posterRow,CARDINAL}from'./signs.js';
import{PORTAL_W,PORTAL_E,PORTAL_S,PORTAL_F,ASH_E,BRIDGE1}from './track.js';import{BRT,PLATS,BOXES}from'./branch.js';
import{ledTexture,tlogo,cv,ctex}from './train.js';
import{cutWall,cable,frames,nookAt,baysAt,cases,tags,markMat}from './nooks.js';import{clutter,fixture,haloMesh}from'./clutter.js';import{pack}from'./tubes.js';
import{stationMats,history}from './stationlooks.js';import{grimy,survey,tubeMat,stalactites,leaks,LEAKS,newTo}from './grime.js';
// Kendall/MIT -> portal, and Beacon Hill portal -> Park Street. s = metres along the line.
export const START=7290,END=9790,HALF=68;
export const ALL=[ // the platforms you stop at: lat = platform edge from the southbound track, far = opposite platform
  {name:'Alewife',s:87,lat:-1.64,depth:4.4,far:null,side:-1},
  {name:'Davis',s:1648,lat:-1.64,depth:4.0,far:null,side:-1},
  {name:'Porter',s:2740,clear:[13,43,-2.9],lat:-1.64,depth:4.4,far:null,side:-1},
  {name:'Harvard',s:4320,at:61.5,clear:[-12,10,2.75],posts:[4256.3,8.16,5.42],clock:[4288.94,4337.9],lat:1.64,depth:5.6,far:null,side:1},
  {name:'Central',s:5976,lat:1.64,depth:4.2,far:-6.1,side:1},
  {name:'Kendall/MIT',s:7508,lat:1.64,depth:4.2,far:-5.86,sides:1},
  {name:'Charles/MGH',s:8746,at:61.5,lat:1.70,depth:4.7,far:-5.50,sides:1},
  {name:'Park Street',s:9660,lat:1.64,depth:4.2,far:-1.64,sides:0},
  {name:'Downtown Crossing',s:9864,lat:1.64,depth:4.0,far:-5.86,side:1},
  {name:'South Station',s:10412,lat:1.64,depth:4.8,far:-5.86,side:1},
  {name:'Broadway',s:11680,lat:-1.64,depth:3.5,far:null,side:-1},
  {name:'Andrew',s:13079,lat:1.64,depth:3.9,far:-6.14,side:1},
  {name:'JFK/UMass',s:14287,lat:-1.64,depth:2.7,far:null,side:-1,open:1},
  {name:'Savin Hill',s:15405,lat:-1.64,depth:2.2,far:null,side:-1,open:1,noClock:true},
  {name:'Fields Corner',s:17007,lat:1.64,depth:4.2,far:-5.8,side:1,open:1,noClock:true},
  {name:'Shawmut',s:17957,lat:1.64,depth:3.3,far:-6.3,side:1},
  {name:'Ashmont',s:18930,lat:1.64,depth:4.6,far:-6.0,side:1,open:1,noClock:true}],
// the ones on your way: south of Andrew there are two (js/branch.js)
PLAT=BRT?[...ALL.slice(0,12),...PLATS]:ALL;
const K0=7508-HALF,K1=7508+HALF,P0=9660-HALF,P1=9660+HALF;
// metres into the tunnel from its nearest mouth; below zero in the open
export const inTube=s=>BRT&&s>14000?Math.max(...BOXES.map(([a,b])=>Math.min(s-a,b-s))):s<8400?PORTAL_W-s:s>15500?Math.min(s-PORTAL_F,ASH_E-s):Math.min(s-PORTAL_E,PORTAL_S-s);
export const under=s=>{const d=inTube(s);return d<=0?1:Math.pow(Math.max(0,1-d/42),2)};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const sub=(p,d=.8,ns=[])=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=ns[i]||(ns[i]=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/d)));for(let k=1;k<=n;k++)o.push([0,1,2].map(q=>(a[q]??1)+((b[q]??1)-(a[q]??1))*k/n))}return o};
// noise stretched along one axis (tiles cleanly), for drips and streaks; and slow noise along the line, for soot
const aniso=(px,py,oct,seed)=>{const L=[];for(let o=0;o<oct;o++){const r=rng(seed+o*13),X=px<<o,Y=py<<o,a=new Float32Array(X*Y);for(let i=0;i<a.length;i++)a[i]=r();L.push([X,Y,a])}
  return(x,y)=>{let s=0,g=1,t=0;for(const[X,Y,a]of L){const u=x*X,v=y*Y,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j,p=f*f*(3-2*f),q=h*h*(3-2*h),A=i%X,B=(i+1)%X,C=j%Y*X,D=(j+1)%Y*X;s+=g*((a[C+A]*(1-p)+a[C+B]*p)*(1-q)+(a[D+A]*(1-p)+a[D+B]*p)*q);t+=g;g*=.55}return s/t}};
const slow=(()=>{const h=i=>((Math.sin(i*127.1)*43758.5)%1+1)%1;return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return h(i)*(1-u)+h(i+1)*u}})();
export const soot=(s,x,y)=>{const side=x>-1.9?0:57;return(.62+.62*slow(s/9+side)*(.6+.8*slow(s/2.3+side*3)))*(y>3?.72:y<.9?.7:1)};
// Speed signs: small white plates reading S over the speed. [position, mph, 1 = tunnel wall / 0 = post outdoors]
import{IN,Flip}from'./flip.js';
export const SIGNS=IN?[[4950,40,1],[5390,25,1],[5594,25,0],[5780,25,0],[6090,25,0],[6428,25,0],[6630,40,1],[6820,25,1],[7020,40,1]]:[[7602,40,1],[7788,25,1],[7992,25,0],[8330,25,0],[8640,25,0],[8826,25,0],[9030,40,1],[9468,25,1]];
export function speedSign(n){const[c,g]=cv(272,384);g.fillStyle='#f4f4f0';g.fillRect(0,0,272,384);g.strokeStyle='#111';g.lineWidth=9;g.strokeRect(12,12,248,360);g.fillStyle='#0c0c0c';g.textAlign='center';g.font='700 158px Helvetica,Arial';g.fillText('S',136,172);g.font='700 172px Helvetica,Arial';g.fillText(n,136,334);return ctex(c)}
// Crossovers between the two tracks just before Park Street. JOINTS = where wheels hit a gap (points, frogs, points).
const X0=[9503,9528],X1=[9532,9557];
export const JOINTS=[9503,9506,9511.4,9519.6,9525,9528,9532,9535,9540.4,9548.6,9554,9557];
function interlocking(track,tm){
  const G=new T.Group(),steel=new Builder(),rust=new Builder(),wood=new Builder(),box=new Builder(),em=new Builder(),e=t=>{t=Math.min(1,Math.max(0,t));return t<.18?t*t/.36*1.0975:t>.82?1-(1-t)*(1-t)/.36*1.0975:.0988+(t-.18)*1.2537},r=rng(12);
  const at=(s,l,y,ry=0)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry,Math.atan(track.frame(s).grade))};
  for(const[[a,b],d]of[[X0,1],[X1,-1]]){const lat=s=>{const t=e((s-a)/(b-a));return-track.sep(s)*(d>0?t:1-t)};
    for(const q of[-.7525,.7525]){rust.sweep(track,[[q-.07,-.165],[q-.012,-.13],[q-.012,-.04],[q-.034,-.03],[q-.034,-.003],[q+.034,-.003],[q+.034,-.03],[q+.012,-.04],[q+.012,-.13],[q+.07,-.165]],a,b,.8,{lat});steel.sweep(track,[[q-.034,-.002],[q-.026,.002],[q+.026,.002],[q+.034,-.002]],a,b,.8,{lat,smooth:true})}
    // guard rails, frog castings, long ties, switch motors with their throw rods
    for(const s of[a+8.4,b-8.4]){for(const l of[0,-track.sep(s)])for(const q of[-.64,.64]){steel.box(.05,.075,3.4,at(s,l+q,-.025),[.8,.8,.8]);}const l=lat(s);for(const q of[-.7525,.7525])if(Math.abs(l+q+track.sep(s)/2)<1.6)steel.box(.34,.05,1.9,at(s,l+q,-.028),[.55,.55,.56])}
    for(let s=a-1;s<b+1;s+=.61){const k=.8+.4*r();wood.box(track.sep(s)+2.7,.17,.24,at(s,-track.sep(s)/2,-.238),[k,k*.97,k*.92],.5)}
    for(const[s,l,g]of[[a+.4,d>0?0:-track.sep(a),d>0?-1:1],[b-.4,d>0?-track.sep(b):0,d>0?1:-1]]){box.box(.42,.26,.95,at(s,l+g*1.42,-.02),[.13,.125,.11]);box.box(.30,.05,.5,at(s,l+g*1.42,.13),[.10,.095,.085]);for(const z of[-.25,.25])steel.box(1.5,.035,.05,at(s+z,l+g*.5,-.09),[.6,.6,.6])}}
  // home signal on the wall ahead of the points: green over red, with number plate
  const s=9496,y=2.95;box.box(.30,.86,.24,at(s,1.80,y),[.025,.025,.027]);box.box(.34,.05,.16,at(s,1.94,y-.46),[.05,.05,.05]);for(const[i,c]of[[0,[.25,5.5,1.6]],[1,[.10,.012,.01]]]){em.add(new T.CylinderGeometry(.085,.085,.02,20),at(s-.13,1.80,y+.2-i*.38).multiply(M(0,0,0,0,Math.PI/2)),c);box.add(new T.CylinderGeometry(.115,.115,.12,18,1,true,-1.6,3.2),at(s-.18,1.80,y+.2-i*.38).multiply(M(0,0,0,0,Math.PI/2)),[.02,.02,.02])}
  const bm=bakedMat(new T.MeshStandardMaterial({roughness:.6,metalness:.2,vertexColors:true}));const eq=new T.Mesh(em.geometry(),new T.MeshBasicMaterial({vertexColors:true}));
  G.add(steel.mesh(tm.steel,false),rust.mesh(tm.rust,false),wood.mesh(tm.wood,false),box.mesh(bm,false),eq);return G}
// every surface of the tunnels and stations, dirt included
export function tunnelMats(){const f1=fbm(4,6,61),f2=fbm(16,5,62),g4=fbm(64,3,63);
  const tile=(c,j,rows,cols,ro=.28)=>surface((x,y)=>{const r=Math.floor(y*rows),u=x*cols+(r%2)*.5,U=u-Math.floor(u),W=y*rows-r,e=ss(.0,.05,Math.min(Math.min(U,1-U)*rows/cols*1.6,Math.min(W,1-W))),n=f1(x,y),k=((Math.sin(r*91.7+Math.floor(u)%cols*37.3)*43758.5)%1+1)%1,q=(.86+.14*n)*(.94+.1*k);return[e*.4,...[0,1,2].map(i=>(j[i]+(c[i]-j[i])*e)*q),ro+(1-e)*.5+.12*n]},{bump:.7});
  const std=(s,o={})=>new T.MeshStandardMaterial({...s,roughness:1,metalness:0,vertexColors:true,...o});
  const dr=aniso(22,2,4,71),wh=aniso(16,1,4,72),ru=aniso(12,1,5,73);
  const gr=aniso(5,190,3,81),pit=(()=>{const r=rng(88),P=[];for(let i=0;i<900;i++)P.push([r(),r(),.0009+.0026*r()*r()]);const g=new Map(),K=40;P.forEach(p=>{for(const a of[-1,0,1])for(const b of[-1,0,1]){const k=((Math.floor(p[0]*K)+a+K)%K)+','+((Math.floor(p[1]*K)+b+K)%K);(g.get(k)||g.set(k,[]).get(k)).push(p)}});return(x,y)=>{let d=1;for(const p of g.get(Math.floor(x*K)%K+','+Math.floor(y*K)%K)||[]){const X=Math.abs(p[0]-x),Y=Math.abs(p[1]-y);d=Math.min(d,Math.hypot(Math.min(X,1-X),Math.min(Y,1-Y))/p[2])}return d}})();
  const m={wall:std(surface((x,y)=>{const n=f1(x,y),g=g4(x,y),b=y*28,i=Math.floor(b),f=b-i,h1=((Math.sin(i*37.7)*4375.5)%1+1)%1,xs=(x*2+h1*.0)%1,jd=Math.min(xs,1-xs)*2.5,bx=x*2+(h1>.5?.5:0),bj=Math.abs(bx-Math.round(bx))*2.5,fin=Math.exp(-(((f<.5?f:1-f)/.05)**2)),grain=gr(x,y),pt=pit(x,y),pk=ss(1.15,.75,pt),gv=ss(.020,.006,jd),bt=ss(.010,.003,bj)*.5,tx=(x*8+.5)%1-.5,ti=Math.floor(y*28/5),ty=(y*28/5)%1-.5,th=ss(.034,.026,Math.hypot(tx*.625,ty*.893));
      let k=(.150+.115*n+.045*g)*(.84+.32*h1)*(.86+.28*grain)*(1-.45*fin*(.4+n))*(1-.72*gv)*(1-.6*pk)*(1-.35*bt)*(1-.6*th);
      return[h1*.030+fin*.040*(.4+n)+grain*.030+g*.018+n*.05-gv*.10-pk*.05-bt*.02-th*.07,k*1.05,k*.97,k*.86,.9]},{bump:.8,size:1024})),
    beam:std(surface((x,y)=>{const n=f1(x,y),g=g4(x,y),r=ss(.44,.58,f2(x,y)),k=.10+.07*n+.02*g;return[r*.12+g*.04,k*(1+.55*r),k*(1.02-.18*r),k*(.98-.5*r),.72+.2*r]},{bump:.8})),
    ceil:std(surface((x,y)=>{const n=f1(x,y),g=g4(x,y),k=.34+.12*n+.04*g;return[n*.2+g*.06,k,k*.97,k*.9,.95]},{bump:.6})),white:std(tile([.84,.84,.80],[.50,.48,.44],14,7)),
    floor:std(tile([.30,.17,.12],[.12,.10,.09],8,4,.42)),gray:std(tile([.34,.32,.30],[.14,.13,.12],4,4,.45)),red:new T.MeshStandardMaterial({color:0xa80f18,roughness:.32,vertexColors:true}),dark:new T.MeshStandardMaterial({color:0x2a2826,roughness:.7,metalness:.2,vertexColors:true}),steel:new T.MeshStandardMaterial({color:0xa9adb0,roughness:.35,metalness:.8,vertexColors:true})};
  m.prop=new T.MeshStandardMaterial({roughness:.5,vertexColors:true});m.lime=new T.MeshStandardMaterial({color:0x9c927c,roughness:.34,vertexColors:true});const KD={wall:'wall',beam:'dust',ceil:'ceil',white:'tile',floor:'floor',gray:'floor',red:'dust',dark:'dust',steel:'dust',prop:'dust',lime:'lime'};for(const k in m)m[k]=grimy(m[k],KD[k]);m.yellow=grimy(std(surface((x,y)=>{const u=x*10%1-.5,v=y*10%1-.5,d=ss(.34,.2,Math.hypot(u,v)),n=f1(x,y);return[d*.6,.82*(.75+.3*n),.52*(.75+.3*n),.03,.6]},{bump:1.2})),'floor');
  return m}
export function bedMats(mats){const tm={};for(const k of['ballast','steel','rust','wood','paint']){tm[k]=grimy(mats[k],k=='steel'?'dust':'bed');if(k=='steel')tm[k]=grimy(mats[k],'rail');if(k=='paint')tm[k]=grimy(mats[k],'cover');const d={ballast:.62,steel:.9,rust:.8,wood:.68,paint:.42}[k];tm[k].color.multiplyScalar(d);if(k=='ballast'||k=='wood')tm[k].defines={...tm[k].defines,SNOW:k=='wood'?'0.70':'0.80',SNOWQ:''}}return tm}
export async function buildUnderground(track,mats,extend){
  const G=new T.Group(),f1=fbm(4,6,61),f2=fbm(16,5,62),g4=fbm(64,3,63);
  const m=tunnelMats();
  const lampS=new Map();{for(let s=-100;s<19150;s+=4){const f=track.frame(s),k=Math.floor(f.x/30)+','+Math.floor(f.z/30);(lampS.get(k)||lampS.set(k,[]).get(k)).push([f.x,f.z,s])}}
  const sOf=whereabouts(lampS,8400);
  const lamps=new Lamps((x,z)=>under(sOf(x,z)));
  stationMats(m);const B={},S2={};for(const k in m)B[k]=new Builder();const outs=(k,s0,R)=>{const L=prep(RED[k],{}).map(e=>({...e,s:s0+e.o,fl:1.165,top:1.165+e.h,x:s=>e.g>0?R:-track.sep(s)-R}));exitLamps(track,L,(p,q)=>lamps.add(p,q));return L},dig=L=>{for(const e of L)for(const _ of wayOut({b:k=>B[k],sg:t=>S2[t]||(S2[t]=new Builder()),em,tk:track},e));};const em=new Builder(),blue=new Builder(),flk=[];
  const at=(s,l,y,ry=0)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry,Math.atan(track.frame(s).grade))};
  const lamp=(s,l,y,c)=>lamps.add(track.point(s,l,y),c);
  await rest();
  // ---- running tunnels
  const nBox=[],nK=[];
  const LS=1.2,box=s=>{const w=track.sep(s),a=2.08,L=-w-a;return sub([[a,-.5,.5],[a,.4,.75],[a,3.9],[a-.35,4.35],[L+.35,4.35],[L,3.9],[L,.4,.75],[L,-.5,.5]],.9,nBox)};
  const arch=s=>{const w=track.sep(s),k=ss(4.5,7,w),h=w/2+2.1,c=-w/2,y0=2.3+1.3*k,r=3-2.45*k,p=[[c+h,-.5,.5],[c+h,.5,.8],[c+h,(y0+.5)/2],[c+h,y0]];for(let i=1;i<18;i++){const a=i/18*Math.PI;p.push([c+h*Math.cos(a),y0+r*Math.sin(a)])}p.push([c-h,y0],[c-h,(y0+.5)/2],[c-h,.5,.8],[c-h,-.5,.5]);return p};
  const WY=redWays(PLAT),wyB=new Builder(),wyL=new Builder(),npB=new Builder(),wys=(a,b,g)=>WY.spots(a,b,g,[...cases(a,b,a+17+g*7,37),...(IN?[]:SIGNS.map(q=>q[0]))]).filter(s=>s<PORTAL_W-10||s>PORTAL_E+10),wsk=(a,b,g)=>[...cases(a,b,a+17+g*7,37),...(IN?[]:SIGNS.map(q=>q[0])),...wys(a,b,g),...WY.doors(a,b)];
  const TN=(a,b)=>{const N={};for(const g of[1,-1])N[g]=nookAt(a,b,g,wsk(a,b,g)).filter(s=>!(s>PORTAL_W-14&&s<PORTAL_E+16));return N},tg=new Builder(),rt=rng(271),halo=[],BY=(a,b,N)=>{const o={};for(const g of[1,-1])o[g]=baysAt(a,b,g,N[g],wsk(a,b,g)).filter(s=>!(s>PORTAL_W-14&&s<PORTAL_E+16));return o};
  for(const[f,a,b]of[[box,START,K0],[box,K1,PORTAL_W],[arch,PORTAL_E,P0],[arch,P1,END]]){const N=TN(a,b),ed=(s,g)=>{const w=f==arch?2.1:2.08;return g>0?w:-track.sep(s)-w};for(const _ of cutWall(B.wall,track,f,a,b,LS,{uv:.2,smooth:f==arch,tint:soot},f==arch?BY(a,b,N):N))await rest();frames(B.prop,track,ed,N);for(const g of[1,-1]){for(const s of wys(a,b,g))WY.hang(wyB,B.dark,track,at,ed,s,g,0);for(const s of WY.doors(a,b))WY.door(wyB,wyL,B.dark,track,at,ed,s,g)}tags(tg,track,ed,a+(a==PORTAL_E?14:0),b-(b==PORTAL_W?14:0),{1:[...N[1],...WY.doors(a,b)],[-1]:[...N[-1],...WY.doors(a,b)]},rt,9)}
  const r=rng(44),X2={};let n=0;
  await rest();
  // west tunnel: riveted steel columns on concrete feet between the tracks, carrying concrete roof beams
  for(const[a,b]of[[START,K0],[K1,7780]]){for(let s=a+1;s<b;s+=3){const c=-track.sep(s)/2,q=.75+.5*r();for(const e of[-1,1])B.beam.box(.035,4.0,.32,at(s,c+e*.14,2.0),[q,q,q],.5);B.beam.box(.26,4.0,.035,at(s,c,2.0),[q*.8,q*.8,q*.8],.5);B.wall.box(.5,.55,.55,at(s,c,.02),[.9,.9,.9]);B.wall.box(track.sep(s)+4.1,.34,.34,at(s,c,4.2),[.8,.8,.8])}
    for(const e of[-1,1])B.beam.sweep(track,[[.05,3.72],[-.05,3.72],[-.05,4.1],[.05,4.1],[.05,3.72]].map(p=>[p[0]+e*.12,p[1]]),a,b,3,{lat:s=>-track.sep(s)/2,uv:.5,col:[.8,.8,.8]})}
  for(const[a,b,arc]of[[START,K0,0],[K1,PORTAL_W,0],[PORTAL_E,P0,1],[P1,END,1]]){
    const edge=(s,g)=>g>0?(arc?2.1:2.08):-track.sep(s)-(arc?2.1:2.08);
    // cable runs sag between their brackets; a red fire main runs above them on the far wall
    const N=TN(a,b),run=(g,y,q,col,sag,off=.1,i=-1)=>cable(B.dark,track,edge,g,a,b,1.2,{y,q,col,off,i:Math.max(0,i)*.8,sag:s=>{const t=((s-a-2)/3.6%1+1)%1;return sag*4*t*(1-t)}},i<0?[]:[...N[g],...WY.doors(a,b)].sort((p,q)=>p-q));
    for(const g of[1,-1]){for(const[i,[y,q,c,z]]of[[1.22,.030,[.4,.4,.42],.05],[1.33,.018,[1.5,.75,.3],.07],[1.45,.042,[.35,.35,.36],.03],[1.60,.022,[.9,.9,.95],.06],[1.70,.030,[.4,.4,.4],.05],[1.88,.046,[.55,.55,.57],.02],[2.04,.020,[.35,.35,.37],.08]].entries())run(g,y,q,c,z,.1,i);
      if(g<0)run(g,2.42,.062,[2.9,.35,.25],0,.16);else run(g,2.24,.05,[1.1,1.1,1.1],0,.12);
      for(let s=a+2;s<b;s+=3.6){if(WY.doors(s-1.1,s+1.1).length)continue;B.dark.box(.05,1.45,.07,at(s,edge(s,g)-g*.028,1.78),[1,.95,.85]);for(const y of[1.17,1.40,1.82])B.dark.box(.16,.025,.05,at(s,edge(s,g)-g*.10,y),[1,.95,.85])}
      for(let s=a+17+g*7;s<b-6;s+=37){B.dark.box(.24,.85,.6,at(s,edge(s,g)-g*.2,1.75),[1.7,1.75,1.7]);B.dark.box(.03,.09,.05,at(s+.2,edge(s,g)-g*.33,1.75),[3,3,3])}
      for(let s=a+9;s<b-3;s+=30)B.white.box(.02,.24,.34,at(s,edge(s,g)-g*.02,2.72),[.7,.7,.68])}
    // one steady row of tube lights down the near wall, with an odd one on the far side and a few that have failed
    const LP=[];for(let s=a+4;s<b;s+=5.4){n++;for(const g of n%4==1?[1,-1]:[1]){const e=edge(s,g)-g*.13,y=arc?2.72:3.3,dead=r()<.16,u=r(),q=u<.22?.45+.25*r():u<.5?.75+.2*r():.95+.25*r(),w=u<.62?[1.08,.88,.56]:[1.02,.98,.86],fk=!dead&&n%13==5,c=[4.6*q*w[0],4.6*q*w[1],4.6*q*w[2]],eb=fk?new Builder():em,L=e+g*.0;fixture({metal:B.dark,em:eb,halo,at},s,L,y,g,dead?[.05,.045,.035]:c,dead||fk);if(fk)flk.push(eb);LP.push([s,g,y]);if(!dead){const j=fk?.3:1,f=track.frame(s);lamps.tube({s,p:track.point(s,L,y),yaw:track.yaw(s),c:c.map(v=>v*j),wall:edge(s,g)+track.sep(s)/2},[-g*.5*f.rx,-g*.5*f.rz])}}
      if(n%14==3){const l=edge(s+3,1)-.12;blue.box(.12,.2,.12,at(s+3,l,2.62),[.3,.8,6]);lamp(s+3,l-.2,2.62,[.12,.3,1.7])}}
    for(const _ of clutter({b:k=>B[k]??(X2[k]??=new Builder()),track,at,edge,sec:arc?arch:box,a:a==PORTAL_E?a+3:a,z:b==PORTAL_W?b-3:b,bays:arc?BY(a,b,N):N,keep:N,lamps:LP,far:s=>-track.sep(s),seed:Math.round(a),duct:!!arc}))await rest();
  }
  await rest();
  // pull bulkheads across the ends of each station: station outline minus tunnel outline
  const bulk=(s,outer,inner,mat)=>{const o=outer(s),i=inner(s),sh=new T.Shape([...o,...i.slice().reverse()].map(q=>new T.Vector2(q[0],q[1])));const g=new T.ShapeGeometry(sh);mat.add(g,at(s,0,0),[1,1,1],.2);const h=g.clone();flip(h);mat.add(h,at(s,0,0),[1,1,1],.2)};
  {const mouth=e=>s=>{const w=track.sep(s);return[[e,-.55],[e,6.3],[-w-e,6.3],[-w-e,-.55]]};bulk(PORTAL_E+.25,mouth(6.2),arch,B.wall);bulk(PORTAL_W-.2,mouth(4.6),box,B.wall)}
  await rest();
  // ---- stations
  const plat=(g0,edge,back,s0,s1,floor)=>{const d=Math.sign(back-edge),p=[[edge,-.5,.35],[edge,1.02],[edge,1.165],[edge+d*.02,1.165]],f=q=>d<0?q.slice().reverse():q;const E=(q,o)=>loft(o.b,track,s=>f(q(s)),s0,s1,1.7,o);const e=s=>g0(s);
    E(s=>[[e(s)+edge,-.5,.35],[e(s)+edge,.4,.8],[e(s)+edge,1.165]],{b:B.ceil});E(s=>[[e(s)+edge,1.166],[e(s)+edge+d*.61,1.166]],{b:B.yellow,uv:1.64});E(s=>sub([[e(s)+edge+d*.61,1.165],[e(s)+back,1.165]],.7),{b:floor,uv:floor==B.kt?.6:floor==B.paver?.8:.42})};
  const zero=()=>0,far=s=>-track.sep(s);
  let XO=[];const signs=[],sheet=(tex,w,h,s,l,y,g,o={})=>{if(blocked(XO,g,s,w,y-h/2))return;const q=new T.Mesh(new T.PlaneGeometry(w,h,6,1),bakedMat(new T.MeshStandardMaterial({map:tex,roughness:.35,...o})));const M4=at(s,l,y,g>0?-Math.PI/2:Math.PI/2);q.geometry.applyMatrix4(M4);signs.push(q)};
  const poster=posterRow(0),poster2=posterRow(1),sign2=(tx,s,l,y,w=2.05,h=.464)=>{for(const f of[0,Math.PI]){const e=new T.Mesh(new T.PlaneGeometry(w,h),bakedMat(new T.MeshStandardMaterial({map:tx,roughness:.4})));e.geometry.applyMatrix4(at(s,l,y,f).multiply(M(0,0,.05)));signs.push(e)}B.dark.box(w+.07,h+.07,.09,at(s,l,y));for(const x of[-.8,.8])B.dark.box(.03,.9,.03,at(s,l+x,y+h/2+.4))};
  const board=(line)=>{const[c,g]=cv(1024,300);g.fillStyle='#080808';g.fillRect(0,0,1024,300);const a=ledTexture(line[0],1000,130,24).image,b=ledTexture(line[1],1000,130,24).image;g.drawImage(a,12,14);g.drawImage(b,12,156);return ctex(c)};
  const boards=[],hang=(s,l,y,line)=>{const tx=board(line);for(const q of[0,Math.PI]){const e=new T.Mesh(new T.PlaneGeometry(1.9,.55),new T.MeshBasicMaterial({map:tx}));e.material.color.setScalar(1.5);e.applyMatrix4(at(s,l,y,q).multiply(M(0,0,.07)));boards.push(e)}B.dark.box(2.02,.66,.12,at(s,l,y));for(const x of[-.7,.7])B.dark.box(.03,1,.03,at(s,l+x,y+.8))};
  const bench=(s,l,g)=>{B.dark.box(.48,.06,2.4,at(s,l,1.165+.46),[2.2,1.3,.7]);for(const e of[-1,0,1])B.steel.box(.4,.44,.06,at(s+e,l,1.165+.22));B.dark.box(.05,.4,2.4,at(s,l+g*.24,1.165+.75),[2.2,1.3,.7])};
  const bin=(s,l)=>B.steel.add(new T.CylinderGeometry(.28,.25,.95,20),at(s,l,1.165+.48),[.5,.5,.52]);
  await rest();
  // Kendall/MIT: low flat roof on steel posts between the tracks, white walls with twin red bands
  await rest();
  XO=outs('kendall',7508,5.82);dig(XO);
  {const kp=s=>{const w=track.sep(s);return sub([[5.84,1.1],[5.84,4.55],[-w-5.84,4.55],[-w-5.84,1.1]],1,nK)},kb=s=>{const w=track.sep(s);return[[5.84,-.55],[5.84,4.55],[-w-5.84,4.55],[-w-5.84,-.55]]};
   loft(B.ceil,track,s=>kp(s).filter(q=>q[1]>4.54),K0,K1,1.7,{uv:.25,col:[.8,.8,.78]});bulk(K0,kb,box,B.wall);bulk(K1,kb,box,B.wall);
  await rest();
   plat(zero,1.64,5.84,K0,K1,B.kt);plat(far,-1.64,-5.84,K0,K1,B.kt);
   for(const g of[1,-1]){const e=s=>g>0?5.82:-track.sep(s)-5.82,F=(Y0,Y1,b,o={})=>{for(const[u,v,y0,y1]of span(XO,g,K0,K1,Y0,Y1))loft(b,track,s=>{const p=sub([[e(s)-(o.off||0)*g,y0],[e(s)-(o.off||0)*g,y1]],.6);return g>0?p:p.reverse()},u,v,1.7,{uv:.5,u0:K0,...o})};
     F(1.1,1.78,B.tan,{uv:.8,col:[1.25,1.35,1.4]});F(2.04,3.10,B.prop,{col:[.66,.65,.61]});F(3.46,4.55,B.ceil,{uv:.25,col:[1.5,1.45,1.3]});F(1.78,2.04,B.red,{off:.02});F(3.10,3.46,B.red,{off:.02});const PK=panel('Kendall/MIT',CARDINAL[g>0?'+':'-']),low=signTexture('KENDALL'),hist=history();for(let s=K0+12.7;s<K1-3;s+=13.5)sheet(low,1.62,.24,s,e(s)-g*.045,1.91,g);for(let s=K0+18.7;s<K1-6;s+=27)sheet(hist,5.3,1.02,s,e(s)-g*.035,2.57,g);const t=signTexture('KENDALL / MIT');for(let s=K0+6;s<K1-3;s+=13.5)sheet(t,2.45,.36,s,e(s)-g*.045,3.28,g);for(let s=K0+12,i=0;s<K1-6;s+=13.5,i++)i%2?sheet(PK,1.96,1.44,s,e(s)-g*.05,2.76,g):sheet(i%4?poster2:poster,1.9,.95,s,e(s)-g*.04,2.57,g);for(const s of[7508-52,7508+3])sign2(plate('KENDALL/MIT',CARDINAL[g>0?'+':'-']),s,g>0?3.3:-track.sep(s)-3.3,3.42);
     for(let s=K0+1.2;s<K1;s+=2.72){const x=g>0?2.55:-track.sep(s)-2.55;B.red.box(.34,.16,2.5,at(s,x,3.86));const u=r(),d=u<.05?.02:u<.2?.42:.85+.2*r(),wm=d<.6?.72:.92;em.box(.16,.05,2.3,at(s,x,3.76),[5*d,5*d*(wm+.06),4.6*d*wm]);if(Math.round((s-K0)/2.72)%2==0)B.dark.box(.03,.6,.03,at(s,x,4.2));lamp(s,x,3.6,[4.6*d,4.6*d*(wm+.06),4.1*d*wm])}
     for(let s=K0+16;s<K1;s+=27)if(!blocked(XO,g,s,2.6))bench(s,e(s)-g*.42,g);bin(K0+24,e(K0+24)-g*.5);bin(K1-30,e(K1-30)-g*.5)}
  await rest();
   for(let s=K0+.6;s<K1;s+=2.72){const c=-track.sep(s)/2;B.dark.box(.17,4.7,.17,at(s,c,2.2),[1.9,1.8,1.6]);B.ceil.box(track.sep(s)+11.6,.30,.24,at(s,c,4.42),[.62,.6,.56])}
   // the Kendall Band: tuned chimes and hammers that hang between the tracks
   // sixteen pale tubes in a long row under a dark bar with a hammer between each two, and further on the ring that hums on its own
   for(const o of[-15,9]){for(let i=0;i<16;i++){const s=7508+o+i*.68,c=-track.sep(s)/2,h=2.42-i*.055;B.prop.add(new T.CylinderGeometry(.062,.062,h,18),at(s,c,3.72-h/2),[.62,.62,.60]);B.dark.box(.012,.22,.012,at(s,c,3.82),[1.4,1.4,1.4]);if(i%2==0&&i<15){B.dark.box(.03,.78,.03,at(s+.34,c,3.52),[.9,.9,.9]);B.dark.box(.11,.13,.30,at(s+.34,c,3.10),[1.6,1.1,.8])}}const m=7508+o+7.5*.68,c=-track.sep(m)/2;for(const d of[-.14,.14])B.dark.box(.05,.09,11.2,at(m,c+d,3.95),[1.2,1.2,1.2])}
   {const s=7508-31.4,c=-track.sep(s)/2;B.dark.add(new T.TorusGeometry(.56,.028,12,44),at(s,c,2.28,Math.PI/2),[1.5,1.45,1.4]);B.dark.box(.02,.95,.02,at(s,c,3.30),[1.4,1.4,1.4]);B.dark.box(.05,.05,1.1,at(s+.3,c,3.78),[1.6,1.6,1.6]);B.steel.add(new T.CylinderGeometry(.16,.16,.10,18),at(s+.5,c,3.62,Math.PI/2).multiply(M(0,0,0,0,Math.PI/2)));B.dark.box(.03,.03,.9,at(s+.42,c,3.25).multiply(M(0,0,0,0,.7)),[1.6,1.6,1.6])}
   hang(7508+34,3.6,3.35,['Ashmont      ARR','Braintree  5 min']);hang(7508-30,3.6,3.35,['Ashmont      ARR','Braintree  5 min'])}
  await rest();
  // Park Street: side platforms plus a centre island, shallow white vaults on red columns
  await rest();
  XO=outs('park',9660,5.82);dig(XO);
  {const cl=-3.3,cr=s=>-track.sep(s)+3.3,vault=s=>{const w=track.sep(s),p=[],e=5.84,k=Math.max(.0,ss(4.6,10,w)),A=(x0,y0,x1,y1,b,n)=>{for(let i=0;i<=n;i++){const t=i/n;p.push([x0+(x1-x0)*t,y0+(y1-y0)*t+b*Math.sin(Math.PI*t)])}};A(e,3.5,cl,4.3,1.0,12);A(cl,4.3,cr(s),4.3,.55*k,6);A(cr(s),4.3,-w-e,3.5,1.0,12);return p},pb=s=>{const w=track.sep(s);return[[5.84,-.55],...vault(s),[-w-5.84,-.55]]};
   loft(B.ceil,track,vault,P0,P1,1.7,{uv:.25,smooth:true,col:[1.9,1.88,1.78]});bulk(P0,pb,arch,B.wall);bulk(P1,pb,arch,B.wall);
   {/* the gates at the ends of Kendall and Park (js/gate.js) */const q=[1.5,1.5,1.55],bx=(w,h,d,s,l,y)=>B.dark.box(w,h,d,at(s,l,y),q),g8=(wall,s,end,l0,l1)=>endGate({wall,box:bx,sign:npB,at,track,s,end,l0,l1}),fr=s=>-track.sep(s);for(const[u,v]of[[K0,K1],[P0,P1]]){const c=(u+v)/2;for(const[s,e]of[[c+66.35,v],[c-66.6,u]]){const w=(u==K0)==(e==v);g8(w,s,e,1.64,5.80);g8(!w,s,e,x=>fr(x)-1.64,x=>fr(x)-5.80);if(u==P0)g8(0,s,e,-1.64,x=>fr(x)+1.64)}}}
  await rest();
   plat(zero,1.64,5.84,P0,P1,B.paver);plat(far,-1.64,-5.84,P0,P1,B.paver);{const f=s=>-track.sep(s);for(const g of[1,-1]){const e=s=>g>0?-1.64:f(s)+1.64,F=q=>g>0?q.slice().reverse():q,E=(fn,b,o={})=>loft(b,track,s=>F(fn(e(s))),P0,P1,1.7,o);E(x=>[[x,-.5,.35],[x,.4,.8],[x,1.165]],B.ceil);E(x=>[[x,1.166],[x-g*.61,1.166]],B.yellow,{uv:1.64})}
     loft(B.paver,track,s=>{const a=f(s)+2.25,b=-2.25,o=[];for(let i=0;i<=8;i++)o.push([a+(b-a)*i/8,1.165]);return o},P0,P1,1.7,{uv:.8});for(const[s,d]of[[P0,1],[P1,-1]]){const w=track.sep(s)-3.3,c=-track.sep(s)/2;B.wall.box(w,1.6,.1,at(s+d*.05,c,.36),[.45,.44,.42]);for(let i=0;i<w/.3-1;i++)(i%2?B.dark:B.yellow).box(.3,.22,.02,at(s-d*.01,c-w/2+.15+i*.3,1.02),i%2?[.6,.6,.6]:[.7,.7,.7])}}
   for(const g of[1,-1]){const e=s=>g>0?5.82:-track.sep(s)-5.82,F=(Y0,Y1,b,o={})=>{for(const[u,v,y0,y1]of span(XO,g,P0,P1,Y0,Y1))loft(b,track,s=>{const p=sub([[e(s)-(o.off||0)*g,y0],[e(s)-(o.off||0)*g,y1]],.6);return g>0?p:p.reverse()},u,v,1.7,{uv:.5,u0:P0,...o})};
     F(1.1,3.52,B.white);F(2.82,3.2,B.red,{off:.02});const t=signTexture('PARK STREET'),PP=panel('Park Street',CARDINAL[g>0?'+':'-']);for(let s=P0+6;s<P1-3;s+=13.5)sheet(t,2.45,.36,s,e(s)-g*.045,3.01,g);for(let s=P0+12,i=0;s<P1-6;s+=13.5,i++)i%2?sheet(PP,2.12,1.56,s,e(s)-g*.05,2.44,g):sheet(i%4?poster2:poster,1.9,.95,s,e(s)-g*.04,2.2,g);for(const s of[9660-52,9660+3])sign2(plate('PARK STREET',CARDINAL[g>0?'+':'-']),s,g>0?3.6:-track.sep(s)-3.6,3.55);
     for(let s=P0+1.2;s<P1;s+=2.72){const x=g>0?2.7:-track.sep(s)-2.7,z=g>0?-2.6:-track.sep(s)+2.6;for(const[l,y]of[[x,4.45],[z,4.2]]){const u=r(),d=u<.03?.45:.92+.12*r(),wm=d<.6?.72:.92;em.box(.2,.06,2.3,at(s,l,y),[5*d,4.9*d*(wm+.06),4.4*d*wm]);B.dark.box(.3,.08,2.4,at(s,l,y+.07),[3,3,3]);lamp(s,l,y-.2,[4.0*d,3.9*d*(wm+.06),3.4*d*wm])}}
     for(let s=P0+4;s<P1;s+=8){const x=g>0?cl:cr(s);B.red.box(.46,2.98,.46,at(s,x,2.62));B.red.box(.66,.16,.66,at(s,x,1.26))}loft(B.red,track,s=>{const x=g>0?cl:cr(s);return[[x+.16,4.32],[x+.16,4.08],[x-.16,4.08],[x-.16,4.32]].reverse()},P0,P1,3);
     for(let s=P0+16;s<P1;s+=27)if(!blocked(XO,g,s,2.6))bench(s,e(s)-g*.42,g);bin(P0+25,e(P0+25)-g*.5)}
  await rest();
   for(let s=P0+20;s<P1;s+=32)bin(s,-track.sep(s)/2);hang(9660+30,3.7,3.3,['Ashmont      ARR','Braintree  6 min']);hang(9660-34,3.7,3.3,['Ashmont      ARR','Braintree  6 min'])}
  await rest();
  // how high the ceiling and floor are at any spot, for the leaks and what grows under them
  const vaultY=(s,l)=>{const w=track.sep(s),e=5.84,k=Math.max(0,ss(4.6,10,w)),a=-3.3,b=-w+3.3,A=(x0,y0,x1,y1,h)=>{const t=(l-x0)/(x1-x0);return y0+(y1-y0)*t+h*Math.sin(Math.PI*t)};return l>a?A(e,3.5,a,4.3,1):l>b?A(a,4.3,b,4.3,.55*k):A(b,4.3,-w-e,3.5,1)};
  const roofAt=(s,l)=>{const w=track.sep(s);if(s>K0&&s<K1)return Math.abs(l+w/2)<w/2+5.7?4.55:null;if(s>P0&&s<P1)return Math.abs(l+w/2)<w/2+5.7?vaultY(s,l):null;if(s>9796&&s<9932)return Math.abs(l+w/2)<w/2+5.69?4.35:null;if(s<PORTAL_W){const x=Math.abs(l+w/2)-w/2;return x>2.05?null:x>1.73?4.35-(x-1.73)/.35*.45:Math.abs((s-K1-1)/3-Math.round((s-K1-1)/3))*3<.17&&s<7780?4.03:4.35}const k=ss(4.5,7,w),h=w/2+2.1,x=(l+w/2)/h;return Math.abs(x)>.985?null:2.3+1.3*k+(3-2.45*k)*Math.sqrt(1-x*x)};
  const floorAt=(s,l)=>{const w=track.sep(s),park=s>P0&&s<P1;if((s>K0&&s<K1||park||s>9796&&s<9932)&&(l>1.64||l<-w-1.64||park&&l<-1.64&&l>-w+1.64))return 1.165;return-.19};
  await rest();
  stalactites(B.lime,track,roofAt,floorAt);
  for(const q of LEAKS)if(q.bucket){const f=1.165,y=[.95,.72,.05];B.prop.add(new T.CylinderGeometry(.165,.13,.34,20,1,true),at(q.s,q.lat,f+.17),[.75,.20,.04]);B.prop.add(new T.CylinderGeometry(.155,.155,.01,20),at(q.s,q.lat,f+.25),[.05,.055,.055]);B.prop.add(new T.TorusGeometry(.166,.010,6,20),at(q.s,q.lat,f+.34).multiply(M(0,0,0,0,Math.PI/2)),[.8,.24,.05]);
    for(const e of[-1,1]){const p=track.point(q.s-.9,q.lat-.75,f+.30),m4=M(p[0],p[1],p[2],track.yaw(q.s)+.5).multiply(M(0,0,e*.085,0,-e*.27));B.prop.box(.30,.62,.018,m4,y);B.prop.box(.20,.10,.022,m4.clone().multiply(M(0,.14,0)),[.03,.03,.03]);B.prop.box(.14,.05,.022,m4.clone().multiply(M(0,-.02,0)),[.03,.03,.03])}}
  await rest();
  // black-out the ends of the modelled line, and a curtain that hides the hill when looking in from daylight
  const bl=new T.MeshBasicMaterial({color:0}),cap=(s,y,w=26,h=12)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),bl);q.applyMatrix4(at(s,-3,y,y>9?0:0));q.material.side=T.DoubleSide;G.add(q);return q};  const curtain=cap(PORTAL_E+66,2.2,12,7.4);
  for(const k in B)if(B[k].p.length){await rest();const q=B[k].mesh(m[k],false);G.add(q)}
  for(const t in S2){const q=new T.Mesh(S2[t].geometry(),bakedMat(new T.MeshStandardMaterial({map:signTexture(t),roughness:.35})));G.add(q)}
  if(wyB.p.length)G.add(new T.Mesh(wyB.geometry(),WY.material()));G.add(new T.Mesh(npB.geometry(),bakedMat(new T.MeshStandardMaterial({map:noPass(),roughness:.45,envMapIntensity:.4}))));if(wyL.p.length)G.add(new T.Mesh(wyL.geometry(),WY.cover()));G.add(...signs);G.add(new T.Mesh(tg.geometry(),markMat()));
  await rest();
  const tm=bedMats(mats);for(const k in X2)G.add(X2[k].mesh(tm[k],false));const tk=buildTrack(track,{...mats,...tm},START,END);G.add(tk);
  await rest();
  const wide=new Builder();for(const lt of[()=>0,s=>-track.sep(s)])wide.sweep(track,[[-2.15,-.2,.7],[-1.2,-.165,.9],[-.5,-.185,.8],[.5,-.185,.8],[1.2,-.165,.9],[2.15,-.2,.7]],9552,9800,2.4,{lat:lt,uv:.45,smooth:true});G.add(wide.mesh(tm.ballast,false));
  await rest();
  G.add(interlocking(track,tm));
  {const rail=IN?new Flip(track):track,at=(s,l,y)=>{const p=rail.point(s,l,y);return M(p[0],p[1],p[2],rail.yaw(s))},pl=new Builder();for(const[s,,tun]of SIGNS)if(tun){const m=at(s,tun>0?1.80:-track.sep(s)-1.80,2.62);pl.box(.36,.50,.02,m,[.25,.25,.25]);B.dark.box(.30,.05,.05,at(s-.05,tun>0?1.98:-track.sep(s)-1.98,2.62));const q=new T.Mesh(new T.PlaneGeometry(.34,.48),bakedMat(new T.MeshStandardMaterial({map:speedSign(SIGNS.find(k=>k[0]==s)[1]),roughness:.6,color:0x4a4a48,emissive:0xffffff,emissiveIntensity:.02})));q.applyMatrix4(m.clone().multiply(M(0,0,.012)));G.add(q)}G.add(pl.mesh(m.white,false))}
  await rest();extend?.({mats:m,tm,lamps,sOf});await rest();newTo(2700);pack(lamps.tubes,-100,18900,1.7);{const h=haloMesh(track,halo);if(h)G.add(h)}await rest();await calmly(survey(G,track,sOf));await calmly(lamps.bake(G));const fm=flk.map((b,i)=>{const q=new T.Mesh(b.geometry(),new T.MeshBasicMaterial({vertexColors:true}));q.userData.p=i*3.7;G.add(q);return q}),water=leaks(track,lamps,roofAt,floorAt);G.add(water.group);
  // a few tubes on their last legs
  const flicker=t=>{for(const q of fm){const p=t+q.userData.p,w=Math.sin(p*.9)+Math.sin(p*2.3+1);q.material.color.setScalar(w>.55?(Math.sin(p*47)+Math.sin(p*31)>.35?.85:.10):w<-1.3?.05:.42)}};
  const e1=new T.Mesh(em.geometry(),tubeMat()),e2=new T.Mesh(blue.geometry(),new T.MeshBasicMaterial({vertexColors:true}));G.add(e1,e2,...boards);
  return{group:G,lamps,curtain,sOf,mats:m,water,flicker};
}
