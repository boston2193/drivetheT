import{stations}from'./stations.js';import{sights}from'./sights.js';
// What makes each of the seven pieces of the two ends what it is: which stretches keep their weeds and fences away, and what stands there besides houses
const C=[-3700,-2440,-1220,9962,11180,12420,13580];
/* buildings the map tells wrong: [metre, side, style, height] */const was=L=>({d,track})=>{for(const[s,l,k,h]of L){const p=track.point(s,l);let b=null,m=30;for(const q of d.own){let x=0,z=0,n=0;for(let i=3;i+1<q.length;i+=2){x+=q[i];z+=q[i+1];n++}const e=Math.hypot(x/n-p[0],z/n-p[2]);if(e<m){m=e;b=q}}if(b){b[0]=k;b[1]=h}}};
/* squares of brick and concrete round the houses */const pav=(...L)=>({area})=>{for(const[a,b,r,l]of L)area('#7f776b',[[a,r],[b,r],[b,l],[a,l]])};
const S=[{bare:[[-3404,-3272]],keep:[[-3410,-3266,8,-24]]},
  {map:was([[-2202,44,0,30]]),bare:[[-2142,-2005]],keep:[[-2146,-2002,22,-22]],deck:a=>a==-2169,fence:s=>s>-2175&&s<-1972?[0,0]:[4.7,14.5]},{fence:()=>[4.7,14.5]},
  {paint:pav([9932,10048,29,-56],[10759,10808,31,-36]),keep:[[9930,10050,30,-62],[10757,10810,32,-37]],bare:[[9962,10092],[10804,10933]]},{map:was([[11586,38,1,20]]),paint:pav([11700,11794,8,-34]),keep:[[11700,11794,8,-34]],bare:[[11715,11845]]},{paint:pav([12476,12532,12,-36],[13280,13342,13,-36]),keep:[[12476,12532,12,-37],[13280,13342,13,-37]],bare:[[12510,12648],[13328,13460]]},{paint:pav([14374,14546,15,-74]),keep:[[14374,14546,16,-75]],bare:[[14424,14560]]}];
export const scenes=S0=>{const i=C.indexOf(S0),s=S[i];return{...s,*build(o){yield*stations(i,o);yield*sights(i,o)}}};
