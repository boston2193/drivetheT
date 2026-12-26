import * as T from 'three';
import{Builder,M}from './geo.js';
// Road traffic. One body side is a grid: stations along the car (x, front = -x) by ten points from the sill up to the roof centre.
const lin=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){const[a,p]=K[i-1],[b,q]=K[i];return p+(q-p)*(x-a)/(b-a)}return K[K.length-1][1]};
const soft=(K,x,e=.07)=>{const L=K[K.length-1][0]-Math.abs(x),w=Math.min(e,Math.max(0,L)),o=[-1,-.5,0,.5,1];return o.reduce((s,d)=>s+lin(K,x+d*w),0)/5};
const F=[0,.12,.45,.80,.95,1],W=[.955,.985,1,.99,.965,.915],AR=.375,WY=.325;
export const SPECS={
  sedan:{L:2.36,sill:.21,ax:[-1.42,1.36],belt:[[-2.36,.70],[-2.2,.77],[-1.1,.89],[0,.93],[1.6,.97],[2.25,.99],[2.36,.93]],
    top:[[-2.36,.72],[-2.12,.82],[-1.12,.98],[-.28,1.39],[.15,1.455],[.70,1.42],[1.62,1.09],[2.22,1.07],[2.36,.96]],glass:[-1.10,-.30],rear:[.74,1.56],side:[[-.86,.06],[.13,.98]],doors:[-.97,.09,1.02]},
  suv:{L:2.34,sill:.27,clad:true,ax:[-1.42,1.38],belt:[[-2.34,.80],[-2.2,.89],[-1.1,1.0],[0,1.03],[1.8,1.07],[2.26,1.08],[2.34,1.0]],
    top:[[-2.34,.82],[-2.12,.95],[-1.12,1.11],[-.42,1.55],[0,1.66],[1.2,1.66],[1.84,1.60],[2.24,1.12],[2.34,1.02]],glass:[-1.09,-.42],rear:[1.88,2.22],side:[[-.88,.04],[.11,.94],[1.04,1.66]],doors:[-.98,.07,.99]}};
const PLAN=L=>[[-L,.54],[-L+.1,.72],[-L+.38,.86],[-1.4,.90],[0,.915],[1.5,.905],[L-.3,.86],[L-.08,.78],[L,.68]];
export function carGeometry(S){
  const plan=PLAN(S.L),bot=x=>{let b=S.sill+.1*Math.max(0,(Math.abs(x)-(S.L-.35))/.35);for(const a of S.ax){const d=Math.abs(x-a);if(d<AR)b=Math.max(b,WY+Math.sqrt(AR*AR-d*d))}return b};
  const point=(x,k)=>{const w=soft(plan,x),hb=soft(S.belt,x),h=Math.max(.012,soft(S.top,x)-hb),b=bot(x),c=Math.min(1,h/.42);
    if(k<6)return[x,b+(hb-b)*F[k],w*W[k]];const y=[.86,.955,1,1][k-6],z=[.80-.12*c,.70-.09*c,.34,0][k-6];return[x,hb+h*y+(k==9?.012:0),w*z]};
  const X=new Set();for(let i=0;i<=56;i++)X.add(+(-S.L+2*S.L*i/56).toFixed(3));for(const a of S.ax)for(let i=0;i<=16;i++)X.add(+(a-AR*Math.cos(Math.PI*i/16)).toFixed(3));for(const q of[S.glass,S.rear,...S.side])for(const v of q)X.add(v);
  const xs=[...X].sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>.004),n=xs.length,P=xs.map(x=>Array.from({length:10},(_,k)=>point(x,k)));
  const sb=(a,b)=>a.map((v,i)=>v-b[i]),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const N=[0,1].map(()=>P.map(r=>r.map(()=>[0,0,0])));for(let i=0;i<n-1;i++)for(let k=0;k<9;k++){const q=cr(sb(P[i+1][k+1],P[i][k]),sb(P[i][k+1],P[i+1][k]));for(const[a,b]of[[i,k],[i+1,k],[i+1,k+1],[i,k+1]])for(let j=0;j<3;j++)N[k<5?0:1][a][b][j]+=q[j]}
  const B={paint:new Builder(),glass:new Builder(),trim:new Builder(),light:new Builder()},inR=(x,r)=>x>r[0]&&x<r[1];
  const put=(b,V,NN,col)=>{for(const m of[1,-1]){const o=b.p.length/3;V.forEach((v,i)=>{const q=NN[i],l=Math.hypot(...q)||1;b.p.push(v[0],v[1],v[2]*m);b.n.push(q[0]/l,q[1]/l,q[2]/l*m);b.u.push(0,0);b.c.push(...col)});b.i.push(...(m>0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))}};
  for(let i=0;i<n-1;i++){const x=(xs[i]+xs[i+1])/2,cab=soft(S.top,x)-soft(S.belt,x)>.1;for(let k=0;k<9;k++){const g=k<5?0:1,gl=k==5?cab&&S.side.some(r=>inR(x,r)):k>6&&(inR(x,S.glass)||inR(x,S.rear)),lampF=x<-S.L+.42&&(k==3||k==4&&x<-S.L+.30),lampR=x>S.L-(S.clad?.30:.34)&&(k==3||k==4),b=gl?B.glass:lampF||lampR?B.light:S.clad&&k<1?B.trim:B.paint;
    put(b,[P[i][k],P[i+1][k],P[i+1][k+1],P[i][k+1]],[N[g][i][k],N[g][i+1][k],N[g][i+1][k+1],N[g][i][k+1]],gl?[1,1,1]:lampF?[.62,.64,.66]:lampR?[.42,.012,.01]:b==B.trim?[.035,.035,.037]:[1,1,1])}}
  for(const[i,d]of[[0,-1],[n-1,1]])for(let k=0;k<9;k++){const a=P[i][k],b=P[i][k+1],cut=(p,f)=>[p[0],p[1],p[2]*f],lamp=k==3||k==4;for(const[f0,f1]of lamp?[[0,.5],[.5,1]]:[[0,1]]){const V=[cut(a,f0),cut(a,f1),cut(b,f1),cut(b,f0)],Q=d>0?[V[1],V[0],V[3],V[2]]:V,L=lamp&&f0>0;put(L?B.light:B.paint,Q,Q.map(()=>[d,0,0]),L?(d<0?[.62,.64,.66]:[.42,.012,.01]):[1,1,1])}}
  // shut lines, sill shadow, wheel housings, grille, bumpers, plates, mirrors, lamps
  for(const x of S.doors)for(let k=0;k<5;k++){const o=v=>[v[0],v[1],v[2]+.003];put(B.trim,[point(x,k),point(x+.014,k),point(x+.014,k+1),point(x,k+1)].map(o),Array(4).fill([0,.1,1]),[.02,.02,.02])}
  for(const a of S.ax){B.trim.box(.78,.44,1.36,M(a,.50,0),[.008,.008,.008]);for(const z of[-1,1]){const m=M(a,WY,z*.785,0,Math.PI/2);
    B.trim.add(new T.CylinderGeometry(WY,WY,.20,30),m,[.022,.022,.023]);B.trim.add(new T.CylinderGeometry(.222,.222,.206,26),m,[.05,.05,.052]);B.trim.add(new T.TorusGeometry(.215,.014,6,28),M(a,WY,z*.888),[.5,.51,.52]);for(let i=0;i<5;i++)B.trim.box(.045,.42,.212,M(a,WY,z*.785,0,0,i*Math.PI/5),[.42,.43,.44])}}
  B.trim.box(2*S.L-.7,.16,1.5,M(0,S.sill+.1,0),[.01,.01,.01]);
  const f=-S.L,hy=S.belt[1][1];B.trim.box(.05,.13,.86,M(f+.005,hy-.17,0),[.018,.018,.02]);B.trim.box(.05,.12,1.0,M(f+.005,S.sill+.17,0),[.018,.018,.02]);B.trim.box(.06,.17,1.12,M(-f-.01,S.sill+.16,0),[.025,.025,.027]);
  B.trim.box(.02,.15,.31,M(f-.025,S.sill+.27,0),[.62,.62,.6]);B.trim.box(.02,.15,.31,M(-f+.012,hy-.10,0),[.62,.62,.6]);
  for(const z of[-1,1]){B.paint.box(.13,.11,.19,M(S.glass[0]+.26,hy+.26,z*.98));B.trim.box(.02,.085,.15,M(S.glass[0]+.33,hy+.26,z*.985),[.25,.27,.3]);
    for(const x of S.doors.slice(1))B.trim.box(.15,.022,.02,M(x-.14,hy+.05,z*.905),[.3,.3,.31]);
    }
  return Object.fromEntries(Object.entries(B).map(([k,b])=>[k,b.geometry()]));
}
