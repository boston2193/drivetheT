// wait for the page, then take the pictures: go('tiers.js?3','tiers','name', whatToPass)
export async function go(file,fn,...a){for(let i=0;i<600;i++){if((window.K||window.B||window.O)&&document.getElementById('loading').hidden)break;await new Promise(r=>setTimeout(r,200))}const m=await import('/tools/'+file);return m[fn](...a.map(x=>typeof x=='string'&&x[0]=='@'?m[x.slice(1)]:x))}
