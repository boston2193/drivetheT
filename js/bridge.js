import{PHONE}from'./phone.js';import{glassHalls}from'./glasshall.js';import{powerRail}from'./thirdrail.js';import{archLit,lampsAt}from'./archlight.js';import{noPass,endGate}from'./gate.js';import{signTexture,plate,CARDINAL}from'./signs.js';import{SNOW}from'./snow.js';import{plowParts,plowTick,plowSpeed,PLOWCOL,PLOWLEN}from'./plow.js';
import * as T from 'three';
import{SPECS,carGeometry}from './roadcars.js';
import{Builder,M,rng,loft}from './geo.js';
import{SIGNS,speedSign}from './tunnel.js';import{IN,wo}from'./flip.js';
import{railTexture}from './textures.js';
import{BRIDGE0 as B0,BRIDGE1 as B1,PORTAL_W,PORTAL_E}from './track.js';
import{GROUND}from './city.js';
// Running rails, ties, third rail and ballast for both tracks.
export function buildTrack(track,mats,s0,s1){
  const G=new T.Group(),bal=new Builder(),steel=new Builder(),rust=new Builder(),wood=new Builder(),paint=new Builder(),c=s=>-track.sep(s)/2;
  bal.sweep(track,[[-4.6,-.5,.7],[-4.1,-.2,.8],[-3.2,-.17],[-.6,-.2,.75],[0,-.24,.7],[.6,-.2,.75],[3.2,-.17],[4.1,-.2,.8],[4.6,-.5,.7]],s0,s1,3,{lat:c,uv:.45,smooth:true});
  for(const lt of[()=>0,s=>-track.sep(s)]){
    for(const r of[-.7525,.7525]){
      rust.sweep(track,[[r-.07,-.17],[r-.065,-.155],[r-.012,-.13],[r-.012,-.04],[r-.034,-.03],[r-.034,-.004]],s0,s1,3,{lat:lt});rust.sweep(track,[[r+.034,-.004],[r+.034,-.03],[r+.012,-.04],[r+.012,-.13],[r+.065,-.155],[r+.07,-.17]],s0,s1,3,{lat:lt});
      steel.sweep(track,[[r-.034,-.004],[r-.026,0],[r+.026,0],[r+.034,-.004]],s0,s1,3,{lat:lt,smooth:true});
    }
  }
  const r=rng(8);
  for(let s=s0;s<s1;s+=.61){const y=track.yaw(s),g=Math.atan(track.frame(s).grade);for(const lt of[0,-track.sep(s)]){const k=.75+.5*r(),long=Math.round(s/.61)%5==0;const p=track.point(s,lt+(long?(lt?-.2:.2):0),-.245);wood.box(long?3:2.55,.17,.23,M(p[0],p[1],p[2],y+(r()-.5)*.01,g),[k,k*.97,k*.93],.5);
      if(s<B1+300)for(const q of[-.7525,.7525]){const a=track.point(s,lt+q,-.152);rust.box(.34,.02,.17,M(a[0],a[1],a[2],y,g),[.8,.8,.8])}
      }}
  for(const[lt,sg]of[[()=>0,1],[s=>-track.sep(s),-1]])powerRail(track,{ru:rust,st:steel,pa:paint},(s,l,h)=>{const p=track.point(s,l,h);return M(p[0],p[1],p[2],track.yaw(s),Math.atan(track.frame(s).grade))},s0,s1,sg,{lat:lt,sun:.85});
  G.add(bal.mesh(mats.ballast,false),steel.mesh(mats.steel,false),rust.mesh(mats.rust,false),wood.mesh(mats.wood,false),paint.mesh(mats.paint,false));return G;
}
function stripGeo(track,lat,y0,y1,s0,s1,per){const P=[],N=[],U=[],I=[],n=Math.ceil((s1-s0)/3);for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,f=track.frame(s),l=lat(s);for(const y of[y0,y1]){P.push(f.x+f.rx*l,f.y+y,f.z+f.rz*l);N.push(f.rx,0,f.rz);U.push((s-s0)/per,y==y0?0:1)}if(i<n){const a=i*2;I.push(a,a+2,a+3,a,a+3,a+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
// Where the road deck comes down to street level (Cambridge end), and the ramps down to Charles Circle (Boston end).
export const deckStart=track=>{let s=B0-60;while(track.height(s)>GROUND+.78)s-=1;return s};
const R0=B1+5.9,R1=B1+118,rampY=(track,s)=>{const t=Math.min(1,Math.max(0,(s-R0)/(R1-R0))),e=t*t*(3-2*t),a=track.height(R0)-.42;return a+(GROUND+.34-a)*(.35*t+.65*e)};
// Lookout bays: at these piers the sidewalk steps out over the river. BAY = half length, OUT = how far.
const PIER=i=>B0+i*(B1-B0)/11,BAYS=[1,3,4,7,8,10].map(PIER),BAY=3.6,OUT=2.1;
export const BRIDGE_LAMPS=[],TOWERS=[];/* where the floodlights on the granite towers stand */
export function buildBridge(track,mats,U){
  const G=new T.Group(),c=s=>-track.sep(s)/2,A0=deckStart(track),A1=B1+6;
  const con=new Builder(),asp=new Builder(),pav=new Builder(),irn=new Builder(),och=new Builder(),gir=new Builder(),gra=new Builder(),pnt=new Builder(),stl=new Builder();
  const RY=-.42,CURB=4.72,ROAD=11.9,WALK=15.5,o={lat:c};
  const at=(s,l,y,ry=0)=>{const p=track.point(s,c(s)+l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry)};
  const bpost=new T.BoxGeometry(.3,1.1,.34);bpost.translate(0,.53,0);
  for(const g of[1,-1]){
    const m=p=>g>0?p:p.map(([a,b,s])=>[-a,b,s]).reverse();
    // the gutter between the stones and the curb: without it you look straight through the bridge at the river
    con.sweep(track,m([[4.05,-.36,.55],[CURB,-.34,.5]]),A0,A1,3,o);
    con.sweep(track,m([[CURB-.02,-.5],[CURB-.02,.16],[CURB+.34,.16],[CURB+.38,RY]]),A0,A1,3,o);
    asp.sweep(track,m([[CURB+.36,RY,.7],[CURB+1.2,RY],[ROAD-.6,RY],[ROAD,RY-.02,.7]]),A0,A1,3,{...o,uv:.22});
    con.sweep(track,m([[ROAD,RY],[ROAD+.03,.06],[ROAD+.34,.06],[ROAD+.36,-.2]]),A0,A1,3,o);
    pav.sweep(track,m([[ROAD+.35,-.2],[WALK,-.17]]),A0,A1,3,{...o,uv:.25});
    con.sweep(track,m([[WALK,-.17],[WALK,-.02],[WALK+.42,-.02],[WALK+.48,-.5],[WALK+.3,-.62],[WALK+.3,-.95]]),A0,A1,3,{...o,col:[.95,.92,.85]});
    // painted lines
    for(const[l,w]of[[CURB+.62,.12],[ROAD-2.1,.14],[ROAD-3,.1]])pnt.sweep(track,m([[l,RY+.012],[l+w,RY+.012]]),B0-40,A1,3,{...o,col:[.62,.62,.6]});
    for(let s=B0-40;s<A1;s+=9)pnt.sweep(track,m([[CURB+3.6,RY+.012],[CURB+3.72,RY+.012]]),s,s+3,3,{...o,col:[.6,.6,.58]});
    // guard rail between traffic and the sidewalk
    stl.sweep(track,m([[ROAD+.1,.36],[ROAD+.12,.44],[ROAD+.2,.47],[ROAD+.28,.44],[ROAD+.3,.36],[ROAD+.2,.31],[ROAD+.1,.36]]),A0,A1,3,{...o,smooth:true,col:[.8,.82,.86]});
    // black iron fence beside the tracks: heavy bell-footed posts, three rails, spear-topped pickets
    for(const y of[.42,.72,1.22])irn.sweep(track,[[g*(CURB+.16)-.045,y],[g*(CURB+.16)-.03,y+.045],[g*(CURB+.16)+.03,y+.045],[g*(CURB+.16)+.045,y],[g*(CURB+.16),y-.04],[g*(CURB+.16)-.045,y]],A0,A1,3,{...o,smooth:true});
    const pk=new T.Mesh(stripGeo(track,s=>c(s)+g*(CURB+.16),.22,1.42,A0,A1,3),new T.MeshStandardMaterial({color:0x14161a,roughness:.5,metalness:.3,alphaMap:railTexture('picket'),transparent:true,alphaTest:.04,side:T.DoubleSide}));pk.castShadow=true;pk.renderOrder=3;
    pk.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:pk.material.alphaMap,alphaTest:.5,side:T.DoubleSide});G.add(pk);
    // ochre balustrade
    const rail=(a,b,x)=>{och.sweep(track,m([[x+.08,.86],[x+.06,.97],[x+.14,1.03],[x+.28,1.03],[x+.36,.97],[x+.34,.86],[x+.08,.86]]),a,b,3,o);och.sweep(track,m([[x+.12,-.02],[x+.12,.1],[x+.3,.1],[x+.3,-.02]]),a,b,3,o)};
    const latM=new T.MeshStandardMaterial({color:0x7a5526,roughness:.5,metalness:.3,alphaMap:railTexture('lattice'),transparent:true,alphaTest:.04,side:T.DoubleSide}),latD=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:latM.alphaMap,alphaTest:.5,side:T.DoubleSide}),lattice=g=>{const q=new T.Mesh(g,latM);q.castShadow=true;q.renderOrder=3;q.customDepthMaterial=latD;G.add(q)};
    let from=A0;for(const q of[...BAYS,null]){const to=q==null?A1:q-BAY;rail(from,to,WALK);lattice(stripGeo(track,s=>c(s)+g*(WALK+.21),.08,.88,from,to,2.4));if(q==null)break;from=q+BAY;rail(q-BAY,q+BAY,WALK+OUT);lattice(stripGeo(track,s=>c(s)+g*(WALK+OUT+.21),.08,.88,q-BAY,q+BAY,2.4));
      pav.sweep(track,m([[WALK-.02,-.168],[WALK+OUT,-.165]]),q-BAY,q+BAY,3,{...o,uv:.25});con.sweep(track,m([[WALK+OUT,-.165],[WALK+OUT,-.02],[WALK+OUT+.42,-.02],[WALK+OUT+.48,-.6],[WALK+OUT+.1,-.95],[WALK+.3,-.95]]),q-BAY,q+BAY,3,{...o,col:[.95,.92,.85]});
      for(const e of[-1,1]){const S=q+e*BAY,X=g*(WALK+OUT/2+.21);och.box(OUT,.17,.28,at(S,X,.945));och.box(OUT,.12,.18,at(S,X,.04));con.box(OUT+.4,.93,.12,at(S-e*.04,X,-.56),[.95,.92,.85]);const w=new T.PlaneGeometry(OUT,.80);const u=w.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*OUT/2.4);w.applyMatrix4(at(S,X,.48));lattice(w);for(const z of[WALK+.21,WALK+OUT+.21])och.add(bpost,at(S,g*z,0))}
      gra.box(OUT+.7,1.5,BAY*2-.8,at(q,g*(WALK+OUT/2+.1),-1.68),[.95,.95,.93])}
  }
  const post=new T.LatheGeometry([[.2,0],[.2,.06],[.13,.14],[.075,.32],[.07,1.18],[.1,1.2],[.1,1.3],[.05,1.36],[0,1.4]].map(q=>new T.Vector2(...q)),12);
  for(let s=A0+1;s<A1;s+=3)for(const g of[1,-1])irn.add(post,at(s,g*(CURB+.16),.16));
  for(let s=A0+1;s<A1;s+=2.4)for(const g of[1,-1]){if(!BAYS.some(q=>Math.abs(s-q)<BAY+.2))och.add(bpost,at(s,g*(WALK+.21),0));else if(BAYS.some(q=>Math.abs(s-q)<BAY-.4))och.add(bpost,at(s,g*(WALK+OUT+.21),0));if(Math.round((s-A0)/2.4)%2)stl.box(.1,.36,.14,at(s,g*(ROAD+.2),.2),[.5,.5,.55])}
  for(const g of[1,-1]){const m=p=>g>0?p:p.map(([a,b,q])=>[-a,b,q]).reverse(),q={lat:c,y:s=>rampY(track,s)-track.height(s)};
    asp.sweep(track,m([[8.7,0,.7],[9.5,0],[13.6,0],[14.4,0,.7]]),R0,R1,2.5,{...q,uv:.22});con.sweep(track,m([[8.56,-9],[8.56,.75],[8.72,.75],[8.72,-.02]]),R0,R1,2.5,q);con.sweep(track,m([[14.38,-.02],[14.38,.95],[14.8,.95],[14.8,-9]]),R0,R1,2.5,q);
    for(let s=R0+3;s<R1-2;s+=9)pnt.sweep(track,m([[11.1,.012],[11.22,.012]]),s,s+3,3,{...q,col:[.6,.6,.58]});
    for(const[l,w]of[[8.95,.12],[14.05,.12]])pnt.sweep(track,m([[l,.012],[l+w,.012]]),R0,R1,2.5,{...q,col:[.6,.6,.58]})}
  // tall black mast lights with scrolled arms + ochre lanterns on the balustrade
  const mast=new T.LatheGeometry([[.24,0],[.24,.5],[.14,.6],[.1,2.2],[.075,8.2],[.05,8.6],[0,8.75]].map(q=>new T.Vector2(...q)),10),bell=new T.LatheGeometry([[0,.52],[.06,.5],[.08,.36],[.16,.22],[.27,.06],[.28,0]].map(q=>new T.Vector2(...q)),16);
  const lp=[],lan=new T.LatheGeometry([[.16,0],[.16,.12],[.08,.25],[.055,.7],[.055,2.5],[.1,2.55],[.13,2.62]].map(q=>new T.Vector2(...q)),10);
  let n=0;for(let s=B0-30;s<B1;s+=32,n++)for(const g of[1,-1]){const q=s+(g>0?0:16);irn.add(mast,at(q,g*(CURB+.16),.16));irn.box(3,.07,.07,at(q,g*(CURB+1.55),7.9));irn.box(2.6,.025,.025,at(q,g*(CURB+1.5),8.35).multiply(M(0,0,0,0,0,-g*.16)));
    const sc=new T.TorusGeometry(.42,.03,6,14,2.4);irn.add(sc,at(q,g*(CURB+.62),7.5).multiply(M(0,0,0,g>0?0:Math.PI)));irn.add(bell,at(q,g*(CURB+2.95),7.3));lp.push([q,g*(CURB+2.95),7.34,1]);
    let l=s+8+(g>0?0:10);for(const q of BAYS)if(Math.abs(l-q)<BAY+.4)l=q+(l<q?-1:1)*(BAY+.9);och.add(lan,at(l,g*(WALK+.21),1));och.add(new T.ConeGeometry(.26,.24,6),at(l,g*(WALK+.21),4.14));for(let k=0;k<6;k++)och.box(.025,.5,.025,at(l,g*(WALK+.21),3.8).multiply(M(Math.cos(k*1.047)*.19,0,Math.sin(k*1.047)*.19)));lp.push([l,g*(WALK+.21),3.8,.6])}
  BRIDGE_LAMPS.length=0;{const v=new T.Vector3();for(const[q,l,y]of lp){v.setFromMatrixPosition(at(q,l,y));BRIDGE_LAMPS.push({s:q,g:Math.sign(l),x:v.x,y:v.y,z:v.z,yaw:track.yaw(q)})}}const bulb=new T.InstancedMesh(new T.SphereGeometry(.15,12,8),new T.MeshStandardMaterial({color:0x222222,emissive:0xffc880,emissiveIntensity:1}),lp.length);U.lampMat=bulb.material;lp.forEach(([s,l,y,k],i)=>bulb.setMatrixAt(i,at(s,l,y).multiply(new T.Matrix4().makeScale(k+.2,k+.2,k+.2))));G.add(bulb);U.lamps=lp.map(([s,l,y])=>track.point(s,c(s)+l,y));
  // eleven steel arches
  const feet=[],spans=11,L=(B1-B0)/spans,pier=[];for(let i=0;i<=spans;i++)pier.push(B0+i*L);
  for(let i=0;i<spans;i++){const a=pier[i]+3,b=pier[i+1]-3,top=s=>track.height(s)-.98,sp=Math.max(1.3,Math.min(top(a),top(b))-7.2),arch=s=>{const t=(s-a)/(b-a);return sp+(Math.min(top(a),top(b))-1.15-sp)*4*t*(1-t)};
    for(let k=0;k<9;k++){const l=-15.6+31.2*k/8,edge=k==0||k==8,w=edge?.34:.26,y=s=>arch(s)-track.height(s);for(const[n,d]of[[i,1],[i+1,-1]]){/* in front of the stone, which is thicker at the towers and at the ends */const q=pier[n]+d*(n==5||n==6?5.1:n==0||n==spans?4.8:2.9);feet.push({s:q,l:c(q)+l,y:Math.max(sp,arch(q))-.45,d})}
      gir.sweep(track,[[l-w,0],[l-w,.95],[l+w,.95],[l+w,0],[l-w,0]],a,b,2.4,{lat:c,y});if(edge)for(const q of[0,.85])gir.sweep(track,[[l-w-.09,q],[l-w-.09,q+.1],[l+w+.09,q+.1],[l+w+.09,q],[l-w-.09,q]],a,b,2.4,{lat:c,y});
      gir.sweep(track,[[l-w,-1.6],[l-w,-.95],[l+w,-.95],[l+w,-1.6],[l-w,-1.6]],a-1,b+1,5,{lat:c});
      for(let s=a+1.2;s<b-1;s+=2.9){const h=top(s)-arch(s)-1.3;if(h>.3)gir.box(.2,h,.26,at(s,l,-.98-h/2-.35))}
    }
    for(let s=a+1;s<b;s+=5.8)for(let k=0;k<8;k++)gir.box(3.9,.35,.2,at(s,-13.65+k*3.9,arch(s)-track.height(s)+.5));
    gir.sweep(track,Array.from({length:17},(_,k)=>[15.7-k*1.9625,-.96]),a-1,b+1,3,{lat:c,col:[.8,.8,.8]});
  }
  // granite piers; the two mid-river piers carry the "salt and pepper shaker" towers
  const win=new Builder(),wash=new Builder();TOWERS.length=0;for(const[s,l]of[[pier[5],20.2],[pier[6],20.2],[B0+4,20.5]])for(const g of[1,-1])TOWERS.push(track.point(s,c(s)+g*l,1));
  pier.forEach((s,i)=>{const main=i==5||i==6,h=track.height(s)-.95,w=main?8.4:4.6,f=(x,y,z,hh,yy,col)=>gra.box(x,hh,z,at(s,0,yy-track.height(s)),col);
    if(i==0||i==spans){f(34,0,9,h+2,(h-2)/2);return}
    f(33,0,w,h+2.5,(h-2.5)/2);f(34.4,0,w+1.4,2.6,.6,[.8,.8,.78]);f(33.8,0,w+.7,.7,h-1.4,[1.08,1.07,1.04]);
    for(const e of[1,-1]){const H=Math.min(8.5,h-1.2),q=new T.PlaneGeometry(32,H,32,8),u=q.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*8,u.getY(k)*H/4);wash.add(q,at(s,0,H/2+.1-track.height(s)).multiply(M(0,0,e*(w/2+.03),e>0?0:Math.PI)))}
    for(const g of[1,-1]){const nose=new T.CylinderGeometry(w/2,w/2*1.06,h+2.5,main?8:18);if(main)nose.rotateY(Math.PI/8);const u=nose.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*w*.8,u.getY(k)*(h+2.5)*.25);
      gra.add(nose,at(s,g*(main?20:16.6),(h-2.5)/2-track.height(s)));
      if(main){gra.box(5.6,h+2.5,w,at(s,g*17.4,(h-2.5)/2-track.height(s)));tower(gra,win,irn,at(s,g*20.2,-.18,g>0?0:Math.PI),1)
        for(const q of[-1,1]){gra.box(4.4,2.1,.42,at(s+q*4.1,g*17.8,-.075),[1.05,1.03,1])}}
    }});
  for(const g of[1,-1])tower(gra,win,irn,at(B0+4,g*20.5,-.2,g>0?0:Math.PI),.74);
  for(const g of[1,-1]){gra.box(11,track.height(B0)+2,13,at(B0+4,g*20.5,-(track.height(B0)+2)/2-.2))}
  // approach embankment at the Cambridge end, retaining walls of the incline
  for(const g of[1,-1]){const m=p=>g>0?p:p.map(q=>[-q[0],q[1]]).reverse();
    gra.sweep(track,m([[WALK+.3,-.9],[WALK+.3,-12]]),A0,B0+1,4,o);
    loft(con,track,s=>{const f=-track.sep(s)/2,h=Math.max(1.1,GROUND+1.25-track.height(s));return m([[5.2,-.6],[5.2,h],[5.65,h],[5.65,-9]]).map(q=>[q[0]+f,q[1]])},PORTAL_W-.6,A0+.4,4,{uv:.25})}
  // footpath along the top of the cut, covering the seam between wall and lawn
  for(const g of[1,-1]){const m=p=>g>0?p:p.map(q=>[-q[0],q[1]]).reverse();pav.sweep(track,m([[5.6,0],[9.2,0]]),PORTAL_W-1.5,A0+.4,3,{lat:c,uv:.25,col:[.7,.7,.7],y:s=>GROUND+.10-track.height(s)});con.sweep(track,m([[9.15,.02],[9.35,.02],[9.35,-.6]]),PORTAL_W-1.5,A0+.4,3,{lat:c,y:s=>GROUND+.10-track.height(s)})}
  for(const g of[1,-1]){const m=p=>g>0?p:p.map(q=>[-q[0],q[1]]).reverse();con.sweep(track,m([[4.3,-.40],[5.3,-.40]]),PORTAL_W-1.5,A0+1,3,{lat:c,col:[.45,.44,.42]})}
  con.box(12.5,2.2,1.1,at(PORTAL_W-1,0,6));con.box(11,1.0,.6,at(PORTAL_W-.4,0,4.95));for(const g of[1,-1])con.box(2.3,7.4,.6,at(PORTAL_W-.4,g*5.08,2.6));
  G.add(con.mesh(mats.concrete),asp.mesh(mats.asphalt,false),pav.mesh(mats.paving,false),irn.mesh(mats.iron),och.mesh(mats.ochre),gir.mesh(mats.girder),wash.mesh(mats.granite,false),gra.mesh(mats.granite),pnt.mesh(mats.paint,false),stl.mesh(mats.steel),win.mesh(new T.MeshStandardMaterial({color:0x060607,roughness:1,vertexColors:true}),false));
  {const r={s0:B0-12,s1:B1+12},[g0,g1]=G.children.filter(o=>o.material==mats.girder||o.material==mats.granite);archLit(g0.geometry,track,feet,r);archLit(g1.geometry,track,feet,{...r,stone:true});G.add(lampsAt(track,feet,mats.girder))}U.arches=[B0,B1,L];
  return G;
}
// Octagonal granite tower: battered shaft, belt course, upper lantern stage, domed cap and finial
function tower(g,win,irn,m,k){
  const S=(a,b,h,y,seg=8,col=[1,1,1])=>{const q=new T.CylinderGeometry(b,a,h,seg,1).toNonIndexed();q.rotateY(Math.PI/seg);q.computeVertexNormals();const u=q.attributes.uv,L=2*Math.PI*(a+b)/2*.25;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.round(L),(y+(u.getY(i)-.5)*h)*.25);g.add(q,m.clone().multiply(new T.Matrix4().makeScale(k,k,k)).multiply(M(0,y,0)),col)};
  S(4.32,4.32,1.6,-.72,8,[.90,.90,.88]);/* down to the pier: there was a gap you could look through at deck level */S(4.15,4.15,.9,.45,8,[.92,.92,.9]);S(4.0,3.75,.7,1.25);S(3.55,3.05,8.6,5.9);S(3.2,3.55,.55,10.45,8,[1.05,1.04,1]);S(3.55,3.45,.35,10.9);S(3.0,2.8,4.6,13.35);S(2.9,3.35,.55,15.9,8,[1.05,1.04,1]);S(3.35,3.2,.4,16.35);S(2.75,2.65,.7,16.9);
  const dome=new T.SphereGeometry(2.6,24,10,0,6.284,0,1.571),K=new T.Matrix4().makeScale(k,k,k),mm=m.clone().multiply(K);dome.scale(1,.72,1);g.add(dome,mm.clone().multiply(M(0,17.2,0)),[.95,.95,.92],2);
  g.add(new T.LatheGeometry([[.7,0],[.45,.3],[.3,.7],[.5,1],[.3,1.35],[0,1.7]].map(q=>new T.Vector2(...q)),12),mm.clone().multiply(M(0,19,0)));
  for(let i=0;i<4;i++){const a=i*Math.PI/2,R=(r,y,w,h)=>{win.box(w,h,.3,mm.clone().multiply(M(Math.sin(a)*r,y,Math.cos(a)*r,a)));for(const q of[-1,1])g.box(.22,h+.5,.34,mm.clone().multiply(M(Math.sin(a)*(r+.05)+Math.cos(a)*q*(w/2+.12),y,Math.cos(a)*(r+.05)-Math.sin(a)*q*(w/2+.12),a)));g.box(w+.8,.3,.5,mm.clone().multiply(M(Math.sin(a)*(r+.08),y+h/2+.18,Math.cos(a)*(r+.08),a)))};
    R(3.22,3,.95,1.9);R(2.98,7.4,.45,2);R(2.66,13.5,.75,1.9)}
  for(const q of[-1,1]){irn.box(.1,.1,1.1,mm.clone().multiply(M(-3.1,4.7,q*2.4,-q*.9)));irn.add(new T.SphereGeometry(.34,14,10),mm.clone().multiply(M(-3.5,5.1,q*2.95)),[40,38,33])}
}
export function buildCars(track,n=32,scene=null){
  const G=new T.Group(),r=rng(77),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},n2=Math.ceil(n/2);
  const mt={paint:new T.MeshPhysicalMaterial({roughness:.38,metalness:.25,clearcoat:1,clearcoatRoughness:.06,vertexColors:true}),glass:new T.MeshStandardMaterial({color:0x0b0e11,roughness:.05,metalness:0}),trim:new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),light:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})};
  const sets=[SPECS.sedan,SPECS.suv].map(q=>{const g=carGeometry(q),o={};for(const k in g){const m=o[k]=new T.InstancedMesh(g[k],mt[k],n2);m.castShadow=k!='light';m.receiveShadow=true;m.frustumCulled=false;G.add(m)}return o});
  const Z0=deckStart(track)+3,Z1=R1-3,cars=[],col=[0xe8e8e6,0x15171a,0x7c8288,0x2b3a55,0x8a1c1c,0xb9bec4,0x3c4038,0xffffff],C=new T.Color();
  for(let i=0;i<n;i++){const g=i%2?1:-1;cars.push({s:Z0+r()*(Z1-Z0),g,lane:r()<.5?0:1,v:9+r()*4});C.setHex(col[Math.floor(r()*8)]);const k=cars[i];k.set=sets[i>>1&1];k.j=(i>>2)*2+(i&1);k.set.paint.setColorAt(k.j,C)}
  const pw={};plowParts().forEach((p,i)=>{const m=pw['p'+i]=new T.InstancedMesh(p.geo,p.mat,4);m.castShadow=p.cast!==false;m.receiveShadow=true;m.frustumCulled=false;m.visible=false;if(p.tint)m.tint=1;G.add(m)});
  // q = metres driven from the end each car enters at; below 0 it waits out of sight for room
  const LB=Z1-Z0,lanes=[0,1,2,3].map(j=>cars.filter(k=>(k.g>0?1:0)+2*k.lane==j)),away=M(0,-500,0);for(const L of lanes){for(const k of L){k.q=k.g>0?k.s-Z0:Z1-k.s;k.vt=k.v}L.sort((a,b)=>b.q-a.q);L.forEach((k,i)=>{if(i)k.q=Math.min(k.q,L[i-1].q-9)})}
  let sn=false;const swap=on=>{sn=on;let n=0;lanes.forEach((L,j)=>{const k=L[1+j%2];if(!k)return;k.set0??=k.set;k.j0??=k.j;for(const q in k.set)k.set[q].setMatrixAt(k.j,away);k.set=on?pw:k.set0;k.j=on?n++:k.j0;k.pl=on?PLOWLEN:0;k.vm=on?5.2:0;k.c=PLOWCOL[j%3].slice()});for(const q in pw)pw[q].visible=on};
  const update=dt=>{if(SNOW.on!=sn)swap(SNOW.on);plowTick(dt,scene?.fog?.color);for(const L of lanes){L.sort((a,b)=>b.q-a.q);L.forEach((k,i)=>{const g=i?L[i-1].q-k.q-7-(k.pl||0)-(L[i-1].pl||0):1e9,w=Math.min(k.vm||k.vt,Math.sqrt(Math.max(0,g)*3));k.v=Math.max(0,k.v+Math.max(-6*dt,Math.min(1.8*dt,w-k.v)));k.q+=k.v*dt});for(const k of L)if(k.q>LB)k.q=Math.min(0,...L.map(o=>o.q-11));for(const k of L)k.s=k.g>0?Z0+k.q:Z1-k.q}
    cars.forEach((k,i)=>{if(k.pl){plowSpeed(k);C.setRGB(...k.c);for(const q in pw)if(pw[q].tint){pw[q].setColorAt(k.j,C);pw[q].instanceColor.needsUpdate=true}}if(k.q<0){for(const q in k.set){k.set[q].setMatrixAt(k.j,away);k.set[q].instanceMatrix.needsUpdate=true}api.lights?.hide(i);return}const l=k.lane?9.72+2.75*ss(R0,R0+30,k.s):6.67+3.2*ss(B1-75,B1+3,k.s),up=k.s>R0,yr=q=>rampY(track,q),p=track.point(k.s,-track.sep(k.s)/2+k.g*l,-.42),gr=up?(yr(k.s+1)-yr(k.s-1))/2:track.frame(k.s).grade,m=M(p[0],up?yr(k.s):p[1],p[2],track.yaw(k.s)+(k.g>0?-Math.PI/2:Math.PI/2),0,-k.g*Math.atan(gr));api.lights?.g.visible&&!k.pl&&api.lights.put(i,m);for(const q in k.set){k.set[q].setMatrixAt(k.j,m);k.set[q].instanceMatrix.needsUpdate=true}});api.lights?.done()},api={group:G,update,lights:null};update(0);
  return api;
}
// Charles/MGH: straight side platforms on columns above Charles Circle, white flat roofs, dark glass outside,
// maroon back walls with paned windows; then a walled ramp that sinks into Beacon Hill.
export function buildCharles(track,mats,U){
  const clear=new T.MeshStandardMaterial({color:0x9fb4b6,roughness:.04,metalness:0,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,envMapIntensity:.8});
  const G=new T.Group(),S0=B1+6,SR=S0+26,S1=8814,GW=8762/* from here on the back wall is glass */,c=s=>-track.sep(s)/2,B={},K=['cop','con','pnt','irn','gra','em','wal','gls','win','pav'];for(const k of K)B[k]=new Builder();const NP=new Builder();const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const at=(s,l,y,ry=0)=>{const p=track.point(s,c(s)+l,y);return M(p[0],p[1],p[2],track.yaw(s)+ry)},E=3.6;
  const out=s=>8.4+4.3*ss(8752,8782,s)-6.6*Math.pow(ss(8786,S1+1,s),1.7); // outer wall: flares at the headhouse, then curves back in
  const L=(b,g,fn,a,z,d=2,o={})=>loft(b,track,s=>{const p=fn(s,out(s)).map(q=>[c(s)+g*q[0],q[1],q[2]??1]);return g>0?p:p.reverse()},a,z,d,o);
  const red=[.60,.018,.028],mar=[.20,.075,.055],wht=[.82,.82,.80];
  const fenceSign=signTexture('CHARLES/MGH');for(const g of[1,-1]){
    L(B.con,g,()=>[[E,-.6],[E,1.10],[E+.05,1.16]],S0,S1,2,{col:[.62,.60,.57]});L(B.pav,g,(s,o)=>[[E+.62,1.16],[(E+o)/2,1.16],[o,1.16]],S0,S1,2,{uv:.3,col:[.98,.80,.61]});for(let s=S0+3;s<S1-.5;s+=3){const o=out(s);B.con.box(o-E-.7,.004,.03,at(s,g*(o+E+.62)/2,1.162),[.17,.15,.13])}L(B.con,g,(s,o)=>[[(E+o)/2-.02,1.1635],[(E+o)/2+.02,1.1635]],S0,S1,3,{col:[.17,.15,.13]});L(B.pnt,g,()=>[[E+.02,1.168],[E+.62,1.168]],S0,S1,2,{col:[.86,.55,.04]});
    // the end of the platform, closed: a concrete face down to the deck, a yellow nosing and a locked gate
    {const o=out(S0),w=o-E,m=(E+o)/2;B.con.box(w,2.35,.30,at(S0+.14,g*m,-.02),[.62,.60,.57]);B.pnt.box(w,.012,.30,at(S0+.15,g*m,1.170),[.86,.55,.04]);for(const y of[1.36,2.47])B.irn.box(w-.75,.05,.06,at(S0+.2,g*(m+.32),y));for(let x=E+.72;x<o;x+=.135)B.irn.box(.022,1.10,.022,at(S0+.2,g*x,1.92));B.irn.box(.08,1.5,.08,at(S0+.2,g*(E+.70),1.91));B.pnt.box(.9,.34,.03,at(S0+.13,g*(m+.3),1.98),red)}
    // the far end: the gate, some railing, the end of the platform (js/gate.js). The west end's gate wears the same plate
    {const X=g>0?s=>c(s)+E:s=>c(s)-E,Y=s=>c(s)+g*(out(s)-.14);endGate({box:(w,h,d,s,l,y)=>B.irn.box(w,h,d,at(s,l-c(s),y)),sign:NP,at:(s,l,y)=>at(s,l-c(s),y),track,s:g>0?8746+62.65:8746+66.4,end:S1,l0:X,l1:Y});/* and one more at the west end, in front of the locked fence */endGate({box:(w,h,d,s,l,y)=>B.irn.box(w,h,d,at(s,l-c(s),y)),sign:NP,at:(s,l,y)=>at(s,l-c(s),y),track,s:S0+1.5,end:S0+.3,l0:X,l1:Y})}
    // uncovered west end: black picket fence with red name panels
    const pk=new T.Mesh(stripGeo(track,s=>c(s)+g*(out(s)-.1),1.2,2.55,S0,SR,3),new T.MeshStandardMaterial({color:0x14161a,roughness:.5,metalness:.3,alphaMap:railTexture('picket'),transparent:true,alphaTest:.04,side:T.DoubleSide}));pk.castShadow=true;pk.renderOrder=3;G.add(pk);
    for(let s=S0+.4;s<=SR;s+=2.55){B.irn.box(.08,1.55,.08,at(s,g*(out(s)-.1),1.93));if(s+2.55<=SR+.1){B.pnt.box(.04,.40,2.47,at(s+1.27,g*(out(s+1.27)-.17),2.08),red);if(Math.round((s-S0)/2.55)%3==1){const q=new T.Mesh(new T.PlaneGeometry(2.3,.34),new T.MeshStandardMaterial({map:fenceSign,roughness:.4}));q.applyMatrix4(at(s+1.27,g*(out(s+1.27)-.195),2.08,g>0?-Math.PI/2:Math.PI/2));G.add(q)}}}for(const y of[1.34,2.45])L(B.irn,g,(s,o)=>[[o-.13,y],[o-.13,y+.05],[o-.07,y+.05],[o-.07,y]],S0,SR,3);
    for(let s=S0+5;s<SR;s+=11){B.irn.add(new T.CylinderGeometry(.05,.08,3.6,10),at(s,g*(out(s)-.5),2.96));B.em.box(.5,.05,.22,at(s,g*(out(s)-.75),4.72),[1,.94,.82]);B.irn.box(.62,.07,.3,at(s,g*(out(s)-.7),4.77))}
    // back wall: maroon boards, red band between white stripes, dark paned windows above
    L(B.wal,g,(s,o)=>[[o-.22,1.16],[o-.22,2.80]],SR,GW,2,{uv:.4,col:mar});L(B.wal,g,(s,o)=>[[o-.22,4.08],[o-.22,4.5]],SR,GW,2,{uv:.4,col:mar});
    for(const[y0,y1,k]of[[2.16,2.22,wht],[2.22,2.62,red],[2.62,2.68,wht]])L(B.pnt,g,(s,o)=>[[o-.245,y0],[o-.245,y1]],SR,GW,2,{col:k});
    for(let s=SR+.6;s<GW;s+=1.25)B.wal.box(.05,1.62,.07,at(s,g*(out(s)-.24),1.98),mar.map(v=>v*.7));
    const yo=s=>-g*Math.atan((out(s+1)-out(s-1))/2);
    // the window band is really open, with clear panes, so the platform looks out over Charles Circle, the river and Beacon Hill
    L(B.irn,g,(s,o)=>[[o-.26,2.80],[o+.09,2.80]],SR,GW,2,{col:[3,3,3]});L(B.irn,g,(s,o)=>[[o+.09,4.08],[o-.26,4.08]],SR,GW,2,{col:[3,3,3]});
    {const pane=new T.Mesh(stripGeo(track,s=>c(s)+g*(out(s)-.08),2.80,4.08,SR,GW,2),clear);pane.renderOrder=4;pane.castShadow=pane.receiveShadow=false;G.add(pane)}
    for(let s=SR+.35;s<GW;s+=2.5){const h=s>8752,m=(l,y)=>at(s,g*(out(s)+l),y,yo(s));B.wal.box(.09,1.30,h?.22:.46,m(-.20,3.44),mar);h?B.irn.box(.09,1.30,.22,m(.03,3.44),[4,4.4,4.4]):B.cop.box(.12,1.30,.46,m(.02,3.44),[.85,.95,.9]);B.irn.box(.24,1.30,h?.18:.42,m(-.09,3.44));
      for(const k of[.85,1.65]){const e=s+k;if(e<GW-.1)B.irn.box(.07,1.30,.045,at(e,g*(out(e)-.08),3.44,yo(e)))}}L(B.irn,g,(s,o)=>[[o-.115,3.42],[o-.115,3.465],[o-.045,3.465],[o-.045,3.42],[o-.115,3.42]],SR,GW,2);
    // the glass passage at the Boston end: panes wider than high in six rows, grey-green posts, silver panels overhead with cream-coloured drums of light
    {B.wal.box(.30,3.3,.30,at(GW,g*(out(GW)-.14),2.8),mar);const Y=[1.46,1.94,2.43,2.92,3.41,3.90,4.40],fr=[2.4,2.9,2.8];L(B.gra,g,(s,o)=>[[o-.24,1.16],[o-.24,1.46],[o+.06,1.46]],GW,S1,2,{col:[.95,.94,.90]});
      const pane=new T.Mesh(stripGeo(track,s=>c(s)+g*(out(s)-.08),1.46,4.40,GW,S1,2),new T.MeshStandardMaterial({color:0xa6cdc0,roughness:.04,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false,envMapIntensity:.9}));pane.renderOrder=4;pane.castShadow=pane.receiveShadow=false;G.add(pane);
      for(const y of Y)L(B.irn,g,(s,o)=>[[o-.11,y-.022],[o-.11,y+.022],[o-.05,y+.022],[o-.05,y-.022],[o-.11,y-.022]],GW,S1,2,{col:fr});for(let s=GW+1.3;s<S1-.3;s+=1.73)B.irn.box(.07,2.94,.05,at(s,g*(out(s)-.08),2.93,yo(s)),fr);
      for(let s=GW+2.6;s<S1-1;s+=5.19){const l=g*(out(s)-.42);B.pnt.add(new T.CylinderGeometry(.085,.085,3.25,14),at(s,l,2.78),[.50,.60,.55]);B.pnt.box(.34,.05,.34,at(s,l,1.185),[.45,.52,.48]);const x=g*((E+out(s))/2+.55);B.irn.box(.025,.36,.025,at(s+2.6,x,4.15),[2,2,2]);B.em.add(new T.CylinderGeometry(.27,.27,.34,PHONE?12:22),at(s+2.6,x,3.84),[1,.92,.76]);for(const y of[4.02,3.66])B.pnt.add(new T.CylinderGeometry(.285,.285,.03,22),at(s+2.6,x,y),[.62,.62,.60])}}
    // canopy: warm underside with two rows of tube lights, dark fascia, white membrane roof
    L(B.wal,g,(s,o)=>[[o,4.42],[E+.15,4.30]],SR,GW,2,{col:[.44,.32,.22]});L(B.pnt,g,(s,o)=>[[o,4.42],[E+.15,4.30]],GW,S1,2,{col:[.60,.62,.64]});for(let s=SR+.8;s<S1-.5;s+=1.2){const o=out(s);B.wal.box(o-E-.2,.012,.02,at(s,g*(o+E)/2,4.352).multiply(M(0,0,0,0,0,g*Math.atan(.12/(o-E)))),[.16,.11,.08])}L(B.pnt,g,()=>[[E+.12,4.28],[E+.12,4.74]],SR,S1,2,{col:[.10,.045,.035]});L(B.pnt,g,(s,o)=>[[E+.12,4.74],[(E+o)/2,4.86],[o+.35,4.80],[o+.35,4.45]],SR,S1,2,{col:wht});
    B.pnt.box(out(SR)-E+.3,.46,.12,at(SR,g*(out(SR)+E+.4)/2,4.55),[.10,.045,.035]);
    for(let s=SR+1.4;s<S1-1;s+=2.6)for(const l of[E+.95,E+2.95]){B.em.box(.10,.04,2.1,at(s,g*l,4.27),[1,.95,.86]);B.irn.box(.18,.05,2.2,at(s,g*l,4.31),[3,3,3])}
    for(let s=SR+2;s<S1-2;s+=6){const k=s>GW,b=k?B.pnt:B.wal;b.box(.17,3.2,.17,at(s,g*(E+2.0),2.76),k?[.50,.60,.55]:[.30,.05,.045]);b.box(out(s)-E-.2,.20,.13,at(s,g*(out(s)+E)/2,4.25),k?[.50,.60,.55]:mar)}
    for(let s=SR+9;s<S1-14;s+=21){const l=g*(out(s)-.62);B.wal.box(.46,.07,2.3,at(s,l,1.62),[.5,.28,.14]);B.wal.box(.05,.4,2.3,at(s,l+g*.24,1.95),[.5,.28,.14]);for(const e of[-1,1])B.irn.box(.42,.44,.06,at(s+e*.9,l,1.38));B.irn.add(new T.CylinderGeometry(.28,.25,.95,18),at(s+4,l,1.64),[5,5,5])}
    const HP=plate('CHARLES/MGH',CARDINAL[g>0?'+':'-']);for(const s of[SR+30,S1-40]){const l=g*(E+2.0),w=2.3,h=.52,p=at(s,l,3.62);B.irn.box(w+.06,h+.06,.08,p,[2,2,2]);for(const e of[-.9,.9])B.irn.box(.03,.6,.03,at(s,l+e,4.1));for(const f of[1,-1]){const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:HP,roughness:.4}));q.applyMatrix4(at(s,l,3.62,f>0?0:Math.PI).multiply(M(0,0,.046)));G.add(q)}}
    const sign=signTexture('CHARLES/MGH');for(let s=SR+5.5;s<GW-1.5;s+=10){const q=new T.Mesh(new T.PlaneGeometry(2.62,.39),new T.MeshStandardMaterial({map:sign,roughness:.4}));q.applyMatrix4(at(s,g*(out(s)-.30),2.42,(g>0?-Math.PI/2:Math.PI/2)+yo(s)));q.receiveShadow=true;G.add(q)}
    // outside: copper-green bays at the west end, dark glass curtain wall round the headhouse, clerestory above
    for(const[m,a,z,d]of[[B.cop,SR,8752,2],[B.gls,8752,S1,1.6]]){const k=m==B.gls;L(m,g,(s,o)=>[[o+.05,4.6],[o+.05,4.08]],a,k?GW:z,d);L(m,g,(s,o)=>[[o+.05,2.80],[o+.05,-1.05]],a,k?GW:z,d);if(k){L(B.pnt,g,(s,o)=>[[o+.06,4.62],[o+.06,4.38]],GW,z,d,{col:[.66,.68,.69]});L(B.pnt,g,(s,o)=>[[o+.06,1.46],[o+.06,.9],[o+.06,-.1],[o+.06,-1.05]],GW,z,d,{col:[.50,.53,.54]})}}L(B.cop,g,(s,o)=>[[o+.02,2.0],[o+.02,-1.05]],S0,SR,2);
    for(let s=SR;s<8752;s+=3){B.cop.box(.16,3.8,.22,at(s,g*(out(s)+.1),.85),[.85,.95,.9])}
    for(let s=8752;s<S1;s+=1.6){const k=s>GW;B.irn.box(.07,k?2.4:3.8,.06,at(s,g*(out(s)+.07),k?.2:.85),[4,4.4,4.4])}for(const y of[-.9,.6,2.1])L(B.irn,g,(s,o)=>[[o+.06,y],[o+.06,y+.06],[o+.10,y+.06],[o+.10,y]],8752,y>2?GW:S1,1.6,{col:[4,4.4,4.4]});
    L(B.gls,g,(s,o)=>[[E+2.2,4.8],[E+2.2,6.0]],8764,8800,2);L(B.gls,g,(s,o)=>[[o-.3,6.0],[o-.3,4.7]],8764,8800,2);L(B.pnt,g,(s,o)=>[[E+1.8,5.95],[E+1.8,6.2],[o+.1,6.3],[o+.1,6.0]],8763,8801,2,{col:wht});for(const s of[8764,8800])B.gls.box(out(s)-E-2.5,1.3,.1,at(s,g*(out(s)+E+1.9)/2,5.4));
    // deck edge beam and columns down to the street
    for(let s=S0+4;s<S1;s+=14.5){const h=track.height(s)-GROUND+1;for(const l of[3.2,out(s)-1.3]){B.con.add(new T.CylinderGeometry(.62,.68,h,18),at(s,g*l,-1.2-h/2),[.9,.9,.9])}}
    // ---- the ramp: solid blue-grey walls, higher than your eye, all the way to the portal
    const W=[.60,.68,.76];L(B.con,g,()=>[[4.55,-.6,.7],[4.55,1,1],[4.55,3.75],[4.95,3.85],[5.05,3.85],[5.05,-1],[5.05,-11]],S1-.6,PORTAL_E+.4,2.4,{uv:.25,col:W});for(let s=S1+1;s<PORTAL_E-1;s+=3.2){B.con.box(.14,4.3,.22,at(s,g*4.52,1.6),W.map(v=>v*.82));B.con.box(.3,14,.4,at(s,g*5.1,-3.3),W.map(v=>v*.85))}
    L(B.irn,g,()=>[[4.47,1.5],[4.47,1.62],[4.40,1.62],[4.40,1.5]].reverse(),S1+1,PORTAL_E,3,{col:[2,2,2]});
    B.con.box(out(S1)-4.4+.5,5.4,.3,at(S1-.2,g*(out(S1)+4.4)/2,1.7),W);
  }
  loft(B.con,track,s=>{const o=out(s);return[[c(s)-o,-.46],[c(s)+o,-.46],[c(s)+o,-1.15],[c(s)-o,-1.15],[c(s)-o,-.46]]},S0-3,S1,2,{col:[.8,.8,.8]});loft(B.con,track,s=>[[c(s)-5,-.46],[c(s)+5,-.46]],S1-1,PORTAL_E+2,3);
  for(let s=S0+4;s<S1;s+=14.5)B.con.box(2*out(s)-1,.9,1.3,at(s,0,-1.55),[.85,.85,.85]);
  // the riveted girder between the two tracks, over the road
  {const a=8771,z=8803,K=[1.0,1.5,1.25];B.irn.sweep(track,[[.09,-.45],[.09,.62],[.24,.62],[.24,.70],[-.24,.70],[-.24,.62],[-.09,.62],[-.09,-.45]].reverse(),a,z,2,{lat:c,col:K});for(let s=a+.6;s<z;s+=1.6)B.irn.box(.30,1.02,.07,at(s,0,.12),K);if(!PHONE)for(let s=a+.2;s<z;s+=.4)B.irn.box(.20,.03,.03,at(s,0,.50),K.map(v=>v*1.5))}
  glassHalls(track,c,GROUND,G,B,signTexture);
  // granite portal
  const h=track.height(PORTAL_E);for(const g of[1,-1])B.gra.box(6,8+h,2,at(PORTAL_E,g*7.9,8-(8+h)/2),[.9,.88,.85]);B.gra.box(21.8,2.6,2.4,at(PORTAL_E,0,6.6),[.95,.93,.9]);
  B.gra.sweep(track,[[-7.2,-14],[-7.2,6.2],[7.2,6.2],[7.2,-14]],PORTAL_E+.5,9330,5,{lat:c,col:[.9,.88,.85]});
  // white speed signs on posts beside the open-air track
  for(const[s0,n,t]of SIGNS)if(!t){const s=wo(s0),wl=s>S1,g=IN?-1:1,l=(wl?4.22:4.45)*g,p=(y,z=0)=>{const q=track.point(s+z*g,c(s)+l,y);return M(q[0],q[1],q[2],track.yaw(s)+(IN?Math.PI:0))};if(!wl)B.irn.box(.06,2.2,.06,p(1.2,.05));B.pnt.box(.44,.62,.02,p(2.35),[.9,.9,.88]);const q=new T.Mesh(new T.PlaneGeometry(.42,.6),new T.MeshStandardMaterial({map:speedSign(n),roughness:.5,color:0xdddddd}));q.applyMatrix4(p(2.35).multiply(M(0,0,.013)));G.add(q)}
  // leaving Charles: the home signal for the crossovers before Park (an interlocking, INT for short) on the ramp wall, with its white board
  {const s=8848,l=4.16,p=(y,x=0,z=0)=>{const q=track.point(s,c(s)+l+x,y);return M(q[0],q[1],q[2],track.yaw(s)).multiply(M(0,0,z))},put=(g,m,y,x,z)=>{const e=new T.Mesh(g,m);e.applyMatrix4(p(y,x,z));G.add(e);return e};
    const k=document.createElement('canvas');k.width=512;k.height=440;const g=k.getContext('2d');g.fillStyle='#f5f5f1';g.fillRect(0,0,512,440);g.strokeStyle='#111';g.lineWidth=10;g.strokeRect(14,14,484,412);g.fillStyle='#0b0b0b';g.textAlign='center';g.font='700 90px Helvetica,Arial';['ENTERING','PARK','INT'].forEach((t,i)=>g.fillText(t,256,128+i*122));const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;
    B.pnt.box(.80,.69,.02,p(2.12),[.9,.9,.88]);put(new T.PlaneGeometry(.78,.67),new T.MeshStandardMaterial({map:t,roughness:1,color:0x9c9c98,envMapIntensity:.6}),2.12,0,.013);
    B.irn.box(.36,1.02,.05,p(3.08));B.irn.box(.27,.90,.17,p(3.08,0,.03));B.irn.box(.5,.05,.05,p(3.08,.25,-.02));B.irn.box(.5,.05,.05,p(2.12,.25,-.04));
    const lens=[3.29,2.87].map(y=>{const h=new T.Mesh(new T.CylinderGeometry(.125,.125,.16,18,1,true,-1.7,3.4),new T.MeshBasicMaterial({color:0x040404,side:T.DoubleSide}));h.rotation.x=Math.PI/2;const w=new T.Group();w.add(h);w.applyMatrix4(p(y,0,.19));G.add(w);return put(new T.CircleGeometry(.105,28),new T.MeshBasicMaterial(),y,0,.118).material.color});
    // green until a train passes it, then red behind the train
    U.homeSignal=red=>{lens[0].setRGB(...(red?[.004,.03,.012]:[.15,2.6,.9]));lens[1].setRGB(...(red?[7,.16,.10]:[.05,.004,.003]))};U.homeSignal(false)}
  U.platLamp=new T.MeshStandardMaterial({color:0,emissive:0xffe9c8,emissiveIntensity:2.5});
  const mt={cop:mats.copper,con:mats.concrete,pnt:mats.paint,irn:mats.iron,gra:mats.granite,em:U.platLamp,pav:mats.concrete,wal:Object.assign(new T.MeshStandardMaterial({roughness:.62,vertexColors:true}),{onBeforeCompile:s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*vec3(.42,.37,.30);')}}),gls:new T.MeshStandardMaterial({color:0x2c4a47,roughness:.07,metalness:.25,envMapIntensity:1.3,side:T.DoubleSide}),win:new T.MeshStandardMaterial({color:0x0a0e12,roughness:.08})};
  {const q=NP.mesh(new T.MeshStandardMaterial({map:noPass(),roughness:.5,side:T.DoubleSide}),false);G.add(q)}for(const k of K)if(B[k].p.length)G.add(B[k].mesh(mt[k],k!='em'));return G;
}
export{signTexture}from'./signs.js';

// where people walk and ride on the bridge deck
export const DECK=track=>({s0:deckStart(track)+4,s1:B1-3,walk:[12.3,15.4],lane:10.85,walkY:-.17,roadY:-.42,bays:BAYS,bayL:[15.0,17.0],towers:[B0+4,PIER(5),PIER(6)]});
