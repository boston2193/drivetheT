// Long work behind the loading screen, cut into short pieces: between two of them the browser gets a turn, so it never thinks the page has hung.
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
export async function unveil(R,scene,draw,max=250){const by=new Map();scene.traverse(o=>{if(!o.material||!o.layers.mask)return;const k=[].concat(o.material)[0].uuid+(o.isInstancedMesh?'i':'')+(o.receiveShadow?'r':'');(by.get(k)||by.set(k,[]).get(k)).push([o,o.layers.mask])});
  const all=[...by.values()],hide=L=>{for(const[o]of L)o.layers.mask=0},show=L=>{for(const[o,m]of L)o.layers.mask=m};all.forEach(hide);
  try{for(let i=0,n=3;i<all.length;){const part=all.slice(i,i+n).flat(),t=performance.now();i+=n;show(part);draw();await drained(R);hide(part);await nap();const d=performance.now()-t;n=d<max/2?Math.min(24,n*2):d>max?Math.max(1,n>>1):n}}finally{all.forEach(show)}}
