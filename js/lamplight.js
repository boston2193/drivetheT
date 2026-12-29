import*as T from'three';
// The light of the street lamps, on the ground and on everything standing around them: house fronts, trees, cars, people, fences, the towers of the Longfellow.
// (It used to be flat discs of light laid on the ground. They cut through every slope and hid under platforms; the user's photo of 29 Dec.)
// A few hundred real lamps would be far too slow, so they are painted once into a small map seen from above, and every material reads its own spot in it.
// One texel: how much lamp light, how high the ground is, light from shop windows (it also falls on the ground), floodlight (reaches far up).
const N=1024,half=T.DataUtils.toHalfFloat,D=new Uint16Array(N*N*4),MAP=new T.DataTexture(D,N,N,T.RGBAFormat,T.HalfFloatType);MAP.magFilter=MAP.minFilter=T.LinearFilter;MAP.clone=()=>MAP;MAP.needsUpdate=true;
class Live4 extends T.Vector4{clone(){return this}}
const AREA=new Live4(0,0,1,1)/* corner x and z, one over the size */,POW=new Live4(0,0,0,0)/* lamps, shops, floodlight, the lights under the arches */;
for(const k of['standard','physical'])Object.assign(T.ShaderLib[k].uniforms,{uLmap:{value:MAP},uLarea:{value:AREA},uLpow:{value:POW}});
T.ShaderChunk.emissivemap_pars_fragment+=`
#ifdef STANDARD
#ifdef ARCHLIT
varying float vLit;
#endif
uniform highp sampler2D uLmap;uniform highp vec4 uLarea;uniform vec4 uLpow;
#endif
`;
T.ShaderChunk.emissivemap_fragment+=`
#ifdef STANDARD
if(uLpow.x>0.){highp vec3 lP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;highp vec2 lU=(lP.xz-uLarea.xy)*uLarea.zw;
 if(lU.x>0.&&lU.y>0.&&lU.x<1.&&lU.y<1.){vec4 lM=texture2D(uLmap,lU);float a=lP.y-lM.g,up=dot(normal,vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y)),in_=smoothstep(-2.5,-1.,a)*mix(smoothstep(-.8,-.1,up),1.,smoothstep(.2,1.4,a))/* the lamps stand on the deck: nothing of theirs gets under it */,nr=smoothstep(1.6,4.5,length(vViewPosition));
  float h=max(0.,a-4.2)/3.6,flr=smoothstep(.45,.9,up),q=mix(lM.r*.72,lM.r*lM.r*1.15,flr)*exp(-h*h)*uLpow.x,s=lM.b*exp(-max(0.,a-.8)*.42)*(.75+.25*up)*uLpow.y,f=lM.a*exp(-max(0.,a-1.)*.075)*(1.-.75*max(0.,up))*uLpow.z;
  totalEmissiveRadiance+=diffuseColor.rgb*(1.-metalnessFactor*.6)*in_*nr*(q*vec3(1.,.76,.50)+s*vec3(1.,.80,.55)+f*vec3(1.,.86,.64));}
 #ifdef ARCHLIT
 // the coloured lights at the foot of every arch: js/archlight.js worked out how much of them reaches this spot
 vec3 lC=diffuseColor.rgb;diffuseColor.rgb*=1.-.75*step(.001,uLpow.w)*smoothstep(-.1,-.6,dot(normal,vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y)));/* after dark there is nothing else to light the underside */
 {float k=min(vLit,9.);totalEmissiveRadiance+=uLpow.w*(vec3(.03,.27,1.)*k*(.05+lC*3.4)+vec3(.30,.75,1.)*k*k*.10);}
 #endif
}
#endif
`;
// lamps, shops, floods: [x, y, z, strength]; ground(x,z,y,lamp) = how high the ground is there (null: leave it out). win: on a long line only a square this wide, that moves along with lampSee
let cur=null,main=null,used=[];
// keep: only make the set of lamps, for lampUse to switch to later (null: back to the main one)
export function lampUse(set){cur=set||main;if(cur){cur.x=cur.z=1e9;show(cur)}}
export function lampMap(lamps,ground,{shops=[],floods=[],reach=8.5,win=0,keep=false}={}){const all=[];for(const[L,c,sg]of[[lamps,0,reach],[shops,2,3.6],[floods,3,7]])for(const p of L){const h=ground(p[0],p[2],p[1],p);if(h!=null)all.push([p[0],p[2],h,c,p[3]??1,c==3?p[4]??sg:sg])}
  const set={all,win,x:1e9,z:1e9};if(keep)return set;main=cur=set;show(set);return set}
function show({all,win}){if(win)return;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of all){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}paint(x0-45,z0-45,x1-x0+90,z1-z0+90)}
export function lampSee(x,z){if(!cur?.win||Math.max(Math.abs(x-cur.x),Math.abs(z-cur.z))<cur.win*.22)return;cur.x=x;cur.z=z;paint(x-cur.win/2,z-cur.win/2,cur.win,cur.win)}
const F=new Float32Array(N*N*4),wt=new Float32Array(N*N);
function paint(x0,z0,W,H){for(const k of used){wt[k]=0;for(let c=k*4;c<k*4+4;c++)F[c]=D[c]=0}used=[];
  for(const[x,z,h,c,s,sg]of cur.all){const R=sg*3.2,u=(x-x0)/W*N,v=(z-z0)/H*N,ru=R/W*N,rv=R/H*N;if(u<-ru||v<-rv||u>N+ru||v>N+rv)continue;for(let j=Math.max(0,Math.floor(v-rv));j<=Math.min(N-1,v+rv);j++)for(let i=Math.max(0,Math.floor(u-ru));i<=Math.min(N-1,u+ru);i++){const dx=(i+.5-u)*W/N,dz=(j+.5-v)*H/N,e=Math.exp(-(dx*dx+dz*dz)/(2*sg*sg));if(e<.006)continue;const k=j*N+i,g=e*e+1e-5;if(!wt[k])used.push(k);F[k*4+c]+=s*(e-.006);F[k*4+1]+=h*g;wt[k]+=g}}
  for(const k of used){D[k*4]=half(1.15*(1-Math.exp(-F[k*4]/1.05)));D[k*4+1]=half(F[k*4+1]/wt[k]);D[k*4+2]=half(Math.min(1.6,F[k*4+2]));D[k*4+3]=half(Math.min(1.5,F[k*4+3]))}
  // the height carries on a little past the light, or the edge would blend toward zero
  for(const k of used.slice())for(const d of[1,-1,N,-N]){const q=k+d;if(q<0||q>=N*N||wt[q])continue;D[q*4+1]=D[k*4+1];wt[q]=1;used.push(q)}
  AREA.set(x0,z0,1/W,1/H);MAP.needsUpdate=true}
// the same for the corner points of the steel and the stone they shine on
T.ShaderChunk.color_pars_vertex+=`
#ifdef ARCHLIT
attribute float aLit;varying float vLit;
#endif
`;T.ShaderChunk.color_vertex+=`
#ifdef ARCHLIT
vLit=aLit;
#endif
`;
export const power=POW;
export const lampPower=(lamps=0,shops=0,flood=0,arch=0)=>POW.set(lamps,shops,flood,arch);
