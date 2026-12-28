// Dev helper for realism work: stand anywhere underground and take a picture. await look([[metre, right of track, height, aim metres ahead, aim right, aim height, fov], ...], 'name', width, height, columns)
export function setup(){const K=window.K,G=window.G,D=window.D;G.hold=true;
  window.look=async(L,name,W=720,H=960,cols=4,exp)=>{const cv=document.getElementById('c'),S=document.createElement('canvas');S.width=W*cols;S.height=Math.ceil(L.length/cols)*H;const g=S.getContext('2d');K.size(W,H,1);G.mode='run';const s0=D.s;
    for(const[i,[s,l,y,ds=30,dl=0,dy=1.5,fov=62,train]]of L.entries()){D.s=train??s-200;D.k=Math.max(0,K.PLAT?0:0);K.line.flush(s);G.view='free';G.p=K.track.point(s,l,y);G.q=K.track.point(s+ds,dl,dy);G.fov=fov;G.look=[0,0];for(let k=0;k<4;k++){K.line.update(s,30);K.draw(.05)}if(exp)G.exp=exp;for(let k=0;k<25;k++)K.draw(.1);g.drawImage(cv,i%cols*W,(i/cols|0)*H,W,H)}
    D.s=s0;return(await fetch('/shot/'+name,{method:'POST',body:S.toDataURL('image/png')})).status}}
