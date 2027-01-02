import*as T from'three';import{Buf}from'./beacon/core.js';import{M,rng}from'./geo.js';import{CAR,frontAt}from'./beacon/trolley3d.js';import{SNOW}from'./snow.js';import{wrap}from'./wrap.js';
// The holidays, on whenever it snows: the lights of the Green Line holiday trolley (after press photos of the real 2026 ones), and trees, wreaths, strings of lights and snowmen
// at the stations and along the streets. Everything drawn here; no photo is used.
const HUE=[[2.3,.05,.03],[.03,1.5,.14],[2.0,.86,.07],[.07,.42,2.4]],MB=HUE.map(c=>new T.MeshBasicMaterial({color:new T.Color(...c)})),ball=new T.SphereGeometry(1,6,5);
// the bulbs breathe, one colour after another; slow enough to look at
export const twinkle=t=>MB.forEach((m,i)=>{const w=.62+.5*Math.sin(t*1.5+i*1.57);m.color.setRGB(...HUE[i].map(v=>v*w))});
const solid=new T.MeshStandardMaterial({roughness:.78,vertexColors:true,emissive:0xffffff,emissiveIntensity:.16,side:T.DoubleSide});solid.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;')};
const PINE=[.018,.085,.032],PIN2=[.03,.13,.045],RED=[.42,.012,.018],GOLD=[.62,.38,.06],WHT=[.82,.85,.88],BLK=[.015,.015,.017];
export class Decor{
  constructor(){this.b=new Buf();this.l=[[],[],[],[]]}
  bulb(p,k,r=.028){this.l[k%4].push([...p,r])}
  // place something standing at p, turned by yaw: f gets a function from local to world
  put(p,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return(x,y,z)=>[p[0]+x*c+z*s,p[1]+y,p[2]-x*s+z*c]}
  tree(p,yaw,h=2.3,seed=1){const r=rng(seed),b=this.b,w=this.put(p,yaw),R=h*.30;b.bar(w(0,0,0),w(0,h*.16,0),.05*h/2.3,[.09,.05,.03],7);b.bar(w(0,0,0),w(0,.16,0),.17,RED,10,.20);
    for(let i=0;i<6;i++){const y=h*(.12+i*.135),q=R*(1-i/6.6),y2=y+h*.24;b.bar(w(0,y,0),w(0,Math.min(h,y2),0),q,i%2?PINE:PIN2,11,q*.18)}
    const n=Math.round(h*30);for(let i=0;i<n;i++){const u=i/n,y=h*(.16+.76*u),a=i*2.399,q=R*(1.02-u*.98)*(.88+.1*r());this.bulb(w(Math.cos(a)*q,y,Math.sin(a)*q),i,.022*Math.sqrt(h/2))}
    for(let i=0;i<9;i++){const u=r(),a=r()*6.28,q=R*(1-u*.95)*.98;b.add(new T.SphereGeometry(.05,8,6),M(...w(Math.cos(a)*q,h*(.18+.7*u),Math.sin(a)*q)),[RED,GOLD,WHT][i%3])}
    for(let i=0;i<5;i++){const a=i/5*6.283;b.bar(w(0,h+.05,0),w(Math.sin(a)*.15,h+.05+Math.cos(a)*.15,0),.03,GOLD,4,.004)}this.bulb(w(0,h+.05,0),2,.05);
    for(let i=0;i<4;i++){const a=i*1.7+r(),q=R*.95,g=.16+.12*r(),o=w(Math.cos(a)*q,0,Math.sin(a)*q);b.box(o[0],o[1],o[2],g*1.3,g,g,yaw+a,[RED,[.03,.16,.30],GOLD,[.05,.25,.09]][i]);b.box(o[0],o[1],o[2],.03,g+.006,g+.006,yaw+a,WHT)}return this}
  // hanging flat against something, facing local +z
  wreath(p,yaw,r=.34){const b=this.b,w=this.put(p,yaw),n=22;for(let i=0;i<n;i++){const a=i/n*6.283,a2=(i+1.6)/n*6.283,q=r*(1+.10*(i%2));b.bar(w(Math.cos(a)*q,Math.sin(a)*q,.03),w(Math.cos(a2)*r*.93,Math.sin(a2)*r*.93,.05),r*.30,i%2?PINE:PIN2,6,r*.17);if(i%3==0)this.bulb(w(Math.cos(a)*r,Math.sin(a)*r,.05+r*.3),i/3|0,.018+.01*r)}
    const bow=(x,y,x2,y2)=>b.bar(w(x*r,y*r,r*.36),w(x2*r,y2*r,r*.40),r*.09,[.62,.012,.02],6,r*.27);bow(0,-.92,.42,-.72);bow(0,-.92,-.42,-.72);bow(0,-.92,.24,-1.5);bow(0,-.92,-.24,-1.5);return this}
  // a string of lights in loops along pts; cords go up from every joint
  string(pts,{sag=.28,step=.32,cord=0,green=true,hang=null}={}){for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1],L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),n=Math.max(3,Math.round(L/step)),f=u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-sag*4*u*(1-u),A[2]+(B[2]-A[2])*u];
      for(let k=0;k<n;k++){const a=f(k/n),e=f((k+1)/n);this.b.bar(a,e,green?.045:.010,k%2?PINE:PIN2,green?5:3,green?.028:.010);this.bulb([a[0],a[1]-.045,a[2]],k+i,.026)}if(cord)this.b.bar(A,[A[0],A[1]+cord,A[2]],.008,BLK,3);hang?.(A,i)}return this}
  snowman(p,yaw,k=1){const b=this.b,w=this.put(p,yaw),S=(x,y,z,r,c)=>b.add(new T.SphereGeometry(r*k,12,9),M(...w(x*k,y*k,z*k)),c);S(0,.32,0,.38,WHT);S(0,.86,0,.28,WHT);S(0,1.27,0,.20,WHT);S(-.07,1.32,.17,.026,BLK);S(.07,1.32,.17,.026,BLK);for(const y of[.76,.90,1.02])S(0,y,.26,.026,BLK);b.bar(w(0,1.26*k,.18*k),w(0,1.24*k,.42*k),.03*k,[.75,.22,.02],6,.004);
    b.bar(w(0,1.40*k,0),w(0,1.42*k,0),.23*k,BLK,14);b.bar(w(0,1.42*k,0),w(0,1.68*k,0),.15*k,BLK,12);b.bar(w(0,1.08*k,0),w(0,1.13*k,0),.20*k,RED,12);for(const g of[1,-1])b.bar(w(g*.24*k,.95*k,0),w(g*.62*k,1.18*k,.05*k),.016*k,[.10,.06,.03],5,.008);return this}
  mesh(){const g=new T.Group();if(this.b.m){const m=new T.Mesh(this.b.geometry(),solid);m.castShadow=true;g.add(m)}const x=new T.Matrix4();this.l.forEach((L,i)=>{if(!L.length)return;const m=new T.InstancedMesh(ball,MB[i],L.length);L.forEach(([a,b,c,r],j)=>m.setMatrixAt(j,x.makeScale(r,r,r).setPosition(a,b,c)));m.computeBoundingSphere();g.add(m)});return g}
}
const PR=[[.34,1.22],[.62,1.30],[.80,1.32],[2.5,1.32],[2.75,1.31],[2.95,1.27]],pl=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0])return t[i-1][1]+(t[i][1]-t[i-1][1])*(x-t[i-1][0])/(t[i][0]-t[i-1][0]);return t[t.length-1][1]};
// dress a trolley (js/beacon/trolley.js) the way the two of 2026 were (the user, 31 Dec): strings of red and green lights; since 1 Jan also a wrap, js/wrap.js
export function holidayTrolley(t){if(t.noel)return t.noel;/* a trolley the lights do not fit stays as it is */if(t.parts.some(p=>!CAR[p.type]?.k||!CAR[p.type].R_))return t.noel={set(){}};const all=[];const n=t.parts.length;t.parts.forEach((p,i)=>{const S=CAR[p.type],per=S.mid?3:2,k=i%per,cab=!(S.mid&&k==1),front=i==0,back=i==n-1,L=cab?S.L:S.mid,h=L/2,K=d=>cab?pl(S.k,d):1,P=(g,d,y,o)=>[g*(pl(PR,y)*K(d)+o),y,d-h],F0=cab?S.plan[0][1]:0,D=new Decor(),G=new T.Group();
    for(const g of[1,-1]){const doors=(cab?g>0?S.Rd:S.Ld:[]).map(q=>({a:q.a-.03,b:q.b+.03}));
      // along the eaves, along the skirt, and up both sides of every door
      for(let d=F0+.25,j=0;d<L;d+=.30,j++){D.bulb(P(g,d,2.90,.035),j%2,.034);if(!doors.some(q=>d>q.a&&d<q.b)&&!(cab&&d>S.notch[0]-.1&&d<S.notch[1]+.1))D.bulb(P(g,d,.52,.035),j%2,.032)}for(const q of doors)for(let y=.6,j=0;y<2.7;y+=.30,j++)for(const e of[q.a-.03,q.b+.03])D.bulb(P(g,e,y,.03),j%2,.028)}
    // and all the way round the two ends of the train
    if(cab&&(front||back||k==0||k==per-1)){const X=p.type==7?1.02:.92,F=(x,y,o=.035)=>[x,y,frontAt(p.type,x,y)-h-o];for(let j=0;j<=14;j++){const x=-X+2*X*j/14;D.bulb(F(x,2.92),j%2,.034);D.bulb(F(x,.66),j%2,.032)}for(const g of[1,-1])for(let y=.85,j=0;y<2.9;y+=.26,j++)D.bulb(F(g*(X+.07),y),j%2,.034)}
    G.add(D.mesh());if(p.type<9)G.add(wrap(S,L,F0,cab,P,p.at,!!p.flip));p.o.add(G);all.push(G)});
  let on=true;return t.noel={set(v){if(v==on)return;on=v;for(const g of all)g.visible=v}}}
// the cab: a string of lights across the top of the windshield . Origin = the operator's eyes
export function holidayCab(g,on){if(!on&&!g.userData.noel)return;if(!g.userData.noel){const D=new Decor(),n=6,P=Array.from({length:n+1},(_,i)=>[-1.05+2.2*i/n,.47,-.92]);D.string(P,{sag:.07,step:.10,green:false});for(const L of D.l)for(const b of L)b[3]=.0085;const m=D.mesh();m.traverse(o=>{o.castShadow=false});g.add(m);g.userData.noel=m}g.userData.noel.visible=on}
// ---------------------------------------------------------------- places
// spots: [{s, build(D)}] ; each is made the first winter you come near it, and only shown close by
export function places(scene,spots,far=420){const live=new Map();return{update(s){twinkle(performance.now()/1000);const near=SNOW.on?spots.filter(q=>Math.abs(q.s-s)<far+(q.r||0)):[];for(const[q,g]of live)g.visible=near.includes(q);let made=0;for(const q of near)if(!live.has(q)&&made++<1){const D=new Decor();q.build(D);const g=D.mesh();scene.add(g);live.set(q,g)}},get n(){return live.size},all(){for(const q of spots)if(!live.has(q)){const D=new Decor();q.build(D);const g=D.mesh();g.visible=false;scene.add(g);live.set(q,g)}}}}
// a platform: loops of lights over the edge, wreaths from the loops, trees at the back. at(s,l,y), yaw(s), d = side, e = edge, w = depth, f = floor height, a..b = along the track
export function platform(D,{at,yaw,d,e,w,f,a,b,y=2.45,poles=false,seed=1,trees=2}){const n=Math.max(2,Math.round((b-a)/5.2)),l=poles?e+w-.22:e+.75,pts=Array.from({length:n+1},(_,i)=>at(a+(b-a)*i/n,d*l,f+y));D.string(pts,{cord:poles?0:1.1,hang:(p,i)=>{if(i%3==1)D.wreath([p[0],p[1]-.42,p[2]],yaw(a+(b-a)*i/n)+(d>0?-Math.PI/2:Math.PI/2),.24)}});
  if(poles)pts.forEach((p,i)=>D.b.bar([p[0],p[1]-y,p[2]],[p[0],p[1]+.08,p[2]],.035,[.03,.09,.05],6));
  for(let i=0;i<trees;i++){const s=a+(b-a)*(trees==1?.5:.16+.68*i/(trees-1));D.tree(at(s,d*(e+w-(poles?.62:.95)),f),yaw(s)+i,poles?1.55:2.25,seed*7+i)}return D}
