import*as T from'three';import{Builder,M}from'../geo.js';import{carGeometry,PAINT}from'../outdoor.js';import{PHONE}from'../phone.js';
// Parking garages: open decks one above the other, with a parapet round each, columns, a core with the stairs, and the cars on them. looks: how they differ
// list: [height, levels, x, z, …]. A garage under GROUND is never closed: you look right into it from the train
const area=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return a/2},ins=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
export const LOOK={wall:[.78,.74,.66],band:1.15,post:[.72,.68,.60],roof:[.5,.5,.5]};
export function*garages({list,ground,mats,lamps,r,U,looks}){
  if(!list.length)return;const con=new Builder(),pnt=new Builder(),em=new Builder(),cars=[];
  for(const g of list){const k={...LOOK,...looks?.(g)},P=[];for(let i=2;i<g.length;i+=2)P.push([g[i],g[i+1]]);if(area(P)<0)P.reverse();let y0=1e9;for(const p of P)y0=Math.min(y0,ground(...p));y0=Math.max(.8,y0);const n=Math.max(1,g[1]),H=g[0]/(n-.4),V=P.map(p=>new T.Vector2(...p)),t=T.ShapeUtils.triangulateShape(V,[]);
    const slab=(y,up,c)=>{const b=con,q=b.p.length/3;for(const p of P){b.p.push(p[0],y,p[1]);b.n.push(0,up,0);b.u.push(p[0]*.12,p[1]*.12);b.c.push(...c)}for(const[a,e,f]of t){const A=V[a],B=V[e],D=V[f];((B.x-A.x)*(D.y-A.y)-(B.y-A.y)*(D.x-A.x)>0)==(up>0)?b.i.push(q+a,q+f,q+e):b.i.push(q+a,q+e,q+f)}};
    for(let f=0;f<=n-1+(k.lid?1:0);f++){const y=y0+(f?f*H:.12);slab(y,1,f==n-1?k.roof:[.42,.41,.39]);if(f)slab(y-.42,-1,[.40,.39,.37]);
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)continue;const ry=Math.atan2(b[0]-a[0],b[1]-a[1]),m=(o,h,w=0)=>M(a[0]+(b[0]-a[0])*o,h,a[1]+(b[1]-a[1])*o,ry).multiply(M(w,0,0));
        if(f||k.low){con.box(.28,k.band+.45,l+.25,m(.5,y+(k.band-.45)/2),k.wall);if(k.stripe)pnt.box(.30,.16,l+.27,m(.5,y+k.band-.2),k.stripe)}
        const c=Math.max(1,Math.round(l/9));if(f<n-1||k.lid)for(let q=0;q<=c;q++)con.box(.5,H-.4,.5,m(q/c,y+(H-.4)/2,-.35*0),k.post);
        // tube lights under every deck, near its edge
        if(f<n-1&&l>14)for(let q=.5;q<c;q+=2){const p=m(q/c,y+H-.55,1.8),v=new T.Vector3().setFromMatrixPosition(p);if(!ins(P,v.x,v.z)){v.setFromMatrixPosition(m(q/c,y+H-.55,-1.8));em.box(.12,.05,1.4,m(q/c,y+H-.55,-1.8))}else em.box(.12,.05,1.4,p);if(!PHONE&&q%4<1)lamps.push([v.x,v.y,v.z,.5,H-.6])}}
      // a dark core in the middle, so that you do not look out at the other side everywhere, and the cars in rows
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,L=0,e=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;e=Math.atan2(b[1]-a[1],b[0]-a[0])}x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);z0=Math.min(z0,a[1]);z1=Math.max(z1,a[1])}const cx=(x0+x1)/2,cz=(z0+z1)/2,D=Math.hypot(x1-x0,z1-z0)/2,cs=Math.cos(e),sn=Math.sin(e);
      if(f<n-1&&n>1){for(let u=-D;u<D;u+=9)for(let v=-D;v<D;v+=16){const x=cx+cs*u-sn*v,z=cz+sn*u+cs*v;if([[4,0],[-4,0],[0,4],[0,-4]].every(o=>ins(P,x+o[0],z+o[1])))con.box(.55,H-.4,.55,M(x,y+(H-.4)/2,z,-e),k.post.map(q=>q*.8))}}
      const full=k.full??.45;for(let v=-D,row=0;v<D;v+=row++%2?6.4:5.4)for(let u=-D;u<D;u+=2.75){if(r()>full*(f==n-1?.5:1)||cars.length>(PHONE?160:900))continue;const x=cx+cs*u-sn*v,z=cz+sn*u+cs*v;if([[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]].every(o=>ins(P,x+o[0],z+o[1])))cars.push(M(x,y+.02,z,-e+(r()<.5?0:Math.PI)))}
      yield}
    // the stairs: a tower at the first corner, a little taller than the rest
    if(n>1&&!k.plain){const p=P[0],q=P[Math.floor(P.length/2)],l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=p[0]+(q[0]-p[0])/l*4.5,z=p[1]+(q[1]-p[1])/l*4.5,e=Math.atan2(P[1][0]-p[0],P[1][1]-p[1]);con.box(5.6,g[0]+3.4,5.6,M(x,y0+(g[0]+3.4)/2-.3,z,e),k.core||k.wall.map(v=>v*.92));con.box(6.1,.3,6.1,M(x,y0+g[0]+3.2,z,e),k.wall)}}
  yield con.mesh(mats.concrete,true);if(pnt.i.length)yield pnt.mesh(mats.paint,false);
  if(em.i.length){const m=new T.MeshBasicMaterial({vertexColors:true}),o=em.mesh(m,false,false);o.onBeforeRender=()=>m.color.setScalar(U.lit.value>.2?5:1.1);yield o}
  if(cars.length){const m=new T.InstancedMesh(carGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.3}),cars.length),c=new T.Color();cars.forEach((q,i)=>{m.setMatrixAt(i,q);m.setColorAt(i,c.setHex(PAINT[r()*PAINT.length|0]))});m.receiveShadow=true;m.computeBoundingSphere();yield m}}
