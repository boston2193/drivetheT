import{PHONE}from './phone.js';
import * as T from 'three';
// Collects many small shapes into one mesh, and sweeps cross-sections along the track.
const v=new T.Vector3(),n3=new T.Matrix3();
export class Builder{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  add(g,m,col=[1,1,1],uvs=1){
    const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,b=this.p.length/3;
    n3.getNormalMatrix(m);
    for(let k=0;k<P.count;k++){
      v.fromBufferAttribute(P,k).applyMatrix4(m);this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(N,k).applyMatrix3(n3).normalize();this.n.push(v.x,v.y,v.z);
      this.u.push(U?U.getX(k)*uvs:0,U?U.getY(k)*uvs:0);this.c.push(...col);
    }
    if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k);
    return this;
  }
  // box with metre-scaled UVs so textures keep a constant size
  box(w,h,d,m,col=[1,1,1],s=.25){
    const g=new T.BoxGeometry(w,h,d),U=g.attributes.uv,N=g.attributes.normal;
    for(let k=0;k<U.count;k++){const x=Math.abs(N.getX(k))>.5,y=Math.abs(N.getY(k))>.5;U.setXY(k,U.getX(k)*(x?d:w)*s,U.getY(k)*(y?d:h)*s)}
    return this.add(g,m,col);
  }
  quad(a,b,c,d,uv,col=[1,1,1]){
    const k=this.p.length/3,x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2];
    let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;const l=Math.hypot(nx,ny,nz)||1;
    this.p.push(...a,...b,...c,...d);for(let q=0;q<4;q++){this.n.push(nx/l,ny/l,nz/l);this.c.push(...col)}
    this.u.push(...uv);this.i.push(k,k+1,k+2,k,k+2,k+3);
  }
  // profile: [[lateral,height,(shade)],...] left to right over the top = facing outwards
  sweep(track,prof,s0,s1,ds,{lat=()=>0,y=()=>0,uv=.25,col=[1,1,1],smooth=false,u0=0}={}){
    const N=Math.max(1,Math.ceil((s1-s0)/ds)),fr=[];
    for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N;fr.push([s,track.frame(s),lat(s),y(s)])}
    let along=u0;
    for(let k=0;k<prof.length-1;k++){
      const A=prof[k],B=prof[k+1],dl=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dl,dy);if(L<1e-6)continue;
      let na=[-dy/L,dl/L],nb=na;
      if(smooth){const f=(X,Y)=>{const a=Y[0]-X[0],b=Y[1]-X[1],l=Math.hypot(a,b)||1;return[-b/l,a/l]};
        if(k>0){const q=f(prof[k-1],A);na=[na[0]+q[0],na[1]+q[1]]}if(k<prof.length-2){const q=f(B,prof[k+2]);nb=[nb[0]+q[0],nb[1]+q[1]]}
        for(const q of[na,nb]){const l=Math.hypot(...q)||1;q[0]/=l;q[1]/=l}}
      const base=this.p.length/3,ca=A[2]??1,cb=B[2]??1;
      for(const[s,f,l,yy]of fr)for(const[P,nn,uu,sh]of[[A,na,along,ca],[B,nb,along+L,cb]]){
        this.p.push(f.x+f.rx*(l+P[0]),f.y+yy+P[1],f.z+f.rz*(l+P[0]));this.n.push(f.rx*nn[0],nn[1],f.rz*nn[0]);
        this.u.push((s-s0)*uv,uu*uv);this.c.push(col[0]*sh,col[1]*sh,col[2]*sh);
      }
      for(let i=0;i<N;i++){const a=base+i*2;this.i.push(a,a+1,a+3,a,a+3,a+2)}
      along+=L;
    }
    return this;
  }
  geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i);g.computeBoundingSphere();if(PHONE)this.p=this.n=this.u=this.c=this.i=[];/* the working lists are four times the size of the finished shape */return g;
  }
  mesh(mat,cast=true,recv=true){const m=new T.Mesh(this.geometry(),mat);m.castShadow=cast;m.receiveShadow=recv;return m}
}
// turn a flat shape over, so that it can be seen from behind too (mirroring it and turning it round only gives the same side again)
export const flip=g=>{const i=g.index,N=g.attributes.normal;for(let k=0;k<i.count;k+=3){const a=i.getX(k);i.setX(k,i.getX(k+1));i.setX(k+1,a)}for(let k=0;k<N.count;k++)N.setXYZ(k,-N.getX(k),-N.getY(k),-N.getZ(k));return g};
export const M=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s));
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// Sweep whose cross-section can change along the way. Points right -> left over the top face inwards, left -> right outwards.
export function loft(b,track,fn,s0,s1,ds,{uv=.25,col=[1,1,1],smooth=false,tint=null,u0=s0,real=false/* the pattern keeps its size where the shape gets wider */}={}){
  const N=Math.max(1,Math.ceil((s1-s0)/ds)),R=[];for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N;R.push([s,track.frame(s),fn(s)])}const m=R[0][2].length;let along=0;const own=real?R.map(()=>0):null;
  for(let k=0;k<m-1;k++){const base=b.p.length/3,A0=R[0][2][k],B0=R[0][2][k+1],L0=Math.hypot(B0[0]-A0[0],B0[1]-A0[1]),al0=along;if(L0<1e-5&&!own)continue;
    for(const[ri,[s,f,p]]of R.entries()){const A=p[k],B=p[k+1],L=own?Math.hypot(B[0]-A[0],B[1]-A[1]):L0,along=own?own[ri]:al0;if(own)own[ri]+=L;const nr=(U,V)=>{const x=V[0]-U[0],y=V[1]-U[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]};let na=nr(A,B),nb=na;if(smooth){if(k>0){const q=nr(p[k-1],A);if(q[0]*na[0]+q[1]*na[1]>.6)na=[na[0]+q[0],na[1]+q[1]]}if(k<m-2){const q=nr(B,p[k+2]);if(q[0]*nb[0]+q[1]*nb[1]>.6)nb=[nb[0]+q[0],nb[1]+q[1]]}}
      for(const[P,n,u,h]of[[A,na,along,A[2]??1],[B,nb,along+L,B[2]??1]]){const l=Math.hypot(...n)||1;b.p.push(f.x+f.rx*P[0],f.y+P[1],f.z+f.rz*P[0]);b.n.push(f.rx*n[0]/l,n[1]/l,f.rz*n[0]/l);b.u.push((s-u0)*uv,u*uv);const q=h*(tint?tint(s,P[0],P[1]):1);b.c.push(col[0]*q,col[1]*q,col[2]*q)}}
    for(let i=0;i<N;i++){const a=base+i*2;b.i.push(a,a+1,a+3,a,a+3,a+2)}along+=L0}
}

// One long shape cut into stretches along the ground, so the graphics chip only gets the ones in sight. They share the same points; each knows its own part of the list of triangles.
export function slices(root,step=130,min=2e4){const L=[];root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry.index&&o.geometry.index.count/3>=min&&!Array.isArray(o.material)&&!o.material.transparent&&o.onBeforeRender===T.Object3D.prototype.onBeforeRender)L.push(o)});
  for(const o of L){const g=o.geometry,I=g.index.array,P=g.attributes.position,by=new Map();for(let i=0;i<I.length;i+=3){const a=I[i],k=Math.floor(P.getX(a)/step)*4096+Math.floor(P.getZ(a)/step);let q=by.get(k);if(!q)by.set(k,q=[]);q.push(I[i],I[i+1],I[i+2])}
    if(by.size<3)continue;const J=new I.constructor(I.length),ix=new T.BufferAttribute(J,1),v=new T.Vector3();let n=0;for(const q of by.values()){const b=new T.Box3();J.set(q,n);for(let i=0;i<q.length;i++)b.expandByPoint(v.fromBufferAttribute(P,q[i]));const p=new T.BufferGeometry();for(const k in g.attributes)p.setAttribute(k,g.attributes[k]);p.setIndex(ix);p.setDrawRange(n,q.length);p.boundingBox=b;p.boundingSphere=b.getBoundingSphere(new T.Sphere());n+=q.length;
      const m=new T.Mesh(p,o.material);m.name=o.name;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.visible=o.visible;m.matrix.copy(o.matrix);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.layers.mask=o.layers.mask;m.userData=o.userData;m.customDepthMaterial=o.customDepthMaterial;o.parent.add(m)}
    o.removeFromParent()}return root}

// where along the line is this point? Asked millions of times while loading, so each square of the map keeps the points around it in one plain list, and the last answer is kept too.
// grid: Map 'i,j' (30 m squares) -> [[x,z,s],...]; miss: the answer when nothing is near
export function whereabouts(grid,miss){const near=new Map();let lx,lz,lq;return(x,z)=>{if(x===lx&&z===lz)return lq;const i=Math.floor(x/30),j=Math.floor(z/30),k=i*65536+j;let L=near.get(k);if(!L){const o=[];for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++)for(const e of grid.get(a+','+c)||[])o.push(e[0],e[1],e[2]);near.set(k,L=new Float64Array(o))}
  let b=1e9,q=miss;for(let n=0;n<L.length;n+=3){const u=L[n]-x,v=L[n+1]-z,d=u*u+v*v;if(d<b){b=d;q=L[n+2]}}lx=x;lz=z;return lq=q}}
