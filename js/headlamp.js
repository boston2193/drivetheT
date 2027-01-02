import*as T from'three';
// The headlights of every train on every line. A lamp that weakens steadily with distance burns the first ten metres white and leaves the rest of a tunnel black, which is not what an
// operator sees: a real one is a mirror behind a bulb and throws its light a long way. So this one is narrow, hardly weakens on its way, and lets the slant of the walls do the fading.
// (1 Jan 2027, the user: all tunnels are too bright. It does weaken now: bright on the next few cars' lengths, a glimmer on the rails beyond)
export const BEAM=.125,WIDE=.74;
export const LAMP={h:null};// the one that is lit, for the dust in its beam (js/ultra.js)
export const headlamp=scene=>{const h=new T.SpotLight(0xfff1d8,0,330,WIDE,1,.48);scene.add(h,h.target);return LAMP.h=h};
