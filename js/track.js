// The real southbound Red Line alignment (OpenStreetMap), measured in metres from Alewife.
const KEY=[[0,-10],[200,-10],[1440,-12],[1740,-12],[2620,-31],[3000,-31],[4200,-12],[4700,-9],[5900,-6.5],[7600,-6],[7859,-2.4],[8081,7.6],[8240,11.6],[8400,13.2],[8560,12.3],[8674,11.0],[8815,10.4],[8936,6.7],[9480,-7],[9760,-9],[10300,-14],[12100,-16],[12990,-8.1],[13170,-7.9],[13568,-1.9],[13700,2.9],[15400,2.9]];
const SEP=[[0,13.3],[150,13.3],[290,5.4],[640,5.2],[1280,4],[1385,4],[1505,12.5],[1770,12.6],[1900,14.6],[2060,13.6],[2620,12.77],[4150,12],[4300,6.4],[4560,6],[4640,4.5],[7700,4.2],[7859,3.7],[8718,3.8],[8960,4.2],[9560,4.2],[9595,10.4],[9725,10.4],[9790,4.2],[11515,4.2],[11605,10.4],[11755,10.4],[11830,4.2],[12300,4.2],[12900,4.5],[13180,4.5],[13250,4],[13575,4],[13790,13.9],[13805,13.9],[14090,4.7],[14110,4.7],[14240,10.9],[14262,10.9],[14450,4.4],[15400,4.2]];
export const STATIONS=[
  {name:'Alewife',s:87,side:-1},{name:'Davis',s:1648,side:-1},{name:'Porter',s:2740,side:-1},{name:'Harvard',s:4320,side:1},
  {name:'Central',s:5976,side:1},{name:'Kendall/MIT',s:7508,side:1},{name:'Charles/MGH',s:8746,side:1},{name:'Park Street',s:9660,side:1},
  {name:'Downtown Crossing',s:9864,side:1},{name:'South Station',s:10412,side:1},{name:'Broadway',s:11680,side:-1},{name:'Andrew',s:13079,side:1},{name:'JFK/UMass',s:14287,side:-1},{name:'Savin Hill',s:15405,side:-1},{name:'Fields Corner',s:17007,side:1},{name:'Shawmut',s:17957,side:1},{name:'Ashmont',s:18930,side:1}];
export const PORTAL_W=7859,BRIDGE0=8081,BRIDGE1=8674,PORTAL_E=8936,PORTAL_S=13568/* out into the open again, south of Andrew */,PORTAL_F=17475,ASH_E=18845/* the tunnel through Shawmut */;
// The map is rounded to a few centimetres and drawn with corners, which a train feels as a shake: run a soft average along it.
// sig(s) = how many metres to soften over at s (0 leaves it alone)
export const soften=(a,step,sig)=>{const n=a.length/2,o=a.slice();for(let i=0;i<n;i++){const g=sig(i*step)/step;if(g<.2)continue;const R=Math.min(i,n-1-i,Math.ceil(g*3));let x=0,z=0,w=0;for(let k=-R;k<=R;k++){const q=Math.exp(-k*k/(2*g*g));x+=a[(i+k)*2]*q;z+=a[(i+k)*2+1]*q;w+=q}o[i*2]=x/w;o[i*2+1]=z/w}return o};
// the same for heights: a plain list, one per step
export const level=(h,step,sig)=>{const p=[];for(const v of h)p.push(v,0);return soften(p,step,()=>sig).filter((_,i)=>i%2==0)};
// the way past JFK/UMass is a file of its own (tools/build_branch.py): the track joins on where it starts, and brings its heights and the distance of the other track along
export const join=(w,x)=>[...w.track.slice(0,x.s0/w.step*2),...x.c];
// the way to Braintree: our own track as far as the junction, then the points of data/brtway.json
export const fork=(old,x)=>new Track([...old.a.slice(0,x.s0/old.step*2),...x.c],old.step,x);
export class Track{
  constructor(a,step,more=null){
    this.more=more;
    this.a=a;this.step=step;this.n=a.length/2;this.len=(this.n-1)*step;
    const n=KEY.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((KEY[i+1][1]-KEY[i][1])/(KEY[i+1][0]-KEY[i][0]));
    for(let i=0;i<n;i++)m.push(i==0||i==n-1?0:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));this.m=m;
  }
  // the lists of the file, read smoothly
  list(L,s){const f=Math.max(0,Math.min(L.length-2.001,(s-this.more.s0)/this.more.hs)),i=Math.floor(f),t=f-i,p=L[Math.max(0,i-1)],q=L[i],r=L[i+1],w=L[i+2]??r;return .5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t*t*t)}
  height(s){if(this.more&&s>this.more.s0)return this.list(this.more.h,s);let i=0;while(i<KEY.length-2&&s>KEY[i+1][0])i++;const[a,ya]=KEY[i],[b,yb]=KEY[i+1],h=b-a,t=Math.min(1,Math.max(0,(s-a)/h)),t2=t*t,t3=t2*t;
    return(2*t3-3*t2+1)*ya+(t3-2*t2+t)*h*this.m[i]+(-2*t3+3*t2)*yb+(t3-t2)*h*this.m[i+1]}
  sep(s){if(this.more&&s>this.more.s0)return this.list(this.more.sep,s);let i=0;while(i<SEP.length-2&&s>SEP[i+1][0])i++;const[a,A]=SEP[i],[b,B]=SEP[i+1],t=Math.min(1,Math.max(0,(s-a)/(b-a)));return A+(B-A)*t*t*(3-2*t)}
  // how much higher the northbound track lies (only where the Braintree track dives under its sister)
  /* up the ramp out of the tunnel both tracks climb together: the list starts with the map's guess of level ground there, and a northbound train floated over the ramp (a player, 1 Jan 2027) */up(s){return this.more?.up&&s>this.more.s0+68?this.list(this.more.up,s):0}
  xz(s){if(s<this.step){/* the tail tracks behind Alewife, dead straight as far as anyone can see */const[x,z]=this.xz(this.step),[X,Z]=this.xz(this.step*2),q=(s-this.step)/this.step;return[x+(X-x)*q,z+(Z-z)*q]}const f=Math.min(this.n-2.001,Math.max(1,s/this.step)),i=Math.floor(f),t=f-i,a=this.a,o=[];
    for(let k=0;k<2;k++){const p=a[i*2-2+k],q=a[i*2+k],r=a[i*2+2+k],w=a[i*2+4+k];o.push(.5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t*t*t))}return o}
  frame(s){const[x,z]=this.xz(s),[x0,z0]=this.xz(s-1.5),[x1,z1]=this.xz(s+1.5),l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l;
    return{x,y:this.height(s),z,tx,tz,rx:-tz,rz:tx,grade:(this.height(s+3)-this.height(s-3))/6}}
  point(s,lat=0,up=0){const f=this.frame(s);return[f.x+f.rx*lat,f.y+up,f.z+f.rz*lat]}
  yaw(s){const f=this.frame(s);return Math.atan2(-f.tx,-f.tz)} // rotation that points -Z along travel
}
