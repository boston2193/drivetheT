// Dev only: takes a sheet of pictures of the Red Line. import('./tools/redshot.js').then(m=>m.shoot(m.set.a,'name'))
const K=()=>window.K,G=()=>window.G,D=()=>window.D;
export const eye=(s,l,h,ts,tl,th)=>()=>{const g=G();g.mode='run';g.view='free';g.fov=68;D().s=Math.min(s,ts)-90;K().line.flush(s);g.p=K().track.point(s,l,h);g.q=K().track.point(ts,tl,th)};
export const cab=(s,y=0,p=0)=>()=>{const g=G();g.mode='run';g.view='cab';g.wide=false;g.look=[y,p];D().s=s;K().line.flush(s)};
export async function shoot(V,name,W=800,H=500,cols=2){window.RS=0;document.body.classList.add('clean');G().hold=true;const cv=document.getElementById('c'),S=document.createElement('canvas');S.width=W*cols;S.height=Math.ceil(V.length/cols)*H;const g=S.getContext('2d');
  try{for(const[i,q]of V.entries()){q();for(const c of K().line.live)if(c.g){for(const o of c.g.children)o.visible=true;c.hid=[]}for(let k=0;k<5;k++)K().draw(1);const a=W/H,w=Math.min(cv.width,cv.height*a),h=w/a;g.drawImage(cv,(cv.width-w)/2,(cv.height-h)/2,w,h,i%cols*W,(i/cols|0)*H,W,H);await new Promise(r=>setTimeout(r,30))}
  window.RS=(await fetch('/shot/'+name,{method:'POST',body:S.toDataURL('image/png')})).status}catch(e){window.RS=e.stack}}
export const set={a:()=>[eye(4290,2.2,2.9,4330,4,3.2),eye(4345,2.2,2.9,4375,7,3),eye(4352,6.4,2.9,4300,1,5),eye(2700,2.2,2.9,2740,3,3.6),eye(2690,3.5,2.9,2696,10,3.6),eye(5925,2.2,2.9,5952,6.5,3),eye(7485,2.2,2.9,7502,8,2.6),eye(9614,2.4,2.9,9630,8,2.6),eye(9672,2.4,2.9,9683,8,2.4),eye(9842,2.2,2.9,9858,9,2.4),eye(10362,2.2,2.9,10376,7,2.8),eye(10408,2.2,2.9,10422,9,2.8)]};
