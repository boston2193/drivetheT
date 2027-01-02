// Dev helper (index.html?dev&go=1): which trains would come the other way, ride after ride. await passes(rides, trains)
export async function passes(rides=3,n=8){const{K,G,D}=window,out=[];for(let r=0;r<rides;r++){K.start();const L=[];for(let i=0;i<n;i++){const f=K.take();L.push(f?(f.kind+(f.festive?'*':'')):'-')}out.push(L.join(' '))}return out}
