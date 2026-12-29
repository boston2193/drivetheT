import*as T from'three';import{rng}from'./geo.js';
// Potato graphics on the Longfellow: the real skyline is not drawn there, so one painted strip stands in for it, all the way round and in a single piece.
// By day grey shapes in the haze; after dark their lit windows, because the bridge at night is the whole point of the bridge.
const W=4096,H=256,R=430,TALL=84;
const paint=night=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=rng(2024),wrap=(x,w,f)=>{f(x);if(x+w>W)f(x-W)};
  // how tall the city stands in each direction, 0..1 round the circle: 0 = straight on towards Boston
  const high=a=>{a=((a%1)+1)%1;const b=(c,w)=>{let d=Math.abs(a-c);d=Math.min(d,1-d);return Math.exp(-((d/w)**2))};return .10+.62*b(.05,.075)+.50*b(.225,.035)+.30*b(.30,.05)+.30*b(.53,.075)+.16*b(.80,.10)};
  for(const back of[1,0]){let x=0;while(x<W){const w=(back?26:18)+r()*(back?34:44),h=H*Math.min(.97,high((x+w/2)/W)*(back?.72+.62*r():.34+.42*r()));const y=H-h,L=back?0:1;
      wrap(x,w,X=>{g.fillStyle=night?(L?'#0b0d16':'#10131f'):L?'#ffffff':'rgba(255,255,255,.62)';g.fillRect(X,y,w,h);if(r()<.18&&h>H*.5)g.fillRect(X+w*.48,y-10,2,10)});
      if(night){const warm=r()<.7,n=.30+r()*.35;for(let v=y+4;v<H-10;v+=5)for(let u=3;u<w-3;u+=4)if(r()<n){const k=.35+.65*r();g.fillStyle=warm?`rgba(255,${206+r()*30|0},${140+r()*50|0},${k*(L?.95:.7)})`:`rgba(214,228,255,${k*(L?.85:.6)})`;const X=x+u;g.fillRect(X>=W?X-W:X,v,2,2.4)}}
      x+=w+(r()<.25?r()*9:-r()*4)}}
  // melts into the haze at its foot
  g.globalCompositeOperation='destination-out';const q=g.createLinearGradient(0,H-(night?26:80),0,H);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,W,H);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t};
export function farCity(scene,to){let m=null,was;const maps={};
  return{get mesh(){return m},draw(cam,on,u,night,fog){if(!on||u<.03){if(m)m.visible=false;return}
    if(!m){m=new T.Mesh(new T.CylinderGeometry(R,R,TALL,72,1,true),new T.MeshBasicMaterial({transparent:true,fog:false,side:T.BackSide,depthWrite:false,toneMapped:false}));m.renderOrder=-50;m.frustumCulled=false;m.castShadow=false;scene.add(m)}
    if(was!==night){was=night;m.material.map=maps[night]??=paint(night);m.material.needsUpdate=true}
    m.visible=true;m.position.set(cam.position.x,cam.position.y+TALL/2-16,cam.position.z);m.rotation.y=to;m.material.opacity=u*(night?1:.85);night?m.material.color.setScalar(1):m.material.color.copy(fog).multiplyScalar(.80)}}}
