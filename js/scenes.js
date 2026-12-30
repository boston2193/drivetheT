import{Motes,Bolt,wheelSparks,glow}from'./fx.js';
// The big moments, each one a ride you can jump into: a place, a train, some weather, and something about to go wrong.
// Both lines use this file. A page hands over an adapter A (how to put the train somewhere, what it can make happen); a scene is a set-up and a list of beats.
export const SCENES=[
  {id:'comet',line:'red',name:'The Red Comet',sub:'The other train has the master of transportation',hint:'You have the train. Stop at Park and open the doors'},
  {id:'slam',line:'red',name:'Red signal, right there',sub:'40 to nothing. Hold your coffee',hint:'You have the train, and a clear signal. Hold W'},
  {id:'hop',line:'red',name:'The Harvard hop',sub:'A 1500 leaves the ground'},
  {id:'storm',line:'red',name:'Storm on the Longfellow',sub:'Thunder, wind, and some of the river'},
  {id:'goose',line:'red',name:'The goose',sub:'It was here first',hint:'You have the train. S brakes, H is the horn'},
  {id:'derail',line:'green',name:'A Type 8 meets a switch',sub:'The switch wins'},
  {id:'curve',line:'green',name:'The Boylston curve',sub:'The loudest turn in America'},
  {id:'noel',line:'green',name:'The holiday trolley',sub:'Snow, lights, and it is almost on time'}];
const R=Math.random,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export class Fx{
  constructor(scene){this.spark=new Motes(scene,'spark',900);this.ember=new Motes(scene,'ember',900,{g:.8,drag:1.1});this.dust=new Motes(scene,'dust',260,{g:-.25,drag:1.5});this.spray=new Motes(scene,'spray',420,{g:9.8,drag:.5});this.bolt=new Bolt(scene);this.red=[glow(0xff1a10,5),glow(0xff3a14,9)];for(const r of this.red){r.visible=false;scene.add(r)}}
  step(dt){for(const k of['spark','ember','dust','spray','bolt'])this[k].step(dt)}
  // the tail of the Red Comet: sparks under it, embers off the roof and a red light that follows it out of the station. sgn = which way it runs along s
  comet(at,frame,s,len,lat,v,dt,sgn=-1){const f=frame(s);for(let i=0;i<Math.min(9,v*dt*14);i++){const q=s-sgn*R()*len,p=at(q,lat+(R()<.5?-1:1)*(1.2+R()*.4),R()<.5?.2:.6+R()*3),k=v*(.15+R()*.45)*sgn;this.ember.one(p,[f.tx*k+(R()-.5)*1.6,R()*1.8,f.tz*k+(R()-.5)*1.6],.9+R()*1.7,.018+R()*.035,.06,R())}
    const tail=s-sgn*(len+.6);for(let i=0;i<Math.min(7,v*dt*9);i++){const p=at(tail,lat+(R()-.5)*2.6,.4+R()*3),k=v*(.35+R()*.4)*sgn;this.ember.one(p,[f.tx*k+(R()-.5),R()*1.2,f.tz*k+(R()-.5)],1.3+R()*1.8,.03+R()*.05,.09,.5+R()*.5)}
    if(R()<v*dt*2)wheelSparks(this.spark,at,{tx:f.tx*sgn,tz:f.tz*sgn,rx:f.rx,rz:f.rz},s-sgn*R()*len,lat+(R()<.5?-.75:.75),v,7);
    const k=cl(v/8);[[tail,1.4],[s-sgn*len*.5,.3]].forEach(([q,y],i)=>{const r=this.red[i];r.position.set(...at(q,lat,y));r.material.opacity=k*(i?.30:.85);r.visible=k>.02})}
  cometOff(){for(const r of this.red)r.visible=false}
  // stones and dust thrown up by a truck that is running on the ballast
  plow(at,frame,s,v,n){const f=frame(s);for(let i=0;i<n;i++){const o=R()<.5?-1:1,p=at(s-R()*2,o*(.7+R()*.5),.05),k=v*(.2+R()*.5);this.dust.one(p,[f.tx*k+f.rx*o*(1+R()*2),.6+R()*1.6,f.tz*k+f.rz*o*(1+R()*2)],1.4+R()*1.8,.35+R()*.7,0,.30+R()*.25)}}
}
// A scene is an ordinary ride that starts just before something happens. You are in the cab with every control and every view, and the event comes when the train gets there.
export class Director{
  constructor(A){this.A=A;this.on=null;const st=document.createElement('style');st.textContent=`#roll{position:fixed;inset:0;z-index:4;display:grid;place-content:center;justify-items:start;gap:14px;background:rgba(8,9,11,.78);padding:24px}#roll h2{font-size:clamp(34px,6vw,64px);line-height:1;letter-spacing:-.025em}#roll p{font-size:20px;margin:0 0 8px}#roll button{font-weight:700;font-size:19px;padding:14px 22px;background:${A.line=='red'?'#c8202c':'#00843d'};color:#fff}`;document.head.append(st)}
  // from another page there has been no click yet, and browsers stay silent until there is one
  offer(id){const q=SCENES.find(s=>s.id==id);if(!q||q.line!=this.A.line)return false;const e=document.createElement('div');e.id='roll';const h=document.createElement('h2'),p=document.createElement('p'),b=document.createElement('button');h.textContent=q.name;p.textContent=q.sub;b.textContent='Take the controls';b.onclick=()=>{e.remove();this.play(id)};const k=document.createElement('button');k.id='back';k.type='button';k.textContent='\u2190 Main menu';k.onclick=()=>{if(document.getElementById('menu')){e.remove();history.replaceState(null,'',location.pathname);document.getElementById('play').focus({preventScroll:true})}else location.href='./'+(this.A.line=='red'?'':'#green')};e.addEventListener('keydown',v=>{if(v.key=='Escape'){v.stopPropagation();k.click()}});e.append(k,h,p,b);document.body.append(e);b.focus();return true}
  play(id){const q=SCENES.find(s=>s.id==id);if(!q)return;if(q.line!=this.A.line){goTo(q);return}if(this.on)this.finish();const f=document.getElementById('fade');f.classList.add('on');setTimeout(()=>{this.A.begin?.();this.t=0;this.i=0;this.id=id;this.beats=PLAYS[id](this,this.A);this.on=q;this.s0=this.A.S();this.A.say(q.hint||'You have the train. Hold W to go',5200);setTimeout(()=>f.classList.remove('on'),180)},330)}
  // each beat waits for its time (a number of seconds) or its place (a test); jumping to another stop ends the scene
  step(dt){if(!this.on||!dt)return dt;const s=this.A.S();if(Math.abs(s-this.s0)>60){this.finish();return dt}this.s0=s;this.t+=dt;const b=this.beats[this.i];if(!b)this.finish();else if(typeof b[0]=='number'?this.t>=b[0]:b[0](this.t)){this.t=0;this.i++;b[1]?.()}return dt}
  finish(){if(!this.on)return;this.on=null;this.A.end?.()}
}
const goTo=q=>{location.href=(q.line=='red'?'./':'dline.html')+'?scene='+q.id};
// the list of scenes, for the menu and the pause cards. here = the line of this page (null: always go there), play = what to do for a scene on it
export function picker(box,here,play){const w=document.createElement('div');w.className='scenes';w.innerHTML=(box.id=='scenes'?'':'<h3>Jump into a scene</h3>')+'<div class="row"></div>';if(!document.getElementById('scenecss')){const s=document.createElement('style');s.id='scenecss';s.textContent='.scenes{display:grid;gap:8px}.scenes h3{margin:0;font-size:16px;font-weight:600}.scenes .row{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.scenes button{text-align:left;font-weight:700;border-left:5px solid #c8202c;padding:8px 12px}.scenes button.g{border-left-color:#2fa866}.scenes small{display:block;font-weight:400;font-size:13px;opacity:.8}';document.head.append(s)}
  for(const q of SCENES){const b=document.createElement('button');b.type='button';b.dataset.scene=q.id;b.className=q.line=='red'?'r':'g';b.textContent=q.name;const m=document.createElement('small');m.textContent=q.sub;b.append(m);b.addEventListener('click',e=>{e.stopPropagation();b.blur();q.line==here?play(q.id):goTo(q)});w.lastChild.append(b)}box.append(w);return w}
// ------------------------------------------------------------------------------------------------ the scenes
const PLAYS={
  // Rolling into Park with the old train standing across the platform. Stop, open up, and listen
  comet(d,A){A.go({k:'Charles/MGH',stop:'Park Street',back:95,v:8,fleet:1700});const c=A.comet();return[[()=>c.n?.boost],[14]]},
  // Full speed, then a red light with just enough room
  slam(d,A){A.go({k:'Harvard',s:5190,v:17.2,fleet:1800});A.arm(5190+60+82);return[[()=>A.red()==1],[()=>A.V()<.05],[6]]},
  // The rail south of Harvard that has been like that for years
  hop(d,A){const H=4452;A.go({k:'Harvard',s:H-60,v:10.8,fleet:1500});A.rough([{s:H,k:'hop',g:3.0,m:1},{s:H+190,k:'dip',g:1.4,m:1}]);return[[()=>A.S()>H+75,()=>A.talk('We were airborne. I counted.',2)],[2.6,()=>A.talk('Is this a train or a ride?',0)],[()=>A.S()>H+260]]},
  // Out of the tunnel and into it
  storm(d,A){A.go({k:'Kendall/MIT',s:7826,v:10,fleet:1700,rain:true,time:'sunset'});const T=A.TARGETS,at=(s,f)=>[()=>A.S()>s,f];
    return[at(7900,()=>A.strike(.25,T.pru)),at(8110,()=>A.strike(.08,T.hancock)),at(8150,()=>A.wave(1)),at(8180,()=>{A.wave(1);A.surge(1)}),at(8225,()=>A.talk('Is that the Charles? Inside?',0)),at(8300,()=>A.strike(.4,T.pru)),at(8335,()=>A.wave(.8)),at(8420,()=>{A.wave(1);A.surge(1)}),at(8455,()=>A.strike(.05,T.hancock)),at(8480,()=>A.talk('I should have taken the... no. No, there is nothing else to take.',2)),at(8560,()=>A.wave(1)),[4]]},
  goose(d,A){A.go({k:'Kendall/MIT',s:8150,v:10,fleet:1800});const g=A.goose(8318);return[[()=>g.st==2],[()=>g.st!=2],[5]]},
  // Far too fast into a ten mile an hour switch. Or brake hard at once, and nothing happens
  derail(d,A){const F=A.frog;A.go({s:F-64,v:13.4,type:8,time:'day'});return[[.8,()=>A.talk('Slow for the switch. SLOW for the...')],[()=>A.S()>F-1.5,()=>A.V()>3?A.derail():A.talk('We stayed on the rails. Somebody write down the date.')],[()=>A.V()<.05&&A.offT()>3.25||!A.off(),()=>A.off()&&A.talk('Is this the shuttle?')],[()=>!A.off()],[3]]},
  curve(d,A){A.go({s:A.deep(1160),v:5,type:8});return[[()=>A.S()>A.deep(1236),()=>A.talk('I can feel it in my teeth.')],[()=>A.S()>A.deep(1275),()=>A.talk('They have been meaning to look at that. Since 1897.')],[()=>A.S()>A.deep(1310)]]},
  noel(d,A){const p=A.stop('Beaconsfield');A.go({s:p-300,v:11,type:7,snow:true,star:true,time:'sunset'});return[[()=>A.S()>p-215,()=>A.talk('It is the holiday train! It is 25 minutes late, but it is the holiday train!')],[()=>A.S()>p+30]]}
};
