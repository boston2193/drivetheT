// The Blue Line underground: Bowdoin to the East Boston portal, and the short dip under Frankfort Street. The stations are in bunder.js.
// Shapes after the builders' drawing of 1903 and photos; how wide the lamps stand apart is an estimate.
import*as T from'three';import{Builder,M,rng,loft}from'../geo.js';import{tunnelMats,bedMats,sub,soot}from'../tunnel.js';import{survey}from'../grime.js';import{calmly,rest}from'../rest.js';import{wire,haloMesh}from'../clutter.js';import{Lamps}from'../light.js';
import{trackPiece,POWER}from'../outdoor.js';import{OUT0,DIP0,DIP1,PLAT,RAIL_END,under,inside}from'./btrack.js';import{station,hole}from'./bunder.js';
// the third rail: on the wall side around Government Center, between the two tracks from State on. It ends at Airport
POWER.bo=[[-100,306,1],[352,2652,-1],[2684,RAIL_END,-1]];POWER.bi=[[-100,306,-1],[352,2652,1],[2684,RAIL_END,1]];
const mix=(a,b,t)=>a+(b-a)*t;
// kind of tunnel from place to place. one = a tube for each track, arch = one wide arch over both, room = low, flat, on steel posts, hall = where a station will be
export const PLAN=[[-96,-46,'one'],[-46,46,'hall'],[46,181,'one'],[181,273,'hall'],[273,304,'one'],[304,358,'room'],[358,508,'arch'],[508,600,'hall'],[600,903,'arch'],[903,995,'hall'],[995,2300,'arch'],[2300,2392,'box'],[2392,2484,'hall'],[2484,2650,'box'],[2650,2690,'room'],[2690,2870,'box'],[2870,OUT0,'arch'],[DIP0,DIP1,'arch']];
export async function buildDeep({track,mats,pieces}){
  const deep=new T.Group(),sep=s=>track.sep(s),Q=tunnelMats(),B=bedMats(mats),lamps=new Lamps(()=>0),IV=[];await rest();
  const pts=new Map();for(let s=-105;s<4300;s+=3){const f=track.frame(s),k=Math.floor(f.x/30)+','+Math.floor(f.z/30);(pts.get(k)||pts.set(k,[]).get(k)).push([f.x,f.z,s])}
  const sOf=(x,z)=>{const i=Math.floor(x/30),j=Math.floor(z/30);let b=1e9,r=1000;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const q of pts.get((i+a)+','+(j+c))||[]){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<b){b=d;r=q[2]}}return r};
  // lamps on glass: warm white, some of them tired
  const glow=new T.MeshBasicMaterial({vertexColors:true}),r=rng(1904);
  for(const[A,Z,kind]of PLAN){const n=Math.max(1,Math.round((Z-A)/110));for(let j=0;j<n;j++){const a=A+(Z-A)*j/n,z=A+(Z-A)*(j+1)/n,G=new T.Group(),b={},t=k=>b[k]??=new Builder(),em=new Builder(),halo=[];await rest();
    const at=(s,l,y,rz=0)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],track.yaw(s),0,rz)};
    const lamp=(s,l,y,g,k=1)=>{const q=r(),d=q<.07?.04:q<.2?.55:.9+.15*r(),c=[3.3*d*k,2.9*d*k,2.1*d*k];em.add(new T.SphereGeometry(.105,12,8),at(s,l,y),[3.4*d,3.1*d,2.3*d]);t('steel').add(new T.TorusGeometry(.125,.018,6,14),at(s,l,y).multiply(M(0,0,0,Math.PI/2)),[.5,.5,.5]);t('dark').box(.10,.16,.16,at(s,l+g*.11,y),[.9,.9,.9]);lamps.add(track.point(s,l-g*.35,y-.1),c);if(d>.3)halo.push([s,l-g*.1,y,[.5*d,.45*d,.32*d]])};
    const cables=(fn,m,col)=>{for(let k=0;k<m;k++)wire(t('dark'),track,s=>{const[l,y]=fn(s,k);return[l,y+.02*Math.sin(s*1.7+k*2.1)]},a,z,2.4,k%3==0?.034:.02,col||[[.55,.55,.58],[1.3,.62,.25],[.8,.78,.74]][k%3])};
    if(kind=='arch'){
      // one round vault over both tracks: 3.9 m to each side of the middle, 5.4 m high, springing from low walls
      const N=[],sec=s=>{const c=-sep(s)/2,w=sep(s)/2+2.25,p=[[c+w,-.5,.45],[c+w,.35,.75],[c+w,1.55]];for(let i=1;i<14;i++){const u=i/14*Math.PI;p.push([c+w*Math.cos(u),1.55+3.75*Math.sin(u)**.86])}p.push([c-w,1.55],[c-w,.35,.75],[c-w,-.5,.45]);return sub(p,.7,N)};
      loft(t('wall'),track,sec,a,z,1.4,{uv:.2,tint:soot,smooth:true,col:[1.35,1.3,1.18]});
      // the ribs of the shield, every two and a half metres, and pale panels under the crown where water was kept off the wire
      for(let s=Math.ceil(a/2.5)*2.5;s<z;s+=2.5){const c=-sep(s)/2,w=sep(s)/2+2.19;for(let i=0;i<14;i++){const u=(i+.5)/14*Math.PI,x=w*Math.cos(u),y=1.55+3.69*Math.sin(u)**.86,v=(i+.02)/14*Math.PI,q=(i+.98)/14*Math.PI,dx=w*(Math.cos(q)-Math.cos(v)),dy=3.69*(Math.sin(q)**.86-Math.sin(v)**.86);t('wall').box(Math.hypot(dx,dy)+.03,.07,.17,at(s,c+x,y,Math.atan2(dy,dx)),[.85,.82,.76],.4)}}
      for(let s=a+1.25;s<z;s+=2.5)if(r()<.22){const g=r()<.5?1:-1,c=-sep(s)/2;const q=.42+.22*r();t('wall').box(1.5,.012,2.1,at(s,c+g*(.75+r()*.5),4.92,-g*.20),[q,q*.96,q*.88],.4)}
      // a raised ledge to walk on, on our side
      t('floor').sweep(track,[[2.24,.62],[1.72,.62],[1.72,-.4]],a,z,3,{uv:.4,col:[1.5,1.45,1.4]});
      for(let s=Math.ceil(a/12)*12;s<z;s+=12)lamp(s,2.02,2.75,1);
      cables((s,k)=>[-sep(s)-1.98+k*.03+Math.max(0,k-3)*.10,2.15+k*.17],7);for(let s=Math.ceil(a/3)*3;s<z;s+=3)t('dark').box(.07,1.35,.06,at(s,-sep(s)-2.02,2.6,-.12),[1,.95,.85]);
      cables((s,k)=>[2.13-k*.05,3.05+k*.14],3);
    }else if(kind=='room'){
      const w0=s=>-sep(s)-2.6;loft(t('wall'),track,s=>[[2.5,-.5,.45],[2.5,.4,.75],[2.5,4.1],[2.5,4.45]],a,z,1.6,{uv:.2,tint:soot,col:[1.1,1.05,1]});loft(t('wall'),track,s=>[[w0(s),4.45],[w0(s),4.1],[w0(s),.4,.75],[w0(s),-.5,.45]],a,z,1.6,{uv:.2,tint:soot,col:[1.1,1.05,1]});
      loft(t('ceil'),track,s=>Array.from({length:9},(_,i)=>[mix(2.5,w0(s),i/8),4.45]),a,z,2,{uv:.25,col:[.7,.66,.6]});
      for(let s=a+1.5;s<z-.5;s+=2.4){const c=(2.5+w0(s))/2,w=2.5-w0(s);t('beam').box(w,.36,.05,at(s,c,4.24),[1.1,1.1,1.1],.5);for(const y of[4.07,4.41])t('beam').box(w,.035,.26,at(s,c,y),[1.1,1.1,1.1],.5)}
      for(let s=a+2;s<z;s+=9)lamp(s,2.32,3.4,1,1.2),lamp(s+4,w0(s)+.18,3.4,-1,1.2);cables((s,k)=>[w0(s)+.09,2.2+k*.16],5);
    }else if(kind=='one'||kind=='box'){
      // a tube for each track. one: horseshoe with round shoulders and a flat top that shows the boards. box: smooth and square, with tall thin places to stand clear of the train
      for(const o of[0,1]){const L=s=>o?-sep(s):0,h=kind=='one'?[[2.05,-.5,.45],[2.05,.4,.75],[2.05,2.95],[1.93,3.62],[1.55,4.10],[1.05,4.32],[.4,4.36],[-.4,4.36],[-1.05,4.32],[-1.55,4.10],[-1.93,3.62],[-2.05,2.95],[-2.05,.4,.75],[-2.05,-.5,.45]]:[[2.08,-.5,.5],[2.08,.4,.8],[2.08,4.28],[2.0,4.36],[-2.0,4.36],[-2.08,4.28],[-2.08,.4,.8],[-2.08,-.5,.5]],N=[];
        loft(t('wall'),track,s=>sub(h.map(p=>[p[0]+L(s),...p.slice(1)]),.8,N),a,z,1.4,{uv:.2,tint:soot,smooth:kind=='one',col:kind=='one'?[.95,.92,.86]:[1.4,1.38,1.34]});const g=o?-1:1;
        for(let s=Math.ceil(a/(kind=='one'?9:12))*(kind=='one'?9:12);s<z;s+=kind=='one'?9:12)lamp(s,L(s)+g*1.90,3.1,g);
        cables((s,k)=>[L(s)-g*(1.99-k*.004),1.9+k*.15],4);for(let s=a+2;s<z;s+=3)t('dark').box(.05,.72,.06,at(s,L(s)-g*2.03,2.1),[1,.95,.85]);
        if(kind=='box')for(let s=Math.ceil(a/7)*7+3.5;s<z-1;s+=7){t('dark').box(.02,2.15,.62,at(s,L(s)+g*2.072,1.1),[.10,.10,.10]);for(const e of[-.36,.36])t('wall').box(.07,2.25,.09,at(s+e,L(s)+g*2.05,1.1),[1.5,1.45,1.4],.4)}
        else for(let s=Math.ceil(a/11)*11+5;s<z-1;s+=11){t('dark').box(.02,1.9,.8,at(s,L(s)-g*2.042,1.0),[.12,.12,.12])}}
    }else{
      const q=PLAN.findIndex(v=>v[0]==A),lp=(s,l,y,c)=>lamps.add(track.point(s,l,y),c);lp.raw=(p,c)=>lamps.add(p,c);
      await station(PLAT.find(p=>Math.abs(p.s-(A+Z)/2)<2),{track,mats,G,a,z,em,lamp:lp,t,near:[PLAN[q-1][2],PLAN[q+1][2]],at});
    }
    // where one kind of tunnel meets another stands a wall of concrete, more than half a metre thick, with the smaller openings in it. Without it the partition between two tubes was thin as paper there, and one looked past the walls into the open (the user, B 266 and B 304)
    if(j==n-1){const q=PLAN.findIndex(v=>v[0]==A),X=PLAN[q+1],tube=k=>k=='one'||k=='box';if(X&&X[0]==Z&&kind!='hall'&&X[2]!='hall'){const s=Z,k=tube(kind)&&tube(X[2])?'one':tube(kind)?kind:tube(X[2])?X[2]:'arch',H=hole(k,s,sep(s)).map(h=>k=='arch'?/* the room is lower than the arch: above its ceiling there was nothing (the user, B 40 inbound) */h.map(v=>new T.Vector2(v.x,Math.min(v.y,4.40))).filter((v,i,A)=>!i||v.distanceTo(A[i-1])>.02):h),w=sep(s)+3.4,sh=new T.Shape([[3.4,-.9],[3.4,6.3],[-w,6.3],[-w,-.9]].map(p=>new T.Vector2(...p)));for(const h of H)sh.holes.push(new T.Path(h));const e=tube(kind)&&!tube(X[2])?1:tube(X[2])?-1:0;
      t('wall').add(new T.ExtrudeGeometry(sh,{depth:.62,bevelEnabled:false,curveSegments:1}),at(s+(e>0?.02:e<0?.60:.31),0,0),[.62,.58,.50],.2);for(const h of H)for(let i=0;i<h.length-1;i++){const u=h[i],v=h[i+1],d=Math.hypot(v.x-u.x,v.y-u.y);if(d<.05)continue;t('wall').box(d+.06,.17,.10,at(s+(e>0?.05:e<0?-.05:.34),(u.x+v.x)/2,(u.y+v.y)/2,Math.atan2(v.y-u.y,v.x-u.x)),[.95,.90,.80],.4)}}}
    G.add(trackPiece(track,B,a,z,[{lat:()=>0,third:'bo'},{lat:s=>-sep(s),third:'bi'}],{seed:7,dim:.8,sun:false}));
    for(const k in b)if(b[k].i.length)G.add(b[k].mesh(Q[k],false));const e=em.mesh(glow,false);G.add(e);const h=haloMesh(track,halo);if(h)G.add(h);deep.add(G);pieces?.add(G,a,z,420);IV.push({G,a,z,kind})}}
  // the lamps are all known: work out the dirt and the light
  for(const v of IV){await calmly(survey(v.G,track,sOf));await calmly(lamps.bake(v.G));v.G.traverse(e=>{if(!e.isInstancedMesh)return;const n=e.count,A=new Float32Array(n*3),D=new Float32Array(n*4),W=new Float32Array(n*3),q=new T.Matrix4(),o=[];for(let i=0;i<n;i++){e.getMatrixAt(i,q);const x=q.elements,s=sOf(x[12],x[14]);lamps.at(x[12],x[13]+.1,x[14],o);A.set([o[0],o[1],o[2]],i*3);D.set([o[3],o[4],o[5],under(s)],i*4);W.set([s,0,-.2],i*3)}e.geometry.setAttribute('aL',new T.InstancedBufferAttribute(A,3));e.geometry.setAttribute('aD',new T.InstancedBufferAttribute(D,4));e.geometry.setAttribute('aG',new T.InstancedBufferAttribute(W,3))})}
  return{deep,lamps,sOf}}
