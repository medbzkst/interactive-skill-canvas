/* A light sprinkle of the busy mind: side thoughts, one thought band, one passing ping. Self-contained styles. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const path=location.pathname.replace(/index\.html$/,'')||'/';
const css=`
.thought{display:inline-block;margin:0 0 0 14px;padding:5px 11px;border-radius:4px 12px 12px 12px;background:light-dark(#fff1dc,#3a2416);color:light-dark(#4a2a12,#ffd8a8);
 font:italic 500 14px/1.35 "Red Hat Text",system-ui,sans-serif;letter-spacing:0;text-transform:none;vertical-align:middle;cursor:pointer;
 box-shadow:0 6px 14px -10px #0007;transform:rotate(-2deg);opacity:0;transition:opacity .5s,transform .5s;max-width:min(100%,420px)}
.thought.in{opacity:1;animation:th-in .6s cubic-bezier(.3,1.6,.5,1)}
.thought.in:hover{transform:rotate(0)}
.thought.done{opacity:.45}
@keyframes th-in{from{transform:rotate(-8deg) scale(.7);opacity:0}}
@media(max-width:700px){.thought{display:block;margin:8px 0 0;width:fit-content}}
.th-tape{overflow:hidden;background:#b3000c;color:#fff;font:600 13.5px "JetBrains Mono",monospace;padding:7px 0;transform:rotate(-1.2deg) scaleX(1.03);position:relative;z-index:3;margin:-14px 0}
.th-tape.ink{background:light-dark(#1f1315,#f4e9e9);color:light-dark(#ffd8a8,#1f1315)}
.th-tape div{white-space:nowrap;display:inline-block;animation:th-tape 70s linear infinite}
@keyframes th-tape{to{transform:translateX(-50%)}}
.th-ping{position:fixed;left:18px;bottom:18px;z-index:50;padding:10px 14px;border-radius:12px;background:light-dark(#1f1315,#f4e9e9);color:light-dark(#faf6f5,#1f1315);
 font:600 14.5px "Red Hat Text",system-ui,sans-serif;box-shadow:0 14px 30px -14px #000a;transform:translateY(140%);transition:transform .45s cubic-bezier(.3,1.4,.5,1);cursor:pointer;max-width:calc(100vw - 36px)}
.th-ping.in{transform:none}
.th-ping small{display:block;font-weight:500;opacity:.7;font-size:12.5px}
.th-aside{position:fixed;left:16px;bottom:16px;z-index:50;max-width:min(330px,calc(100vw - 32px));padding:10px 14px 10px 14px;border-radius:4px 14px 14px 14px;
 background:light-dark(#fff1dc,#3a2416);color:light-dark(#4a2a12,#ffd8a8);font:italic 500 15px/1.4 "Red Hat Text",system-ui,sans-serif;box-shadow:0 14px 30px -14px #0009;
 transform:translateY(150%) rotate(-2deg);transition:transform .5s cubic-bezier(.3,1.4,.5,1);cursor:pointer}
.th-aside.in{transform:rotate(-2deg)}
.th-aside b{display:block;font:700 11.5px "JetBrains Mono",monospace;font-style:normal;text-transform:uppercase;letter-spacing:.08em;opacity:.7;margin-bottom:3px}
@media(prefers-reduced-motion:reduce){.thought,.thought.in,.th-ping,.th-aside{animation:none;transition:none}.th-tape div{animation:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const once=(el,fn,thr=.4)=>{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{threshold:thr});io.observe(el)};

if(path==='/'){
 const SIDE={work:'psst: try “Surprise me”. Choosing is the hard part.',
  stack:'Between us, the router is keyword matching. It still beats my to-do list.',
  experience:'Four labs, four countries. Same question everywhere: can it go faster?',
  teaching:'Explaining a pipeline is the fastest way to find the bug in it.',
  code:'Everything here builds. I checked. Twice. Okay, once.',
  publications:'Reviewer 2 says hi.'};
 const BACK='okay, okay. focusing.';
 for(const [id,t] of Object.entries(SIDE)){const k=document.querySelector(`#${id} .kicker`);if(!k)continue;
  const s=document.createElement('span');s.className='thought';s.textContent=t;s.setAttribute('role','note');k.appendChild(s);
  s.addEventListener('click',()=>{s.textContent=BACK;s.classList.add('done')});
  once(k,()=>setTimeout(()=>s.classList.add('in'),RM?0:350),1)}
 const stack=document.getElementById('stack');
 if(stack){const T=['which paper first?','the FPGA one. no, the AI Engine one','is that a CGRA in the corner?','focus','okay but the routing demo has prices','resume. read the resume.','what was I scrolling for'];
  const line=T.join('  ·  ')+'  ·  ';const d=document.createElement('div');d.className='th-tape';d.setAttribute('aria-hidden','true');d.innerHTML=`<div>${line+line+line+line}</div>`;stack.before(d)}
 const exp=document.getElementById('experience');
 if(exp&&!sessionStorage.getItem('th-ping')){once(exp,()=>{sessionStorage.setItem('th-ping','1');
  const p=document.createElement('div');p.className='th-ping';p.setAttribute('role','status');p.innerHTML='💬 Reviewer 2: one more comment<small>It can wait. Keep scrolling.</small>';document.body.appendChild(p);
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('in')));const off=()=>{p.classList.remove('in');setTimeout(()=>p.remove(),600)};
  p.addEventListener('click',off);setTimeout(off,5000)},.25)}
 return}

const ASIDE={'overlay-generation':'Rebuilding a bitstream takes hours. My patience takes minutes. Hence: overlays.',
 'option-pricing':'Somewhere a trader is waiting. The AI Engines are not.',
 'native-hls':'The DSP58 was there all along. HLS just kept walking past it.',
 'adaptra':'Why build sixteen multipliers when the app only ever uses nine?',
 'simd-packing':'Four lanes, three useful values. That empty lane bugged me. Hence this paper.',
 'fp-versal-bench':'Same chip, two kinds of math units. Obviously I had to race them.',
 'prngine':'Random numbers, but fast. And still honest about being random.',
 'mlir-cgra':'Wait. What if the code drew the hardware?',
 'parallel-routing':'Wires with prices. Economics, but for electrons.'};
const slug=(path.match(/^\/work\/([^/]+)/)||[])[1];const txt=ASIDE[slug];
if(txt){let shown=false;
 const go=()=>{if(shown)return;const h=document.documentElement;if((h.scrollTop+innerHeight)/h.scrollHeight<.33)return;shown=true;removeEventListener('scroll',go);
  const a=document.createElement('div');a.className='th-aside';a.setAttribute('role','note');a.innerHTML=`<b>Side thought</b>${txt}`;document.body.appendChild(a);
  requestAnimationFrame(()=>requestAnimationFrame(()=>a.classList.add('in')));const off=()=>{a.classList.remove('in');setTimeout(()=>a.remove(),600)};
  a.addEventListener('click',off);setTimeout(off,7000)};
 addEventListener('scroll',go,{passive:true})}
const nx=document.querySelector('.mb-next');
if(nx){const T=['one more paper?','just one','okay, two','is that the contact link','later. papers first'];const line=T.join('  ·  ')+'  ·  ';
 const d=document.createElement('div');d.className='th-tape ink';d.setAttribute('aria-hidden','true');d.innerHTML=`<div>${line.repeat(8)}</div>`;nx.before(d)}
})();
