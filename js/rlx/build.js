import*as T from'three';import{Builder,M,rng,loft}from'../geo.js';import{Track}from'../track.js';import{buildBuildings,buildTrees,GROUND,RLX}from'../city.js';import{closeUp}from'../closeup.js';import{weeds}from'../weeds.js';import{earthMat}from'../earth.js';import{PHONE}from'../phone.js';import{lampSee}from'../lamplight.js';
import{pairs,flat,lay,groundMap,roadwork,railways,fencing,parkedCars,helpers,trackPiece,Traffic,highwayLanes}from'../outdoor.js';import{houseMats}from'../beacon/houses.js';import{preheat,ovenJobs}from'../textures.js';import{houses}from'./houses.js';import{jfk}from'./jfk.js';
// South of Andrew: out of the tunnel beside Dorchester Avenue, over Columbia Junction, where the Braintree branch dives under its sister, and into JFK/UMass.
// Written as a generator: every yield is a chance for the game to draw a picture; whatever is yielded as an object is added to the scene.
export const MOUTH=13568,S0=13540,RAMP=13678,END=15200;
export function*build({track,mats,U,d}){
  const{at,abs}=helpers(track),sep=s=>track.sep(s),r=rng(1378),V2=(x,z)=>new T.Vector2(x,z),lamps=[];
  // ---- where a point lies: metres along the line and to the side of it
  const cell=new Map();for(let s=13200;s<END;s+=4){const f=track.frame(s);f.s=s;const k=Math.floor(f.x/60)+','+Math.floor(f.z/60);(cell.get(k)||cell.set(k,[]).get(k)).push(f)}
  const loc=(x,z,R=5)=>{const i=Math.floor(x/60),j=Math.floor(z/60);let b=1e12,q=null;for(let a=i-R;a<=i+R;a++)for(let c=j-R;c<=j+R;c++)for(const f of cell.get(a+','+c)||[]){const e=(f.x-x)**2+(f.z-z)**2;if(e<b){b=e;q=f}}return q?[q.s+(x-q.x)*q.tx+(z-q.z)*q.tz,(x-q.x)*q.rx+(z-q.z)*q.rz]:[0,999]};yield;
  // ---- the southbound Braintree track as a line of its own: down, under the northbound Ashmont track, and up again
  const B0=[];{const p=[];for(let i=0;i<d.br.length;i+=3)p.push([d.br[i],d.br[i+1]]);let u=0,next=0;for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);while(next<=u+l){const t=(next-u)/l;B0.push(p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t);next+=4}u+=l}}
  const br=new Track(B0,4),dip=[[0,2.9],[64,2.9],[82,2.45],[182,-1.95],[200,-2.3],[262,-2.3],[282,-1.9],[374,2.4],[394,2.9],[2000,2.9]];br.sep=()=>0;br.height=u=>{let i=0;while(i<dip.length-2&&u>dip[i+1][0])i++;const[a,A]=dip[i],[b,B]=dip[i+1];return A+(B-A)*Math.max(0,Math.min(1,(u-a)/(b-a)))};
  const DOWN=[76,384],bl=[];for(let u=0;u<br.len-6;u+=4){const p=br.point(Math.max(6,u));bl.push(loc(p[0],p[2]))}const brAt=s=>{let b=0;for(let i=1;i<bl.length;i++)if(Math.abs(bl[i][0]-s)<Math.abs(bl[b][0]-s))b=i;return bl[b][1]},uOf=s=>{let b=0;for(let i=1;i<bl.length;i++)if(Math.abs(bl[i][0]-s)<Math.abs(bl[b][0]-s))b=i;return b*4};yield;
  // where the northbound track crosses over it, the trench has a lid
  let L0=1e9,L1=0;for(let i=0;i<bl.length;i++){const[s,l]=bl[i];if(i*4<DOWN[0]+60||i*4>DOWN[1])continue;if(Math.abs(l+sep(s))<5.6){L0=Math.min(L0,i*4);L1=Math.max(L1,i*4)}}L0=Math.max(190,L0);L1=Math.min(276,L1);
  // the other lines that pass the station, as metres to the side
  const sideOf=(kind,lo,hi)=>{const o=[];for(const q of d.rails)if(q[0]==kind)for(let i=1;i+5<q.length;i+=3){const n=Math.ceil(Math.hypot(q[i+3]-q[i],q[i+4]-q[i+1])/6);for(let k=0;k<n;k++){const t=k/n,[s,l]=loc(q[i]+(q[i+3]-q[i])*t,q[i+1]+(q[i+4]-q[i+1])*t);if(s>14180&&s<14420&&l>lo&&l<hi)o.push([s,l])}}o.sort((a,b)=>a[0]-b[0]);return s=>{let i=0;while(i<o.length-2&&o[i+1][0]<s)i++;const[a,A]=o[i],[b,B]=o[i+1]||o[i],t=b>a?Math.max(0,Math.min(1,(s-a)/(b-a))):0;return A+(B-A)*t}};
  const nb2=sideOf(1,-29,-20.5),cr=sideOf(0,-39,-28.5);yield;
  // ---- what lies on the ground, in squares of 2 m
  const map=groundMap(d,[RLX[0][0],RLX[0][1],650,1000]),{mark,clear}=map;yield;
  for(let s=13380;s<END;s+=2)for(const l of[0,-sep(s)]){const p=track.point(s,l);mark(p[0],p[2],3,2)}for(let u=6;u<br.len-6;u+=2){const p=br.point(u);mark(p[0],p[2],3.4,2)}
  for(let s=14212;s<14394;s+=2)for(const[a,b]of[[4,-sep(s)-2],[brAt(s)+1,nb2(s)-1],[cr(s)+1,cr(s)-8]])for(let l=a;l>b;l-=2){const p=track.point(s,l);mark(p[0],p[2],2,2)}for(let s=14268;s<14320;s+=2)for(let l=12;l>-46;l-=2){const p=track.point(s,l);mark(p[0],p[2],2,2)}yield;
  const street=(x,z)=>!clear(x,z,1)&&clear(x,z,2),lineD=(x,z)=>{const q=loc(x,z,4);return q[1]>900?900:Math.min(Math.abs(q[1]),Math.abs(q[1]+20))};
  // ---- materials of the houses, painted a few rows at a time
  preheat();const H=houseMats(U);yield*ovenJobs();if(U.glass==H.glass)delete U.glass;const lit=H.glass;yield;
  const con=new Builder(),iron=new Builder(),asp=new Builder(),pnt=new Builder(),grs=new Builder(),pav=new Builder(),vrg=new Builder(),bal=new Builder(),wal=new Builder();
  // ---- the ground, with holes for the ramp and for the trench
  const ring=(tk,a,b,R,L,ds=6)=>{const p=[],q=[],n=Math.ceil((b-a)/ds);for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,u=tk.point(s,R(s)),v=tk.point(s,-L(s));p.push(V2(u[0],u[2]));q.unshift(V2(v[0],v[2]))}return[...p,...q]};
  const gm=earthMat(mats.ground,{green:.62,key:'rlx'}),bank=earthMat(mats.ground,{green:.8,key:'rlx'});
  yield flat(RLX.map(q=>V2(...q)),[ring(track,S0,RAMP,()=>2.5,s=>sep(s)+2.5),ring(br,DOWN[0],DOWN[1],()=>2.35,()=>2.35)],GROUND,gm);
  for(const f of d.flat)lay(f[0]?asp:grs,pairs(f.slice(1)),GROUND+(f[0]?.16:.12),[1,1,1]);yield;
  // ---- streets, highways, the other railways
  yield*roadwork(d,{asp,pnt,pav,con},clear);
  for(const q of d.rails)for(let i=3;i<q.length;i+=3)q[i]=Math.max(q[i],GROUND+.66);
  yield yield*railways(d,{con,iron,vrg,pnt},mats,(x,z)=>{const[s,l]=loc(x,z);return Math.min(Math.abs(l),Math.abs(l+sep(s)))<2.2||s>14150&&s<15190||s<13430});
  // ---- our own tracks, a piece at a time
  const bed=(tk,a,b,l)=>loft(bal,tk,s=>[[2.7,-.76,.6],[2.0,-.20,.85],[.6,-.21,.8],[0,-.24,.7],[-.6,-.21,.8],[-2.0,-.20,.85],[-2.7,-.76,.6]].map(q=>[q[0]+l(s),q[1],q[2]]).reverse(),a,b,4,{uv:.45,smooth:true,real:true}),zero=()=>0,nb=s=>-sep(s);
  for(let s=MOUTH-1;s<END-20;s+=100){const e=Math.min(END-20,s+100);yield trackPiece(track,mats,s,e,[{lat:zero,third:'rs'},{lat:nb,third:'rn'}],{bed:false});bed(track,s,e,zero);bed(track,s,e,nb);yield}
  for(let u=6;u<br.len-12;u+=100){const e=Math.min(br.len-12,u+100);yield trackPiece(br,mats,u,e,[{lat:zero}],{bed:false,seed:9});bed(br,u,e,zero);yield}
  // ---- the ramp: concrete floor and walls, the face of the tunnel, and the lid over its last metres
  const C=[.86,.82,.73],wallAt=(tk,a,b,l,g,y1,ds=5)=>{const h=s=>tk.height(s),t=.38*g;loft(wal,tk,s=>{const q=[[l(s),-1.0,.55],[l(s),Math.max(-.9,(GROUND-h(s)-.8)/2),.85],[l(s),y1(s)-h(s)]];return g>0?q:q.reverse()},a,b,ds,{uv:.22,col:C});loft(con,tk,s=>{const q=[[l(s)-.05*g,y1(s)-h(s)-.16],[l(s)-.05*g,y1(s)-h(s)+.10],[l(s)+t+.07*g,y1(s)-h(s)+.10],[l(s)+t+.07*g,y1(s)-h(s)-.16]];return g>0?q:q.reverse()},a,b,ds,{uv:.25,col:C.map(v=>v*1.12)});loft(con,tk,s=>{const q=[[l(s)+t,y1(s)-h(s)-.1],[l(s)+t,GROUND-h(s)-.5]];return g>0?q:q.reverse()},a,b,ds,{uv:.25,col:C})};
  {const top=()=>GROUND+.85;wallAt(track,MOUTH-.2,RAMP+3,()=>2.45,1,top);wallAt(track,MOUTH-.2,RAMP+3,s=>-sep(s)-2.45,-1,top);loft(bal,track,s=>[[2.5,-.60],[-sep(s)-2.5,-.60]].reverse(),MOUTH-1,RAMP+6,5,{uv:.4,col:[.62,.60,.56]});
    // joints and damp streaks in the walls
    for(let s=MOUTH+3;s<RAMP;s+=5.2)for(const g of[1,-1]){const l=g>0?2.44:-sep(s)-2.44,h=GROUND+.8-track.height(s)+.5;if(h>.4){wal.box(.03,h,.05,at(s,l,h/2-.5),[.30,.28,.25]);if(r()<.6){const w=.2+.5*r(),k=h*(.3+.5*r());wal.box(.012,k,w,at(s+1.3+r()*2,l,GROUND+.7-track.height(s)-k/2),[.42,.38,.32])}}}
    for(const g of[1,-1])for(let s=MOUTH+2;s<RAMP;s+=2.4){const l=g>0?2.66:-sep(s)-2.66;iron.box(.05,1.05,.05,abs(s,l,GROUND+1.45),[1.6,1.7,1.65])}for(const g of[1,-1])for(const y of[1.35,1.95])iron.sweep(track,[[-.025,-.025],[-.025,.025],[.025,.025],[.025,-.025],[-.025,-.025]],MOUTH+1,RAMP,5,{lat:s=>g>0?2.66:-sep(s)-2.66,y:s=>GROUND+y-track.height(s),col:[1.6,1.7,1.65]});
    const hw=sep(MOUTH)+4.3,mc=-sep(MOUTH)/2,hy=track.height(MOUTH);con.box(hw+7,1.55,.9,at(MOUTH+.1,mc,5.05),[1.0,.95,.85]);con.box(hw+7.4,.28,1.3,at(MOUTH+.15,mc,5.92),[1.1,1.05,.95]);for(const g of[1,-1])con.box(3.2,8,.9,at(MOUTH+.1,mc+g*(hw/2+1.6),1.2),[1.0,.95,.85]);
    const lid=(a,b)=>loft(con,track,s=>[[3,4.62],[-sep(s)-3,4.62]].reverse(),a,b,6,{uv:.25,col:[.62,.60,.55]});lid(S0-2,MOUTH);loft(bal,track,s=>[4.2,1.6,1.5,-1.5,-1.6,1.6-sep(s),1.5-sep(s),-1.5-sep(s),-1.6-sep(s),-4.2-sep(s)].map((l,i)=>[l,i==2||i==3||i==6||i==7?-.42:GROUND-.03-track.height(s)]).reverse(),RAMP-3,RAMP+5,2,{uv:.4,col:[.62,.60,.56]});for(let i=0;i<9;i++)con.box(.12,.04,1.8+r()*3,at(MOUTH+.57,mc-hw/2+1+i*(hw-2)/8,4.55),[.4,.38,.34]);
    // the two signals and the boards by the mouth
    pnt.box(1.2,.8,.05,at(MOUTH+.6,2.6+1.5,5.0,Math.PI),[.86,.85,.80])}yield;
  // ---- the trench of the Braintree track, its walls, its lid and the water that never leaves it
  {const top=()=>GROUND+.8,low=()=>GROUND+.22,near=u=>{const q=bl[Math.min(bl.length-1,Math.round(u/4))];return q[1]>-6.4||q[1]<-sep(q[0])+1&&q[1]>-sep(q[0])-6},cut=(g,a,b)=>{let s=a;while(s<b){const n=near(s);let e=s;while(e<b&&near(e)==n)e+=4;e=Math.min(b,e);wallAt(br,s,e,()=>2.3*g,g,n?low:top);if(!n)for(let u=s+1;u<e;u+=2.4)iron.box(.05,1.05,.05,helpers(br).abs(u,2.5*g,GROUND+1.4),[1.6,1.7,1.65]);s=e}};
    for(const g of[1,-1]){cut(g,DOWN[0],L0);cut(g,L0,L1);cut(g,L1,DOWN[1])}loft(bal,br,()=>[[2.35,-.60],[-2.35,-.60]].reverse(),DOWN[0]-4,DOWN[1]+4,5,{uv:.4,col:[.55,.53,.50]});
    loft(con,br,u=>[[2.75,GROUND+.05-br.height(u)],[-2.75,GROUND+.05-br.height(u)]].reverse(),L0,L1,5,{uv:.25,col:[.70,.67,.6]});loft(con,br,u=>[[-2.4,GROUND-.35-br.height(u)],[2.4,GROUND-.35-br.height(u)]].reverse(),L0,L1,5,{uv:.25,col:[.4,.38,.34]});for(const u of[L0,L1])con.box(5.6,.75,.5,helpers(br).abs(u,0,GROUND-.02),[.95,.9,.8])}yield;
  // ---- buildings: the big ones near the line, then the houses
  {const town=buildBuildings(d.own,U);yield town;yield;yield closeUp({list:d.own,near:lineD,street,mats,U,seed:93})}yield;
  const hs=houses({list:d.houses,near:lineD,street,ground:GROUND,mats:H}),tiles=[];for(;;){const q=hs.next();if(q.done)break;if(q.value){tiles.push(q.value);yield q.value}else yield}
  // ---- trees, scrub and weeds
  const T_=[];for(let i=0;i<d.trees.length;i+=2)if(clear(d.trees[i],d.trees[i+1],1))T_.push([d.trees[i],d.trees[i+1],.62+.5*r()]);for(let i=0;i<d.scrub.length;i+=2)if(clear(d.scrub[i],d.scrub[i+1],1))T_.push([d.scrub[i],d.scrub[i+1],.34+.25*r()]);
  const inn=[];for(const h of d.houses){let a=1e9,b=-1e9,c=1e9,e=-1e9;for(let i=2;i<h.length;i+=2){a=Math.min(a,h[i]);b=Math.max(b,h[i]);c=Math.min(c,h[i+1]);e=Math.max(e,h[i+1])}inn.push([a-2,b+2,c-2,e+2])}for(const h of d.own){let a=1e9,b=-1e9,c=1e9,e=-1e9;for(let i=3;i<h.length;i+=2){a=Math.min(a,h[i]);b=Math.max(b,h[i]);c=Math.min(c,h[i+1]);e=Math.max(e,h[i+1])}inn.push([a-2,b+2,c-2,e+2])}yield;
  const free=(x,z)=>clear(x,z,1)&&!inn.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);for(let s=13580;s<15150;s+=PHONE?14:4.6){for(const g of[1,-1])for(let k=0;k<2;k++){if(r()<.18)continue;const l=g>0?6+r()**1.4*30:-sep(s)-7-r()**1.2*56,p=track.point(s+r()*6,l);if(s>14185&&s<14400&&l>-44&&l<14)continue;if([[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(o=>free(p[0]+o[0],p[2]+o[1])))T_.push([p[0],p[2],.36+.62*r()**1.5+.16*r()])}if(s%4<2)yield}
  // back yards have a tree each
  for(let i=0;i<d.houses.length;i+=PHONE?6:2){const q=inn[i],x=q[r()<.5?0:1]+(r()-.5)*7,z=q[r()<.5?2:3]+(r()-.5)*7;if(free(x,z))T_.push([x,z,.42+.45*r()]);if(i%60==0)yield}
  // in blocks, so that only what is in sight is drawn
  {const g=buildTrees(T_),[leaf,trunk]=g.children,by=new Map(),m4=new T.Matrix4(),c=new T.Color(),G=new T.Group();yield;T_.forEach((q,i)=>{const k=Math.floor(q[0]/260)+','+Math.floor(q[1]/260);(by.get(k)||by.set(k,[]).get(k)).push(i)});for(const I of by.values()){for(const src of[leaf,trunk]){const m=new T.InstancedMesh(src.geometry,src.material,I.length);I.forEach((q,i)=>{src.getMatrixAt(q,m4);m.setMatrixAt(i,m4);if(src==leaf){src.getColorAt(q,c);m.setColorAt(i,c)}});m.castShadow=true;m.receiveShadow=src==leaf;if(src==leaf)m.customDepthMaterial=leaf.customDepthMaterial;m.computeBoundingSphere();G.add(m)}yield}G.winter=g.winter;yield G}
  const WL=[];{const put=(tk,s,l,z,y=GROUND)=>{const p=tk.point(s,l,0);if(clear(p[0],p[2],1))WL.push([p[0],y,p[2],z])};for(let s=13572;s<15150;s+=PHONE?1.6:.42)for(const g of[1,-1]){const e=g>0?3.4:-sep(s)-3.4;if(r()<.75)put(track,s+r(),e+g*r()*r()*8,.18+.45*r()*r()+.08);if(r()<.35)put(track,s+r(),e+g*(3+r()*28),.22+.5*r()*r());if(sep(s)>7&&r()<.5)put(track,s+r(),-3.2-r()*(sep(s)-6.4),.15+.3*r()*r())}}yield;const WG=weeds(WL);yield WG;
  // ---- fences, parked cars, traffic on the Southeast Expressway
  {const F=new T.Group(),f=fencing(track,(x,z,v)=>clear(x,z,v),F);f.strip(RAMP+8,14182,()=>4.6);f.strip(14400,15100,()=>4.6);yield;f.strip(RAMP+8,14182,s=>-sep(s)-4.6);f.strip(14400,15100,s=>-sep(s)-4.6);f.done();yield F}
  {const P=new T.Group();parkedCars(d,P);yield P}const cars=new Traffic(highwayLanes(d.roads,(x,z)=>x>1050&&x<2350&&z>3560&&z<5560));yield cars.g;
  // ---- street lamps along the streets near the line
  {const pole=new Builder(),head=new Builder();let n=0;for(const q of d.roads){if(q[0]<6.5||n>320)continue;let u=9;for(let i=2;i+5<q.length;i+=3){const x=q[i],z=q[i+1],dx=q[i+3]-x,dz=q[i+4]-z,l=Math.hypot(dx,dz),up=Math.max(q[i+2],q[i+5]);for(;u<l;u+=q[1]?42:31){const t=u/l,e=n%2?1:-1,px=x+dx*t,pz=z+dz*t,h=q[i+2]+(q[i+5]-q[i+2])*t,nx=-dz/l,nz=dx/l,o=q[0]/2+(q[1]?.1:1.0),X=px+nx*o*e,Z=pz+nz*o*e;if(up>.3!=!!(q[1]&&up>.3)||lineD(X,Z)>330||!q[1]&&!clear(X,Z,2))continue;n++;const y=GROUND+h+.2,ht=q[1]?9:7.4,a=Math.atan2(-nx*e,-nz*e);pole.add(new T.CylinderGeometry(.06,.11,ht,7),M(X,y+ht/2,Z),[.42,.43,.44]);pole.box(.07,.07,1.9,M(X-nx*e*.9,y+ht-.05,Z-nz*e*.9,a),[.42,.43,.44]);pole.box(.24,.12,.55,M(X-nx*e*1.8,y+ht-.03,Z-nz*e*1.8,a),[.35,.36,.37]);head.box(.18,.03,.42,M(X-nx*e*1.8,y+ht-.10,Z-nz*e*1.8,a),[1,.80,.52]);lamps.push([X-nx*e*1.8,y+ht-.15,Z-nz*e*1.8,q[1]?.8:1,ht-.35])}u-=l}yield}
    yield pole.mesh(mats.iron.clone(),true,true);const hm=new T.MeshBasicMaterial({vertexColors:true}),m=head.mesh(hm,false,false);m.onBeforeRender=()=>hm.color.setScalar(U.lit.value>.2?6:.8);yield m}
  // ---- the station
  for(const o of jfk({track,at,abs,sep,mats,U,H,brAt,nb2,cr,lamps,r})){if(o)yield o;else yield}
  for(const[b,m,c]of[[con,mats.concrete,true],[iron,mats.iron,true],[asp,mats.asphalt,false],[pnt,mats.paint,false],[grs,earthMat(mats.ground,{green:1.05,key:'rlx'}),false],[pav,mats.paving,false],[vrg,bank,false],[bal,mats.ballast,false],[wal,mats.concrete,true]]){if(b.i.length){const g=new T.Group();g.add(b.mesh(m,c));yield g}yield}
  const p=new T.Vector3();let wk=0;
  return{lamps,update(s,dt){const f=track.point(s,0,0);p.set(...f);cars.step(dt);if(--wk<0){wk=12;WG.userData.show(p);for(const t of tiles){const[x,z]=t.userData.tile,e=Math.hypot(x-p.x,z-p.z)-85;for(const m of t.children)m.visible=e<m.userData.far}}lit.emissiveIntensity=U.lit.value>.2?.85:.03;lampSee(p.x,p.z)}}}
