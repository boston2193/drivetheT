import*as T from'three';import{M,Builder}from'./geo.js';import{signTexture}from'./signs.js';import{PHONE}from'./phone.js';
// Charles/MGH at the Boston end, as everybody knows it from the traffic circle: two halls of greenish glass, curved like the bow of a ship, with a leaning edge of steel at the tip,
// stairs behind the panes, and pale green steel holding it all up. After photos and the descriptions in the station research; the sizes are estimates.
const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
export function glassHalls(track,c,ground,G,B,sign){
  const pane=new T.MeshStandardMaterial({color:0x9fc9bb,roughness:.05,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.1}),glass=new Builder(),W=(s,l,y)=>V(...track.point(s,c(s)+l,0)).setY(y);
  const bar=(b,p,q,w,col,d=w)=>{const k=q.clone().sub(p),n=k.length();if(n<.01)return;const m=new T.Matrix4(),z=k.multiplyScalar(1/n),x=V().crossVectors(Math.abs(z.y)>.9?V(1,0,0):UP,z).normalize(),y=V().crossVectors(z,x);m.makeBasis(x,y,z).setPosition(p.clone().add(q).multiplyScalar(.5));b.box(w,d,n,m,col)};
  const GRN=[.52,.62,.56],STL=[.80,.82,.84],DRK=[2.2,2.6,2.5];
  // [side, where it leaves the platform, tip (s, l), where it meets the ramp wall]
  for(const[g,A,P,Z]of[[1,[8788,12.55],[8800,30],[8820,5.3]],[-1,[8790,12.3],[8806,22.5],[8820,5.3]]]){
    const y0=ground+.02,rail=track.height(8802),fl=rail+1.16,y1=rail+5.9,N=PHONE?8:g>0?13:9,rows=[y0+1.0,y0+3.2,y0+5.4,fl+.1,fl+2.3,y1];
    // two bulging sides that meet at the tip
    const bez=(a,k,z,t)=>[0,1].map(i=>(1-t)*(1-t)*a[i]+2*t*(1-t)*k[i]+t*t*z[i]),K1=[A[0]-1.5,P[1]*.84],K2=[P[0]+(Z[0]-P[0])*.72,P[1]*.84],pl=[];
    for(let i=0;i<=N;i++)pl.push(bez(A,K1,P,i/N));for(let i=1;i<=N;i++)pl.push(bez(P,K2,Z,i/N));
    const lean=i=>1.9*Math.exp(-(((i-N)/(N*.34))**2)),at=(i,y)=>{const[s,l]=pl[i],k=lean(i)*(y-y0)/(y1-y0);return W(s,g*(l+k),y)};
    for(let i=0;i<pl.length-1;i++){const q=(a,b)=>{const P4=[at(i,a),at(i+1,a),at(i+1,b),at(i,b)].map(p=>p.toArray());glass.quad(...P4,[0,0,1,0,1,1,0,1])};for(let j=0;j<rows.length-1;j++)q(rows[j],rows[j+1]);
      // the low wall of pale granite, the bars, the cornice
      for(const[u,v]of[[i,i+1]]){const a=at(u,y0+.45),b=at(v,y0+.45);bar(B.gra,a,b,.42,[1.0,.98,.94],1.1)}
      for(const y of rows)bar(B.irn,at(i,y),at(i+1,y),.07,DRK,y==rows[3]?.5:.07);bar(B.pnt,at(i,y1+.18),at(i+1,y1+.18),.5,[.72,.74,.75],.34)}
    for(let i=0;i<pl.length;i++)if(i!=N){bar(B.irn,at(i,y0+1),at(i,y1),.06,DRK);if(i%3==1){const[s,l]=pl[i],q=.9;for(const[a,b]of[[y0,fl],[fl,y1]])bar(B.pnt,W(s,g*(l-q),a),W(s,g*(l-q),b),.16,GRN);bar(B.pnt,W(s,g*(l-q),y1-.3),W(s,g*Math.max(5.6,l-9),y1-.3),.14,GRN)}}
    bar(B.pnt,at(N,y0),at(N,y1+.9).add(at(N,y1).sub(at(N,y0)).multiplyScalar(.04)),.34,STL,.5);
    // roof, and the floor at platform height with a hole for the stairs
    const poly=(y,k,b,col,f)=>{const sh=pl.map((_,i)=>{const p=at(i,y),m=W(8806,g*9,y);return p.sub(m).multiplyScalar(k).add(m)}),ix=T.ShapeUtils.triangulateShape(sh.map(p=>new T.Vector2(p.x,p.z)),[]);for(const t of ix)for(const r of[t,[t[0],t[2],t[1]]]){const[u,v,w]=r.map(i=>sh[i].toArray());b.quad(u,v,w,w,[0,0,1,0,1,1,1,1],col)}};
    poly(y1+.35,1.05,B.pnt,[.78,.79,.78]);poly(y1-.02,.985,B.pnt,[.60,.62,.62]);poly(y0+.02,.99,B.con,[.62,.60,.57]);
    // the stairs: two flights along the viaduct, seen from the street through the glass
    {const s0=8794,l=g*(g>0?15.6:13.6),n=16,h=(fl-y0)/2;for(const[k,d]of[[0,1],[1,-1]])for(let i=0;i<n;i++){const s=s0+(d>0?i:n-1-i)*.42+(k?0:0),y=y0+h*k+h*(i+1)/n,p=W(s,l+g*k*2.3,y-.09).toArray();B.con.box(2.1,.18,.44,M(p[0],p[1],p[2],track.yaw(s)),[.80,.78,.74])}
      const m=W(s0+n*.42+1,l+g*1.15,y0+h-.1).toArray();B.con.box(4.5,.2,1.8,M(m[0],m[1],m[2],track.yaw(s0+8)),[.80,.78,.74]);const u=W(s0-1.6,l-g*.4,fl-.12).toArray();B.con.box(7.2,.24,2.6,M(u[0],u[1],u[2],track.yaw(s0)),[.80,.78,.74]);
      for(const[k,d]of[[0,1],[1,-1]])for(const e of[-1.05,1.05]){const a=s0+(d>0?0:n*.42),z=s0+(d>0?n*.42:0);bar(B.irn,W(a,l+g*k*2.3+e,y0+h*k+1.0),W(z,l+g*k*2.3+e,y0+h*(k+1)+1.0),.05,[3,3,3])}}
    // lamps on the steel: warm in the evening
    for(let i=2;i<pl.length-2;i+=2){const[s,l]=pl[i],p=W(s,g*(l-2.2),y1-.55).toArray(),q=W(s,g*(l-2.2),fl-.7).toArray();for(const o of[p,q])B.em.box(.26,.16,1.3,M(o[0],o[1],o[2],track.yaw(s)),[1,.92,.78])}
    // doors on the side towards the circle, a folded canopy, and the sign with the words everybody obeys
    {const i=Math.round(N*.55),a=at(i,y0),b=at(i+1,y0),mid=a.clone().add(b).multiplyScalar(.5),dir=b.clone().sub(a).setY(0).normalize(),nrm=V(dir.z,0,-dir.x);const ctr=W(8806,g*9,y0);if(mid.clone().add(nrm).distanceTo(ctr)<mid.distanceTo(ctr))nrm.negate();const yaw=Math.atan2(nrm.x,nrm.z),on=(o,y,x=0)=>{const p=mid.clone().addScaledVector(nrm,o).addScaledVector(dir,x);return M(p.x,y0+y,p.z,yaw)};
      B.irn.box(3.4,2.7,.16,on(.20,1.35),[1,1.1,1.1]);for(const x of[-.85,.85])B.win.box(1.45,2.3,.18,on(.24,1.2,x),[1,1,1]);B.pnt.box(4.6,.10,2.4,on(1.3,3.0).multiply(M(0,0,0,0,.16)),STL);for(const x of[-2,2])bar(B.irn,mid.clone().addScaledVector(nrm,2.2).addScaledVector(dir,x).setY(y0),mid.clone().addScaledVector(nrm,2.2).addScaledVector(dir,x).setY(y0+3.15),.10,[4,4,4]);
      const q=new T.Mesh(new T.PlaneGeometry(4.2,.62),new T.MeshStandardMaterial({map:sign('CHARLES/MGH   TO TRAINS, EVENTUALLY'),roughness:.4}));q.applyMatrix4(on(2.56,3.55));G.add(q);B.pnt.box(4.35,.74,.10,on(2.50,3.55),[.86,.86,.84]);
      // bollards and bicycles that will not be there tomorrow
      for(let k=-3;k<=3;k++){const p=mid.clone().addScaledVector(nrm,4.2).addScaledVector(dir,k*1.5);B.pnt.add(new T.CylinderGeometry(.11,.11,.95,10),M(p.x,y0+.47,p.z),[.42,.43,.44])}}
  }
  const q=glass.mesh(pane,false);q.castShadow=q.receiveShadow=false;q.renderOrder=5;G.add(q)}
