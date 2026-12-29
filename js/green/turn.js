import{IN}from'../flip.js';
// Driving the Green Line the other way, toward downtown. Everything on the map keeps its own numbers (metres along the outbound track); the ride has its own,
// counted along the inbound rails themselves, because those swing far away from ours at Park Street, Kenmore and Government Center.
export const DR=IN?-1:1;
// frame(s): where the inbound track is beside outbound metre s; rail(s): its height; the ride runs from s=b down to s=a
export function turn({frame,rail,a,b,fine=-1e9/* below this, look twice as closely */}){
  const P=[];let l=0,o=null;for(let s=b;s>=a;s-=s<fine?.5:2){const f=frame(s);if(o)l+=Math.hypot(f.x-o[1],f.z-o[2]);P.push(o=[l,f.x,f.z,s])}
  const H=2,n=Math.floor(l/H)+1,X=new Float64Array(n),Z=new Float64Array(n),S=new Float64Array(n);for(let i=0,k=0;i<n;i++){const d=i*H;while(k<P.length-2&&P[k+1][0]<d)k++;const p=P[k],q=P[k+1],t=(d-p[0])/(q[0]-p[0]||1);X[i]=p[1]+(q[1]-p[1])*t;Z[i]=p[2]+(q[2]-p[2])*t;S[i]=p[3]+(q[3]-p[3])*t}
  const clampI=u=>{const f=Math.min(n-2.001,Math.max(1,u/H)),i=Math.floor(f);return[i,f-i]},cr=(A,i,t)=>{const p=A[i-1],q=A[i],r=A[i+1],w=A[Math.min(n-1,i+2)];return .5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t*t*t)};
  const at=u=>{const e=Math.min(n-2.001,Math.max(1,u/H))*H,x=u-e,[i,t]=clampI(u);if(!x)return[cr(X,i,t),cr(Z,i,t)];/* past either end it runs straight on */const j=x<0?1:n-2,k=x<0?2:n-3,d=Math.hypot(X[j]-X[k],Z[j]-Z[k])||1,q=Math.abs(x)/d;return[X[j]+(X[j]-X[k])*q,Z[j]+(Z[j]-Z[k])*q]};
  const toS=u=>{const f=Math.min(n-1.001,Math.max(0,u/H)),i=Math.floor(f);return S[i]+(S[i+1]-S[i])*(f-i)},toU=s=>{let i=0,j=n-2;while(i<j){const c=(i+j+1)>>1;S[c]>=s?i=c:j=c-1}return(i+Math.min(1,Math.max(0,(s-S[i])/(S[i+1]-S[i]||1))))*H},y=u=>rail(toS(u));
  return{S:toS,U:toU,len:(n-1)*H,rail:y,frame(u){const[x,z]=at(u),[a,b]=at(u-1.5),[c,d]=at(u+1.5),l=Math.hypot(c-a,d-b)||1,tx=(c-a)/l,tz=(d-b)/l;return{x,y:y(u),z,tx,tz,rx:-tz,rz:tx,grade:(y(u+2)-y(u-2))/4}}}}
// limits [[from, mph, only once the tail is past], …] read from the other end
export const turnCodes=(C,U)=>{const o=[];for(let i=C.length-1;i>=0;i--){const q=[i+1<C.length?U(C[i+1][0]):0,C[i][1]];if(C[i+2]?.[2])q.push(1);o.push(q)}return o.filter((q,i)=>i==o.length-1||o[i+1][0]>q[0]+.5)};
// left and right change places in what the captions say
export const mirror=t=>t.replace(/\b(left|right)\b/g,w=>w=='left'?'right':'left');
