/* "Inside one engineer's head": one line of code explodes into decisions, noise and pings, then snaps into a pipeline. */
(()=>{
const stage=document.getElementById('mind-stage');if(!stage)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tilesEl=document.getElementById('mind-tiles'),pingsEl=document.getElementById('mind-pings'),wires=document.getElementById('mind-wires');
const COLS=['Load','Multiply','Add','Store'];
const TILES=[
 {n:'load a',r:'load a',c:0,op:1},{n:'load x',r:'load x',c:0,op:1},{n:'Will memory keep up?',r:'512-bit bursts',c:0},
 {n:'a × x',r:'a × x',c:1,op:1},{n:'DSP58 or AI Engine?',r:'on a DSP58',c:1},{n:'FP32 or fixed point?',r:'FP32',c:1},
 {n:'+ b',r:'+ b',c:2,op:1},{n:'Vectorize? How wide?',r:'4 lanes wide',c:2},{n:'Can it start every cycle?',r:'new input every cycle',c:2},
 {n:'store y',r:'store y',c:3,op:1},{n:'Will it even route?',r:'routes cleanly',c:3},{n:'Too much power?',r:'fits the power budget',c:3}
];
const THOUGHTS=['that loop could unroll by four','wait, is the stride irregular?','SVE2 has gather loads, does that help here','what if the CGRA had one more multiplier','prices instead of rules, like in routing','rerun that benchmark with -O3','does the AI Engine do bfloat16 natively','128 threads and still slower than the FPGA, nice','MLIR could lower this straight to the overlay','is the DSP cascade free here?','reply to the student','lunch?','what is the II of the inner loop','maybe the parser is the real bottleneck','one more experiment, then I write'];
const PINGS=['📦 New board arrived','💬 Reviewer 2: 14 comments','🙋 Student: quick question?','🚀 New LLVM release','💡 What if routing used prices?'];

let seed=7;
const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

tilesEl.innerHTML=TILES.map((t,i)=>`<div class="mt${t.op?' op':''}" style="--d:${(i*0.37)%2.2}s"><span class="mt-n">${t.n}</span><span class="mt-r">${t.r}</span></div>`).join('')+
 COLS.map(c=>`<div class="mcol">${c}</div>`).join('');
pingsEl.innerHTML=PINGS.map((p,i)=>`<div class="mp" style="--i:${i}">${p}</div>`).join('');
const tape=document.getElementById('mind-tape');const line=THOUGHTS.join('  ·  ')+'  ·  ';tape.textContent=line+line;
const tiles=[...tilesEl.querySelectorAll('.mt')],cols=[...tilesEl.querySelectorAll('.mcol')],pings=[...pingsEl.querySelectorAll('.mp')];

let scatter=[],pingPos=[];
function area(){const W=stage.clientWidth,H=stage.clientHeight,wide=W>=900;
 return wide?{x0:W*.42,x1:W*.97,y0:H*.2,y1:H*.9,W,H,wide}:{x0:W*.03,x1:W*.97,y0:H*.17,y1:H*.6,W,H,wide}}
function reseed(){const a=area();scatter=tiles.map(()=>[a.x0+rnd()*(a.x1-a.x0-130),a.y0+rnd()*(a.y1-a.y0-40),(rnd()-.5)*18]);
 pingPos=pings.map(()=>[a.x0+rnd()*(a.x1-a.x0-190),a.y0+rnd()*(a.y1-a.y0-40)])}
function place(){
 const s=+stage.dataset.scene,a=area(),sched=s>=4;
 const cw=(a.x1-a.x0)/4,top=a.y0+(a.wide?40:30),colY=[top,top,top,top];
 tiles.forEach((el,i)=>{const t=TILES[i];let x,y,r=0,w='';
  if(s===0){x=a.W/2-50;y=a.H*.22;r=0}
  else if(sched){x=a.x0+t.c*cw+4;w=(cw-10)+'px';el.style.width=w;el.style.maxWidth=w;y=colY[t.c];colY[t.c]+=el.offsetHeight+(a.wide?12:8)}
  else{[x,y,r]=scatter[i];if(s===3)r*=1.8}
  el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;el.style.width=w;el.style.maxWidth=sched?w:''});
 cols.forEach((el,c)=>{el.style.transform=`translate(${a.x0+c*cw+4}px,${a.y0}px)`;el.style.width=(cw-10)+'px'});
 pings.forEach((el,i)=>{el.style.transform=`translate(${pingPos[i][0]}px,${pingPos[i][1]}px)`});
 if(sched){const y=a.y0+10,x0=a.x0+4,x1=a.x0+4*cw-10;
  wires.setAttribute('viewBox',`0 0 ${a.W} ${a.H}`);
  wires.innerHTML=`<defs><marker id="mw-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
<path id="mw-p" d="M${x0} ${y+22}H${x1}" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#mw-a)" opacity=".5"/>
${RM?'':[0,1,2,3].map(k=>`<circle r="5" fill="currentColor"><animateMotion dur="2.4s" begin="${k*.6}s" repeatCount="indefinite"><mpath href="#mw-p"/></animateMotion></circle>`).join('')}`}
 else wires.innerHTML='';
}
reseed();place();
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{reseed();place()},150)});

const steps=[...document.querySelectorAll('.mind-step')];
const sec=document.getElementById('mind'),nav=document.querySelector('.top');
const setNav=()=>sec.style.setProperty('--navh',(nav?nav.offsetHeight:60)+'px');setNav();
let busy=false;
function pick(){busy=false;const mid=innerHeight/2;let cur=null;
 for(const st of steps){const r=st.getBoundingClientRect();if(r.top<=mid)cur=st.dataset.s}
 if(cur===null)cur='0';if(stage.dataset.scene!==cur&&!scrambling){stage.dataset.scene=cur;place()}}
let scrambling=false;
addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(pick)}},{passive:true});
addEventListener('resize',setNav);pick();

document.getElementById('mind-again').addEventListener('click',()=>{
 window.mbTrack&&window.mbTrack('click','mind: scramble');
 seed=(Math.random()*1e9)|0;reseed();scrambling=true;stage.dataset.scene='3';place();
 setTimeout(()=>{scrambling=false;stage.dataset.scene='';pick()},RM?0:1400)});
})();
