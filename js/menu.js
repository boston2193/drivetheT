import{NOPE}from'./satire.js';
// The Green Line part of the menu: which trolley the C and D pages open with. The Type 10 only ever gets an answer.
const box=document.getElementById('kinds'),nope=document.getElementById('nope');let kind=9,n=0,from='gov';try{kind=+localStorage.getItem('greenline.type')||9;from=localStorage.getItem('greenline.from')||'gov'}catch{}
const set=k=>{kind=k;try{localStorage.setItem('greenline.type',k)}catch{}for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.kind==k);for(const a of document.querySelectorAll('a.ride')){const u=new URL(a.href);u.searchParams.set('type',k);u.searchParams.set('from',from);a.href=u}};
const start=f=>{from=f;try{localStorage.setItem('greenline.from',f)}catch{}for(const b of document.querySelectorAll('[data-gfrom]'))b.setAttribute('aria-pressed',b.dataset.gfrom==f);set(kind)};
start(from);document.getElementById('gfrom').addEventListener('click',e=>{const b=e.target.closest('button');if(b)start(b.dataset.gfrom)});box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.kind;if(k==10){nope.textContent=NOPE[n++%NOPE.length];nope.hidden=false;return}nope.hidden=true;set(k)});
// one line at a time, so the menu fits the window
const show=l=>{const g=l=='green';document.getElementById('title').textContent=g?'Green Line':'Red Line';document.getElementById('redPane').hidden=g;document.getElementById('greenPane').hidden=!g;document.getElementById('keys').hidden=g;for(const b of document.querySelectorAll('[data-line]'))b.setAttribute('aria-pressed',b.dataset.line==l)};
for(const b of document.querySelectorAll('[data-line]'))b.addEventListener('click',()=>show(b.dataset.line));if(location.hash=='#green')show('green');
