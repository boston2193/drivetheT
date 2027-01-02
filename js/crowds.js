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
// the people in a train: m = one car's worth, usual = how many of them there normally are
export function aboard(m,usual,standing){const all=m.instanceMatrix.count,set=()=>{const v=CROWD.v,big=more()&&(v=='rush'||v=='game');m.count=v=='empty'?Math.round(usual*(standing?0:.15)):big?standing&&v=='game'?Math.min(all,usual+7):all:usual};CROWD.tell.push(set);set()}
