// await mk(): waits for any page, then tools/markercheck.js
export async function mk(){while(!((window.B?.kit||window.O||window.K)&&document.getElementById('loading').hidden))await new Promise(r=>setTimeout(r,250));const r=await(await import('/tools/markercheck.js?5')).marks();return JSON.stringify(r).slice(0,1500)}
