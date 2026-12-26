// Test helper (about a minute): nothing is drawn. 1) every fleet drives itself into a stop, through the doors and away, fast-forwarded;
// 2) short live pieces measure the sound of braking and of a passing train. Results in window.LOG
const z=ms=>new Promise(r=>setTimeout(r,ms));
export async function rideAll(fl=[1700,1500,1800,1900]){const LOG=window.LOG={errs:[],r:{},done:0},t00=performance.now();addEventListener('error',e=>LOG.errs.push(e.message));addEventListener('unhandledrejection',e=>LOG.errs.push(String(e.reason)));
  const R0=K.R.render;K.R.render=()=>{};const iv=setInterval(()=>{if(G.mode=='pause')document.getElementById('resume').click()},250);
  try{for(const f of fl){K.choose(f);K.start();G.auto=G.autoDoor=true;const S=K.snd,L=LOG.r[f]={};for(let i=0;i<60&&!(S.mot[1800]&&S.mot[1900]);i++)await z(100);
    // controls: does the mouse find each one that is on screen?
    G.view='cab';G.hold=true;K.draw(0);const c=K.cab,miss=[],off=[];for(const h of c.hot){const v=h.o.getWorldPosition(new K.T.Vector3()).project(K.cam),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;if(v.z>1||x<0||y<0||x>innerWidth||y>innerHeight){off.push(h.id);continue}const p=K.pick(x,y);if(!p||p.id!=h.id)miss.push(h.id)}L.controls=c.hot.length;L.miss=miss.join();L.off=off.join();
    // driving, fast-forwarded
    G.view='seat';D.want=0;D.door=0;D.at=null;D.s=D.stops[1].s-85;D.v=9;let t=0,n=0;const go=(sec,fn)=>{for(n=0;n<sec*30;n++){K.sim(1/30);t+=1/30;if(fn())return true}return false};
    L.opens=go(60,()=>D.want==1);L.stopFt=+D.log[D.log.length-1].err.toFixed(1);L.tStop=+t.toFixed(1);L.shuts=go(60,()=>D.want==0&&D.door==0);L.leaves=go(30,()=>D.v>2.5);L.tAll=+t.toFixed(1);
    // sound, live
    G.hold=false;const mk=q=>{const a=S.c.createAnalyser();a.fftSize=8192;q.connect(a);return a},an=mk(S.out),bz=mk(S.bz.out),b=new Float32Array(8192),lv=(a=an)=>{a.getFloatTimeDomainData(b);let e=0,p=0;for(const v of b){e+=v*v;p=Math.max(p,Math.abs(v))}return[+Math.sqrt(e/b.length).toFixed(3),+p.toFixed(2)]},med=a=>a.sort((x,y)=>x-y)[a.length>>1],c0=D.clock,p0=performance.now(),until=async(sec,fn)=>{const c=D.clock,w=performance.now();while(D.clock<c+sec&&performance.now()-w<sec*1500){await z(40);if(fn())return}};
    D.want=0;D.door=0;D.at=null;D.k=0;D.s=8420;D.v=9;const cr=[],br=[],bb=[];await until(2.5,()=>{cr.push(lv()[0])});D.s+=D.dist()-45;D.v=7.5;await until(9,()=>{if(D.notch<0&&D.v>1.8){br.push(lv()[0]);bb.push(lv(bz)[0])}});if(f<1800)L.old=S.old.log.map(q=>q[1]).join();L.cruise=med(cr);L.brake=med(br);L.buzz=med(bb);
    for(const q of K.north)q.f.group.visible=false;K.north.length=0;D.want=0;D.door=0;D.at=null;D.k=1;G.view='cab';D.s=8955;D.v=9;S.pass.log.length=0;await until(3,()=>K.north.length>0&&D.s>8961);D.s+=490;S.pass.log.length=0;const pre=[];let mx=[0,0];await until(24,()=>{const q=lv();if(!S.pass.log.length)pre.push(q[0]);else if(q[0]>mx[0])mx=q;return S.pass.log.some(q=>q[1]=='tail')});L.before=med(pre);L.pass=mx;L.log=S.pass.log.map(q=>q[1]).join();
    L.rt=+((D.clock-c0)/((performance.now()-p0)/1000)).toFixed(2);for(const a of[an,bz])a.disconnect()}}catch(e){LOG.errs.push('JOB '+e.stack)}
  K.R.render=R0;clearInterval(iv);G.hold=true;K.snd.hush(true);LOG.took=Math.round((performance.now()-t00)/1000);LOG.done=1;return LOG}
