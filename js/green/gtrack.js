import{H as E,B as BC}from'../beacon/way.js';import{Track,soften}from '../track.js';
// A Green Line track: the real alignment (OpenStreetMap), metres from just before Government Center. Same tools as the Red Line's track.
export const pchip=K=>{const n=K.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));for(let i=0;i<n;i++)m.push(i==0||i==n-1?0:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return s=>{let a=0,b=n-2;while(a<b){const c=(a+b+1)>>1;K[c][0]<=s?a=c:b=c-1}const i=a,[x,p]=K[i],[y,q]=K[i+1],h=y-x,t=Math.min(1,Math.max(0,(s-x)/h)),u=t*t,v=u*t;return(2*v-3*u+1)*p+(v-2*u+t)*h*m[i]+(-2*v+3*u)*q+(v-u)*h*m[i+1]}};
// how far the inbound track lies to our left. At Park Street and Kenmore it swings far out, round the other tracks (Government Center: js/green/gov.js)
const SEP0=[[0,4.2],[690,4.2],[697,8.4],[704,14],[718,24.6],[728,28.9],[738,29.2],[760,28.6],[834,25.5],[850,23],[899,16.7],[918,13.8],[938,10.7],[960,10.4],[1068,8.1],[1107,7.3],[1118,6.9],[1132,4.6],[1145,4.2],[1164,4.4],[1183,4.4],[1234,5.6],[1257,5.4],[1290,3.6],[1412,4.3],[3760,4.3],[3788,6.6],[3821,19.6],[3832,22.4],[3844,24.3],[3924,24.4],[3936,23.7],[3947,22.4],[3957,20.5],[3967,18.4],[3980,15.4],[3999,11.9],[4018,8.7],[4037,5.8],[4055,4],[4206,4]];
// the E leaves the others behind Copley; its two tracks run side by side, and for a while each in a tube of its own
export const SEP=E?[...SEP0.filter(q=>q[0]<2400),[2460,4.3],[2480,4.5],[2500,4.75],[2520,4.4],[2540,3.2],[2860,3.1],[2920,3],[3050,3],[3180,3.2],[3280,3.2],[3300,6.3],[3320,9.9],[3340,13.6],[3360,17.2],[3380,18.7],[3400,19.2],[3460,18.9],[3480,18.3],[3500,15.3],[3520,12.3],[3540,9.3],[3560,6.3],[3580,3.2],[3620,3.1],[3800,3.1]]:BC?[...SEP0.filter(q=>q[0]<3770),[3779,4.6],[3800,5.1],[3833,4.3],[3845,4.4],[3896,4.3],[3948,4.4],[3975,3.7],[3992,3.6],[4020,3.5],[4060,3.2],[4100,3.1],[4300,3.1]]:SEP0;
// the C's two tracks at Kenmore, as the B sees them from its own (js/green/hall.js)
export const C_OUT=pchip([[3700,0],[3779,0],[3800,1.9],[3820,6.8],[3840,8.7],[3890,9],[3920,9],[3940,8.6],[3960,7.2],[3980,5.7]]),C_IN=s=>C_OUT(s)-CSEP(s);const CSEP=pchip(SEP0);
export class GTrack extends Track{
  constructor(a,step,H,S=[]){super(soften(a,step,()=>8),step);this.h=pchip(H);this.S=pchip([...SEP,...S])}
  height(s){return this.h(s)}
  sep(s){return this.S(s)}
}
// the seven stations under downtown: middle of the platform we stop at, kind of station, half its length
const DEEP0=[['Government Center',318,'gov',44],['Park Street',824,'hall',66],['Boylston',1123,'hall',30],['Arlington',1788,'side',44],['Copley',2336,'side',44],['Hynes Convention Center',3200,'side',44],['Kenmore',3889,'hall',50]];
export const DEEP=E?[...DEEP0.slice(0,5),['Prudential',3016,'side',35]]:DEEP0;
// heights of the rails under downtown (there is no public survey of the tunnel: these are my estimate from the streets above)
const DEPTH0=[[0,2.6],[220,3],[390,3],[560,3.6],[690,3.8],[1245,3.8],[1420,-1.5],[1740,-6],[1835,-6],[2290,-6],[2382,-6],[2760,-6.8],[3150,-5.5],[3250,-5.5],[3500,-7],[3765,-6],[4060,-6]];
export const DEPTH=E?[...DEPTH0.filter(q=>q[0]<2400),[2760,-6.8],[2975,-6.2],[3060,-6.2],[3400,-6.8],[3465,-6.8],[3560,-6.4]]:BC?[...DEPTH0.filter(q=>q[0]<3800),[3925,-6],[3938,-6.1],[3955,-7.1],[3975,-8.4],[3992,-9.5],[4005,-10]]:DEPTH0;
// west of Boylston each track runs alone for a while, round the old Public Garden ramp
export const ALONE=E?[[1412,1690],[3296,3566]]:[[1412,1690]];export const apart=s=>ALONE.some(q=>s>q[0]&&s<q[1]);
