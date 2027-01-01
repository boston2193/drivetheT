// Which branch this page shows. Beacon Street (the C) came first; the E uses the same street builder with its own map and its own rules.
// Street metres count from OFF: street s = tunnel metre - OFF, so that the tunnel mouth is at 352 on both.
const f=typeof location=='undefined'?'':location.pathname;
export const WAY=/eline/.test(f)?'e':'c',C=WAY=='c',E=WAY=='e';
export const W={
  c:{line:'C',file:'data/cbranch.json',off:4437.87,last:4120,cc0:4129,split:1e9,dest:'CLEVELAND CIRCLE',to:'Cleveland Circle',name:'Beacon Street'},
  // split: here the track leaves the street for the loop at Heath Street; last: the end of the platform there
  e:{line:'E',file:'data/eline.json',off:3360,last:3121,cc0:1e9,split:2990,dest:'HEATH STREET',to:'Heath Street',name:'Huntington Avenue'}}[WAY];
// a colour written the usual way, as the light sees it
export const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})};

// the same for a wall: photographs and the word 'red' both exaggerate
export const wallC=h=>{const c=hex(h),l=.3*c[0]+.55*c[1]+.15*c[2],k=Math.min(.42,.16+.5*(Math.max(...c)-Math.min(...c)));return c.map(v=>(v+(l-v)*k)*.96)};
// stops in the middle of the road: name, number, metre outbound, metre inbound
export const INROAD=[['Fenwood Road',4,2084,2092],['Mission Park',5,2356,2426],['Riverway',6,2692,2684],['Back of the Hill',7,2938,2956]];
