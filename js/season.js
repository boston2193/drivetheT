import*as T from'three';
// The time of year, on every line. '' is the game as it always was. One live number per season tints whatever grows, so changing it never rebuilds a material.
// Leaves carry LEAFS (every tree its own colour in the fall, some in flower in spring), grass and earth TURF. Bare twigs in winter are the ones the snow uses (js/snow.js).
class Live extends T.Vector4{clone(){return this}}
export const SEASONS=[['spring','Spring'],['summer','Summer'],['fall','Fall'],['winter','Winter']];
export const NOW=new Live(0,0,0,0);export const SEASON={v:'',get bare(){return this.v=='winter'},tell:[]};
// own: what the player picked under More. With Live Boston on and nothing picked, it is the season outside (the user, 31 Dec)
let own='',out='';const ok=v=>SEASONS.some(q=>q[0]==v)?v:'';
export const setSeason=v=>{own=ok(v);turnTo(own||out)},liveSeason=on=>{out=on?seasonNow():'';turnTo(own||out);return out};
// by what the trees in Boston look like, not by the calendar: bare from late November until the second week of April
export const seasonNow=(d=new Date())=>{const[m,a]=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'numeric',day:'numeric'}).format(d).split('/').map(Number),q=m*100+a;return q<412||q>=1124?'winter':q<605?'spring':q<924?'summer':'fall'};
function turnTo(v){if(v==SEASON.v)return;SEASON.v=v;NOW.set(+(v=='spring'),+(v=='summer'),+(v=='fall'),+(v=='winter'));for(const f of SEASON.tell)f()}
if(typeof location!='undefined'){const q=new URLSearchParams(location.search);if(q.has('live'))liveSeason(true);setSeason(q.get('season')||'')}
for(const k of['standard','physical'])T.ShaderLib[k].uniforms.uSeason={value:NOW};
T.ShaderChunk.normal_pars_vertex+=`
#ifdef LEAFS
varying float vTree;
#endif
`;
T.ShaderChunk.begin_vertex+=`
#ifdef LEAFS
#ifdef USE_INSTANCING
{vec3 q=fract(floor(instanceMatrix[3].xzx*3.)*.1031);q+=dot(q,q.yzx+33.33);vTree=fract((q.x+q.y)*q.z);}
#else
vTree=.3;
#endif
#endif
`;
T.ShaderChunk.normal_pars_fragment+=`
uniform vec4 uSeason;
#ifdef LEAFS
varying float vTree;
#endif
#ifdef TURF
float seH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float seN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seH(i),seH(i+vec2(1,0)),f.x),mix(seH(i+vec2(0,1)),seH(i+vec2(1,1)),f.x),f.y);}
#endif
`;
const FALL='vec3 fallen(float t){return t<.14?vec3(.86,1.08,.34):t<.40?mix(vec3(1.95,1.30,.20),vec3(2.10,1.10,.14),(t-.14)*3.8):t<.68?mix(vec3(2.10,.92,.13),vec3(1.95,.62,.10),(t-.40)*3.5):t<.88?mix(vec3(1.70,.40,.12),vec3(1.40,.24,.12),(t-.68)*5.):vec3(1.25,.72,.30);}\n';
T.ShaderChunk.normal_pars_fragment+='#if defined(LEAFS)||defined(TURF)\n'+FALL+'#endif\n';
T.ShaderChunk.normal_fragment_maps+=`
#ifdef LEAFS
if(uSeason.x+uSeason.y+uSeason.z>.5&&uSnow.x<.5){float L=dot(diffuseColor.rgb,vec3(.32,.58,.10));bool pine=false;
#ifdef USE_COLOR
pine=vColor.b>vColor.r*1.12;
#endif
 if(!pine){if(uSeason.z>.5){vec3 f=L*fallen(clamp(vTree+(fract(vTree*37.)-.5)*.10*sin(vNormal.x*5.+vNormal.y*3.),0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,f,.90);}
  else if(uSeason.x>.5)diffuseColor.rgb=vTree<.09?L*vec3(2.30,1.62,1.85):vTree<.14?L*vec3(2.35,2.25,2.05):mix(diffuseColor.rgb,L*vec3(1.18,1.52,.40),.75);
  else diffuseColor.rgb*=vec3(.90,1.02,.78);}}
#endif
#ifdef TURF
if(uSeason.x+uSeason.y+uSeason.z+uSeason.w>.5){vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.32,.58,.10)),g=smoothstep(.0,.22,(c.g-max(c.r,c.b))/max(c.g,.004));vec2 p=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;float d=length(vViewPosition),near=1.-smoothstep(16.,48.,d);
 if(uSeason.w>.5)c=mix(c,L*mix(vec3(1.62,1.20,.60),vec3(1.30,1.02,.62),seN(p*.37))*(TURF>.5?1.:.74),max(g*.88,(1.-TURF)*.9));
 else if(uSeason.x>.5){c=mix(c,L*vec3(.92,1.42,.40),g*.8);if(TURF>.5)c=mix(c,vec3(.62,.46,.03),g*(1.-smoothstep(9.,24.,d))*step(.991,seH(floor(p*8.)))*(1.-smoothstep(.18,.30,length(fract(p*8.)-.5)))*step(.45,seN(p*.21)));}
 else if(uSeason.y>.5)c=mix(c,L*vec3(1.46,1.16,.42),g*.62*smoothstep(.42,.72,seN(p*.13)*.7+seN(p*.9)*.3));
 else{c=mix(c,L*vec3(1.22,1.08,.42),g*.55);if(TURF>.5){float w=smoothstep(.35,.85,seN(p*.16+3.)*.65+seN(p*.8)*.35),k=0.;vec3 f=vec3(0.);for(int i=0;i<2;i++){vec2 q=p*(i==0?7.:11.)+float(i)*5.3,b=floor(q);float h=seH(b+17.);vec2 o=fract(q)-.5-(vec2(seH(b+3.),seH(b+9.))-.5)*.5;float a=h*40.;o=mat2(cos(a),-sin(a),sin(a),cos(a))*o;float s=step(h,.05+.55*w)*(1.-smoothstep(.20,.26,length(o*vec2(1.,1.9))));if(s>k){k=s;f=fallen(.12+.88*seH(b+31.))*(.055+.075*seH(b+5.));}}
   c=mix(c,f,k*near);c=mix(c,vec3(.150,.082,.024),(1.-near)*(.10+.34*w)*(.35+.65*g));}}
 diffuseColor.rgb=c;}
#endif
`;
// ground: 1 = leaves can lie on it, 0 = it only changes colour (hedges, weeds)
export const turf=(m,ground=1)=>{m.defines={...m.defines,TURF:ground?'1.':'0.'};return m},leafy=m=>{m.defines={...m.defines,LEAFS:''};return m};
