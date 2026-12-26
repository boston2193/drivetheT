// How much of your own trolley the trackside view really shows, mile by mile: counts its pixels with walls, curves and trees in the way.
// const t=await import('/tools/seentest.js?r=N'); t.seen(from,to,step,view) -> {n, blind:[[from,to]], few}
export function seen(a,b,step=6,view='trackside',v=11,ms=50000){
  const{kit,G,cam,R3,scene,draw,post,T,deep}=window.B,m=kit.rig.mine,rt=new T.WebGLRenderTarget(320,200),pink=new T.MeshBasicMaterial({color:0xff00ff,fog:false,toneMapped:false,side:2}),px=new Uint8Array(320*200*4),out=[];
  G.hold3=true;kit.rig.show(view);G.spot=null;post.size(64,64,1);const t0=performance.now(),each=f=>m.group.traverse(o=>{if(o.isMesh)f(o)});let s=a;
  const asp=cam.aspect,black=new T.MeshBasicMaterial({color:0,fog:false,side:2});
  for(;s<b&&performance.now()-t0<ms;s+=step){const q=G.spot;kit.run.put(s,v);G.spot=q;G.v=v;if(s<4600)deep.flush(s);draw(0);
    const count=free=>{each(o=>{o.layers.enable(5);o.userData.fc??=o.frustumCulled;o.frustumCulled=free?false:o.userData.fc});const ov=scene.overrideMaterial,bg=scene.background,sh=R3.shadowMap.autoUpdate;R3.shadowMap.autoUpdate=false;R3.setRenderTarget(rt);R3.setClearColor(0,1);scene.background=null;cam.layers.enableAll();scene.overrideMaterial=black;R3.autoClear=true;R3.render(scene,cam);R3.autoClear=false;cam.layers.set(5);scene.overrideMaterial=pink;R3.render(scene,cam);R3.readRenderTargetPixels(rt,0,0,320,200,px);R3.autoClear=true;cam.layers.set(0);scene.overrideMaterial=ov;scene.background=bg;R3.setRenderTarget(null);R3.shadowMap.autoUpdate=sh;each(o=>o.frustumCulled=o.userData.fc);let n=0;for(let i=0;i<px.length;i+=4)if(px[i]>120&&px[i+1]<90&&px[i+2]>120)n++;return n};
    const n=count(false),f=count(true);out.push([Math.round(s),n,f,Math.round((G.spot?.s??0)-s)])}
  rt.dispose();window.dispatchEvent(new Event('resize'));
  const blind=[];for(const[q,n]of out){if(n>=12)continue;const l=blind[blind.length-1];if(l&&q-l[1]<=step+1)l[1]=q;else blind.push([q,q])}
  return{n:out.length,to:Math.round(s),blind,lost:out.filter(o=>o[2]>o[1]+15).slice(0,12),raw:out}}
