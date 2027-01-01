// Nobody gets run over (the user, 1 Jan). Where the trolleys turn off across the pavement and the oncoming lanes (Heath Street), people and cars know that they are there:
// they look before they step onto the rails, wait while one is coming or about to leave, hurry when it rings at them, and at the very last moment they jump.
const WIDE=1.95;/* from the middle of the track to where a person can stand */
export class Heed{
  // tracks: {out, in} each with frame(s) -> {x,z}; from: the metre where they start to leave the road; ends: how far each of them goes
  constructor({tracks,from,ends}){this.tr=tracks;this.from=from;this.P=[];for(const k of['out','in'])for(let s=from-26;s<ends[k];s+=1){const f=tracks[k].frame(s);this.P.push([f.x,f.z])}this.H=[];this.ring=0;this.seen=null;
    let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of this.P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}this.box=[a-14,b+14,c-14,d+14]}
  here(x,z){const b=this.box;return x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]}
  // how far a place is from the middle of the nearest track
  rail(x,z){let m=1e9;for(const p of this.P){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d}return Math.sqrt(m)}
  // T: [{s: front, g: +1 out / -1 in, L, v, open}]; honks: a counter that goes up with every gong and horn
  step(dt,T,honks){if(this.seen!=null&&honks!==this.seen)this.ring=3;this.seen=honks;this.ring=Math.max(0,this.ring-dt);this.H.length=0;
    for(const t of T){if(t.s<this.from-95)continue;const K=this.tr[t.g>0?'out':'in'],put=(s,body)=>{const f=K.frame(s);this.H.push([f.x,f.z,body])},far=t.open?0:Math.min(64,Math.max(t.v*4.2+9,t.mine&&this.ring?46:0));
      for(let e=0;e<=t.L;e+=1)put(t.s-t.g*e,1);/* where the nose will be in a third of a second belongs to the trolley already */for(let e=1;e<=far;e+=1)put(t.s+t.g*e,e<1+t.v*.35?1:0)}}
  // is a trolley there, or about to be?
  hot(x,z,r){for(const h of this.H)if((h[0]-x)**2+(h[1]-z)**2<r*r)return true;return false}
  // the push that takes somebody r metres clear of the trolley itself
  clear(x,z,r){let m=r*r,b=null;for(const h of this.H){if(!h[2])continue;const d=(h[0]-x)**2+(h[1]-z)**2;if(d<m){m=d;b=h}}if(!b)return null;const d=Math.sqrt(m)||.01;return[(x-b[0])/d*(r-d),(z-b[1])/d*(r-d)]}
  // a walker: how fast now (1 = the usual pace), where it is and where it would be a step further on
  pace(x,z,nx,nz){if(!this.here(x,z))return 1;if(this.rail(x,z)<WIDE)return this.hot(x,z,WIDE+.3)?2.9:1.15;return this.rail(nx,nz)<WIDE&&this.hot(nx,nz,WIDE+.9)?0:1}
}
export const KEEP={walker:1.75,car:2.55};
