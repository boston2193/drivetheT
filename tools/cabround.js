// Dev helper: the whole cab, not just the desk. Every row is one train seen from the operator's seat: ahead, right, left, behind, up, down behind.
// red('name', fleets) on index.html?dev, green('name', types) on beacon.html?dev
const VIEWS=[[-.10,0,70],[-.12,-1.35,74],[-.12,1.35,74],[-.12,3.14,78],[.95,0,80],[-.75,2.4,80]];
const sheet=(rows,W,H)=>{const c=document.createElement('canvas');c.width=W*3;c.height=H*2*rows;const g=c.getContext('2d');let i=0;return{add(src){g.drawImage(src,0,0,src.width,src.height,i%3*W,(i/3|0)*H,W,H);i++},save:async name=>(await fetch('/shot/'+name,{method:'POST',body:c.toDataURL('image/png')})).status}};
export async function red(name,kinds=[1900],W=640,H=420,views=VIEWS,exp=1.6){const K=window.K,G=window.G,D=window.D,S=sheet(kinds.length,W,H);G.hold=true;K.size(W,H,1);
  for(const f of kinds){K.choose(f);G.mode='run';G.view='cab';D.s=D.stops[1].s-220;D.k=0;D.at=null;D.want=D.door=0;D.v=0;K.line.flush(D.s);G.wk=0;G.ln=0;for(let i=0;i<30;i++)K.draw(.1);
    const c=K.cab,e=K.cam,g=c.group;for(const q of K.me?.cars||[])q.visible=false;for(const[p,y,fov]of views){g.visible=true;g.updateMatrixWorld();e.position.copy(c.eye).applyMatrix4(g.matrixWorld);e.quaternion.setFromRotationMatrix(g.matrixWorld).multiply(new K.T.Quaternion().setFromEuler(new K.T.Euler(p,y,0,'YXZ')));e.fov=fov;e.aspect=W/H;e.updateProjectionMatrix();e.updateMatrixWorld();K.R.setRenderTarget(null);K.R.toneMappingExposure=exp;K.R.render(K.scene,e);S.add(document.getElementById('c'))}}
  return S.save(name)}
export async function green(name,types=[8],W=640,H=420,views=VIEWS){const B=window.B,k=B.kit,S=sheet(types.length,W,H);for(const t of types){k.pick(t,true,true);k.rig.show('cab');k.run.dock(0);B.deep?.flush(k.run.D.s);for(let i=0;i<8;i++){B.G.paused=false;B.step(.05)}B.draw(0);
    const c=B.cam,cv=document.getElementById('c');for(const[p,y,fov]of views){c.position.copy(k.rig.eye);c.quaternion.copy(k.cab.group.quaternion).multiply(new B.T.Quaternion().setFromEuler(new B.T.Euler(p,y,0,'YXZ')));c.fov=fov;c.aspect=W/H;c.updateProjectionMatrix();c.updateMatrixWorld();B.post.render(c,.01);S.add(cv)}}
  B.G.paused=true;return S.save(name)}
