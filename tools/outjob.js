// await job(name, types, metre, views): waits for a street page to be up, then tools/outside.js
export async function job(n,t,s,v,time='day'){while(!(window.B&&B.kit&&document.getElementById('loading').hidden))await new Promise(r=>setTimeout(r,300));const m=await import('/tools/outside.js?5');return m.green(n,t,s,time,700,420,v)}
