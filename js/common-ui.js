/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* common-ui.js — shared runtime (Rulebook §5.2): icons, toast, modal, charts, CSV.
   Page scripts hold data + rendering only; shared behaviour lives here once. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const inr = n => n.toLocaleString("en-IN");
const ICONS={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  bank:'<path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3 3 8h18l-9-5Z"/>',
  card:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/>',
  shield:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
  api:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
  kyc:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 17c.7-1.5 1.7-2.2 3-2.2s2.3.7 3 2.2M14 9h4.5M14 12.5h4.5M14 16h3"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.2-3.2 4-4.8 7.5-4.8s6.3 1.6 7.5 4.8"/>',
  users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5c1-2.8 3.3-4.2 6.5-4.2s5.5 1.4 6.5 4.2M16 5.5a3.5 3.5 0 0 1 0 6.4M17.8 15.6c1.9.5 3.2 1.8 3.9 3.9"/>',
  home:'<path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  store:'<path d="M4 7l1.2-3h13.6L20 7M4 7v13h16V7M4 7h16M9.5 20v-6h5v6"/>',
  car:'<path d="M4.5 15.5 6 9.5A2 2 0 0 1 8 8h8a2 2 0 0 1 2 1.5l1.5 6M4.5 15.5h15M4.5 15.5V19h2.2M19.5 15.5V19h-2.2"/><circle cx="7.5" cy="19" r="1.6"/><circle cx="16.5" cy="19" r="1.6"/>',
  grad:'<path d="m12 4 10 4.5L12 13 2 8.5 12 4Z"/><path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5M22 8.5V15"/>',
  building:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8.5 7h2M13.5 7h2M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2M10 21v-3h4v3"/>',
  heart:'<path d="M12 20.5S3.5 15 3.5 9.3A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8.5 3.3c0 5.7-8.5 11.2-8.5 11.2Z"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
  chevD:'<path d="m6 9 6 6 6-6"/>',
  swap:'<path d="M7 4 3.5 7.5 7 11M3.5 7.5H17M17 13l3.5 3.5L17 20M20.5 16.5H7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  checkC:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  xC:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  arrow:'<path d="M4 12h15M14 6l6 6-6 6"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',
  filter:'<path d="M4 5h16l-6.2 7.5V19l-3.6 2v-8.5L4 5Z"/>',
  wallet:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><circle cx="17" cy="14.8" r="1.4"/>',
  percent:'<path d="M18 6 6 18"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
  layers:'<path d="m12 3.5 9 4.5-9 4.5-9-4.5 9-4.5Z"/><path d="m3.5 12.5 8.5 4.3 8.5-4.3M3.5 16.8 12 21l8.5-4.2"/>',
  pie:'<path d="M11 3.5v8.5h8.5"/><path d="M12.8 13.7A8.5 8.5 0 1 1 20.5 12H12.8v1.7Z"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  alert:'<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4.5M12 17.4v.1"/>',
  file:'<path d="M6 2.8h8L19 8v13.2H6V2.8Z"/><path d="M13.5 2.8V8.5H19M9 13h6.5M9 16.5h6.5"/>',
  clip:'<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5a3 3 0 0 1 6 0M9 11l2 2 4-4"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.6M20 3.5v4h-4"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  cal:'<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 2.8V7M16 2.8V7"/>',
  rupee:'<path d="M6 4h12M6 8.5h12M9 4c6 0 8 2.2 8 4.5S15 13 9 13l6 7"/><path d="M9 13h8.5"/>',
  trend:'<path d="m3.5 17 6-6 4 4 7-8"/><path d="M15 7h5.5v5.5"/>',
  upload:'<path d="M12 16V5M7 10l5-5 5 5M4 20h16"/>',
  sliders:'<path d="M5 7h9M18 7h1M5 17h3M12 17h7"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
};
function icon(name,size=18,sw=1.8){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.grid}</svg>`;
}
/* status → pill class (tokens, Rulebook §3.1 — no per-page colour forks) */
function statusPill(s){
  const map={"Approved":"green","Verified":"green","Disbursed":"solid","Card Issued":"green","Completed":"solid","Active":"green","Under Review":"","Submitted":"","Pending Review":"solid-red","Rejected":"red","Pending":"grey","Pending KYC":"solid","Draft":"grey","Medical/Inspection":"green","Awaiting KYC":"grey","High Priority":"solid-red","Advisory":"solid","Low":"grey","Medium":"amber","High":"solid-red"};
  const cls=map[s]||"";
  const dotCls = cls==="green"?"green-dot":(s==="Rejected"||s==="Pending Review")?"red":"";
  if(s==="Verified") return `<span class="pill green">${icon("checkC",12,2.2)} Verified</span>`;
  if(s==="Rejected") return `<span class="pill red">${icon("xC",12,2.2)} ${s}</span>`;
  if(s==="Pending"||s==="Pending KYC"||s==="Draft") return `<span class="pill ${cls||"grey"}">${icon("clock",12,2.2)} ${s}</span>`;
  return `<span class="pill ${cls}"><span class="dot ${dotCls==="red"?"red":"green"}" style="width:6px;height:6px;${cls==="solid-red"?"background:#fff":""}"></span>${s}</span>`;
}
function toast(title,msg,type="info"){
  const root=$("#toast-root"); if(!root) return;
  const el=document.createElement("div"); el.className="toast "+(type==="error"?"error":type==="success"?"success":"");
  el.innerHTML=`<span class="t-ico">${icon(type==="error"?"alert":type==="success"?"checkC":"bell",19)}</span><div><b>${title}</b>${msg?`<span>${msg}</span>`:""}</div>`;
  root.appendChild(el);
  setTimeout(()=>{ el.style.opacity="0"; el.style.transition="opacity .3s"; setTimeout(()=>el.remove(),320); },4200);
}
let lastFocus=null;
function openModal(html,{wide=false,label="Dialog"}={}){
  lastFocus=document.activeElement;
  closeModal(true);
  const bd=document.createElement("div"); bd.className="modal-backdrop"; bd.id="modal-backdrop";
  bd.innerHTML=`<div class="modal${wide?" wide":""}" role="dialog" aria-modal="true" aria-label="${label}">${html}</div>`;
  bd.addEventListener("mousedown",e=>{ if(e.target===bd) closeModal(); });
  document.body.appendChild(bd); document.body.style.overflow="hidden";
  const f=bd.querySelector("button,[href],input,select,textarea"); if(f) f.focus();
  return bd.querySelector(".modal");
}
function closeModal(instant=false){
  const bd=$("#modal-backdrop"); if(!bd) return;
  if(instant){ bd.remove(); } else bd.remove();
  document.body.style.overflow="";
  if(lastFocus&&lastFocus.focus) lastFocus.focus();
}
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ closeModal(); $$(".menu").forEach(m=>m.hidden=true); }});
window.FP = { $, $$, icon, inr, reduced, statusPill, toast, openModal, closeModal,
  downloadCSV(filename, rows){
    const csv=rows.map(r=>r.map(c=>`"${String(c??"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download=filename; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),800);
  },
  confirmModal({title,desc,confirmLabel="Confirm",danger=false,onConfirm}){
    const m=openModal(`<div class="modal-head"><div><h2>${title}</h2>${desc?`<p class="muted small" style="margin-top:4px">${desc}</p>`:""}</div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
      <div class="modal-body" style="display:flex;gap:10px;justify-content:flex-end;padding-top:18px">
        <button class="btn" data-close>Cancel</button><button class="btn ${danger?"btn-red":"btn-primary"}" id="cf-yes">${confirmLabel}</button></div>`,{label:title});
    m.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal());
    m.querySelector("#cf-yes").onclick=()=>{ closeModal(); onConfirm&&onConfirm(); };
  },
  bindClose(scope=document){ scope.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal()); }
};
/* ---------- Charts (canvas, DPR-aware, reduced-motion safe) ---------- */
function setupCanvas(cv){
  const dpr=Math.min(devicePixelRatio||1,2), r=cv.getBoundingClientRect();
  cv.width=Math.max(r.width,10)*dpr; cv.height=Math.max(r.height,10)*dpr;
  const ctx=cv.getContext("2d"); ctx.scale(dpr,dpr); return {ctx,w:r.width,h:r.height};
}
FP.drawGroupedBars=function(cv,data,{colorA="#4c1d95",colorB="#8b5cf6"}={}){
  if(!cv) return; const {ctx,w,h}=setupCanvas(cv);
  const pad={l:34,r:8,t:14,b:26}, cw=w-pad.l-pad.r, ch=h-pad.t-pad.b;
  const max=Math.max(...data.volume,...data.approved)*1.12;
  const y=v=>pad.t+ch-(v/max)*ch;
  const t0=reduced?1:performance.now();
  function frame(now){
    const p=reduced?1:Math.min((now-t0)/750,1), e=1-Math.pow(1-p,3);
    ctx.clearRect(0,0,w,h);
    ctx.font="11px Inter,sans-serif"; ctx.fillStyle="#8a7aa8"; ctx.strokeStyle="#f1eaff";
    for(let i=0;i<=4;i++){ const v=max*i/4, yy=y(v); ctx.beginPath(); ctx.moveTo(pad.l,yy); ctx.lineTo(w-pad.r,yy); ctx.stroke();
      ctx.fillText(v>=1000?(v/1000)+"k":v, 4, yy+4); }
    const slot=cw/data.labels.length, bw=Math.min(slot*0.26,26);
    data.labels.forEach((lab,i)=>{
      const cx=pad.l+slot*i+slot/2;
      ctx.fillStyle=colorA; roundRect(ctx,cx-bw-3,y(data.volume[i]*e),bw,(data.volume[i]/max)*ch*e,5); ctx.fill();
      ctx.fillStyle=colorB; roundRect(ctx,cx+3,y(data.approved[i]*e),bw,(data.approved[i]/max)*ch*e,5); ctx.fill();
      ctx.fillStyle="#8a7aa8"; ctx.textAlign="center"; ctx.fillText(lab,cx,h-7); ctx.textAlign="left";
    });
    if(p<1&&!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(()=>frame(t0+10000),950); /* guarantee final frame even if rAF stalls */
};
FP.drawSingleBars=function(cv,data,{color="#7c3aed",peakColor="#5b21b6"}={}){
  if(!cv) return; const {ctx,w,h}=setupCanvas(cv);
  const pad={l:38,r:10,t:16,b:28}, cw=w-pad.l-pad.r, ch=h-pad.t-pad.b;
  const max=Math.max(...data.values)*1.15, peakIdx=data.values.indexOf(Math.max(...data.values));
  const y=v=>pad.t+ch-(v/max)*ch;
  const t0=reduced?1:performance.now();
  function fmt(v){ if(v===0) return "₹0"; if(v>=100000) return "₹"+(v/1000)+"k"; const k=v/1000; return "₹"+(Number.isInteger(k)?k:k.toFixed(1))+"k"; }
  function frame(now){
    const p=reduced?1:Math.min((now-t0)/750,1), e=1-Math.pow(1-p,3);
    ctx.clearRect(0,0,w,h); ctx.font="11px Inter,sans-serif"; ctx.fillStyle="#8a7aa8"; ctx.strokeStyle="#f1eaff";
    [0,6250,12500,18750,25000].forEach(v=>{ const yy=y(v); ctx.beginPath(); ctx.moveTo(pad.l,yy); ctx.lineTo(w-pad.r,yy); ctx.stroke(); ctx.fillText(fmt(v),2,yy+4); });
    const slot=cw/data.labels.length, bw=Math.min(slot*0.52,44);
    data.labels.forEach((lab,i)=>{
      const cx=pad.l+slot*i+slot/2, v=data.values[i];
      ctx.fillStyle=i===peakIdx?peakColor:color;
      roundRect(ctx,cx-bw/2,y(v*e),bw,(v/max)*ch*e,6); ctx.fill();
      ctx.fillStyle="#8a7aa8"; ctx.textAlign="center"; ctx.fillText(lab,cx,h-8); ctx.textAlign="left";
    });
    if(p<1&&!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(()=>frame(t0+10000),950);
};
function roundRect(ctx,x,y,w,h,r){
  if(h<=0||w<=0) return;
  r=Math.max(0,Math.min(r,w/2,h/2));
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.arcTo(x+w,y,x+w,y+r,r);
  ctx.lineTo(x+w,y+h-r); ctx.arcTo(x+w,y+h,x+w-r,y+h,r);
  ctx.lineTo(x+r,y+h); ctx.arcTo(x,y+h,x,y+h-r,r);
  ctx.lineTo(x,y+r); ctx.arcTo(x,y,x+r,y,r); ctx.closePath();
}
FP.drawDonut=function(cv,parts){
  if(!cv) return; const {ctx,w,h}=setupCanvas(cv);
  const cx=w/2, cy=h/2, R=Math.min(w,h)/2-8, r=R*0.62, total=parts.reduce((a,p)=>a+p.value,0);
  const t0=reduced?1:performance.now();
  function frame(now){
    const p=reduced?1:Math.min((now-t0)/800,1), e=1-Math.pow(1-p,3);
    ctx.clearRect(0,0,w,h);
    let a=-Math.PI/2;
    parts.forEach(pt=>{
      const sweep=(pt.value/total)*Math.PI*2*e;
      ctx.beginPath(); ctx.arc(cx,cy,R,a,a+sweep); ctx.arc(cx,cy,r,a+sweep,a,true); ctx.closePath(); ctx.fillStyle=pt.color; ctx.fill();
      a+= (pt.value/total)*Math.PI*2*e;
    });
    ctx.fillStyle="#241332"; ctx.font="800 24px 'Plus Jakarta Sans',sans-serif"; ctx.textAlign="center";
    ctx.fillText(inr(total),cx,cy+2);
    ctx.fillStyle="#8a7aa8"; ctx.font="11px Inter,sans-serif"; ctx.fillText("Total Apps",cx,cy+20); ctx.textAlign="left";
    if(p<1&&!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  setTimeout(()=>frame(t0+10000),950);
};
/* ---------- Micro-interactions (vanilla ports of React Bits Micro: Magnet, ClickSpark, TiltedCard, CountUp) ---------- */
FP.initMicro=function(root){
  if(!root||reduced) return;
  const hoverOK=window.matchMedia("(hover:hover)").matches;
  /* CountUp: [data-countup] numbers animate when they enter view */
  const counters=$$("[data-countup]",root);
  if(counters.length&&"IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>es.forEach(en=>{
      if(!en.isIntersecting) return; io.unobserve(en.target);
      const el=en.target, end=parseFloat(el.dataset.countup), dec=+el.dataset.decimals||0, suf=el.dataset.suffix||"", pre=el.dataset.prefix||"";
      const t0=performance.now();
      (function tick(now){
        const p=Math.min((now-t0)/950,1), e=1-Math.pow(1-p,3), v=end*e;
        el.textContent=pre+(dec?v.toFixed(dec):Math.round(v).toLocaleString("en-IN"))+suf;
        if(p<1) requestAnimationFrame(tick);
      })(t0);
    }),{threshold:.4});
    counters.forEach(el=>io.observe(el));
  }
  if(!hoverOK||root.dataset.microBound) return;
  root.dataset.microBound="true";
  let magnetEl=null;
  root.addEventListener("pointermove",e=>{
    /* TiltedCard */
    const card=e.target.closest(".tilt");
    if(card){
      const r=card.getBoundingClientRect(), px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      card.style.setProperty("--mx",(px*100)+"%"); card.style.setProperty("--my",(py*100)+"%");
      card.style.transform=`perspective(900px) rotateX(${((0.5-py)*6).toFixed(2)}deg) rotateY(${((px-0.5)*6).toFixed(2)}deg) translateY(-3px)`;
    }
    /* Magnet */
    const b=e.target.closest(".btn-primary,.btn-green");
    if(b&&!b.disabled){
      const r=b.getBoundingClientRect();
      const dx=Math.max(-7,Math.min(7,(e.clientX-(r.left+r.width/2))*0.22));
      const dy=Math.max(-5,Math.min(5,(e.clientY-(r.top+r.height/2))*0.22));
      b.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
      magnetEl=b;
    }
  });
  root.addEventListener("pointerout",e=>{
    const card=e.target.closest(".tilt");
    if(card&&!card.contains(e.relatedTarget)){ card.style.transform=""; }
    if(magnetEl&&!magnetEl.contains(e.relatedTarget)){ magnetEl.style.transform=""; magnetEl=null; }
  });
  /* ClickSpark (document-level, bound once) */
  if(!window.__fpSparkBound){
    window.__fpSparkBound=true;
    document.addEventListener("click",e=>{
      const b=e.target.closest(".btn"); if(!b||b.disabled) return;
      const wrap=document.createElement("span"); wrap.className="spark-wrap";
      wrap.style.left=e.clientX+"px"; wrap.style.top=e.clientY+"px";
      wrap.style.setProperty("--spark",b.classList.contains("btn-primary")||b.classList.contains("btn-green")?"#ffffff":"#7c3aed");
      for(let i=0;i<8;i++){ const s=document.createElement("i"); s.style.setProperty("--a",(i*45)+"deg"); wrap.appendChild(s); }
      document.body.appendChild(wrap); setTimeout(()=>wrap.remove(),620);
    });
  }
};
window.addEventListener("resize",()=>{ clearTimeout(window.__fpRz); window.__fpRz=setTimeout(()=>document.dispatchEvent(new Event("fp:resize")),180); });
})();
