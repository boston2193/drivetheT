import{stations}from'./stations.js';import{sights}from'./sights.js';
// What makes each of the seven pieces of the two ends what it is: which stretches keep their weeds and fences away, and what stands there besides houses
const C=[-3700,-2440,-1220,9962,11180,12420,13580];
const S=[{bare:[[-3404,-3272]],keep:[[-3410,-3266,8,-24]]},
  {bare:[[-2142,-2005]],keep:[[-2146,-2002,22,-22]],deck:a=>a==-2169,fence:s=>s>-2175&&s<-1972?[0,0]:[4.7,14.5]},{fence:()=>[4.7,14.5]},
  {bare:[[9962,10092],[10804,10933]]},{bare:[[11715,11845]]},{bare:[[12510,12648],[13328,13460]]},{bare:[[14424,14560]]}];
export const scenes=S0=>{const i=C.indexOf(S0),s=S[i];return{...s,*build(o){yield*stations(i,o);yield*sights(i,o)}}};
