import*as T from'three';import{Builder,M,rng,loft}from'./geo.js';
// Crossovers: the slanted track that lets a train change to the other one. Where they lie comes from OpenStreetMap and was compared with the state's aerial photos of 2025
// (tools/aerial.html shows the same places from above).
// [from, to, direction]: 1 leaves our track and ends on the other one, -1 comes from the other one and ends on ours
export const ORANGE_X=[[-3194.5,-3118,1],[-3107.9,-3039.3,-1],[273,345,-1],[557,609,1],[904.4,959,-1],[1004.5,1041.5,1],[4115.4,4194.4,-1],[5443,5465,1],[5443,5465,-1],[7942.4,7979.8,1],[8004.5,8042.7,-1],[9659.6,9695.9,1],[9712.2,9749.4,-1],[12003.4,12041.1,1],[12063.1,12102,-1],[14289,14345,1],[14289,14345,-1]];
// (4970..19382: in the metres of data/dline.json)
export const D_X=[[4929,4956,1],[4965,4999,-1],[7660.1,7689.5,1],[7704.9,7734.3,-1],[8856,8884,-1],[9244.2,9268.4,-1],[9630.7,9666.6,-1],[9681.5,9710.6,1],[14810,14843,-1],[14860,14889,1],[17435,17463,-1],[19316,19350,-1],[19354,19388,1]];
// the Red Line in the tunnel: just outside Alewife and just before Davis (from the map, nobody can see them from above)
export const RED_X=[[322,370,1],[322,370,-1],[1328,1348,-1],[1358,1380,1]];
// the Red Line south of Fields Corner
export const ASH_X=[[17092,17129,-1]];
// the way to Braintree, in its own metres (js/branch.js)
export const BRT_X=[[18120,18157,-1],[19615,19667,1],[19615,19667,-1],[22872,22945,-1],[22960,23029,1],[25326,25400,1],[25326,25400,-1],[27564,27623,1],[28220,28306,1],[28220,28306,-1]];
// (metres of data/cbranch.json, Beacon Street)
export const C_X=[[553.1,566.9,-1],[1782.4,1812.1,-1],[4031.9,4048.5,1]];
// bends away gently, runs straight across, bends back
const go=t=>{t=Math.min(1,Math.max(0,t));return t<.18?t*t/.36*1.0975:t>.82?1-(1-t)*(1-t)/.36*1.0975:.0988+(t-.18)*1.2537};
const HEAD=.034,RAIL=[[-.07,-.165],[-.012,-.13],[-.012,-.04],[-HEAD,-.03],[-HEAD,-.003],[HEAD,-.003],[HEAD,-.03],[.012,-.04],[.012,-.13],[.07,-.165]],TOP=[[-HEAD,-.002],[-.026,.002],[.026,.002],[HEAD,-.002]];
// the slanted track's place across the line
export const slant=(track,[a,b,d])=>s=>{const t=go((s-a)/(b-a));return-track.sep(s)*(d>0?t:1-t)};
// where a wheel on our track meets a gap: the points and the frog
const root=(f,a,b)=>{let p=f(a);for(let s=a;s<b;s+=.2){const q=f(s+.2);if(p<=0!=q<=0)return s+.1;p=q}return null};
// (other: for a train on the other track)
export const bangs=(track,L,other=false)=>L.flatMap(x=>{const l=slant(track,x),[a,b,d]=x,f=root(s=>Math.abs(l(s)+(other?track.sep(s):0))-1.505,a,b);return[d>0!=other?a:b,...(f==null?[]:[f])]}).sort((p,q)=>p-q);
// one crossover as a group. stone(b,...) = fill between tracks that lie far apart
export const crossover=(track,mats,x,o={})=>{const[a,b,d]=x,far=s=>-track.sep(s);return turnout(track,mats,{a,b,lat:slant(track,x),points:[[a,1,d>0?()=>0:far,d>0?-1:1],[b,-1,d>0?far:()=>0,d>0?1:-1]],...o})};
// any track that leaves one of ours: lat(s) = its place across the line from a to b; points: [where, 1 with the way of the metres or -1, the track it leaves, the side of it the machine stands on]. bed: stones to the right of our track, for one that leads into a yard
export function turnout(track,mats,{a,b,lat,points,bed=false,seed=5,dim=1,tie=.61,rail=0,ty=-.238}){
  const G=new T.Group(),steel=new Builder(),rust=new Builder(),wood=new Builder(),box=new Builder(),bal=new Builder(),r=rng(Math.round(a)+seed),far=s=>-track.sep(s),y=()=>rail,
    at=(s,l,h,ry=0)=>{const p=track.point(s,l,h+rail);return M(p[0],p[1],p[2],track.yaw(s)+ry,Math.atan(track.frame(s).grade))},turn=s=>-Math.atan2(lat(s+.5)-lat(s-.5),1);
  for(const q of[-.7525,.7525]){const w=p=>p.map(([l,h])=>[l+q,h]);rust.sweep(track,w(RAIL),a,b,.8,{lat,y});steel.sweep(track,w(TOP),a,b,.8,{lat,y,smooth:true})}
  // the points: blades that lie against the rails, planed thin at the tip, with their rods and the machine that throws them
  for(const[s,g,l,other]of points){
    for(const q of[-1,1]){const z=(u)=>q*.7525-q*(.052+.055*u/6);for(let u=.4;u<6;u+=.8){const e=Math.min(6,u+.8);steel.box(.03,.05,e-u+.02,at(s+g*(u+e)/2,l(s)+z((u+e)/2),-.03),[.8,.8,.8])}}
    for(const u of[.7,1.5])steel.box(1.5,.03,.05,at(s+g*u,l(s),-.11),[.55,.5,.45]);
    const m=l(s)+other*1.46;box.box(.46,.20,1.05,at(s+g*.9,m,-.10),[.15,.145,.13]);box.box(.40,.07,.62,at(s+g*.9,m,.03),[.30,.075,.03]);box.box(.10,.05,.9,at(s+g*2.3,m,-.14),[.12,.12,.11]);steel.box(.75,.03,.05,at(s+g*.9,l(s)+other*1.02,-.10),[.6,.6,.6])}
  // the frogs, where one rail crosses another, and the guard rails across from them
  for(const own of[()=>0,far])for(const q of[-1,1]){const f=root(s=>(lat(s)-own(s))-q*1.505,a,b);if(f==null)continue;const p=own(f)+q*.7525;steel.box(.30,.05,2.1,at(f,p,-.034,turn(f)/2),[.5,.5,.51]);steel.box(.045,.07,3.4,at(f,own(f)-q*.655,-.026),[.8,.8,.8]);steel.box(.045,.07,3.4,at(f,lat(f)+q*.655,-.026,turn(f)),[.8,.8,.8])}
  // ties: long ones where two tracks share them, ordinary ones where the slanted track is on its own
  for(let s=a-1;s<b+1;s+=tie){const l=lat(s),F=far(s);let p=l-1.3,q=l+1.3;if(Math.abs(l)<2.75){q=Math.max(q,1.3);p=Math.min(p,-1.3)}if(Math.abs(l-F)<2.75){p=Math.min(p,F-1.3);q=Math.max(q,F+1.3)}const k=(.75+.4*r())*dim;wood.box(q-p,.17,.24,at(s,(p+q)/2,ty),[k,k*.97,k*.92],.5)}
  // stones under it where the tracks lie far apart
  if(bed)loft(bal,track,s=>{const x=Math.max(lat(s),0);return[[.35,-.214,.8],[x+1.75,-.214,.85],[x+2.75,-.6,.6]]},a,b,2,{uv:.45,smooth:true,real:true});else if(track.sep((a+b)/2)>6.4||track.sep(a)>6.4||track.sep(b)>6.4)loft(bal,track,s=>{const l=lat(s),F=far(s),p=Math.max(l-1.9,F),q=Math.min(l+1.9,0);return[[Math.min(0,q+.5),-.46,.6],[q,-.205,.85],[l*.5+(p+q)*.25,-.215,.8],[p,-.205,.85],[Math.max(F,p-.5),-.46,.6]].reverse()},a,b,2,{uv:.45,smooth:true,real:true});
  G.add(steel.mesh(mats.steel,false),rust.mesh(mats.rust,false),wood.mesh(mats.wood,false),box.mesh(mats.box||mats.paint,false));if(bal.i.length)G.add(bal.mesh(mats.ballast,false));return G}
