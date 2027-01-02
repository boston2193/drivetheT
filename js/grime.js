import{IN}from'./flip.js';import{strict}from'./realism.js';import * as T from 'three';
import{patch}from './light.js';import{TU,TUBEHEAD,TUBELIGHT,FLK}from'./tubes.js';
import{M,rng}from './geo.js';
import{W,NOISE,STREAK,FRAG,SPLASH,quads,mk}from './rain.js';
// A hundred years of water and brake dust. LEAKS says where water gets in; the walls, floors, stalactites and falling water all follow it.
// at: 'near' / 'far' = down that wall, 'roof' = drips from the ceiling at lat, 'pour' = a sheet of water across your track
export const LEAKS=[
  {s:7476,at:'roof',lat:4.0,k:.55,bucket:1},{s:7497,at:'near',k:.75},{s:7531,at:'roof',lat:-1.2,k:.6},{s:7556,at:'far',k:.8},
  {s:7612,at:'near',k:.9},{s:7655,at:'far',k:1},{s:7752,at:'near',k:.8},{s:7793,at:'far',k:.9},{s:7828,at:'near',k:.7},
  {s:8978,at:'near',k:.9},{s:9014,at:'far',k:1},{s:9163,at:'near',k:1},{s:9218,at:'far',k:.8},{s:9266,at:'roof',lat:-2.1,k:.8},{s:9301,at:'near',k:.7},{s:9431,at:'far',k:1},{s:9473,at:'near',k:.9},{s:9546,at:'roof',lat:-2.2,k:.7},
  {s:9629,at:'roof',lat:4.1,k:.55,bucket:1},
  {s:9803,at:'near',k:.9},{s:9812,at:'far',k:1},{s:9827,at:'roof',lat:3.1,k:1,bucket:1},{s:9841,at:'near',k:1},{s:9853,at:'roof',lat:-1.2,k:.9},{s:9866,at:'far',k:.9},{s:9879,at:'roof',lat:3.0,k:.9},{s:9893,at:'near',k:1},{s:9906,at:'roof',lat:-7.2,k:1,bucket:1},{s:9918,at:'far',k:1},{s:9925,at:'near',k:.8}];// ...and Downtown Crossing is the worst of the lot// Park Street is kept up far better than the rest: one drip
// Cracks that can open into a waterfall in the rain. Their places are drawn at random each time the game loads, and each ride opens a few of them.
{const no=[7788,9030,7776],add=(a,b,n)=>{for(let i=0;i<n;i++){const s=a+(b-a)*(i+.15+.7*Math.random())/n;if(no.every(q=>Math.abs(q-s)>9))LEAKS.push({s,at:'pour',k:.75+.5*Math.random()});else i--}};add(7655,7775,2);add(8985,9460,5)}
const POURS=LEAKS.filter(q=>q.at=='pour');
const S0=7280,S1=9940,NT=6550,TR={value:new T.Vector4(-1e4,0,0,0)},NEWER={value:-1e9}/* up to this metre the tunnel is from the 1980s: gray, whole, only a little damp */,U={trn:TR,newer:NEWER,leak:{value:null},gt:W.t,rainy:W.wet};
let stain;{const d=new Float32Array(NT*4),r=rng(91),putIn=(d,s,c,k,w)=>{for(let i=Math.floor((s-w*3-S0)/(S1-S0)*NT);i<=(s+w*3-S0)/(S1-S0)*NT;i++)if(i>=0&&i<NT){const x=((i+.5)/NT*(S1-S0)+S0-s)/w;d[i*4+c]=Math.min(1,d[i*4+c]+k*Math.exp(-x*x))}},put=(...q)=>putIn(d,...q);
  for(const q of LEAKS){if(q.at=='pour')continue;const k=Math.min(1,q.k);if(q.at=='near'||q.at=='far'){const c=q.at=='near'?0:1;put(q.s,c,k,1.7);put(q.s+2.6,c,k*.6,.8);put(q.s,2,k*.6,1.4);put(q.s,3,k*.45,2.4)}else{put(q.s,2,k,1);put(q.s,3,k,2.2)}}
  for(let s=S0+6;s<S1;s+=7+r()*15){put(s,Math.floor(r()*3),.25+.35*r(),.5+1.1*r())}// smaller old stains in between
  const b=new Uint8Array(d.length);U.leak.value=new T.DataTexture(b,NT,1);U.leak.value.wrapS=T.RepeatWrapping;U.leak.value.minFilter=U.leak.value.magFilter=T.LinearFilter;
  // stains and puddles under the cracks: deep where one runs this ride, faint where it is only dripping
  stain=()=>{const e=d.slice();for(const q of POURS){const k=q.on?Math.min(1,q.k):.4;putIn(e,q.s,2,k,1.5);putIn(e,q.s,3,k,q.on?5:2);putIn(e,q.s,0,.75*k,1.3);putIn(e,q.s,1,.6*k,1.2)}for(let i=0;i<b.length;i++)b[i]=e[i]*255;U.leak.value.needsUpdate=true}}
function shuffle(){const a=[...POURS].sort(()=>Math.random()-.5);POURS.forEach(q=>q.on=false);for(const q of a.slice(0,strict()?0:3))q.on=true;stain()}
shuffle();
// g = metres along the line, metres right of the centre between the tracks, height over the rails
const HEAD=`varying vec3 vG;uniform float newer;uniform sampler2D leak;uniform float gt,rainy;uniform vec4 trn;${NOISE}
vec3 GN;`;
const PRE=`GN=inverseTransformDirection(normalize(vNormal)*faceDirection,viewMatrix);vec4 K=texture2D(leak,vec2((vG.x-${S0}.)/${S1-S0}.,.5));float nt=smoothstep(9590.,9592.,vG.x)*smoothstep(9730.,9728.,vG.x);K=min(K*(1.+.25*rainy),vec4(1.))*mix(1.,.35,nt);float sd=vG.y>0.?K.r:K.g,far=length(vViewPosition),v=vG.z*.8-abs(vG.y)*.35,q0=rn(vec2(vG.x*.33,v*.7+vG.y*.2)),q1=rn(vec2(vG.x*1.9,v*1.6+7.)),up=smoothstep(.75,.97,GN.y),dn=smoothstep(.35,.85,-GN.y),sid=1.-max(up,dn);vec3 C=diffuseColor.rgb;`;
// The lower graphics settings: the same hundred years of dirt with a handful of lookups. Soot in clouds, dark runs down the walls, rust and lime where the water comes in, black at the foot of the wall and on the ceiling (the user, 31 Dec: the tunnels were far too clean there)
const SIMPLE=k=>{const m={mark:.25,clean:.25,gleam:.5,dust:.6,lime:.6,cover:.7,floor:.7,bed:.7,sq:.7}[k]??1;return`vec3 gn=inverseTransformDirection(normalize(vNormal)*faceDirection,viewMatrix);float nt=smoothstep(9590.,9592.,vG.x)*smoothstep(9730.,9728.,vG.x),yg=1.-smoothstep(newer-6.,newer,vG.x),up=smoothstep(.75,.97,gn.y),dn=smoothstep(.35,.85,-gn.y),sid=1.-max(up,dn);vec4 K=texture2D(leak,vec2((vG.x-${S0}.)/${S1-S0}.,.5));
float a=rn(vec2(vG.x*.31,vG.z*.55+vG.y*.5)),b=rn(vec2(vG.x*1.3+vG.y,vG.z*1.1+vG.y*.7+7.)),c=rn(vec2(vG.x*(3.6+3.*dn),vG.z*.30+vG.y*3.)),e=rn(vec2(vG.x*9.5,vG.z*.8+vG.y*6.+3.));float soot=a*.55+b*.45,run=c*.62+e*.38,L=max((vG.y>0.?K.r:K.g)*sid,K.b*dn);
vec3 q=mix(vec3(1.18,1.01,.75),vec3(.47,.42,.40),smoothstep(.32,.70,soot))*(.80+.34*b);q*=1.-.50*smoothstep(.50,.76,run)*sid;q*=mix(1.,.42+.35*b,(1.-smoothstep(.0,1.25,vG.z))*sid);q*=mix(vec3(1.),vec3(.58,.54,.52)*(.7+.6*e),dn*smoothstep(.25,.7,soot));
float ru=smoothstep(.56,.74,c)*smoothstep(.42,.62,a)*sid;q=mix(q,q*vec3(.92,.52,.28),ru*.75);float w=smoothstep(.10,.42,L*1.3-c*.45);q=mix(q,vec3(.34,.27,.20)*(.6+.8*e),w*.8);q=mix(q,vec3(1.35,1.30,1.12),smoothstep(-.05,.10,L-run*.6)*(1.-w)*sid*.55);
q=mix(q,mix(vec3(.80),vec3(1.02),b),yg*.55);diffuseColor.rgb*=mix(vec3(.96),q,${m.toFixed(2)}*(1.-.65*nt));roughnessFactor=clamp(roughnessFactor-.35*w,.05,1.);`+(k=='bore'?`diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.62,.55)*(.7+.6*e),smoothstep(.35,.85,-gn.y))*mix(vec3(.88,.74,.56),vec3(1.),smoothstep(.2,2.5,vG.z));`:'')};
const KIND={
  // concrete: soot, dark runs, rusty runs, white lime where water dried, and a shining wet film where it still runs
  wall:`float yg=1.-smoothstep(newer-6.,newer,vG.x),ok=max(yg,smoothstep(.66,.76,rn(vec2(vG.x/85.,3.5))));vec2 wp=vec2(vG.x,vMapUv.y*5.);float bg=rn(wp*.21+3.),md=rn(wp*.83+5.),fi=rn(wp*3.9),mi=rn(wp*15.),fade=1.-smoothstep(16.,55.,far);float r1=rn(vec2(vG.x*3.1,vG.z*.33)),r2=rn(vec2(vG.x*10.5,vG.z*.62+3.)),run=mix(md*.55+fi*.45,r1*.62+r2*.38,sid);
    // golden where the lamps have baked it, violet-grey where they have not, and never the same from one bay to the next
    float bay=rh(vec2(floor(vG.x/2.5),sign(vG.y)*3.));vec3 kept=C*mix(vec3(1.14,1.02,.86),vec3(1.02,1.01,.98)*(1.-.35*smoothstep(.56,.80,rn(vec2(vG.x*3.1,vG.z*.33)))),yg)*(.90+.24*md)*(.93+.14*fi)*mix(.72,1.,smoothstep(.0,1.1,vG.z));C*=mix(vec3(.84,.80,.86),vec3(1.30,1.04,.68),smoothstep(.28,.72,bg*.55+md*.30+bay*.15));C*=(.70+.70*md*(.55+.9*fi))*(.86+.28*bay);
    C*=1.-.42*smoothstep(.52,.76,run)*mix(.75,1.,sid);C=mix(C,C*vec3(.40,.37,.37),dn*smoothstep(.25,.75,bg*.6+fi*.4)*.6);C=mix(C,vec3(.040,.028,.019)*(.5+fi),(1.-smoothstep(.0,1.3,vG.z))*.52*(.35+md)*sid);
    float near_=smoothstep(1.2,5.5,far);
    // skin that has let go: rough and pebbly underneath, a pale broken edge round it
    float sp=bg*.30+md*.42+fi*.20+mi*.08,hole=smoothstep(.665-.02*(1.-near_),.690+.03*(1.-near_),sp),lip=smoothstep(.635,.665,sp)*(1.-hole);hole*=1.-ok;lip*=1.-ok;vec2 pc=(wp+vec2(md,fi)*.12)*mat2(.8,.6,-.6,.8)*21.,pi_=floor(pc);vec3 ph_=rh3(pi_);vec2 pd_=fract(pc)-.5-.45*(ph_.xy-.5);float peb=(1.-smoothstep(.10+.25*ph_.z,.24+.30*ph_.z,length(pd_*vec2(1.,.8+.5*ph_.x))))*step(.25,ph_.y);peb*=mix(.25,1.,near_);C=mix(C,vec3(.110,.086,.062)*(.45+.55*ph_.z*peb+.8*mi*fi),hole*.85);C=mix(C,C*1.55+vec3(.035,.030,.022),lip*.7*mix(.35,1.,near_));
    // smears of newer cement and old lime, thickest near joints
    float jn=1.-smoothstep(.0,.55,abs(fract(vG.x/2.5)-.5)*2.5-.95+.5*md),sm=smoothstep(.56,.86,rn(vec2(wp.x*.9,wp.y*mix(1.1,.34,sid))+40.)*.55+rn(wp*vec2(3.7,mix(3.,1.1,sid))+9.)*.30+.22*jn*fi)*(1.-hole);C=mix(C,vec3(.36,.31,.21)*(.45+.6*mi+.4*fi),sm*.50);
    float L=max(sd*sid,K.b*max(dn,.45)),e=L*(1.15+.35*q0)-r1*.42-r2*.22,wetm=smoothstep(.10,.34,e),lime=smoothstep(-.06,.10,e)*(1.-smoothstep(.12,.42,e)*.75)*smoothstep(.36,.62,rn(vec2(vG.x*8.,v*.7+20.))*.6+q1*.5),ru=smoothstep(.0,.3,e+.05)*smoothstep(.50,.72,rn(vec2(vG.x*3.1+40.,v*.35)));
    ru=max(ru,sid*.8*smoothstep(.70,.80,rn(vec2(vG.x*1.7+70.,vG.z*.22)))*smoothstep(.35,.6,r2));
    C=mix(C,vec3(.21,.075,.022)*(.6+.8*r2),ru*.50);C=mix(C,vec3(.50,.46,.36)*(.55+.6*r2),lime*.60);C*=mix(1.,.55,wetm*(1.-.45*lime));C=mix(C,vec3(.020,.030,.013),wetm*(1.-smoothstep(.2,1.4,vG.z))*.5);C=mix(C,kept,ok*mix(.82,.95,yg)*(1.-.8*wetm));
    normal=relief(normal,(-hole*(.022-.007*peb*ph_.z-.008*fi)+lip*.004+fi*.010+mi*.0035*(1.+2.*hole)+sm*.003*(1.-yg))*fade*mix(.22,1.,near_));
    vec2 fq=vec2(vG.x*15.,v*1.9+gt*1.1);float fl=rn(fq)-rn(fq+vec2(.5,0.));normal=normalize(mix(normal,normalize(vNormal)*faceDirection,.8*wetm)+(viewMatrix*vec4(fl*GN.z,.0,-fl*GN.x,0.)).xyz*.30*wetm*(1.-smoothstep(14.,40.,far)));roughnessFactor=mix(mix(.86,.62,md),.42,wetm);`,
  // painted marks and running rails: no extra dirt, only the light
  mark:``,rail:`C=vec3(.52,.50,.47)*(.7+.35*q1);roughnessFactor=.26+.2*q1;metalnessFactor=.9;`,
  // the board over the third rail: rusty brown like the rails, never pale or silver (the user, 1 Jan 2027), a little lighter than the ties so that you see it
  cover:`float a=rn(vec2(vG.x*.9,vG.y*9.)),b2=rn(vec2(vG.x*5.,vG.y*30.)),jt=1.-smoothstep(.0,.012,abs(fract(vG.x/3.05)-.5)*3.05);C=mix(vec3(.115,.060,.032),vec3(.330,.180,.100),smoothstep(.22,.80,a*.45+b2*.55))*(.75+.45*q1);C*=1.-.75*jt;normal=relief(normal,b2*.004);roughnessFactor=.8;`,
  // station tiles: some gone, some replaced with ones that never matched, grey film, brown runs
  tile:`vec2 t=vMapUv*vec2(7.,14.);float row=floor(t.y),id=rh(vec2(floor(t.x+mod(row,2.)*.5),row));vec2 tu=vec2(fract(t.x+mod(row,2.)*.5),fract(t.y));float r1=rn(vec2(vG.x*4.3,v*.5)),r2=rn(vec2(vG.x*15.,v*.9+3.)),L=sd,e=L*1.25-r1*.45-r2*.25,wetm=smoothstep(.12,.36,e);
    C*=mix(vec3(1.),vec3(.80,.74,.62),.25+.6*q0);C*=.72+.42*q1;C*=1.-.30*smoothstep(.54,.76,r1*.6+r2*.4);C*=mix(vec3(1.),vec3(.52,.47,.40),(1.-smoothstep(1.15,2.0,vG.z))*(.35+.6*q1));C*=id>.955?vec3(.80,.86,.74):vec3(1.);
    float gone=(1.-nt)*step(id,.006+.16*smoothstep(.25,.9,L));vec2 ed=min(tu,1.-tu);C=mix(C,vec3(.115,.100,.082)*(.6+.8*r2)*mix(.45,1.,smoothstep(.0,.16,min(ed.x*2.,ed.y))),gone);roughnessFactor=mix(roughnessFactor+.18*q1,.95,gone);
    C=mix(C,vec3(.24,.115,.045)*(.7+.6*r2),smoothstep(-.02,.3,e)*smoothstep(.40,.66,rn(vec2(vG.x*3.+9.,v*.4)))*.75);C=mix(C,vec3(.55,.53,.47),smoothstep(-.05,.08,e)*(1.-wetm)*.4);C*=mix(1.,.62,wetm);roughnessFactor=mix(roughnessFactor,.12,wetm*(1.-gone));`,
  // painted ceilings: tide-marked brown stains, and paint that has let go
  ceil:`float a=rn(vG.xy*vec2(.55,.8))*.6+rn(vG.xy*2.3)*.3+rn(vG.xy*7.)*.1,L=max(K.b,sd*smoothstep(4.2,5.6,abs(vG.y)))*(dn+sid*.6),b=L*.9+a*.55-.52-.10*nt,st=smoothstep(.0,.05,b),ring=st*(1.-smoothstep(.03,.17,b));C*=.58+.62*a+.12*q1;C*=mix(vec3(1.),vec3(.70,.55,.36),st*.62);C*=mix(vec3(1.),vec3(.62,.42,.22),ring*.85);
    float ps=rn(vG.xy*1.25+30.)*.62+rn(vG.xy*5.5+4.)*.38+L*.17,pe=smoothstep(.755,.815,ps)*.55*(1.-nt),lip=smoothstep(.725,.765,ps)*(1.-pe)*(1.-nt);C=mix(C,vec3(.21,.195,.17)*(.6+.8*q1),pe*max(dn,.0));C*=1.+.07*lip*dn;C*=mix(1.,.55,smoothstep(.28,.5,b));roughnessFactor=mix(roughnessFactor,.30,smoothstep(.28,.5,b));C=mix(C,C*vec3(.42,.38,.33),up+sid*.45*(1.-smoothstep(.3,1.3,vG.z)));`,
  // platform floors: worn paths, old gum, and standing water under the drips
  floor:`float a=rn(vG.xy*.8)*.55+rn(vG.xy*3.7)*.45;C*=.55+.72*a;vec2 gc=vG.xy*3.1,gi=floor(gc);vec3 gh=rh3(gi);float gd=length(fract(gc)-.2-.6*gh.xy);C*=1.-.62*step(gh.z,.34)*(1.-smoothstep(.045,.075,gd+.02*q1))*(1.-smoothstep(9.,22.,far));
    float pd=smoothstep(.46,.60,K.a*.72+a*.42-.10)*up;C*=mix(1.,.45,pd);roughnessFactor=mix(roughnessFactor,.07,pd);normal=normalize(mix(normal,(viewMatrix*vec4(ripple(),0.)).xyz,pd));`,
  // track bed: oily black between the rails, rust-brown dust, puddles below the leaks
  bed:`float a=rn(vG.xy*vec2(.7,1.1))*.6+rn(vG.xy*3.1)*.4;C*=.50+.75*a;float rs=smoothstep(.40,.72,rn(vG.xy*vec2(.33,.9)+11.)*.55+rn(vG.xy*2.3)*.45);C=mix(C,C*vec3(1.45,.98,.60)+vec3(.007,.003,.001),rs*.55);C=mix(C,C*vec3(.42,.36,.31),.62*up*smoothstep(.35,.7,rn(vec2(vG.x*.21,vG.y*1.4))));float pd=smoothstep(.48,.62,K.a*.80+a*.42-.10)*up*(1.-smoothstep(-.09,-.05,vG.z));C*=mix(1.,.62,smoothstep(.2,.6,K.a));C=mix(C,vec3(.014,.013,.011),pd*.86);roughnessFactor=mix(mix(roughnessFactor,.45,smoothstep(.2,.6,K.a)*.8),.06,pd);normal=normalize(mix(normal,(viewMatrix*vec4(ripple(),0.)).xyz,pd));`,
  // steel, pipes, cables, painted posts: dust lies on top, rust creeps up from the feet
  dust:`C*=.60+.55*q1;C=mix(C,vec3(.105,.088,.070)*(.7+.6*q1),up*.80);float ru=smoothstep(.42,.70,q1*.55+rn(vec2(vG.x*9.,vG.z*2.+vG.y*9.))*.45+max(sd,K.b)*.35+(1.-smoothstep(1.1,2.1,vG.z))*.10);C=mix(C,vec3(.150,.062,.024)*(.6+.8*q1),ru*.60);roughnessFactor=mix(roughnessFactor,.85,max(up,ru)*.7);roughnessFactor=mix(max(roughnessFactor,.42),.95,smoothstep(5.,18.,far));`,
  lime:`C*=.62+.6*rn(vec2(vG.x*30.+vG.y*30.,vG.z*9.));C=mix(C,vec3(.20,.105,.045),.5*smoothstep(.5,.8,q1));`};
// the Green Line's tunnels: the same wall, but a roof that is black and pebbly where its skin has come off, with pale green-white blooms where the lime comes through
KIND.bore='float gx=vG.x+vG.y*.83;'+KIND.wall.replaceAll('vG.x','gx')+`{float cl=smoothstep(.40,.92,dn);normal=normalize(mix(normal,normalize(vNormal)*faceDirection,cl*.85));vec2 cp=vG.xy;float n1=rn(cp*vec2(.22,.55)+60.),n2=rn(cp*1.7+9.),n3=rn(cp*6.5),n4=rn(cp*23.),pb=smoothstep(.45,.65,n1*.5+n2*.32+n3*.18);vec3 D=mix(vec3(.120,.104,.078),vec3(.040,.042,.034),pb)*(.50+.95*n3);D+=vec3(.115,.120,.092)*pb*smoothstep(.56,.80,n4*.65+n3*.35)*mix(.45,1.,near_);
    float bl=smoothstep(.58,.76,rn(cp*vec2(.42,.8)+90.)*.62+n2*.23+n3*.15);D=mix(D,vec3(.255,.262,.205)*(.40+.8*n4),bl*.45);C=mix(C,mix(D,vec3(.115,.108,.088)*(.75+.5*n2),ok*.75),cl*.80);normal=relief(normal,(1.-ok)*cl*(pb*(n4*.008+n3*.010)+bl*n4*.006)*fade);
    // a dusting of brown over everything the headlights reach, and rust below the shelf
    C=mix(C,C*vec3(1.32,.98,.66),.55*(1.-smoothstep(1.4,2.7,vG.z))*sid*smoothstep(.25,.7,md));}`;
// brown dirt: brake dust, sand and rust, damp under the leaks, blackest right between the rails
KIND.dirt=KIND.bed.replace('C*=.50+.75*a;','C*=.72+.62*a;').replace('.62*up*smoothstep(.35,.7,','.34*up*smoothstep(.40,.8,');
// rails that the wheels keep bright
KIND.gleam=`C=vec3(.66,.64,.60)*(.72+.35*q1);C=mix(C,vec3(.20,.10,.05),.45*smoothstep(.55,.8,q0));roughnessFactor=.30+.16*q1;metalnessFactor=.42;`;
// square tiles laid in straight rows: small ones, and the big ones at South Station
KIND.sq=KIND.tile.replace('vec2(7.,14.)','vec2(8.,8.)').replaceAll('mod(row,2.)*.5','0.').replace('ed.x*2.','ed.x');KIND.sq4=KIND.sq.replace('vec2(8.,8.)','vec2(4.,4.)').replace('.006+.16*','.002+.05*');
KIND.soot=`float a=rn(vG.xy*vec2(.35,.8)),e=rn(vG.xy*2.7+5.);C*=.62+.55*a+.25*e;C=mix(C,C*vec3(1.35,1.0,.68),smoothstep(.55,.8,e*.5+a*.5));C*=1.-.35*smoothstep(.6,.8,rn(vG.xy*vec2(.9,.5)+40.));`;
// Porter's vault: grey water stains that run round the curve, black where it still drips, no rust
KIND.rib=`float a=rn(vG.xy*vec2(.35,.5)),e=rn(vec2(vG.x*1.5,vG.y*.5+vG.z*.5)+5.),f=rn(vec2(vG.x*4.7,vG.y*.8+vG.z*.8)+9.),st=smoothstep(.56,.80,e*.55+f*.25+a*.25);C*=.74+.42*a+.10*q1;C=mix(C,vec3(.075,.073,.066)*(.6+.8*f),st*.72);C=mix(C,C*vec3(1.10,1.0,.84),smoothstep(.45,.75,a)*.6);`;
KIND.sqv=KIND.sq.replace('vec2(8.,8.)','vec2(8.,4.)').replace('.006+.16*','.0015+.05*').replace('ed.x*2.','ed.x').replace('(1.-wetm)*.4)','(1.-wetm)*.10)');
const RIP=`vec3 ripple(){vec2 r=vec2(0.);float ds=length(vViewPosition);if(ds<30.)for(int k=0;k<2;k++){vec2 q=vG.xy*(2.4+float(k)*1.3)+float(k)*7.3,i=floor(q);float w=gt*1.3+rh(i+3.7);vec3 h=rh3(i+floor(w));vec2 d=fract(q)-(.3+.4*h.xy);float a=fract(w),l=length(d),e=l-a*.42;r+=d/(l+1e-3)*sin(e*62.)*exp(-e*e*190.)*(1.-a);}return vec3(r.x*.30,1.,r.y*.30);}`;
const REL=`vec3 relief(vec3 n,float h){vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g);}`;
export const newTo=s=>{NEWER.value=s};
const DUSTY={wall:1,brick:1,ceil:.95,soot:1,bore:1,tile:1.1,dust:1,cover:1,floor:1.05,bed:1.05,mark:1.25,lime:1.1};
export function grimy(m,kind){const more=s=>{Object.assign(s.uniforms,U,TU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aG;varying vec3 vG;varying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;vWp=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('reflectedLight.indirectDiffuse+=vQL*.2*dc;','reflectedLight.indirectDiffuse+=vQL*.2*dc;'+TUBELIGHT);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD+TUBEHEAD+RIP+REL).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#ifdef PLAIN
{${SIMPLE(kind)}}
#else
{${PRE}${KIND[kind]}diffuseColor.rgb=max(mix(C,diffuseColor.rgb*.95,nt*.62),vec3(.0015));roughnessFactor=clamp(roughnessFactor,.05,1.);
// light from the train's own windows sliding along the walls
float bk=trn.x-vG.x;if(bk>1.5&&bk<trn.y-1.){float d=max(0.,abs(vG.y-2.1)-1.6),u=mod(bk,21.75),w=smoothstep(.6,1.6,u)*smoothstep(21.2,20.2,u)*(.72+.28*sin(u*2.6)),hh=(vG.z-2.15)/(.75+.8*d);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.96,.88)*w*exp(-hh*hh)*1.7/(1.+1.6*d*d)*(1.-up);}}
#endif${DUSTY[kind]?`
/* brake dust: one even brown film over everything between the stations. Where the platform lamps shine somebody has washed it, once */{float st=smoothstep(.04,.30,dot(vQL,vec3(.34)));vec3 film=mix(vec3(.62,.50,.40),vec3(.52,.41,.32),smoothstep(3.4,.3,vG.z));diffuseColor.rgb*=mix(film*${DUSTY[kind].toFixed(2)},vec3(1.),st);roughnessFactor=mix(max(roughnessFactor,.55),roughnessFactor,st);}`:''}`)};
  const q=patch(m.clone(),null,more);q.customProgramCacheKey=()=>'grime-'+kind;q.userData={grime:kind};return q}
// tells every vertex where it is along the line, so the dirt follows the tunnel and not the texture
export function*survey(root,track,sOf){const F=new Map(),fr=s=>F.get(s)||F.set(s,Object.assign(track.frame(s),{c:track.sep(s)/2})).get(s);
  const all=[];root.traverse(o=>{if(o.isMesh&&o.material.userData?.grime)all.push(o)});for(const o of all){const P=o.geometry.attributes.position,a=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){if(i%4000==3999)yield;const x=P.getX(i),z=P.getZ(i),s=sOf(x,z),f=fr(s),dx=x-f.x,dz=z-f.z,d=dx*f.tx+dz*f.tz;a[i*3]=s+d;a[i*3+1]=dx*f.rx+dz*f.rz+f.c;a[i*3+2]=P.getY(i)-f.y-f.grade*d}o.geometry.setAttribute('aG',new T.BufferAttribute(a,3))}}
// dirt baked onto the light tubes: brown ends, dead flies, a grey film
export function tubeMat(){const m=new T.MeshBasicMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.tubeT=TU.tubeT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=transformed;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;'+NOISE+FLK).replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb=flk(diffuseColor.rgb);float g=rn(vP.xz*2.1)*.55+rn(vP.xz*9.)*.45;float f=smoothstep(.30,.72,g);diffuseColor.rgb*=mix(vec3(.30,.235,.15),vec3(1.),f);`)};m.customProgramCacheKey=()=>'tube';return m}
// ---- lime: stalactites under the leaks and along old joints, mounds where the drips land
// roofAt(s,lat) gives the ceiling height; tips stay clear of the trains
export function stalactites(b,track,roofAt,floorAt){const r=rng(17),at=(s,l,y)=>{const p=track.point(s,l,y);return M(p[0],p[1],p[2],r()*6)},cone=(s,l,h,w)=>{const y=roofAt(s,l);if(y==null)return;const t=Math.min(Math.abs(l),Math.abs(l+track.sep(s)))<1.75;if(t)h=Math.min(h,y-4.0);if(h<.05)return;const g=new T.CylinderGeometry(w,w*.10,h,7,3);const P=g.attributes.position,bx=(r()-.5)*w*1.4;for(let i=0;i<P.count;i++){const u=.5-P.getY(i)/h;const k=1-.35*Math.sin(u*Math.PI)+.12*Math.sin(u*17+w*90);P.setX(i,P.getX(i)*k+bx*u*u);P.setZ(i,P.getZ(i)*k)}g.computeVertexNormals();const c=.75+.5*r();b.add(g,at(s,l,y-h/2+.015),[c,c*.98,c*.93]);
      if(floorAt&&h>.22&&!t&&r()<.5){const f=floorAt(s,l);if(f!=null&&f<1){const d=.035+.05*r(),e=new T.SphereGeometry(d,8,5,0,6.2832,0,1.5708);e.scale(1,.35+.5*r(),1);b.add(e,at(s,l,f-.01),[c,c*.97,c*.9])}}},
    clump=(s,l,n,k)=>{for(let i=0;i<n;i++){const a=r(),d=(r()+r()-1);cone(s+d*.5,l+(r()+r()-1)*.55,(.10+.85*a*a*a+.16*r())*k,.020+.070*a*a*k)}};
  for(const q of LEAKS){const w=track.sep(q.s)/2;if(q.at=='pour')for(let i=0;i<7;i++)clump(q.s+(r()-.5)*.8,-1.7+i*.6,5,1);else if(q.at=='roof'&&(q.s<9500||q.s>9790))clump(q.s,q.lat,9,.8);else for(let i=0;i<4;i++)clump(q.s+(r()-.5)*2.5,q.at=='near'?1.0+r()*.8:-2*w-1.0-r()*.8,8,1.1)}
  for(let s=7580;s<7850;s+=3)if(r()<.8)clump(s+.17*(r()<.5?-1:1),-track.sep(s)*r()+(r()-.5)*2,4+r()*7,.75);
  for(let s=8944;s<9590;s+=1.8+r()*4.5)clump(s,-track.sep(s)/2+(r()-.5)*5,4+r()*8,1.15)}
// ---- falling water
export function leaks(track,lamps,roofAt,floorAt){/* it pours on the track you drive on */const O=s=>IN?-track.sep(s):0;let L=[],Z=[];const o=[],big=POURS.map(()=>[[],[]]),small=[L,Z],emit=(s,l,top,w,q)=>{const fl=floorAt(s,l)??-.2,p=track.point(s,l,top);lamps.at(p[0],p[1]-1.2,p[2],o);L.push([p,top-fl,s,l,top,w,q,o.slice(0,3)])},splash=(q,sp,sl,n)=>{for(let i=0;i<n;i++){const s=q.s+(Math.random()-.5)*sp,l=(q.lat??0)+(Math.random()-.5)*sl,f=floorAt(s,l)??-.2,p=track.point(s,l,f);lamps.at(p[0],p[1]+.3,p[2],o);Z.push([p,f,s,l,o.slice(0,3)])}};
  for(const q of LEAKS){const w=track.sep(q.s);[L,Z]=q.at=='pour'?big[POURS.indexOf(q)]:small;if(q.at=='pour'){// strands that hang where the crack is widest, thin drops between them
        const st=Array.from({length:9},()=>[-1.95+Math.random()*3.8,(Math.random()-.5)*.35,.5+Math.random()]);for(let i=0;i<1500*q.k;i++){const c=st[i%9],lone=Math.random()<.30,l=O(q.s)+(lone?-1.95+Math.random()*3.85:c[0]+(Math.random()+Math.random()-1)*.12),s=q.s+(lone?(Math.random()-.5)*.9:c[1]+(Math.random()-.5)*.09),y=roofAt(s,l);if(y!=null)emit(s,l,y-.02,lone?.7:.8+.7*c[2],0)}splash({s:q.s,lat:O(q.s)-.05},1.2,3.6,130*q.k|0);[L,Z]=small;for(let i=0;i<4;i++){const l=O(q.s)+st[i][0],y=roofAt(q.s,l);if(y!=null){emit(q.s,l,y-.05,.9,0);splash({s:q.s,lat:l},.2,.2,2)}}}
    else if(q.at=='roof'){for(let i=0;i<5;i++){const l=q.lat+(Math.random()-.5)*.25,s=q.s+(Math.random()-.5)*.25;emit(s,l,roofAt(s,l)-.05,1,i<2?0:.3)}splash(q,.2,.2,4)}
    else{const g=q.at=='near'?1:-1;for(let i=0;i<34*q.k;i++){const dt=q.s>9796?3.72:0,l0=g>0?1.86+dt:-w-1.86-dt,s=q.s+(Math.random()+Math.random()-1)*1.9,l=l0-g*Math.random()*.35,y=roofAt(s,l);if(y!=null)emit(s,l,y-.03,.8,i%3?0:.4)}splash({s:q.s,lat:g>0?1.72+(q.s>9796?3.7:0):-w-1.72-(q.s>9796?3.7:0)},3,.3,12)}}
  const tr=TR,zero={value:new T.Color(0,0,0)},u={t:W.t,H:W.H,flash:{value:0},hp:W.hp,hd:W.hd,hk:W.hk,sky:zero,cv:W.cv,tr,rainy:W.wet},A=(g,n,s,f,N)=>{const a=new Float32Array(N*s);for(let i=0;i<N;i++)a.set(f(i),i*s);g.setAttribute(n,new T.InstancedBufferAttribute(a,s))};
  const COVER=`bool cov(float s,float l){return s<tr.x&&s>tr.x-tr.y&&abs(l-tr.z)<1.60;}`;
  const make=([L,Z])=>{const g=quads(L.length,'aP',4,(a,i,k)=>a.set([...L[k][0],L[k][1]],i));A(g,'aS',4,i=>[L[i][2],L[i][3],L[i][4],L[i][6]],L.length);A(g,'aK',2,i=>[Math.random(),L[i][5]],L.length);A(g,'aC',3,i=>L[i][7],L.length);
  const fall=mk(g,{uniforms:u,fragmentShader:FRAG,vertexShader:`attribute vec4 aP,aS;attribute vec2 aK;attribute vec3 aC;uniform vec3 cv;uniform vec4 tr;uniform float t,rainy;${STREAK}${COVER}
    void main(){vec3 p=aP.xyz;float h=cov(aS.x,aS.y)?aS.z-3.70+.07*aS.y*aS.y:aP.w;if(distance(p,cameraPosition)>95.||h<.05){gl_Position=vec4(2.,2.,2.,1.);return;}float T=sqrt(2.*h/9.8),P=T*1.03+aS.w*(1.+3.*fract(aK.x*17.))*(1.-.6*rainy),q=fract(t/P+aK.x)*P;if(q>T){gl_Position=vec4(2.,2.,2.,1.);return;}p.y-=4.9*q*q;p.xz+=vec2(sin(aK.x*40.),cos(aK.x*57.))*.035*q;streak(p,vec3(0.,-9.8*q-.7,0.)*.085,.0085*aK.y,.44);vC+=aC*.34+.015;}`});
  const z=quads(Z.length,'aP',4,(a,i,k)=>a.set([...Z[k][0],Math.random()],i));A(z,'aS',3,i=>[Z[i][2],Z[i][3],Z[i][1]],Z.length);A(z,'aC',3,i=>Z[i][4],Z.length);
  const spl=mk(z,{uniforms:u,fragmentShader:SPLASH,vertexShader:`attribute vec4 aP;attribute vec3 aS,aC;uniform float t,H,hk;uniform vec3 hp,hd;uniform vec4 tr;varying vec2 vU;varying float vG,vS;varying vec3 vC;${COVER}
    void main(){float c=t/(.30+.25*aP.w)+aP.w*9.;vG=fract(c)*1.15;vS=fract(sin(floor(c)*12.9+aP.w*78.)*437.);vec3 p=aP.xyz;p.xz+=(vec2(vS,fract(vS*7.7))-.5)*.35;if(cov(aS.x,aS.y))p.y+=3.70-.07*aS.y*aS.y-aS.z;if(vG>1.||distance(p,cameraPosition)>60.){gl_Position=vec4(2.,2.,2.,1.);return;}vU=position.xy;float s=.08+.09*vS;vec4 q=viewMatrix*vec4(p,1.);q.xy+=vec2(position.x*s*1.5,(position.y+.5)*s*1.25);gl_Position=projectionMatrix*q;vec3 h=p-hp;float dh=length(h);vC=aC*.55+.02+vec3(1.,.93,.8)*smoothstep(.80,.985,dot(h/dh,hd))*hk/(1.+dh*dh*.012);}`});
  return[fall,spl]};
  // the sheets of water across the track only come through while it is raining outside; dry days leave a few drips
  const group=new T.Group(),sheets=new T.Group();for(const b of big){const g=new T.Group();g.add(...make(b));sheets.add(g)}sheets.visible=false;group.add(...make(small),sheets);const open=()=>POURS.forEach((q,i)=>sheets.children[i].visible=q.on);open();
  // hit(s): how hard water is landing on a train at s, 0 to 1
  return{group,tr:tr.value,rain(on){sheets.visible=on},shuffle(){shuffle();open()},near:(s,d)=>POURS.some(q=>q.on&&Math.abs(q.s-s)<d),
    // ahead(s): is falling water about to come into the headlights?
    ahead:s=>sheets.visible&&POURS.some(q=>q.on&&(q.s-s)*(IN?-1:1)>6&&(q.s-s)*(IN?-1:1)<48),hit(s){if(!sheets.visible)return 0;let k=0;for(const q of POURS)if(q.on)k=Math.max(k,q.k*Math.exp(-(((s-q.s)/1.3)**2)));return Math.min(1,k)}}}
