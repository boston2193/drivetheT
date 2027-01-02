import{W,C,H,B as BC}from'./way.js';import{rest}from'../rest.js';import{PHONE}from'../phone.js';
import{soften,level}from'../track.js';
import * as T from 'three';
// Shared tools for Beacon Street: a fast mesh collector, and the route itself (the real line of the outbound track).
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const n3=new T.Matrix3(),q3=new T.Vector3();
export class Buf{
  constructor(){this.n=0;this.m=0;this.f=new Float32Array(11*1024);this.i=new Uint32Array(3072)}
  room(v,k){if((this.n+v)*11>this.f.length){const a=new Float32Array(Math.max(this.f.length*2,(this.n+v)*11));a.set(this.f);this.f=a}if(this.m+k>this.i.length){const a=new Uint32Array(Math.max(this.i.length*2,this.m+k));a.set(this.i);this.i=a}}
  v(x,y,z,a,b,c,u,v,r,g,h){const f=this.f,o=this.n*11;f[o]=x;f[o+1]=y;f[o+2]=z;f[o+3]=a;f[o+4]=b;f[o+5]=c;f[o+6]=u;f[o+7]=v;f[o+8]=r;f[o+9]=g;f[o+10]=h;return this.n++}
  // corners run counter-clockwise seen from outside; cb darkens or tints the last two corners differently from the first two
  quad(a,b,c,d,uv,col=[1,1,1],cb=col,nn=null){this.room(4,6);let nx,ny,nz;if(nn)[nx,ny,nz]=nn;else{const x1=c[0]-a[0],y1=c[1]-a[1],z1=c[2]-a[2],x2=d[0]-b[0],y2=d[1]-b[1],z2=d[2]-b[2];nx=y1*z2-z1*y2;ny=z1*x2-x1*z2;nz=x1*y2-y1*x2;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l}
    const k=this.n;this.v(a[0],a[1],a[2],nx,ny,nz,uv[0],uv[1],col[0],col[1],col[2]);this.v(b[0],b[1],b[2],nx,ny,nz,uv[2],uv[3],col[0],col[1],col[2]);this.v(c[0],c[1],c[2],nx,ny,nz,uv[4],uv[5],cb[0],cb[1],cb[2]);this.v(d[0],d[1],d[2],nx,ny,nz,uv[6],uv[7],cb[0],cb[1],cb[2]);
    const i=this.i;let m=this.m;i[m++]=k;i[m++]=k+1;i[m++]=k+2;i[m++]=k;i[m++]=k+2;i[m++]=k+3;this.m=m}
  add(g,mt,col=[1,1,1],uvs=1){const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,b=this.n,ix=g.index;this.room(P.count,ix?ix.count:P.count);n3.getNormalMatrix(mt);
    for(let k=0;k<P.count;k++){q3.fromBufferAttribute(P,k).applyMatrix4(mt);const x=q3.x,y=q3.y,z=q3.z;q3.fromBufferAttribute(N,k).applyMatrix3(n3).normalize();this.v(x,y,z,q3.x,q3.y,q3.z,U?U.getX(k)*uvs:0,U?U.getY(k)*uvs:0,col[0],col[1],col[2])}
    if(ix)for(let k=0;k<ix.count;k++)this.i[this.m++]=b+ix.getX(k);else for(let k=0;k<P.count;k++)this.i[this.m++]=b+k;return this}
  // a box standing on (x,y,z) and turned by yaw, measured in metres
  box(x,y,z,w,h,d,yaw=0,col=[1,1,1],uv=.5,bottom=false){const c=Math.cos(yaw),s=Math.sin(yaw),p=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c],X=w/2,Z=d/2,A=p(-X,0,Z),B=p(X,0,Z),C=p(X,0,-Z),D=p(-X,0,-Z),E=p(-X,h,Z),F=p(X,h,Z),G=p(X,h,-Z),H=p(-X,h,-Z),W=w*uv,V=h*uv,Q=d*uv;
    this.quad(A,B,F,E,[0,0,W,0,W,V,0,V],col);this.quad(B,C,G,F,[0,0,Q,0,Q,V,0,V],col);this.quad(C,D,H,G,[0,0,W,0,W,V,0,V],col);this.quad(D,A,E,H,[0,0,Q,0,Q,V,0,V],col);this.quad(E,F,G,H,[0,0,W,0,W,Q,0,Q],col);if(bottom)this.quad(D,C,B,A,[0,0,W,0,W,Q,0,Q],col)}
  // a round or square bar between two points
  bar(a,b,r,col=[1,1,1],n=6,r2=r){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1,ux=dx/l,uy=dy/l,uz=dz/l;let px=uy>.9||uy<-.9?1:0,py=px?0:1,pz=0;let ax=py*uz-pz*uy,ay=pz*ux-px*uz,az=px*uy-py*ux;const k=Math.hypot(ax,ay,az);ax/=k;ay/=k;az/=k;const bx=uy*az-uz*ay,by=uz*ax-ux*az,bz=ux*ay-uy*ax;this.room((n+1)*2,n*6);const o=this.n;
    for(let i=0;i<=n;i++){const t=i/n*6.28319,c=Math.cos(t),s=Math.sin(t),x=ax*c+bx*s,y=ay*c+by*s,z=az*c+bz*s;this.v(a[0]+x*r,a[1]+y*r,a[2]+z*r,x,y,z,i/n,0,...col);this.v(b[0]+x*r2,b[1]+y*r2,b[2]+z*r2,x,y,z,i/n,l,...col)}
    for(let i=0;i<n;i++){const q=o+i*2;this.i.set([q,q+2,q+1,q+1,q+2,q+3],this.m);this.m+=6}}
  geometry(){/* riders in one piece (marks = where each of them starts and ends): in a mixed order, the operator first, so that the first so many can be drawn (js/crowds.js thin) */let ends=null;if(this.marks?.length){const K=this.marks.map((q,i)=>[q,q[2]?-1:(i*.618034)%1]).sort((a,b)=>a[1]-b[1]),o=new Uint32Array(this.m);let n=0;ends=[];for(const[q]of K){o.set(this.i.subarray(q[0],q[1]),n);n+=q[1]-q[0];ends.push(n)}if(n==this.m)this.i.set(o);else ends=null}
    const g=new T.BufferGeometry(),f=this.f.slice(0,this.n*11),b=new T.InterleavedBuffer(f,11);for(const[k,s,o]of[['position',3,0],['normal',3,3],['uv',2,6],['color',3,8]])g.setAttribute(k,new T.InterleavedBufferAttribute(b,s,o));g.setIndex(new T.BufferAttribute(this.i.slice(0,this.m),1));g.computeBoundingSphere();if(ends)g.userData.riders={ends,keep:this.marks.filter(q=>q[2]).length};if(PHONE){this.f=this.i=null}return g}
  mesh(mat,cast=true,recv=true){const m=new T.Mesh(this.geometry(),mat);m.castShadow=cast;m.receiveShadow=recv;return m}
}
// buckets of Bufs: one per material per block of street, so whole blocks drop out when they are behind you
export const BLOCK=110;
export class Blocks{
  constructor(){this.b=new Map()}
  at(s,k){const i=Math.floor(s/BLOCK),q=i+'|'+k;let b=this.b.get(q);if(!b)this.b.set(q,b=new Buf());return b}
  build(mats,opt={}){const G=new T.Group();this.tris=0;for(const[q,b]of this.b){if(!b.m)continue;const[i,k]=q.split('|'),o=opt[k]||{},m=b.mesh(mats[k],o.cast!==false,o.recv!==false);m.userData={k,block:+i,far:o.far||1e9};if(o.order)m.renderOrder=o.order;this.tris+=b.m/3;G.add(m)}this.b.clear();return G}
  // the same, a little at a time (js/rest.js)
  async settle(mats,opt={}){const G=new T.Group();this.tris=0;for(const[q,b]of this.b){await rest();if(!b.m)continue;const[i,k]=q.split('|'),o=opt[k]||{},m=b.mesh(mats[k],o.cast!==false,o.recv!==false);m.userData={k,block:+i,far:o.far||1e9};if(o.order)m.renderOrder=o.order;this.tris+=b.m/3;G.add(m)}this.b.clear();return G}
}
export const TRACK2=-3.1,PORTAL=352,LAST=W.last;
export class Route{
  constructor(d){d.c=soften(d.c,d.step,()=>8);d.yT=level(d.yT,d.step,9);this.d=d;this.step=d.step;this.a=d.c;this.n=d.c.length/2;this.len=d.len;this.end=(this.n-2)*d.step;
    // past the end of the mapped line the street simply runs on as it was
    const e=Math.floor((d.len-24)/d.step);for(const k of['yT','yN','yS','hN','hS','fN','fS','nI','nO','sI','sO','lN','lS','dN','dS'])for(let i=e;i<d[k].length;i++)d[k][i]=d[k][e];
    for(const k of['dN','dS']){const v=d[k],o=v.slice();for(let i=0;i<v.length;i++){let t=0,n=0;for(let j=-2;j<=2;j++){t+=v[clamp(i+j,0,v.length-1)];n++}o[i]=t/n>.5?1:0}d[k]=o}
    // the bank between Brandon Hall and Washington Square is taller and steeper than the coarse survey heights show
    if(C)for(let i=0;i<d.yN.length;i++){const s=i*d.step,k=ss(2212,2320,s)*(1-ss(2725,2832,s));d.yN[i]+=3.1*k;d.hN[i]+=4.2*k;d.fN[i]+=4*k}
    // Cleveland Circle is level: road, tracks and pavement meet at one height, with angled parking north of the tracks
    if(C)for(let i=0;i<d.yN.length;i++){const s=i*d.step,k=ss(4050,4085,s);if(k)for(const q of['yN','yS','hN','hS'])d[q][i]=lerp(d[q][i],d.yT[i]+.12,k);if(s>4134&&s<4192)d.dN[i]=1}
    // the yard of the loop at Heath Street is level with the road; the hill begins behind it
    if(H)for(let i=0;i<d.yN.length;i++){const s=i*d.step,k=ss(2950,2976,s)*(1-ss(3146,3180,s));d.hS[i]=lerp(d.hS[i],d.yS[i]-.9,k);d.fS[i]=lerp(d.fS[i],lerp(d.yS[i],d.fS[i],.5),k)}
    // the yard at Boston College is level, with the avenue on one side and the woods on the other
    if(BC)for(let i=0;i<d.yN.length;i++){const s=i*d.step,k=ss(6832,6850,s)*(1-ss(6972,6996,s));d.hN[i]=lerp(d.hN[i],42.0,k);d.fN[i]=lerp(d.fN[i],41.9,k)}
    /* a fourth value: this crossing has no traffic light, only STOP signs (OpenStreetMap, 28 Dec 2026) */this.gaps=d.gaps.filter(g=>g[0]<d.len-20);if(C)for(const g of this.gaps)if(['Westbourne Terrace','Winthrop Road','Strathmore Road','Ayr Road'].includes(g[2]))g[3]=true}
  xz(s){const f=clamp(s/this.step,1,this.n-2.001),i=Math.floor(f),t=f-i,a=this.a,o=[0,0];for(let k=0;k<2;k++){const p=a[i*2-2+k],q=a[i*2+k],r=a[i*2+2+k],w=a[i*2+4+k]??2*r-q;o[k]=.5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t*t*t)}return o}
  frame(s){const e=clamp(s,6,(this.n-3)*this.step-2),[x,z]=this.xz(s),[a,b]=this.xz(e-1.5),[c,d]=this.xz(e+1.5),l=Math.hypot(c-a,d-b),tx=(c-a)/l,tz=(d-b)/l;return{x,z,tx,tz,rx:-tz,rz:tx}}
  yaw(s){const f=this.frame(s);return Math.atan2(-f.tx,-f.tz)} // turns -Z to point outbound
  g(k,s){const v=this.d[k],f=clamp(s/this.step,0,v.length-1.001),i=Math.floor(f);return v[i]+(v[i+1]-v[i])*(f-i)}
  yT(s){return this.g('yT',s)}
  // do the cars drive on the rails here?
  street(s){return!!this.d.st&&this.d.st[clamp(Math.round(s/this.step),0,this.n-1)]>0}
  // tarmac from kerb to kerb, tracks and all: the bridge over the Turnpike, and the avenue beyond the last stop
  paved(s){return BC&&(s>W.split||this.d.x.paved.some(q=>s>q[0]&&s<q[1]))}
  // the narrow second road beside the avenue: [inner kerb, outer kerb, height], or null where there is none
  sv(g,s){if(!BC)return null;const x=this.d.x,K=g>0?['rA','rB','rY']:['mA','mB','mY'],i=clamp(Math.round(s/this.step),0,this.n-1);if(!x[K[0]][i])return null;const f=clamp(s/this.step,0,this.n-1.001),a=Math.floor(f),t=f-a;return K.map(k=>{const p=x[k][a]||x[k][a+1],q=x[k][a+1]||x[k][a];return p+(q-p)*t})}
  // the outer edge of the whole street on side g, and how high it lies
  out(g,s){const v=this.sv(g,s);return v?v[1]:this.g(g>0?'nO':'sO',s)}
  outY(g,s){const v=this.sv(g,s);return v?v[2]:this.g(g>0?'yN':'yS',s)}
  bridge(s){return BC&&s>this.d.x.bridge[0]&&s<this.d.x.bridge[1]}
  // height of the land at (s,w), before kerbs
  H(s,w){const g=k=>this.g(k,s);if(s<480){if(w>-4.72&&w<1.82)return s<PORTAL?g('yN'):g('yT');}
    const E=s<480?[-4.75,1.85]:[-4.9,2.0],yT=s<480?null:g('yT');
    if(w<0){if(BC){const q=this.wide(-1,s,-w);if(q!=null)return q}const a=g('sI'),b=g('sO'),y=g('yS');if(w>E[0])return yT??y;if(w>-a)return yT==null?y:lerp(yT,y,clamp((E[0]-w)/(E[0]+a),0,1));if(w>-b-5)return y;const h=g('hS'),k=Math.max(H&&s>2950&&s<3180?lerp(40,70,ss(2950,2976,s)*(1-ss(3146,3180,s))):40,b+12);if(w>-k)return lerp(y,h,(-w-b-5)/(k-b-5));return lerp(h,g('fS'),clamp((-w-k)/(110-k),0,1))}
    if(BC){const q=this.wide(1,s,w);if(q!=null)return q}const a=g('nI'),b=g('nO'),y=g('yN');if(w<E[1])return yT??y;if(w<a){if(yT==null)return y;const t=clamp((w-E[1])/(a-E[1]),0,1);return lerp(yT,y,lerp(t,ss(.06,.94,t),clamp((y-yT-1.5)/2,0,1)))};if(w<b+5)return y;const h=g('hN'),k=Math.max(40,b+12);if(w<k)return lerp(y,h,(w-b-5)/(k-b-5));return lerp(h,g('fN'),clamp((w-k)/(110-k),0,1))}
  // the B: outside the avenue's own kerb come a bank, the second road, and then the land
  wide(g,s,a){const m=this.g(g>0?'nO':'sO',s);if(a<=m)return null;const v=this.sv(g,s),y0=this.g(g>0?'yN':'yS',s);let b=m,y=y0;if(v){if(a<v[0])return lerp(y0,v[2],ss(m+1,v[0]-.6,a));if(a<=v[1])return v[2];b=v[1];y=v[2]}const br=this.bridge(s);if(a<=b+(br?3.2:5))return y;const h=this.g(g>0?'hN':'hS',s),k=br?b+3.5:Math.max(40,b+12);if(a<k)return lerp(y,h,(a-b-(br?3.2:5))/(k-b-(br?3.2:5)));return lerp(h,this.g(g>0?'fN':'fS',s),clamp((a-k)/(110-k),0,1))}
  pt(s,w,up=0){const f=this.frame(s);return[f.x+f.rx*w,this.H(s,w)+up,f.z+f.rz*w]}
  at(s,w,y){const f=this.frame(s);return[f.x+f.rx*w,y,f.z+f.rz*w]}
  loc(x,z){const a=this.a;let b=1e18,k=0;for(let i=0;i<this.n;i+=5){const e=(a[i*2]-x)**2+(a[i*2+1]-z)**2;if(e<b){b=e;k=i}}for(let i=Math.max(0,k-5),e=Math.min(this.n-1,k+5);i<=e;i++){const q=(a[i*2]-x)**2+(a[i*2+1]-z)**2;if(q<b){b=q;k=i}}const s=k*this.step,f=this.frame(s),dx=x-a[k*2],dz=z-a[k*2+1];return[s+dx*f.tx+dz*f.tz,dx*f.rx+dz*f.rz]}
  gap(s,pad=0){for(const g of this.gaps)if(Math.abs(s-g[0])<g[1]/2+pad)return g;return null}
  mouth(s,side,pad=0){for(const m of this.d.mouths)if(m[1]==side&&Math.abs(s-m[0])<m[2]/2+1.2+pad)return m;return null}
}
