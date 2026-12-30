// Long work behind the loading screen, cut into short pieces: between two of them the browser gets a turn, so it never thinks the page has hung.
import{MeshDepthMaterial}from'three';
const line=[],c=new MessageChannel();c.port1.onmessage=()=>line.shift()?.();
export const nap=()=>new Promise(r=>{line.push(r);c.port2.postMessage(0)});// unlike a timer, this is not slowed down in a tab in the background
let last=0;
export async function rest(ms=60){if(performance.now()-last<ms)return;await nap();last=performance.now()}
// runs work that is written as a generator, with a rest wherever it lets go
export async function calmly(it,ms){for(;;){const q=it.next();if(q.done)return q.value;await rest(ms)}}
// waits until the graphics chip has done everything it was given, without holding up the page
export async function drained(R,max=2e4){const g=R.getContext(),f=g.fenceSync?.(g.SYNC_GPU_COMMANDS_COMPLETE,0);if(!f)return;g.flush();const t=performance.now();while(performance.now()-t<max){const s=g.clientWaitSync(f,0,0);if(s!=g.TIMEOUT_EXPIRED)break;await nap()/* a timer would wait a whole second in a background tab */}g.deleteSync(f)}
// The first picture is the slow one: the graphics chip has to learn every surface in it. So it is drawn several times, each time with a few surfaces only, and the page gets a turn in between.
// The number of surfaces follows from how long the last ones took. In the end everything is back as it was.
export async function unveil(R,scene,draw,max=250){const by=new Map(),far=[];scene.traverse(o=>{if(!o.material||!o.layers.mask)return;if(o.frustumCulled){far.push(o);o.frustumCulled=false}/* also what is behind the camera */const k=[].concat(o.material)[0].uuid+(o.isInstancedMesh?'i':'')+(o.receiveShadow?'r':'');(by.get(k)||by.set(k,[]).get(k)).push([o,o.layers.mask])});
  const all=[...by.values()],hide=L=>{for(const[o]of L)o.layers.mask=0},show=L=>{for(const[o,m]of L)o.layers.mask=m};all.forEach(hide);
  try{for(let i=0,n=3;i<all.length;){const part=all.slice(i,i+n).flat(),t=performance.now();i+=n;show(part);draw();await drained(R);hide(part);await nap();const d=performance.now()-t;n=d<max/2?Math.min(24,n*2):d>max?Math.max(1,n>>1):n}}finally{all.forEach(show);for(const o of far)o.frustumCulled=true}}
// Before that: hands every surface of the scene to the graphics chip at once, seen from here or not, and lets the page breathe while the chip learns them side by side.
// Learnt one by one inside a picture, as they came into view, they held a new visitor's page for up to half a minute, and the ride for a second or two each time.
// looks = the different sets of lights there will be (three.js makes a surface anew for each). After `patience` milliseconds the rest goes on being learnt behind the scenes.
export async function brew(R,scene,cam,target,looks=[()=>{}],patience=3e4,root=scene/* or only this part of it */,few=0/* during the ride: a few at a time */){if(!R.getContext().getExtension('KHR_parallel_shader_compile'))return 0;const by=new Map();
  root.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.material)return;const k=[].concat(o.material).map(m=>m.uuid).join()+(o.isInstancedMesh?o.instanceColor?'c':'i':'')+(o.receiveShadow?'r':'')+(o.isSkinnedMesh?'s':'')+(o.geometry.attributes.color?o.geometry.attributes.color.itemSize:'')+(o.geometry.attributes.uv1?'u':'');by.has(k)||by.set(k,o)});
  const all=[...by.values()],mats=new Set(),dark=new Set();
  // the shadows are drawn with surfaces of their own (set up here the way three.js does it): one of each sort is enough
  for(const o of[...all])if(o.castShadow)for(const m of[].concat(o.material)){const cut=m.alphaTest>0,own=o.customDepthMaterial,side=m.shadowSide??[1,0,2][m.side],k=[own?own.uuid:'',side,cut,cut&&!!m.map,cut&&!!m.alphaMap,!!o.isInstancedMesh,!!o.instanceColor,!!o.isSkinnedMesh,own&&!!o.geometry.attributes.color].join();if(dark.has(k))continue;dark.add(k);
    const d=own||new MeshDepthMaterial();d.side=side;d.alphaTest=m.alphaTest;d.map=cut||own?m.map:null;d.alphaMap=cut||own?m.alphaMap:null;all.push(Object.create(o,{material:{value:d}}))}
  for(const look of looks)for(let i=0;i<all.length;i+=few||6){const part=all.slice(i,i+(few||6)),back=look(),was=R.getRenderTarget();R.setRenderTarget(target);try{for(const m of R.compile({traverse:f=>part.forEach(f),traverseVisible(){}},cam,scene))mats.add(m)}finally{R.setRenderTarget(was);back?.()}await rest(few?5:30)}
  const wait=new Set();for(const m of mats)for(const p of R.properties.get(m).programs?.values()||[])wait.add(p);const n=wait.size,t=performance.now();for(;;){for(const p of wait)if(p.isReady()){wait.delete(p);/* read back what it needs now, not in the first picture it is in */p.getUniforms();p.getAttributes();await rest(few?5:30)}if(!wait.size||performance.now()-t>patience)break;await new Promise(r=>setTimeout(r,20))}
  // on the way, the pictures go to the chip ahead of time too, one after the other
  if(few){const T=new Set();for(const o of by.values())for(const m of[].concat(o.material))for(const k of['map','normalMap','roughnessMap','alphaMap','emissiveMap','bumpMap'])if(m[k]?.image&&!m[k].isRenderTargetTexture&&!R.properties.get(m[k]).__webglTexture)T.add(m[k]);for(const t of T){R.initTexture(t);await new Promise(r=>setTimeout(r,20))}}return n}
// What is built on the way is learnt on the way as well, long before it comes into view: `learn(part)` is done when it can be shown. Does nothing until the page has said how (js/phone.js)
let how=null;export const teach=f=>how=f,learn=o=>how&&o?how(o).catch(()=>{}):null;
