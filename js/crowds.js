import{PHONE}from'./phone.js';import{SPUD}from'./fade.js';
// How full the T is today, on every line: on the platforms, in your own train, and at your doors. '' is the game as it always was.
// Phones and Potato graphics never get more people than usual, only fewer.
export const LEVELS=[['empty','Empty'],['normal','Normal'],['rush','Rush hour'],['game','Red Sox game']];
export const CROWD={v:'',tell:[]};let own='',am=false;/* what the player picked; it is morning, when everybody is on their way to work */
const now=()=>own||(am?'rush':'');export const early=on=>{am=on;if(now()==CROWD.v)return;CROWD.v=now();recount()};
export const recount=()=>{for(const f of CROWD.tell)f()};
export function setCrowd(v){own=LEVELS.some(q=>q[0]==v)?v:'';v=now();if(v==CROWD.v)return;CROWD.v=v;recount()}
if(typeof location!='undefined')CROWD.v=own=(q=>LEVELS.some(l=>l[0]==q)?q:'')(new URLSearchParams(location.search).get('crowd')||'');
// the E is always the fullest: it is the only one that goes all the way out to Medford (the user, 1 Jan 2027)
export const FULL=typeof location!='undefined'&&/eline/.test(location.pathname);
const more=()=>!PHONE&&!SPUD.on,HOME=/Kenmore|Fenway/,hash=i=>(Math.sin(i*127.1+3.7)*43758.5453%1+1)%1;
// spare people per platform, there from the start and out of sight until they are needed (js/people.js)
export const SPARE=PHONE?0:26;
// a seat or a standing place that is usually taken with chance p
export const taken=p=>CROWD.v=='empty'?p*(FULL?.3:.12):more()&&(CROWD.v=='rush'||CROWD.v=='game')?1-(1-p)*(FULL?.08:.22):FULL?1-(1-p)*(PHONE?.7:.36):p;
// who gets on at one stop of a trolley: the chance of anybody at all, and how many (n = the most there is room for)
export const boarders=(R,n)=>{const v=CROWD.v,full=more()&&(v=='rush'||v=='game');return v=='empty'?R()>(FULL?.55:.30)?0:1:R()>(full?.97:FULL?.94:.82)?0:Math.min(n,full?(FULL?5:4)+Math.floor(R()*4):(FULL?3:1)+Math.floor(R()*5))};
// navy and red caps, red, white and navy jackets. A number of 20 and up tells the shader in js/people.js that this is a fan, and which cap
const JERSEY=[[.42,.022,.030],[.55,.53,.50],[.030,.045,.095],[.36,.020,.028]];
const fan=(m,i,wear)=>{const h=hash(i+.5);wear(m,i,{wear:['cap',h<.4?'long':'crop','jacket','armL',h<.25?'phone':'armR',...(h>.8?['beard']:[]),...(h>.6&&h<.72?['pack']:[])],co:JERSEY[Math.floor(h*3.99)]});m.geometry.attributes.aB.setY(i,20+hash(i+9));m.geometry.attributes.aB.needsUpdate=true};
// a line hands over its platforms when everybody has a place: from here on their number follows the setting
export function gather(crowd,wear){const m=crowd.m;crowd.p.forEach(p=>{p.base=p.on;if(p.o)p.o.on=p.base});
  const set=()=>{const v=CROWD.v,big=more()&&(v=='rush'||v=='game'),some=more()&&FULL&&v!='empty',kept=m.userData.kept??=new Set();let undress=false;crowd.p.forEach((p,i)=>{if(!p.wait&&!p.far)return;const home=HOME.test(crowd.st[p.k].name),on=p.base&&(p.x?big&&(FULL||v=='rush'||home||hash(i)<.45)||some&&hash(i+.7)<.55:v!='empty'||hash(i)<.07);if(p.o)p.o.on=on;if(p.on!=on&&!p.go){p.on=on;crowd.put(p,i)}
      const f=on&&v=='game'&&hash(i+.25)<(home?.72:.38);if(f)fan(m,i,wear);else if(p.fan){kept.delete(i);undress=true}p.fan=f});if(undress)m.dress();crowd.flush()};
  CROWD.tell.push(set);set();return crowd}
// How full your train is between two stops (the user, 2 Jan 2027: it should thin out the further out you go, the busy stations taking the most people off; "by Ashmont it's a small amount, by Wonderland only a few").
// Everybody rides from a busy place to a quiet one or back: what is on board is the smaller of what has been passed and what is still to come. 1 = an ordinary stop; numbers after the T's own counts, roughly
const BUSY={'Downtown Crossing':7,'South Station':8,'Park Street':7,'Harvard':6,'Central':4.5,'Kendall/MIT':5,'Charles/MGH':4,'State':6,'North Station':6,'Back Bay':6,'Government Center':4.5,'Haymarket':4,'Aquarium':3.5,'Maverick':4,'Airport':3.2,'Ruggles':3,'Forest Hills':4,'Malden Center':3.5,'Sullivan Square':2.8,'Wellington':2.5,'JFK/UMass':3,'Davis':3,'Alewife':3,'Quincy Center':3,'Andrew':1.8,'Broadway':1.8,'Fields Corner':1.5,'Tufts Medical Center':2.5,'Chinatown':2.5,'Massachusetts Avenue':2,'Wood Island':.8,'Suffolk Downs':.3,'Beachmont':.9,'Revere Beach':.9,'Wonderland':1.5,'Bowdoin':.8,'Ashmont':1.9,'Shawmut':.7,'Boylston':3,'Arlington':4,'Copley':5.5,'Hynes Convention Center':4,'Hynes':4,'Kenmore':5.5,'Lechmere':2.2,'Science Park':1.2,'East Somerville':.9,'Gilman Square':1,'Magoun Square':.9,'Ball Square':.9,'Medford/Tufts':1.8,'Union Square':1.8,'Prudential':3.5,'Symphony':1.8,'Northeastern':2.4,'Museum of Fine Arts':1.5,'Longwood Medical Area':4,'Brigham Circle':2,'Heath Street':.6,'Coolidge Corner':3,'Harvard Avenue':2.2,'Fenway':1.8,'Longwood':1.8,'Brookline Village':1.5,'Reservoir':1.3,'Boston College':1.3,'Cleveland Circle':1.2,'Savin Hill':.8,'Oak Grove':2};
export const LOAD={k:1,to:1,off:16,tell:[]};
export const loads=names=>{const w=names.map(n=>BUSY[n]??1),all=w.reduce((a,b)=>a+b,0);let b=0;const o=w.map(x=>{b+=x;return Math.min(b,all-b)}),m=Math.max(...o)||1,L=o.map(x=>Math.pow(Math.max(0,x)/m,.9));return names.map((n,k)=>{const was=k?L[k-1]:0;let ahead=0;for(let i=k;i<w.length;i++)ahead+=w[i];return{was,now:L[k],off:k?k==w.length-1?was:Math.max(was-L[k],was*w[k]/ahead):0}})};
export const setLoad=(k,to=k)=>{LOAD.to=to;if(k!=LOAD.k){LOAD.k=k;for(const f of LOAD.tell)f()}};
// a little at a time, while the doors are open
export const easeLoad=dt=>{const d=LOAD.to-LOAD.k;if(!d)return;LOAD.acc=(LOAD.acc||0)+dt;if(LOAD.acc<.35)return;const s=LOAD.acc*.16;LOAD.acc=0;LOAD.k=Math.abs(d)<=s?LOAD.to:LOAD.k+Math.sign(d)*s;for(const f of LOAD.tell)f()};
// Green Line riders are cast in one piece (js/beacon/core.js): only the first so many of them are drawn. The E is never really empty
const DONE=new WeakSet();export const thin=g=>{const q=g.userData.riders;if(!q||DONE.has(g))return;DONE.add(g);const set=()=>{const n=q.ends.length-q.keep,k=LOAD.k<.02?0:FULL?.4+.6*LOAD.k:LOAD.k,w=q.keep+Math.round(n*k);g.setDrawRange(0,w?q.ends[w-1]:0)};LOAD.tell.push(set);set()};
// the people in a train: m = one car's worth, usual = how many of them there normally are
export function aboard(m,usual,standing){const all=m.instanceMatrix.count,set=()=>{const v=CROWD.v,big=more()&&(v=='rush'||v=='game');m.count=v=='empty'?Math.round(usual*(standing?0:.15)):big?standing&&v=='game'?Math.min(all,usual+7):all:usual;/* whoever stands leaves first, or sits down */m.count=Math.round(m.count*(standing?Math.max(0,Math.min(1,(LOAD.k-.28)/.6)):Math.min(1,LOAD.k/.6)))};CROWD.tell.push(set);LOAD.tell.push(set);set()}
