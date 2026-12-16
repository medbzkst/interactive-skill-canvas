{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data ---------- */
const AREAS={fpga:'FPGA & AI Engines',comp:'Compilers & tools',arch:'Architecture',hpc:'HPC & performance'};
const WORK=[
 {slug:'overlay-generation',venue:'arXiv',year:2026,hook:'Switch an FPGA between accelerators without rebuilding it',kpi:'10×',kpil:'faster, up to 37×, using 19–22× less of the FPGA',tags:['FPGA','Overlays','Compiler flow'],areas:['fpga','arch','comp'],title:'Bottom-Up FPGA Reconfigurable Accelerator Overlay Generation',links:{paper:'https://arxiv.org/abs/2611.25293'}},
 {slug:'option-pricing',venue:'ISC High Performance',year:2025,hook:'Pricing multi-asset options on 399 AI Engines',kpi:'13.4×',kpil:'faster than a 128-thread server CPU',tags:['AMD AI Engines','Monte Carlo','Finance'],areas:['hpc','fpga','arch'],title:'A Dataflow Overlay for Monte Carlo Multi-Asset Option Pricing on AMD Versal AI Engines',links:{paper:'https://ieeexplore.ieee.org/abstract/document/11020612/',pdf:'/papers/pdf/isc25mc.pdf',slides:'/papers/slides/isc25mc.pdf',poster:'/posters/snsl25mc.pdf',code:'https://github.com/accl-kaust/mc-option-pricing-aie'}},
 {slug:'native-hls',venue:'arXiv',year:2026,hook:'Hand-written hardware quality, straight from C++',kpi:'2.4–4.5×',kpil:'fewer LUTs than AutoSA matrix multiply',tags:['HLS','DSP blocks','FPGA'],areas:['comp','fpga'],title:'Native FPGA Hard-Block Implementation from High-Level Synthesis',links:{paper:'https://arxiv.org/abs/2611.25281'}},
 {slug:'adaptra',venue:'arXiv',year:2026,hook:'Build only the hardware the workload needs',kpi:'2.7×',kpil:'more power and area removed than REVAMP',tags:['CGRA','ILP','Design space'],areas:['arch','comp'],title:'AdaptRA: Adaptive ILP-based Heterogeneous CGRA sizing',links:{paper:'https://arxiv.org/abs/2612.21915'}},
 {slug:'simd-packing',venue:'arXiv',year:2026,hook:'Faster vector code for fixed-size kernels',kpi:'1.14×',kpil:'faster than LLVM\'s own SLP vectorizer, at best',tags:['LLVM','SIMD','x86 CPUs'],areas:['comp','hpc'],title:'Improving Global SIMD Packing for Static Kernels with Irregular Memory Accesses',links:{paper:'https://arxiv.org/abs/2612.21880'}},
 {slug:'fp-versal-bench',venue:'IPDPS Workshops',year:2025,hook:'Which FPGA unit should do your floating-point math?',kpi:'1.74×',kpil:'faster and ~4× more energy-efficient than AI Engines on streaming math',tags:['DSP58','AI Engines','Benchmarking'],areas:['fpga','hpc','arch'],title:'Benchmarking Floating Point Performance of Massively Parallel Dataflow Overlays on AMD Versal Compute Primitives',links:{paper:'https://ieeexplore.ieee.org/abstract/document/11106093',pdf:'/papers/pdf/ipdpsw25fp.pdf',slides:'/papers/slides/ipdpsw25fp.pdf',poster:'/posters/date25fp.pdf',code:'https://github.com/accl-kaust/fp-versal-bench'}},
 {slug:'prngine',venue:'IPDPS Workshops',year:2025,hook:'Random numbers on tap, inside AI Engine pipelines',kpi:'320',kpil:'AI Engines generating random numbers in parallel',tags:['AMD AI Engines','PRNG','Vector code'],areas:['hpc','fpga'],title:'PRNGine: Massively Parallel Pseudo-Random Number Generation and Probability Distribution Approximations on AMD AI Engines',links:{paper:'https://ieeexplore.ieee.org/abstract/document/11105800',pdf:'/papers/pdf/ipdpsw25prng.pdf',slides:'/papers/slides/ipdpsw25prng.pdf',code:'https://github.com/accl-kaust/PRNGine'}},
 {slug:'mlir-cgra',venue:'ASAP PhD Forum',year:2024,hook:'Shape the accelerator to the code, with MLIR',kpi:'4',kpil:'MLIR passes from plain C to AI Engine vectors',tags:['MLIR','CGRA','AI Engines'],areas:['comp','arch'],title:'Leveraging MLIR for Efficient Irregular-Shaped CGRA Overlay Design',links:{paper:'https://ieeexplore.ieee.org/document/10631104',pdf:'/papers/pdf/asap24cgraoverlay.pdf',poster:'/posters/asap24cgraoverlay.pdf'}},
 {slug:'parallel-routing',venue:'IEEE Access',year:2023,hook:'Routing FPGA wires in parallel, with prices instead of rules',kpi:'45%',kpil:'shorter wires than the standard VPR router',tags:['EDA','Optimization','Multicore'],areas:['comp','fpga','hpc'],title:'Parallel FPGA Routers With Lagrange Relaxation',links:{paper:'https://ieeexplore.ieee.org/abstract/document/10301420'}}
];
const EXPERTS=[
 {id:'comp',name:'Compiler expert',code:'IR',line:'Lowers code to fast vectors and hardware',tools:['MLIR','LLVM / Clang','Polygeist','Auto-vectorization'],kw:['mlir','llvm','clang','compiler','compile','polygeist','lowering','codegen','code generation','vectoriz','loop','kernel']},
 {id:'hls',name:'HLS expert',code:'C++',line:'Turns C++ into hardware that rivals hand-written RTL',tools:['Vitis HLS','DSP mapping','Pragmas','Dataflow pipelines'],kw:['hls','high-level synthesis','high level synthesis','c++ to','rtl','verilog','pragma','synthes']},
 {id:'fpga',name:'FPGA expert',code:'LUT',line:'Knows every block on the fabric',tools:['AMD Versal','Vivado','DSP58 / DSP48','Place & route'],kw:['fpga','vivado','versal','dsp','lut','bitstream','timing','alveo','xilinx','fabric','reconfigur']},
 {id:'flow',name:'Dataflow architect',code:'→→',line:'Designs spatial datapaths and overlays',tools:['Dataflow overlays','Systolic arrays','Streaming','Spatial accelerators'],kw:['dataflow','data flow','spatial','overlay','systolic','pipeline','stream','accelerat','architect','hardware design','asic','chip']},
 {id:'cgra',name:'CGRA expert',code:'PE',line:'Sizes arrays of processing elements',tools:['CGRA sizing','OpenCGRA','CGRA-ME','Heterogeneous PEs'],kw:['cgra','coarse-grained','coarse grained','processing element','heterogeneous']},
 {id:'npu',name:'NPU expert',code:'NPU',line:'Programs AI Engines and neural processors',tools:['AMD AI Engines','AMD NPUs','AIE-API','Vector intrinsics'],kw:['npu','ai engine','aie','xdna','tensor','neural','vector processor','ai accelerator',' ai ','machine learning',' ml ','inference']},
 {id:'hpc',name:'HPC expert',code:'Σ',line:'Makes real workloads fast on CPUs and GPUs',tools:['CUDA','OpenMP / MPI','AVX-512 / SVE2','Monte Carlo'],kw:['hpc','performance','cuda','gpu','openmp','mpi','simd','avx','sve','parallel','cpu','fast','speed','slow','simulation','monte carlo','finance','scal','throughput','latency','benchmark']},
 {id:'opt',name:'Optimization expert',code:'min',line:'Turns design choices into solvable models',tools:['ILP / LP','Lagrange relaxation','Cost models','Design-space search'],kw:['ilp','milp','optimi','lagrange','solver','cost model','design space','schedul','routing','route','allocat','sizing','trade-off','tradeoff']}
];
const PROBLEMS=[
 {q:'Switch an FPGA between accelerators fast',w:{fpga:.32,flow:.3,comp:.16,opt:.14},slug:'overlay-generation'},
 {q:'Price options faster than a server CPU',w:{npu:.4,hpc:.36,opt:.15},slug:'option-pricing'},
 {q:'Get hand-written quality from C++',w:{hls:.52,fpga:.34},slug:'native-hls'},
 {q:'Build only the hardware a workload needs',w:{cgra:.36,opt:.27,fpga:.18,comp:.1},slug:'adaptra'},
 {q:'Vectorize an irregular kernel',w:{comp:.52,hpc:.34},slug:'simd-packing'},
 {q:'Pick the right unit for float math',w:{fpga:.38,npu:.33,hls:.15},slug:'fp-versal-bench'},
 {q:'Generate random numbers inside a pipeline',w:{flow:.52,npu:.34},slug:'prngine'},
 {q:'Shape the hardware to the code',w:{comp:.38,cgra:.33,opt:.18},slug:'mlir-cgra'},
 {q:'Route an FPGA design on every core',w:{opt:.42,fpga:.3,hpc:.15},slug:'parallel-routing'}
];
const JOBS=[
 ['Aug 2023 – present','Doctoral researcher','KAUST, Saudi Arabia','Efficient compilation and deployment of dataflow applications on reconfigurable architectures.'],
 ['Jun – Aug 2023','Summer research intern','INRIA Nancy, France','Added MLIR support to the Autovesk auto-vectorizer, targeting AVX-512, AVX2 and SVE2.'],
 ['Sep – Dec 2021','Graduate research intern','KAUST, Saudi Arabia','Extended the CGRA-ME framework towards FPGA overlays.'],
 ['Feb – Aug 2021','Research intern','TU Dresden, Germany','Accelerated the VTR/VPR FPGA router with parallelism.'],
 ['Aug – Sep 2020','Research intern','University of Trento, Italy','Modelled multi-FPGA routing as a mixed-integer linear program.']
];
const TA=[
 ['CS356: Hardware Accelerator Architectures','PhD',"Spring '25, '26",'Designed an HLS tutorial from scratch, ran the tutorial sessions and graded the course project.'],
 ['CS256: Digital Design and Computer Architecture','MS',"Fall '23, '24, '25",'Vivado tutorials and help sessions for the course project, an arcade game in SystemVerilog.'],
 ['CS280: System Architecture and Performance','MS',"Fall '23",'Grading and student support.']
];
const WS=[
 ['High-Level Synthesis and AMD NPU Programming',"Summer '25",'Sessions on HLS design and AMD NPU programming, with FPGA boards and an NPU machine provided by AMD.','Sponsored by AMD'],
 ['Digital Design and Computer Architecture',"Spring '23",'Lectures on digital design, FPGA architecture, RISC-V and Verilog.']
];
const MT=[
 ['Saudi Summer Internship',"Summer '24",'1 MSc student, Purdue University','RTL systolic matrix multiply using native FP32 on Versal DSP58 blocks.','Ranked 3rd best internship of the summer'],
 ['KAUST Gifted Student Program',"Summer '23",'2 BSc students, UIUC','RTL designs of arbitrarily sized FP32 multipliers on DSP58 blocks.'],
 ['KAUST Gifted Student Program',"Summer '22",'2 BSc students, University of Washington','Extending OpenCGRA to more interconnect topologies.'],
 ['Research lab, ongoing','Now','New PhD joiners and MS thesis students','Day-to-day mentoring in the Accelerated Connected Computing Lab.']
];
const REPOS=[
 ['accl-kaust/mc-option-pricing-aie','https://github.com/accl-kaust/mc-option-pricing-aie','Monte Carlo multi-asset option pricing on AMD AI Engines.'],
 ['accl-kaust/PRNGine','https://github.com/accl-kaust/PRNGine','XORWOW, XOROSHIRO and SFMT generators on AMD AI Engines.'],
 ['accl-kaust/fp-versal-bench','https://github.com/accl-kaust/fp-versal-bench','FP32 dataflow benchmarks on AI Engines and DSP58 blocks.'],
 ['medbzkst/XRT-2022.1-Ubuntu-24.04LTS','https://github.com/medbzkst/XRT-2022.1-Ubuntu-24.04LTS','XRT 2022.1 ported to Ubuntu 24.04 so the VCK5000 keeps running.'],
 ['autovesk (MLIR extension)','https://gitlab.inria.fr/bramas/autovesk/tree/mlir-extension','MLIR code generation for AVX-512, AVX2 and SVE2 kernels.']
];

/* ---------- work cards ---------- */
const SPARK=['M10 90L40 50 60 70 90 20','M20 20h60v60H20zM50 20v60M20 50h60','M10 80c20-60 60-60 80 0','M20 80V40h20v40M60 80V20h20v60'];
let filter='all';
function cards(){
 $('#cards').innerHTML=WORK.map((w,i)=>`<a class="card" href="/work/${w.slug}/" data-slug="${w.slug}" data-areas="${w.areas.join(' ')}">
<svg class="spark" viewBox="0 0 100 100" aria-hidden="true"><path d="${SPARK[i%4]}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="meta"><span>${esc(w.venue)}</span><span>${w.year}</span></div>
<div class="kpi">${esc(w.kpi)}</div><div class="kpil">${esc(w.kpil)}</div>
<h3>${esc(w.hook)}</h3>
<div class="tags">${w.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
<div class="go"><span>Play with it</span><i aria-hidden="true">→</i></div></a>`).join('');
}
function chips(){
 const n=k=>k==='all'?WORK.length:WORK.filter(w=>w.areas.includes(k)).length;
 $('#filters').innerHTML=[['all','All'],...Object.entries(AREAS)].map(([k,l])=>`<button data-f="${k}" aria-pressed="${k===filter}">${l}<span>${n(k)}</span></button>`).join('');
 $$('#filters button').forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.f)));
}
function setFilter(k){filter=k;$$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===k));
 $$('#cards .card').forEach(c=>c.classList.toggle('hide',k!=='all'&&!c.dataset.areas.split(' ').includes(k)))}
cards();chips();
$('#surprise').addEventListener('click',()=>{const vis=$$('#cards .card:not(.hide)');const c=vis[Math.floor(Math.random()*vis.length)];
 c.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash');c.focus({preventScroll:true})});

/* ---------- MoE router ---------- */
const T=(e,l)=>window.mbTrack&&window.mbTrack(e,l);
const EX=Object.fromEntries(EXPERTS.map(e=>[e.id,e]));
const papersOf=id=>[...new Set(PROBLEMS.filter(p=>p.w[id]).map(p=>p.slug))];
const noise=(s,i)=>{let h=7;for(const c of s+i)h=(h*31+c.charCodeAt(0))>>>0;return .008+(h%14)/1000};
function gateFor(p){const w=EXPERTS.map((e,i)=>p.w[e.id]||noise(p.q,i));const t=w.reduce((a,b)=>a+b,0);return w.map(x=>x/t)}
function gateText(txt){const t=' '+txt.toLowerCase()+' ';const sc=EXPERTS.map(e=>e.kw.reduce((s,k)=>s+(t.includes(k)?1:0),0));
 if(!sc.some(x=>x))return null;
 const ex=sc.map(x=>Math.exp(x*1.1));const s=ex.reduce((a,b)=>a+b,0);return ex.map(x=>x/s)}
let routeT=0;
function route(w,title,custom){
 const order=w.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]),top=order.filter(([x],k)=>k<2||(k<4&&x>=(custom?.2:.08))).map(o=>o[1]);
 const box=$('#moe-gate');box.classList.add('busy');
 $('#moe-bars').innerHTML=EXPERTS.map((e,i)=>`<div class="gb${top.includes(i)?' win':''}"><span class="gn">${e.name}</span><span class="gt"><i style="width:0" data-w="${(w[i]*100).toFixed(1)}"></i></span><span class="gv">${Math.round(w[i]*100)}%</span></div>`).join('');
 $('#moe-q').textContent=title;
 $$('#experts .expert').forEach((c,i)=>c.classList.toggle('on',top.includes(i)));
 $('#moe-out').innerHTML='<p class="moe-wait">Routing…</p>';
 clearTimeout(routeT);
 routeT=setTimeout(()=>{$$('#moe-bars i').forEach(i=>i.style.width=i.dataset.w+'%');box.classList.remove('busy');
  const pick=custom?PROBLEMS.map(p=>[Object.entries(p.w).reduce((s,[id,x])=>s+x*w[EXPERTS.findIndex(e=>e.id===id)],0),p]).sort((a,b)=>b[0]-a[0])[0][1]:PROBLEMS.find(p=>p.q===title);
  const wk=pick&&WORK.find(x=>x.slug===pick.slug);
  $('#moe-out').innerHTML=`<div class="pair">${top.map(i=>`<span class="xp"><b>${EXPERTS[i].code}</b>${EXPERTS[i].name}<small>${Math.round(w[i]*100)}%</small></span>`).join('<span class="plus">+</span>')}</div>`+
   (wk?`<a class="res" href="/work/${wk.slug}/"><small>${custom?'Closest work':'Their result'}</small><b>${esc(wk.kpi)}</b><span>${esc(wk.hook)}</span><em>Play with it →</em></a>`:'');
 },RM?0:450)}
function routeProblem(i){$$('#moe-probs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));const p=PROBLEMS[i];route(gateFor(p),p.q,false)}
$('#moe-probs').innerHTML=PROBLEMS.map(p=>`<button type="button" aria-pressed="false">${esc(p.q)}</button>`).join('');
$$('#moe-probs button').forEach((b,i)=>b.addEventListener('click',()=>{routeProblem(i);T('moe',PROBLEMS[i].q)}));
$('#moe-form').addEventListener('submit',e=>{e.preventDefault();const v=$('#moe-in').value.trim().slice(0,140);if(!v)return;
 $$('#moe-probs button').forEach(b=>b.setAttribute('aria-pressed','false'));const w=gateText(v);
 T('moe_typed',w?w.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).filter(([x],k)=>k<2||x>=.2).map(([,i])=>EXPERTS[i].name.replace(/ expert$/,'')).join(' + '):'unsure');
 if(!w){clearTimeout(routeT);$('#moe-gate').classList.remove('busy');$('#moe-q').textContent=v;
  $('#moe-bars').innerHTML=EXPERTS.map(e=>`<div class="gb"><span class="gn">${e.name}</span><span class="gt"><i style="width:12.5%"></i></span><span class="gv">?</span></div>`).join('');
  $$('#experts .expert').forEach(c=>c.classList.remove('on'));
  $('#moe-out').innerHTML=`<div class="res unsure"><small>The router is unsure</small><span>No expert claims this one yet. That usually means it is worth a conversation.</span><a class="btn" href="mailto:mohamed.bouaziz@kaust.edu.sa">Ask Mohamed directly</a></div>`;return}
 route(w,v,true)});
$('#experts').innerHTML=EXPERTS.map(e=>`<div class="expert"><div class="eh"><b>${e.code}</b><div><h3>${e.name}</h3><p>${e.line}</p></div></div>
<div class="tools">${e.tools.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
<button type="button" data-x="${e.id}">See ${papersOf(e.id).length} papers →</button></div>`).join('');
$$('#experts button').forEach(b=>b.addEventListener('click',()=>{filterExpert(b.dataset.x);T('expert',EX[b.dataset.x].name);$('#work').scrollIntoView({behavior:RM?'auto':'smooth'})}));
function filterExpert(id){const keep=papersOf(id);chips();filter='x';
 $$('#filters button').forEach(b=>b.setAttribute('aria-pressed','false'));
 $('#filters').insertAdjacentHTML('beforeend',`<button type="button" aria-pressed="true" id="xchip">${EX[id].name}<span>✕</span></button>`);
 $('#xchip').addEventListener('click',()=>{chips();setFilter('all')});
 $$('#cards .card').forEach(c=>c.classList.toggle('hide',!keep.includes(c.dataset.slug)))}
routeProblem(0);

/* ---------- experience, teaching, repos, pubs ---------- */
$('#timeline').innerHTML=JOBS.map(([w,r,p,d])=>`<li><div class="when">${w}</div><h3>${r}</h3><div class="where">${p}</div><p>${d}</p></li>`).join('');
$('#ta').innerHTML=TA.map(([c,l,w,d])=>`<div class="item"><b>${c}<span class="lvl">${l}</span></b><span class="when">${w}</span><p>${d}</p></div>`).join('');
$('#ws').innerHTML=WS.map(([c,w,d,sp])=>`<div class="item${sp?' sponsored':''}"><b>${c}</b><span class="when">${w}</span><p>${d}</p>${sp?`<span class="sponsor">${sp}</span>`:''}</div>`).join('');
$('#mt').innerHTML=MT.map(([c,w,s,d,a])=>`<div class="item"><b>${c}</b><span class="when">${w} · ${s}</span><p>${d}</p>${a?`<span class="award">${a}</span>`:''}</div>`).join('');
$('#repos').innerHTML=REPOS.map(([n,u,d])=>`<a class="repo" href="${u}"><b>${n}</b><span>${d}</span></a>`).join('');
const LBL={paper:'Paper',pdf:'PDF',slides:'Slides',poster:'Poster',code:'Code'};
$('#pubs').innerHTML=[...WORK].sort((a,b)=>b.year-a.year).map(w=>`<li><div><b>${esc(w.title)}</b><span class="venue">${esc(w.venue)} · ${w.year}</span></div>
<div class="ln"><a class="play" href="/work/${w.slug}/">Interactive</a>${Object.entries(w.links).map(([k,u])=>`<a href="${u}">${LBL[k]}</a>`).join('')}</div></li>`).join('');

/* ---------- hero array ---------- */
const cv=$('#array'),ctx=cv.getContext('2d');let W=0,H=0,cols=0,rows=0,cell=0,ox=0,oy=0,waves=[],hover=-1,running=false,last=0;
function size(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
 cols=W<420?8:12;cell=W/(cols+.6);rows=Math.floor(H/cell-.2);ox=(W-cols*cell)/2;oy=(H-rows*cell)/2;draw(performance.now())}
function at(x,y){const c=Math.floor((x-ox)/cell),r=Math.floor((y-oy)/cell);return c>=0&&c<cols&&r>=0&&r<rows?r*cols+c:-1}
function energy(i,t){const c=i%cols,r=Math.floor(i/cols);let e=0;
 for(const w of waves){const d=Math.abs(c-w.c)+Math.abs(r-w.r);const x=(t-w.t0)/90-d;if(x>-1&&x<5)e=Math.max(e,(x<0?0:Math.exp(-x*.7))*Math.max(0,1-d/14))}return e}
function draw(t){ctx.clearRect(0,0,W,H);const g=cell*.16,s=cell-g;
 // links
 ctx.lineWidth=1.5;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=ox+c*cell+g/2,y=oy+r*cell+g/2,e=energy(r*cols+c,t);
  if(c<cols-1){ctx.strokeStyle=`rgba(255,255,255,${.12+e*.7})`;ctx.beginPath();ctx.moveTo(x+s,y+s/2);ctx.lineTo(x+cell,y+s/2);ctx.stroke()}
  if(r<rows-1){ctx.strokeStyle=`rgba(255,255,255,${.12+e*.7})`;ctx.beginPath();ctx.moveTo(x+s/2,y+s);ctx.lineTo(x+s/2,y+cell);ctx.stroke()}}
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c,x=ox+c*cell+g/2,y=oy+r*cell+g/2,e=energy(i,t);
  ctx.fillStyle=i===hover?'rgba(74,0,8,.9)':`rgba(255,255,255,${.07+e*.85})`;
  if(i!==hover&&e<.02)ctx.fillStyle='rgba(255,255,255,.06)';
  ctx.strokeStyle=i===hover?'#4a0008':`rgba(255,255,255,${.16+e*.4})`;ctx.lineWidth=1;
  ctx.beginPath();ctx.roundRect(x,y,s,s,Math.min(8,s*.18));ctx.fill();ctx.stroke();
  if(s>30){ctx.fillStyle=e>.35&&i!==hover?`rgba(179,0,12,${.5+e*.5})`:`rgba(255,255,255,${.3+e*.6})`;ctx.font=`500 ${Math.round(s*.22)}px "JetBrains Mono",monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e>.35?'×+':'PE',x+s/2,y+s/2)}}
}
function loop(t){draw(t);waves=waves.filter(w=>t-w.t0<(22*90+500));
 if(!RM&&t-last>2600){last=t;waves.push({c:Math.floor(Math.random()*cols),r:Math.floor(Math.random()*rows),t0:t})}
 if(running)requestAnimationFrame(loop)}
function poke(e){const r=cv.getBoundingClientRect(),i=at(e.clientX-r.left,e.clientY-r.top);if(i<0||i===hover)return;hover=i;
 const t=performance.now();if(!waves.some(w=>w.c===i%cols&&w.r===Math.floor(i/cols)&&t-w.t0<400))waves.push({c:i%cols,r:Math.floor(i/cols),t0:t});
 if(RM){waves=[{c:i%cols,r:Math.floor(i/cols),t0:t-400}];draw(t)}}
cv.addEventListener('pointermove',poke);cv.addEventListener('pointerdown',poke);
cv.addEventListener('pointerleave',()=>{hover=-1;if(RM)draw(performance.now())});
new ResizeObserver(size).observe(cv);
if(!RM)new IntersectionObserver(([en])=>{const was=running;running=en.isIntersecting;if(running&&!was)requestAnimationFrame(loop)}).observe(cv);
}
