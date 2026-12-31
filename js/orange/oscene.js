import{earthMat}from'../earth.js';import{weeds}from'../weeds.js';import{closeUp}from'../closeup.js';import{buildSights,keep}from'./osights.js';import{scrub}from'./oopen.js';import*as T from'three';import{Builder,M,rng,loft}from'../geo.js';import{buildBuildings,buildLandmarks,buildTrees,buildWater}from'../city.js';import{surface,fbm}from'../textures.js';import{rest,calmly}from'../rest.js';import{pairs,flat,lay,groundMap,roadwork,railways,fencing,parkedCars,helpers,Pieces,POWER,trackPiece}from'../outdoor.js';import{PHONE}from'../phone.js';import{crossover,ORANGE_X}from'../switchwork.js';
import{GROUND,PORTAL,OUT0,OUT1,OUT2,LAST,END,MYSTIC,FLY,PLAT,inside}from'./otrack.js';import{outline,humps,buildSouth,Traffic,highwayLanes,pikeLanes,carGeometry,PAINT}from'./osouth.js';
// Everything outdoors along the Orange Line: the Mystic and its bridge, I-93 overhead, the yards, the flyover at Sullivan, and the city around it all.
export{helpers,Pieces,POWER,trackPiece};
export async function buildOutside({track,d,w,b,mats,U,pieces}){
  const G=new T.Group(),{at,abs}=helpers(track),sep=s=>track.sep(s),lamps=[],con=new Builder(),iron=new Builder(),asp=new Builder(),pnt=new Builder(),grs=new Builder(),stone=new Builder(),pav=new Builder(),gravel=new Builder(),brk=new Builder();
  // ---- ground, with holes where the line runs below it; the rivers are left out by a small map of where the water is
  const hole=(a,b,R,L)=>{const p=[],q=[];for(let s=a;s<=b+.1;s+=(b-a)/Math.ceil((b-a)/9)){const u=track.point(s,R(s)),v=track.point(s,-sep(s)-L(s));p.push(new T.Vector2(u[0],u[2]));q.unshift(new T.Vector2(v[0],v[2]))}return[...p,...q]};
  const CUT=[4236,PORTAL],R=[[-7000,-7600],[7000,-7600],[7000,6000],[-7000,6000]].map(q=>new T.Vector2(...q));
  const X0=-2800,Z0=-6000,XW=5600,ZW=4500,mk=document.createElement('canvas');mk.width=2048;mk.height=1646;{const g=mk.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,1646);g.fillStyle='#fff';for(const r of d.water){g.beginPath();for(let i=0;i<r.length;i+=2)g.lineTo((r[i]-X0)/XW*2048,(r[i+1]-Z0)/ZW*1646);g.fill()}}
  const mt=new T.CanvasTexture(mk);mt.flipY=false;const gm=earthMat(mats.ground,{green:.30,wet:{tex:mt,x:X0,z:Z0,w:XW,h:ZW}}),bank=earthMat(mats.ground,{green:.6}),vrg=new Builder(),low=new Builder();
  // the other railways lie on stones of their own, clear of the ground
  // (in the open cuts at the south end they lie as deep as we do; the map knows how deep)
  const deepCut=(x,z)=>{for(let s=7640;s<END+260;s+=20){const f=track.frame(Math.min(s,END-14));if((f.x-x)**2+(f.z-z)**2<(s>END?300**2:60**2))return true}return false};
  // (tunnel gates of the map at street level would hang over the cuts, which have their own)
  d.portals=(d.portals||[]).filter(q=>!deepCut(q[0],q[1]));
  for(const r of d.rails)for(let i=3;i<r.length;i+=3)if(r[i]>GROUND-1.6||!deepCut(r[i-2],r[i-1]))r[i]=Math.max(r[i],GROUND+.66);
  // those that end at the mouth of a tunnel run on into the dark
  {const ends={},K=(x,z)=>Math.round(x/1.5)+','+Math.round(z/1.5);for(const r of d.rails)for(let i=1;i<r.length;i+=3)ends[K(r[i],r[i+1])]=(ends[K(r[i],r[i+1])]||0)+1;
   for(const r of d.rails){const n=r.length;if(n<7)continue;for(const[e,o]of[[1,4],[n-3,n-6]]){const x=r[e],z=r[e+1];if(ends[K(x,z)]>1||r[e+2]>GROUND-1.6||!deepCut(x,z))continue;const l=Math.hypot(x-r[o],z-r[o+1])||1;r[e]+=(x-r[o])/l*.6;r[e+1]+=(z-r[o+1])/l*.6}}}
  // past Sullivan's outer columns the nearest one keeps its distance
  for(const r of d.rails)for(let i=1;i<r.length;i+=3)for(let s=2540;s<2790;s+=4){const f=track.frame(s),x=r[i]-f.x,z=r[i+1]-f.z,a=x*f.tx+z*f.tz,l=x*f.rx+z*f.rz;if(Math.abs(a)<=2&&l>2.5&&l<5.3){r[i]+=f.rx*(5.3-l);r[i+1]+=f.rz*(5.3-l);break}}
  G.add(flat(R,[pairs(w.river),hole(CUT[0],PORTAL,()=>4.6,()=>4.6),outline(track,0),outline(track,1)],GROUND,gm));
  // banks of broken stone
  for(const ring of[...d.water.map(pairs),pairs(w.river)]){const A=T.ShapeUtils.area(ring),big=Math.abs(A)>2e4;if(!big&&ring.length>300)continue;for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],l=a.distanceTo(c);if(l<.5||l>170)continue;const k=(A>0?1:-1)/l,nx=-(c.y-a.y)*k,nz=(c.x-a.x)*k/* into the water */,o=big?4.2:2,P=(q,t,y)=>[q.x+nx*t,y,q.y+nz*t],q=[P(a,-o,GROUND+.12),P(c,-o,GROUND+.12),P(c,o,-1.1),P(a,o,-1.1)],uv=[0,0,l*.3,0,l*.3,2.6,0,2.6],h=[.62,.58,.5];A>0?stone.quad(q[1],q[0],q[3],q[2],uv,h):stone.quad(...q,uv,h)}}
  humps(d,track);await rest();
  for(const f of d.flat)lay(f[0]?asp:grs,pairs(f.slice(1)),GROUND+(f[0]?.13:.10),f[0]?[1.5,1.5,1.5]:[1,1,1]);for(const p of w.parks)lay(grs,pairs(p),GROUND+.1);
  // ---- roads: on the ground, and the highways on their columns
  const{mark,clear}=groundMap(d);for(let s=0;s<4500;s+=2)for(const l of[0,-sep(s),...(s<4200?[-sep(s)-4.2]:[])]){const p=track.point(s,l);mark(p[0],p[2],2.9,2)}
  await calmly(roadwork(d,{asp,pnt,pav,con},clear));
  await rest();
  const shapes=[...d.own.filter(keep),...d.red.map(i=>b[i])];await rest();const town=buildBuildings(shapes,U);G.add(town);await rest();{/* everything near the line in depth */const gx=new Map();for(let s=0;s<4460;s+=8){const p=track.point(s,-sep(s)/2,0),k=Math.floor(p[0]/90)+','+Math.floor(p[2]/90);(gx.get(k)||gx.set(k,[]).get(k)).push(p)}for(let s=9270;s<9960;s+=8){const p=track.point(s,-sep(s)/2,0),k=Math.floor(p[0]/90)+','+Math.floor(p[2]/90);(gx.get(k)||gx.set(k,[]).get(k)).push(p)}const near=(x,z)=>{let b=1e9;const i=Math.floor(x/90),j=Math.floor(z/90);for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++)for(const p of gx.get(u+','+v)||[])b=Math.min(b,(p[0]-x)**2+(p[2]-z)**2);return Math.sqrt(b)};G.add(closeUp({list:shapes,near,street:(x,z)=>!clear(x,z,1)&&clear(x,z,2),mats,U}))}await rest();const wetP=d.water.map(q=>{const o=[];for(let i=0;i<q.length;i+=2)o.push([q[i],q[i+1]]);return o}),wet=(x,z)=>wetP.some(p=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}),trees=buildTrees([...d.trees,...scrub(track,clear,wet,s=>[5.2+Math.max(0,track.height(s)-GROUND-.4)*1.55,-sep(s)-(s>1143&&s<4171?s<1600?8.2:4.3:0)-5-Math.max(0,track.height(s)-GROUND-.4)*1.55]),...w.trees.filter((_,i)=>i%2==0)]);G.add(trees);G.add(buildLandmarks(mats));await rest();
  {const q=buildSights({track,d,mats,U,clear,pieces});G.userData.lamps=q.userData.lamps||[];G.add(q)}await rest();
  // ---- the other railways: the yard, the test track, commuter rail
  /* where one runs into our own track, or into a tunnel, it does not end */const into=(x,z)=>{for(let s=4;s<END+24;s+=6){const f=track.frame(s),dx=x-f.x,dz=z-f.z;if(Math.abs(dx*f.tx+dz*f.tz)<4){const l=dx*f.rx+dz*f.rz;if(Math.min(Math.abs(l),Math.abs(l+sep(s)))<2.9||s>7640&&Math.abs(l)<48)return true}}return false};
  G.add(await calmly(railways(d,{con,iron,vrg,pnt},mats,into)));await rest();
  // ---- our own track, a piece at a time
  const sb=()=>0,nb=s=>-sep(s);for(let s=0;s<PORTAL;s+=120)pieces.add(trackPiece(track,mats,s,Math.min(PORTAL,s+120),[{lat:sb,third:'sb'},{lat:nb,third:'nb'}]),s,s+120,900);
  for(const x of ORANGE_X)if(inside((x[0]+x[1])/2)<=0)pieces.add(crossover(track,{...mats,box:mats.paint},x),x[0],x[1],600);
  // ---- banks of earth under the line where it stands above the ground
  const third=s=>s>1143&&s<4171?s<1600?8.2:4.3:0,earth=(A,B)=>{for(let a=A;a<B-1;a+=40){const b=Math.min(B,a+40);loft(track.height((a+b)/2)-GROUND>1.6?vrg:low,track,s=>{const h=track.height(s)-GROUND-.42,k=Math.max(.05,h)*1.55,y=GROUND-track.height(s)-.02,L=-sep(s)-third(s)-3.4;return[[3.3+k,y],[3.3,-.45],[2.4,-.50],[L+.9,-.50],[L,-.45],[L-k,y]].reverse()},a,b,6,{uv:.12})}};earth(0,MYSTIC[0]);earth(MYSTIC[1],FLY[0]);earth(FLY[1],CUT[0]);
  const F0=s=>[3.6,-sep(s)-third(s)-3.8];
  // ---- the bridge over the Mystic: low concrete beams on broad piers, with room for a third track
  const deck=(a,b,D,L,o={})=>{
    loft(con,track,s=>[[2.75,-.5],[2.75,.55],[3.05,.55],[3.05,-D],[2.2,-D-(o.beam||.9)],[L(s)+.85,-D-(o.beam||.9)],[L(s),-D],[L(s),.55],[L(s)+.3,.55],[L(s)+.3,-.5]],a,b,5,{uv:.25,col:[.95,.90,.80]});loft(con,track,s=>[[L(s)+.3,-.46],[2.75,-.46]],a,b,5,{uv:.25,col:[.7,.67,.6]});
    for(const y of[.80,1.15])for(const l of[()=>2.9,s=>L(s)+.15])iron.sweep(track,[[-.03,y-.03],[-.03,y+.03],[.03,y+.03],[.03,y-.03],[-.03,y-.03]],a,b,6,{lat:l,col:[2.2,2.2,2.2]});for(let s=a;s<=b;s+=2.7)for(const l of[2.9,L(s)+.15])iron.box(.05,.65,.05,at(s,l,.86),[2.2,2.2,2.2])};
  deck(...MYSTIC,1.0,s=>-sep(s)-11.0,{beam:1.4});
  for(let s=MYSTIC[0]+1;s<=MYSTIC[1]+1;s+=33.6){const L=-sep(s)-11,c=(3+L)/2,h=track.height(s);con.box(2.1,1.2,Math.abs(L)+2.2,at(s,c,-3.0,0).multiply(M(0,0,0,Math.PI/2)),[.95,.9,.8]);for(const e of[-1,1]){const g=new T.CylinderGeometry(2.6,1.25,3.0,4,1);con.add(g,abs(s,c+e*4.4,h-5.1,.785),[.88,.82,.72]);con.box(2.0,h-5.6,2.3,abs(s,c+e*4.4,(h-6.6)/2-.3),[.86,.80,.70]);con.box(3.6,1.4,4.6,abs(s,c+e*4.4,.15),[.62,.56,.46])}}
  // ---- the flyover south of Sullivan: a slim deck on single columns
  deck(FLY[0],FLY[1],.55,s=>-sep(s)-3.05,{beam:1.0});for(let s=FLY[0]+22;s<FLY[1]-12;s+=24.5){const h=track.height(s),c=-sep(s)/2;if(h-GROUND<3.2)continue;con.box(sep(s)+4.6,.9,1.6,at(s,c,-1.95),[.95,.9,.8]);con.add(new T.CylinderGeometry(.85,.95,h-GROUND-1.6,20),abs(s,c,(h+GROUND)/2-1.2),[.9,.84,.74])}
  // retaining walls where it climbs
  for(const[a,b]of[[FLY[0],FLY[0]+60],[FLY[1]-90,FLY[1]]])for(const l of[()=>2.7,s=>-sep(s)-2.7])for(const f of[0,1])loft(con,track,s=>{const q=[[l(s),GROUND-track.height(s)-.3],[l(s),-.4]];return f?q.reverse():q},a,b,6,{uv:.25,col:[.8,.76,.68]});
  // ---- down into the ground, and the open cut before Back Bay
  const wallCut=(a,b,L,top=1.05)=>{for(const g of[1,-1]){const l=s=>g>0?3.6:-sep(s)-L(s);loft(con,track,s=>{const T_=GROUND-track.height(s)+top,q=[[l(s),-.6,.55],[l(s),.6,.8],[l(s),T_],[l(s)+g*.45,T_],[l(s)+g*.45,GROUND-track.height(s)-.1]];return g>0?q:q.reverse()},a,b,4,{uv:.25,col:[.86,.82,.74]});loft(pav,track,s=>{const y=GROUND-track.height(s)+.05,q=[[l(s)+g*.45,y],[l(s)+g*2.2,y]];return g>0?q:q.reverse()},a,b,6,{uv:.25});for(let s=a+3;s<b;s+=6)con.box(.16,GROUND-track.height(s)+top+.6,.5,at(s,l(s)-g*.06,(GROUND-track.height(s)+top-.6)/2),[.7,.66,.6])}{const P=(s,l)=>track.point(s,l,-.56),W=p=>[p[0]*.45,p[2]*.45];for(let s=a;s<b;s+=6){const e=Math.min(b,s+6),q=[P(s,-sep(s)-L(s)-.1),P(s,3.7),P(e,3.7),P(e,-sep(e)-L(e)-.1)];gravel.quad(...q,q.flatMap(W),[.8,.77,.72])}}};
  wallCut(CUT[0],PORTAL,()=>3.6);
  const face=(s,L,R,dir)=>{const y=track.height(s),t=GROUND+1.3-y,sh=new T.Shape([[R,-.9],[R,t],[L,t],[L,-.9]].map(q=>new T.Vector2(...q))),w=sep(s);sh.holes.push(new T.Path([[2.08,-.8],[2.08,4.35],[-w-2.08,4.35],[-w-2.08,-.8]].map(q=>new T.Vector2(...q))));const g=new T.ShapeGeometry(sh);if(dir)g.rotateY(Math.PI),g.scale(-1,1,1);const m=new T.Mesh(g,Object.assign(mats.concrete.clone(),{vertexColors:false,side:T.DoubleSide}));m.applyMatrix4(at(s,0,0));m.receiveShadow=true;G.add(m)};face(PORTAL-.05,-sep(PORTAL)-6,6,0);
  // ---- the cut beside the Turnpike, and the Southwest Corridor at Massachusetts Avenue
  const south=buildSouth({track,mats,G,at,abs,pieces,trackPiece,B:{con,iron,asp,pnt,grs,pav,gravel,brick:brk}});G.add(buildTrees(south.park));await rest();
  // the lid over Back Bay, and the station on top of it: a long brick hall with arches
  {const s=8262,c=-8;brk.box(30,13,96,abs(s,c,GROUND+6.5),[.80,.56,.46]);for(let k=-42;k<=42;k+=12)for(const e of[-1,1])iron.box(.3,8,7,abs(s-k,c+e*15,GROUND+4.6),[4,5,6]);con.box(32,.8,98,abs(s,c,GROUND+13.3),[.9,.86,.8])}
  // ---- fences along the right of way, poles and the third rail's warning
  const fences=fencing(track,clear,G),{strip}=fences;
  const toe=s=>Math.max(0,track.height(s)-GROUND-.4)*1.55;for(const[a,b]of[[0,MYSTIC[0]-25],[MYSTIC[1]+20,1650],[1840,2560],[2760,FLY[0]+30],[FLY[1]-40,3915],[4075,CUT[0]]]){if(a>1200)strip(a,b,s=>5.2+toe(s));strip(a,b,s=>-sep(s)-third(s)-(s<1140?6:5)-toe(s))}strip(820,MYSTIC[0]-25,s=>5.2+toe(s));fences.done();
  // weeds: thick along the fences and the foot of the bank, thin between the tracks
  {const r=rng(404),L=[],put=(s,l,z)=>{const f=track.frame(s),x=f.x+f.rx*l,y=f.z+f.rz*l;if(clear(x,y,1)&&!wet(x,y))L.push([x,GROUND,y,z])};for(let s=5;s<4190;s+=PHONE?1.4:.34){if(s>MYSTIC[0]-20&&s<MYSTIC[1]+15||s>FLY[0]+40&&s<FLY[1]-40)continue;const t=toe(s);for(const g of[1,-1]){const e=g>0?4.6+t:-sep(s)-third(s)-4.9-t;if(r()<.8)put(s+r(),e+g*(r()*r()*8-.3),.20+.42*r()*r()+.10);if(r()<.34)put(s+r(),e+g*(3+r()*24),.22+.5*r()*r());if(r()<.62)put(s+r(),g>0?3.25+t+r()*1.9:-sep(s)-third(s)-3.5-t-r()*1.6,.12+.30*r()*r()+.08*r());if(r()<.10)put(s,-sep(s)/2+(r()-.5)*Math.max(.4,sep(s)-3.6),.16+.16*r())}}const W_=weeds(L);G.add(W_);G.userData.weeds=W_}
  parkedCars(d,G);
  G.add(brk.mesh(mats.brick),con.mesh(mats.concrete),iron.mesh(mats.iron),asp.mesh(mats.asphalt),pnt.mesh(mats.paint,false),grs.mesh(earthMat(mats.ground,{green:1.05}),false),vrg.mesh(bank,false),low.mesh(earthMat(mats.ground,{green:.16}),false),stone.mesh(mats.granite,false),gravel.mesh(mats.ballast,false),pav.mesh(mats.paving,false));
  // ---- water: the Mystic is a mirror; everything else is plain
  const mystic=d.water.slice().sort((a,b)=>Math.abs(T.ShapeUtils.area(pairs(b)))-Math.abs(T.ShapeUtils.area(pairs(a)))),water=buildWater({river:mystic[1]},U,512);{const o=new Builder();for(const r of mystic.slice(0,2))lay(o,pairs(r),0);const g=new T.BufferGeometry(),P=[];for(let i=0;i<o.p.length;i+=3)P.push(o.p[i],-o.p[i+2],0);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(o.i);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));water.geometry=g}
  const pond=new Builder();for(const r of mystic.slice(2))lay(pond,pairs(r),.1);lay(pond,pairs(w.river),0);G.add(pond.mesh(new T.MeshStandardMaterial({color:0x2a4048,roughness:.18,metalness:.25,vertexColors:true}),false));
  const nr=(x,z)=>x>-900&&x<1500&&z>-5300&&z<-900,cars=new Traffic(highwayLanes(d.roads,nr)),pike=new Traffic(pikeLanes(track));G.add(cars.g,pike.g);
  return{group:G,water,trees,town,lamps,F0,cars,pike}}
