import*as T from'three';import{power}from'./lamplight.js';
// The lights under the Longfellow (user, with night photos): a small blue floodlight at the foot of every rib, on both sides of every arch, aimed along the rib.
// What they reach is worked out once, point by point, when the bridge is built: the underside of each rib is grazed all the way to the crown, the braces catch the light on the side
// that looks at a pier, webs and deck stay dim, the outer face of the bridge gets nothing, the stone behind the lamps gets a wash. Nothing glows by itself except the lamps.
// feet: {s, l, y, d: which way along the bridge it points}
export function archLit(geo,track,feet,{stone=false,s0,s1}){const P=geo.attributes.position,N=geo.attributes.normal,A=new Float32Array(P.count),by=new Map();
  for(const f of feet){const p=track.point(f.s,f.l,0),t=track.frame(f.s);f.x=p[0];f.z=p[2];f.tx=t.tx*f.d;f.tz=t.tz*f.d;const n=Math.hypot(f.tx,f.tz);f.tx/=n;f.tz/=n;const k=Math.round(f.s);(by.get(k)||by.set(k,[]).get(k)).push(f)}
  const groups=[...by].map(([s,L])=>({s,L}));let s=s0;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);for(let k=0;k<3;k++){const f=track.frame(Math.max(s0,Math.min(s1,s)));s=Math.max(s0,Math.min(s1,s))+((x-f.x)*f.tx+(z-f.z)*f.tz)/(f.tx*f.tx+f.tz*f.tz)}
    if(s<s0||s>s1)continue;let sum=0;
    for(const g of groups)if(Math.abs(g.s-s)<40)for(const f of g.L){const dx=f.x-x,dy=f.y-y,dz=f.z-z,d=Math.hypot(dx,dy,dz)+.01,al=-(dx*f.tx+dz*f.tz),la=Math.abs(-dx*f.tz+dz*f.tx),c=(dx*nx+dy*ny+dz*nz)/d;
      if(stone){if(al<1.2)sum+=(.25+.75*Math.max(0,c))*1.5/(1+d*d*.50);continue}
      if(al<-.8||c<=0)continue;const own=Math.exp(-Math.pow(la/(.75+al*.05),2)),fall=1/(1+Math.pow(d/13,2));sum+=Math.min(1,c*2.6)*(own*1.5+.24*Math.exp(-la/9))*fall}
    A[i]=sum}
  geo.setAttribute('aLit',new T.BufferAttribute(A,1));return geo}
// the lamps themselves: they are the only thing that is bright by itself, and it is their streaks that you see on the river
export function lampsAt(track,feet,mat){const g=new T.SphereGeometry(.17,8,6);g.setAttribute('aLit',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(9),1));const m=new T.InstancedMesh(g,mat,feet.length),q=new T.Matrix4();feet.forEach((f,i)=>{const p=track.point(f.s,f.l,0);m.setMatrixAt(i,q.makeTranslation(p[0],f.y,p[2]))});m.computeBoundingSphere();return m}
// light on the water itself, under the arches and a little way out, broken up by the ripples. The mirror image of the lit steel comes on top, from the water's own reflection
export function riverGlow(water,track,a,b,step){const f=track.frame(a),e=track.frame(b),L=Math.hypot(e.x-f.x,e.z-f.z),u=water.material.uniforms;u.gP={value:power};u.gA={value:new T.Vector4(f.x,f.z,(e.x-f.x)/L,(e.z-f.z)/L)};u.gS={value:new T.Vector2(step,L)};
  const m=water.material;m.fragmentShader=m.fragmentShader.replace('uniform vec3 waterColor','uniform vec4 gP,gA;uniform vec2 gS;uniform vec3 waterColor').replace('gl_FragColor = vec4( outgoingLight, alpha );',`if(gP.w>0.){vec2 r=worldPosition.xz-gA.xy;float al=dot(r,gA.zw),la=abs(dot(r,vec2(-gA.w,gA.z)));if(al>0.&&al<gS.y&&la<70.){float q=abs(fract(al/gS.x+.5)-.5)*gS.x-3.,near=exp(-pow(max(0.,q)/7.,2.)),out_=exp(-pow(max(0.,la-13.)/13.,2.));
 float rib=mix(1.,.45+.9*pow(.5+.5*cos(la/3.9*6.2832),3.),1.-smoothstep(12.,17.,la)),rip=.35+.65*smoothstep(-.10,.16,surfaceNormal.x*.6+surfaceNormal.z*.8);outgoingLight+=gP.w*vec3(.012,.12,.42)*(.10+.62*near*rib)*out_*rip;}}
gl_FragColor = vec4( outgoingLight, alpha );`);m.needsUpdate=true}
