import{stations}from'./stations.js';
// What makes each of the eight pieces what it is: where its woods, fences and bare places are, and which files build its stations and sights
const C=[16400,18000,19640,21050,22500,24090,25790,27200];
const PALE={wall:[.80,.77,.68]},BLUE={wall:[.62,.58,.54],post:[.08,.42,.72],band:1.3};
const near_=(track,q,s,l)=>{const p=track.point(s,l);let x=0,z=0,n=0;for(let i=3;i<q.length;i+=2){x+=q[i];z+=q[i+1];n++}return Math.hypot(x/n-p[0],z/n-p[2])<45};
const S=[{},{deck:a=>a==18647,fence:s=>[4.7,s>18080&&s<18320?0:4.7],under:q=>q&&q[0]>18646&&q[0]<19012&&q[1]>-9&&q[1]<16?(q[1]<3.5?'open':'stone'):undefined},
  {bare:[[19947,20111]],keep:[[19905,19950,16,-26],[20084,20112,5,-16]],garage:g=>g[0]<16?BLUE:PALE},
  {bare:[[21228,21361]],keep:[[21225,21364,4,-14],[21290,21352,-20,-46],[21330,21348,18,8]]},
  {map({d,track}){d.own=d.own.filter(q=>!(q[1]==47.6||q[1]==11.3&&near_(track,q,23517,-165)));const C=[23430,23445,23460,23480,23500].map(s=>track.point(s,14));d.houses=d.houses.filter(h=>!C.some(p=>Math.hypot(h[2]-p[0],h[3]-p[2])<11))},bare:[[23268,23428],[23486,23596]],keep:[[23270,23426,14,-38]]},
  {map({d,track}){d.houses=d.houses.filter(h=>Math.hypot(...[[h[2],0],[h[3],2]].map(([v,i])=>v-track.point(25408,26)[i]))>24)},bare:[[25386,25578]],keep:[[25380,25582,12,-16]]},
  {map({d}){d.low=d.rails.filter(q=>!q[0]&&q.length>12)},deck:a=>a==26046,under:q=>q&&q[0]>26045&&q[0]<26095&&q[1]>-5&&q[1]<1?'stone':undefined},
  {map({d,track}){d.own=d.own.filter(q=>{if(q[0]==3&&q[1]==9.7&&near_(track,q,28472,16))return false;if(q[0]==3&&q[1]==9.3&&near_(track,q,28430,-86)){d.garages.push([9.3,3,...q.slice(3)]);return false}return true})},garage:()=>({wall:[.80,.77,.68]}),bare:[[28406,28562]],keep:[[28400,28566,8,-18]]}];
export const scenes=S0=>{const i=C.indexOf(S0),s=S[i];return{...s,*build(o){yield*stations(i,o)}}};
