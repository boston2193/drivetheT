// Dev tool: where can you walk at a station? Goes through every triangle near a platform and marks the floor and everything that stands on it, half a metre at a time.
// The result goes into js/walk.js (see there for what the numbers mean).
import*as T from'three';import{ROWS,COLS,CELL_S,CELL_L,L0,S0}from'/js/walk.js';
// scene, track, crowd = the page's own; skip = objects that move (trains, people). settle(s) = build everything near s
export function walkmap({scene,track,crowd,skip=[],y=1.165},k){
  const st=crowd.st[k],bad=new Set([crowd.m,...skip]),floor=new Uint8Array(ROWS*COLS),wall=new Uint8Array(ROWS*COLS),F=[];
  // the platform in its own coordinates: a table of the track, half a metre at a time
  for(let i=0;i<=COLS;i++){const f=track.frame(st.s+S0+i*CELL_S);F.push(f)}
  const mid=track.frame(st.s),c0=new T.Vector3(mid.x,mid.y+1,mid.z);let last=COLS>>1;
  const loc=(x,z)=>{let i=last;for(let n=0;n<40;n++){const f=F[i],a=(x-f.x)*f.tx+(z-f.z)*f.tz,d=Math.round(a/CELL_S);if(!d){last=i;return[i+a/CELL_S,(x-f.x)*f.rx+(z-f.z)*f.rz]}const j=Math.max(0,Math.min(COLS,i+d));if(j==i){last=i;return Math.abs(a)<1?[i+a/CELL_S,(x-f.x)*f.rx+(z-f.z)*f.rz]:null}i=j}last=i;return null};
  const top=i=>F[Math.max(0,Math.min(COLS,Math.round(i)))].y+(st.y??y);
  scene.updateMatrixWorld(true);const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),m=new T.Matrix4(),sp=new T.Sphere(),R=Math.max(-S0,S0+COLS*CELL_S)+4;let tris=0;
  const tri=()=>{const x0=Math.min(A.x,B.x,C.x),x1=Math.max(A.x,B.x,C.x),z0=Math.min(A.z,B.z,C.z),z1=Math.max(A.z,B.z,C.z);if(x0>c0.x+R||x1<c0.x-R||z0>c0.z+R||z1<c0.z-R)return;const y0=Math.min(A.y,B.y,C.y),y1=Math.max(A.y,B.y,C.y);if(y1<c0.y-3||y0>c0.y+5)return;
    const ab=A.distanceTo(B),ac=A.distanceTo(C),n=Math.min(700,Math.max(1,Math.ceil(ab/.17))),q=Math.min(700,Math.max(1,Math.ceil(ac/.17))),up=Math.abs((B.x-A.x)*(C.z-A.z)-(B.z-A.z)*(C.x-A.x))/Math.max(1e-9,new T.Vector3().subVectors(B,A).cross(new T.Vector3().subVectors(C,A)).length())>.9;tris++;
    for(let i=0;i<=n;i++)for(let j=0;j<=q;j++){let u=i/n,v=j/q;if(u+v>1){if(i<n&&j<q&&u+v>1+1/Math.max(n,q))continue;const t=u+v;u/=t;v/=t}const x=A.x+(B.x-A.x)*u+(C.x-A.x)*v,Y=A.y+(B.y-A.y)*u+(C.y-A.y)*v,z=A.z+(B.z-A.z)*u+(C.z-A.z)*v,w=loc(x,z);if(!w)continue;const c=Math.floor(w[0]),r=Math.floor((w[1]-L0)/CELL_L);if(c<0||c>=COLS||r<0||r>=ROWS)continue;const h=Y-top(w[0]);
      if(up&&h>-.09&&h<.13)floor[r*COLS+c]=1;else if(h>.16&&h<1.75)wall[r*COLS+c]=1}};
  const mesh=(o,mat)=>{const g=o.geometry,p=g.attributes.position,ix=g.index;if(!p)return;sp.copy(g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere)).applyMatrix4(mat);if(sp.center.distanceTo(c0)>sp.radius+R+3)return;const n=ix?ix.count:p.count;for(let i=0;i+2<n;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;A.fromBufferAttribute(p,a).applyMatrix4(mat);if(Math.abs(A.x-c0.x)>R+60||Math.abs(A.z-c0.z)>R+60)continue;B.fromBufferAttribute(p,b).applyMatrix4(mat);C.fromBufferAttribute(p,c).applyMatrix4(mat);tri()}};
  const walk=o=>{if(bad.has(o))return;if(o.isMesh&&!o.isSkinnedMesh&&o.geometry?.attributes?.position){const e=[].concat(o.material)[0];if(e&&!(e.blending==T.AdditiveBlending)&&!(e.transparent&&e.depthWrite===false)&&!o.geometry.attributes.aA)if(o.isInstancedMesh){for(let i=0;i<Math.min(o.count,4000);i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);if(m.elements[13]>-40)mesh(o,m)}}else mesh(o,o.matrixWorld)}for(const c of o.children)walk(c)};walk(scene);
  const ok=new Uint8Array(ROWS*COLS);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const i=r*COLS+c;if(!floor[i])continue;let w=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const R2=r+a,C2=c+b;if((a==0||b==0)&&R2>=0&&R2<ROWS&&C2>=0&&C2<COLS&&wall[R2*COLS+C2])w=1}if(!w)ok[i]=1}
  // only what you can reach from the edge of the platform where the doors open
  const seen=new Uint8Array(ROWS*COLS),z=st.lat<0?-1:1,Q=[];for(let c=0;c<COLS;c++)for(const e of[.7,1.1,1.5]){const r=Math.floor((st.lat+z*e-L0)/CELL_L),i=r*COLS+c;if(ok[i]&&!seen[i]){seen[i]=1;Q.push(i)}}
  const parts=[];while(Q.length){const i=Q.pop(),r=i/COLS|0,c=i%COLS;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const R2=r+a,C2=c+b,j=R2*COLS+C2;if(R2<0||R2>=ROWS||C2<0||C2>=COLS||seen[j]||!ok[j])continue;seen[j]=1;Q.push(j)}}
  // and not the little corner behind a gate at the end: only the floor that is a good part of the whole
  {const id=new Int32Array(ROWS*COLS),size=[0];for(let i=0;i<id.length;i++)if(seen[i]&&!id[i]){const n=size.length;size.push(0);id[i]=n;const q=[i];while(q.length){const j=q.pop(),r=j/COLS|0,c=j%COLS;size[n]++;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const R2=r+a,C2=c+b,t=R2*COLS+C2;if(R2>=0&&R2<ROWS&&C2>=0&&C2<COLS&&seen[t]&&!id[t]){id[t]=n;q.push(t)}}}}const big=Math.max(...size);for(let i=0;i<id.length;i++)if(id[i]&&size[id[i]]<big*.08)seen[i]=0}
  // [from, to, from, to, …] for every row, as text
  const rows=[];for(let r=0;r<ROWS;r++){const o=[];let c=0;while(c<COLS){if(!seen[r*COLS+c]){c++;continue}const a=c;while(c<COLS&&seen[r*COLS+c])c++;if(c-a>1)o.push(a.toString(36),c.toString(36))}rows.push(o.join('.'))}
  return{name:st.name,k,code:rows.join('/').replace(/\/+$/,''),n:seen.reduce((a,b)=>a+b,0),floor:floor.reduce((a,b)=>a+b,0),tris,seen,wall,flo:floor}}
// a picture of it, to look at: white = you can walk, grey = floor, red = something stands there, yellow = where people stand
export async function show(name,list,crowd){const W=COLS*4,H=ROWS*6,c=document.createElement('canvas'),g=c.getContext('2d');c.width=W+10;c.height=(H+22)*list.length;g.fillStyle='#111';g.fillRect(0,0,c.width,c.height);
  list.forEach((m,k)=>{const Y=k*(H+22)+18;g.fillStyle='#fff';g.font='13px sans-serif';g.fillText(m.name+'  '+m.n,4,Y-4);for(let r=0;r<ROWS;r++)for(let x=0;x<COLS;x++){const i=r*COLS+x;g.fillStyle=m.seen[i]?'#eee':m.wall[i]?'#a33':m.flo[i]?'#666':'#222';g.fillRect(x*4,Y+r*6,4,6)}const e=m.k;for(const p of crowd.p)if(p.k==e&&p.on&&!p.far){g.fillStyle='#fb0';g.fillRect((p.s-crowd.st[e].s-S0)/CELL_S*4-2,Y+(p.l-L0)/CELL_L*6-2,5,5)}});
  await fetch('/shot/'+name,{method:'POST',body:c.toDataURL()});return[c.width,c.height]}
// everything at once, on the page it belongs to: await all('redOut' | 'redIn' | 'orange'); the plans arrive in shots/<key>.png as text
export async function all(key){const o={},red=/^red/.test(key),C=red?K.crowd:O.crowd;for(let k=0;k<C.st.length;k++){const st=C.st[k];let skip;
    if(red){G.mode='run';G.view='cab';D.at=null;D.v=0;D.s=st.s-10;K.line.flush(K.wo(D.s));if(K.wo(st.s)>12700)await K.rlx?.settle?.();if(K.wo(st.s)>15100)await K.ash?.settle?.();for(let i=0;i<9;i++)K.draw(.02);skip=[K.me?.group,K.cab?.group]}
    else{O.look(st.s-10,0,2.6,st.s,0,2.6,60);await O.pieces.settle?.(st.s);O.draw(.01);skip=[O.me?.group,O.cab?.group,...(Array.isArray(O.north)?O.north.map(q=>q.group):[])]}
    const m=walkmap({scene:red?K.scene:O.scene,track:red?K.track:O.track,crowd:C,skip:skip.filter(Boolean)},k);o[k+':'+m.name]=m.code}
  await fetch('/shot/'+key,{method:'POST',body:'data:text/plain;base64,'+btoa(JSON.stringify(o))});return JSON.stringify(o).length}
