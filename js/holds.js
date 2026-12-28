import{real,strict}from'./realism.js';import{PHONE}from'./phone.js';
// Orders from Control, in big letters: stand by at a station, or stop short of a dead signal and wait until somebody waves you through.
// The minutes on the clock are Control's minutes. They pass quickly in the ordinary game, and a good deal slower in Realism mode.
// One for the Red and the Green Line; the page says how its train is held (D from js/drive.js) and where a flagger may stand.
const R=(a,b)=>a+Math.random()*(b-a),of=l=>l[Math.floor(Math.random()*l.length)];
const STAND=[(s,n)=>`Stand by at ${s}. Disabled train ahead at ${n}.`,(s,n)=>`Hold at ${s}. The train ahead has a door that will not close.`,(s,n)=>`Hold at ${s} for a schedule adjustment.`,(s,n)=>`Stand by at ${s}. Power problem near ${n}.`,(s,n)=>`Hold at ${s}. Switch problem ahead at ${n}.`];
const FLAG=['Signal problem ahead. Stop, and wait to be flagged through.','Something is on the track ahead. Stop, and wait for the flagger.','Disabled train ahead. Stop here and stand by.','Crews are working on the track ahead. Stop, and wait to be flagged through.'];
const GO=['The train ahead is moving again. You are clear to go.','All clear ahead. Proceed on signal.','Problem fixed. You may proceed.'],WAVE=['You are being flagged through. Go ahead, slowly at first.','The flagger is waving you on. Proceed.'];
const ASIDE=['You will not actually wait that long.','Clocks run fast down here. For once.','Riders have been told "momentarily".'];
const css=`#hold{position:fixed;z-index:30;left:50%;top:17vh;transform:translateX(-50%);width:min(680px,calc(100vw - 28px));box-sizing:border-box;background:#0b0c0dee;border:2px solid #ffb42a;border-radius:6px;color:#f6f4ec;padding:20px 26px 22px;font:500 17px/1.4 Helvetica,Arial,sans-serif;pointer-events:none;transition:top .5s,width .5s,padding .5s,opacity .3s}
#hold [hidden],#hold[hidden]{display:none}#hold b{display:block;color:#ffb42a;font-size:17px;font-weight:700;margin:0 0 6px}#hold p{margin:0;font-size:clamp(21px,3.1vw,31px);line-height:1.22;font-weight:700;text-wrap:balance}#hold div{display:flex;align-items:baseline;gap:14px;margin-top:14px}#hold time{font-size:clamp(34px,5vw,52px);line-height:1;font-weight:700;font-variant-numeric:tabular-nums;color:#ffb42a}#hold span{color:#c9c7bf}
#hold.ok{border-color:#3fd07a}#hold.ok b,#hold.ok time{color:#3fd07a}#hold.low{top:124px;width:min(430px,calc(100vw - 28px));padding:10px 16px 12px}#hold.low p{font-size:17px}#hold.low div{margin-top:6px}#hold.low time{font-size:30px}#hold.low b{font-size:15px;margin-bottom:2px}
body:has(#hold:not([hidden]):not(.low)) #msg{visibility:hidden}body:has(#hold.low:not([hidden])) #msg{margin-top:92px}@media(max-width:560px){#hold{top:96px;padding:16px 20px 18px}#hold.low{top:96px}body:has(#hold:not([hidden])) #ann{visibility:hidden}body:has(#hold.low:not([hidden])) #msg{margin-top:52px}}@media(prefers-reduced-motion:reduce){#hold{transition:none}}`;
export function holds({D,film=()=>real.film,ride,beep=()=>{},busy=()=>false,flag=null,far=420,force=null}){
  const el=document.createElement('section');el.id='hold';el.hidden=true;el.setAttribute('role','alert');el.innerHTML='<b></b><p></p><div><time></time><span></span></div>';const st=document.createElement('style');st.textContent=css;document.head.append(st);document.body.append(el);const[H,P,Q]=el.children,[C,N]=Q.children;
  let mode=null,t=0,left=0,mins=0,len=1,at=null,legs=0,plan=null,k0=-9,off=0,sum=0,last='',why='';
  const show=(h,p,c='',n='',cls='')=>{const q=[h,p,c,n,cls].join();if(q==last)return;last=q;H.textContent=h;P.textContent=p;C.textContent=c;N.textContent=n;Q.hidden=!c&&!n;C.hidden=!c;el.className=cls;el.hidden=false},hide=()=>{last='';el.hidden=true};
  const clock=()=>{const s=Math.ceil(left/len*mins*60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const start=()=>{mins=Math.round(R(2,5.4));len=left=strict()?26+mins*9:7+mins*1.7};
  const clear=()=>{mode=null;at=null;D.held=false;hide();flag?.(null)};
  const done=m=>{mode='ok';t=0;D.held=false;at=null;why=m;beep(2);flag&&m&&flag('go')};
  return{clear,get on(){return mode=='stand'||mode=='stop'||mode=='wait'},get mode(){return mode},get held(){return!!D.held},
    // a fresh ride: nothing planned yet, and nothing at the very first stop
    reset(){clear();legs=0;plan=null;k0=-9;off=sum=0},
    // where the train must stop, if Control says so
    cap(b){return at==null?b:b==null?at:Math.min(b,at)},
    // Control's words go up; for testing: go('stand') or go('stop')
    go(kind){if(mode)return;const n=D.stops[Math.min(D.k+1,D.stops.length-1)].name,s=D.stops[D.k].name;t=0;off=5;sum++;beep(1);if(kind=='stand'){start();mode='stand';D.held=true;why=of(STAND)(s,n)}else{mode='stop';at=D.s+Math.max(far*.36,D.v*D.v/(2*.42)+45);why=of(FLAG);flag?.('stop',at)}},
    step(dt){if(!ride()){if(mode)clear();return}if(!dt)return;
      if(!mode){if(film()||busy())return;const docked=D.at!=null;if(docked&&D.k!=k0){k0=D.k;legs++;off=Math.max(0,off-1);plan=null;const p=strict()?.07:.055;if(force){plan=legs>1||force=='stand'?force:null}else if(legs>1&&!off&&!sum&&D.k<D.stops.length-1){const x=Math.random();plan=x<p?'stand':x<p*1.4?'stop':null}if(plan)t=0}
        if(!plan)return;t+=dt;if(plan=='stand'&&docked&&D.door>.98&&t>4){plan=null;this.go('stand')}else if(plan=='stop'&&!docked&&D.v>4&&!D.eb&&D.dist()>far&&t>6&&(!flag||flag('can',D.s))){plan=null;this.go('stop')}return}
      t+=dt;
      if(mode=='stand'){left-=dt;const e=t>4.5&&t<9&&!strict()?ASIDE[mins%3]:`Stand by for ${mins} minutes`;show('Control',why,clock(),e);if(left<=0)done(of(GO));if(D.at==null)clear();return}
      if(mode=='stop'){const d=at-D.s,ft=Math.max(0,Math.round(d*3.281/10)*10);show('Control',why,'',d<0?'Stop now':D.v<.05?`Pull up a little: ${ft} ft to go`:D.raw&&!D.auto?`Stop within ${ft} ft`:`The train stops itself in ${ft} ft`,t>5.5?'low':'');
        if(d<-2.5&&D.v>.3){if(real.on&&!D.eb){D.trips=(D.trips||0)+1;D.emergency();why='You passed the stop. Wait here until you are flagged through.'}else if(!real.on&&d<-45){mode='ok';at=null;t=0;why='You went straight past the flagger. Control would like a word, later.';flag?.(null);return}}
        if(D.v<.05&&d<22){mode='wait';t=0;start();D.held=true;if(!D.auto&&D.notch>0)D.notch=0;beep(1)}return}
      if(mode=='wait'){left-=dt;show('Control',why,clock(),`Stand by for ${mins} minutes`,t>3.5?'low':'');if(left<=0){done(of(WAVE))}return}
      show('Control',why,'','',t>3.6?'ok low':'ok');if(t>6){mode=null;hide();if(flag)setTimeout(()=>mode||flag(null),9000)}}}}
