import{recount}from'./crowds.js';import{Color}from'three';import{PHONE}from './phone.js';import{FADE,SPUD,respud}from'./fade.js';import{max,onMax,setMax}from'./maxgfx.js';import{finest,plainer}from'./people.js';
// The graphics slider. A computer starts on Medium, Full detail is one step up. Lower steps only soften textures and light to save battery: every object stays.
//   pr = sharpness cap · fps = frames a second at most (0 = whatever the screen does) · shadow = shadow map size, 0 = none
//   shine = [reflection steps, places light bounces from, sun shafts, at full sharpness] · far = how far small things reach
//   potato = only the cab, the track and the stations count (SPUD in js/fade.js): no scenery to speak of, no view from outside. It is step -1, so the numbers people have saved keep their meaning
//   glow = bloom · aa = edge smoothing · plain = no surface bumps, simple tunnel dirt · mirror = river reflection every nth frame
export const LEVELS=[
  {name:'Battery saver',note:'Simple light, no shadows or glow, 30 pictures a second. Best for a long ride unplugged.',pr:.9,fps:30,shadow:0,glow:false,aa:2,plain:true,mirror:8,ao:0,shine:[0,0,0],far:.8},
  {name:'Low',note:'Smooth surfaces and soft shadows, no glow.',pr:1,fps:60,shadow:1024,glow:false,aa:2,plain:true,mirror:4,ao:0,shine:[0,0,0],far:.95},
  {name:'Medium',note:'All the textures, sun shafts, and shiny floors that reflect.',pr:1.25,fps:60,shadow:2048,glow:true,aa:4,plain:false,mirror:3,ao:10,shine:[12,0,1],far:1.1},
  {name:'Full detail',note:'Sharper picture and shadows, clearer reflections, light bouncing off the walls, and everything visible from further away.',pr:1.6,fps:0,shadow:4096,glow:true,aa:4,plain:false,mirror:2,ao:16,shine:[18,6,1],far:1.4}];
LEVELS[-1]={name:'Potato',note:'For slow computers. The cab and the driving stay, the scenery mostly goes: a foggy world, a still picture behind this menu, and no view from outside the train.',pr:.8,fps:60,shadow:0,glow:false,aa:2,plain:true,mirror:1e9,ao:0,shine:[0,0,0],far:.8,potato:true};
// Max graphics is not a step of the slider: it goes on top of whatever the slider says (js/maxgfx.js)
const MAX={name:'Max',note:'Max graphics is on. The slider counts again once you turn it off.',pr:PHONE?2:2,fps:0,shadow:PHONE?4096:8192,glow:true,aa:4,plain:false,mirror:1,ao:28,shine:[34,14,1,1],far:PHONE?1.3:2.2,potato:false};
// Ultra: for a gaming PC, and for looks before speed. ss = how many dots are drawn for every dot of the screen, each way; the rest is in js/ultra.js
const TOP={...MAX,name:'Ultra',note:'Ultra graphics is on. The slider counts again once you turn it off.',pr:2,ss:1.25,ao:24,shine:[40,16,1,1],far:2.7};
for(const l of LEVELS)l.potato=false;
const peak=()=>max.ultra?{...MAX,ss:0,...TOP}:{...MAX,ss:0};
// a phone starts on Low: its screen is small and very fine, so it gets more dots and less of everything else
if(PHONE)[[1.25,30,0,2],[1.6,60,1024,2],[1.8,60,1024,4],[2,60,2048,4]].forEach(([pr,fps,shadow,aa],i)=>Object.assign(LEVELS[i],{pr,fps,shadow,aa,ao:i==3?8:0,shine:[0,0,0],far:1,mirror:[8,5,4,3][i]}));
if(PHONE)LEVELS[-1].pr=1;
// A tablet has four times the screen of a phone. What counts for its memory is the number of dots, so that is what is limited there: [million dots, edge smoothing] for each step
const AREA=Math.max(screen.width*screen.height,innerWidth*innerHeight)/1e6;
if(PHONE&&AREA>.5)[[.9,2],[1.25,2],[1.7,2],[2.4,4]].forEach(([m,aa],i)=>Object.assign(LEVELS[i],{aa,pr:Math.min(LEVELS[i].pr,Math.sqrt(m/AREA))}));
if(PHONE&&AREA>.5)Object.assign(MAX,{pr:Math.min(2,Math.sqrt(3/AREA)),shadow:2048});
export const FULL=PHONE?1:2,gfx={level:FULL,...LEVELS[FULL]};
try{const v=localStorage.getItem('redline.graphics');if(v!=null&&LEVELS[+v])Object.assign(gfx,LEVELS[+v],{level:+v})}catch{}
if(max.on)Object.assign(gfx,peak());
// how finely the picture is drawn. Ultra draws it a little larger than the screen and shrinks it, never more than five million dots
export const dots=()=>{const d=devicePixelRatio;if(!gfx.ss)return Math.min(d,gfx.pr);return Math.max(Math.min(d,2),Math.min(d*gfx.ss,2.5,Math.sqrt(5e6/Math.max(1,innerWidth*innerHeight))))};
const spud=()=>{SPUD.on=!!gfx.potato;document.body?.classList.toggle('spud',SPUD.on);respud();recount()};spud();
onMax(on=>{Object.assign(gfx,on?peak():{...LEVELS[gfx.level],ss:0});spud()});
const PL=[];export const onPick=f=>PL.push(f);
export const pick=n=>{if(n<0&&max.on)setMax(false);Object.assign(gfx,LEVELS[n],max.on?peak():{ss:0},{level:n});spud();try{localStorage.setItem('redline.graphics',n)}catch{}for(const f of PL)f(n)};
// is it too early for the next picture?
export const early=(t,last)=>gfx.fps>0&&t-last<1000/gfx.fps-3;
let spudWas=false;const kept=new Map();let plain=false;
// surfaces: take the bump textures off (or put them back) and switch the tunnel dirt to its simple version
export function dress(root){if(!gfx.plain&&!plain)return;const seen=new Set();root.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!m.isMeshStandardMaterial||seen.has(m))continue;seen.add(m);
    if(gfx.plain){if(kept.has(m)||!m.normalMap&&!m.userData.grime)continue;kept.set(m,m.normalMap);m.normalMap=null;if(m.userData.grime)m.defines={...m.defines,PLAIN:''}}
    else{if(!kept.has(m))continue;m.normalMap=kept.get(m);kept.delete(m);if(m.defines&&'PLAIN'in m.defines){m.defines={...m.defines};delete m.defines.PLAIN}}
    m.needsUpdate=true}});plain=gfx.plain}
// text and floors stay sharp at a slant
export function crisp(root,R){const n=max.on?R.capabilities.getMaxAnisotropy():gfx.level>1?8:0;if(!n)return;const seen=new Set();root.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k of['map','normalMap','roughnessMap']){const t=m?.[k];if(t&&!seen.has(t)&&t.generateMipmaps&&t.anisotropy<n){seen.add(t);t.anisotropy=n;if(t.version)t.needsUpdate=true}}})}
export function light({env,post}){const s=env.sun.shadow,n=gfx.shadow||1024;if(s.mapSize.x!=n){s.mapSize.set(n,n);if(s.map){s.map.dispose();s.map=null}}if(!gfx.shadow)env.sun.castShadow=false;
  FADE.value=gfx.far;post.shine.env=env;post.shine.set(...gfx.shine);post.ultra(max.ultra,env);post.bloom.strength=max.ultra?.50:max.on?.36:.22;post.bloom.radius=max.on?.85:.55;finest(max.on).catch(()=>{});if(spudWas!=SPUD.on){spudWas=SPUD.on;plainer(SPUD.on)}post.bloom.enabled=gfx.glow;{const P=post.c.passes,q=P[P.indexOf(post.bloom)-1];q.enabled=!gfx.potato/* that check only matters with glow */}post.ao.enabled=gfx.ao>0;if(gfx.ao)post.ao.samples(gfx.ao);for(const t of[post.c.renderTarget2])if(t.samples!=gfx.aa){t.samples=gfx.aa;t.dispose()}}
// the world in potato graphics: fog instead of a sky, and nothing drawn beyond it. k: 1 = out in the open, 0 = deep in a tunnel
const BG=new Color();
export function haze(scene,cam,env,on,k=null){if(cam.userData.far==null)cam.userData.far=cam.far;const f=on?SPUD.far:cam.userData.far;if(cam.far!=f){cam.far=f;cam.updateProjectionMatrix()}
  if(!on){if(scene.background===BG){scene.background=null;scene.fog.color.set(env.t.fog);scene.fog.density=env.t.dens}
  /* fog stays outside: it thins out and darkens as you go down into a tunnel */if(k!=null&&env.t.dens>.003){scene.fog.color.set(env.t.fog).multiplyScalar(.02+.98*k*k);scene.fog.density=env.t.dens*(.1+.9*k)}return}
  if(k!=null)scene.fog.color.set(env.t.fog).multiplyScalar(.012+.988*k*k);scene.fog.density=Math.max(scene.fog.density,SPUD.fog*(.6+.4*(k??1)));scene.background=BG.copy(scene.fog.color);env.sky.visible=false}
// the river's mirror image, refreshed less often and without what it never shows (hide() lists those)
export function calm(water,both,hide){const draw=water.onBeforeRender;let n=0;water.onBeforeRender=function(...a){if(!both()&&n++%gfx.mirror)return;const h=hide().filter(o=>o&&o.visible);for(const o of h)o.visible=false;draw.apply(this,a);for(const o of h)o.visible=true}}
