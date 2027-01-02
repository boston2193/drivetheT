// How often a car gets stuck on the tracks of the B, C and E. Rare unless switched on in the settings: a player met five between Boston College and BU (1 Jan 2027).
// Rare: about one ride in three has one, and never more than one a ride.
const KEY='drivet.cars';export const stuck={more:false};try{stuck.more=localStorage.getItem(KEY)==1}catch{}
// often = the odds at one crossing with the setting on, n = how many crossings the line has, had = how many this ride has met
export const luck=(often,n,had)=>stuck.more?Math.random()<often:!had&&Math.random()<1.3/Math.max(1,n);
export const html=`<div class="tick"><button class="sw" data-cars aria-pressed="false" aria-label="More cars stuck on the tracks"></button><div><strong>More cars stuck on the tracks</strong><small>B, C and E, on the street. Off: once in a while. On: the full Boston experience, honking included.</small></div></div>`;
export const mark=()=>{for(const b of document.querySelectorAll('[data-cars]'))b.setAttribute('aria-pressed',stuck.more)};
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-cars]'))return;stuck.more=!stuck.more;try{stuck.more?localStorage.setItem(KEY,1):localStorage.removeItem(KEY)}catch{}mark()});
