import*as T from'three';import{DEW}from'./morning.js';
// Breath on the inside of the windscreen: in snow it creeps in from the edges until the defroster clears it, from the bottom up.
// P: the four corners of the glass, counter-clockwise from bottom left, a hair outside it
export function glassFog(P){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);
  const u={k:{value:0},col:{value:new T.Color(.5,.5,.5)}},m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float k;uniform vec3 col;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float e=max(abs(u.x-.5)*1.7,u.y),w=.5*n(u*vec2(9.,5.))+.3*n(u*vec2(23.,13.))+.2*n(u*vec2(90.,50.)),a=smoothstep(0.,.55,k*1.75-1.15*(1.-e)-.25*w);a*=.80+.14*w;if(a<.004)discard;gl_FragColor=vec4(col*(.86+.2*w),a);}`}));
  m.frustumCulled=false;m.renderOrder=5;m.visible=false;let k=0,told=0;
  // cold: snowing and out in the open; on: the defroster. Fills in about 45 seconds, clears in 9. Returns true once, when it has become hard to see
  return{mesh:m,get k(){return k},set k(v){k=v;u.k.value=v;m.visible=v>.01},step(dt,cold,on,sky,lum=1){DEW.fan=!!on;k=Math.max(0,Math.min(1,k+dt*(on?-1/9:cold?1/45:-1/40)));u.k.value=k;m.visible=k>.01;u.col.value.copy(sky).multiplyScalar(lum);if(k<.2)told=0;if(k>.55&&!on&&!told){told=1;return true}return false}}}
