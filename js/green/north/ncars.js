import{Trolley}from'../../beacon/trolley.js';import{consist}from'../payers.js';import{DR}from'../turn.js';import{NP,NEND,NSTOPS}from'./ntrack.js';import{HAY,NOR}from'./nstations.js';import{SPUD}from'../../fade.js';
// The other trolleys between Union Square and Government Center, and the people waiting for them.
const TOP=196,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),HALLS=[HAY,NOR];
export function ncars(scene,tmats,tk,nin){
  const out={frame:s=>tk.frame(s),yT:s=>tk.height(s)-.12},inn={frame:s=>nin.frame(s),yT:s=>nin.height(s)-.12},L=[[-1,-3050],[-1,-1420],[-1,-430],[1,-2600],[1,-1150],[1,-60]].map(([d0,s],i)=>{const dir=d0*DR,c=consist(),t=new Trolley(tmats,{cars:c.length,types:c,dir,num:3912+i*2,dest:dir>0?'RIVERSIDE':'UNION SQUARE',line:'D'});scene.add(t.group);t.w=0;return Object.assign(t,{s,v:9,wait:0,north:1})});
  // where the front of a trolley stops, by direction
  const at={1:NSTOPS.map(q=>q.out),[-1]:NSTOPS.map(q=>q.in)},pace=s=>s>NP?s>-520&&s<-340?8:9.5:s<-3560||s>-2700&&s<-2560?6:s<-2130?13:s>-1290&&s<-1000?6:11;
  return{list:L,step(dt,s,v,ride){for(const t of L){if(t.wait>0){t.wait-=dt;t.v=0;continue}const gap=(t.s-s)*DR,mine=ride&&t.dir==DR,hurry=mine&&gap>0&&gap-t.L<18;let g=1e9;for(const q of at[t.dir]){const e=(q-t.s)*t.dir;if(e>.5&&e<g)g=e}if(!hurry)for(const o of L){if(o==t||o.dir!=t.dir)continue;const e=(o.s-t.s)*t.dir-o.L-30;if(e>-o.L-30&&e<g)g=Math.max(0,e)}if(mine&&gap<0&&gap>-240)g=Math.min(g,Math.max(0,-gap-70));
        t.v+=clamp(Math.min(hurry?v+4:pace(t.s),Math.sqrt(2.1*Math.max(0,g-.4)))-t.v,-2.4*dt,1.1*dt);if(hurry)t.v=Math.max(t.v,v+(gap-t.L<8?3:.5));t.s+=t.dir*t.v*dt;if(g<.95&&t.v<.45){t.wait=10+Math.random()*9;t.s+=t.dir}
        // round again, but never where you can see it
        const a=NEND+58,e=t.dir>0?t.s>TOP:t.s<a;if(e){const n=t.dir>0?a+t.L:TOP;if(!ride||Math.abs(n-s)>260)t.s=n;else{t.s=t.dir>0?TOP:a;t.v=0;t.wait=4}}}},
    clear(s){for(const t of L)if(t.dir==DR){const g=(t.s-s)*DR;if(g>-95&&g-t.L<130){const n=s+DR*(t.L+150);t.s=n>NEND+60+t.L&&n<TOP?n:s-DR*170;if(t.s>TOP||t.s<NEND+60)t.s=DR>0?NEND+60+t.L:TOP}}},
    draw(dt,s,fly){for(const t of L){const a=t.dir>0?t.s-t.L:t.s,b=a+t.L,far=SPUD.on?260:950;t.group.visible=a<s+far&&b>s-far&&(s<NP+340||b>NP-20||fly);if(!t.group.visible)continue;const V=t.dir>0?out:inn;t.sway(dt,t.v,q=>V==out?tk.yaw(q):nin.yaw(q));t.place(V,t.s);for(const p of t.parts){const q=t.s-t.dir*p.at;p.o.visible=q<NP+4||(t.dir==DR?q<TOP+4:HALLS.some(h=>q>h[0]&&q<h[1]))}}}}}
