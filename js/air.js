import*as T from'three';
// The air of an early morning, for every line: haze that glows on the side of the sun and stays cool on the other, and mist that lies low over the river, the grass and the tracks until the day gets going.
// It is part of the ordinary fog, so whatever fades into the distance does it too. The numbers are plain arrays because three.js hands those to every material by reference.
const S=new Float32Array([0,1,0,0]),G=new Float32Array(4),L=new Float32Array([0,.2,0,0]);// S: towards the sun, how much; G: the glow's colour, how thick the mist is; L: how high it starts, how fast it thins out, the clock, how far away it begins
const Z={value:0};/* rain hangs in the air evenly: near towers are already half gone, far ones not quite. That is another curve than fog */
const U={uAirZ:Z,uAirS:{value:S},uAirG:{value:G},uAirL:{value:L}};
Object.assign(T.UniformsLib.fog,U);for(const k in T.ShaderLib)if(T.ShaderLib[k].uniforms?.fogColor)Object.assign(T.ShaderLib[k].uniforms,U);
T.ShaderChunk.fog_pars_vertex=T.ShaderChunk.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;\nvarying vec3 vAir;');
T.ShaderChunk.fog_vertex=T.ShaderChunk.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth = - mvPosition.z;vAir=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;');
T.ShaderChunk.fog_pars_fragment=T.ShaderChunk.fog_pars_fragment.replace('varying float vFogDepth;',`varying float vFogDepth;
varying vec3 vAir;uniform float uAirZ;uniform vec4 uAirS,uAirG,uAirL;
float airH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float airN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(airH(i),airH(i+vec2(1,0)),f.x),mix(airH(i+vec2(0,1)),airH(i+vec2(1,1)),f.x),f.y);}`);
T.ShaderChunk.fog_fragment=T.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`vec3 airC=fogColor;if(uAirZ>0.)fogFactor=max(fogFactor,1.-exp(-uAirZ*max(vFogDepth-12.,0.)));
	if(uAirS.w>0.){float aD=length(vAir);vec3 aV=vAir/max(aD,.001);float aE=dot(normalize(aV.xz+vec2(1e-5)),normalize(uAirS.xz))*.5+.5;airC=mix(fogColor,uAirG.rgb,(.72*smoothstep(.30,1.,aE)+.28*pow(max(dot(aV,uAirS.xyz),0.),10.))*uAirS.w);
	if(uAirG.w>0.){float aB=uAirL.y,aY=aV.y*aB,aL=max(aD-uAirL.w,0.),aX=clamp(-aY*aL,-30.,6.);float aT=abs(aY)<1e-4?aL:(1.-exp(aX))/aY;aT*=uAirG.w*exp(-clamp((cameraPosition.y-uAirL.x)*aB,-1.,20.));
	vec2 aP=(cameraPosition.xz+vAir.xz)*.021+uAirL.z*vec2(.020,.011);aT*=.30+1.40*airN(aP)*(.6+.8*airN(aP*3.1+7.));fogFactor=1.-(1.-fogFactor)*exp(-min(max(aT,0.),2.6));}}
	gl_FragColor.rgb = mix( gl_FragColor.rgb, airC, fogFactor );`);
const C=new T.Color();let thick=0,haze=0,ground=null;export const AIR={on:false};
// a new time of day. t.glow: the haze towards the sun; t.mist: [how thick, how fast it thins out per metre]
export function airs(t,dir){Z.value=haze=t.haze||0;AIR.on=!!t.glow;S[0]=dir.x;S[1]=dir.y;S[2]=dir.z;S[3]=t.glow?1:0;C.set(t.glow||0).multiplyScalar(t.glowk||1);G[0]=C.r;G[1]=C.g;G[2]=C.b;thick=t.mist?.[0]||0;L[1]=t.mist?.[1]||.2;G[3]=thick;ground=null}
// once per picture. out: 1 in the open, 0 deep in a tunnel; y: where the ground is; time in seconds
export function mistAir(out,y,time){Z.value=haze*out*out;if(!AIR.on)return;S[3]=out;G[3]=thick*out*out;ground=ground==null||Math.abs(ground-y)>25?y:ground+(y-ground)*.03;L[0]=ground;L[2]=time;L[3]=7}
