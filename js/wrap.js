import*as T from'three';import{Buf}from'./beacon/core.js';import{rng}from'./geo.js';import{ctex}from'./train.js';import{cave}from'./cave.js';
// The holiday wrap of a Type 7 or 8 (the user, 1 Jan 2027: "it should pass me on a wrapped t7/t8 once"): red below, a snowy strip, ribbon and bows, and green under the roof. The glass stays free.
const W=4096,H=512,LEN=24,Y0=.62,Y1=2.90;let mat=null;
const art=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=rng(1225),y=v=>H*(1-(v-Y0)/(Y1-Y0)),px=W/LEN;
  const red=g.createLinearGradient(0,y(1.5),0,H);red.addColorStop(0,'#b3121f');red.addColorStop(1,'#7d0a14');g.fillStyle=red;g.fillRect(0,0,W,H);g.fillStyle='#0c4a26';g.fillRect(0,0,W,y(2.54));
  const flake=(x,v,s,a)=>{g.save();g.translate(x,v);g.rotate(r()*3);g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=Math.max(1.5,s*.11);for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s);g.moveTo(0,-s*.55);g.lineTo(s*.26,-s*.82);g.moveTo(0,-s*.55);g.lineTo(-s*.26,-s*.82);g.stroke()}g.restore()};
  for(let i=0;i<300;i++){const v=y(Y0+.15+r()*1.9);flake(r()*W,v,4+r()*r()*22,.35+.55*r())}
  // snow along the bottom, in drifts
  g.fillStyle='#f2f5f8';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=16)g.lineTo(x,y(.80+.07*Math.sin(x*2*Math.PI/W*9)+.05*Math.sin(x*2*Math.PI/W*23)));g.lineTo(W,H);g.fill();
  // one gold ribbon the length of the car under the windows, a bow every few metres, and what it says between them
  g.fillStyle='#d9a52c';g.fillRect(0,y(1.47),W,y(1.40)-y(1.47));g.fillRect(0,y(2.56),W,y(2.52)-y(2.56));const bow=x=>{const v=y(1.22);g.fillStyle='#e3b23a';g.strokeStyle='#8f6712';g.lineWidth=3;for(const d of[1,-1]){g.beginPath();g.moveTo(x,v);g.bezierCurveTo(x+d*26,v-46,x+d*74,v-34,x+d*62,v+4);g.bezierCurveTo(x+d*56,v+28,x+d*20,v+20,x,v);g.fill();g.stroke();g.beginPath();g.moveTo(x,v);g.lineTo(x+d*40,v+58);g.lineTo(x+d*18,v+54);g.closePath();g.fill();g.stroke()}g.beginPath();g.arc(x,v,11,0,7);g.fill();g.stroke()};
  const SAY=['HAPPY HOLIDAYS','ARRIVING: EVENTUALLY','HO HO HOLD ON','MERRY DELAYS','PEACE ON THE B, C, D AND E','NICE LIST RIDES FREE*'];g.textAlign='center';g.textBaseline='middle';const step=W/6;for(let i=0;i<6;i++){bow(step*(i+.06));g.font='italic 800 50px Georgia,serif';g.fillStyle='#fff';g.fillText(SAY[i],step*(i+.55),y(1.19),step*.78)}
  // strings of painted bulbs under the roof
  for(let x=0,i=0;x<W;x+=34,i++){g.fillStyle=['#ff4b3d','#ffd34d','#5fd68a','#6fb4ff'][i%4];g.beginPath();g.ellipse(x+17,y(2.70)+7*Math.sin(x*2*Math.PI/W*32),7,11,0,0,7);g.fill()}
  // pine trees here and there
  for(let i=0;i<26;i++){const x=r()*W,h=34+r()*36,v=y(.84);g.fillStyle=i%2?'#0d5a2e':'#12703a';for(let k=0;k<3;k++){g.beginPath();g.moveTo(x-h*(.42-.1*k),v-h*.28*k);g.lineTo(x+h*(.42-.1*k),v-h*.28*k);g.lineTo(x,v-h*(.5+.28*k));g.fill()}}
  const t=ctex(c);t.wrapS=T.RepeatWrapping;return t};
// S = the car (js/beacon/trolley3d.js), P(g,d,y,o) = a point on its skin, L = length, F0 = where its side begins
export function wrap(S,L,F0,cab,P,at,flip){mat??=cave(new T.MeshStandardMaterial({map:art(),roughness:.42,polygonOffset:true,polygonOffsetFactor:-1}));const b=new Buf();
  for(const g of[1,-1]){const holes=[...(cab?g>0?[...S.R_,...S.Rd]:[...S.L_,...S.Ld]:S.M_)].map(q=>({a:q.a-.055,b:q.b+.055,y0:q.y0-.055,y1:q.y1+.055})),N=cab?[{a:S.notch[0],b:S.notch[1],y0:0,y1:S.notch[2]+.02}]:[{a:.45,b:2.55,y0:0,y1:S.notch[2]+.02}],all=[...holes,...N],X=new Set([F0+.06,L]);for(const q of all){X.add(q.a);X.add(q.b)}for(const k of S.k||[])X.add(k[0]);for(let d=Math.ceil(F0);d<L;d++)X.add(d);
    const Z=[...X].filter(v=>v>=F0+.06&&v<=L).sort((p,q)=>p-q);for(let i=0;i+1<Z.length;i++){const a=Z[i],e=Z[i+1],m=(a+e)/2;if(e-a<.004)continue;const V=new Set([Y0,.80,2.5,2.75,Math.min(Y1,(S.eave??2.95)-.02)]),top=Math.min(Y1,(S.eave??2.95)-.02),H_=all.filter(q=>q.a<m&&q.b>m);for(const q of H_){V.add(q.y0);V.add(q.y1)}const Y=[...V].filter(v=>v>=Y0&&v<=top).sort((p,q)=>p-q);
      for(let j=0;j+1<Y.length;j++){const u=Y[j],v=Y[j+1],n=(u+v)/2;if(v-u<.004||H_.some(q=>q.y0<n&&q.y1>n))continue;const U=d=>{const t=(flip?at-d+L/2:at+d-L/2)/LEN;return g*(flip?-1:1)>0?-t:t},R_=y=>(y-Y0)/(Y1-Y0),A=P(g,a,u,.004),B=P(g,e,u,.004),C=P(g,e,v,.004),D=P(g,a,v,.004);g>0?b.quad(B,A,D,C,[U(e),R_(u),U(a),R_(u),U(a),R_(v),U(e),R_(v)],[1,1,1]):b.quad(A,B,C,D,[U(a),R_(u),U(e),R_(u),U(e),R_(v),U(a),R_(v)],[1,1,1])}}}
  const q=new T.Mesh(b.geometry(),mat);q.receiveShadow=true;return q}
