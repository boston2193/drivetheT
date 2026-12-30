// The floors of the stations: where a person can put their feet, half a metre at a time, and how to get from one place to another without walking through a column, down a stairwell
// or off the end of the platform. The plans are in data/walk.json, measured with tools/walkmap.js: one text per station, rows from left to right across the tracks ('/'), and in every row
// where the floor begins and ends along the platform ('.', base 36). Metres along are counted from the middle of the station, metres across from the southbound track.
export const CELL_S=.5,CELL_L=.4,S0=-71,COLS=284,L0=-18,ROWS=76;
export class Floor{
  constructor(code){const ok=this.ok=new Uint8Array(ROWS*COLS);code.split('/').forEach((t,r)=>{if(!t)return;const q=t.split('.').map(v=>parseInt(v,36));for(let i=0;i+1<q.length;i+=2)ok.fill(1,r*COLS+q[i],r*COLS+q[i+1])});this.shut=new Set();
    // how tight it is: next to a wall or a drop costs more, so people keep to the middle where they can
    const near=this.tight=new Uint8Array(ROWS*COLS);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const i=r*COLS+c;if(ok[i])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const R=r+a,C=c+b;if(R<0||R>=ROWS||C<0||C>=COLS||!ok[R*COLS+C]){near[i]=1;break}}}}
  cell(s,l){const c=Math.floor((s-S0)/CELL_S),r=Math.floor((l-L0)/CELL_L);return c<0||c>=COLS||r<0||r>=ROWS?-1:r*COLS+c}
  at(i){return[S0+(i%COLS+.5)*CELL_S,L0+((i/COLS|0)+.5)*CELL_L]}
  free(s,l){const i=this.cell(s,l);return i>=0&&!!this.ok[i]&&!this.shut.has(i)}
  // the nearest place to stand
  near(s,l,far=9){let b=-1,d=far*far;const c0=Math.floor((s-S0)/CELL_S),r0=Math.floor((l-L0)/CELL_L),n=Math.ceil(far/CELL_S),m=Math.ceil(far/CELL_L);for(let r=Math.max(0,r0-m);r<=Math.min(ROWS-1,r0+m);r++)for(let c=Math.max(0,c0-n);c<=Math.min(COLS-1,c0+n);c++){const i=r*COLS+c;if(!this.ok[i]||this.shut.has(i))continue;const[x,y]=this.at(i),q=(x-s)**2+(y-l)**2+(this.tight[i]?.3:0);if(q<d){d=q;b=i}}return b}
  // somebody has put their things down here: walk round them. Gives back a way to undo it
  block(s,l,r=1.2){const mine=[];for(let i=0;i<ROWS*COLS;i++){if(!this.ok[i]||this.shut.has(i))continue;const[x,y]=this.at(i);if((x-s)**2+(y-l)**2<r*r){this.shut.add(i);mine.push(i)}}return()=>{for(const i of mine)this.shut.delete(i)}}
  sees(a,b){const[x,y]=this.at(a),[u,v]=this.at(b),n=Math.ceil(Math.hypot(u-x,v-y)/.2);for(let k=1;k<n;k++)if(!this.free(x+(u-x)*k/n,y+(v-y)*k/n))return false;return true}
  // the way from one place to another, as a list of corners; null when there is none
  way(s0,l0,s1,l1){const a=this.near(s0,l0),z=this.near(s1,l1);if(a<0||z<0)return null;const zc=z%COLS,zr=z/COLS|0,G=new Map([[a,0]]),from=new Map(),heap=[[0,a]],done=new Set(),h=i=>Math.hypot((i%COLS-zc)*CELL_S,((i/COLS|0)-zr)*CELL_L);
    const push=e=>{let i=heap.push(e)-1;while(i){const p=i-1>>1;if(heap[p][0]<=e[0])break;heap[i]=heap[p];i=p}heap[i]=e},pop=()=>{const t=heap[0],e=heap.pop();if(heap.length){let i=0;for(;;){let k=2*i+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=e[0])break;heap[i]=heap[k];i=k}heap[i]=e}return t};
    while(heap.length){const i=pop()[1];if(i==z)break;if(done.has(i))continue;done.add(i);const r=i/COLS|0,c=i%COLS;for(let q=-1;q<2;q++)for(let e=-1;e<2;e++){if(!q&&!e)continue;const R=r+q,C=c+e;if(R<0||R>=ROWS||C<0||C>=COLS)continue;const j=R*COLS+C;if(!this.ok[j]||this.shut.has(j)||done.has(j))continue;if(q&&e&&(!this.ok[r*COLS+C]||!this.ok[R*COLS+c]))continue;const g=G.get(i)+Math.hypot(e*CELL_S,q*CELL_L)*(this.tight[j]?1.8:1);if(g<(G.get(j)??1e9)){G.set(j,g);from.set(j,i);push([g+h(j),j])}}}
    if(a!=z&&!from.has(z))return null;const P=[z];while(P[0]!=a)P.unshift(from.get(P[0]));const o=[a];let k=0;while(k<P.length-1){let j=P.length-1;while(j>k+1&&!this.sees(P[k],P[j]))j--;o.push(P[j]);k=j}return o.map(i=>this.at(i))}
  // somewhere to go: a place between a and b metres away, not on the yellow strip
  some(s,l,a,b,edge,R=Math.random){for(let n=0;n<60;n++){const d=(R()<.5?-1:1)*(a+R()*(b-a)),i=this.cell(s+d,edge+(R()-.5)*14);if(i<0||!this.ok[i]||this.shut.has(i)||this.tight[i])continue;const q=this.at(i);if(Math.abs(q[1]-edge)>1.2)return q}return null}
}
let plans=null;export const floors=async key=>{try{plans??=fetch('data/walk.json').then(r=>r.json());const p=(await plans)[key]||{};return n=>p[n]?new Floor(p[n]):null}catch{return()=>null}};
