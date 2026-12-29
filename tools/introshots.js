// The clips of the opening, one per entry: stills(page) looks at them, tools/introfilm.js films them. Run on ?dev pages.
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},look=(X,p,q,fov)=>{const G=X.G,d=q.map((v,i)=>v-p[i]);G.mode='fly';G.fly=p;G.fov=fov;/* the menu covers the left: what counts stands right of the middle */const off=Math.atan(.36*Math.tan(fov*Math.PI/360)*16/9);G.look=[Math.atan2(-d[0],-d[2])+off,Math.atan2(d[1],Math.hypot(d[0],d[2]))]};
const street=(o)=>({t0:o.time,init(X){if(o.snow)X.setSnow(true,true);X.setTime(o.time||'day');for(const t of X.others)t.s=t.dir>0?3400:600},step(dt,X,t){X.people.update(dt);X.cars.update(dt,X.road||(()=>null))},at(t,X){const T=X.others[o.n||0];T.wait=0;T.v=o.v;T.s=o.s+o.v*t*T.dir;X.G.T=20+t;const R=X.R,y=Math.max(R.yT(o.c[0]),R.H(o.c[0],o.c[1])),q=T.s-T.dir*(o.lead||6),[c,w,h]=o.c,mv=o.move||[0,0,0];look(X,R.at(c+mv[0]*t,w+mv[1]*t,y+h+mv[2]*t),R.at(q,T.w,R.yT(q)+1.7),o.fov||38)}});
// from the operator's seat in the rain, the wiper going
const cabin=o=>({init(X){X.toMode('ride');X.kit.pick(o.type,true);X.setTime(o.time);X.kit.rain(true,true);X.G.view='cab'},step(dt,X){X.people.update(dt);X.cars.update(dt,X.road||(()=>null))},at(t,X){const G=X.G,k=X.kit;if(k.cab&&!k.cab.wiping)k.cab.wipe();G.mode='ride';G.view='cab';G.at=null;G.look=[.30,.03];G.v=o.v;G.s=o.s+o.v*t;k.run.D.s=G.s;k.run.D.v=o.v;k.run.D.at=null;k.run.D.want=false;k.run.D.door=0;G.T=20+t;for(const q of X.others)if(q.dir>0)q.s=3400;else if(q==X.others[1])q.s=o.s+150-7*t}});
const wood=o=>({init(X){X.setTime(o.time)},at(t,X){const q=X.cars[o.n||0],D=q.dir;q.wait=0;q.v=o.v;q.s=o.s+D*o.v*t;for(const c of X.cars)if(c!=q)c.s=c.dir>0?100:25000;X.G.T=20+t;X.G.near=o.c[0];const P=(s,w,y)=>X.tk.point(s,w,y),m=o.move||[0,0,0],n=q.s-D*(o.lead||6);look(X,P(o.c[0]+m[0]*t,o.c[1]+m[1]*t,o.c[2]+m[2]*t),P(n,D>0?0:-X.tk.sep(n),1.7),o.fov||38)}});
export const C={
  street:street({s:1918,v:9.5,c:[1990,8.5,1.7],fov:40,time:'day'}),
  night:street({s:1612,v:7.6,c:[1669,-7.2,2.0],fov:42,time:'night'}),
  snow:street({s:2134,v:7.6,c:[2195,5.5,1.9],fov:40,time:'sunset',snow:true}),
  rain:cabin({type:7,time:'sunset',s:1880,v:9}),
  woods:wood({n:0,time:'sunset',s:13092,v:9.6,c:[13020,-9,3.2],fov:38}),
};
// the Red Line crossing the Longfellow after dark, seen from the river
export const N={bridge:{init(X){document.getElementById('menu').hidden=false;document.getElementById('go').click();X.setTime('night');X.setRain(false,true);G.hold=true},at(t,X){G.view='free';G.mode='run';D.at=null;D.want=D.door=0;D.v=0;D.s=X.wo(8300+t*13);const a=X.land.point(8200+t*4,118-t*1.5,0),q=X.land.point(8395+t*7,0,0),v=[a[0],6+t*.35,a[2]],w=[q[0],15,q[2]],d=w.map((x,i)=>x-v[i]),f=34,o=Math.atan(.36*Math.tan(f*Math.PI/360)*16/9),c=Math.cos(o),n=Math.sin(o);G.p=v;G.q=[v[0]+d[0]*c+d[2]*n,w[1],v[2]-d[0]*n+d[2]*c];G.fov=f;G.r=200}}};
export async function stills(list){const X=window.B||window.K,{film}=await import('./introfilm.js?'+Date.now()),o=[];for(const[k,t]of list){X.setSnow?.(false,true);o.push(await film('is-'+k+'-'+t,1,C[k]||N[k],{still:t}))}return o.join(', ')}
export async function shoot(list,secs=7.6){const{film}=await import('./introfilm.js?'+Date.now()),X=window.B||window.K,o=[];for(const k of list){X.setSnow?.(false,true);o.push(await film(k,secs,C[k]||N[k]))}return o.join(', ')}
