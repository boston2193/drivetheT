// Gating the noise band by band (what this did before 24 Dec) makes it warble like water: keep `over` low, `floor` high and `contrast` 0.
// Cuts the user's 1700 recording (Recording 13) into the pieces the game plays: takes station noise out gently, then undoes the phone's muffling.
// Run on /tools/: const m=await import('/tools/cut1700.js'); await m.run()  -> shots/real1700.png is the WAV, and the table for js/real1700.js is returned
import{lift,SR,fft}from './clean_events.js';import{load}from './lab.js';import{wav}from './mix.js';
const AIR=[[38,46],[46.5,48.6],[29,33]];
export const eq=async(x,list)=>{const c=new OfflineAudioContext(1,x.length,SR),b=c.createBuffer(1,x.length,SR);b.copyToChannel(x,0);const s=c.createBufferSource();s.buffer=b;let q=s;for(const[t,f,Q,g]of list){const e=c.createBiquadFilter();e.type=t;e.frequency.value=f;e.Q.value=Q;e.gain.value=g||0;q.connect(e);q=e}q.connect(c.destination);s.start();return(await c.startRendering()).getChannelData(0)};
const CLEAR=[['highpass',95,.7],['peaking',330,.8,-6],['highshelf',1000,.6,5.5],['peaking',900,.8,3],['lowpass',11000,.7]];
// The phone left a hump at 250-600 Hz and holes at 1.1 and 2.3 kHz, which is what sounds muggy. This measures each piece's average
// spectrum, fills the holes and flattens the hump to a natural slope, and brings single sounds forward from the blur behind them.
const AIM=[[50,-14],[90,-7],[140,-4],[250,-6],[500,-7],[1000,-5.5],[2000,-4.5],[4000,-6],[8000,-11],[12000,-20],[22050,-60]],aim=f=>{let i=0;while(i<AIM.length-2&&f>AIM[i+1][0])i++;const[a,A]=AIM[i],[b,B]=AIM[i+1];return A+(B-A)*Math.log(Math.max(f,20)/a)/Math.log(b/a)};
export function clear(x,{contrast=0,up=17,down=16}={}){const N=2048,H=512,B=N/2+1,w=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),F=[],av=new Float64Array(B);for(let o=-N+H;o<x.length;o+=H){const re=new Float64Array(N),im=new Float64Array(N);for(let k=0;k<N;k++)re[k]=(x[o+k]||0)*w[k];fft(re,im);F.push([re,im]);for(let k=0;k<B;k++)av[k]+=Math.log(re[k]**2+im[k]**2+1e-13)}
  const sm=new Float64Array(B);for(let k=0;k<B;k++){const a=Math.max(0,Math.floor(k*.90)),b=Math.min(B-1,Math.ceil(k*1.11)+1);let s=0;for(let j=a;j<=b;j++)s+=Math.exp(av[j]/F.length);sm[k]=1.8*s/(b-a+1)+1e-14}
  const g=Float64Array.from({length:B},(_,k)=>aim(k*SR/N)-10*Math.log10(Math.max(k,1))-10*Math.log10(sm[k]));let m=0,c=0;for(let k=10;k<400;k++){m+=g[k]/k;c+=1/k}m/=c;for(let k=0;k<B;k++)g[k]=Math.pow(10,Math.min(up,Math.max(-down,g[k]-m))/20);
  const y=new Float32Array(x.length+2*N);F.forEach(([re,im],i)=>{for(let k=0;k<B;k++){let e=0,n=0;for(let d=-3;d<=3;d++){const q=k+d;if(q>=0&&q<B){e+=re[q]**2+im[q]**2;n++}}F[i][2]??=new Float64Array(B);F[i][2][k]=g[k]*Math.min(2.6,Math.max(.32,Math.pow(e/n/sm[k],contrast/2)))}});
  F.forEach(([re,im,q],i)=>{for(let k=0;k<B;k++){re[k]*=q[k];im[k]*=q[k];if(k&&k<N/2){re[N-k]=re[k];im[N-k]=-im[k]}}for(let k=0;k<N;k++)im[k]=-im[k];fft(re,im);for(let k=0;k<N;k++)y[i*H+k]+=re[k]/N*w[k]/1.5});return y.slice(N-H,N-H+x.length)}
// slow levelling, so a train heard from the platform sounds as close as it does on board
const even=(x,k=.6,T=.7)=>{const n=x.length,E=new Float32Array(n),a=1-Math.exp(-1/(SR*T));let e=0;for(let i=0;i<n;i++){e+=(x[i]**2-e)*a;E[i]=e}for(let i=n-2;i>=0;i--)E[i]=Math.max(E[i],E[i+1]*(1-a));let m=0;for(const v of E)m=Math.max(m,v);return x.map((v,i)=>v*Math.pow(m/(E[i]+m*.004),k/2))};
const norm=(x,rms,pk=.95)=>{let e=0,p=0;for(const v of x){e+=v*v;p=Math.max(p,Math.abs(v))}const g=Math.min(rms/Math.sqrt(e/x.length),pk/p*2);return x.map(v=>{const y=v*g,a=Math.abs(y);return a<.6?y:Math.sign(y)*(.6+.35*Math.tanh((a-.6)/.35))})};
const fade=(x,a,b)=>{const n=x.length;return x.map((v,i)=>v*Math.min(1,i/(a*SR+1),(n-i)/(b*SR+1)))};
export async function take(x,a,b,o={}){const y=lift(x,a,b,AIR,{lo:60,hi:15000,over:o.over??.35,floor:o.floor??.75,fade:.01});return o.eq?eq(y,o.eq):clear(y,o)}
export async function run(name='real1700'){const x=await load('/sounds/originals/Recording%2013.m4a'),P={},put=(k,y)=>P[k]=y;
  put('in',fade(norm(even(await take(x,4,28)),.13),.4,.5));
  put('bell',fade(norm(await take(x,64.28,66.05,{over:2.0,floor:.05,eq:[['highpass',260,.7],['peaking',480,.8,-3],['highshelf',1500,.6,5]]}),.16),.004,.12));
  put('out',fade(norm(even(await take(x,66.2,81.9)),.13),.02,.5));
  // rolling: the steadiest stretch of the pull-out, closed into a loop with an equal-power seam
  {const y=norm(even(await take(x,72,81.8,{}),.85),.13),s=Math.floor(.8*SR),n=y.length-s,z=y.slice(0,n);for(let i=0;i<s;i++){const u=i/s*Math.PI/2;z[i]=y[i]*Math.sin(u)+y[n+i]*Math.cos(u)}
   // four copies of it, a different part of the loop each: fills the little gaps the phone's own noise filter chews into it, which is what sounds like water
   const w=new Float32Array(n);for(const[d,g]of[[0,.62],[.27,.46],[.53,.46],[.78,.42]]){const o=Math.floor(d*n);for(let i=0;i<n;i++)w[i]+=g*z[(i+o)%n]}put('roll',w)}
  // the hardest wheel thumps while it rolls in, each on its own
  const h=await take(x,4.5,12.7,{over:2,floor:.05,eq:[['highpass',70,.7],['peaking',420,.8,-7],['highshelf',1300,.6,8]]}),env=[];let e=0;for(let i=0;i<h.length;i++){e+=(h[i]**2-e)*.004;if(i%100==0)env.push(e)}const med=[...env].sort((a,b)=>a-b)[env.length>>1],pk=[];for(let i=3;i<env.length-60;i++)if(env[i]==Math.max(...env.slice(Math.max(0,i-60),i+60)))pk.push([env[i]/med,i*100]);pk.sort((a,b)=>b[0]-a[0]);
  pk.slice(0,5).forEach(([r,i],k)=>put('thud'+k,fade(norm(h.slice(Math.max(0,i-900),i+7400),.5,.9),.003,.12)));
  put('dump',fade(norm(await take(x,33.85,34.45,{over:2,floor:.05,eq:[['highpass',200,.7],['peaking',450,.8,-6],['highshelf',1500,.6,5]]}),.2),.005,.1));
  put('eek0',fade(norm(await take(x,13.15,13.95,{over:2.4,floor:.03,eq:[['highpass',200,.7],['peaking',450,.8,-6],['highshelf',1500,.6,5]]}),.18),.02,.15));put('eek1',fade(norm(await take(x,18.45,18.85,{over:2.4,floor:.03,eq:[['highpass',200,.7],['peaking',450,.8,-6],['highshelf',1500,.6,5]]}),.18),.02,.1));put('eek2',fade(norm(await take(x,19.2,20.0,{over:2.4,floor:.03,eq:[['highpass',200,.7],['peaking',450,.8,-6],['highshelf',1500,.6,5]]}),.18),.03,.2));
  // standing at the platform
  {const y=norm(await take(x,22,26.4,{}),.08),s=Math.floor(.8*SR),n=y.length-s,z=y.slice(0,n);for(let i=0;i<s;i++){const u=i/s*Math.PI/2;z[i]=y[i]*Math.sin(u)+y[n+i]*Math.cos(u)}put('idle',z)}
  let n=0;const T={};for(const k in P){T[k]=[+(n/SR).toFixed(4),+(P[k].length/SR).toFixed(4)];n+=P[k].length+Math.floor(.05*SR)}const all=new Float32Array(n);for(const k in P)all.set(P[k],Math.round(T[k][0]*SR));await wav(name,all);return{T,P,thumps:pk.slice(0,12).map(([r,i])=>[+r.toFixed(1),+(4.5+i/SR).toFixed(2)])}}
