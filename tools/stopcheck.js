// Every stop by hand on a Green page (?dev): roll up holding W, tap W to creep, open the doors, shut them, leave. Reports anything odd.
export async function stopcheck(kinds=[7]){const R=B.kit.run,D=R.D,bad=[],o=[];if(R.autoDoor)R.act.autodoor();if(D.auto)R.act.auto();const run=n=>{for(let t=0;t<n;t+=1/30)B.step(1/30)};
  for(const k of kinds){B.kit.pick(k);B.G.mode='ride';for(let i=1;i<D.stops.length;i++){const S=D.stops[i],n=S.name;R.put(S.s-40,5);if(D.k!=i-1){bad.push([n,'starts past',D.k]);continue}B.kit.rig.show('cab');const m0=D.missed;D.setNotch(3);let t=0;while(t<60&&!(t>2&&D.v<.02)){B.step(1/30);t+=1/30}const a=D.s-S.s-D.sa;
    // two more taps, then ease off: creeping a little must not count as passing
    R.act.up();run(1.2);R.act.up();run(1.5);const moved=D.s-S.s-D.sa;D.setNotch(-3);run(3);const b=D.s-S.s-D.sa;if(D.missed!=m0)bad.push([n,'counted as passed',+a.toFixed(1),+b.toFixed(1)]);
    if(B.G.sd!=S.side)bad.push([n,'looks to the wrong side']);R.act[S.side<0?'L':'R']();run(12);if(D.at!=i||D.door<1)bad.push([n,'doors did not open',+b.toFixed(1),D.at]);B.kit.pay?.clear?.();R.act.both();let flip=0;for(let q=0;q<6;q+=1/30){B.step(1/30);if(B.G.sd!=S.side)flip=1}if(flip)bad.push([n,'view swung across after closing']);o.push([n,+a.toFixed(1),+b.toFixed(1)])}}
  return{bad,o}}
