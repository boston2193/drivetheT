// Dev helper: photographs one train on its own with a see-through background, for the tab icons.
// await shoot(R, scene, T, object, [[yaw, pitch, fov, aim right, aim height, metres seen across], ...], front, 512) -> canvases
export function shoot(R,scene,T,obj,views,front,N=512,exp=1.5){
  const hid=[],keep=new Set();for(let o=obj;o;o=o.parent)keep.add(o);
  const walk=o=>{for(const c of o.children){if(c===obj||c.isLight)continue;if(keep.has(c)){walk(c);continue}let L=false;c.traverse(x=>L||=x.isLight);if(L){walk(c);continue}if(c.visible){hid.push(c);c.visible=false}}};walk(scene);
  const bg=scene.background,ex=R.toneMappingExposure,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha(),sz=R.getSize(new T.Vector2()),pr=R.getPixelRatio();
  scene.background=null;R.setPixelRatio(1);R.setSize(N,N,false);R.setRenderTarget(null);R.toneMappingExposure=exp;R.shadowMap.needsUpdate=true;
  const grab=(cam,col)=>{R.setClearColor(col,1);R.clear();R.render(scene,cam);const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(R.domElement,0,0);return g.getImageData(0,0,N,N)};
  const out=views.map(([yaw,pitch,fov,ax,ay,wide])=>{const cam=new T.PerspectiveCamera(fov,1,.5,400),d=wide/2/Math.tan(fov*Math.PI/360);
    const f=front.dir.clone().applyAxisAngle(new T.Vector3(0,1,0),yaw),r=new T.Vector3().crossVectors(new T.Vector3(0,1,0),front.dir),aim=front.at.clone().addScaledVector(r,ax);aim.y+=ay;
    cam.position.copy(aim).addScaledVector(f,d*Math.cos(pitch));cam.position.y+=d*Math.sin(pitch);cam.lookAt(aim);cam.updateMatrixWorld();
    const b=grab(cam,0x000000),w=grab(cam,0xffffff),c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),o=g.createImageData(N,N);
    for(let i=0;i<o.data.length;i+=4){const a=1-Math.max(0,Math.min(1,((w.data[i]-b.data[i])+(w.data[i+1]-b.data[i+1])+(w.data[i+2]-b.data[i+2]))/765));for(let k=0;k<3;k++)o.data[i+k]=a>.01?Math.min(255,b.data[i+k]/a):0;o.data[i+3]=a*255}
    g.putImageData(o,0,0);return c});
  for(const c of hid)c.visible=true;scene.background=bg;R.toneMappingExposure=ex;R.setClearColor(cc,ca);R.setPixelRatio(pr);R.setSize(sz.x,sz.y,false);return out}
// big picture on top, below it the same at 64, 32 and 16 on a light and a dark tab
export async function sheet(list,name){const W=360,c=document.createElement('canvas');c.width=W*list.length;c.height=W+80;const g=c.getContext('2d');g.fillStyle='#8a9096';g.fillRect(0,0,c.width,c.height);list.forEach((s,i)=>{g.drawImage(s,i*W,0,W,W);[['#ffffff',0],['#202124',180]].forEach(([f,x])=>{g.fillStyle=f;g.fillRect(i*W+x,W,180,80);let u=8;for(const n of[64,32,16]){g.imageSmoothingQuality='high';g.drawImage(s,i*W+x+u,W+8,n,n);u+=n+10}})});return(await fetch('/shot/'+name,{method:'POST',body:c.toDataURL('image/png')})).status}
// the files themselves: 32 and 192 see-through for tabs, 180 on a plain ground for phone home screens
export async function files(src,name,ground){const small=n=>{let c=src;while(c.width/2>=n){const d=document.createElement('canvas');d.width=d.height=c.width/2;const g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,d.width,d.width);c=d}const d=document.createElement('canvas');d.width=d.height=n;const g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,n,n);return d};
  const put=(c,n)=>fetch('/shot/'+n,{method:'POST',body:c.toDataURL('image/png')}).then(r=>r.status),t=document.createElement('canvas');t.width=t.height=180;const g=t.getContext('2d');g.fillStyle=ground;g.fillRect(0,0,180,180);g.imageSmoothingQuality='high';g.drawImage(small(256),14,14,152,152);
  return Promise.all([put(small(32),name+'-32'),put(small(192),name+'-192'),put(t,name+'-180')])}
