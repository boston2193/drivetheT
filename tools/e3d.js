// Test helper for the E: the same spots as an aerial view 95 m up on the far side of the street (see eview.js)
import{at}from'./eview.js';export const ready=async()=>{for(let i=0;i<90&&!(window.B&&document.getElementById('loading').hidden);i++)await new Promise(r=>setTimeout(r,300));try{Object.defineProperty(B.cam,'fov',{get(){return 35},set(v){},configurable:true})}catch{}};
export const V=(s,g)=>{const a=B.R.at(s,-g*110,0),b=B.R.at(s,g*35,0),y=B.R.H(s,g*20);return[s+(g>0?'R':'L'),a[0],y+95,a[2],b[0],y,b[2]]};
export async function views(name,L,cols=2){await ready();return at(name,L.map(q=>V(...q)),cols,760,484)}
