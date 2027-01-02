import{airs,AIR}from'./air.js';import{dewy}from'./morning.js';import{early}from'./crowds.js';import{SKYW}from'./wind.js';import{Contact}from'./contact.js';import{LAMP}from'./headlamp.js';import{ULTRA,Clouds,BEAMS,DUST,MOVE,haze}from'./ultra.js';import{Pass,FullScreenQuad}from'three/addons/postprocessing/Pass.js';import{Shine}from'./shine.js';import * as T from 'three';
import{Sky}from 'three/addons/objects/Sky.js';
import{EffectComposer}from 'three/addons/postprocessing/EffectComposer.js';
import{RenderPass}from 'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from 'three/addons/postprocessing/UnrealBloomPass.js';
import{OutputPass}from 'three/addons/postprocessing/OutputPass.js';
import{ShaderPass}from 'three/addons/postprocessing/ShaderPass.js';
// Times of day: sun compass bearing + elevation, light colours, haze, exposure.
export const TIMES={
  sunset:{az:262,el:5.6,sun:0xff9a4e,power:8.5,hemi:.34,fog:0xb98c80,dens:.00014,exp:.58,lit:.12,lamp:2.5,env:1.15,eve:1,glow:0xff9a58,glowk:1.3,amb:0x94808a,ambk:1.5},
  day:{az:205,el:46,sun:0xfff1dc,power:11,hemi:.3,fog:0xa9bed0,dens:.00012,exp:.355,lit:.03,cap:2,ray:1.1,mie:.003,cov:.38,cs:.0003,cd:.6,lamp:0,env:1.05},
  // the Orange Line runs due south, into the sun: more light from the sky, or everything you see is the dark side
  orangeday:{az:226,el:47,sun:0xfff1dc,power:10,hemi:.3,fog:0xa9bed0,dens:.00012,exp:.38,lit:.03,cap:2,ray:1.1,mie:.0024,cov:.38,cs:.0003,cd:.6,lamp:0,env:1.35,amb:0xb8a282,ambk:1.5},
  // Beacon Street runs west, so its midday sun stands off to the left and lights the north side of the street
  beaconday:{az:158,el:52,sun:0xfff0da,power:9,hemi:.3,fog:0xa9bfd4,dens:.00016,exp:.40,lit:.03,cap:1.9,ray:1.25,mie:.0016,cov:.39,cs:.00028,cd:.55,lamp:0,env:1.9,amb:0xb8a282,ambk:2.6},
  beaconsunset:{az:285,el:7.5,sun:0xff9e54,power:9,hemi:.34,fog:0xb98f84,dens:.00024,exp:.56,lit:.10,lamp:2.5,env:1.7,eve:1,glow:0xff9c5c,glowk:1.4,amb:0x98868c,ambk:1.8},
  // storms: no sun to speak of, one heavy grey sky, and air thick enough to hide the far skyline between gusts
  stormsunset:{az:262,el:58,sun:0x93b9cc,power:.42,hemi:.35,fog:0x3d6172,dens:.00165,exp:1.5,lit:.34,lamp:9,env:1.25,storm:1,zen:0x1d3a48,warm:.12,amb:0x44606d,ambk:1},
  stormday:{az:205,el:62,sun:0xc6d0da,power:1.1,hemi:.35,fog:0x8b949b,dens:.00095,exp:.86,lit:.24,lamp:5,env:1.15,storm:1,zen:0x4a5159,warm:0,amb:0x8b949b,ambk:1},
  // snow: a low white sky with no shadows to speak of, bright ground, and the far end of everything gone soft
  snowday:{az:205,el:58,sun:0xe6ecf4,power:1.5,hemi:.35,fog:0xc3cad2,dens:.0021,exp:.98,lit:.18,lamp:3,env:1.35,storm:1,zen:0xa9b2bd,warm:0,amb:0xc3cad2,ambk:1},
  snowsunset:{az:262,el:50,sun:0xb9c2dc,power:.45,hemi:.35,fog:0x5f6678,dens:.0026,exp:1.45,lit:.42,lamp:10,env:1.1,storm:1,zen:0x3a4152,warm:.35,amb:0x5f6678,ambk:1},
  // night: a moon, a few stars, and the glow a city puts on its own sky. Nearly all the light comes from lamps, windows and trains
  night:{az:236,el:34,sun:0xa9bdea,power:.85,hemi:.3,fog:0x343648,dens:.00016,exp:1.45,lit:.42,lamp:9,env:1.55,night:1,star:1,zen:0x0a1226,warm:0,amb:0x343c54,ambk:1},
  // beside open railway land there are few lamps: more of the light comes from the sky the city lights up
  orangenight:{az:236,el:34,sun:0xa9bdea,power:1.5,hemi:.3,fog:0x363748,dens:.00018,exp:1.5,lit:.42,lamp:9,env:3.1,night:1,star:1,zen:0x0a1226,warm:0,amb:0x4a4a58,ambk:1},
  beaconnight:{az:262,el:36,sun:0xa9bdea,power:1.5,hemi:.3,fog:0x323444,dens:.00026,exp:1.4,lit:.42,lamp:9,env:2.6,night:1,star:1,zen:0x0a1226,warm:0,amb:0x3a3f52,ambk:1},
  stormnight:{az:262,el:58,sun:0x8c9cc0,power:.2,hemi:.3,fog:0x35323a,dens:.00095,exp:1.45,lit:.42,lamp:10,env:1.4,storm:1,night:1,zen:0x0b0d14,warm:0,amb:0x1d2029,ambk:1},
  snownight:{az:262,el:50,sun:0xaab6da,power:.26,hemi:.3,fog:0x4a4650,dens:.0021,exp:1.35,lit:.42,lamp:10,env:1.0,storm:1,night:1,zen:0x1d2029,warm:0,amb:0x31333f,ambk:1},
  // cloud without rain; fog that ends the world a hundred metres out; and a drizzle, between the two
  cloudday:{az:205,el:55,sun:0xdfe6ec,power:2.2,hemi:.35,fog:0xb4bec7,dens:.00026,exp:.80,lit:.10,lamp:1.5,env:1.3,storm:1,zen:0x7f8b96,warm:0,amb:0xb4bec7,ambk:1},
  cloudsunset:{az:262,el:42,sun:0xd8b8a0,power:.7,hemi:.35,fog:0x85797a,dens:.0004,exp:1.3,lit:.30,lamp:8,env:1.2,storm:1,zen:0x3d4350,warm:.8,amb:0x85797a,ambk:1},
  cloudnight:{az:262,el:55,sun:0x8c9cc0,power:.8,hemi:.3,fog:0x3a3840,dens:.00035,exp:1.45,lit:.42,lamp:10,env:2.3,storm:1,night:1,zen:0x15161e,warm:0,amb:0x282a34,ambk:1},
  fogday:{az:205,el:58,sun:0xe4e8ea,power:1.1,hemi:.35,fog:0xbfc6ca,dens:.0085,exp:.92,lit:.22,lamp:6,env:1.3,storm:1,zen:0xb7bfc4,warm:0,amb:0xbfc6ca,ambk:1},
  fogsunset:{az:262,el:48,sun:0xd2b6a2,power:.4,hemi:.35,fog:0x8b7d78,dens:.0080,exp:1.25,lit:.40,lamp:10,env:1.15,storm:1,zen:0x7a7074,warm:.4,amb:0x8b7d78,ambk:1},
  fognight:{az:262,el:50,sun:0x9aa6c4,power:.5,hemi:.3,fog:0x3f3c42,dens:.0072,exp:1.4,lit:.42,lamp:11,env:2.1,storm:1,night:1,zen:0x2f2e36,warm:0,amb:0x2c2c36,ambk:1},
  lightday:{az:205,el:60,sun:0xcfd8df,power:1.5,hemi:.35,fog:0x9da7ae,dens:.00062,exp:.94,lit:.18,lamp:4,env:1.2,storm:1,zen:0x646e78,warm:0,amb:0x9da7ae,ambk:1},
  lightsunset:{az:262,el:52,sun:0xb8b4b8,power:.9,hemi:.35,fog:0x6a6a70,dens:.00072,exp:1.55,lit:.32,lamp:9,env:1.8,storm:1,zen:0x30353e,warm:.6,amb:0x6a6a70,ambk:1},
  lightnight:{az:262,el:56,sun:0x8c9cc0,power:.24,hemi:.3,fog:0x38353c,dens:.00065,exp:1.5,lit:.42,lamp:10,env:1.45,storm:1,night:1,zen:0x101219,warm:0,amb:0x22242d,ambk:1},
  // morning, three quarters of an hour after sunrise, after the user's own film of the Longfellow at that hour: cream around the sun, then peach, rose and lilac all the way round,
  // roofs still in blue shade, walls that face the harbour glowing, haze, and mist on the water (js/air.js)
  morning:{az:112,el:7.5,sun:0xffa468,power:9.5,hemi:.32,fog:0xa29fc4,dens:.00012,exp:.64,lit:.16,lamp:2.2,env:1.25,dawn:1,glow:0xffbd92,glowk:1.45,mist:[.0060,.24],amb:0x9a98bc,ambk:1.5},
  beaconmorning:{az:118,el:9.5,sun:0xffaa70,power:9.6,hemi:.32,fog:0xa29fc4,dens:.00034,exp:.60,lit:.14,lamp:2.2,env:1.7,dawn:1,glow:0xffc198,glowk:1.6,mist:[.0042,.30],amb:0xa09dba,ambk:1.9},
  dusk:{az:285,el:.6,sun:0xff8a5a,power:.8,hemi:.7,fog:0x4a4560,dens:.0002,exp:1.0,lit:.42,ray:2.8,mie:.004,cov:.4,lamp:9,env:1},
};
// a grey morning is a grey day with the lamps still on
for(const w of['storm','snow','cloud','fog','light']){const d=TIMES[w+'day'];TIMES[w+'morning']={...d,az:112,el:42,sun:0xdcd8d2,power:d.power*.8,exp:d.exp*1.12,lit:Math.min(.4,d.lit*1.3),lamp:d.lamp+2.5}}
// and behind the cloud there is still a sunrise: a warm seam low in the east
Object.assign(TIMES.cloudmorning,{fog:0xb0a6ae,zen:0x6e7488,warm:1.5,amb:0xb0a8b2,sun:0xe6cfc4});Object.assign(TIMES.fogmorning,{fog:0xcbbcb8,zen:0xb4aeb8,warm:.8,amb:0xc6bcbc,sun:0xf0d2c0});Object.assign(TIMES.lightmorning,{fog:0x9c979f,zen:0x5c6272,warm:.9,amb:0x9c989f});Object.assign(TIMES.snowmorning,{fog:0xc6c2cc,zen:0xa4a6b6,warm:.5,amb:0xc6c2cc});
// the storm sky: ragged low cloud racing over a dark overcast, fading into the rain at the horizon
const DOME=()=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:{value:0},hor:{value:new T.Color()},zen:{value:new T.Color()},sun:{value:new T.Vector3()},disc:{value:1},eve:{value:0},warm:{value:0},star:{value:0},thick:{value:0},flash:WX.flash,wind:SKYW},
  vertexShader:'varying vec3 vD;void main(){vD=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vD+cameraPosition,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader:`varying vec3 vD;uniform float time,warm,flash,star;uniform vec3 hor,zen,sun;uniform vec2 wind;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}uniform float thick;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
  // a clear night: thin cloud lit from below, stars that grow fewer near the bright horizon, and the moon
  vec3 clearNight(vec3 d){float y=max(d.y,0.);vec3 k=mix(zen,hor*1.15,exp(-y*5.5));vec2 p=d.xz/(y+.22)+wind*time*.004;float c=smoothstep(.50,.80,fb(p*1.1+fb(p*.6)));vec3 m=normalize(sun);float a=dot(d,m);
   vec3 q=d*150.,i=floor(q),f=fract(q)-.5;float r=h(i.xy+i.z*17.3),s=step(.986,r)*smoothstep(.34,.0,length(f-(vec3(h(i.yz),h(i.zx),h(i.xy+3.))-.5)*.5));k+=vec3(.80,.88,1.)*s*(.35+1.5*fract(r*917.))*smoothstep(.08,.40,y)*(1.-c)*(.85+.15*sin(time*3.+r*900.));
   k+=vec3(.55,.66,.95)*(.055*pow(max(a,0.),60.)+.018*pow(max(a,0.),8.))*(1.+1.4*c);k=mix(k,hor*.62+vec3(.012,.013,.018),c*.42*smoothstep(.0,.2,y));
   vec3 u=normalize(cross(vec3(0.,1.,0.),m)),v=cross(m,u);vec2 e=vec2(dot(d,u),dot(d,v))/.0125;float R=length(e),disc=smoothstep(1.03,.95,R)*step(0.,a);k+=vec3(1.,.97,.88)*disc*(1.45-.75*smoothstep(.42,.62,n(e*1.7+4.))-.2*n(e*5.))*(1.-.65*c);return k;}
  // sunrise. S: the sky on the side of the sun, A: opposite it, where the shadow of the earth is still going down under a band of rose
  uniform float disc,eve;vec3 dawn(vec3 d){float y=max(d.y,0.);vec3 m=normalize(sun);float a=max(dot(d,m),0.),e=dot(normalize(d.xz+vec2(1e-5)),normalize(m.xz))*.5+.5,w=smoothstep(.10,.97,e);
   vec3 S=mix(vec3(2.30,.92,.42),vec3(2.10,1.34,.74),smoothstep(.0,.09,y));S=mix(S,vec3(1.16,.88,.86),smoothstep(.09,.22,y));S=mix(S,vec3(.36,.62,1.10),smoothstep(.16,.42,y));
   vec3 A=mix(vec3(.38,.44,.74),vec3(1.12,.54,.66),smoothstep(.0,.10,y));A=mix(A,vec3(.68,.60,.96),smoothstep(.09,.22,y));A=mix(A,vec3(.25,.50,1.04),smoothstep(.17,.44,y));
   // the evening: deep orange low in the west, red under it, and a blue that is already going dark on the other side
   if(eve>.5){S=mix(vec3(2.10,.46,.13),vec3(2.45,.92,.27),smoothstep(.0,.07,y));S=mix(S,vec3(1.50,.78,.48),smoothstep(.08,.20,y));S=mix(S,vec3(.42,.50,.78),smoothstep(.18,.46,y));A=mix(vec3(.25,.29,.50),vec3(.74,.40,.50),smoothstep(.0,.10,y));A=mix(A,vec3(.42,.42,.74),smoothstep(.09,.24,y));A=mix(A,vec3(.16,.32,.74),smoothstep(.19,.48,y));}
   // or the pink one (the user's photo of 0779): a sky of blue and lavender, and every cloud on fire in rose and magenta
   if(eve>1.5){S=mix(vec3(1.60,.62,.40),vec3(1.15,.60,.62),smoothstep(.0,.07,y));S=mix(S,vec3(.50,.50,.80),smoothstep(.05,.16,y));S=mix(S,vec3(.22,.38,.72),smoothstep(.15,.40,y));A=mix(vec3(.26,.31,.55),vec3(.62,.38,.60),smoothstep(.0,.09,y));A=mix(A,vec3(.32,.42,.76),smoothstep(.08,.20,y));A=mix(A,vec3(.15,.30,.66),smoothstep(.18,.46,y));}
   vec3 k=mix(A,S,w);k=mix(k,mix(vec3(.14,.34,.84),vec3(.10,.23,.60),min(eve,1.)),smoothstep(.40,1.,y));
   // high thin cloud in long combed streaks, lit from underneath
   vec2 p=d.xz/(y+.15)+wind*time*.0015,q=vec2(dot(p,vec2(.86,.51))*.30,dot(p,vec2(-.51,.86)));float f=fb(q*1.7+vec2(fb(q*.8)*1.5,0.)),c=smoothstep(eve>1.5?.34:.42,eve>1.5?.60:.70,f)*smoothstep(.05,.22,y)*(1.-.45*smoothstep(.6,1.,y)),g=fb(q*vec2(3.,9.)+5.);c*=.55+.75*g;
   vec3 L=mix(vec3(1.42,.66,.74),mix(vec3(1.26,.62,.52),vec3(2.5,1.15,.66),smoothstep(.35,.9,g)),w);L=mix(L,vec3(1.75,1.18,1.16),smoothstep(.16,.45,y));L=mix(L,vec3(1.30,1.16,1.30),smoothstep(.5,.95,y));if(eve>.5)L=mix(vec3(.84,.44,.50),mix(vec3(.95,.34,.26),vec3(2.75,.92,.30),smoothstep(.35,.9,g)),w)*mix(1.,.72,smoothstep(.3,.9,y));if(eve>1.5)L=mix(vec3(1.00,.30,.52),mix(vec3(1.25,.20,.42),vec3(2.10,.50,.56),smoothstep(.35,.9,g)),w*.8+.2);k=mix(k,L,clamp(c,0.,1.)*.88);
   // long low bars near the horizon: dark on top, burning along the lower edge near the sun
   vec2 n=normalize(d.xz+vec2(1e-5));float b=fb(vec2(dot(n,vec2(.8,.6))*2.3+wind.x*time*.0004,y*21.+fb(n*3.)*1.2)),r=smoothstep(.50,.66,b)*smoothstep(.025,.06,y)*smoothstep(.27,.12,y);
   float u=smoothstep(.50,.56,b)-smoothstep(.56,.70,b);k=mix(k,mix(vec3(.60,.54,.80),vec3(1.30,.84,.82),w),r*.72);k+=vec3(1.9,.72,.34)*u*r*w*.8;
   k+=vec3(1.,.60,.30)*(.55*pow(a,14.)+1.6*pow(a,140.))*(1.-.35*r);k+=mix(vec3(16.,12.,7.6),vec3(15.,6.4,1.5),min(eve,1.))*disc*smoothstep(mix(.99982,.99970,min(eve,1.)),mix(.99990,.99978,min(eve,1.)),a)*(1.-.6*r);return k;}
  void main(){vec3 d=normalize(vD);if(star>1.5){gl_FragColor=vec4(dawn(d),1.);return;}if(star>.5){gl_FragColor=vec4(clearNight(d),1.);return;}float y=max(d.y,0.);vec2 p=d.xz/(y+.16),w=wind*time;float a=fb(p*.55+w*.010),b=fb(p*1.5+vec2(a*1.8)+w*.030),c=fb(p*2.6+vec2(b*1.4)-w*-.055);
   vec3 k=mix(hor,zen,smoothstep(.0,.55,y));k*=.55+.95*b;k=mix(k,zen*.55,smoothstep(.50,.74,c)*.75*smoothstep(.02,.20,y));k+=hor*.55*smoothstep(.56,.75,a*.6+b*.45)*(1.-smoothstep(.2,.8,y));
   float az=max(0.,dot(normalize(d.xz),normalize(sun.xz)));k+=vec3(1.,.46,.17)*warm*.42*pow(az,5.)*exp(-pow((y-.085)/.045,2.))*(.4+.9*b);k=mix(hor,k,smoothstep(-.01,.13,y));k+=vec3(.75,.82,1.)*flash*(.25+1.1*b*b)*(.4+.6*smoothstep(.0,.3,y));k=mix(k,mix(hor,zen,smoothstep(.1,.9,y))*(.97+.06*a),thick);gl_FragColor=vec4(k,1.);}`}));m.frustumCulled=false;return m};
const WX={flash:{value:0}};
// Some evenings are orange and some are pink. Every visit has its own, and over the Blue Line it is mostly the pink one. &pink=1 or 0 in the address decides it for a test
const ROSE={eve:2,sun:0xff9078,fog:0xa488a4,glow:0xff9c8c,glowk:1.15,amb:0x94849c},PINK=(q=>q!=null?q!='0':Math.random()<(/blue/.test(location.pathname)?.75:.35))(new URLSearchParams(location.search).get('pink'));
export class Env{
  constructor(renderer,scene,U){this.r=renderer;this.scene=scene;this.U=U;this.sky=new Sky();{const m=this.sky.material;m.uniforms.cap={value:1e9};if(ULTRA.boot){this.clouds=new Clouds(renderer,FullScreenQuad);Object.assign(m.uniforms,this.clouds.out)}m.fragmentShader=(ULTRA.boot?'uniform sampler2D cl0,cl1;uniform float clk,clon;\n':'')+'uniform float cap;\n'+m.fragmentShader.replace('gl_FragColor = vec4( texColor, 1.0 );','{float m=max(texColor.r,max(texColor.g,texColor.b));if(m>cap)texColor*=(cap+(m-cap)*.11)/m;}'+(ULTRA.boot?'if(clon>.5&&direction.y>0.){vec2 q=vec2(atan(direction.z,direction.x)/6.2831853+.5,sqrt(direction.y));vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 e=q+(vec2(float(i&1),float(i>>1))-.5)*vec2(1.5/3072.,1.5/576.);c+=mix(textureLod(cl0,e,0.),textureLod(cl1,e,0.),clk)*.25;}texColor=texColor*c.a+c.rgb;}':'')+'gl_FragColor = vec4( texColor, 1.0 );')}this.sky.scale.setScalar(16000);scene.add(this.sky);this.clear=this.sky;this.dome=DOME();this.dome.scale.setScalar(16000);this.storm=0;
    this.sun=new T.DirectionalLight(0xffffff,1);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(4096,4096);s.bias=-.00025;s.normalBias=.035;s.radius=2.2;const c=s.camera;c.near=1;c.far=900;this.range=95;scene.add(this.sun,this.sun.target);
    scene.fog=new T.FogExp2(0,0);this.pm=new T.PMREMGenerator(renderer)}
  set(name){this.name=name;const t=this.t=TIMES[name].eve&&PINK?{...TIMES[name],...ROSE}:TIMES[name],ours=t.storm||t.night||t.dawn||t.eve,next=ours?this.dome:this.clear;this.storm=t.storm||0;if(next!=this.sky){this.sky.parent.add(next);this.sky.removeFromParent();next.visible=this.sky.visible;this.sky=next}this.night=t.night||0;const u=ours?this.clear.material.uniforms:this.sky.material.uniforms,d=this.dir=new T.Vector3().setFromSphericalCoords(1,(90-t.el)*Math.PI/180,Math.PI-t.az*Math.PI/180);
    airs(t,d);dewy(/morning$/.test(name));early(/morning$/.test(name));if(ours){const q=this.dome.material.uniforms;q.star.value=t.dawn||t.eve?2:t.star||0;q.eve.value=t.eve||0;q.thick.value=t.dens>.003?.93:0;q.hor.value.set(t.fog);q.zen.value.set(t.zen||0);q.sun.value.set(d.x,t.star||t.dawn||t.eve?d.y:0,d.z);q.warm.value=t.warm||0}else{u.cap.value=t.cap||1e9;u.rayleigh.value=t.ray;u.mieCoefficient.value=t.mie;u.mieDirectionalG.value=.8;u.sunPosition.value.copy(d);u.cloudCoverage.value=t.cov;u.cloudDensity.value=t.cd||.42;u.cloudScale.value=t.cs||.00017;u.time.value=40;if(this.clouds)this.cloudy(ULTRA.on)}
    this.sun.color.set(t.sun);this.sun.intensity=t.power;this.scene.fog.color.set(t.fog);this.scene.fog.density=t.dens;
    const es=new T.Scene();u.showSunDisc.value=0;this.dome.material.uniforms.disc.value=0;const p=this.sky.parent;es.add(this.sky);const g=new T.Mesh(new T.CircleGeometry(7000,48),new T.MeshBasicMaterial({color:new T.Color(t.fog).multiplyScalar(.35)}));g.rotation.x=-1.5708;const v=new T.Mesh(new T.SphereGeometry(5000,24,12),new T.MeshBasicMaterial({color:new T.Color(t.amb??0x8a7f78).multiplyScalar(t.ambk??1.6),transparent:true,opacity:.55,side:T.BackSide,depthWrite:false}));es.add(v);g.position.y=-120;es.add(g);
    if(this.rt)this.rt.dispose();this.rt=this.pm.fromScene(es,.01,1,20000);this.scene.environment=this.rt.texture;this.scene.environmentIntensity=t.env;p.add(this.sky);u.showSunDisc.value=this.dome.material.uniforms.disc.value=1;
    this.U.lit.value=t.lit;if(this.U.lampMat)this.U.lampMat.emissiveIntensity=t.lamp;this.U.sun=d;return t}
  // the clouds with a volume take the place of the flat ones
  cloudy(on){const t=this.t,u=this.clear.material.uniforms,c=this.clouds;if(!c||!t||t.storm||t.night||t.dawn||t.eve)return;u.cloudCoverage.value=on?0:t.cov;c.out.clon.value=on?1:0;if(on)c.set(t,this.dir)}
  focus(x,y,z,range=this.range){if(this.hold)return;if(ULTRA.on)range*=1.9;this.sun.shadow.radius=ULTRA.on&&ULTRA.boot?100+this.sun.shadow.mapSize.x/(2*range):2.2;this.sun.shadow.normalBias=ULTRA.on?.075:.035;const c=this.sun.shadow.camera;if(c.right!==range){c.left=c.bottom=-range;c.right=c.top=range;c.updateProjectionMatrix()}
    const q=range*2/this.sun.shadow.mapSize.x;this.sun.target.position.set(Math.round(x/q)*q,y,Math.round(z/q)*q);this.sun.position.copy(this.sun.target.position).addScaledVector(this.dir,420);this.sun.target.updateMatrixWorld()}
}
const Grade={uniforms:{tDiffuse:{value:null},t:{value:0},vig:{value:.32},grain:{value:.018},asp:{value:1},ul:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float t,vig,grain,asp,ul;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec3 c=texture2D(tDiffuse,u).rgb;if(ul>0.){/* Ultra: everything a touch crisper, darks a touch deeper */vec2 e=1.6/vec2(textureSize(tDiffuse,0));vec3 b=(texture2D(tDiffuse,u+e).rgb+texture2D(tDiffuse,u-e).rgb+texture2D(tDiffuse,u+vec2(e.x,-e.y)).rgb+texture2D(tDiffuse,u-vec2(e.x,-e.y)).rgb)*.25;c=clamp(c+clamp((c-b)*.55,-.07,.07),0.,1.);c=mix(c,c*c*(3.-2.*c),.16);}float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.07);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.985,1.,1.025),vec3(1.02,1.,.975),smoothstep(.1,.8,l));
 vec2 q=(u-.5)*vec2(1.,.85);c*=1.-vig*smoothstep(.25,.95,dot(q,q)*2.6);c+=(h(u+fract(t))-.5)*grain;gl_FragColor=vec4(c,1.);}`};
// one broken dot (not a number) would be spread over the whole picture by the glow, as a black flash: it takes its neighbour's colour instead
const Clamp={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform highp sampler2D tDiffuse;varying vec2 u;bool bad(vec3 c){uvec3 b=floatBitsToUint(c)&0x7f800000u;return any(equal(b,uvec3(0x7f800000u)));}void main(){highp vec3 c=texture2D(tDiffuse,u).rgb;if(bad(c)){vec2 e=2.5/vec2(textureSize(tDiffuse,0));c=texture2D(tDiffuse,u+vec2(e.x,0.)).rgb;if(bad(c))c=texture2D(tDiffuse,u-vec2(e.x,0.)).rgb;if(bad(c))c=texture2D(tDiffuse,u+vec2(0.,e.y)).rgb;if(bad(c))c=vec3(.02);}c=max(c,vec3(0.));float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(m>5.?c*(5.+min(m-5.,400.)*.012)/m:c,1.);}'};
// Ultra only: the sun in the air, then motion blur. Both go on top of the picture before the windshield does
class Air extends Pass{
  constructor(){super();this.needsSwap=false;this.enabled=false;const o={type:T.HalfFloatType,depthBuffer:false},rt=()=>new T.WebGLRenderTarget(4,4,o),v=value=>({value}),V=()=>new T.Vector2(),vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',m=(f,u,x={})=>new FullScreenQuad(new T.ShaderMaterial({vertexShader:vs,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,...x}));this.a=rt();this.b=rt();this.m=rt();
    const base=()=>({d:v(null),t:v(null),px:v(V()),pr:v(V()),nf:v(V()),cw:v(new T.Matrix4())});this.be=m(BEAMS,{...base(),sm:v(null),S:v(new T.Matrix4()),sun:v(new T.Vector3()),col:v(new T.Color()),R:v(180),den:v(.003),gy:v(0),tm:v(0)});this.du=m(DUST,{...base(),lp:v(new T.Vector3()),ld:v(new T.Vector3()),col:v(new T.Color()),den:v(.0035),tm:v(0)});this.mo=m(MOVE,{...base(),pv:v(new T.Matrix4()),k:v(.5),near:v(3.4)});
    this.bl=m('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,u);vec3 s=vec3(0.);float w=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec4 q=texture2D(t,u+vec2(i,j)*px);float k=exp(-abs(q.a-c.a)/(.06*c.a+.05)-float(i*i+j*j)*.10);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}',{t:v(this.a.texture),px:v(V())});
    this.put=m('varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,0.);}',{t:v(null)},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquation:T.AddEquation,transparent:true});this.back=m('varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}',{t:v(this.m.texture)});this.pv=new T.Matrix4();this.V=new T.Vector3();this.last=null;this.time=0;this.den=null}
  setSize(w,h){const W=Math.max(4,w>>1),H=Math.max(4,h>>1);this.a.setSize(W,H);this.b.setSize(W,H);this.m.setSize(w,h);this.bl.material.uniforms.px.value.set(1/W,1/H)}
  render(r,write,read){const c=this.cam,env=this.env;if(!c||!env||!read.depthTexture)return;const ac=r.autoClear,e=c.projectionMatrix.elements,fill=q=>{const u=q.material.uniforms;u.d.value=read.depthTexture;u.t.value=read.texture;u.nf.value.set(c.near,c.far);u.pr.value.set(1/e[0],1/e[5]);u.cw.value.copy(c.matrixWorld);return u},on=q=>{r.autoClear=false;r.setRenderTarget(read);q.render(r);r.autoClear=ac},sh=env.sun.shadow;
    const lay=()=>{r.setRenderTarget(this.b);this.bl.render(r);this.put.material.uniforms.t.value=this.b.texture;on(this.put)},hl=LAMP.h;
    if(hl&&hl.visible&&hl.intensity>1.5){const u=fill(this.du);u.lp.value.copy(hl.position);u.ld.value.copy(hl.target.position).sub(hl.position).normalize();u.col.value.copy(hl.color).multiplyScalar(1.25*Math.pow(hl.intensity,.35));u.tm.value=this.time;r.setRenderTarget(this.a);this.du.render(r);lay()}
    else if(env.sun.castShadow&&env.sun.visible&&env.sun.intensity>.02&&sh.map?.depthTexture){const u=fill(this.be);u.sm.value=sh.map.depthTexture;u.S.value.copy(sh.matrix);u.sun.value.copy(env.dir);u.col.value.copy(env.sun.color).multiplyScalar(env.sun.intensity);u.R.value=sh.camera.right*1.25;u.den.value=this.den??haze(env.t,env.name);u.gy.value=env.sun.target.position.y;u.tm.value=this.time;
      r.setRenderTarget(this.a);this.be.render(r);lay()}
    this.V.setFromMatrixPosition(c.matrixWorld);const moved=this.last?this.V.distanceTo(this.last):1e9;if(ULTRA.blur&&moved>.03&&moved<2){const u=fill(this.mo);u.pv.value.copy(this.pv);u.k.value=Math.min(1,.5*.0167/Math.max(.004,this.dt||.0167));r.setRenderTarget(this.m);this.mo.render(r);on(this.back)}
    (this.last??=new T.Vector3()).copy(this.V);this.pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}
  free(){for(const t of[this.a,this.b,this.m])t.setSize(4,4)}
}
export class Post{
  constructor(r,scene,cam,glass){this.glass=glass;const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});this.c=new EffectComposer(r,rt);/* the scene is always drawn into the second one: only that is smoothed and keeps its depth, for the contact shadows. The first only ever takes finished pictures */{const a=this.c.renderTarget1,b=this.c.renderTarget2;b.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);a.samples=0;a.depthBuffer=false}this.ao=new Contact();this.shine=new Shine();this.rp=new RenderPass(scene,cam);this.bloom=new UnrealBloomPass(new T.Vector2(4,4),.22,.55,1.6);this.grade=new ShaderPass(Grade);
    this.air=new Air();for(const p of[this.rp,this.ao,this.shine,this.air,...(glass?[glass]:[]),new ShaderPass(Clamp),this.bloom,new OutputPass(),this.grade])this.c.addPass(p)}
  // the extra steps of Ultra, on or off
  ultra(on,env){const a=this.air;a.env=env;if(env.clouds&&env.clouds.out.clon.value!=(on?1:0))env.cloudy(on);this.shine.ultra=on;this.grade.uniforms.ul.value=on?1:0;if(a.enabled==on)return;a.enabled=on;const t=this.c.renderTarget2;on?a.setSize(t.width,t.height):a.free()}
  size(w,h,pr){this.c.setPixelRatio(pr);this.c.setSize(w,h)}
  render(cam,time){this.rp.camera=this.ao.cam=this.shine.cam=this.air.cam=cam;if(this.air.enabled){this.air.dt=Math.min(.1,Math.max(0,time-this.air.time));this.air.time=time;const E=this.air.env;if(E?.clouds?.out.clon.value&&!E.t.night&&E.sky.visible)E.clouds.tick(time)}this.grade.uniforms.t.value=time%1;this.grade.uniforms.vig.value=AIR.on?.13:.32;this.c.readBuffer=this.c.renderTarget2;this.c.writeBuffer=this.c.renderTarget1;this.c.render()}
}
