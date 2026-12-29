import{Track,soften}from '../track.js';
// A Green Line track: the real alignment (OpenStreetMap), metres from just before Government Center. Same tools as the Red Line's track.
export const pchip=K=>{const n=K.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));for(let i=0;i<n;i++)m.push(i==0||i==n-1?0:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return s=>{let a=0,b=n-2;while(a<b){const c=(a+b+1)>>1;K[c][0]<=s?a=c:b=c-1}const i=a,[x,p]=K[i],[y,q]=K[i+1],h=y-x,t=Math.min(1,Math.max(0,(s-x)/h)),u=t*t,v=u*t;return(2*v-3*u+1)*p+(v-2*u+t)*h*m[i]+(-2*v+3*u)*q+(v-u)*h*m[i+1]}};
// how far the inbound track lies to our left. At Park Street and Kenmore it swings far out, round the other tracks (Government Center: js/green/gov.js)
export const SEP=[[0,4.2],[690,4.2],[697,8.4],[704,14],[718,24.6],[728,28.9],[738,29.2],[760,28.6],[834,25.5],[850,23],[899,16.7],[918,13.8],[938,10.7],[960,10.4],[1068,8.1],[1107,7.3],[1118,6.9],[1132,4.6],[1145,4.2],[1164,4.4],[1183,4.4],[1234,5.6],[1257,5.4],[1290,3.6],[1412,4.3],[3760,4.3],[3788,6.6],[3821,19.6],[3832,22.4],[3844,24.3],[3924,24.4],[3936,23.7],[3947,22.4],[3957,20.5],[3967,18.4],[3980,15.4],[3999,11.9],[4018,8.7],[4037,5.8],[4055,4],[4206,4]];
export class GTrack extends Track{
  constructor(a,step,H,S=[]){super(soften(a,step,()=>8),step);this.h=pchip(H);this.S=pchip([...SEP,...S])}
  height(s){return this.h(s)}
  sep(s){return this.S(s)}
}
// the seven stations under downtown: middle of the platform we stop at, kind of station, half its length
export const DEEP=[['Government Center',318,'gov',44],['Park Street',824,'hall',66],['Boylston',1123,'hall',30],['Arlington',1788,'side',44],['Copley',2336,'side',44],['Hynes Convention Center',3200,'side',44],['Kenmore',3889,'hall',50]];
// heights of the rails under downtown (there is no public survey of the tunnel: these are my estimate from the streets above)
export const DEPTH=[[0,2.6],[220,3],[390,3],[560,3.6],[690,3.8],[1245,3.8],[1420,-1.5],[1740,-6],[1835,-6],[2290,-6],[2382,-6],[2760,-6.8],[3150,-5.5],[3250,-5.5],[3500,-7],[3765,-6],[4060,-6]];
// west of Boylston each track runs alone for a while, round the old Public Garden ramp
export const apart=s=>s>1412&&s<1690;
