// await ojob(name, views): waits for the Orange or Blue page, then tools/blueshots.js
export async function ojob(n,V,c=3,w=700,h=420){while(!(window.O&&document.getElementById('loading').hidden))await new Promise(r=>setTimeout(r,300));O.start?.();return(await import('/tools/blueshots.js?11')).shots(n,V,c,w,h)}
