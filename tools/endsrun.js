// waits for the page, then endstest; the report goes to shots? no: window.res
export async function go(s){while(!(window.B?.kit&&document.getElementById('loading').hidden))await new Promise(r=>setTimeout(r,300));const P=document.getElementById('pause');if(P)P.hidden=true;B.G.paused=false;return(await import('/tools/endstest.js?1')).ends(s)}
