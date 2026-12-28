import{PHONE}from './phone.js';import{FADE}from'./fade.js';
// The graphics slider. A computer starts on Medium, Full detail is one step up. Lower steps only soften textures and light to save battery: every object stays.
//   pr = sharpness cap · fps = frames a second at most (0 = whatever the screen does) · shadow = shadow map size, 0 = none
//   glow = bloom · aa = edge smoothing · plain = no surface bumps, simple tunnel dirt · mirror = river reflection every nth frame
export const LEVELS=[
  {name:'Battery saver',note:'Simple light, no shadows or glow, 30 pictures a second. Best for a long ride unplugged.',pr:.9,fps:30,shadow:0,glow:false,aa:2,plain:true,mirror:8,ao:0},
  {name:'Low',note:'Smooth surfaces and soft shadows, no glow.',pr:1,fps:60,shadow:1024,glow:false,aa:2,plain:true,mirror:4,ao:0},
  {name:'Medium',note:'All the textures, slightly softer picture and shadows.',pr:1.25,fps:60,shadow:2048,glow:true,aa:4,plain:false,mirror:3,ao:8},
  {name:'Full detail',note:'Everything on.',pr:1.5,fps:0,shadow:4096,glow:true,aa:4,plain:false,mirror:2,ao:14}];
// a phone starts on Low: its screen is small and very fine, so it gets more dots and less of everything else
if(PHONE)[[1.25,30,0,2],[1.6,60,1024,2],[1.8,60,1024,4],[2,60,2048,4]].forEach(([pr,fps,shadow,aa],i)=>Object.assign(LEVELS[i],{pr,fps,shadow,aa,ao:i==3?8:0,mirror:[8,5,4,3][i]}));
export const FULL=PHONE?1:2,gfx={level:FULL,...LEVELS[FULL]};
try{const v=localStorage.getItem('redline.graphics');if(v!=null&&LEVELS[+v])Object.assign(gfx,LEVELS[+v],{level:+v})}catch{}
export const pick=n=>{Object.assign(gfx,LEVELS[n],{level:n});try{localStorage.setItem('redline.graphics',n)}catch{}};
// is it too early for the next picture?
export const early=(t,last)=>gfx.fps>0&&t-last<1000/gfx.fps-3;
const kept=new Map();let plain=false;
// surfaces: take the bump textures off (or put them back) and switch the tunnel dirt to its simple version
export function dress(root){if(!gfx.plain&&!plain)return;const seen=new Set();root.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!m.isMeshStandardMaterial||seen.has(m))continue;seen.add(m);
    if(gfx.plain){if(kept.has(m)||!m.normalMap&&!m.userData.grime)continue;kept.set(m,m.normalMap);m.normalMap=null;if(m.userData.grime)m.defines={...m.defines,PLAIN:''}}
    else{if(!kept.has(m))continue;m.normalMap=kept.get(m);kept.delete(m);if(m.defines&&'PLAIN'in m.defines){m.defines={...m.defines};delete m.defines.PLAIN}}
    m.needsUpdate=true}});plain=gfx.plain}
export function light({env,post}){const s=env.sun.shadow,n=gfx.shadow||1024;if(s.mapSize.x!=n){s.mapSize.set(n,n);if(s.map){s.map.dispose();s.map=null}}if(!gfx.shadow)env.sun.castShadow=false;
  FADE.value=PHONE?1:[.8,.9,1,1.15][gfx.level];post.bloom.enabled=gfx.glow;post.ao.enabled=gfx.ao>0;if(gfx.ao)post.ao.samples(gfx.ao);for(const t of[post.c.renderTarget1,post.c.renderTarget2])if(t.samples!=gfx.aa){t.samples=gfx.aa;t.dispose()}}
// the river's mirror image, refreshed less often and without what it never shows (hide() lists those)
export function calm(water,both,hide){const draw=water.onBeforeRender;let n=0;water.onBeforeRender=function(...a){if(!both()&&n++%gfx.mirror)return;const h=hide().filter(o=>o&&o.visible);for(const o of h)o.visible=false;draw.apply(this,a);for(const o of h)o.visible=true}}
