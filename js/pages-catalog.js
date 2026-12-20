/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* pages-catalog.js — Loans / Credit Cards / Insurance catalogue + application lists.
   All cards & rows rendered from FINPULSE data arrays (Rulebook §5.3 DRY). */
(function(){
const {$,$$,icon,inr,statusPill,toast,openModal,closeModal,downloadCSV} = window.FP;
const D = window.FINPULSE;
window.PAGES = window.PAGES || {};
const pending = () => { const v=window.__pendingSearch||""; window.__pendingSearch=""; return v; };

function criteriaModal(title, lines, accentBtn){
  const m=openModal(`<div class="modal-head"><div><h2>${title}</h2><p class="muted small" style="margin-top:3px">Eligibility criteria &amp; mandatory checks</p></div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
  <div class="modal-body"><ul style="margin:4px 0 0;padding-left:19px;display:grid;gap:8px">${lines.map(l=>`<li>${l}</li>`).join("")}</ul>
  <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"><button class="btn" data-close>Close</button>${accentBtn||""}</div></div>`,{label:title+" criteria"});
  m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);
  return m;
}
function detailModal(title, rows, actionHtml){
  const m=openModal(`<div class="modal-head"><div><h2>${title}</h2></div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
  <div class="modal-body">${rows.map(([k,v])=>`<div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`).join("")}
  ${actionHtml?`<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px">${actionHtml}</div>`:""}</div>`,{label:title});
  m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);
  return m;
}
window.PAGE_UTILS = { criteriaModal, detailModal, pending };

/* ================= LOANS ================= */
D.loanTypes.forEach(l=>{ l.specs=[["Interest Rate",l.rate],["Max Amount",l.max,"",1],["Tenure",l.tenure],["Processing Fee",l.fee]]; });
function loanCard(l){
  return `<article class="product-card tilt">
    <div class="product-media"><img src="${l.img}" alt="${l.name}" loading="lazy" onerror="this.remove()"><span class="active-badge">Active</span></div>
    <div class="product-body">
      <div class="prod-head"><span class="prod-ico">${icon(l.icon,19)}</span><div><h3>${l.name}</h3><p class="muted small" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">${l.desc}</p></div></div>
      <div class="spec-grid">${l.specs.map(s=>`<div class="spec"><div class="k">${icon(s[0]==="Interest Rate"?"percent":s[0]==="Max Amount"?"wallet":s[0]==="Tenure"?"clock":"file",12,2)} ${s[0]}</div><div class="v">${s[1]}</div></div>`).join("")}</div>
      <div class="card-foot-row"><span style="display:flex;gap:6px;align-items:center">${icon("users",15)} Active Borrowers</span><b style="color:var(--text)">${l.borrowers}</b></div>
      <div class="card-actions"><button class="btn" data-criteria="${l.id}">View Criteria</button><button class="btn btn-primary" data-apply-loan="${l.id}">Apply Now ${icon("arrow",14,2.2)}</button></div>
    </div></article>`;
}
window.PAGES["loans/types"]=function(root){
  root.innerHTML=`
  <div class="page-head"><div><h1>All Loan Types</h1><p class="desc">Compare, configure, and manage lending products, interest rates, and eligibility criteria</p></div>
    <div class="head-actions"><select class="input" id="loan-cat" style="width:190px;height:38px" aria-label="Category"><option value="">All Categories</option><option>Secured</option><option>Unsecured</option><option>Business</option></select>
    <button class="btn btn-primary" id="goto-apply-loan">${icon("plus",15,2.2)} Apply for New Loan</button></div></div>
  <nav class="tabs" aria-label="Loan sections"><button class="tab active" data-go="#/loans/types">All Loan Types</button><button class="tab" data-go="#/loans/live">Live Loan Applications</button><button class="tab" data-go="#/loans/apply">Apply for New Loan</button></nav>
  <section class="grid-stats">
    ${stat("Active Loan Products","6","100% Live","layers")}
    ${stat("Avg. Interest Rate","10.4% p.a.","","percent")}
    ${stat("Total Active Portfolio","₹48.2 Cr","+14.6% YoY","bank")}
    ${stat("Avg. Approval Rate","74.2%","+2.1% MoM","gear")}
  </section>
  <div class="product-grid" id="loan-grid">${D.loanTypes.map(loanCard).join("")}</div>
  <div class="empty-state" id="loan-empty" hidden><b>No loan products match</b>Try a different category.</div>`;
  const grid=$("#loan-grid",root), empty=$("#loan-empty",root);
  const catMap={Secured:["home","auto","lap","education"],Unsecured:["personal"],Business:["sme"]};
  $("#loan-cat",root).addEventListener("change",e=>{
    const v=e.target.value;
    const list = v? D.loanTypes.filter(l=>catMap[v].includes(l.id)) : D.loanTypes;
    grid.innerHTML=list.map(loanCard).join(""); empty.hidden=list.length>0; bindLoanCards(root);
  });
  $("#goto-apply-loan",root).onclick=()=>location.hash="#/loans/apply";
  bindLoanCards(root); bindTabs(root);
};
function bindLoanCards(root){
  $$("[data-criteria]",root).forEach(b=>b.onclick=()=>{
    const l=D.loanTypes.find(x=>x.id===b.dataset.criteria);
    const m=criteriaModal(l.name+" — Eligibility", l.eligibility, `<button class="btn btn-primary" id="m-apply">Apply Now ${icon("arrow",14)}</button>`);
    m.querySelector("#m-apply").onclick=()=>{ closeModal(); window.__wizardPreset={loan:l.id}; location.hash="#/loans/apply"; };
  });
  $$("[data-apply-loan]",root).forEach(b=>b.onclick=()=>{ window.__wizardPreset={loan:b.dataset.applyLoan}; location.hash="#/loans/apply"; });
}
function stat(label,value,pill,ic,red){
  return `<div class="stat-card"><div class="stat-top"><span class="stat-label">${label}</span><span class="stat-icon${red?" red":""}">${icon(ic,17)}</span></div>
  <div class="stat-value">${value}</div>${pill?`<div class="stat-sub"><span class="pill">${pill}</span></div>`:""}</div>`;
}
window.__stat=stat;
function bindTabs(root){ $$("[data-go]",root).forEach(t=>t.onclick=()=>location.hash=t.dataset.go); }

window.PAGES["loans/live"]=function(root){
  let rows=[...D.loanApplications], q=pending(), st="", kyc="", emp="";
  root.innerHTML=`
  <div class="page-head"><div><h1>All Loan Types</h1><p class="desc">Compare, configure, and manage lending products, interest rates, and eligibility criteria</p></div>
    <div class="head-actions"><select class="input" style="width:190px;height:38px" aria-label="Category"><option>All Categories</option></select>
    <button class="btn btn-primary" id="goto-apply">${icon("plus",15,2.2)} Apply for New Loan</button></div></div>
  <nav class="tabs"><button class="tab" data-go="#/loans/types">All Loan Types</button><button class="tab active" data-go="#/loans/live">Live Loan Applications</button><button class="tab" data-go="#/loans/apply">Apply for New Loan</button></nav>
  <section class="grid-stats">
    ${statBig("Total Disbursed Volume","₹48.62 Cr",'<span class="pill green">↗ +14.2% MoM</span>',"wallet")}
    ${statBig("Active Applications","184",'<span class="pill solid-red">42 Under Review</span>',"clip")}
    ${statBig("Avg. Ticket Size","₹18.40 L",'<span class="pill grey">Across 4 Loan Types</span>',"layers")}
    ${statBig("KYC Verification Rate","91.8%",'<span class="pill solid-red">15 Pending Checks</span>',"shield")}
  </section>
  <section class="card"><div class="card-head"><h2>Live Loan Applications <span class="pill" id="app-count"></span></h2><span class="muted small">Updated just now</span></div>
    <div class="card-pad" style="padding-bottom:0"><div class="filter-bar">
      <div class="search-box grow">${icon("search",16)}<input class="input" id="f-q" placeholder="Search customer name or Loan ID..." value="${q.replace(/"/g,'&quot;')}"></div>
      <select class="input" id="f-st" style="width:190px" aria-label="Status"><option value="">All Statuses</option>${["Submitted","Under Review","Approved","Disbursed","Rejected","Draft"].map(s=>`<option>${s}</option>`).join("")}</select>
      <select class="input" id="f-kyc" style="width:150px" aria-label="KYC"><option value="">All KYC</option><option>Verified</option><option>Pending</option><option>Rejected</option></select>
      <select class="input" id="f-emp" style="width:190px" aria-label="Employee"><option value="">All Employees</option>${D.employees.map(e=>`<option>${e}</option>`).join("")}</select>
      <button class="btn" id="f-reset">Reset</button></div></div>
    <div class="table-wrap"><table aria-label="Live loan applications"><thead><tr><th>Customer Name</th><th>Loan Type</th><th>Amount (₹)</th><th>Application Date</th><th>Status</th><th>KYC Status</th><th>Assigned Employee</th><th>Action</th></tr></thead>
    <tbody id="loan-tbody"></tbody></table><div class="empty-state" id="loan-t-empty" hidden><b>No applications found</b>Adjust your filters or apply for a new loan.</div></div></section>`;
  $("#goto-apply",root).onclick=()=>location.hash="#/loans/apply";
  const actionFor=r=>{
    if(r.kyc!=="Verified"&&r.status!=="Rejected"&&r.status!=="Draft") return `<button class="btn btn-sm btn-red" data-act="kyc" data-id="${r.id}">Verify KYC</button>`;
    if(r.status==="Approved") return `<button class="btn btn-sm btn-green" data-act="disburse" data-id="${r.id}">Disburse</button>`;
    if(r.status==="Under Review"||r.status==="Submitted") return `<button class="btn btn-sm btn-green" data-act="review" data-id="${r.id}">Review</button>`;
    if(r.status==="Draft") return `<button class="btn btn-sm" data-act="resume" data-id="${r.id}">Resume</button>`;
    if(r.status==="Rejected") return `<button class="btn btn-sm" data-act="details" data-id="${r.id}">Details</button>`;
    return `<button class="btn btn-sm btn-green" data-act="view" data-id="${r.id}">View</button>`;
  };
  function render(){
    const list=rows.filter(r=>(!q||(r.name+" "+r.id).toLowerCase().includes(q.toLowerCase()))&&(!st||r.status===st)&&(!kyc||r.kyc===kyc)&&(!emp||r.employee===emp));
    $("#app-count",root).textContent=list.length+" Applications";
    $("#loan-tbody",root).innerHTML=list.map(r=>`<tr><td><div class="t-name">${r.name}</div><div class="t-sub">${r.id}</div></td><td>${r.type}</td><td class="bold">${r.amount}</td><td>${r.date}</td><td>${statusPill(r.status)}</td><td>${statusPill(r.kyc)}</td><td>${r.employee}</td><td>${actionFor(r)}</td></tr>`).join("");
    $("#loan-t-empty",root).hidden=list.length>0;
    $$("[data-act]",root).forEach(b=>b.onclick=()=>{
      const r=rows.find(x=>x.id===b.dataset.id), act=b.dataset.act;
      if(act==="kyc"){ location.hash="#/kyc"; window.__kycFocus=r.name; toast("KYC queue opened",`Review verification for ${r.name}.`); }
      else if(act==="disburse"){ FP.confirmModal({title:"Disburse "+r.id+"?",desc:`${r.amount} will be disbursed to ${r.name}. This action is recorded in the audit log.`,confirmLabel:"Disburse",onConfirm:()=>{ r.status="Disbursed"; render(); toast("Loan disbursed",`${r.amount} disbursed to ${r.name}.`,"success"); }}); }
      else if(act==="resume"){ window.__wizardPreset={loan:r.type.toLowerCase()}; location.hash="#/loans/apply"; }
      else detailModal(r.id+" — "+r.name,[["Loan Type",r.type],["Amount",r.amount],["Application Date",r.date],["Status",statusPill(r.status)],["KYC Status",statusPill(r.kyc)],["Assigned Employee",r.employee]], act==="review"?`<button class="btn" data-close>Close</button><button class="btn btn-primary" id="m-approve">Approve</button>`:`<button class="btn" data-close>Close</button>`);
      if(act==="review"){ const m=$("#modal-backdrop .modal"); if(m) m.querySelector("#m-approve").onclick=()=>{ closeModal(); r.status="Approved"; render(); toast("Application approved",`${r.id} approved for ${r.name}.`,"success"); }; }
    });
  }
  const bind=(id,fn)=>$(id,root).addEventListener("input",e=>{ fn(e.target.value); render(); });
  bind("#f-q",v=>q=v); bind("#f-st",v=>st=v); bind("#f-kyc",v=>kyc=v); bind("#f-emp",v=>emp=v);
  $("#f-reset",root).onclick=()=>{ q=st=kyc=emp=""; ["#f-q","#f-st","#f-kyc","#f-emp"].forEach(s=>$(s,root).value=""); render(); };
  render(); bindTabs(root);
};
function statBig(label,value,sub,ic){
  return `<div class="stat-card"><div class="stat-top"><span class="stat-label">${label}</span><span class="stat-icon">${icon(ic,17)}</span></div><div class="stat-value">${value}</div>${sub?`<div class="stat-sub">${sub}</div>`:""}</div>`;
}
window.__statBig=statBig;

/* ================= CREDIT CARDS ================= */
function ccVisual(c){
  /* Real card artwork from /assets/credit-cards (renamed per card). Five images carry
     their bank • tier tag burned in; HDFC's does not, so it gets the HTML overlay tag. */
  return `<div class="product-media cc-media"><img src="${c.img}" alt="${c.bank} ${c.name} credit card" loading="lazy" onerror="this.remove()">${c.imgTag?`<span class="tag-chip">${c.bank} • ${c.tier}</span>`:""}</div>`;
}
function cardProduct(c){
  return `<article class="product-card tilt">${ccVisual(c)}
  <div class="product-body"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h3>${c.name}</h3><p class="muted small">${c.network}</p></div><span class="pill">${c.category}</span></div>
  <div class="spec-grid">
    <div class="spec"><div class="k">${icon("wallet",12,2)} Annual Fee</div><div class="v">${c.fee}</div></div>
    <div class="spec"><div class="k">${icon("plus",12,2.4)} Reward Rate</div><div class="v accent">${c.reward}</div></div>
    <div class="spec"><div class="k">${icon("rupee",12,2)} Min. Income</div><div class="v">${c.income}</div></div>
    <div class="spec"><div class="k">${icon("card",12,2)} Active Cards</div><div class="v">${c.active}</div></div>
  </div>
  <div class="card-actions" style="margin-top:auto"><button class="btn" data-cc-criteria="${c.id}">View Criteria</button><button class="btn btn-primary" data-cc-apply="${c.id}">Apply Now ${icon("arrow",14,2.2)}</button></div></div></article>`;
}
function bindCardProducts(root){
  $$("[data-cc-criteria]",root).forEach(b=>b.onclick=()=>{ const c=D.creditCards.find(x=>x.id===b.dataset.ccCriteria);
    const m=criteriaModal(c.bank+" "+c.name+" — Eligibility", c.eligibility, `<button class="btn btn-primary" id="m-apply">Apply Now ${icon("arrow",14)}</button>`);
    m.querySelector("#m-apply").onclick=()=>{ closeModal(); window.__wizardPreset={card:c.id}; location.hash="#/cards/apply"; }; });
  $$("[data-cc-apply]",root).forEach(b=>b.onclick=()=>{ window.__wizardPreset={card:b.dataset.ccApply}; location.hash="#/cards/apply"; });
}
window.PAGES["cards/types"]=function(root){
  let bank="", q="";
  root.innerHTML=`
  <div class="page-head"><div><h1>Credit Card Management</h1><p class="desc">Configure enterprise card tiers, review eligibility, and originate customer applications.</p></div>
    <div class="head-actions"><button class="btn" id="exp-csv">${icon("download",15)} Export CSV</button><button class="btn btn-primary" id="goto-cc-apply">${icon("plus",15,2.2)} New Card Application</button></div></div>
  <nav class="tabs"><button class="tab active" data-go="#/cards/types">All Credit Card Types</button><button class="tab" data-go="#/cards/applications">Credit Card Information &amp; Applications</button><button class="tab" data-go="#/cards/apply">Apply for New Credit Card</button></nav>
  <section class="card card-pad" style="margin-bottom:18px"><div class="filter-bar">
    <div class="search-box grow">${icon("search",16)}<input class="input" id="cc-q" placeholder="Search card name or bank..."></div>
    <select class="input" id="cc-cat" style="width:320px;max-width:100%" aria-label="Category"><option value="">All Categories: Rewards, Travel, Cashback, Business, Luxury</option><option>Travel &amp; Lifestyle</option><option>Cashback</option><option>Ultra-Premium Travel</option><option>Business &amp; Wealth</option><option>Travel Milestones</option></select>
    <button class="btn" id="cc-reset" style="color:#dc2626;border-color:#f5c6c6">${icon("refresh",14)} Reset</button></div>
    <div class="chips" id="bank-chips" style="margin-top:12px"><button class="chip active" data-bank="">All Banks</button>${[...new Set(D.creditCards.map(c=>c.bank))].map(b=>`<button class="chip" data-bank="${b}">${b}</button>`).join("")}</div></section>
  <div class="product-grid" id="cc-grid"></div><div class="empty-state" id="cc-empty" hidden><b>No cards match</b>Reset filters to see the full catalogue.</div>`;
  const grid=$("#cc-grid",root);
  function render(){
    const cat=$("#cc-cat",root).value;
    const list=D.creditCards.filter(c=>(!bank||c.bank===bank)&&(!cat||c.category===cat)&&(!q||(c.name+" "+c.bank).toLowerCase().includes(q.toLowerCase())));
    grid.innerHTML=list.map(cardProduct).join(""); $("#cc-empty",root).hidden=list.length>0; bindCardProducts(root);
  }
  $("#cc-q",root).addEventListener("input",e=>{ q=e.target.value; render(); });
  $("#cc-cat",root).addEventListener("change",render);
  $$("#bank-chips .chip",root).forEach(ch=>ch.onclick=()=>{ $$("#bank-chips .chip",root).forEach(x=>x.classList.remove("active")); ch.classList.add("active"); bank=ch.dataset.bank; render(); });
  $("#cc-reset",root).onclick=()=>{ q=bank=""; $("#cc-q",root).value=""; $("#cc-cat",root).value=""; $$("#bank-chips .chip",root).forEach((x,i)=>x.classList.toggle("active",i===0)); render(); };
  $("#exp-csv",root).onclick=()=>{ downloadCSV("finpulse-credit-cards.csv",[["Card","Bank","Category","Annual Fee","Reward Rate","Min Income","Active Cards"],...D.creditCards.map(c=>[c.name,c.bank,c.category,c.fee,c.reward,c.income,c.active])]); toast("CSV exported","Credit card catalogue downloaded.","success"); };
  $("#goto-cc-apply",root).onclick=()=>location.hash="#/cards/apply";
  render(); bindTabs(root);
};
window.PAGES["cards/applications"]=function(root){
  let rows=[...D.cardApplications], q=pending(), bank="", st="", kyc="";
  root.innerHTML=`
  <div class="page-head"><div><h1>Credit Card Management</h1><p class="desc">Configure enterprise card tiers, review eligibility, and originate customer applications.</p></div>
    <div class="head-actions"><button class="btn" id="exp-cc">${icon("download",15)} Export CSV</button><button class="btn btn-primary" id="goto-cc">${icon("plus",15,2.2)} New Card Application</button></div></div>
  <nav class="tabs"><button class="tab" data-go="#/cards/types">All Credit Card Types</button><button class="tab active" data-go="#/cards/applications">Credit Card Information &amp; Applications</button><button class="tab" data-go="#/cards/apply">Apply for New Credit Card</button></nav>
  <section class="grid-stats">
    ${statBig("Active Cards Issued","12,480",'<span class="pill">+11.4% MoM</span>',"card")}
    ${statBig("Pending Applications","142",'<span class="pill solid">38 Under Review</span>',"clip")}
    ${statBig("Approval Rate","78.4%",'<span class="pill">Across 6 Partner Banks</span>',"checkC")}
    ${statBig("KYC Verification Rate","94.2%",'<span class="pill solid-red">9 Pending Checks</span>',"shield")}
  </section>
  <section class="card"><div class="card-head"><h2>Credit Card Applications</h2><span class="muted small">Updated just now</span></div>
  <div class="card-pad" style="padding-bottom:0"><div class="filter-bar">
    <div class="search-box grow">${icon("search",16)}<input class="input" id="c-q" placeholder="Search customer name or App ID..." value="${q.replace(/"/g,'&quot;')}"></div>
    <select class="input" id="c-bank" style="width:170px" aria-label="Bank"><option value="">All Banks</option>${[...new Set(rows.map(r=>r.bankCard.split(" •")[0]))].map(b=>`<option>${b}</option>`).join("")}</select>
    <select class="input" id="c-st" style="width:170px" aria-label="Status"><option value="">All Statuses</option>${["Submitted","Under Review","Approved","Card Issued","Rejected","Draft"].map(s=>`<option>${s}</option>`).join("")}</select>
    <select class="input" id="c-kyc" style="width:140px" aria-label="KYC"><option value="">All KYC</option><option>Verified</option><option>Pending</option><option>Rejected</option></select>
    <button class="btn" id="c-reset">Reset</button></div></div>
  <div class="table-wrap"><table aria-label="Credit card applications"><thead><tr><th>Customer Name</th><th>Bank &amp; Card</th><th>Requested Limit (₹)</th><th>Application Date</th><th>Status</th><th>KYC Status</th><th>Assigned Employee</th><th>Action</th></tr></thead><tbody id="cc-tbody"></tbody></table>
  <div class="empty-state" id="cc-t-empty" hidden><b>No applications found</b>Adjust your filters.</div></div></section>`;
  const btnFor=r=>{
    if(r.kyc!=="Verified"&&r.status!=="Rejected"&&r.status!=="Draft") return `<button class="btn btn-sm btn-red" data-cact="kyc" data-id="${r.id}">Verify KYC</button>`;
    if(r.status==="Approved") return `<button class="btn btn-sm btn-primary" data-cact="issue" data-id="${r.id}">Issue Card</button>`;
    if(r.status==="Under Review"||r.status==="Submitted") return `<button class="btn btn-sm btn-green" data-cact="review" data-id="${r.id}">Review</button>`;
    if(r.status==="Draft") return `<button class="btn btn-sm" data-cact="resume" data-id="${r.id}">Resume</button>`;
    if(r.status==="Rejected") return `<button class="btn btn-sm" data-cact="details" data-id="${r.id}">Details</button>`;
    return `<button class="btn btn-sm btn-green" data-cact="view" data-id="${r.id}">View</button>`;
  };
  function render(){
    const list=rows.filter(r=>(!q||(r.name+" "+r.id).toLowerCase().includes(q.toLowerCase()))&&(!bank||r.bankCard.startsWith(bank))&&(!st||r.status===st)&&(!kyc||r.kyc===kyc));
    $("#cc-tbody",root).innerHTML=list.map(r=>`<tr><td><div class="t-name">${r.name}</div><div class="t-sub">${r.id}</div></td><td>${r.bankCard.replace(" • "," •<br>")}</td><td class="bold">${r.limit}</td><td>${r.date}</td><td>${statusPill(r.status)}</td><td>${statusPill(r.kyc)}</td><td>${r.employee}</td><td>${btnFor(r)}</td></tr>`).join("");
    $("#cc-t-empty",root).hidden=list.length>0;
    $$("[data-cact]",root).forEach(b=>b.onclick=()=>{
      const r=rows.find(x=>x.id===b.dataset.id), act=b.dataset.cact;
      if(act==="kyc"){ window.__kycFocus=r.name; location.hash="#/kyc"; toast("KYC queue opened",`Review verification for ${r.name}.`); return; }
      if(act==="issue"){ FP.confirmModal({title:"Issue card for "+r.id+"?",desc:`${r.bankCard} (${r.limit}) will be issued to ${r.name} and dispatched.`,confirmLabel:"Issue Card",onConfirm:()=>{ r.status="Card Issued"; render(); toast("Card issued",`${r.bankCard} issued to ${r.name}.`,"success"); }}); return; }
      if(act==="resume"){ location.hash="#/cards/apply"; return; }
      detailModal(r.id+" — "+r.name,[["Bank & Card",r.bankCard],["Requested Limit",r.limit],["Application Date",r.date],["Status",statusPill(r.status)],["KYC Status",statusPill(r.kyc)],["Assigned Employee",r.employee]], act==="review"?`<button class="btn" data-close>Close</button><button class="btn btn-primary" id="m-ap">Approve</button>`:`<button class="btn" data-close>Close</button>`);
      if(act==="review"){ const m=$("#modal-backdrop .modal"); if(m) m.querySelector("#m-ap").onclick=()=>{ closeModal(); r.status="Approved"; render(); toast("Application approved",`${r.id} approved.`,"success"); }; }
    });
  }
  [["#c-q",v=>q=v],["#c-bank",v=>bank=v],["#c-st",v=>st=v],["#c-kyc",v=>kyc=v]].forEach(([s,fn])=>$(s,root).addEventListener("input",e=>{ fn(e.target.value); render(); }));
  $("#c-reset",root).onclick=()=>{ q=bank=st=kyc=""; ["#c-q","#c-bank","#c-st","#c-kyc"].forEach(s=>$(s,root).value=""); render(); };
  $("#exp-cc",root).onclick=()=>{ downloadCSV("finpulse-card-applications.csv",[["App ID","Customer","Bank & Card","Limit","Date","Status","KYC","Employee"],...rows.map(r=>[r.id,r.name,r.bankCard,r.limit,r.date,r.status,r.kyc,r.employee])]); toast("CSV exported","Card applications downloaded.","success"); };
  $("#goto-cc",root).onclick=()=>location.hash="#/cards/apply";
  render(); bindTabs(root);
};

/* ================= INSURANCE ================= */
function specIcon(k){ return /Coverage|Condition|Primary/.test(k)?"wallet":/Premium|Protection/.test(k)?"plus":/Claim/.test(k)?"file":/Active|Underwriting/.test(k)?"card":"clock"; }
function insuranceCard(p){
  return `<article class="product-card tilt">
    <div class="product-media"><img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.remove()"><span class="tag-chip">${icon("shield",12,2.2)} ${p.provider}</span><span class="tag-chip light cat-chip">${p.category}</span></div>
    <div class="product-body"><div><h3>${p.name}</h3><p class="muted small">${p.desc}</p></div>
    <div class="spec-grid">${p.specs.map(s=>`<div class="spec"><div class="k">${icon(specIcon(s[0]),12,2)} ${s[0]}</div><div class="v${s[2]?" accent":""}">${s[1]}</div></div>`).join("")}</div>
    <div class="card-actions" style="margin-top:auto"><button class="btn" data-ins-criteria="${p.id}">View Criteria</button><button class="btn btn-primary" data-ins-apply="${p.id}">Apply Now ${icon("arrow",14,2.2)}</button></div></div></article>`;
}
function bindInsCards(root){
  $$("[data-ins-criteria]",root).forEach(b=>b.onclick=()=>{ const p=D.insurancePlans.find(x=>x.id===b.dataset.insCriteria);
    const lines=[`Provider: <b>${p.provider}</b> · Category: <b>${p.category}</b>`,...p.specs.map(s=>`${s[0]}: <b>${s[1]}</b>`),"CKYC verification &amp; income proof mandatory before underwriting","Medical examination may be required for sums assured above ₹1 Cr"];
    const m=criteriaModal(p.name+" — Criteria", lines, `<button class="btn btn-primary" id="m-apply">Apply Now ${icon("arrow",14)}</button>`);
    m.querySelector("#m-apply").onclick=()=>{ closeModal(); window.__wizardPreset={insurance:p.id}; location.hash="#/insurance/apply"; }; });
  $$("[data-ins-apply]",root).forEach(b=>b.onclick=()=>{ window.__wizardPreset={insurance:b.dataset.insApply}; location.hash="#/insurance/apply"; });
}
window.PAGES["insurance/types"]=function(root){
  let cat="", prov="", q="";
  root.innerHTML=`
  <div class="page-head"><div><h1>Insurance Management</h1><p class="desc">Compare, manage, and originate insurance products across Life, Health, Motor, and Commercial lines.</p></div>
    <button class="btn btn-primary" id="add-ins">${icon("plus",15,2.2)} Add Insurance Product</button></div>
  <nav class="tabs"><button class="tab active" data-go="#/insurance/types">All Insurance Types</button><button class="tab" data-go="#/insurance/applications">Insurance Application</button><button class="tab" data-go="#/insurance/apply">Apply For New Insurance</button></nav>
  <section class="card card-pad" style="margin-bottom:18px"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
    <div class="chips" id="ins-chips"><button class="chip active" data-cat="">All Plans (6)</button>${["Life & Term","Health","Motor","Home & Property","Business & Commercial"].map(c=>`<button class="chip" data-cat="${c}">${c}</button>`).join("")}</div>
    <div style="margin-left:auto;display:flex;gap:10px;flex-wrap:wrap">
      <div class="search-box"><span style="position:absolute;left:11px;top:9px;color:var(--muted)">${icon("filter",15)}</span><input class="input" id="ins-q" placeholder="Filter by plan name..." style="width:210px;padding-left:34px"></div>
      <select class="input" id="ins-prov" style="width:210px" aria-label="Provider"><option value="">All Providers</option>${[...new Set(D.insurancePlans.map(p=>p.provider))].map(p=>`<option>${p}</option>`).join("")}</select></div></div></section>
  <div class="product-grid" id="ins-grid"></div><div class="empty-state" id="ins-empty" hidden><b>No plans match</b>Try another category or provider.</div>`;
  function render(){
    const list=D.insurancePlans.filter(p=>(!cat||p.category===cat||(cat==="Business & Commercial"&&p.category==="Business & Commercial"))&&(!prov||p.provider===prov)&&(!q||p.name.toLowerCase().includes(q.toLowerCase())));
    $("#ins-grid",root).innerHTML=list.map(insuranceCard).join(""); $("#ins-empty",root).hidden=list.length>0; bindInsCards(root);
  }
  $$("#ins-chips .chip",root).forEach(ch=>ch.onclick=()=>{ $$("#ins-chips .chip",root).forEach(x=>x.classList.remove("active")); ch.classList.add("active"); cat=ch.dataset.cat; render(); });
  $("#ins-q",root).addEventListener("input",e=>{ q=e.target.value; render(); });
  $("#ins-prov",root).addEventListener("change",e=>{ prov=e.target.value; render(); });
  $("#add-ins",root).onclick=()=>{
    const m=openModal(`<div class="modal-head"><div><h2>Add Insurance Product</h2><p class="muted small">Newly added plans appear in this catalogue instantly.</p></div><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
    <div class="modal-body"><form id="add-ins-form" novalidate><div class="form-grid">
      <div class="field"><label>Plan Name <span class="req">*</span></label><input class="input" name="name" placeholder="e.g. Family Secure Plus"><div class="err-msg">Plan name is required.</div></div>
      <div class="field"><label>Provider <span class="req">*</span></label><input class="input" name="provider" placeholder="e.g. HDFC Life"><div class="err-msg">Provider is required.</div></div>
      <div class="field"><label>Category</label><select class="input" name="category">${["Life & Term","Health","Motor","Home & Property","Business & Commercial"].map(c=>`<option>${c}</option>`).join("")}</select></div>
      <div class="field"><label>Premium</label><input class="input" name="premium" placeholder="e.g. From ₹1,200/mo"></div>
      <div class="field full"><label>Description</label><textarea class="input" name="desc" rows="2" placeholder="One-line plan summary shown on the card..."></textarea></div></div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><button type="button" class="btn" data-close>Cancel</button><button class="btn btn-primary" type="submit">${icon("plus",14,2.2)} Add Product</button></div></form></div>`,{label:"Add insurance product"});
    m.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeModal);
    m.querySelector("#add-ins-form").onsubmit=e=>{
      e.preventDefault(); const f=e.target; let ok=true;
      [["name"],["provider"]].forEach(([n])=>{ const inp=f.elements[n], fld=inp.closest(".field"); const good=inp.value.trim().length>1; fld.classList.toggle("invalid",!good); inp.classList.toggle("err",!good); if(!good) ok=false; });
      if(!ok) return;
      D.insurancePlans.unshift({id:"plan-"+Date.now(),name:f.name.value.trim(),provider:f.provider.value.trim(),category:f.category.value,desc:f.desc.value.trim()||"Enterprise protection plan with instant CKYC underwriting.",img:"https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=900&auto=format&fit=crop",specs:[["Coverage","Customisable"],["Premium",f.premium.value.trim()||"Custom Quote",1],["Claim Settlement","—"],["Active Policies","0"]]});
      closeModal(); render(); toast("Product added","Your insurance product is live in the catalogue.","success");
    };
  };
  render(); bindTabs(root);
};
window.PAGES["insurance/applications"]=function(root){
  let rows=[...D.insuranceApplications], status="All", q=pending(), planF="", selected=rows[0];
  const statuses=["All","Pending Review","Medical/Inspection","Approved","Rejected"];
  root.innerHTML=`
  <div class="page-head"><div><h1>Insurance Management</h1><p class="desc">Compare, manage, and originate insurance products across Life, Health, Motor, and Commercial lines.</p></div>
    <button class="btn btn-primary" id="add-ins2">${icon("plus",15,2.2)} Add Insurance Product</button></div>
  <nav class="tabs"><button class="tab" data-go="#/insurance/types">All Insurance Types</button><button class="tab active" data-go="#/insurance/applications">Insurance Application</button><button class="tab" data-go="#/insurance/apply">Apply For New Insurance</button></nav>
  <section class="card" style="margin-bottom:18px"><div style="display:grid;grid-template-columns:repeat(4,1fr)" class="ins-stats">
    ${insStat("Total Applications","1,284","+14.2%","file")}${insStat("Pending Underwriting","142","18 urgent","clip")}${insStat("Approved Policies","986","76.8% rate","checkC")}${insStat("Total Sum Assured","₹482.5 Cr","+9.4% QoQ","shield")}
  </div></section>
  <div class="two-col" style="grid-template-columns:1fr 340px">
    <section class="card">
      <div class="card-pad" style="border-bottom:1px solid var(--border)"><div class="chips" id="ins-status-chips">${statuses.map(s=>`<button class="chip${s==="All"?" active":""}" data-st="${s}">${s}</button>`).join("")}</div>
      <div class="filter-bar" style="margin-top:12px"><div class="search-box grow">${icon("search",16)}<input class="input" id="ia-q" placeholder="Filter by applicant or ID..." value="${q.replace(/"/g,'&quot;')}"></div>
      <select class="input" id="ia-plan" style="width:200px" aria-label="Plan type"><option value="">All Plan Types</option>${[...new Set(rows.map(r=>r.plan))].map(p=>`<option>${p}</option>`).join("")}</select></div></div>
      <div id="ia-list"></div>
      <div class="card-head" style="border-top:1px solid var(--border);border-bottom:0"><span class="muted small" id="ia-count"></span><span style="display:flex;gap:8px"><button class="btn btn-sm" id="ia-prev">Previous</button><button class="btn btn-sm" id="ia-next">Next</button></span></div>
    </section>
    <aside class="card" id="ia-quick" aria-live="polite"></aside>
  </div>
  <style>@media(max-width:767px){.ins-stats{grid-template-columns:1fr 1fr!important}}</style>`;
  function insStat(l,v,p,ic){ return `<div style="display:flex;gap:12px;align-items:center;padding:15px 18px;border-right:1px solid #f3efff"><span class="stat-icon">${icon(ic,17)}</span><div><div class="small" style="color:var(--text-2);font-weight:600">${l}</div><div style="display:flex;gap:7px;align-items:center"><b style="font-size:19px">${v}</b><span class="pill">${p}</span></div></div></div>`; }
  function filtered(){ return rows.filter(r=>(status==="All"||r.status===status)&&(!planF||r.plan===planF)&&(!q||(r.name+" "+r.id+" "+r.email).toLowerCase().includes(q.toLowerCase()))); }
  function rowBtn(r){ return (r.status==="Pending Review"||r.status==="Medical/Inspection")?`<button class="btn btn-sm btn-green" data-ia-review="${r.id}">Review</button>`:`<button class="btn btn-sm btn-primary" data-ia-view="${r.id}">View</button>`; }
  function renderList(){
    const list=filtered();
    if(selected&&!list.includes(selected)) selected=list[0]||null;
    $("#ia-list",root).innerHTML=list.length? list.map(r=>`<div class="ins-app-row${selected&&r.id===selected.id?" selected":""}" data-ia-sel="${r.id}" role="button" tabindex="0" aria-label="Select application ${r.id}">
      <span class="ins-app-top"><span class="ins-app-id">${r.id}</span>${statusPill(r.status)}<span class="muted small">${r.date}</span>
      <span style="margin-left:auto;text-align:right"><b>${r.coverage}</b><br><span class="muted small">${r.premium}</span></span>${rowBtn(r)}</span>
      <span style="display:flex;gap:8px;flex-wrap:wrap;margin-top:5px;font-size:13px"><b>${r.name}</b><span class="muted">${r.email}</span></span>
      <span class="muted small" style="display:block">${r.plan} · ${r.provider}</span></div>`).join("")
      : `<div class="empty-state"><b>No applications found</b>Try another status or search.</div>`;
    $("#ia-count",root).textContent=`Showing ${list.length} of ${rows.length} applications`;
    $$("[data-ia-sel]",root).forEach(el=>{
      el.onclick=e=>{ if(e.target.closest("button[data-ia-review],button[data-ia-view]")) return; selected=rows.find(x=>x.id===el.dataset.iaSel); renderList(); };
      el.onkeydown=e=>{ if(e.key==="Enter"&&!e.target.closest("button")){ selected=rows.find(x=>x.id===el.dataset.iaSel); renderList(); } };
    });
    $$("[data-ia-review]",root).forEach(b=>b.onclick=e=>{ e.stopPropagation(); review(rows.find(x=>x.id===b.dataset.iaReview)); });
    $$("[data-ia-view]",root).forEach(b=>b.onclick=e=>{ e.stopPropagation(); view(rows.find(x=>x.id===b.dataset.iaView)); });
    renderQuick();
  }
  function renderQuick(){
    const box=$("#ia-quick",root); const r=selected;
    box.innerHTML=r? `<div class="card-head"><h2>Underwriting Quick View</h2><span class="purple bold small" style="font-family:var(--font-mono)">${r.id}</span></div>
    <div class="card-pad"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><div style="font-size:16px;font-weight:800">${r.name}</div><div class="muted small" style="word-break:break-all">${r.email}</div></div>${statusPill(r.status)}</div>
    <div style="background:#fdfbff;border:1px solid var(--border);border-radius:11px;padding:12px 14px;margin:13px 0;display:flex;justify-content:space-between;gap:10px"><div><div class="small muted">Insurance Plan &amp; Provider</div><b>${r.plan}</b><div class="muted small">${r.provider}</div></div><span class="prod-ico">${icon("shield",18)}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="mini-box"><div class="k">Coverage Amount</div><div class="v" style="color:var(--primary)">${r.coverage}</div></div><div class="mini-box"><div class="k">Annual Premium</div><div class="v">${r.premium.replace(" / yr","")}</div></div></div>
    <div class="kv" style="margin-top:8px"><span class="k">Submitted Date</span><span class="v">${r.date}</span></div>
    <div style="display:flex;gap:9px;margin-top:14px">${(r.status==="Pending Review"||r.status==="Medical/Inspection")?`<button class="btn btn-primary" style="flex:1" id="qv-review">${icon("eye",15)} Review</button>`:""}<button class="btn" style="flex:${r.status==="Pending Review"||r.status==="Medical/Inspection"?"0 0 84px":"1"}" id="qv-view">View</button></div></div>`
    : `<div class="empty-state"><b>No application selected</b></div>`;
    const rv=$("#qv-review",box); if(rv) rv.onclick=()=>review(r);
    const vw=$("#qv-view",box); if(vw) vw.onclick=()=>view(r);
  }
  function review(r){
    detailModal("Underwriting Review — "+r.id,[["Applicant",r.name],["Email",r.email],["Plan & Provider",`${r.plan} · ${r.provider}`],["Coverage",r.coverage],["Annual Premium",r.premium],["Submitted",r.date],["Status",statusPill(r.status)]],
    `<button class="btn btn-danger-soft" id="rv-reject">Reject</button><button class="btn" data-close>Close</button><button class="btn btn-primary" id="rv-approve">${icon("check",14,2.2)} Approve Policy</button>`);
    const m=$("#modal-backdrop .modal");
    m.querySelector("#rv-approve").onclick=()=>{ closeModal(); r.status="Approved"; renderList(); toast("Policy approved",`${r.id} approved for ${r.name}.`,"success"); };
    m.querySelector("#rv-reject").onclick=()=>{ closeModal(); r.status="Rejected"; renderList(); toast("Application rejected",`${r.id} has been rejected.`,"error"); };
  }
  function view(r){ detailModal(r.id+" — "+r.name,[["Applicant",r.name],["Email",r.email],["Plan & Provider",`${r.plan} · ${r.provider}`],["Coverage",r.coverage],["Annual Premium",r.premium],["Submitted",r.date],["Status",statusPill(r.status)]],`<button class="btn btn-primary" data-close>Done</button>`); }
  $$("#ins-status-chips .chip",root).forEach(ch=>ch.onclick=()=>{ $$("#ins-status-chips .chip",root).forEach(x=>x.classList.remove("active")); ch.classList.add("active"); status=ch.dataset.st; renderList(); });
  $("#ia-q",root).addEventListener("input",e=>{ q=e.target.value; renderList(); });
  $("#ia-plan",root).addEventListener("change",e=>{ planF=e.target.value; renderList(); });
  $("#ia-prev",root).onclick=()=>toast("Pagination","Showing the current shortlist of applications.");
  $("#ia-next",root).onclick=()=>toast("Pagination","Showing the current shortlist of applications.");
  $("#add-ins2",root).onclick=()=>{ window.__insFocusAdd=true; location.hash="#/insurance/types"; setTimeout(()=>{ const b=$("#add-ins"); if(b) b.click(); },60); };
  renderList(); bindTabs(root);
};
})();
