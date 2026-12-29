// Dev helper: cost and picture of one place on each graphics level. shot(levels, places, name) on ?dev pages; pictures land in shots/
import{pick,gfx,light,dress}from'/js/gfx.js';
export async function shot(levels,places,name,w=1240,h=800){const red=!!window.K,R=red?K.R:B.R3,I=R.info,gl=R.getContext(),px=new Uint8Array(4),out=[];
  if(red){G.hold=true;G.mode='run'}else{B.G.mode='ride';B.G.hold3=true}
  for(const l of levels){pick(l);const post=red?K.post:B.post,env=red?K.env:B.env,scene=red?K.scene:B.scene;light({env,post});dress(scene);const pr=gfx.pr;
    if(red)K.size(w,h,pr);else{R.setPixelRatio(pr);R.setSize(w,h,false);post.size(w,h,pr);B.cam.aspect=w/h}
    for(const[n,s,view='cab']of places){const g=red?G:B.G;g.view=view;g.walk=null;if(red){D.s=s;D.at=null;D.want=D.door=0;D.v=0;K.line.flush(K.wo(s))}else{B.kit.run.put(s,0);if(B.wo(s)<400||B.deep.OFF)B.deep.flush(B.wo(s))}
      const draw=()=>red?K.draw(.02):B.draw(.02);for(let i=0;i<40;i++)draw();
      const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);I.autoReset=false;I.reset();draw();const c=I.render.calls,t=I.render.triangles;I.autoReset=true;sync();const t0=performance.now();for(let i=0;i<8;i++)draw();const cpu=(performance.now()-t0)/8;sync();const ms=(performance.now()-t0)/8;
      const cv=R.domElement,u=cv.toDataURL('image/png');await fetch('/shot/'+name+'-'+n+'-'+l,{method:'POST',body:u});out.push(`${n} L${l}: ${c} calls ${Math.round(t/1000)}k tris cpu ${cpu.toFixed(1)} all ${ms.toFixed(1)} ms`);await new Promise(r=>setTimeout(r,10))}}
  return out.join('\n')}
