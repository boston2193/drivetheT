// A clip of the busker with sound: index.html?dev&busk, click the page once, then await film({name,k}). k = station number. Uses record.js.
import{record}from'./record.js';
export async function film({name='busker',k=1,secs=24,bright=1.35}={}){const b=G.busk;b.put(k);const T=await import('three'),m=()=>{b.mesh.updateMatrixWorld(true);return(a,h,z)=>b.mesh.localToWorld(new T.Vector3(a,h,z))},sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  // from down the platform up to the player, then slowly round to the case
  const K0=[[0,[3.4,1.66,-4.6],[0,1.12,0],50],[8,[1.1,1.55,-3.3],[.05,1.16,0],42],[16,[-1.3,1.5,-3.0],[.05,1.14,-.05],42],[24,[-2.4,1.7,-3.6],[.0,.95,-.3],46]];
  // nobody stands between the camera and the music
  const crowd=K.crowd,clearView=()=>{const o=b.at;if(!crowd?.p)return;crowd.p.forEach((p,i)=>{if(p.on&&Math.abs(p.s-o.s)<5.5){p.on=false;crowd.put(p,i)}});crowd.flush()};
  return record({name,secs,pre:2,W:1280,H:720,bright,rate:5e6,ends:ac=>[b.tap=ac.createGain()],setup:async()=>{G.mode='run';D.at=null;D.v=0;D.s=b.at.s-14;await K.line.settle(K.wo(D.s));G.view='free';clearView();b.at||b.put(k)},drive:t=>{D.v=0;let i=0;while(i<K0.length-2&&K0[i+1][0]<t)i++;const A=K0[i],C=K0[i+1],u=sm((t-A[0])/(C[0]-A[0])),P=m(),p=mix(A[1],C[1],u),q=mix(A[2],C[2],u);G.p=P(...p);G.q=P(...q);G.fov=A[3]+(C[3]-A[3])*u}})}
