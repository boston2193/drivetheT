// The fare gates upstairs, heard from the platform of an underground station: somebody taps in and the gate slides, and now and then the tailgate alarm goes off.
// Both are from the player's own "Fare gate ambiance 2" (28 Dec 2026): sounds/gates.wav, tap at 0 s, alarm at 1.5 s (cut with lift() in tools/clean_events.js, no voices in it).
const TAP=[0,1.38],ALARM=[1.5,2.34],R=Math.random;
export function gates(){let b=null,asked=false,wait=1.5,since=9,wet=null,wc=null;
  const play=(snd,out,[a,d],g)=>{const c=snd.c,t=c.currentTime,s=c.createBufferSource(),q=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner();if(wc!=c){wc=c;const ir=c.createBuffer(2,c.sampleRate*1.6,c.sampleRate);for(let k=0;k<2;k++){const x=ir.getChannelData(k);for(let i=0;i<x.length;i++)x[i]=(R()*2-1)*Math.pow(1-i/x.length,3)}wet=c.createConvolver();wet.buffer=ir}
    s.buffer=b;s.playbackRate.value=1;f.type='lowpass';f.frequency.value=2700+R()*900;p.pan.value=R()*1.2-.6;q.gain.value=g;const w=c.createGain();w.gain.value=.9;s.connect(f).connect(q).connect(p).connect(out);p.connect(w).connect(wet);wet.disconnect();wet.connect(out);s.start(t,a,d)};
  // near: 0 nowhere close .. 1 at a platform under ground; open: you are on the platform or your head is out of the window
  return{step(dt,snd,out,near,open){if(!snd.on||!snd.c||near<=0)return;if(!asked){asked=true;fetch('sounds/gates.wav').then(r=>r.arrayBuffer()).then(x=>snd.c.decodeAudioData(x)).then(x=>b=x).catch(()=>{});return}if(!b)return;since+=dt;if((wait-=dt)>0)return;
    const g=near*(open?.34:.20)*(.55+.45*R());play(snd,out,TAP,g);wait=2.6+R()*R()*11;if(since>13&&R()<.36){since=0;const h=near*(open?.40:.24);setTimeout(()=>{if(snd.on)play(snd,out,ALARM,h)},1500+R()*900);wait+=3.5}}}}
