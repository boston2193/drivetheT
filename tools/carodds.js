// How many cars get stuck per ride on a street of the Green Line? odds(rides, from, to) on a ?dev page moves the front of a train along the whole street, honking at whatever is in the way, and counts. Nothing is drawn
export async function odds(n=8,from=430,to=6600){const{stray,G,kit}=B,o=[],say=kit.run.say;kit.run.say=()=>{};G.mode='ride';kit.run.put(B.U(from));const D=kit.run.D;const A=stray.step,d=.1,k=Math.sign(to-from);let s=from,v=0,calls=0;
  // the game's own step keeps the traffic and the lights going; only the trolley's place is ours
  stray.step=function(dt,x){calls++;return A.call(this,dt,{...x,s,v,auto:false,honks:o.h||0,say(){},ring(){}})};
  for(let r=0;r<n;r++){stray.reset();s=from;const seen=[];let T=0;while((to-s)*k>0&&T<1500){const a=stray.ahead(s),t=a?(a.stop-s)*k:99;v=t<4?0:11;if(v==0)o.h=(o.h||0)+1;const q=stray.at.find(q=>q.state=='sit');if(q&&!q.ct){q.ct=1;seen.push(q.q[2]||Math.round(q.q[0]))}for(const q of stray.at)if(q.state!='sit')q.ct=0;B.step(d);s+=v*d*k;T+=d;if(!(Math.round(T*10)%300))await new Promise(z=>setTimeout(z))}o.push(seen)}
  stray.step=A;kit.run.say=say;return{rides:o.map(q=>q.length),where:o.flat(),crossings:stray.at.length,calls}}
