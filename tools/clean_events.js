// Lifts single events (hisses, squeals, rumble) out of a noisy platform recording: learns the steady noise from the moments
// around the event, removes it frequency by frequency, and saves the result through the dev server.
export const fft=(re,im)=>{const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=l){let c=1,s=0;for(let k=0;k<l/2;k++){const p=i+k,q=p+l/2,tr=re[q]*c-im[q]*s,ti=re[q]*s+im[q]*c;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const t=c*wr-s*wi;s=c*wi+s*wr;c=t}}}};
export const SR=44100;
export async function save(x,name){const n=x.length,d=new DataView(new ArrayBuffer(44+n*2)),S=(o,s)=>[...s].forEach((h,i)=>d.setUint8(o+i,h.charCodeAt(0)));S(0,'RIFF');d.setUint32(4,36+n*2,true);S(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,SR,true);d.setUint32(28,SR*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);S(36,'data');d.setUint32(40,n*2,true);for(let i=0;i<n;i++)d.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);const u=new Uint8Array(d.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));await fetch('/shot/'+name,{method:'POST',body:'data:audio/wav;base64,'+btoa(t)})}
// quiet: [[from,to],...] seconds of plain noise; over: how hard to subtract; floor: how much noise to leave in
export function lift(x,t0,t1,quiet,{lo=60,hi=16000,over=1.8,floor=.04,N=1024,fade=.02,peak=.9}={}){
  const H=N/4,B=N/2+1,w=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),spec=o=>{const re=new Float64Array(N),im=new Float64Array(N);for(let k=0;k<N;k++)re[k]=(x[o+k]||0)*w[k];fft(re,im);return[re,im]};
  const nz=new Float64Array(B);let c=0;for(const[a,b]of quiet)for(let o=a*SR|0;o+N<b*SR;o+=H){const[re,im]=spec(o);for(let k=0;k<B;k++)nz[k]+=re[k]**2+im[k]**2;c++}for(let k=0;k<B;k++)nz[k]/=c;
  const s=Math.floor(t0*SR)-N,n=Math.floor((t1-t0)*SR),y=new Float64Array(n+3*N),F=[],G=[];for(let o=0;o<n+N;o+=H){const f=spec(s+o);F.push(f);const g=new Float64Array(B);for(let k=0;k<B;k++){const p=f[0][k]**2+f[1][k]**2;g[k]=Math.max(0,1-over*nz[k]/(p+1e-15))}G.push(g)}
  F.forEach(([re,im],i)=>{for(let k=0;k<B;k++){let a=0,m=0;for(let di=-2;di<=2;di++)for(let dk=-2;dk<=2;dk++){const g=G[i+di];if(g&&k+dk>=0&&k+dk<B){a+=g[k+dk];m++}}const f=k*SR/N,e=(f<lo?Math.pow(f/lo,3):1)*(f>hi?Math.pow(hi/f,4):1),q=Math.max(floor,Math.pow(a/m,1.3))*e;re[k]*=q;im[k]*=q;if(k&&k<N/2){re[N-k]=re[k];im[N-k]=-im[k]}}for(let k=0;k<N;k++)im[k]=-im[k];fft(re,im);for(let k=0;k<N;k++)y[i*H+k]+=re[k]/N*w[k]/1.5});
  const out=new Float32Array(n);let p=0;for(let i=0;i<n;i++){out[i]=y[i+N]*Math.min(1,i/(fade*SR),(n-i)/(fade*SR));p=Math.max(p,Math.abs(out[i]))}for(let i=0;i<n;i++)out[i]*=peak/p;return out}

// Gentler, for voices: judges each pitch by how it has been behaving, not by one moment (decision-directed Wiener filter), with a finer
// ear for pitch and a high floor. Some of the station stays in; the voice keeps its edges and loses the underwater warble.
export function ease(x,t0,t1,quiet,{lo=110,hi=11000,floor=.32,N=2048,fade=.04,keep=.96,over=1}={}){
  const H=N/4,B=N/2+1,w=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),spec=o=>{const re=new Float64Array(N),im=new Float64Array(N);for(let k=0;k<N;k++)re[k]=(x[o+k]||0)*w[k];fft(re,im);return[re,im]};
  let nz=new Float64Array(B),c=0;for(const[a,b]of quiet)for(let o=a*SR|0;o+N<b*SR;o+=H){const[re,im]=spec(o);for(let k=0;k<B;k++)nz[k]+=re[k]**2+im[k]**2;c++}
  nz=nz.map((v,k)=>{let s=0,m=0;for(let j=-3;j<=3;j++)if(k+j>=0&&k+j<B){s+=nz[k+j];m++}return s/m/c*over+1e-15});
  const s=Math.floor(t0*SR)-N,n=Math.floor((t1-t0)*SR),y=new Float64Array(n+3*N),old=new Float64Array(B);
  for(let o=0;o<n+N;o+=H){const[re,im]=spec(s+o),g=new Float64Array(B);
    for(let k=0;k<B;k++){const p=re[k]**2+im[k]**2,post=p/nz[k],pri=Math.max(.003,keep*old[k]/nz[k]+(1-keep)*Math.max(0,post-1));g[k]=pri/(1+pri);old[k]=g[k]*g[k]*p}
    for(let k=0;k<B;k++){const a=(g[Math.max(0,k-1)]+2*g[k]+g[Math.min(B-1,k+1)])/4,f=k*SR/N,e=(f<lo?Math.pow(f/lo,3):1)*(f>hi?Math.pow(hi/f,3):1)*(1+.35*Math.exp(-(Math.log2(Math.max(f,1)/3200)**2)/.7)),q=(floor+(1-floor)*a)*e;re[k]*=q;im[k]*=q;if(k&&k<N/2){re[N-k]=re[k];im[N-k]=-im[k]}}
    for(let k=0;k<N;k++)im[k]=-im[k];fft(re,im);for(let k=0;k<N;k++)y[o+k]+=re[k]/N*w[k]/1.5}
  const out=new Float32Array(n);for(let i=0;i<n;i++)out[i]=y[i+N]*Math.min(1,i/(fade*SR),(n-i)/(fade*SR));return out}
