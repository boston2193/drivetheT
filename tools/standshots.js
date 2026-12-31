// Standing on the track without a train, tunnels included (?dev, Green): standshots(name,[[label,s,l,y,s2,l2,y2],...],cols) from (s,l,y) looking at (s2,l2,y2), in metres of the page's own track; tk = another track
export async function standshots(name,list,{cols=3,w=800,h=520,tk=B.tk,fov=60}={}){const{R3,cam,kit,G,scene}=B,c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(list.length/cols)*h;const g=c.getContext('2d'),wait=ms=>new Promise(r=>setTimeout(r,ms));R3.setPixelRatio(1);R3.setSize(w,h,false);B.post.size(w,h,1);let i=0;
  const C=cam.clone();C.aspect=w/h;C.fov=fov;C.updateProjectionMatrix();G.hold3=true;
  for(const[t,s,l,y,s2,l2,y2]of list){kit.run.put(B.U?B.U(s)-60:s-60,0);B.deep.flush(s);B.nc?.clear(s);for(let k=0;k<4;k++){B.draw(.1);await wait(20)}
    C.position.set(...tk.point(s,l,y));C.lookAt(...tk.point(s2,l2,y2));C.updateMatrixWorld(true);R3.setRenderTarget(null);R3.render(scene,C);g.drawImage(R3.domElement,i%cols*w,Math.floor(i/cols)*h,w,h);g.fillStyle='#ff0';g.font='700 20px Arial';g.fillText(t,i%cols*w+6,Math.floor(i/cols)*h+22);i++}
  await fetch('/shot/'+name,{method:'POST',body:c.toDataURL('image/png')});return i}
