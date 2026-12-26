import * as T from 'three';
import{Buf,lerp}from'../beacon/core.js';import{M}from'../geo.js';
// The doors that move. 7 and 8: two pairs of narrow panels; each pair is hinged at the frame and again in the middle, and folds flat against the side of the
// doorway, as in the user's photo. 9: panels that push out and slide along the outside. The same doors serve the cab, the seat and the view from the platform.
const pl=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0])return lerp(t[i-1][1],t[i][1],(x-t[i-1][0])/(t[i][0]-t[i-1][0]));return t[t.length-1][1]},sm=x=>x*x*(3-2*x);
const slot=(z0,z1,y0,y1,r)=>{const h=new T.Path();h.moveTo(z0+r,y0);h.lineTo(z1-r,y0);h.absarc(z1-r,y0+r,r,-Math.PI/2,0,false);h.lineTo(z1,y1-r);h.absarc(z1-r,y1-r,r,0,Math.PI/2,false);h.lineTo(z0+r,y1);h.absarc(z0+r,y1-r,r,Math.PI/2,Math.PI,false);h.lineTo(z0,y0+r);h.absarc(z0+r,y0+r,r,Math.PI,Math.PI*1.5,false);return h};
const LOOK={7:{inn:[.60,.54,.42],out:y=>y<1.5?[.012,.085,.045]:[.66,.67,.65],cut:1.49},8:{inn:[.50,.49,.45],out:y=>y<.55?[.30,.31,.31]:[.44,.45,.46],cut:.55},9:{inn:[.34,.345,.35],out:y=>y<.54?[.72,.73,.72]:[.015,.17,.075],cut:.54}},STEEL=[.34,.345,.35],BLK=[.02,.021,.022];
const top=type=>type==7?2.41:2.35;// they fold under the boxes over the doorways
// one panel: its hinge edge at z = 0, reaching to z = s*w; g is the side of the car, so +g is the street side. b: {inn, out, dark, pane}
function panel(b,type,S,q,g,s,w,lead){const L=LOOK[type],m=q.n>2?.075:.15,r=q.n>2?.075:.12,y0=q.y0+.01,y1=top(type)-.01,H=S.leaf.map(([u,v])=>[m,w-m,u,Math.min(v,y1-.09)]),t=.034;
  // shapes are drawn with x = along the panel; turn that onto z, thickness onto x
  const put=(geo,x)=>geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,s),new T.Vector3(0,1,0),new T.Vector3(-s,0,0)).setPosition(x,0,0)),sheet=(a,e,x,holes=true)=>{const p=new T.Shape([[.004,a],[w-.004,a],[w-.004,e],[.004,e]].map(v=>new T.Vector2(...v)));if(holes)for(const[z0,z1,u,v]of H)if(u>a&&v<e)p.holes.push(slot(z0,z1,u,v,r));return put(new T.ShapeGeometry(p,5),x)},I=new T.Matrix4();
  b.inn.add(sheet(y0,y1,-g*t/2),I,L.inn);for(const[a,e]of[[y0,L.cut],[L.cut,y1]])b.out.add(sheet(a,e,g*t/2),I,L.out((a+e)/2));
  // the thickness: round the panel and through the windows, then a bright rim inside and black rubber outside
  for(const z of[.004,w-.004])b.dark.box(0,y0,s*z,t,y1-y0,.006,0,lead&&z>.1?BLK:STEEL);
  for(const[z0,z1,u,v]of H){const p=slot(z0,z1,u,v,r).getPoints(5),o=slot(z0-.02,z1+.02,u-.02,v+.02,r+.02).getPoints(5);for(let i=0;i<p.length-1;i++){const A=p[i],B=p[i+1],C=o[i],D=o[i+1],P=(v,x)=>[x,v.y,s*v.x];b.dark.quad(P(A,-t/2),P(B,-t/2),P(B,t/2),P(A,t/2),[0,0,1,0,1,1,0,1],BLK);b.dark.quad(P(A,-g*(t/2+.003)),P(B,-g*(t/2+.003)),P(D,-g*(t/2+.003)),P(C,-g*(t/2+.003)),[0,0,1,0,1,1,0,1],type==8?BLK:STEEL);b.dark.quad(P(A,g*(t/2+.003)),P(B,g*(t/2+.003)),P(D,g*(t/2+.003)),P(C,g*(t/2+.003)),[0,0,1,0,1,1,0,1],BLK)}b.pane?.add(put(new T.PlaneGeometry(z1-z0,v-u).translate((z0+z1)/2,(u+v)/2,0),0),I,[1,1,1])}
  // steel along the bottom, a hinge the whole way up with its bracket, a rubber lip where the two pairs meet, a bar to hold
  if(type<9)b.dark.box(-g*(t/2+.002),y0,s*w/2,.004,.13,w-.012,0,STEEL);
  if(q.n>2&&!lead){b.dark.bar([-g*(t/2+.004),y0,s*w],[-g*(t/2+.004),y1,s*w],.007,STEEL,5);b.dark.box(-g*(t/2+.012),y1-.16,s*w,.022,.10,.05,0,[.42,.43,.44]);for(let y=y0+.2;y<y1-.2;y+=.24)b.dark.box(-g*(t/2+.006),y,s*w,.004,.05,.032,0,[.40,.41,.42])}
  if(lead)b.dark.box(0,y0,s*(w+.004),t+.012,y1-y0,.034,0,BLK);if(type==9)b.dark.box(-g*(t/2+.03),1.02,s*w/2,.02,.03,w*.7,0,[.80,.58,.05]);else if(q.a<3&&lead)b.dark.box(-g*(t/2+.035),1.47,0,.02,.028,w*1.7,0,[.80,.58,.05])}
// Doors for one half of a trolley. rear: the half that faces backwards. off / yo move the whole thing the same way the saloon is moved. mats(kind) gives a material, bake shades the paint
export function carDoors(type,S,rear,{off,yo=0,mats,bake,glass=true}){const G=new T.Group(),all=[];
  for(const g of[1,-1])for(const q of g>0?S.Rd:S.Ld){const X=d=>1.272*pl(S.k,d),x0=X(q.a),x1=X(q.b),len=Math.hypot(x1-x0,q.b-q.a),H=new T.Group(),n=q.n,w=len/n,ps=[];H.position.set(g*x0,yo,q.a-off);H.rotation.y=Math.atan2(g*(x1-x0),q.b-q.a);G.add(H);
    const mk=(s,ww,lead)=>{const b={inn:new Buf(),out:new Buf(),dark:new Buf(),pane:glass?new Buf():null},o=new T.Group();panel(b,type,S,q,g,s,ww,lead);for(const k in b)if(b[k]?.m){if(bake)bake(b[k]);const m=new T.Mesh(b[k].geometry(),mats(k));m.castShadow=k=='out';if(k=='pane')m.renderOrder=3;o.add(m)}H.add(o);return o};
    if(n==4)for(const s of[1,-1])ps.push({s,z:s>0?0:len,a:mk(s,w,false),b:mk(s,w,true),w});else for(let i=0;i<n;i++){const s=n==1||i==1?1:-1,o=mk(n==1?1:i?-1:1,w,true);o.position.z=n==2&&i?len:0;ps.push({slide:s,o,z:o.position.z,w})}
    // above the doors, a fixed piece in the colour of the car
    {const q2=new Buf(),m0=M(g*(x0+x1)/2-g*.002,yo+(top(type)+q.y1)/2,(q.a+q.b)/2-off,H.rotation.y);q2.add(new T.BoxGeometry(.03,q.y1-top(type),len),m0,LOOK[type].out(2.4));if(bake)bake(q2);G.add(new T.Mesh(q2.geometry(),mats('out')))}
    const door={side:rear?-g:g,front:!rear&&q.a<3,back:rear&&q.a<3,k:-1,set(k){if(k==this.k)return;this.k=k;const e=sm(k);for(const p of ps){if(p.o){p.o.position.x=g*.10*Math.min(1,e*5);p.o.position.z=p.z+p.slide*e*p.w*.94;continue}const h=e*1.43,f=p.s*g;p.a.position.set(0,0,p.z);p.a.rotation.y=-f*h;p.b.position.set(-g*Math.sin(h)*p.w,0,p.z+p.s*Math.cos(h)*p.w);p.b.rotation.y=f*h}}};door.set(0);all.push(door)}
  // k, f 0..1: how far the center doors and the one beside the operator are open, on that side. The far cab keeps its front door shut
  return{group:G,set(k,side=1,f=k){for(const d of all)d.set(d.side==side&&!d.back?d.front?f:k:0)}}}
