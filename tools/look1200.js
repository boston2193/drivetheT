// Test helper: the Orange Line train of the opening by itself, seen from in front, from the corner and from the side. look() saves shots/ol.png
import*as T from'three';import{makeLegacy}from'../js/fleets.js';
export async function look(){const mon=K.mon,t=mon.train;mon.group.visible=true;const g=t.group;let c0=t.cars[0];const keep=mon.group.children.map(o=>[o,o.visible]);
  const W=620,H=420,cv=document.createElement('canvas');cv.width=2*W;cv.height=2*H;const x=cv.getContext('2d'),r=K.R,sc=new T.Scene();sc.background=new T.Color(.42,.45,.48);sc.environment=K.scene.environment;sc.add(new T.HemisphereLight(0xffffff,0x555048,2.2));const d=new T.DirectionalLight(0xfff4e4,2.2);d.position.set(-9,14,-16);sc.add(d);
  const par=c0.parent;const cl=c0.clone(true);cl.position.set(0,0,0);cl.quaternion.identity();sc.add(cl);const cam=new T.PerspectiveCamera(28,W/H,.1,100);const V=[[[0,2.4,-17],[0,2.1,-9]],[[-6,4.6,-18],[0,2,-8]],[[-5,2.4,-14],[0,2.1,-9.5]],[[-12,2.4,-8],[0,2.2,-7]]];
  const w0=r.domElement.width,h0=r.domElement.height;V.forEach(([p,q],i)=>{cam.position.set(...p);cam.lookAt(...q);r.setRenderTarget(null);r.render(sc,cam);const el=r.domElement,k=Math.min(el.width/W,el.height/H);x.drawImage(el,(el.width-W*k)/2,(el.height-H*k)/2,W*k,H*k,i%2*W,(i>>1)*H,W,H)});
  await fetch('/shot/ol',{method:'POST',body:cv.toDataURL()});return 1}
