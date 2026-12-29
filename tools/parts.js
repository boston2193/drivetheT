// Dev helper: how many draw calls and triangles every part of the scene adds to the picture from the cab. parts(['tunnel',7000]) on index.html?dev, parts() on beacon/dline
const count=(R,draw)=>{const I=R.info;I.autoReset=false;I.reset();draw();const r=[I.render.calls,I.render.triangles];I.autoReset=true;return r};
export async function parts(places,min=[4,9000]){const red=!!window.K,R=red?K.R:B.R3,scene=red?K.scene:B.scene,out={},draw=()=>red?K.draw(.0001):B.draw(.0001);
  if(red){G.hold=true;G.mode='run';G.view='cab'}else{B.G.mode='ride';B.G.hold3=true}
  for(const[n,s,view]of places){if(red){D.s=s;D.at=null;D.want=D.door=0;D.v=0;K.line.flush(K.wo(s))}else{B.kit.run.put(s,0);if(s<(B.deep.OFF?400:0))B.deep.flush(s)}{(red?G:B.G).view=view||'cab'}for(let i=0;i<60;i++){draw();if(i%3==0)await new Promise(r=>setTimeout(r,20))}
    const all=count(R,draw),L=[];const kids=[];const walk=(o,d,p)=>o.children.forEach((c,i)=>{if(c.isLight||!c.visible)return;const nm=p+(c.name||c.type.replace('Instanced','I')+i)+(c.material?.name?'('+c.material.name+')':'')+(c.userData.k||'');kids.push([nm,c,d]);if(d<2&&c.children.length>1)walk(c,d+1,nm+'/')});walk(scene,0,'');
    const ch=new Map;for(const[nm,c,d]of kids){const f=c.layers.mask;const T=[];c.traverse(q=>{T.push([q,q.layers.mask]);q.layers.mask=0});const r=count(R,draw);for(const[q,m]of T)q.layers.mask=m;const dc=all[0]-r[0],dt=all[1]-r[1];if(dc>=min[0]||dt>=min[1])L.push([nm,dc,Math.round(dt/1000)+'k'])}
    L.sort((a,b)=>parseInt(b[2])-parseInt(a[2]));out[n]={calls:all[0],tris:Math.round(all[1]/1000)+'k',L:L.slice(0,14).map(x=>x.join(' ')),C:L.slice().sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x.join(' '))}}
  return out}
