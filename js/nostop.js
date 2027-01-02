// Test mode: roll through every station. Signals, limits, announcements and the last stop stay as they are, and nothing counts as missed.
// For looking at a whole line in one go (the user, 1 Jan 2027). Off unless switched on. A passenger still gets their stops.
const KEY='drivet.nostop',D=typeof document=='undefined'?null:document;let on=false;try{on=localStorage.getItem(KEY)==1||new URLSearchParams(location.search).has('nostop')}catch{}
export const nostop={get on(){return on&&!D?.body.classList.contains('paxing')},set(v){on=v;try{v?localStorage.setItem(KEY,1):localStorage.removeItem(KEY)}catch{}mark()}};
export const mark=()=>{for(const b of D?.querySelectorAll('[data-nostop]')||[])b.setAttribute('aria-pressed',on)};
D?.addEventListener('click',e=>{if(e.target.closest?.('[data-nostop]'))nostop.set(!on)});
