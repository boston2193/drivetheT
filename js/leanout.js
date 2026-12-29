// Leaning out of the cab window: slide the window open, then lean; back in, then slide it shut. Until it is shut and you are in your seat there is no power (D.away in js/drive.js).
// G.win = window 0 shut .. 1 open, G.ln = body 0 seated .. 1 out. pane = false where there is no window to slide (the door side of a trolley)
const lim=v=>Math.max(0,Math.min(1,v));
export const leanStep=(G,dt,want,pane=true)=>{const was=G.win||0;G.win=lim(was+(want||G.ln>0?dt:-dt)/(pane?.55:.01));G.ln=lim(G.ln+(want&&G.win>=1?dt:-dt)/.95);
  // the latch at both ends
  return pane&&(was<.02&&G.win>=.02||was<1&&G.win>=1||was>0&&!G.win)};
// the operator's own window on a trolley: one sash in a thin frame that runs back along the wall. at(d,y) = a point just inside the wall, d metres behind the nose
export const sashOf=(T,Buf,mat,at,[a,b,y0,y1],col=[.50,.51,.52])=>{const g=new T.Group(),s=new Buf(),n=6,run=(p,q)=>s.bar(p,q,.014,col,6),D=i=>a+.012+(b-a-.024)*i/n;for(const y of[y0+.022,y1-.022])for(let i=0;i<n;i++)run(at(D(i),y),at(D(i+1),y));run(at(D(0),y0+.02),at(D(0),y1-.02));run(at(D(n),y0+.02),at(D(n),y1-.02));
  const m=(y0+y1)/2;s.bar(at(D(0)+.035,m-.07),at(D(0)+.035,m+.07),.011,[.03,.03,.03],6);g.add(new T.Mesh(s.geometry(),mat));
  const v=[],k=[];for(let i=0;i<=n;i++)v.push(...at(D(i),y0+.02),...at(D(i),y1-.02));for(let i=0;i<n;i++){const o=i*2;k.push(o,o+1,o+2,o+1,o+3,o+2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(k);const p=new T.Mesh(q,new T.MeshBasicMaterial({color:0xcfe0e4,transparent:true,opacity:.02,depthWrite:false,side:T.DoubleSide}));p.renderOrder=8;g.add(p);
  return{group:g,set(v){g.position.z=v*(b-a)*.96}}};
