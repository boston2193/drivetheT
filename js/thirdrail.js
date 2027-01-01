import{PHONE}from'./phone.js';
// The power rail, the same on the Red, the Orange and the Blue Line, above ground and below (the user, 1 Jan 2027: make it easier to see).
// A heavy rail on white insulators, its top worn bright by the shoes, and over it on brackets a board that was cream once.
// b = {ru: rusty, st: bright steel, pa: paint}. g = 1 to the right of its track, -1 to the left. b0, b1: the board stops short of a sloping end
export const TOP=.105;
export function powerRail(track,b,at,a,z,g,{lat=()=>0,y=()=>0,ds=3,b0=a,b1=z,posts=true,sun=false/* outdoors: weathered, or it glares */}={}){const q=1.42*g,o={lat,y},turn=p=>g>0?p:p.map(([x,h])=>[2*q-x,h]).reverse();
  b.ru.sweep(track,[[q-.065,-.045],[q-.065,-.030],[q-.014,-.018],[q-.014,.055],[q-.040,.070],[q-.040,TOP-.006],[q+.040,TOP-.006],[q+.040,.070],[q+.014,.055],[q+.014,-.018],[q+.065,-.030],[q+.065,-.045]],a,z,ds,{...o,col:[1.5,1.3,1.1]});
  b.st.sweep(track,[[q-.040,TOP-.006],[q-.030,TOP],[q+.030,TOP],[q+.040,TOP-.006]],a,z,ds,{...o,smooth:true,col:sun?[.8,.8,.8]:[1.25,1.25,1.25]});
  // the board: a lid that reaches over the rail and down behind it
  const k=sun===true?.5:sun||1,C=[1.0*k,.91*k,.70*k];b.pa.sweep(track,turn([[q-.135,.205],[q-.135,.250],[q+.165,.250],[q+.165,-.01],[q+.135,-.01],[q+.135,.205],[q-.135,.205]]),b0,b1,ds,{...o,col:C});
  if(posts)for(let s=Math.ceil(a/2.9)*2.9+.3;s<z-.2;s+=PHONE?5.8:2.9){const l=lat(s),h=y(s);b.pa.box(.13,.10,.13,at(s,l+q,h-.095),[1.25*k,1.25*k,1.2*k]);b.pa.box(.17,.03,.17,at(s,l+q,h-.085),[1.1*k,1.1*k,1.05*k]);if(!PHONE)b.ru.box(.035,.30,.07,at(s,l+q+g*.185,h+.09),[.8,.7,.6])}}
