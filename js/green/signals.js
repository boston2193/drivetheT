import * as T from 'three';
import{M}from '../geo.js';import{cv,ctex}from '../train.js';import{Buf}from '../beacon/core.js';
// The two kinds of signal the Green Line meets above ground.
// Street: a black three-section head for the trolleys only. Always white, never a color (user): stop is a bar lying down, caution a triangle, go a bar standing up, all in little LED dots.
// Private way: a heavy cast head with three round glasses, green, red and yellow from the top, and a cream number plate underneath.
const BLK=[.016,.017,.018],LENS=[.030,.034,.034];
const dots=ok=>{const P=[],N=[],U=[],p=.0165,k=.0056;for(let r=-9;r<=9;r++)for(let c=-9;c<=9;c++){const x=(c+(r&1?.5:0))*p,y=r*p*.88;if(!ok(x,y))continue;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(x+a*k,y+b*k,0);N.push(0,0,1);U.push(0,0)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g};
const FACE={r:[(x,y)=>Math.abs(x)<.128&&Math.abs(y)<.032,[3.4,3.4,3.3],[[.25,.066]]],y:[(x,y)=>y>-.092&&y<.105&&Math.abs(x)<(.105-y)*.56,[3.4,3.4,3.3]],g:[(x,y)=>Math.abs(x)<.032&&Math.abs(y)<.128,[3.4,3.4,3.3]]};let geo;
// m: a Buf for the housing; lit: {r,y,g} Bufs for the lights; P: the middle of the head; yaw: the way it faces
export function trolleyHead(m,lit,P,yaw){geo??=Object.fromEntries(Object.entries(FACE).map(([k,f])=>[k,dots(f[0])]));const nx=Math.sin(yaw),nz=Math.cos(yaw),at=(y,o)=>[P[0]+nx*o,P[1]+y,P[2]+nz*o];
  ['r','y','g'].forEach((c,i)=>{const y=(1-i)*.365;m.box(...at(y-.176,0),.35,.352,.20,yaw,BLK);for(const e of[-1,1])for(const b of[-.12,.12]){const q=at(y+b,.06);m.box(q[0]+Math.cos(yaw)*e*.185,q[1],q[2]-Math.sin(yaw)*e*.185,.03,.03,.05,yaw,BLK)}
    m.add(new T.CircleGeometry(.152,24),M(...at(y,.104),yaw),LENS);m.add(new T.TorusGeometry(.158,.012,6,24),M(...at(y,.104),yaw),BLK);m.add(new T.CylinderGeometry(.168,.160,.30,18,1,true,.85,4.58),M(...at(y,.25),yaw,Math.PI/2),BLK);
    lit[c].add(geo[c],M(...at(y,.112),yaw),FACE[c][1])});
  m.add(new T.CylinderGeometry(.05,.075,.07,10),M(...at(.575,0)),BLK);m.add(new T.SphereGeometry(.05,10,8),M(...at(.62,0)),BLK);m.add(new T.CylinderGeometry(.085,.06,.16,12),M(...at(-.62,0)),BLK)}
// one trolley signal on its own post
export function trolleyPost(m,lit,foot,yaw,h=3.1){m.bar(foot,[foot[0],foot[1]+.16,foot[2]],.13,[.035,.04,.038],10,.09);m.bar([foot[0],foot[1]+.16,foot[2]],[foot[0],foot[1]+h-.6,foot[2]],.055,[.022,.060,.040],10,.05);trolleyHead(m,lit,[foot[0],foot[1]+h,foot[2]],yaw)}

// ---------- the signals along the D branch: they really watch the trolleys ahead
const OFF=[[.010,.050,.038],[.075,.012,.009],[.055,.030,.010]],ON=[[.25,5,2.6],[6,.22,.10],[5,2.5,.12]];
export class Blocks857{
  constructor({tk,d,HP,END,PORTAL,shift}){this.group=new T.Group();this.sig={1:[],[-1]:[]};const body=new Buf(),sep=s=>tk.sep(s);let num=841;
    for(const g of[1,-1]){const at=[g>0?PORTAL+60:END-150,...d.stops.map(q=>q[1]+g*(HP+7))].sort((a,b)=>a-b),all=[];at.forEach((s,i)=>{all.push(s);const e=at[i+1];if(e){const n=Math.floor((e-s)/620);for(let k=1;k<=n;k++)all.push(s+(e-s)*k/(n+1))}});
      for(let s of all){if(s<PORTAL+40||s>END-60)continue;for(const q of d.roads)if(Math.abs(s-q[0])<q[3]/2+9)s=q[0]-g*(q[3]/2+11);s=shift?.(s)??s;const o={s,g,n:num,now:-1,i:0};num+=g>0?2:1;this.sig[g].push(o)}this.sig[g].sort((a,b)=>(a.s-b.s)*g)}
    const list=[...this.sig[1],...this.sig[-1]];list.forEach((o,i)=>o.i=i);const N=list.length,cols=8,[c,x]=cv(1024,Math.ceil(N/cols)*96);x.fillStyle='#cfc9b4';x.fillRect(0,0,c.width,c.height);x.textAlign='center';x.textBaseline='middle';x.font='700 74px Helvetica,Arial';
    const plates=new Buf(),lens=this.lens=new T.InstancedMesh(new T.SphereGeometry(.128,20,8,0,6.284,0,1.0),new T.MeshBasicMaterial({color:0xffffff}),N*3),C=new T.Color(),rows=c.height/96;lens.frustumCulled=false;
    list.forEach((o,i)=>{const{s,g}=o,l=g>0?2.42:-sep(s)-2.42,yaw=tk.yaw(s)+(g>0?0:Math.PI),nx=Math.sin(yaw),nz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),b=tk.point(s,l,-.3),W=(u,y,k)=>[b[0]+rx*u+nx*k,b[1]+y,b[2]+rz*u+nz*k],Y=2.75,GY=[.30,.31,.32],DK=[.030,.032,.036];
      body.box(...W(0,-1.0,-.30),.55,1.2,.55,yaw,[.45,.43,.38]);body.box(...W(0,.1,-.30),.16,4.0,.03,yaw,GY);for(const e of[-.07,.07])body.box(...W(e,.1,-.30),.025,4.0,.15,yaw,GY);body.box(...W(0,3.72,-.16),.10,.07,.34,yaw,DK);body.box(...W(0,1.98,-.16),.10,.07,.34,yaw,DK);
      body.box(...W(0,2.02,0),.30,1.66,.20,yaw,DK,.5,true);body.box(...W(0,3.68,0),.24,.06,.16,yaw,DK);for(const e of[-.08,.08])body.box(...W(e,3.74,0),.05,.035,.06,yaw,DK);
      for(let k=0;k<3;k++){const y=3.42-k*.43,q=W(0,y,.10);body.add(new T.CylinderGeometry(.205,.205,.06,24),M(...W(0,y,.10),yaw,Math.PI/2),DK);body.add(new T.TorusGeometry(.158,.026,8,26),M(...W(0,y,.135),yaw),[.045,.048,.054]);for(let j=0;j<4;j++){const a=j*Math.PI/2+.02;body.box(...W(Math.cos(a)*.185,y+Math.sin(a)*.185-.01,.14),.022,.022,.02,yaw,[.16,.16,.16])}
        lens.setMatrixAt(i*3+k,M(...W(0,y,.055),yaw,Math.PI/2));lens.setColorAt(i*3+k,C.setRGB(...OFF[k]))}
      body.box(...W(0,1.70,.0),.40,.32,.05,yaw,[.06,.06,.06]);{const u=i%cols/cols,v=1-(Math.floor(i/cols)+1)/rows;plates.quad(W(-.185,1.72,.030),W(.185,1.72,.030),W(.185,2.0,.030),W(-.185,2.0,.030),[u,v,u+1/cols,v,u+1/cols,v+1/rows,u,v+1/rows])}
      body.box(...W(.42,.35,-.36),.42,.85,.32,yaw,[.34,.35,.34]);body.bar(W(.30,1.2,-.32),W(.12,2.4,-.2),.028,[.15,.085,.05],6);x.fillStyle='#24272a';x.fillText(o.n,(i%cols+.5)*128,(Math.floor(i/cols)+.53)*96);x.strokeStyle='rgba(90,60,30,.35)';x.lineWidth=5;x.strokeRect(i%cols*128+3,Math.floor(i/cols)*96+3,122,90)});
    this.group.add(body.mesh(new T.MeshStandardMaterial({roughness:.55,metalness:.35,vertexColors:true})),plates.mesh(new T.MeshStandardMaterial({map:ctex(c),roughness:.6,vertexColors:true}),false),lens);this.C=C}
  // trains: [{dir,s,L}] with s the front end. 0 green, 1 red, 2 yellow
  update(trains){for(const g of[1,-1]){const A=this.sig[g],full=A.map((o,i)=>{const z=A[i+1]?A[i+1].s*g:1e9,a=o.s*g;return trains.some(t=>t.dir==g&&t.s*g>a&&t.s*g-t.L<z)});A.forEach((o,i)=>{const n=full[i]?1:full[i+1]?2:0;if(n==o.now)return;o.now=n;for(let k=0;k<3;k++)this.lens.setColorAt(o.i*3+k,this.C.setRGB(...(k==n?ON:OFF)[k]));this.lens.instanceColor.needsUpdate=true})}}
  stopAt(s,v,k=1){for(const o of this.sig[k]){const e=o.s-k*2.5,d=(e-s)*k;if(o.now==1&&d>-.3&&d<160&&d>v*v/2.2-1)return e}return null}
}
