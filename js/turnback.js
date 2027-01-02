import{real}from'./realism.js';import{PHONE}from'./phone.js';
// The last stop, the way it is really done (the user, 1 Jan 2027: "ask if they want to loop, and make them get up and check the train for people, i believe that is standard procedure").
// Everybody off, a question, a walk to the back of the train, and only then the trip back. One press and you walk by yourself; most of the time nobody is there, and trash is not your job (the user). Only somebody asleep makes you stop. What the train looks like inside is up to each line:
//   o.noun 'trolley' | 'train' · o.how 'loop' (drive round and come back) | 'ends' (the other cab is at the far end: the walk takes you there)
//   o.enter() you get up, o.leave() you sit down again · o.finds() -> [{d, kind:'sleeper'|'thing', say, reply, gone()}] · o.at() how far you have walked, o.end() how far there is to go · o.go() head back the other way
const css=`body:has(#pause:not([hidden])) #endcheck{display:none!important}
#endcheck{position:fixed;z-index:31;left:50%;top:max(11vh,76px);transform:translateX(-50%);width:min(560px,calc(100vw - 28px));box-sizing:border-box;background:#0b0c0df2;border:2px solid #ffb42a;border-radius:6px;color:#f6f4ec;padding:16px 20px 18px;font:500 17px/1.4 Helvetica,Arial,sans-serif}#endcheck[hidden]{display:none}#endcheck b{display:block;font-size:22px;line-height:1.15;letter-spacing:-.01em}#endcheck p{margin:6px 0 0;color:#dcd9cf}#endcheck div{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}#endcheck button{font:700 17px/1.1 Helvetica,Arial,sans-serif;padding:13px 18px;border:0;border-radius:4px;background:#33373c;color:#fff;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}#endcheck button.go{background:#ffb42a;color:#141414}#endcheck button:focus-visible{outline:3px solid #fff;outline-offset:2px}#endcheck button[hidden]{display:none}#endcheck.walk{top:auto;bottom:max(18px,env(safe-area-inset-bottom));padding:12px 16px 14px}#endcheck.walk b{font-size:19px}`;
const pick=L=>L[Math.floor(Math.random()*L.length)];
// [what you say, what they say]
const WAKE=[['Last stop. Time to go.','Is this Arlington?'],['Sir. Ma’am. Whoever you are. Last stop.','Five more minutes, Mom.'],['End of the line, folks.','That is what my doctor said.'],['You have to get off here.','I got on here. Yesterday.'],['Last stop!','I was resting my eyes. Since Kenmore.'],['Wake up. We are turning around.','Great, then I did not miss my stop.'],['Everybody off, please.','Did we win?'],['Hey. Last stop.','I am not asleep. I am meditating on the budget.'],['You cannot stay on for the trip back.','I have a monthly pass and no plans.']];
const WAKE0=[['Last stop.','Oh. Thank you.'],['This train is going out of service.','Sorry, I dozed off.'],['Last stop, everybody off, please.','Already? All right.']];
export const wakeUp=()=>pick(real.on?WAKE0:WAKE);
const FOUND={bag:['A backpack.','You take it up front for the lost and found. It weighs forty pounds and smells like a gym.'],coffee:['An iced coffee, still full.','In January. Not your job.'],umbrella:['A broken umbrella.','It is at peace. You leave it there.'],cone:['A traffic cone.','Nobody has ever seen one get on. Somebody else’s problem.'],pizza:['A pizza box.','You are an operator, not a cleaning crew.'],boot:['One winter boot.','One. You decide not to think about it.']},LEAVE=' It stays there for the cleaners.';
export const THINGS=Object.keys(FOUND);
const CLEAR=['All clear. Nobody living in here, as far as you can tell.','All clear. You found two dollars and a deep sadness.','All clear. The seats have seen things. So have you.','All clear. Somebody wrote “wash me” on the inside.'],CLEAR0=['All clear. The train is empty.'];
export function turnback(o){
  const el=document.createElement('section');el.id='endcheck';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-live','polite');el.innerHTML='<b></b><p></p><div></div>';const st=document.createElement('style');st.textContent=css;document.head.append(st);document.body.append(el);const[H,P,Q]=el.children;
  let mode=null,finds=[],cur=null,note='',noteT=0,last='',held=0,doneT=0;const loop=()=>o.how()=='loop',N=o.noun;
  // buttons: [name, what it does, main one?, held down?]
  const show=(h,p,B=[],cls='')=>{const q=[h,p,cls,...B.map(b=>b[0])].join('|');el.hidden=false;if(q==last)return;const had=Q.contains(document.activeElement),same=last.split('|').slice(3).join('|')==B.map(b=>b[0]).join('|')&&Q.children.length==B.length;last=q;H.textContent=h;P.textContent=p;el.className=cls;if(same)return;o.push(0);
    Q.replaceChildren(...B.map(([t,f,main,hold])=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(main)b.className='go';if(hold){const on=v=>e=>{e.preventDefault();o.push(v*hold)};b.onpointerdown=e=>{b.setPointerCapture?.(e.pointerId);on(1)(e)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=on(0);b.onkeydown=e=>{if(/^(Space|Enter)$/.test(e.code))on(1)(e)};b.onkeyup=on(0)}else b.onclick=f;return b}));if(had||!held++)Q.querySelector('.go')?.focus({preventScroll:true})};
  const hide=()=>{el.hidden=true;last='';o.push(0)};
  const T={get mode(){return mode},get cur(){return mode=='walk'?cur:null},get busy(){return mode=='ask'||mode=='walk'||mode=='stay'},
    // why the train does not take power yet, or nothing
    get gate(){return mode=='ask'||mode=='stay'?`Last stop: check the ${N} for passengers first`:mode=='walk'?`Finish checking the ${N} first`:''},
    // somewhere else, or a fresh ride
    met:false,glance:null,clear:null,reset(){if(mode=='walk')o.leave(true);for(const f of finds)f.gone(true);finds=[];cur=null;mode=null;held=0;hide()},
    // the doors are open at the last stop and everybody is getting off
    ask(){if(mode&&mode!='stay')return;mode='ask';held=0},
    yes(){if(mode!='ask')return;finds=o.finds();mode='walk';cur=null;note='';noteT=0;doneT=0;T.clear=null;T.met=false;o.enter()},
    stay(){mode='stay';hide()},
    act(){if(mode=='walk'&&cur){const f=cur;cur=null;f.done=true;T.met=true;const[a,b]=f.words;o.say([a,b]);note=b;f.gone();noteT=3.2}},
    back(){if(mode!='walk')return;mode='clear';for(const f of finds)f.gone(true);finds=[];hide();loop()?o.leave():o.go()},
    step(dt){if(!mode||mode=='clear'||mode=='stay')return;if(mode=='ask'){show(`Last stop: ${o.name()}`,loop()?`Everybody off. Check the ${N} for sleepers, then drive the loop and head back ${o.to()}?`:`Everybody off. Check the ${N} for sleepers on your way to the other cab, then head back ${o.to()}?`,[[`Check the ${N}`,T.yes,1],['Stay here',()=>T.stay()]]);return}
      noteT-=dt;const at=o.at(),end=o.end(),left=finds.filter(f=>!f.done),by=left.filter(f=>o.dist(f)<1.9).sort((p,q)=>o.dist(p)-o.dist(q))[0]||null;
      // something on a seat: a look and a remark, and on you go
      if(by&&by.kind=='thing'){by.done=true;const[a,b]=FOUND[by.what];if(by.what=='bag')by.gone();note=a+(real.on&&by.what!='bag'?LEAVE:' '+b);noteT=4.2;T.glance=by}
      if(noteT<=2.4)T.glance=null;cur=by&&by.kind=='sleeper'?by:null;
      if(cur){o.push(0);return show('Somebody is asleep here','They missed the announcement. And their stop, probably.',[['Wake them up',T.act,1]],'walk')}
      if(at>=end-.35){o.push(0);if(noteT>0&&!T.clear)return show(`Check the ${N}`,note,[],'walk');T.clear??=pick(real.on?CLEAR0:CLEAR);doneT+=dt;if(doneT>3.4)return T.back();return show(T.met?'Now it is empty':'Nobody here',T.clear+(o.partner?.()||''),[[loop()?'Back to the cab':'Take the other cab',T.back,1]],'walk')}
      o.push(1);show(`Checking the ${N}`,noteT>0?note:at<end*.5?'Looking for sleepers.':'Almost at the back.',[['Skip the walk',T.back]],'walk')}};
  return T}
