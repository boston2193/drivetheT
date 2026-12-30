import * as T from 'three';
import{M,rng}from'./geo.js';import{PHONE}from'./phone.js';import{TU,FLK}from'./tubes.js';
// Everything that has been bolted, hung and forgotten in the tunnels over a hundred years.
// where the inside of a tunnel cross-section is, l metres right of the track: the height of its roof there
export const roofOf=(sec,l)=>{let y=null;for(let i=0;i<sec.length-1;i++){const a=sec[i],b=sec[i+1];if((a[0]-l)*(b[0]-l)<=0&&Math.abs(a[0]-b[0])>1e-6){const q=a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0]);if(q>2&&(y==null||q>y))y=q}}return y};
// a thin round line through space: fn(s) = [metres right, height]
export function wire(b,track,fn,a,z,ds,q,col,n=q<.02?3:7){const N=Math.max(1,Math.ceil((z-a)/ds)),k0=b.p.length/3;for(let i=0;i<=N;i++){const s=a+(z-a)*i/N,f=track.frame(s),[l,y]=fn(s);for(let j=0;j<n;j++){const v=j/n*6.2832,c=Math.cos(v),d=Math.sin(v);b.p.push(f.x+f.rx*(l+c*q),f.y+y+d*q,f.z+f.rz*(l+c*q));b.n.push(f.rx*c,d,f.rz*c);b.u.push(s*.25,j/n);b.c.push(...col)}}
  for(let i=0;i<N;i++)for(let j=0;j<n;j++){const p=k0+i*n+j,q2=k0+i*n+(j+1)%n;b.i.push(p,q2,q2+n,p,q2+n,p+n)}}
// a lamp: grey metal tray against the wall, a frosted cover, two clips and its feed
const caps=new Map(),cap=q=>caps.get(q)||caps.set(q,new T.CapsuleGeometry(q,1.02,4,PHONE?7:12).rotateX(Math.PI/2)).get(q);
export function fixture({metal,em,halo,at},s,l,y,g,c,dead){metal.box(.05,.17,1.26,at(s,l+g*.075,y),[1.5,1.45,1.35]);for(const z of[-.40,.40])metal.box(.17,.022,.03,at(s+z,l,y+.0),[1.7,1.6,1.5]);for(const z of[-.60,.60])metal.box(.13,.15,.06,at(s+z,l+g*.01,y),[1.2,1.15,1.05]);
  em.add(cap(.062),at(s,l,y),dead?c:c.map(v=>v*.62));if(!dead)halo.push([s,l-g*.04,y,c])}
// the light hanging in the dusty air round each lamp
const haloMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tubeT:TU.tubeT},vertexShader:`${FLK}attribute vec3 aC;attribute vec2 aQ;varying vec3 vC;varying vec2 vQ;varying float vN;void main(){vec4 m=viewMatrix*vec4(position,1.);float d=-m.z;vN=smoothstep(1.2,4.,d)*(1.-smoothstep(90.,170.,d));vC=flk(aC);vQ=aQ;m.xy+=aQ*vec2(1.25,1.05);m.z+=.30;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying vec3 vC;varying vec2 vQ;varying float vN;void main(){float r=length(vQ);if(r>1.)discard;float a=1.-r;gl_FragColor=vec4(vC*(a*a*a*.050+a*a*.008)*vN,1.);}`});
let hm;export function haloMesh(track,L){if(!L.length)return null;const n=L.length,P=new Float32Array(n*12),C=new Float32Array(n*12),Q=new Float32Array(n*8),I=[];L.forEach(([s,l,y,c],i)=>{const p=track.point(s,l,y);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach((q,k)=>{P.set(p,(i*4+k)*3);C.set(c,(i*4+k)*3);Q.set(q,(i*4+k)*2)});I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aC',new T.BufferAttribute(C,3));g.setAttribute('aQ',new T.BufferAttribute(Q,2));g.setIndex(I);g.computeBoundingSphere();const m=new T.Mesh(g,hm??=haloMat());m.renderOrder=6;return m}
const wob=(s,k)=>Math.sin(s*1.13+k*2.1)*.5+Math.sin(s*2.71+k*5.3)*.3+Math.sin(s*.37+k)*.6;
// one stretch of tunnel. at(s,l,y,turn) places things; edge(s,g) = where the wall stands; sec(s) = cross-section;
// bays = {1:[..],-1:[..]} dark recesses; keep = the ones with a white frame, left clear for people; lamps = [[metre, side, height]]
export function*clutter({b,track,at,edge,sec,a,z,bays,keep,lamps,far,seed,low={},duct=true,sides=[1,-1],rails=null,gap=()=>false/* where the power rail stops */}){
  const r=rng(seed),G=sides,free=(s,g,d)=>![...bays[g]].some(q=>Math.abs(q-s)<d);
  // bundles of thin cable clipped along both walls, none of them straight, crossing the bays as they please
  for(const g of G){const n=PHONE?2:g>0?4:6;for(let i=0;i<n;i++){const y=(g>0?2.30:2.12)+i*.055+(i>3?.16:0),q=.006+.007*r(),k=r()*9,c=.35+1.1*r(),col=r()<.22?[c*2.1,c*1.5,c*.7]:[c,c*.97,c*.92];wire(b('dark'),track,s=>[edge(s,g)-g*(.035+.02*i%3*.4+.012*wob(s*1.7,k)),y-.035*Math.abs(Math.sin((s-a)*.8727+k*.15))+.018*wob(s,k)],a,z,PHONE?.9:.45,q,col);yield}}
  // loops of slack where somebody spliced one, and tails that go nowhere
  for(let s=a+2+r()*3;s<z-2;s+=3.5+r()*(PHONE?16:7)){const g=sides.length<2?sides[0]:r()<.6?-1:1;if(!g)break;const w=.35+r()*.7,h=.12+r()*.42,y=2.18+r()*.2,q=.006+.007*r(),c=.4+r();wire(b('dark'),track,t=>{const u=(t-s)/w;return[edge(t,g)-g*(.05+.05*Math.sin(u*Math.PI)),y-h*Math.sin(Math.PI*Math.pow(u,.8))]},s,s+w,w/9,q,[c,c*.95,c*.88]);if(r()<.5){const x=s+r()*w,d=.3+r()*.9;wire(b('dark'),track,t=>{const u=(t-x)/.12;return[edge(t,g)-g*(.05+.04*Math.sin(u*2.5)),y-u*d]},x,x+.12,.03,q,[c,c*.9,c*.8])}}yield;
  // feeds that climb the wall to each lamp, with a small box
  for(const[s,g,y]of lamps){const L=edge(s,g)-g*.04;b('dark').box(.024,Math.abs(y-2.05),.024,at(s+.72,L,(y+2.05)/2),[1.4,1.35,1.25]);b('dark').box(.09,.15,.12,at(s+.72,L-g*.02,2.05),[1.8,1.75,1.6])}
  // under the roof: a big old duct on straps, two conduits beside it, and one that wanders across
  const RF=(s,l)=>roofOf(sec(s),l),top=(l,d)=>s=>{const x=typeof l=='function'?l(s):l,y=RF(s,x);return[x,(y??4.3)-d]};
  if(duct)for(const l of far?[.72,s=>far(s)-.72]:[-.78]){const lt=typeof l=='function'?l:()=>l;if((RF((a+z)/2,lt((a+z)/2))??0)>4.12){wire(b('dark'),track,top(l,.17),a,z,1.8,.115,[.62,.58,.54],9);yield;for(let s=a+1.4;s<z;s+=3.6){const x=lt(s),y=RF(s,x);if(y)b('dark').box(.27,.03,.05,at(s,x,y-.292),[1.3,.95,.7]),b('dark').box(.025,.28,.05,at(s,x-.125,y-.15),[1.3,.95,.7]),b('dark').box(.025,.28,.05,at(s,x+.125,y-.15),[1.3,.95,.7])}}}yield;
  for(const[l,q,c]of[[.18,.020,1.3],[.27,.014,.9],[-.42,.017,1.6]]){const k=r()*9;wire(b('dark'),track,s=>{const x=l+.05*wob(s*.13,k),y=RF(s,x);return[x,(y??4.3)-.035]},a,z,1.2,q,[c,c*.92,c*.82],5);yield}
  for(let s=a+3+r()*6;s<z-4;s+=9+r()*9){const d=r()<.5?1:-1,x0=1.55*d,x1=-.9*d;wire(b('dark'),track,t=>{const u=(t-s)/1.9,x=x0+(x1-x0)*u;return[x,(RF(t,x)??4.3)-.05]},s,s+1.9,.14,.017,[1.2,1.05,.9],5);if(r()<.7)b('dark').box(.17,.09,.17,at(s+1.9,x1,(RF(s+1.9,x1)??4.3)-.05),[1.6,1.5,1.35])}yield;
  // the dark bays: some hold a cabinet, a pipe, or whatever was left there
  for(const g of G)for(const s of bays[g]){if(keep[g].some(q=>Math.abs(q-s)<.1))continue;const e=edge(s,g),u=r(),y0=low[g]??-.02;
    if(u<.34){const h=1.0+.55*r(),t=r()<.6?[1.9,1.35,.62]:[1.0,1.0,.94];b('prop').box(.30,h,.62,at(s,e+g*.30,y0+h/2+.12),t.map(v=>v*.30));b('prop').box(.02,h*.94,.57,at(s-.30,e+g*.02,y0+h/2+.12,g*(1.0+.5*r())),t.map(v=>v*.36));b('dark').box(.02,.10,.03,at(s+.18,e+g*.14,y0+h*.6),[2,2,2])}
    else if(u<.56){for(let i=0,n=2+Math.floor(r()*3);i<n;i++)b('dark').add(new T.CylinderGeometry(.03+.03*r(),.035,2.0,7),at(s-.25+i*.17,e+g*(.45-.06*i),y0+1.0),[.9+r(),.8,.6])}
    else if(u<.68){for(let i=0;i<5;i++)b('wood').box(.16,.15,1.0,at(s+(r()-.5)*.1,e+g*(.16+.18*(i%3)),y0+.10+.16*Math.floor(i/3),(r()-.5)*.2),[.8,.75,.7],.5)}}yield;
  // small plates and switch boxes on the walls between the bays
  for(const g of G)for(let s=a+1+r()*4;s<z-1;s+=3+r()*7){if(!free(s,g,.85))continue;const u=r(),e=edge(s,g);if(u<.45)b('prop').box(.012,.20,.17,at(s,e-g*.012,1.72+.2*r(),(r()-.5)*.02),r()<.5?[.42,.41,.37]:[.40,.38,.30]);else if(u<.75){b('dark').box(.13,.34,.24,at(s,e-g*.07,1.45+.35*r()),[1.7,1.7,1.6]);b('dark').box(.022,.8,.022,at(s,e-g*.03,2.0),[1.4,1.3,1.2])}else b('dark').box(.03,1.3+r()*.7,.045,at(s,e-g*.03,1.25),[1.5,1.0,.6])}yield;
  // a rough curb along the foot of the walls, broken here and there
  for(const g of G){if(low[g])continue;let s=a;while(s<z-.6){const w=Math.min(z-s,1.6+r()*3.2),h=.10+.10*r(),c=.55+.35*r();if(r()<.9)b('wall').box(.30,h+.26,w-.03,at(s+w/2,edge(s+w/2,g)-g*.14,h/2-.13,(r()-.5)*.01),[c,c,c],.2);s+=w}yield}
  // the third rail stands on insulators, and the bed collects what falls off trains and people
  for(const o of rails||(far?[[0,1],[1,-1]]:[[0,1]]))for(let s=a+1;s<z;s+=2.9){if(gap(s))continue;const l=(o[0]?far(s):0)+1.42*o[1];b('prop').box(.15,.13,.16,at(s,l,-.09),[.20,.15,.11]);b('dark').box(.05,.24,.06,at(s,l+o[1]*.13,.07),[1.1,.9,.7])}yield;
  for(let s=a+r()*2;s<z;s+=(PHONE?2.2:.75)*(.3+1.4*r())){const o=far&&r()<.5?far(s):0,l=o+(r()-.5)*3.3,u=r(),t=Math.abs(Math.abs(l-o)-.7525)<.1;if(t)continue;const y=-.165+.02*r();
    if(u<.5)b('prop').box(.05+.13*r(),.006,.07+.15*r(),at(s,l,y,r()*6).multiply(M(0,0,0,0,(r()-.5)*.5,(r()-.5)*.4)),[[.50,.47,.40],[.42,.36,.24],[.55,.53,.50],[.30,.08,.05],[.10,.16,.24]][Math.floor(r()*5)].map(v=>v*(.4+.5*r())));
    else if(u<.62)b('prop').add(new T.CylinderGeometry(.032,.032,.12,8),at(s,l,y+.02,r()*6).multiply(M(0,0,0,0,1.57)),r()<.5?[.35,.36,.38]:[.40,.05,.04]);
    else if(u<.80)b('wood').box(.05+.05*r(),.03,.3+.5*r(),at(s,l,y+.01,r()*6),[.9,.8,.7],.5);
    else b('dark').box(.035,.03,.10+.12*r(),at(s,l,y+.015,r()*6),[1.5,.8,.4])}
}
