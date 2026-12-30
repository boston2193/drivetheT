// Opens the doors at every station and follows everybody for 40 seconds: how many steps land off the floor (in a wall, past the end, over the edge)? await walktest(crowd, k => door positions, plan?)
import{floors}from'/js/walk.js';
export async function walktest(crowd,doors,key,plan){const get=await floors(key),fl=crowd.st.map((q,k)=>get(k+':'+q.name)),keep=crowd.fl;crowd.fl=plan?fl:null;const out=[];
  for(let k=0;k<crowd.st.length;k++){const st=crowd.st[k],F=fl[k],z=st.lat<0?-1:1,was=crowd.p.map(p=>({...p}));let off=0,steps=0,stuck=0,end=0,ms=0;const who=new Set();crowd.p.forEach(p=>{if(p.k==k&&!p.far){p.on=p.wait;p.go=null}});if(plan)crowd.p.forEach((p,i)=>{if(p.k==k&&p.on)crowd.put(p,i)});
    const t0=performance.now();crowd.open(k,doors(k));ms=performance.now()-t0;for(let t=0;t<800;t++){crowd.update(.05);for(const p of crowd.p){if(p.k!=k||p.far||!p.on)continue;if((p.l-st.lat)*z<.45)continue;/* getting in or out */if(!p.go||p.go.t>0)continue;steps++;if(!F.free(p.s-st.s,p.l)){off++;who.add(p)}}}
    for(const p of crowd.p)if(p.k==k&&!p.far&&p.on){if(p.go)stuck++;if(!F.free(p.s-st.s,p.l))end++}
    out.push([st.name,steps,'off '+off,'people '+who.size,'still walking '+stuck,'left standing off the floor '+end,ms.toFixed(0)+' ms'].join(', '));crowd.p.forEach((p,i)=>{Object.assign(p,was[i]);if(!was[i].go)p.go=null});await 0}
  crowd.fl=keep;crowd.p.forEach((p,i)=>crowd.put(p,i));crowd.flush();return out}
