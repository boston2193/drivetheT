// Keeps short timers honest while the test tab is in the background: a worker counts instead of the page. Import it right after the page opens.
if(!window.bgtime){window.bgtime=1;const w=new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])']))),M=new Map();let n=1e9;const st=setTimeout.bind(window),ct=clearTimeout.bind(window);
  w.onmessage=e=>{const f=M.get(e.data);M.delete(e.data);f?.()};window.setTimeout=(f,t=0,...a)=>{if(!document.hidden&&document.hasFocus()||t>900)return st(f,t,...a);const i=++n;M.set(i,()=>f(...a));w.postMessage([i,t]);return i};window.clearTimeout=i=>i>1e9?M.delete(i):ct(i)}
// resolves when the game behind the loading picture is ready, or after ms
window.ready=async(ms=40000)=>{const t=performance.now();while(!((window.B||window.O||window.K)&&document.getElementById('loading').hidden)&&performance.now()-t<ms)await new Promise(r=>setTimeout(r,150));return document.getElementById('loading').hidden};
// starts a job and waits up to ms for it; ask again with waitFor() alone
window.job=f=>{window.out=null;f().then(r=>window.out=r??1,e=>window.out=String(e.stack||e))};
window.waitFor=async(ms=40000)=>{const t=performance.now();while(!window.out&&performance.now()-t<ms)await new Promise(r=>setTimeout(r,150));return JSON.stringify(window.out)};
