// Test helper, loaded by hand with ?dev: contact sheets of camera views saved to shots/.
export async function ready(){for(let i=0;i<80&&!window.K;i++)await new Promise(r=>setTimeout(r,300));if(!window.K)throw Error('not loaded: '+document.getElementById('loadText').textContent);G.hold=true;G.mode='run'}
export const pt=(s,l=0,u=0)=>K.track.point(s,l,u);
export async function sheet(name,list,cols=3,w=640,h=400){const c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(list.length/cols)*h;const g=c.getContext('2d');K.R.setPixelRatio(1);K.R.setSize(w*1.5,h*1.5,false);K.post.size(w*1.5,h*1.5,1);K.cam.aspect=w/h;let i=0;
  for(const[t,p,q,f,pre]of list){pre&&pre();if(p){G.view='free';G.p=p;G.q=q;G.fov=f||60;G.r=110}K.draw(0);K.draw(0);const x=(i%cols)*w,y=Math.floor(i/cols)*h;g.drawImage(K.R.domElement,x,y,w,h);g.fillStyle='#ff0';g.font='700 24px Arial';g.fillText(t,x+8,y+26);i++}
  await fetch('/shot/'+name,{method:'POST',body:c.toDataURL('image/png')});return name}
export const light=(t,tun)=>{K.setTime(t);G.exp=tun?1.02:G.texp};
