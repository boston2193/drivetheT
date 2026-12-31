// The ends of the platforms: a plain fence across with the red and white DANGER / NO PASSING sign on it,
// then railing along the edge, then the end of the platform.
import*as T from'three';import{cv,ctex}from'./train.js';
// one picture for both: the sign on top, chipped yellow paint under it
const SV=214/320;
export const noPass=()=>{const[c,g]=cv(512,320),F='"Arial Black","Helvetica Neue",Helvetica,Arial,sans-serif';g.fillStyle='#e9e8e3';g.fillRect(0,0,512,214);g.fillStyle='#c4161c';g.fillRect(12,12,488,106);g.textAlign='center';g.textBaseline='middle';
  const fit=(t,x,y,w,h,f,col)=>{g.font=f;g.textBaseline='alphabetic';const m=g.measureText(t),H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;g.save();g.translate(x,y);g.scale(w/m.width,h/H);g.fillStyle=col;g.textBaseline='alphabetic';g.fillText(t,0,H/2-m.actualBoundingBoxDescent);g.restore()};
  fit('DANGER',256,66,432,72,`900 90px ${F}`,'#f4f3ee');fit('NO PASSING',256,166,448,56,`700 70px "Helvetica Neue",Helvetica,Arial,sans-serif`,'#c4161c');
  g.fillStyle='#f0ae08';g.fillRect(0,214,512,106);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<90;i++){g.fillStyle=`rgba(${r()<.5?'150,95,10':'90,60,20'},${.06+.12*r()})`;g.fillRect(r()*512,218+r()*98,6+r()*50,1+r()*5)}for(let i=0;i<16;i++){g.fillStyle=r()<.5?'#5b3a1c':'#7d4d1e';g.beginPath();g.ellipse(r()*512,216+r()*102,1+r()*5,1+r()*2.5,r()*3,0,7);g.fill()}
  for(let i=0;i<14;i++){g.fillStyle='rgba(60,45,35,.18)';g.fillRect(r()*512,r()*200,2+r()*16,1+r()*3)}return ctex(c)};
// s = where the gate stands, end = where the platform ends, l0 = its edge at the track, l1 = its back; both may be functions of s. box(w,h,d,s,l,y) puts a bar, sign = a Builder for noPass(), at = the matrix of a spot
export function endGate({box,sign,at,track,s,end,l0,l1,F=1.165,wall=0}){const f=q=>typeof q=='function'?q:()=>q,A=f(l0),Z=f(l1),dir=Math.sign(end-s),g=Math.sign(Z(s)-A(s)),a=A(s)+g*.10,z=Z(s)-g*.06,W=Math.abs(z-a),H=1.22,post=(p,l,h=H+.06)=>{box(.06,h,.06,p,l,F+h/2);box(.13,.02,.13,p,l,F+.01)};
  // some stations have no gate at all, just the sign on the end wall beside the mouth of the tunnel
  if(wall){const e=end-dir*.035,c=A(e)+g*1.75,h=dir*.33,y=F+1.62;sign.quad(track.point(e,c-h,y-.138),track.point(e,c+h,y-.138),track.point(e,c+h,y+.138),track.point(e,c-h,y+.138),[0,1-SV+.004,1,1-SV+.004,1,1,0,1]);box(.67,.284,.03,end-dir*.018,c,y);return}
  // the same plain fence all the way across (user: the sign does not need a yellow gate of its own), and the sign wired to it on the side people come from
  const mid=a+g*Math.min(.62,W/2),q=s-dir*.05,h=dir*.25,y1=F+H-.10,y0=y1-.209;sign.quad(track.point(q,mid-h,y0),track.point(q,mid+h,y0),track.point(q,mid+h,y1),track.point(q,mid-h,y1),[0,1-SV+.004,1,1-SV+.004,1,1,0,1]);box(.50,.205,.008,s-dir*.043,mid,(y0+y1)/2);
  {const X=[.035],n=Math.max(1,Math.round((W-.035)/1.5));for(let i=1;i<=n;i++)X.push(.035+(W-.035)*i/n);X.forEach(x=>post(s,a+g*x));
    for(let i=1;i<X.length;i++){const x0=X[i-1]+.03,x1=X[i]-.03,w=x1-x0,m=a+g*(x0+x1)/2;for(const y of[.12,H])box(w,.045,.035,s,m,F+y);const k=Math.max(2,Math.round(w/.115));for(let j=1;j<k;j++)box(.016,H-.12,.016,s,a+g*(x0+w*j/k),F+.12+(H-.12)/2)}}
  // and the railing along the edge to where the platform stops
  const L=Math.abs(end-s)-.12;if(L>.7){const k=Math.max(1,Math.round(L/1.35));for(let i=0;i<k;i++){const p=s+dir*L*i/k,e=s+dir*L*(i+1)/k,m=(p+e)/2,M=A(m)+g*.10;post(e,A(e)+g*.10);for(const y of[.12,H])box(.035,.045,L/k,m,M,F+y);const u=Math.round(L/k/.115);for(let j=1;j<u;j++){const v=p+(e-p)*j/u;box(.016,H-.12,.016,v,A(v)+g*.10,F+.12+(H-.12)/2)}}}}
