// Test helper: one ride at real speed, drawn and heard as the player gets it. liveRide() returns at once; results grow in window.LR.
// Notes every stop, door move, message, error, and per 5 s the frame rate, the slowest frame, the picture sharpness and the sound level.
export function liveRide({view='cab',auto=true}={}){const L=window.LR={t0:performance.now(),ev:[],five:[],errs:[],done:0},now=()=>+((performance.now()-L.t0)/1000).toFixed(1),note=(...a)=>L.ev.push([now(),...a]);
  addEventListener('error',e=>L.errs.push(e.message));addEventListener('unhandledrejection',e=>L.errs.push(String(e.reason&&e.reason.stack||e.reason)));const ce=console.error;console.error=(...a)=>{L.errs.push(a.map(String).join(' ').slice(0,200));ce(...a)};
  K.start();G.hold=false;G.view=view;G.auto=G.autoDoor=auto;const S=K.snd,an=S.c.createAnalyser();an.fftSize=4096;S.out.connect(an);const b=new Float32Array(4096);
  const w={at:()=>D.at,door:()=>D.door>.98?'open':D.door<.02?'shut':null,left:()=>G.left&&(G.left.o>.98?'open':G.left.o<.02?'shut':null),lean:()=>G.ln>.95?'out':G.ln<.05?'in':null,side:()=>G.wk>.98?'left':G.wk<.02?'right':null,mode:()=>G.mode},p={};
  let last=performance.now(),n=0,mx=0,t5=last,pk=0,e=0,m=0,far=0;const f=t=>{const q=performance.now(),d=q-last;last=q;n++;mx=Math.max(mx,d);if(d>50)far++;for(const k in w){const v=w[k]();if(v!=null&&v!==p[k]){if(k in p)note(k,v,Math.round(D.s));p[k]=v}}
    an.getFloatTimeDomainData(b);let x=0;for(const v of b){x+=v*v;pk=Math.max(pk,Math.abs(v))}e+=x/b.length;m++;
    if(q-t5>5000){L.five.push([now(),Math.round(D.s),+(D.v*2.237).toFixed(0),+(n/(q-t5)*1000).toFixed(0),Math.round(mx),far,+K.R.getPixelRatio().toFixed(2),+(10*Math.log10(e/m+1e-9)).toFixed(0),+pk.toFixed(2)]);n=mx=pk=e=m=far=0;t5=q}
    if(G.mode=='done'&&!L.end)L.end=q;if(L.end&&q-L.end>4000){L.done=1;return}requestAnimationFrame(f)};requestAnimationFrame(f)}
