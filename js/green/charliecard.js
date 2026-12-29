import*as T from'three';import{cv,ctex}from'../train.js';import{patch}from'../light.js';
// A CharlieCard, drawn here from scratch after a real one: white, the name up in the corner, Charlie leaning out of his trolley with his hat on, the green band with the T, and the long number nobody has ever read.
const W=512,H=323;
function art(){const[c,g]=cv(W,H),G='#0a7f45',D='#1d2a2a',f=(s,w=700)=>g.font=w+' '+s+'px Helvetica,Arial',path=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()},ball=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  g.fillStyle='#f4f5ee';g.fillRect(0,0,W,H);g.fillStyle='#dcebd9';g.fillRect(0,150,W,92);
  // the trolley, coming out of the left edge
  g.fillStyle=G;g.beginPath();g.roundRect(-40,66,322,156,26);g.fill();g.fillStyle='#f1efdf';g.fillRect(-10,86,276,66);g.fillStyle='#0c5f36';g.fillRect(-10,176,290,8);
  [[10,'#e9b48c','#4a2c1b'],[78,'#8a5a3a','#1a1412'],[146,'#f0c6a4','#b9772e']].forEach(([x,s,h],i)=>{g.fillStyle='#9fc3cf';g.beginPath();g.roundRect(x,92,58,54,7);g.fill();g.fillStyle=['#c9432e','#3b5f9c','#e0a526'][i];g.fillRect(x+12,130,34,16);ball(x+29,118,13,s);g.fillStyle=h;g.beginPath();g.arc(x+29,114,14,Math.PI,0);g.fill()});
  ball(40,226,20,'#26302e');ball(40,226,8,'#8b9691');ball(214,226,20,'#26302e');ball(214,226,8,'#8b9691');ball(262,190,9,'#ffe58a');
  // Charlie at the last window: hat, coat, and an arm out with a card in it
  g.fillStyle='#9fc3cf';g.beginPath();g.roundRect(212,90,52,58,7);g.fill();path('#2f6f4a',[214,148],[226,116],[262,110],[292,126],[286,150]);path('#2f6f4a',[262,116],[322,82],[332,96],[276,142]);ball(332,86,9,'#efc09a');g.save();g.translate(346,70);g.rotate(-.35);g.fillStyle='#fff';g.fillRect(-20,-13,40,26);g.fillStyle=G;g.fillRect(-20,5,40,8);g.restore();
  ball(254,92,19,'#efc09a');g.fillStyle='#1f5b3a';g.fillRect(228,72,54,8);path('#1f5b3a',[238,74],[243,50],[268,50],[272,74]);ball(261,92,2.5,D);g.strokeStyle='#7b3b22';g.lineWidth=2.5;g.beginPath();g.arc(258,97,7,.3,1.7);g.stroke();
  g.textAlign='right';f(50);g.fillStyle=G;g.fillText('Card',W-22,56);const w=g.measureText('Card').width;g.fillStyle=D;g.fillText('Charlie',W-22-w,56);
  g.fillStyle=G;g.fillRect(0,242,W,50);ball(34,267,18,'#fff');g.fillStyle=G;g.fillRect(22,257,24,6);g.fillRect(31,257,6,22);g.textAlign='left';f(19.5);g.fillStyle='#fff';g.fillText('Massachusetts Bay Transportation Authority',66,274);
  f(17,500);g.fillStyle='#3a4442';g.fillText('5-0000000000',22,313);return ctex(c)}
// n of them, at most one in each hand; put(i, the person's matrix, the light on them) or put(i) for none
export function cards(n){const g=new T.BoxGeometry(.0856,.054,.0012),aL=new T.InstancedBufferAttribute(new Float32Array(n*3),3),aD=new T.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('aL',aL);g.setAttribute('aD',aD);const m=new T.InstancedMesh(g,patch(new T.MeshStandardMaterial({map:art(),color:0xb8b8b4,roughness:.35})),n),L=new T.Matrix4(),Z=new T.Matrix4().makeTranslation(0,-500,0);m.castShadow=m.frustumCulled=false;const Q=new T.Quaternion().setFromEuler(new T.Euler(DOWN,0,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.55,Math.PI,.10,'YXZ'))),s=Math.sin(DOWN),c=Math.cos(DOWN),y=HELD[1]-1.39,z=HELD[2],at=[HELD[0],c*y-s*z+1.39,s*y+c*z],P=new T.Vector3(),S=new T.Vector3(1,1,1);
  m.put=(i,p,o,u)=>{if(!p)return m.setMatrixAt(i,Z);aL.setXYZ(i,o[0],o[1],o[2]);aD.setXYZW(i,o[3],o[4],o[5],u);L.compose(P.set(...at),Q,S);m.setMatrixAt(i,L.premultiply(p))};m.done=()=>{m.instanceMatrix.needsUpdate=aL.needsUpdate=aD.needsUpdate=true};for(let i=0;i<n;i++)m.put(i);return m}
// between the thumb and the finger of the arm held out in front (part 16 of js/people.js)
export const DOWN=-.84;// how far the arm is let down from there, about the shoulder
const HELD=[.207,1.466,-.421];
