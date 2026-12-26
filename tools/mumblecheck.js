// plays each stop's mumble through the train's own speaker effect and counts the bumps of loudness: one per syllable
import{Sound}from '../js/audio.js';import{syllables}from '../js/mumble.js';
const N=['','Harvard','Central','Kendall/MIT','Charles/MGH','Park Street','Downtown Crossing','South Station','Broadway'];
export async function check(S=Sound,fleets=[1500,1900]){const L=[];for(const fleet of fleets)for(let k=1;k<N.length;k++){const c=new OfflineAudioContext(1,44100*7,44100),me={on:true,fleet,c,bus:c.createGain()};me.bus.connect(c.destination);await S.prototype.mumble.call(me,k,.1);
  const d=(await c.startRendering()).getChannelData(0),w=700,e=[];for(let i=0;i+w<d.length;i+=350){let q=0;for(let j=0;j<w;j++)q+=d[i+j]**2;e.push(Math.sqrt(q/w))}
  const mx=Math.max(...e);let n=0,lo=0,hi=0,up=true;for(const v of e){if(up){hi=Math.max(hi,v);if(v<hi*.7&&hi>mx*.2){n++;up=false;lo=v}}else{lo=Math.min(lo,v);if(v>lo*1.4&&v>mx*.15){up=true;hi=v}}}L.push([fleet,N[k],'want '+syllables(k),'got '+n,'loud '+mx.toFixed(2)].join(' '))}return L}
