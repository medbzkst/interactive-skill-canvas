/* Cookie-free visit counter. Sends page, event and referrer only; nothing is stored on the visitor's device
   except an opt-out flag: open any page with ?nostats to stop counting this browser, ?stats to resume. */
(()=>{
 const EP='https://moe-dataflow.5v2zry624k.workers.dev/e';
 const q=location.search;
 try{if(/[?&]nostats\b/.test(q))localStorage.setItem('nostats','1');if(/[?&]stats\b/.test(q))localStorage.removeItem('nostats')}catch{}
 let off=false;try{off=localStorage.getItem('nostats')==='1'}catch{}
 const live=/(^|\.)moe-dataflow\.com$/.test(location.hostname);
 if(off||!live||navigator.webdriver||navigator.doNotTrack==='1'||navigator.globalPrivacyControl){window.mbTrack=()=>{};return}
 const path=location.pathname.replace(/index\.html$/,'')||'/';
 const send=(e,l,r)=>{const body=JSON.stringify({p:path,e,l:l==null?undefined:String(l).slice(0,80),r});
  try{if(navigator.sendBeacon&&navigator.sendBeacon(EP,new Blob([body],{type:'text/plain'})))return}catch{}
  fetch(EP,{method:'POST',body,keepalive:true,mode:'no-cors',headers:{'content-type':'text/plain'}}).catch(()=>{})};
 window.mbTrack=send;
 send('view',null,document.referrer||undefined);

 const slug=(path.match(/^\/work\/([^/]+)/)||[])[1];
 document.addEventListener('click',ev=>{
  const a=ev.target.closest('a[href]');
  if(a){const h=a.getAttribute('href');let l=null;
   if(/resume\.pdf$/.test(h))l='resume';
   else if(h.startsWith('mailto:'))l='email';
   else if(/linkedin\.com/.test(h))l='linkedin';
   else if(/github\.com/.test(h))l=/github\.com\/medbzkst\/?$/.test(h)?'github':'repo: '+h.replace(/^https?:\/\/github\.com\//,'');
   else if(/\.pdf$/.test(h))l='pdf: '+h.split('/').pop();
   else if(/^https?:/.test(h)&&!h.includes('moe-dataflow.com'))l='out: '+new URL(h).hostname.replace(/^www\./,'');
   if(l)send('click',l);return}
  if(!slug)return;
  const b=ev.target.closest('button,[role=button],input[type=range]');
  if(b&&!b.closest('nav,header.top'))send('demo',slug+': '+(b.textContent||b.getAttribute('aria-label')||b.name||b.type||'').trim().replace(/\s+/g,' ').slice(0,50));
 },{capture:true});

 let seen=0;const marks=[50,100];
 addEventListener('scroll',()=>{const h=document.documentElement;const p=(h.scrollTop+innerHeight)/h.scrollHeight*100;
  while(seen<marks.length&&p>=marks[seen]-2){send('depth',marks[seen]);seen++}},{passive:true});

 let t0=document.visibilityState==='visible'?Date.now():0,acc=0,sent=false;
 const flush=()=>{if(t0){acc+=Date.now()-t0;t0=0}if(!sent&&acc>2000){sent=true;send('time',Math.min(1800,Math.round(acc/1000)))}};
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();else if(!sent)t0=Date.now()});
 addEventListener('pagehide',flush);
})();
