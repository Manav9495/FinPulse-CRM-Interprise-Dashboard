/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* app.js — app shell, sidebar/topbar, router, Dashboard, API Usage & KYC pages. */
(function(){
"use strict";
const {$,$$,icon,inr,statusPill,toast,openModal,closeModal,downloadCSV} = window.FP;
const D = window.FINPULSE;
const appEl=$("#app"), mainEl=$("#main"), authEl=$("#auth-root");

/* ---------- Settings + auth state (persisted, applied on load) ---------- */
const ACCENTS={
  purple:{label:"FinPulse Purple",p:"#6d28d9",p2:"#7c3aed",p3:"#8b5cf6"},
  indigo:{label:"Indigo",p:"#4338ca",p2:"#4f46e5",p3:"#6366f1"},
  blue:{label:"Royal Blue",p:"#1d4ed8",p2:"#2563eb",p3:"#3b82f6"},
  fuchsia:{label:"Fuchsia",p:"#a21caf",p2:"#c026d3",p3:"#d946ef"}
};
const DEFAULT_SETTINGS={profile:{name:"Manav Tyagi",email:"contact@manavportfolio.in",phone:"+91 73031 57792",title:"VP, Portfolio Ops"},prefs:{accent:"purple",density:"comfortable",emailNotif:true,weeklyReport:false,securityAlerts:true,twofa:false}};
let SETTINGS;
try{ SETTINGS={...DEFAULT_SETTINGS,...JSON.parse(localStorage.getItem("finpulse-settings-v1")||"{}")}; SETTINGS.profile={...DEFAULT_SETTINGS.profile,...(SETTINGS.profile||{})}; SETTINGS.prefs={...DEFAULT_SETTINGS.prefs,...(SETTINGS.prefs||{})}; }
catch(e){ SETTINGS=JSON.parse(JSON.stringify(DEFAULT_SETTINGS)); }
function saveSettings(){ try{ localStorage.setItem("finpulse-settings-v1",JSON.stringify(SETTINGS)); }catch(e){} }
function hexRgb(h){ const n=parseInt(h.slice(1),16); return `${(n>>16)&255},${(n>>8)&255},${n&255}`; }
function applySettings(){
  const a=ACCENTS[SETTINGS.prefs.accent]||ACCENTS.purple, r=document.documentElement.style;
  r.setProperty("--primary",a.p); r.setProperty("--primary-2",a.p2); r.setProperty("--primary-3",a.p3);
  r.setProperty("--primary-rgb",hexRgb(a.p)); r.setProperty("--accent",a.p); r.setProperty("--accent-rgb",hexRgb(a.p));
  document.body.classList.toggle("compact",SETTINGS.prefs.density==="compact");
}
applySettings();
function isAuthed(){ try{ return !!(localStorage.getItem("finpulse-auth")||sessionStorage.getItem("finpulse-auth")); }catch(e){ return false; } }
function authInfo(){ try{ return JSON.parse(localStorage.getItem("finpulse-auth")||sessionStorage.getItem("finpulse-auth")||"null"); }catch(e){ return null; } }
function doLogin(email,remember){
  const payload=JSON.stringify({email,at:Date.now()});
  try{ (remember?localStorage:sessionStorage).setItem("finpulse-auth",payload); }catch(e){}
  SETTINGS.profile.email=email; saveSettings();
}
function doLogout(){
  try{ localStorage.removeItem("finpulse-auth"); sessionStorage.removeItem("finpulse-auth"); }catch(e){}
  location.hash="#/login";
}
window.__fpLogout=doLogout;

/* Sidebar logo: real lockup image at /assets/logo.png (see index.html .brand) */

/* ---------- Sidebar (mirrors screenshots) ---------- */
const NAV=[
  {label:"Dashboard",icon:"grid",route:"dashboard",hash:"#/dashboard"},
  {label:"Loan Management",icon:"bank",children:[["All Loan Types","#/loans/types"],["Live Loan Applications","#/loans/live"],["Apply for New Loan","#/loans/apply"]]},
  {label:"Credit Card Management",icon:"card",children:[["All Credit Card Types","#/cards/types"],["Credit Card Information and Applications","#/cards/applications"],["Apply for New Credit Card","#/cards/apply"]]},
  {label:"Insurance Management",icon:"shield",children:[["All Insurance Types","#/insurance/types"],["Insurance Applications","#/insurance/applications"],["Apply for New Insurance","#/insurance/apply"]]},
  {label:"API Usage",icon:"api",route:"api-usage",hash:"#/api-usage"},
  {label:"KYC Management",icon:"kyc",route:"kyc",hash:"#/kyc"},
  {label:"Settings",icon:"gear",route:"settings",hash:"#/settings"}
];
function renderNav(route){
  $("#side-nav").innerHTML=NAV.map(n=>{
    const isParent=n.children&&n.children.some(c=>c[1]==="#/"+route);
    const active=(n.route===route)||isParent;
    return `<div>
      <button class="side-item${active?" active":""}" data-nav="${n.hash||""}" ${n.children?`data-parent="${n.label}"`:""} aria-current="${n.route===route}">${icon(n.icon,18)}<span>${n.label}</span></button>
      ${n.children?`<div class="side-group">${n.children.map(c=>`<button class="side-link${c[1]==="#/"+route?" active":""}" data-nav="${c[1]}">${c[0]}</button>`).join("")}</div>`:""}
    </div>`;
  }).join("");
  $$("#side-nav [data-nav]").forEach(b=>b.onclick=()=>{
    if(b.dataset.parent && !b.dataset.nav){ toggleGroup(b); return; }
    if(b.dataset.nav) location.hash=b.dataset.nav;
    closeMobileNav();
  });
}
function toggleGroup(btn){ const g=btn.nextElementSibling; if(g) g.style.display=g.style.display==="none"?"":"none"; }
const scrim=$("#scrim"), sidebar=$("#sidebar");
function closeMobileNav(){ sidebar.classList.remove("open"); scrim.classList.remove("show"); }
$("#menu-btn").onclick=()=>{ sidebar.classList.toggle("open"); scrim.classList.toggle("show",sidebar.classList.contains("open")); };
scrim.onclick=closeMobileNav;

/* ---------- Topbar: user, role switch, notifications, global search ---------- */
let currentUser={name:SETTINGS.profile.name,role:SETTINGS.profile.title,initials:(SETTINGS.profile.name||"MT").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase()};
function renderUser(){
  $("#user-chip").innerHTML=`<span class="avatar">${currentUser.initials}</span><span class="u-meta"><span class="u-name">${currentUser.name}</span><br><span class="u-role">${currentUser.role}</span></span>${icon("chevD",15)}`;
  $("#role-menu").innerHTML=`<div class="menu-head">Switch Role</div>`+D.roles.map((r,i)=>`<button data-role="${i}"><span class="avatar" style="width:28px;height:28px;font-size:10px">${r.initials}</span><span><b style="display:block;font-size:13px">${r.name}</b><span class="muted small">${r.role}</span></span>${r.name===currentUser.name?`<span style="margin-left:auto;color:var(--primary)">${icon("check",15,2.4)}</span>`:""}</button>`).join("")
    +`<div class="divider" style="margin:6px 4px"></div><button data-goto-settings>${icon("gear",16)} Settings</button><button data-logout style="color:var(--red)">${icon("x",16,2)} Log out</button>`;
  $$("#role-menu [data-role]").forEach(b=>b.onclick=()=>{ currentUser={...D.roles[+b.dataset.role]}; SETTINGS.profile.name=currentUser.name; SETTINGS.profile.title=currentUser.role; saveSettings(); renderUser(); $("#role-menu").hidden=true; toast("Role switched",`You are now acting as ${currentUser.name} — ${currentUser.role}.`,"success"); });
  const gs2=$("#role-menu [data-goto-settings]"); if(gs2) gs2.onclick=()=>{ $("#role-menu").hidden=true; location.hash="#/settings"; };
  const lo=$("#role-menu [data-logout]"); if(lo) lo.onclick=()=>{ $("#role-menu").hidden=true; doLogout(); };
}
renderUser();
$("#user-chip").onclick=e=>{ e.stopPropagation(); const m=$("#role-menu"); m.hidden=!m.hidden; $("#notif-menu").hidden=true; };
$("#notif-btn").onclick=e=>{ e.stopPropagation(); const m=$("#notif-menu"); m.hidden=!m.hidden; $("#role-menu").hidden=true; };
document.addEventListener("click",e=>{ if(!e.target.closest(".rel-wrap")){ $$(".menu").forEach(m=>m.hidden=true); const s=$("#search-results"); if(s) s.hidden=true; }});
$("#notif-menu").innerHTML=`<div class="menu-head">Notifications</div>
  <button data-nnav="#/kyc"><span class="row-ico red" style="width:32px;height:32px">${icon("shield",15)}</span><span><b style="display:block">KYC mismatch flagged</b><span class="muted small">Case #KYC-9042 · 4 mins ago</span></span></button>
  <button data-nnav="#/api-usage"><span class="row-ico" style="width:32px;height:32px">${icon("alert",15)}</span><span><b style="display:block">API budget at 80%</b><span class="muted small">Karza &amp; CIBIL near limit · 1 hr ago</span></span></button>
  <button data-nnav="#/loans/live"><span class="row-ico green" style="width:32px;height:32px">${icon("wallet",15)}</span><span><b style="display:block">₹45L disbursed</b><span class="muted small">LN-44810 · Apex Logistics · 18 mins ago</span></span></button>`;
$$("#notif-menu [data-nnav]").forEach(b=>b.onclick=()=>{ location.hash=b.dataset.nnav; $("#notif-menu").hidden=true; });

function allSearchables(){
  const out=[];
  D.loanApplications.forEach(a=>out.push({label:`${a.name} · ${a.id} · ${a.type} loan`,route:"#/loans/live",q:a.name}));
  D.cardApplications.forEach(a=>out.push({label:`${a.name} · ${a.id} · ${a.bankCard}`,route:"#/cards/applications",q:a.name}));
  D.insuranceApplications.forEach(a=>out.push({label:`${a.name} · ${a.id} · ${a.plan}`,route:"#/insurance/applications",q:a.name}));
  D.kycCases.forEach(a=>out.push({label:`KYC ${a.id} · ${a.name} · ${a.product}`,route:"#/kyc",q:a.name}));
  D.loanTypes.forEach(a=>out.push({label:`Loan product · ${a.name}`,route:"#/loans/types",q:""}));
  D.creditCards.forEach(a=>out.push({label:`Credit card · ${a.bank} ${a.name}`,route:"#/cards/types",q:""}));
  D.insurancePlans.forEach(a=>out.push({label:`Insurance · ${a.name} (${a.provider})`,route:"#/insurance/types",q:""}));
  return out;
}
const gs=$("#global-search"), gsr=$("#search-results");
gs.addEventListener("input",()=>{
  const v=gs.value.trim().toLowerCase();
  if(v.length<2){ gsr.hidden=true; return; }
  const hits=allSearchables().filter(x=>x.label.toLowerCase().includes(v)).slice(0,7);
  gsr.innerHTML=hits.length? hits.map((h,i)=>`<button data-hit="${i}">${icon("search",14)}<span>${h.label}</span></button>`).join("") : `<div class="menu-head muted" style="font-weight:500">No matches for “${gs.value}”</div>`;
  gsr.hidden=false;
  $$("[data-hit]",gsr).forEach((b,i)=>b.onclick=()=>{ const h=hits[i]; window.__pendingSearch=h.q||""; if(h.route==="#/kyc") window.__kycFocus=h.q; location.hash=h.route; gsr.hidden=true; gs.value=""; });
});
gs.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const first=$("[data-hit]",gsr); if(first) first.click(); }});

/* ---------- Helpers shared by pages ---------- */
function statCard(label,value,ic,subHtml,red,count){
  const valHtml=count?`<span data-countup="${count.n}"${count.d?` data-decimals="${count.d}"`:""}${count.s?` data-suffix="${count.s}"`:""}>${value}</span>`:value;
  return `<div class="stat-card"><div class="stat-top"><span class="stat-label">${label}</span><span class="stat-icon${red?" red":""}">${icon(ic,17)}</span></div>
  <div class="stat-value">${valHtml}</div>${subHtml||""}</div>`;
}

/* ================= DASHBOARD ================= */
window.PAGES = window.PAGES || {};
window.PAGES["dashboard"]=function(root){
  root.innerHTML=`
  <div class="page-head"><div><h1>Portfolio &amp; Operations Overview</h1><p class="desc">Real-time telemetry across lending, cards, insurance, and KYC compliance.</p></div>
    <div class="head-actions"><button class="btn" id="dash-range">${icon("cal",15)} Last 30 Days</button><button class="btn btn-primary" id="dash-export">${icon("download",15)} Export Report</button></div></div>
  <section class="grid-stats cols3">
    <div class="stat-card"><div class="stat-top"><span class="stat-label">TOTAL CUSTOMERS &amp; APPLICATIONS</span><span class="stat-icon">${icon("users",17)}</span></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:8px"><div><div class="stat-value" style="margin:0"><span data-countup="14820">14,820</span></div><div class="small muted">Active Customers</div></div><div style="text-align:right"><div class="purple" style="font-weight:800;font-size:19px"><span data-countup="3412">3,412</span></div><div class="small muted">Applications</div></div></div>
      <div class="stat-row"><span class="pill">↗ +12.4%</span><span>vs. previous 30 days</span></div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">ACTIVE APPLICATIONS BREAKDOWN</span><span class="stat-icon">${icon("layers",17)}</span></div>
      <div class="mini-grid" style="margin-top:12px">
        <div class="mini-box"><div class="k">Loans</div><div class="v">1,420</div></div>
        <div class="mini-box"><div class="k">Credit Cards</div><div class="v">1,180</div></div>
        <div class="mini-box"><div class="k">Insurance</div><div class="v">812</div></div></div>
      <div class="stat-row"><span>Total Pipeline</span><b style="color:var(--text)">3,412 active</b></div></div>
    <div class="stat-card"><div class="stat-top"><span class="stat-label">APPLICATION STATUSES</span><span class="stat-icon">${icon("pie",17)}</span></div>
      <div style="display:flex;height:9px;border-radius:99px;overflow:hidden;background:#f1eaff;margin:18px 0 12px" role="img" aria-label="Approved 68 percent, Pending 21 percent, Rejected 11 percent">
        <span style="width:68%;background:var(--primary-2)"></span><span style="width:21%;background:#c4b5fd"></span><span style="width:11%;background:#dc2626"></span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:12px">
        <div><span class="dot"></span> Approved<div style="font-weight:800;font-size:16px">68%</div></div>
        <div><span class="dot" style="background:#c4b5fd"></span> Pending<div style="font-weight:800;font-size:16px">21%</div></div>
        <div><span class="dot red"></span> Rejected<div style="font-weight:800;font-size:16px">11%</div></div></div></div>
    ${statCard("PENDING KYC CASES","184","clip",`<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center"><span class="small muted">Cases awaiting manual review</span><span class="pill solid-red">14 High Priority</span></div><div class="stat-row"><span>Avg. SLA turnaround: 4.2 hrs</span><button class="btn btn-sm" id="go-kyc" style="border:0;color:var(--primary);padding:0 4px">Review Queue →</button></div>`,"red",{n:184})}
    ${statCard("APPROVAL & CONVERSION RATES","74.2%","gear",`<div style="display:flex;justify-content:space-between;align-items:flex-end"><span class="small muted">Approval Rate</span><span style="text-align:right"><span class="purple" style="font-weight:800;font-size:18px">58.6%</span><br><span class="small muted">Conversion Rate</span></span></div><div class="stat-row"><span class="pill">+3.1%</span><span>Conversion lift this month</span></div>`,false,{n:74.2,d:1,s:"%"})}
    ${statCard("API USAGE & EXPENDITURE","1.24M","api",`<div style="display:flex;justify-content:space-between;align-items:flex-end"><span class="small muted">API Calls</span><span style="text-align:right"><b style="font-size:17px">₹4,82,900</b><br><span class="small muted">This Month</span></span></div><div class="stat-row"><span>80.5% of ₹6,00,000 budget</span><span class="purple bold">On Track</span></div>`,false,{n:1.24,d:2,s:"M"})}
  </section>
  <div style="display:grid;grid-template-columns:1.65fr 1fr;gap:18px;margin-bottom:18px" class="dash-mid">
    <section class="card card-pad"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h2>Application Volume &amp; Approval Trend</h2><p class="muted small">Monthly submitted applications vs. approved volume</p></div>
      <div style="display:flex;gap:16px;font-size:12px;align-items:center"><span><span class="dot" style="background:#4c1d95"></span> Volume</span><span><span class="dot"></span> Approved</span></div></div>
      <div class="chart-box" style="margin-top:10px"><canvas id="dash-bars" style="width:100%;height:100%" aria-label="Grouped bar chart of monthly application volume and approvals"></canvas></div></section>
    <section class="card card-pad"><h2>Product-wise Distribution</h2><p class="muted small">Active portfolio share across core financial lines</p>
      <div style="display:flex;gap:16px;align-items:center;margin-top:12px;flex-wrap:wrap"><div class="chart-box donut" style="width:170px;flex:0 0 170px"><canvas id="dash-donut" style="width:100%;height:100%" aria-label="Donut chart of product distribution"></canvas></div>
      <div style="display:grid;gap:12px;font-size:13px"><span><span class="dot"></span> Loans <b style="margin-left:8px">41.6%</b></span><span><span class="dot" style="background:#c4b5fd"></span> Credit Cards <b style="margin-left:8px">34.6%</b></span><span><span class="dot" style="background:#ddd6fe"></span> Insurance <b style="margin-left:8px">23.8%</b></span></div></div>
      <div class="stat-row"><span>Top performing segment</span><span class="purple bold">Personal &amp; SME Loans</span></div></section>
  </div>
  <style>@media(max-width:1100px){.dash-mid{grid-template-columns:1fr!important}}</style>
  <section class="card"><div class="card-head"><div><h2>Recent Activities &amp; Alerts</h2><p class="muted small">Real-time KYC flags, high-value loan disbursements, and API budget alerts</p></div><button class="btn btn-sm" id="view-logs" style="border:0;color:var(--primary)">View All Logs</button></div>
  ${activity("shield","red","KYC Document Mismatch Flagged",'<span class="pill solid-red">High Priority</span>',"Case #KYC-9042 (Rohan Deshmukh) — PAN &amp; Aadhaar address discrepancy detected during automated OCR.","4 mins ago","Inspect","#/kyc")}
  ${activity("wallet","","High-Value Loan Disbursed",'<span class="pill solid">Completed</span>',"Loan #LN-44810 — ₹45,00,000 SME Working Capital facility disbursed to Apex Logistics Pvt. Ltd.","18 mins ago","Details","#/loans/live")}
  ${activity("api","","API Monthly Budget Threshold (80%)",'<span class="pill solid">Advisory</span>',"Credit Bureau &amp; CKYC verification endpoints reached ₹4,82,900 of ₹6,00,000 monthly allocation.","1 hour ago","Manage","#/api-usage")}
  </section>`;
  function activity(ic,red,title,pill,desc,time,btn,hash){
    return `<div class="list-row" style="padding:15px 18px"><span class="row-ico ${red}">${icon(ic,18)}</span>
    <div style="flex:1;min-width:0"><div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap"><b>${title}</b>${pill}</div><p class="muted small">${desc}</p></div>
    <span class="muted small" style="white-space:nowrap">${time}</span><button class="btn btn-sm" data-act-go="${hash}">${btn}</button></div>`;
  }
  $$("[data-act-go]",root).forEach(b=>b.onclick=()=>location.hash=b.dataset.actGo);
  $("#go-kyc",root).onclick=()=>location.hash="#/kyc";
  $("#view-logs",root).onclick=()=>{ location.hash="#/api-usage"; toast("Activity logs","Showing API provider logs behind recent alerts."); };
  $("#dash-range",root).onclick=e=>{ const btns=["Last 30 Days","Last 90 Days","Last 6 Months","Year to Date"]; const cur=btns.indexOf(e.currentTarget.textContent.trim())||0; const next=btns[(cur+1)%btns.length]; e.currentTarget.innerHTML=`${icon("cal",15)} ${next}`; draw(); toast("Range updated",`Dashboard now showing ${next.toLowerCase()}.`); };
  $("#dash-export",root).onclick=()=>{
    downloadCSV("finpulse-dashboard-report.csv",[["Metric","Value"],["Active Customers","14,820"],["Total Applications","3,412"],["Loans","1,420"],["Credit Cards","1,180"],["Insurance","812"],["Approval Rate","74.2%"],["Conversion Rate","58.6%"],["Pending KYC Cases","184"],["API Calls (month)","1.24M"],["API Spend (month)","₹4,82,900"],[],["Month","Submitted","Approved"],...D.dashboardTrend.labels.map((l,i)=>[l,D.dashboardTrend.volume[i],D.dashboardTrend.approved[i]])]);
    toast("Report exported","Portfolio & operations report downloaded as CSV.","success");
  };
  function draw(){
    FP.drawGroupedBars($("#dash-bars",root),D.dashboardTrend);
    FP.drawDonut($("#dash-donut",root),[{value:1420,color:"#7c3aed"},{value:1180,color:"#a78bfa"},{value:812,color:"#ddd6fe"}]);
  }
  draw();
  const onRz=()=>draw(); document.addEventListener("fp:resize",onRz);
  root.__cleanup=()=>document.removeEventListener("fp:resize",onRz);
};
window.PAGES["api-usage"]=function(root){
  let mode="daily", tab="providers";
  root.innerHTML=`
  <div class="page-head"><div><h1>API Usage &amp; Cost Management</h1><p class="desc">Real-time telemetry, unit economics, and provider rate-limit health across all lending &amp; KYC pipelines.</p></div>
    <div class="head-actions"><button class="btn" id="api-export">${icon("download",15)} Export CSV</button><button class="btn btn-primary" id="api-budgets">${icon("sliders",15)} Configure Budgets</button></div></div>
  <section class="grid-stats" style="grid-template-columns:repeat(5,1fr)" id="api-stats"></section>
  <div style="display:grid;grid-template-columns:1.9fr 1fr;gap:18px" class="api-mid">
    <section class="card card-pad"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start">
      <div><h2>API Expenditure Trend</h2><p class="muted small">Spend velocity across all external FinTech providers</p></div>
      <div class="seg" role="tablist" aria-label="Trend range"><button id="seg-daily" class="active">Daily</button><button id="seg-monthly">Monthly</button></div></div>
      <div class="chart-box" style="margin-top:8px"><canvas id="api-bars" style="width:100%;height:100%"></canvas></div>
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--text-2)"><span><span class="dot"></span> Actual Spend &nbsp; <span class="dot" style="background:#ddd6fe"></span> Projected Baseline</span><b style="color:var(--text)" id="api-peak"></b></div></section>
    <section class="card card-pad"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Product-wise API Spend</h2><span class="pill">May 2025</span></div>
      <p class="muted small">Cost allocation by verification module</p><div style="margin-top:14px" id="api-spend-rows"></div>
      <div class="stat-row" style="margin-top:4px"><span>Total Allocated</span><b class="purple" style="font-size:16px">₹4,82,900</b></div></section>
  </div>
  <style>@media(max-width:1100px){.api-mid{grid-template-columns:1fr!important}#api-stats{grid-template-columns:1fr 1fr!important}}@media(max-width:575px){#api-stats{grid-template-columns:1fr!important}}</style>
  <section class="card" style="margin-top:18px">
    <div class="card-head" style="gap:14px"><div class="seg" role="tablist" aria-label="API tables">
      <button id="tab-prov" class="active">API Provider &amp; Service Breakdown</button><button id="tab-err">Error Logs &amp; Abnormal Usage <span class="pill solid-red" style="margin-left:4px">2</span></button></div>
      <span class="muted small">${icon("clock",13)} Last synced: 2 mins ago</span></div>
    <div id="api-table-wrap"></div></section>`;
  const stats=[
    ["Total API Calls","1.24M","api",`<span class="pill">+14.2%</span><div class="small muted" style="margin-top:6px">vs 1.08M last month</div>`],
    ["Monthly Expenditure","₹4,82,900","wallet",`<span class="pill">82% cap</span><div class="small muted" style="margin-top:6px">Budget: ₹5,90,000 /mo</div>`],
    ["Avg Cost per Application","₹141.50","file",`<span class="pill">-3.8%</span><div class="small muted" style="margin-top:6px">3,412 applications processed</div>`],
    ["Cost per Rupee Disbursed","₹0.0042","rupee",`<span class="pill">Optimal</span><div class="small muted" style="margin-top:6px">Target ceiling: ₹0.0050</div>`],
    ["Active Budget Alerts","2 warnings","alert",`<span class="pill solid-red">Action req</span><div class="small muted" style="margin-top:6px">CIBIL &amp; Karza near 90% limit</div>`]
  ];
  $("#api-stats",root).innerHTML=stats.map((s,i)=>`<div class="stat-card" ${i===4?'style="border-color:#f5c6c6"':""}><div class="stat-top"><span class="stat-label">${s[0]}</span><span class="stat-icon${i===4?" red":""}">${icon(s[2],17)}</span></div><div class="stat-value" style="${i===4?"font-size:22px":""}">${s[1]}</div>${s[3]}</div>`).join("");
  const spend=[["KYC Verification","₹1,68,400",34.9],["Credit Checks","₹1,24,500",25.8],["Bank Verification","₹92,300",19.1],["Insurance Validation","₹58,200",12.0],["Document Processing","₹39,500",8.2]];
  $("#api-spend-rows",root).innerHTML=spend.map(s=>`<div class="bar-row"><span>${s[0]}</span><b>${s[1]} <span class="muted" style="font-weight:500">(${s[2]}%)</span></b><div class="meter"><i style="width:${s[2]*2.6}%"></i></div></div>`).join("");
  function monthlyData(){
    const groups=[["Jan",132000],["Feb",148000],["Mar",161000],["Apr",172000],["May",196000]]; 
    return {labels:groups.map(g=>g[0]),values:groups.map(g=>g[1])};
  }
  function draw(){
    const data = mode==="daily"? D.apiTrendDaily : monthlyData();
    FP.drawSingleBars($("#api-bars",root),data);
    const pk=Math.max(...data.values), idx=data.values.indexOf(pk);
    $("#api-peak",root).textContent=`Peak: ₹${inr(pk)} on ${data.labels[idx]}`;
  }
  $("#seg-daily",root).onclick=()=>{ mode="daily"; $("#seg-daily",root).classList.add("active"); $("#seg-monthly",root).classList.remove("active"); draw(); };
  $("#seg-monthly",root).onclick=()=>{ mode="monthly"; $("#seg-monthly",root).classList.add("active"); $("#seg-daily",root).classList.remove("active"); draw(); };
  function renderTable(){
    const wrap=$("#api-table-wrap",root);
    if(tab==="providers"){
      wrap.innerHTML=`<div class="table-wrap"><table aria-label="API providers"><thead><tr><th>Provider &amp; Service Name</th><th>Total Calls</th><th>Success / Failed</th><th>Avg Response</th><th>Cost / Req</th><th>Usage Limits</th></tr></thead><tbody>
      ${D.apiProviders.map(p=>`<tr><td><div class="t-name">${p.name}</div><div class="t-sub">${p.sub}</div></td><td>${p.calls}</td>
        <td>${p.success} <span class="muted">/</span> <span style="color:${p.failed==="2,680"?"#dc2626":"var(--muted)"};font-weight:${p.failed==="2,680"?"700":"400"}">${p.failed}</span></td>
        <td>${p.resp}</td><td class="bold">${p.cost}</td>
        <td style="min-width:140px"><span class="small bold" style="color:${p.used>=85?"#b91c1c":"var(--primary)"}">${p.used}% used</span><div class="meter"><i class="${p.used>=85?"danger":""}" style="width:${p.used}%"></i></div></td></tr>`).join("")}</tbody></table></div>`;
    } else {
      wrap.innerHTML=`<div class="card-pad">${D.apiErrors.map(e=>`<div class="list-row"><span class="row-ico ${e.sev==="High"?"red":""}">${icon("alert",17)}</span><div style="flex:1"><div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap"><b>${e.title}</b>${statusPill(e.sev)}</div><p class="muted small">${e.detail}</p></div><span class="muted small">${e.time}</span></div>`).join("")}</div>`;
    }
    $("#tab-prov",root).classList.toggle("active",tab==="providers"); $("#tab-err",root).classList.toggle("active",tab==="errors");
  }
  $("#tab-prov",root).onclick=()=>{ tab="providers"; renderTable(); };
  $("#tab-err",root).onclick=()=>{ tab="errors"; renderTable(); };
  $("#api-export",root).onclick=()=>{
    downloadCSV("finpulse-api-usage.csv",[["Provider","Service","Total Calls","Success","Failed","Avg Response","Cost/Req","Usage %","Monthly Budget"],...D.apiProviders.map(p=>[p.name,p.sub,p.calls,p.success,p.failed,p.resp,p.cost,p.used+"%",p.budget])]);
    toast("CSV exported","API usage & cost breakdown downloaded.","success");
  };
  $("#api-budgets",root).onclick=()=>{
    const m=openModal(`<div class="modal-head"><div><h2>Configure Budgets</h2><p class="muted small">Monthly caps per provider. Alerts fire at 80% and 90%.</p></div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
    <div class="modal-body"><form id="budget-form"><div style="display:grid;gap:12px">${D.apiProviders.map((p,i)=>`
      <div style="display:grid;grid-template-columns:1fr 160px;gap:12px;align-items:end"><div><b style="font-size:13px">${p.name}</b><div class="muted small">${p.used}% of current budget used</div></div>
      <div class="field"><label style="font-size:11px">Monthly budget (₹)</label><input class="input" name="b${i}" value="${p.budget.replace(/[^\d]/g,"")}" inputmode="numeric"></div></div>`).join("")}</div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><button type="button" class="btn" data-close>Cancel</button><button class="btn btn-primary" type="submit">${icon("check",14,2.2)} Save Budgets</button></div></form></div>`,{label:"Configure budgets"});
    m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);
    m.querySelector("#budget-form").onsubmit=e=>{ e.preventDefault(); D.apiProviders.forEach((p,i)=>{ p.budget="₹"+inr(Number(e.target["b"+i].value)||0); }); closeModal(); toast("Budgets updated","Provider budget caps saved. Alerts will re-arm at 80% / 90%.","success"); };
  };
  renderTable(); draw();
  const onRz=()=>draw(); document.addEventListener("fp:resize",onRz);
  root.__cleanup=()=>document.removeEventListener("fp:resize",onRz);
};

/* ================= KYC ================= */
window.PAGES["kyc"]=function(root){
  let cases=[...D.kycCases], filter="All KYCs", selected=null;
  if(window.__kycFocus){ const f=cases.find(c=>c.name.toLowerCase().includes(window.__kycFocus.toLowerCase())); if(f) selected=f; window.__kycFocus=""; }
  if(!selected) selected=cases[0];
  const filters=["All KYCs","Awaiting KYC","Pending KYC","Approved KYC","Rejected or Requires Correction"];
  const matchFilter=(c,f)=>{
    if(f==="All KYCs") return true;
    if(f==="Awaiting KYC") return c.status==="Awaiting KYC";
    if(f==="Pending KYC") return ["Pending Review","Pending KYC"].includes(c.status);
    if(f==="Approved KYC") return c.status==="Approved";
    if(f==="Rejected or Requires Correction") return c.status==="Rejected";
    return true;
  };
  const countFor=f=>cases.filter(c=>matchFilter(c,f)).length;
  root.innerHTML=`
  <div class="page-head"><div><h1>Unified KYC Management</h1><p class="desc">Review, verify, and audit customer identity submissions across Loans, Credit Cards, and Insurance.</p></div>
    <div class="head-actions"><button class="btn" id="kyc-export">${icon("download",15)} Export Audit Log</button><button class="btn btn-primary" id="kyc-batch">${icon("refresh",15)} Batch Re-verify</button></div></div>
  <div class="filter-pills" id="kyc-pills" style="margin-bottom:18px" role="tablist" aria-label="KYC filters">
    ${filters.map(f=>`<button class="chip${f===filter?" active":""}" data-kf="${f}">${f}<span class="cnt">${countFor(f)}</span></button>`).join("")}</div>
  <div class="two-col-kyc">
    <section class="card"><div class="card-pad" style="padding-bottom:12px">
      <div class="search-box">${icon("search",16)}<input class="input" id="kyc-q" placeholder="Filter by name, PAN, or product..."></div>
      <div style="display:flex;justify-content:space-between;margin-top:12px" class="small"><span class="muted" id="kyc-showing" style="letter-spacing:.05em;font-weight:700"></span><span class="purple bold">Newest first</span></div></div>
      <div id="kyc-list"></div></section>
    <div style="display:grid;gap:18px;align-content:start">
      <section class="card" id="kyc-detail"></section>
      <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:18px" class="kyc-sub">
        <section class="card card-pad" id="kyc-history"></section>
        <section class="card card-pad" id="kyc-api"></section>
      </div>
      <style>@media(max-width:900px){.kyc-sub{grid-template-columns:1fr!important}}</style>
      <section class="card card-pad"><h2 style="font-size:14px;margin-bottom:10px">Rejection / Correction Reason (if applicable)</h2>
        <select class="input" id="kyc-reason" style="max-width:420px"><option value="">Select a reason before rejecting...</option><option>PAN &amp; Aadhaar name mismatch</option><option>Address discrepancy</option><option>Blurry / illegible document</option><option>Face match failed</option><option>Expired document</option></select>
        <div class="err-msg" id="kyc-reason-err">A reason is required to reject or request correction.</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
          <button class="btn" id="kyc-retry">${icon("refresh",15)} Retry Verification</button>
          <button class="btn btn-danger-soft" id="kyc-reject">${icon("x",15,2.2)} Reject / Request Correction</button>
          <button class="btn btn-primary" id="kyc-approve">${icon("check",15,2.2)} Approve KYC</button></div></section>
    </div>
  </div>`;
  function filteredCases(){
    const q=($("#kyc-q",root)?.value||"").toLowerCase();
    return cases.filter(c=>matchFilter(c,filter)&&(!q||(c.name+" "+c.pan+" "+c.product).toLowerCase().includes(q)));
  }
  function docTile(kind,title,sub,badge,cls){
    return `<button class="doc-tile" data-doc="${kind}" data-title="${title}"><span class="doc-preview ${kind}" style="display:block">
      <span class="doc-title-h" style="font-weight:800;letter-spacing:.04em">${kind==="pan"?"GOVERNMENT OF INDIA":kind==="aadhaar"?"UIDAI · AADHAAR":"HDFC BANK STATEMENT"}</span>
      <span class="doc-lines"><i style="width:72%"></i><i style="width:54%"></i><i style="width:66%"></i><i style="width:40%"></i></span>
      <span class="doc-badge${cls==="green"?" green":""}">${badge}</span></span>
      <span class="doc-meta"><span><b style="display:block;font-size:13px">${title}</b><span class="muted small">${sub}</span></span>${icon("eye",16)}</span></button>`;
  }
  function renderList(){
    const list=filteredCases();
    if(selected&&!list.includes(selected)) selected=list[0]||null;
    $("#kyc-showing",root).textContent=`SHOWING ${list.length} OF ${countFor("All KYCs")} KYCS`;
    $("#kyc-list",root).innerHTML=list.length? list.map(c=>`<button class="kyc-list-item${selected&&c.id===selected.id?" selected":""}" data-kyc-sel="${c.id}">
      <span style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${c.name}</b>${statusPill(c.status)}</span>
      <span style="display:flex;justify-content:space-between;gap:8px;margin-top:4px" class="small"><span><span class="dot" style="width:6px;height:6px"></span> <span class="purple bold">${c.product}</span></span><span class="muted">#${c.id} • ${c.ago}</span></span>
      <span style="display:flex;justify-content:space-between;gap:8px;margin-top:5px" class="small"><span class="muted" style="font-family:var(--font-mono)">PAN: ${c.pan}</span><span class="purple bold">${c.docs}</span></span></button>`).join("")
      : `<div class="empty-state"><b>No KYC cases</b>Nothing matches this filter.</div>`;
    $$("[data-kyc-sel]",root).forEach(b=>b.onclick=()=>{ selected=cases.find(x=>x.id===b.dataset.kycSel); renderList(); renderDetail(); });
  }
  function jsonHtml(obj,indent=0){
    return Object.entries(obj).map(([k,v])=>{
      const pad="  ".repeat(indent+1);
      if(v&&typeof v==="object") return `${pad}<span class="jk">"${k}"</span>: {\n${jsonHtml(v,indent+1)}\n${pad}}`;
      const val=typeof v==="string"?`<span class="js">"${v}"</span>`:typeof v==="boolean"?`<span class="jn">${v}</span>`:`<span class="jn">${v}</span>`;
      return `${pad}<span class="jk">"${k}"</span>: ${val}`;
    }).join(",\n");
  }
  function renderDetail(){
    const c=selected, box=$("#kyc-detail",root), hist=$("#kyc-history",root), api=$("#kyc-api",root);
    if(!c){ box.innerHTML=`<div class="empty-state"><b>No case selected</b></div>`; hist.innerHTML=""; api.innerHTML=""; return; }
    const routeFor=c.productType==="loan"?["#/loans/live","View Loan Application"]:c.productType==="card"?["#/cards/applications","View Card Application"]:["#/insurance/applications","View Insurance Application"];
    box.innerHTML=`<div class="card-pad">
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
        <span class="avatar" style="width:52px;height:52px;font-size:16px;background:var(--violet-bg);color:var(--primary)">${c.initials}</span>
        <div style="flex:1;min-width:180px"><div style="font-size:19px;font-weight:800">${c.name}</div>
        <div style="display:flex;gap:8px;margin-top:3px;flex-wrap:wrap"><span class="pill"><span class="dot" style="width:6px;height:6px"></span> ${c.product}</span>${statusPill(c.status)}</div></div>
        <button class="btn btn-primary" id="kyc-view-app">${routeFor[1]} #${c.productType==="loan"?"LN-84920":c.productType==="card"?"CC-40821":"INS-2025-8841"} ↗</button></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:15px" class="small">
        <span class="pill grey"># Case #${c.id}</span><span class="pill grey">${icon("clock",12)} Submitted ${c.time}</span><span class="pill grey">${icon("lock",12)} PAN: ${c.pan}</span></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 10px"><h2 style="font-size:15px">Document Previews</h2><span class="muted small" style="letter-spacing:.05em;font-weight:700">${c.docsCount} DOCUMENT${c.docsCount===1?"":"S"} UPLOADED</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px" class="doc-grid">
        ${docTile("pan","PAN Card","Verified via NSDL","OCR 99%")}
        ${docTile("aadhaar","Aadhaar (Front & Back)","UIDAI XML Match","Masked","green")}
        ${docTile("bank","Bank Statement","HDFC_Stmt_Oct24.pdf","6 Months")}
      </div><style>@media(max-width:767px){.doc-grid{grid-template-columns:1fr!important}}</style></div>`;
    $("#kyc-view-app",box).onclick=()=>location.hash=routeFor[0];
    $$("[data-doc]",box).forEach(b=>b.onclick=()=>openDoc(b.dataset.doc,b.dataset.title,c));
    hist.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:15px">Verification History</h2><span class="small bold" style="color:#b91c1c">${c.timeline.length} Events</span></div>
      <div class="timeline" style="margin-top:14px">${c.timeline.map(t=>`<div class="tl-item ${t[3]||""}"><div style="display:flex;justify-content:space-between;gap:10px"><b style="font-size:13.5px">${t[0]}</b><span class="muted small">${t[2]}</span></div><p class="muted small">${t[1]}</p></div>`).join("")}</div>`;
    const a=c.api;
    api.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="font-size:15px">Third - Party API Response</h2>${a.code===200?'<span class="pill green">200 OK</span>':a.code?`<span class="pill red">${a.code}</span>`:'<span class="pill grey">Awaiting</span>'}</div>
      <p class="small muted" style="margin:8px 0">Provider: <b style="color:var(--text)">${a.provider}</b> &nbsp; Latency: <b class="purple">${a.latency}</b></p>
      <pre class="json">{\n${jsonHtml(a.json)}\n}</pre>
      <button class="btn btn-sm btn-block" id="kyc-copy" style="margin-top:10px">${icon("copy",14)} Copy JSON</button>`;
    $("#kyc-copy",api).onclick=()=>{ const txt=JSON.stringify(a.json,null,2); if(navigator.clipboard) navigator.clipboard.writeText(txt).catch(()=>{}); toast("JSON copied","Third-party API response copied to clipboard.","success"); };
  }
  function openDoc(kind,title,c){
    const body = kind==="pan"
      ? `<div class="big-doc" style="background:linear-gradient(150deg,#fdf4ff,#fae8ff);color:#581c87"><div style="display:flex;justify-content:space-between;gap:14px"><div><b style="letter-spacing:.05em">GOVERNMENT OF INDIA</b><div class="small">Income Tax Department · Permanent Account Number</div><div class="doc-lines" style="max-width:280px"><i></i><i style="width:70%"></i><i style="width:55%"></i></div><div style="margin-top:14px" class="small">PAN</div><b style="font-family:var(--font-mono);letter-spacing:.12em">${c.pan}</b></div><div class="qr"></div></div></div>`
      : kind==="aadhaar"
      ? `<div class="big-doc" style="background:linear-gradient(150deg,#fff7ed,#ffedd5)"><div style="display:flex;gap:16px;flex-wrap:wrap"><div class="qr"></div><div><b>UIDAI · AADHAAR</b><div class="doc-lines" style="width:260px"><i></i><i style="width:72%"></i><i style="width:58%"></i><i style="width:44%"></i></div><p class="small muted" style="margin-top:10px">Aadhaar number masked for privacy. XML signature verified.</p></div></div></div>`
      : `<div class="big-doc"><b>HDFC Bank · Account Statement</b><p class="muted small">6 months ending Oct 2024 · HDFC_Stmt_Oct24.pdf</p><div class="doc-lines" style="margin-top:14px">${[92,88,95,80,90,86].map(w=>`<i style="width:${w}%"></i>`).join("")}</div><p class="small muted" style="margin-top:12px">Cash-flow underwriting inputs extracted via Perfios OCR.</p></div>`;
    const m=openModal(`<div class="modal-head"><div><h2>${title}</h2><p class="muted small">${c.name} · #${c.id} · ${c.pan}</p></div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div><div class="modal-body">${body}<div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" data-close>Done</button></div></div>`,{label:title,wide:true});
    m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);
  }
  $$("#kyc-pills .chip",root).forEach(ch=>ch.onclick=()=>{ $$("#kyc-pills .chip",root).forEach(x=>x.classList.remove("active")); ch.classList.add("active"); filter=ch.dataset.kf; renderList(); renderDetail(); });
  $("#kyc-q",root).addEventListener("input",()=>{ renderList(); });
  $("#kyc-approve",root).onclick=()=>{ if(!selected) return; selected.status="Approved"; selected.docs=selected.docs.replace(/•.*$/,"• Verified"); D.kycCases=cases; toast("KYC approved",`${selected.name} (#${selected.id}) has been verified.`,"success"); refreshPills(); renderList(); renderDetail(); };
  $("#kyc-reject",root).onclick=()=>{
    const reason=$("#kyc-reason",root).value;
    if(!reason){ $("#kyc-reason-err",root).style.display="block"; $("#kyc-reason",root).focus(); return; }
    $("#kyc-reason-err",root).style.display="none";
    if(!selected) return;
    FP.confirmModal({title:"Reject / request correction?",desc:`${selected.name} — ${reason}. The customer will be asked to re-upload corrected documents.`,confirmLabel:"Reject Case",danger:true,onConfirm:()=>{ selected.status="Rejected"; selected.timeline.unshift(["Correction Requested",reason,"Just now",""]); toast("Case rejected",`${selected.id} returned for correction.`,"error"); refreshPills(); renderList(); renderDetail(); }});
  };
  $("#kyc-retry",root).onclick=()=>{ if(!selected) return; toast("Re-verification started",`Re-running PAN & Aadhaar checks for ${selected.name}…`); setTimeout(()=>{ selected.timeline.unshift(["Re-verification Completed","Automated checks re-run — results match previous run.","Just now",""]); renderDetail(); toast("Re-verification complete",`${selected.id} checks refreshed.`,"success"); },900); };
  $("#kyc-batch",root).onclick=()=>{ const pendingN=cases.filter(c=>["Pending Review","Pending KYC","Awaiting KYC"].includes(c.status)).length; toast("Batch re-verify queued",`Re-verifying ${pendingN} pending cases in the background.`); };
  $("#kyc-export",root).onclick=()=>{ downloadCSV("finpulse-kyc-audit-log.csv",[["Case ID","Customer","Product","PAN","Status","Submitted","Documents"],...cases.map(c=>[c.id,c.name,c.product,c.pan,c.status,c.time,c.docs])]); toast("Audit log exported","KYC audit log downloaded as CSV.","success"); };
  function refreshPills(){ $$("#kyc-pills .chip",root).forEach(ch=>{ const f=ch.dataset.kf; ch.innerHTML=`${f}<span class="cnt">${countFor(f)}</span>`; }); }
  renderList(); renderDetail();
};

/* ================= LOGIN ================= */
window.PAGES["login"]=function(root){
  root.innerHTML=`
  <div class="login-shell">
    <section class="login-brand">
      <div class="login-wordmark">FinPulse CRM<span>Enterprise Finance</span></div>
      <h2>Portfolio operations, in real time.</h2>
      <p class="lb-sub">Lending, credit cards, insurance and KYC compliance — one secure workspace for your entire finance portfolio.</p>
      <div class="login-stats">
        <div class="mini-box"><div class="k">Active customers</div><div class="v">14,820</div></div>
        <div class="mini-box"><div class="k">Approval rate</div><div class="v">74.2%</div></div>
        <div class="mini-box"><div class="k">KYC verified</div><div class="v">94.2%</div></div>
      </div>
      <div class="login-foot">Designed &amp; built by Manav Tyagi · <a href="https://manavportfolio.in" target="_blank" rel="noopener">manavportfolio.in</a></div>
    </section>
    <section class="login-form-side">
      <form class="login-card" id="login-form" novalidate>
        <h1>Welcome back</h1>
        <p class="desc">Sign in to your FinPulse CRM workspace.</p>
        <div class="form-grid" style="grid-template-columns:1fr;gap:14px">
          <div class="field"><label for="li-email">Email address <span class="req">*</span></label>
            <input class="input" id="li-email" name="email" type="email" placeholder="you@enterprise.in" autocomplete="username" value="${SETTINGS.profile.email||""}"><div class="err-msg">Enter a valid email address.</div></div>
          <div class="field"><label for="li-pass">Password <span class="req">*</span></label>
            <div class="pw-wrap"><input class="input" id="li-pass" name="password" type="password" placeholder="Enter your password" autocomplete="current-password"><button type="button" class="pw-eye" id="li-eye" aria-label="Show password">${icon("eye",17)}</button></div>
            <div class="err-msg">Password must be at least 6 characters.</div></div>
        </div>
        <div class="login-row">
          <label class="checkline"><input type="checkbox" id="li-remember" checked> Remember me</label>
          <a href="#" id="li-forgot">Forgot password?</a>
        </div>
        <button class="btn btn-primary btn-block" id="li-submit" type="submit" style="height:44px;font-size:14px">Sign in ${icon("arrow",16,2.2)}</button>
        <div class="or-divider">or continue with</div>
        <div class="sso-row">
          <button type="button" class="btn" data-sso="Google">${icon("users",15)} Google</button>
          <button type="button" class="btn" data-sso="Microsoft">${icon("grid",15)} Microsoft</button>
        </div>
        <div class="demo-box"><b>Demo build —</b> any valid email with a 6+ character password works.
          Suggested: <code>contact@manavportfolio.in</code> / <code>finpulse123</code></div>
        <p class="login-copy">Copyright (c) 2026 Manav Tyagi · manavportfolio.in<br>Protected workspace — activity is logged.</p>
      </form>
    </section>
  </div>`;
  const form=$("#login-form",root);
  $("#li-eye",root).onclick=()=>{ const p=$("#li-pass",root); const show=p.type==="password"; p.type=show?"text":"password"; $("#li-eye",root).setAttribute("aria-label",show?"Hide password":"Show password"); p.focus(); };
  $$("[data-sso]",root).forEach(b=>b.onclick=()=>toast("SSO not enabled","Single sign-on is disabled in this demo build. Use email + password."));
  $("#li-forgot",root).onclick=e=>{
    e.preventDefault();
    const email=$("#li-email",root).value.trim();
    const m=openModal(`<div class="modal-head"><div><h2>Reset password</h2><p class="muted small">We will send a sign-in reset link (demo only — nothing is actually sent).</p></div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
    <div class="modal-body"><div class="field"><label>Email address</label><input class="input" id="fp-email" type="email" value="${email.replace(/"/g,'&quot;')}"></div>
    <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px"><button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="fp-send">Send reset link</button></div></div>`,{label:"Reset password"});
    m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);
    m.querySelector("#fp-send").onclick=()=>{ const v=m.querySelector("#fp-email").value.trim(); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){ toast("Invalid email","Enter a valid email to receive the reset link.","error"); return; } closeModal(); toast("Reset link sent",`Demo reset link prepared for ${v}.`,"success"); };
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const email=$("#li-email",root).value.trim(), pass=$("#li-pass",root).value;
    let ok=true;
    const mark=(id,good)=>{ const inp=$(id,root), f=inp.closest(".field"); f.classList.toggle("invalid",!good); inp.classList.toggle("err",!good); if(!good) ok=false; };
    mark("#li-email",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    mark("#li-pass",pass.length>=6);
    if(!ok){ toast("Check the highlighted fields","Email and a 6+ character password are required.","error"); return; }
    const btn=$("#li-submit",root); btn.disabled=true; btn.innerHTML=`${icon("refresh",16)} Signing in…`;
    setTimeout(()=>{
      doLogin(email,$("#li-remember",root).checked);
      currentUser={name:SETTINGS.profile.name,role:SETTINGS.profile.title,initials:(SETTINGS.profile.name||"MT").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase()};
      renderUser();
      toast("Welcome back",`Signed in as ${email}.`,"success");
      location.hash="#/dashboard";
    },700);
  };
  const first=$("#li-email",root); if(first) first.focus();
};

/* ================= SETTINGS ================= */
window.PAGES["settings"]=function(root){
  const SECTIONS=[["profile","Profile","user"],["preferences","Preferences","sliders"],["security","Security","shield"],["data","Data & Workspace","layers"]];
  let sec="profile";
  const ua=navigator.userAgent;
  const sessionInfo=(()=>{ const a=authInfo(); const when=a?new Date(a.at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}):"—"; const dev=/Mobile|Android|iPhone/.test(ua)?"Mobile browser":/Chrome/.test(ua)?"Chrome (desktop)":/Safari/.test(ua)?"Safari":"Browser"; return {when,dev,email:a?a.email:"—"}; })();
  root.innerHTML=`
  <div class="page-head"><div><h1>Settings</h1><p class="desc">Manage your profile, workspace preferences, security and data.</p></div></div>
  <div class="settings-grid">
    <nav class="card card-pad settings-nav" aria-label="Settings sections">
      ${SECTIONS.map(s=>`<button data-sec="${s[0]}" class="${s[0]===sec?"active":""}" aria-current="${s[0]===sec}">${icon(s[2],17)} ${s[1]}</button>`).join("")}
    </nav>
    <div id="settings-body"></div>
  </div>`;
  function initials(n){ return (n||"MT").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase(); }
  function fieldHtml(id,label,val,type="text"){ return `<div class="field"><label for="s-${id}">${label}</label><input class="input" id="s-${id}" type="${type}" value="${String(val).replace(/"/g,'&quot;')}"></div>`; }
  function renderSec(){
    $$("[data-sec]",root).forEach(b=>b.classList.toggle("active",b.dataset.sec===sec));
    const body=$("#settings-body",root), P=SETTINGS.profile, PR=SETTINGS.prefs;
    if(sec==="profile"){
      body.innerHTML=`<section class="card"><div class="card-head"><h2>Profile</h2><span class="pill">Saved to this device</span></div>
      <div class="card-pad"><div style="display:flex;gap:16px;align-items:center;margin-bottom:18px;flex-wrap:wrap">
        <span class="avatar" id="s-avatar" style="width:64px;height:64px;font-size:21px">${initials(P.name)}</span>
        <div><div style="font-size:17px;font-weight:800" id="s-pname">${P.name}</div><div class="muted small">${P.title} · ${P.email}</div></div></div>
      <form id="set-profile"><div class="form-grid">
        ${fieldHtml("name","Full name",P.name)}
        ${fieldHtml("email","Email address",P.email,"email")}
        ${fieldHtml("phone","Phone",P.phone,"tel")}
        <div class="field"><label for="s-title">Job title</label><select class="input" id="s-title">${["VP, Portfolio Ops","Loan Officer","KYC Analyst","Administrator","Relationship Manager"].map(t=>`<option ${t===P.title?"selected":""}>${t}</option>`).join("")}</select></div>
      </div><div style="display:flex;justify-content:flex-end;margin-top:18px"><button class="btn btn-primary" type="submit">${icon("check",15,2.2)} Save profile</button></div></form></div></section>`;
      $("#s-name",body).addEventListener("input",e=>{ $("#s-avatar",body).textContent=initials(e.target.value)||"MT"; $("#s-pname",body).textContent=e.target.value||P.name; });
      $("#set-profile",body).onsubmit=e=>{
        e.preventDefault();
        const name=$("#s-name",body).value.trim(), email=$("#s-email",body).value.trim();
        let ok=true;
        [["#s-name",name.length>=3],["#s-email",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)]].forEach(([sel,good])=>{ const inp=$(sel,body); inp.classList.toggle("err",!good); if(!good) ok=false; });
        if(!ok){ toast("Invalid profile","Enter a full name and a valid email.","error"); return; }
        Object.assign(SETTINGS.profile,{name,email,phone:$("#s-phone",body).value.trim(),title:$("#s-title",body).value});
        saveSettings();
        currentUser={name:SETTINGS.profile.name,role:SETTINGS.profile.title,initials:initials(name)};
        renderUser(); renderSec();
        toast("Profile saved","Your profile and topbar identity were updated.","success");
      };
    } else if(sec==="preferences"){
      body.innerHTML=`<section class="card"><div class="card-head"><h2>Preferences</h2><span class="pill">Applies instantly</span></div><div class="card-pad">
        <div class="pref-row"><div><div class="p-title">Accent colour</div><div class="p-desc">Workspace brand colour — updates buttons, links and highlights everywhere.</div></div>
          <div class="swatch-row" role="radiogroup" aria-label="Accent colour">${Object.entries(ACCENTS).map(([k,a])=>`<button type="button" class="swatch${PR.accent===k?" selected":""}" data-accent="${k}" role="radio" aria-checked="${PR.accent===k}" title="${a.label}" aria-label="${a.label}" style="background:linear-gradient(135deg,${a.p},${a.p2})"><span class="sw-check">${icon("check",18,2.4)}</span></button>`).join("")}</div></div>
        <div class="pref-row"><div><div class="p-title">Interface density</div><div class="p-desc">Comfortable spacing, or compact for denser data views.</div></div>
          <div class="seg" role="tablist" aria-label="Density"><button data-density="comfortable" class="${PR.density==="comfortable"?"active":""}">Comfortable</button><button data-density="compact" class="${PR.density==="compact"?"active":""}">Compact</button></div></div>
        ${[["emailNotif","Email notifications","Application status changes and weekly digests by email."],["weeklyReport","Weekly portfolio report","A Monday-morning summary of portfolio & operations."],["securityAlerts","Security alerts","Sign-in and budget-threshold alerts (API spend ≥ 80%)."]].map(r=>`
        <div class="pref-row"><div><div class="p-title">${r[1]}</div><div class="p-desc">${r[2]}</div></div>
          <label class="switch"><input type="checkbox" data-pref="${r[0]}" ${PR[r[0]]?"checked":""} aria-label="${r[1]}"><span class="track"></span></label></div>`).join("")}
      </div></section>`;
      $$("[data-accent]",body).forEach(b=>b.onclick=()=>{ SETTINGS.prefs.accent=b.dataset.accent; saveSettings(); applySettings(); renderSec(); toast("Accent updated",`${ACCENTS[b.dataset.accent].label} applied across the workspace.`,"success"); });
      $$("[data-density]",body).forEach(b=>b.onclick=()=>{ SETTINGS.prefs.density=b.dataset.density; saveSettings(); applySettings(); renderSec(); toast("Density updated",`${b.dataset.density==="compact"?"Compact":"Comfortable"} interface applied.`,"success"); });
      $$("[data-pref]",body).forEach(t=>t.onchange=()=>{ SETTINGS.prefs[t.dataset.pref]=t.checked; saveSettings(); toast("Preference saved",`${t.checked?"Enabled":"Disabled"} — saved to this device.`,"success"); });
    } else if(sec==="security"){
      body.innerHTML=`<section class="card" style="margin-bottom:18px"><div class="card-head"><h2>Change password</h2><span class="pill grey">Demo — stored locally only</span></div>
      <div class="card-pad"><form id="set-pass"><div class="form-grid">
        <div class="field"><label>Current password</label><input class="input" id="pw-cur" type="password" placeholder="Current password"><div class="err-msg">Enter your current password.</div></div>
        <div class="field"><label>New password</label><input class="input" id="pw-new" type="password" placeholder="At least 8 characters"><div class="err-msg">Use at least 8 characters.</div></div>
        <div class="field full"><label>Confirm new password</label><input class="input" id="pw-conf" type="password" placeholder="Repeat new password"><div class="err-msg">Passwords do not match.</div></div>
      </div><div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" type="submit">${icon("lock",15)} Update password</button></div></form></div></section>
      <section class="card" style="margin-bottom:18px"><div class="card-head"><h2>Two-factor authentication</h2></div><div class="card-pad">
        <div class="pref-row" style="border:0;padding-top:0"><div><div class="p-title">Authenticator app (TOTP)</div><div class="p-desc">Require a one-time code at sign-in. Demo toggle — no service is contacted.</div></div>
        <label class="switch"><input type="checkbox" id="set-2fa" ${PR.twofa?"checked":""} aria-label="Two-factor authentication"><span class="track"></span></label></div></div></section>
      <section class="card"><div class="card-head"><h2>Active session</h2><button class="btn btn-sm btn-danger-soft" id="set-logout">${icon("x",14,2.2)} Log out</button></div><div class="card-pad">
        ${kv([["Signed in as",sessionInfo.email],["Signed in at",sessionInfo.when],["Device",sessionInfo.dev],["Session storage",localStorage.getItem("finpulse-auth")?"Persistent (remembered)":"This tab only"]])}
      </div></section>`;
      function kv(rows){ return rows.map(([k,v])=>`<div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`).join(""); }
      $("#set-2fa",body).onchange=e=>{ SETTINGS.prefs.twofa=e.target.checked; saveSettings(); toast(e.target.checked?"2FA enabled (demo)":"2FA turned off","Security preference saved.","success"); };
      $("#set-logout",body).onclick=()=>FP.confirmModal({title:"Log out of FinPulse CRM?",desc:"You will return to the sign-in page. Local settings stay on this device.",confirmLabel:"Log out",onConfirm:()=>{ doLogout(); toast("Logged out","See you soon."); }});
      $("#set-pass",body).onsubmit=e=>{
        e.preventDefault();
        const cur=$("#pw-cur",body).value, nw=$("#pw-new",body).value, cf=$("#pw-conf",body).value;
        const mark=(id,good,msg)=>{ const inp=$(id,body), f=inp.closest(".field"); f.classList.toggle("invalid",!good); inp.classList.toggle("err",!good); const em=f.querySelector(".err-msg"); if(em) em.textContent=msg; return good; };
        let ok=mark("#pw-cur",cur.length>0,"Enter your current password.");
        ok=mark("#pw-new",nw.length>=8,"Use at least 8 characters.")&&ok;
        ok=mark("#pw-conf",cf===nw&&cf.length>0,"Passwords do not match.")&&ok;
        if(!ok) return;
        e.target.reset();
        toast("Password updated","Demo only — nothing was sent to a server.","success");
      };
    } else {
      body.innerHTML=`<section class="card" style="margin-bottom:18px"><div class="card-head"><h2>Your data</h2></div><div class="card-pad">
        <p class="muted small" style="margin-bottom:14px">Download everything this demo stores about you on this device: settings, profile and applications you created.</p>
        <button class="btn btn-primary" id="set-export">${icon("download",15)} Export my data (JSON)</button></div></section>
      <section class="card" style="border-color:#f5c6c6"><div class="card-head"><h2>Danger zone</h2><span class="pill red">Irreversible</span></div><div class="card-pad">
        <p class="muted small" style="margin-bottom:14px">Reset the workspace: deletes locally stored settings and every application you created in the wizards, then reloads with defaults.</p>
        <button class="btn btn-danger-soft" id="set-reset">${icon("alert",15)} Reset workspace</button></div></section>`;
      $("#set-export",body).onclick=()=>{
        const payload={exportedAt:new Date().toISOString(),settings:SETTINGS,applications:{loans:D.loanApplications.filter(a=>a._new),cards:D.cardApplications.filter(a=>a._new),insurance:D.insuranceApplications.filter(a=>a._new)}};
        const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"})); a.download="finpulse-my-data.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800);
        toast("Data exported","finpulse-my-data.json downloaded.","success");
      };
      $("#set-reset",body).onclick=()=>FP.confirmModal({title:"Reset workspace?",desc:"Settings and wizard-created applications on this device will be deleted. This cannot be undone.",confirmLabel:"Reset everything",danger:true,onConfirm:()=>{
        try{ localStorage.removeItem("finpulse-settings-v1"); localStorage.removeItem("finpulse-apps"); }catch(e){}
        toast("Workspace reset","Reloading with defaults…");
        setTimeout(()=>location.reload(),650);
      }});
    }
  }
  $$("[data-sec]",root).forEach(b=>b.onclick=()=>{ sec=b.dataset.sec; renderSec(); });
  renderSec();
};

/* ================= Router ================= */
const ROUTES={"dashboard":window.PAGES.dashboard,"loans/types":null,"loans/live":null,"loans/apply":null,"cards/types":null,"cards/applications":null,"cards/apply":null,"insurance/types":null,"insurance/applications":null,"insurance/apply":null,"api-usage":window.PAGES["api-usage"],"kyc":window.PAGES.kyc};
let currentCleanup=null;
function render(){
  let route=(location.hash.replace(/^#\//,"")||"dashboard").split("?")[0];
  if(!window.PAGES[route]) route="dashboard";
  if(currentCleanup){ try{currentCleanup();}catch(e){} currentCleanup=null; }
  closeMobileNav(); $$(".menu").forEach(m=>m.hidden=true);
  /* Auth guard: login replaces the shell; everything else requires sign-in */
  if(route==="login"){
    document.body.classList.add("auth-mode");
    authEl.hidden=false; mainEl.innerHTML="";
    window.PAGES.login(authEl);
    FP.initMicro(authEl);
    document.title="Sign in — FinPulse CRM";
    window.scrollTo({top:0});
    return;
  }
  if(!isAuthed()){ location.hash="#/login"; return; }
  document.body.classList.remove("auth-mode");
  authEl.hidden=true; authEl.innerHTML="";
  renderNav(route);
  mainEl.innerHTML="";
  const fn=window.PAGES[route];
  fn(mainEl);
  FP.initMicro(mainEl);
  currentCleanup=mainEl.__cleanup||null;
  document.title="FinPulse CRM — "+route.replace(/^\w/,c=>c.toUpperCase()).replace(/-/g," ").replace(/types$/,"Types").replace(/^Settings$/,"Settings");
  window.scrollTo({top:0});
}
window.addEventListener("hashchange",render);
if(!location.hash) history.replaceState(null,"","#/dashboard");
render();
})();
