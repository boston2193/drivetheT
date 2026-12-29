// Films the clips of the opening (clips/intro-*.mp4) from the game itself, one picture at a time: film(name, seconds, shot) on a ?dev page, then tools/frames.swift.
// shot = {init(X), at(t,X)}: at() runs before each picture. Nothing is saved to the player's own settings.
const W=1600,H=900,FPS=30;
export async function film(name,secs,shot,{still=0}={}){const{gfx,LEVELS,light}=await import('/js/gfx.js');Object.assign(gfx,LEVELS[3]);const X=window.B||window.K,red=!window.B;
  if(red){light({env:X.env,post:X.post});X.size(W,H,1.25)}else{X.G.hold3=true;light({env:X.env,post:X.post});X.R3.setPixelRatio(1.25);X.R3.setSize(W,H,false);X.post.size(W,H,1.25);X.cam.aspect=W/H}
  const cv=red?X.R.domElement:X.R3.domElement,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');await shot.init?.(X);const n=still?1:Math.round(secs*FPS);
  if(still)shot.at?.(still,X);for(let i=0;i<30;i++){shot.at?.(still||0,X);X.draw(1/FPS)}let q=[];
  for(let i=0;i<n;i++){const t=still||i/FPS;shot.step?.(1/FPS,X,t);shot.at?.(t,X);X.draw(1/FPS);g.drawImage(cv,0,0,W,H);const u=c.toDataURL('image/jpeg',.96);q.push(fetch('/shot/'+(still?name:'film-'+name+'-'+String(i).padStart(4,'0')),{method:'POST',body:u}));if(q.length>7){await Promise.all(q);q=[]}window.__n=i}await Promise.all(q);return name+' '+n}
