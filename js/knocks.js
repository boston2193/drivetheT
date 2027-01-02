// Under ground no train is ever quiet: joints, worn rail, loose tie plates and whatever hangs under the floor. The user, on the Type 7: "random clunks and bumps in tunnels, they are not silent, no train is".
// Every few dozen meters something knocks, never twice the same way, louder and more often the older the train.
//   loud = how hard it comes through the floor, often = how many of them
const CAR={7:[1,1.25],8:[1,1.1],9:[.62,.75],10:[.5,.65],1500:[1.1,1.3],1700:[.95,1.1],1800:[.75,.9],1900:[.62,.75],1400:[.62,.75],1200:[1.15,1.35],700:[.66,.8]},R=Math.random;
// bump(k): the train gives a little twitch with the harder ones
export function knocks(snd,bump=()=>{}){let left=25+R()*40,last=-1;
  return(dt,v,dark,kind)=>{v=Math.abs(v);if(!dt||v<1.2||!snd.on||!snd.ck?.knock)return;const[loud,often]=CAR[+kind]||[.8,1];if((left-=v*dt)>0)return;const tun=dark>.5;left=(14+Math.pow(R(),1.6)*(tun?125:260))/often;
    let n;do n=Math.floor(R()*5);while(n==last);last=n;const k=(.35+.65*R()*R())*loud*Math.min(1.1,.28+v/13)*(tun?1:.55)*(snd.far??1),t=snd.c.currentTime+.02,hit=(d,g,lo=0)=>snd.ck.knock(t+d,g*k,lo);
    if(n==0)hit(0,1);// one plain thud
    else if(n==1){const a=Math.min(.34,1.9/v);hit(0,.95);hit(a,.7);if(R()<.6){const b=Math.min(1.2,7/v);hit(b,.4);hit(b+a,.3)}}// a low joint: both axles of a truck, then the next truck
    else if(n==2){hit(0,1.15,1);hit(.05,.5)}// deep, from under the floor
    else if(n==3)for(let i=0,q=0;i<3+R()*3;i++){hit(q,.6*Math.pow(.72,i));q+=.055+R()*.06}// something loose rattles itself quiet again
    else{hit(0,.75);hit(.16+R()*.1,.95,R()<.5?1:0)}// clunk-clunk
    if(k>.34&&n!=3)bump(Math.min(1,k*(n==2?1:.7)))}}
