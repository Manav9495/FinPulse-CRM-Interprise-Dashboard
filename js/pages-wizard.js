/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* pages-wizard.js — multi-step origination wizards (Loan / Credit Card / Insurance).
   One shared engine; each product supplies steps, summary and submit behaviour. */
(function(){
const {$,$$,icon,inr,toast,openModal,closeModal} = window.FP;
const D = window.FINPULSE;
window.PAGES = window.PAGES || {};
const today = () => new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});

function stepsBar(steps,current){
  return `<div class="steps-bar" role="list" aria-label="Progress">${steps.map((s,i)=>{
    const st=i<current?"done":i===current?"active":"";
    return `${i?`<span class="step-sep${i<=current?" done":""}"></span>`:""}<span class="step-item ${st}" role="listitem" aria-current="${i===current}"><span class="step-dot">${i<current?icon("check",15,2.4):i+1}</span><span><span class="s-title">${s[0]}</span><br><span class="s-state">${i<current?"Completed":i===current?"In Progress":"Upcoming"}</span></span></span>`;
  }).join("")}</div>`;
}
function field(name,label,val="",ph="",type="text",req=true,extra=""){
  return `<div class="field"><label for="w-${name}">${label} ${req?'<span class="req">*</span>':""}</label><input class="input" id="w-${name}" name="${name}" type="${type}" value="${String(val).replace(/"/g,'&quot;')}" placeholder="${ph}" ${extra}><div class="err-msg" data-err-for="${name}"></div></div>`;
}
function validateField(root,name,msg,ok){
  const inp=$(`#w-${name}`,root); if(!inp) return true;
  const fld=inp.closest(".field"); fld.classList.toggle("invalid",!ok); inp.classList.toggle("err",!ok);
  const e=$("[data-err-for='"+name+"']",fld); if(e) e.textContent=msg;
  return ok;
}
const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), isPhone=v=>v.replace(/\D/g,"").length>=10,
      isPAN=v=>/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v.trim().toUpperCase()), isName=v=>v.trim().length>=3;

function applicantStep(root,st,catFieldHtml,catKey){
  root.querySelector("#wiz-body").innerHTML=`
  <form id="step-form" novalidate><div class="form-grid">
    ${field("fullName","Full Name",st.fullName,"e.g. Rohan Malhotra")}
    ${field("email","Email Address",st.email,"rohan.malhotra@enterprise.in","email")}
    ${field("phone","Phone Number",st.phone,"+91 98765 43210","tel")}
    ${field("dob","Date of Birth",st.dob,"","date")}
    ${field("pan","PAN Number",st.pan,"ABCDE1234F")}
    ${field("income","Annual Income (INR)",st.income,"₹ 24,00,000")}
    <div class="full">${catFieldHtml}</div>
    <div class="full"><label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px">KYC &amp; Income Document Upload <span style="color:#dc2626">*</span></label>
      <div class="dropzone" id="dz" tabindex="0" role="button" aria-label="Upload KYC documents">
        <div class="drop-ico">${icon("upload",20)}</div><b>Drag &amp; drop PAN Card, Aadhaar, or ITR / Salary Slips</b>
        <p class="muted small">Supports PDF, JPG, PNG up to 10MB per file</p>
        <div id="dz-files" style="margin:10px 0;display:grid;gap:6px;text-align:left">${(st.files||[]).map(f=>`<span class="pill grey" style="justify-content:flex-start">${icon("file",12)} ${f}</span>`).join("")}</div>
        <button type="button" class="btn btn-sm" id="dz-browse">Browse Files</button>
        <input type="file" id="dz-input" multiple accept=".pdf,.jpg,.jpeg,.png" class="visually-hidden">
      </div><div class="err-msg" id="dz-err"></div></div>
  </div></form>`;
  const dz=$("#dz",root), inp=$("#dz-input",root);
  const addFiles=files=>{ st.files=[...(st.files||[]),...[...files].map(f=>f.name)]; $("#dz-err",root).style.display="none";
    $("#dz-files",root).innerHTML=st.files.map(f=>`<span class="pill grey" style="justify-content:flex-start">${icon("file",12)} ${f}</span>`).join("");
    toast("Document attached",st.files[st.files.length-1],"success"); };
  $("#dz-browse",root).onclick=()=>inp.click();
  dz.onclick=e=>{ if(e.target.id!=="dz-browse") inp.click(); };
  dz.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); inp.click(); }};
  inp.onchange=()=>addFiles(inp.files);
  ["dragover","dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{ e.preventDefault(); dz.classList.toggle("dragover",ev==="dragover"); if(ev==="drop") addFiles(e.dataTransfer.files); }));
  if(catKey){ $$("[data-choice]",root).forEach(b=>b.onclick=()=>{ st[catKey]=b.dataset.choice; $$("[data-choice]",root).forEach(x=>x.classList.toggle("selected",x===b)); updateSummary(); }); }
  return ()=>{
    Object.assign(st,{fullName:$("#w-fullName",root).value,email:$("#w-email",root).value,phone:$("#w-phone",root).value,dob:$("#w-dob",root).value,pan:$("#w-pan",root).value,income:$("#w-income",root).value});
    let ok=true;
    ok=validateField(root,"fullName","Please enter the applicant's full name.",isName(st.fullName))&&ok;
    ok=validateField(root,"email","Enter a valid email address.",isEmail(st.email))&&ok;
    ok=validateField(root,"phone","Enter a valid phone number (10+ digits).",isPhone(st.phone))&&ok;
    ok=validateField(root,"dob","Date of birth is required.",!!st.dob)&&ok;
    ok=validateField(root,"pan","Enter a valid PAN (e.g. ABCDE1234F).",isPAN(st.pan))&&ok;
    ok=validateField(root,"income","Annual income is required.",st.income.replace(/[^\d]/g,"").length>=4)&&ok;
    if(!st.files||!st.files.length){ const e=$("#dz-err",root); e.textContent="Upload at least one KYC document."; e.style.display="block"; ok=false; }
    if(catKey&&!st[catKey]){ toast("Select a category","Choose a "+catKey+" to continue.","error"); ok=false; }
    return ok;
  };
}
function navBtns(root,{back,nextLabel="Continue",submitLabel}={}){
  return `<div style="display:flex;gap:10px;justify-content:space-between;margin-top:20px;flex-wrap:wrap">
    <span>${back?`<button class="btn" id="wiz-back">${icon("arrow",14)} Back</button>`:`<button class="btn" id="wiz-draft">${icon("file",15)} Save as Draft</button>`}</span>
    <span style="display:flex;gap:10px"><button class="btn btn-primary" id="wiz-next">${submitLabel||nextLabel} ${icon("arrow",15,2.2)}</button></span></div>`;
}
function persistDraft(kind){
  const st=WIZ_STATE[kind];
  const base={name:st.fullName||"Draft Applicant",date:today(),_new:false};
  if(kind==="loan") D.loanApplications.unshift({...base,id:"LN-"+(90430+Math.floor(Math.random()*400)),type:(D.loanTypes.find(l=>l.id===st.loanId)||{}).name?.replace(" Loan","")||"Personal",amount:"₹"+inr(Number(st.amount||500000)),status:"Draft",kyc:"Pending",employee:"Rohan Deshmukh"});
  if(kind==="card") D.cardApplications.unshift({...base,id:"CC-"+(40830+Math.floor(Math.random()*400)),bankCard:cardLabel(st.cardId),limit:"₹"+inr(Number(st.limit||300000)),status:"Draft",kyc:"Pending",employee:"Ananya Iyer"});
  if(kind==="insurance") D.insuranceApplications.unshift({...base,id:"INS-2025-"+(8850+Math.floor(Math.random()*90)),email:st.email||"—",plan:planLabel(st),"provider":"—",coverage:"₹"+inr(Number(st.coverage||2000000)),premium:"₹"+inr(Number(st.premium||2450))+" / mo",status:"Pending Review"});
  toast("Draft saved","You can resume this application any time from the applications list.");
}
function cardLabel(id){ const c=D.creditCards.find(x=>x.id===id); return c?`${c.bank} • ${c.name}`:"—"; }
function planLabel(st){ const p=D.insurancePlans.find(x=>x.id===(st.planId||st.insuranceId)); return p?p.name:(st.category||"Insurance Plan"); }
const WIZ_STATE={
  loan:{step:0,amount:750000,tenure:36,employment:"Salaried",files:[],loanId:"personal"},
  card:{step:0,limit:500000,files:[],cardId:"regalia-gold-hdfc"},
  insurance:{step:0,category:"Life & Term",files:[],coverage:20000000,premium:2450}
};
let updateSummary=()=>{};
function wizardShell(root,{title,desc,tabs,activeTab,steps,summaryHtml,bodyStepLabel}){
  root.innerHTML=`
  <div class="page-head"><div><h1>${title}</h1><p class="desc">${desc}</p></div></div>
  ${tabs?`<nav class="tabs">${tabs.map(t=>`<button class="tab${t[1]===activeTab?" active":""}" data-go="${t[0]}">${t[1]}</button>`).join("")}</nav>`:""}
  <div id="wiz-steps">${stepsBar(steps,0)}</div>
  <div class="two-col"><section class="card"><div class="card-head"><div><h2 id="wiz-step-title"></h2><p class="muted small" id="wiz-step-desc"></p></div><span class="pill" id="wiz-step-count"></span></div>
  <div class="card-pad" id="wiz-body"></div></section>
  <aside class="card" id="wiz-summary">${summaryHtml}</aside></div>`;
  $$("[data-go]",root).forEach(t=>t.onclick=()=>location.hash=t.dataset.go);
}
function setStep(root,steps,i){
  $("#wiz-steps",root).innerHTML=stepsBar(steps,i);
  $("#wiz-step-title",root).textContent=steps[i][0];
  $("#wiz-step-desc",root).textContent=steps[i][1];
  $("#wiz-step-count",root).textContent=`Step ${i+1} of ${steps.length}`;
}

/* ---------- LOAN WIZARD ---------- */
window.PAGES["loans/apply"]=function(root){
  const st=WIZ_STATE.loan; st.step=0;
  if(window.__wizardPreset&&window.__wizardPreset.loan){ st.loanId=window.__wizardPreset.loan; window.__wizardPreset=null; }
  const steps=[["Applicant & KYC Info","Enter primary applicant details for CKYC verification."],["Loan & Eligibility","Choose product, amount and tenure."],["Documents & Income","Employer details and supporting documents."],["Review & Submit","Verify every detail before submission."]];
  const tabs=[["#/loans/types","All Loan Types"],["#/loans/live","Live Loan Applications"],["#/loans/apply","Apply for New Loan"]];
  wizardShell(root,{title:"Apply for New Loan",desc:"Originate a new lending application with CKYC verification and instant eligibility checks.",tabs,activeTab:"Apply for New Loan",steps,summaryHtml:""});
  function summary(){
    const l=D.loanTypes.find(x=>x.id===st.loanId)||D.loanTypes[0];
    const emi=Math.round((Number(st.amount)*(0.105/12))/(1-Math.pow(1+0.105/12,-Number(st.tenure))));
    $("#wiz-summary",root).innerHTML=`<div class="card-head"><h2>Application Summary</h2><span class="pill"><span class="dot" style="width:6px;height:6px"></span> CKYC Pending</span></div>
    <div class="card-pad"><div style="background:#fdfbff;border:1px solid var(--border);border-radius:11px;padding:13px 15px">
      <div class="small" style="letter-spacing:.06em;color:var(--muted);font-weight:700">SELECTED PRODUCT</div><b class="purple" style="font-size:16px">${l.name}</b>
      <p class="muted small">${l.desc}</p></div>
    <div class="kv"><span class="k">Requested Amount</span><span class="v">₹${inr(Number(st.amount))}</span></div>
    <div class="kv"><span class="k">Tenure</span><span class="v">${st.tenure} months</span></div>
    <div class="kv"><span class="k">Interest Rate</span><span class="v">${l.rate}</span></div>
    <div class="kv"><span class="k">Est. Monthly EMI</span><span class="v purple">₹${inr(emi)}</span></div>
    <div class="kv"><span class="k">Underwriting Mode</span><span class="v">STP (Straight-Through)</span></div>
    <div class="divider"></div><div class="small" style="letter-spacing:.06em;font-weight:700;color:var(--muted)">CURRENT STEP REQUIREMENTS</div>
    <div style="display:grid;gap:7px;margin-top:9px;font-size:13px">
      <span>${st.fullName&&st.pan?`<span class="purple">${icon("checkC",14)}</span>`:`<span class="muted">${icon("clock",14)}</span>`} Primary applicant identity</span>
      <span>${(st.files||[]).length?`<span class="purple">${icon("checkC",14)}</span>`:`<span class="muted">${icon("clock",14)}</span>`} KYC document upload</span>
      <span>${st.step>=2?`<span class="purple">${icon("checkC",14)}</span>`:`<span class="muted">${icon("clock",14)}</span>`} Income verification</span></div></div>`;
  }
  updateSummary=summary;
  let validateStep1=null;
  function renderStep(){
    const i=st.step; setStep(root,steps,i); summary();
    const body=$("#wiz-body",root);
    if(i===0){
      body.innerHTML=`<form id="step-form" novalidate></form>`;
      validateStep1=applicantStep(root,st,"",null); summary();
      body.insertAdjacentHTML("beforeend",navBtns(root,{}));
      wireNav(()=>validateStep1());
    } else if(i===1){
      body.innerHTML=`<div class="form-grid">
        <div class="field full"><label>Loan Product <span class="req">*</span></label><select class="input" id="w-loanId">${D.loanTypes.map(l=>`<option value="${l.id}" ${l.id===st.loanId?"selected":""}>${l.name} — ${l.rate}</option>`).join("")}</select></div>
        <div class="field full"><label>Loan Amount (₹) — <b class="purple" id="amt-lbl">₹${inr(Number(st.amount))}</b></label><div class="range-wrap"><input type="range" id="w-amount" min="50000" max="5000000" step="10000" value="${st.amount}"></div><div style="display:flex;justify-content:space-between" class="muted small"><span>₹50K</span><span>₹50L</span></div></div>
        <div class="field"><label>Tenure (months)</label><select class="input" id="w-tenure">${[12,24,36,48,60,84].map(t=>`<option ${t==st.tenure?"selected":""}>${t}</option>`).join("")}</select></div>
        <div class="field"><label>Purpose</label><input class="input" id="w-purpose" placeholder="e.g. Home renovation" value="${st.purpose||""}"></div>
        <div class="field full"><label>Loan Purpose Category</label><div class="choice-grid" style="grid-template-columns:repeat(4,1fr)" id="purpose-grid">
          ${[["home","Home"],["user","Personal"],["store","Business"],["grad","Education"]].map(c=>`<button type="button" class="choice${st.purposeCat===c[1]?" selected":""}" data-purpose="${c[1]}">${icon(c[0],20)} ${c[1]}</button>`).join("")}</div></div></div>
        ${navBtns(root,{back:true})}`;
      $("#w-loanId",root).onchange=e=>{ st.loanId=e.target.value; summary(); };
      $("#w-amount",root).oninput=e=>{ st.amount=e.target.value; $("#amt-lbl",root).textContent="₹"+inr(Number(e.target.value)); summary(); };
      $("#w-tenure",root).onchange=e=>{ st.tenure=e.target.value; summary(); };
      $("#w-purpose",root).addEventListener("input",e=>st.purpose=e.target.value);
      $$("[data-purpose]",root).forEach(b=>b.onclick=()=>{ st.purposeCat=b.dataset.purpose; $$("[data-purpose]",root).forEach(x=>x.classList.toggle("selected",x===b)); });
      wireNav(()=>true);
    } else if(i===2){
      body.innerHTML=`<div class="form-grid">
        <div class="field"><label>Employment Type <span class="req">*</span></label><select class="input" id="w-emp">${["Salaried","Self-employed","Professional","Agriculturist"].map(x=>`<option ${x===st.employment?"selected":""}>${x}</option>`).join("")}</select></div>
        <div class="field"><label>Employer / Business Name</label><input class="input" id="w-employer" placeholder="e.g. NexaCorp Technologies" value="${st.employer||""}"></div>
        <div class="field"><label>Monthly Income (₹)</label><input class="input" id="w-mIncome" placeholder="₹ 2,00,000" value="${st.mIncome||""}"></div>
        <div class="field"><label>Existing EMIs (₹/month)</label><input class="input" id="w-emi" placeholder="₹ 0" value="${st.emi||""}"></div>
        <div class="full"><label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px">Income Documents</label>
          <div class="dropzone" id="dz2"><div class="drop-ico">${icon("upload",20)}</div><b>Salary slips / ITR / Bank statement</b><p class="muted small">PDF, JPG, PNG up to 10MB per file</p>
          <div id="dz2-files" style="margin:10px 0;display:grid;gap:6px;text-align:left">${(st.docs||[]).map(f=>`<span class="pill grey" style="justify-content:flex-start">${icon("file",12)} ${f}</span>`).join("")}</div>
          <button type="button" class="btn btn-sm" id="dz2-browse">Browse Files</button><input type="file" id="dz2-input" multiple accept=".pdf,.jpg,.jpeg,.png" class="visually-hidden"></div></div></div>
        ${navBtns(root,{back:true})}`;
      st.docs=st.docs||[];
      const add=fs=>{ st.docs.push(...[...fs].map(f=>f.name)); $("#dz2-files",root).innerHTML=st.docs.map(f=>`<span class="pill grey" style="justify-content:flex-start">${icon("file",12)} ${f}</span>`).join(""); };
      $("#dz2-browse",root).onclick=()=>$("#dz2-input",root).click();
      $("#dz2-input",root).onchange=e=>add(e.target.files);
      wireNav(()=>{
        st.employment=$("#w-emp",root).value; st.employer=$("#w-employer",root).value; st.mIncome=$("#w-mIncome",root).value; st.emi=$("#w-emi",root).value;
        if(!st.docs.length){ toast("Income document required","Attach at least one salary slip, ITR or bank statement.","error"); return false; }
        return true;
      });
    } else {
      const l=D.loanTypes.find(x=>x.id===st.loanId);
      body.innerHTML=`${kvRows([["Applicant",st.fullName],["Email",st.email],["Phone",st.phone],["PAN",st.pan.toUpperCase()],["Loan Product",l.name],["Amount","₹"+inr(Number(st.amount))],["Tenure",st.tenure+" months"],["Employment",st.employment],["Employer",st.employer||"—"],["Documents Attached",[st.files?.length||0,st.docs?.length||0].join(" + ")+" files"]])}
      <label class="checkline" style="margin-top:14px"><input type="checkbox" id="w-consent"> I confirm the details are accurate and authorise FinPulse to run CKYC, bureau and income checks.</label>
      <div class="err-msg" id="consent-err">Please accept to submit.</div>
      ${navBtns(root,{back:true,submitLabel:`Submit Application ${icon("check",15,2.2)}`})}`;
      wireNav(()=>{ if(!$("#w-consent",root).checked){ $("#consent-err",root).style.display="block"; return false; } submit(); return false; });
    }
    function wireNav(validate){
      const bk=$("#wiz-back",root); if(bk) bk.onclick=()=>{ st.step--; renderStep(); window.scrollTo({top:0,behavior:"smooth"}); };
      const dr=$("#wiz-draft",root); if(dr) dr.onclick=()=>persistDraft("loan");
      $("#wiz-next",root).onclick=()=>{ if(validate&&validate()){ st.step++; renderStep(); window.scrollTo({top:0,behavior:"smooth"}); } };
    }
    function submit(){
      const id="LN-"+(90430+Math.floor(Math.random()*500));
      D.loanApplications.unshift({_new:true,id,name:st.fullName,type:(D.loanTypes.find(l=>l.id===st.loanId)||{}).name.replace(" Loan",""),amount:"₹"+inr(Number(st.amount)),amountNum:Number(st.amount),date:today(),status:"Submitted",kyc:"Pending",employee:"Rohan Deshmukh"});
      D.kycCases.unshift({_new:true,id:"KYC-"+(9050+Math.floor(Math.random()*90)),name:st.fullName,initials:(st.fullName||"A").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase(),product:"Personal Loan",productType:"loan",status:"Pending KYC",pan:st.pan.toUpperCase(),time:"Just now",ago:"just now",docs:`${(st.files||[]).length}/3 Docs • Pending`,docsCount:st.files?.length||0,timeline:[["Documents Uploaded","Submitted via FinPulse origination wizard.","Just now","dim"]],api:{provider:"Karza Technologies",latency:"—",code:0,json:{status:"AWAITING_VERIFICATION"}}});
      D.persist();
      const m=openModal(`<div class="modal-body" style="text-align:center;padding:34px 26px"><span style="width:64px;height:64px;border-radius:50%;background:var(--green-bg);color:var(--green);display:grid;place-items:center;margin:0 auto 14px">${icon("check",30,2.4)}</span><h2>Application Submitted</h2><p class="muted" style="margin:8px 0 4px">Loan ID <b class="purple">${id}</b> has entered the live underwriting queue.</p><p class="muted small">CKYC &amp; bureau checks have been initiated automatically.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn" data-close>Stay Here</button><button class="btn btn-primary" id="go-live">View Live Applications</button></div></div>`,{label:"Application submitted"});
      m.querySelector("[data-close]").onclick=closeModal;
      m.querySelector("#go-live").onclick=()=>{ closeModal(); location.hash="#/loans/live"; };
    }
  }
  renderStep();
};
function kvRows(rows){ return rows.map(([k,v])=>`<div class="kv"><span class="k">${k}</span><span class="v">${v??"—"}</span></div>`).join(""); }

/* ---------- CREDIT CARD WIZARD ---------- */
window.PAGES["cards/apply"]=function(root){
  const st=WIZ_STATE.card; st.step=0;
  if(window.__wizardPreset&&window.__wizardPreset.card){ st.cardId=window.__wizardPreset.card; window.__wizardPreset=null; }
  const steps=[["Applicant & KYC Info","Enter primary applicant details for CKYC verification."],["Card & Credit Limit","Select card product and requested limit."],["Employment & Documents","Income proof and employment details."],["Review & Submit","Verify every detail before submission."]];
  const tabs=[["#/cards/types","All Credit Card Types"],["#/cards/applications","Credit Card Information & Applications"],["#/cards/apply","Apply for New Credit Card"]];
  wizardShell(root,{title:"Apply for New Credit Card",desc:"Originate a new card application with instant KYC and bureau eligibility checks.",tabs,activeTab:"Apply for New Credit Card",steps,summaryHtml:""});
  function summary(){
    const c=D.creditCards.find(x=>x.id===st.cardId)||D.creditCards[0];
    $("#wiz-summary",root).innerHTML=`<div class="card-head"><h2>Application Summary</h2><span class="pill"><span class="dot" style="width:6px;height:6px"></span> CKYC Pending</span></div>
    <div class="card-pad"><div style="background:#fdfbff;border:1px solid var(--border);border-radius:11px;padding:13px 15px"><div class="small" style="letter-spacing:.06em;color:var(--muted);font-weight:700">SELECTED CARD</div><b class="purple" style="font-size:16px">${c.bank} • ${c.name}</b><p class="muted small">${c.network} · Annual fee ${c.fee} · ${c.reward}</p></div>
    <div class="kv"><span class="k">Requested Limit</span><span class="v">₹${inr(Number(st.limit))}</span></div>
    <div class="kv"><span class="k">Min. Income Required</span><span class="v">${c.income}</span></div>
    <div class="kv"><span class="k">Reward Rate</span><span class="v purple">${c.reward}</span></div>
    <div class="kv"><span class="k">Underwriting Mode</span><span class="v">STP (Straight-Through)</span></div>
    <div class="divider"></div><div class="small" style="letter-spacing:.06em;font-weight:700;color:var(--muted)">CURRENT STEP REQUIREMENTS</div>
    <div style="display:grid;gap:7px;margin-top:9px;font-size:13px"><span>${st.fullName?`<span class="purple">${icon("checkC",14)}</span>`:`<span class="muted">${icon("clock",14)}</span>`} Primary applicant identity</span><span>${(st.files||[]).length?`<span class="purple">${icon("checkC",14)}</span>`:`<span class="muted">${icon("clock",14)}</span>`} KYC document upload</span></div></div>`;
  }
  updateSummary=summary;
  let validateStep1=null;
  function renderStep(){
    const i=st.step; setStep(root,steps,i); summary();
    const body=$("#wiz-body",root);
    if(i===0){ body.innerHTML=`<form id="step-form" novalidate></form>`; validateStep1=applicantStep(root,st,"",null); body.insertAdjacentHTML("beforeend",navBtns(root,{})); wireNav(()=>validateStep1()); }
    else if(i===1){
      body.innerHTML=`<div class="form-grid"><div class="field full"><label>Card Product <span class="req">*</span></label><select class="input" id="w-cardId">${D.creditCards.map(c=>`<option value="${c.id}" ${c.id===st.cardId?"selected":""}>${c.bank} • ${c.name} — ${c.fee}/yr</option>`).join("")}</select></div>
      <div class="field full"><label>Requested Credit Limit (₹) — <b class="purple" id="lim-lbl">₹${inr(Number(st.limit))}</b></label><div class="range-wrap"><input type="range" id="w-limit" min="50000" max="2500000" step="10000" value="${st.limit}"></div><div style="display:flex;justify-content:space-between" class="muted small"><span>₹50K</span><span>₹25L</span></div></div>
      <div class="field"><label>Card Variant</label><select class="input" id="w-variant"><option>Physical + Virtual</option><option>Virtual only</option><option>Physical only</option></select></div>
      <div class="field"><label>Add-on Cards</label><select class="input" id="w-addon"><option>None</option><option>1 add-on</option><option>2 add-ons</option></select></div></div>${navBtns(root,{back:true})}`;
      $("#w-cardId",root).onchange=e=>{ st.cardId=e.target.value; summary(); };
      $("#w-limit",root).oninput=e=>{ st.limit=e.target.value; $("#lim-lbl",root).textContent="₹"+inr(Number(e.target.value)); summary(); };
      wireNav(()=>true);
    } else if(i===2){
      body.innerHTML=`<div class="form-grid">
        <div class="field"><label>Employment Type <span class="req">*</span></label><select class="input" id="w-emp"><option>Salaried</option><option>Self-employed</option><option>Professional</option></select></div>
        <div class="field"><label>Employer Name</label><input class="input" id="w-employer" placeholder="e.g. NexaCorp Technologies" value="${st.employer||""}"></div>
        <div class="field"><label>Monthly Income (₹)</label><input class="input" id="w-mIncome" placeholder="₹ 1,50,000" value="${st.mIncome||""}"></div>
        <div class="field"><label>Years at Employer</label><input class="input" id="w-yrs" placeholder="e.g. 3" value="${st.yrs||""}"></div>
        <div class="full"><label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px">Income Documents</label><div class="dropzone" id="dz3"><div class="drop-ico">${icon("upload",20)}</div><b>Salary slips / Form 16 / ITR</b><p class="muted small">PDF, JPG, PNG up to 10MB per file</p>
        <div id="dz3-files" style="margin:10px 0;display:grid;gap:6px;text-align:left">${(st.docs||[]).map(f=>`<span class="pill grey" style="justify-content:flex-start">${icon("file",12)} ${f}</span>`).join("")}</div>
        <button type="button" class="btn btn-sm" id="dz3-browse">Browse Files</button><input type="file" id="dz3-input" multiple accept=".pdf,.jpg,.jpeg,.png" class="visually-hidden"></div></div></div>${navBtns(root,{back:true})}`;
      st.docs=st.docs||[];
      const add=fs=>{ st.docs.push(...[...fs].map(f=>f.name)); $("#dz3-files",root).innerHTML=st.docs.map(f=>`<span class="pill grey" style="justify-content:flex-start">${icon("file",12)} ${f}</span>`).join(""); };
      $("#dz3-browse",root).onclick=()=>$("#dz3-input",root).click(); $("#dz3-input",root).onchange=e=>add(e.target.files);
      wireNav(()=>{ st.employer=$("#w-employer",root).value; st.mIncome=$("#w-mIncome",root).value; if(!st.docs.length){ toast("Income document required","Attach at least one income document.","error"); return false; } return true; });
    } else {
      const c=D.creditCards.find(x=>x.id===st.cardId);
      body.innerHTML=`${kvRows([["Applicant",st.fullName],["Email",st.email],["PAN",st.pan.toUpperCase()],["Card",c.bank+" • "+c.name],["Requested Limit","₹"+inr(Number(st.limit))],["Annual Fee",c.fee],["Employment",st.employer||"—"],["Documents Attached",[st.files?.length||0,st.docs?.length||0].join(" + ")+" files"]])}
      <label class="checkline" style="margin-top:14px"><input type="checkbox" id="w-consent"> I authorise FinPulse &amp; the issuing bank to run CKYC and bureau checks for this application.</label><div class="err-msg" id="consent-err">Please accept to submit.</div>
      ${navBtns(root,{back:true,submitLabel:`Submit Application ${icon("check",15,2.2)}`})}`;
      wireNav(()=>{ if(!$("#w-consent",root).checked){ $("#consent-err",root).style.display="block"; return false; } submit(); return false; });
    }
    function wireNav(validate){
      const bk=$("#wiz-back",root); if(bk) bk.onclick=()=>{ st.step--; renderStep(); window.scrollTo({top:0,behavior:"smooth"}); };
      const dr=$("#wiz-draft",root); if(dr) dr.onclick=()=>persistDraft("card");
      $("#wiz-next",root).onclick=()=>{ if(validate&&validate()){ st.step++; renderStep(); window.scrollTo({top:0,behavior:"smooth"}); } };
    }
    function submit(){
      const id="CC-"+(40830+Math.floor(Math.random()*500));
      D.cardApplications.unshift({_new:true,id,name:st.fullName,bankCard:cardLabel(st.cardId),limit:"₹"+inr(Number(st.limit)),date:today(),status:"Submitted",kyc:"Pending",employee:"Ananya Iyer"});
      D.persist();
      const m=openModal(`<div class="modal-body" style="text-align:center;padding:34px 26px"><span style="width:64px;height:64px;border-radius:50%;background:var(--green-bg);color:var(--green);display:grid;place-items:center;margin:0 auto 14px">${icon("check",30,2.4)}</span><h2>Application Submitted</h2><p class="muted" style="margin:8px 0 4px">Application <b class="purple">${id}</b> is now under review.</p><p class="muted small">The issuing bank will run credit &amp; KYC checks automatically.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn" data-close>Stay Here</button><button class="btn btn-primary" id="go-apps">View Card Applications</button></div></div>`,{label:"Application submitted"});
      m.querySelector("[data-close]").onclick=closeModal;
      m.querySelector("#go-apps").onclick=()=>{ closeModal(); location.hash="#/cards/applications"; };
    }
  }
  renderStep();
};

/* ---------- INSURANCE WIZARD ---------- */
window.PAGES["insurance/apply"]=function(root){
  const st=WIZ_STATE.insurance; st.step=0;
  if(window.__wizardPreset&&window.__wizardPreset.insurance){
    const p=D.insurancePlans.find(x=>x.id===window.__wizardPreset.insurance);
    if(p){ st.category=p.category; st.planId=p.id; } window.__wizardPreset=null;
  }
  const steps=[["Applicant & KYC Info","Enter primary policyholder details for CKYC verification."],["Plan & Coverage","Select plan, coverage and premium frequency."],["Nominee & Medical/Asset Details","Nominee details and health / asset declaration."],["Review & Submit","Verify every detail before submission."]];
  const tabs=[["#/insurance/types","All Insurance Types"],["#/insurance/applications","Insurance Application"],["#/insurance/apply","Apply For New Insurance"]];
  wizardShell(root,{title:"Insurance Management",desc:"Compare, manage, and originate insurance products across Life, Health, Motor, and Commercial lines.",tabs,activeTab:"Apply For New Insurance",steps,summaryHtml:""});
  const cats=[["Life & Term","heart"],["Health","shield"],["Motor","car"],["Home & Property","home"],["Commercial","building"]];
  const catDesc={"Life & Term":"Comprehensive enterprise protection with instant CKYC underwriting.","Health":"Cashless hospitalisation with family floater options.","Motor":"Bumper-to-bumper cover with instant digital claims.","Home & Property":"All-risk structure & contents protection.","Commercial":"Enterprise risk & liability protection."};
  function summary(){
    const prem=Number(st.premium||0), cov=Number(st.coverage||0);
    const stepsReq=[["Primary Applicant Identity",!!(st.fullName&&st.pan)],["PAN & Income Verification",!!(st.income&&st.files?.length)],["KYC Document Upload",!!(st.files||[]).length]];
    $("#wiz-summary",root).innerHTML=`<div class="card-head"><h2>Application Summary</h2><span class="pill" style="background:var(--violet-bg)"><span class="dot" style="width:6px;height:6px"></span> CKYC<br>Pending</span></div>
    <div class="card-pad"><div style="background:#fdfbff;border:1px solid var(--border);border-radius:11px;padding:13px 15px;display:flex;justify-content:space-between;gap:10px"><div><div class="small" style="letter-spacing:.06em;color:var(--muted);font-weight:700">SELECTED CATEGORY</div><b class="purple" style="font-size:16px">${st.category||"—"}</b><p class="muted small">${catDesc[st.category]||""}</p></div><span class="purple" style="align-self:flex-start">${icon("shield",22)}</span></div>
    <div class="kv"><span class="k">Estimated Coverage</span><span class="v">₹ ${(cov/10000000).toFixed(2)} Cr</span></div>
    <div class="kv"><span class="k">Premium Estimate</span><span class="v purple">₹ ${inr(prem)} / mo</span></div>
    <div class="kv"><span class="k">Underwriting Mode</span><span class="v">STP (Straight-Through)</span></div>
    <div class="divider"></div><div class="small" style="letter-spacing:.06em;font-weight:700;color:var(--muted)">STEP ${st.step+1} REQUIREMENTS</div>
    <div style="display:grid;gap:7px;margin-top:9px;font-size:13px">${stepsReq.map(r=>`<span>${r[1]?`<span class="purple">${icon("checkC",14)}</span>`:`<span class="muted">${icon("clock",14)}</span>`} ${r[0]}</span>`).join("")}</div></div>`;
  }
  updateSummary=summary;
  let validateStep1=null;
  function renderStep(){
    const i=st.step; setStep(root,steps,i); summary();
    const body=$("#wiz-body",root);
    if(i===0){
      const catHtml=`<label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:6px">Insurance Category <span style="color:#dc2626">*</span></label>
      <div class="choice-grid">${cats.map(c=>`<button type="button" class="choice${st.category===c[0]?" selected":""}" data-choice="${c[0]}">${icon(c[1],21)} ${c[0]}</button>`).join("")}</div>`;
      body.innerHTML=`<form id="step-form" novalidate></form>`;
      validateStep1=applicantStep(root,st,catHtml,"category");
      body.insertAdjacentHTML("beforeend",navBtns(root,{}));
      wireNav(()=>validateStep1());
    } else if(i===1){
      const plans=D.insurancePlans.filter(p=>p.category===st.category||(st.category==="Commercial"&&p.category==="Business & Commercial"));
      body.innerHTML=`<div class="form-grid">
        <div class="field full"><label>Insurance Plan <span class="req">*</span></label><select class="input" id="w-planId"><option value="">Custom / advisor-assisted plan</option>${plans.map(p=>`<option value="${p.id}" ${p.id===st.planId?"selected":""}>${p.name} — ${p.provider}</option>`).join("")}</select></div>
        <div class="field full"><label>Coverage Amount (₹) — <b class="purple" id="cov-lbl">₹ ${(Number(st.coverage)/10000000).toFixed(2)} Cr</b></label><div class="range-wrap"><input type="range" id="w-coverage" min="500000" max="50000000" step="500000" value="${st.coverage}"></div><div style="display:flex;justify-content:space-between" class="muted small"><span>₹5L</span><span>₹5 Cr</span></div></div>
        <div class="field"><label>Premium Frequency</label><select class="input" id="w-freq"><option>Monthly</option><option>Quarterly</option><option>Annual</option></select></div>
        <div class="field"><label>Policy Term (years)</label><select class="input" id="w-term">${[1,5,10,15,20,30].map(t=>`<option ${t===10?"selected":""}>${t}</option>`).join("")}</select></div>
        <div class="field full"><label>Estimated Premium (₹/month)</label><input class="input" id="w-premium" type="number" min="300" value="${st.premium}"></div></div>
        ${navBtns(root,{back:true})}`;
      $("#w-planId",root).onchange=e=>{ st.planId=e.target.value; summary(); };
      $("#w-coverage",root).oninput=e=>{ st.coverage=e.target.value; const est=Math.max(850,Math.round(Number(e.target.value)*0.00012)); st.premium=est; $("#w-premium",root).value=st.premium; $("#cov-lbl",root).textContent="₹ "+(Number(e.target.value)/10000000).toFixed(2)+" Cr"; summary(); };
      $("#w-premium",root).oninput=e=>{ st.premium=e.target.value; summary(); };
      $("#w-freq",root).onchange=e=>st.freq=e.target.value; $("#w-term",root).onchange=e=>st.term=e.target.value;
      wireNav(()=>true);
    } else if(i===2){
      body.innerHTML=`<div class="form-grid">
        <div class="field"><label>Nominee Full Name <span class="req">*</span></label><input class="input" id="w-nominee" placeholder="e.g. Priya Malhotra" value="${st.nominee||""}"><div class="err-msg" id="nom-err">Nominee name is required.</div></div>
        <div class="field"><label>Nominee Relationship</label><select class="input" id="w-nomrel">${["Spouse","Parent","Child","Sibling","Other"].map(x=>`<option>${x}</option>`).join("")}</select></div>
        <div class="field"><label>Nominee Share (%)</label><input class="input" id="w-share" type="number" min="1" max="100" value="${st.share||100}"></div>
        <div class="field"><label>Medical / Asset Declaration</label><select class="input" id="w-decl"><option>No existing conditions</option><option>Disclosed — requires review</option><option>Not applicable (Motor/Home)</option></select></div>
        <div class="field full"><label>Additional Notes for Underwriter</label><textarea class="input" id="w-notes" rows="3" placeholder="Anything the underwriting team should know (optional)...">${st.notes||""}</textarea></div></div>
        ${navBtns(root,{back:true})}`;
      wireNav(()=>{
        st.nominee=$("#w-nominee",root).value; st.nomrel=$("#w-nomrel",root).value; st.share=$("#w-share",root).value; st.decl=$("#w-decl",root).value; st.notes=$("#w-notes",root).value;
        const inp=$("#w-nominee",root); const ok=inp.value.trim().length>=3;
        inp.classList.toggle("err",!ok); $("#nom-err",root).style.display=ok?"none":"block";
        return ok;
      });
    } else {
      const p=D.insurancePlans.find(x=>x.id===st.planId);
      body.innerHTML=`${kvRows([["Applicant",st.fullName],["Email",st.email],["Phone",st.phone],["PAN",st.pan.toUpperCase()],["Category",st.category],["Plan",p?p.name:"Custom / advisor-assisted"],["Coverage","₹"+inr(Number(st.coverage))],["Premium Estimate","₹"+inr(Number(st.premium))+" / mo"],["Nominee",`${st.nominee} (${st.nomrel}, ${st.share}%)`],["Declaration",st.decl],["Documents Attached",(st.files||[]).length+" files"]])}
      <label class="checkline" style="margin-top:14px"><input type="checkbox" id="w-consent"> I declare the above is true and authorise CKYC verification and medical/asset assessment if required.</label><div class="err-msg" id="consent-err">Please accept to submit.</div>
      ${navBtns(root,{back:true,submitLabel:`Submit Application ${icon("check",15,2.2)}`})}`;
      wireNav(()=>{ if(!$("#w-consent",root).checked){ $("#consent-err",root).style.display="block"; return false; } submit(); return false; });
    }
    function wireNav(validate){
      const bk=$("#wiz-back",root); if(bk) bk.onclick=()=>{ st.step--; renderStep(); window.scrollTo({top:0,behavior:"smooth"}); };
      const dr=$("#wiz-draft",root); if(dr) dr.onclick=()=>persistDraft("insurance");
      $("#wiz-next",root).onclick=()=>{ if(validate&&validate()){ st.step++; renderStep(); window.scrollTo({top:0,behavior:"smooth"}); } };
    }
    function submit(){
      const id="INS-2025-"+(8850+Math.floor(Math.random()*90));
      const p=D.insurancePlans.find(x=>x.id===st.planId);
      D.insuranceApplications.unshift({_new:true,id,name:st.fullName,email:st.email,plan:p?p.name:st.category+" Insurance",provider:p?p.provider:"FinPulse Origination",coverage:"₹"+inr(Number(st.coverage)),premium:"₹"+inr(Number(st.premium)*12)+" / yr",date:today(),status:"Pending Review"});
      D.persist();
      const m=openModal(`<div class="modal-body" style="text-align:center;padding:34px 26px"><span style="width:64px;height:64px;border-radius:50%;background:var(--green-bg);color:var(--green);display:grid;place-items:center;margin:0 auto 14px">${icon("check",30,2.4)}</span><h2>Application Submitted</h2><p class="muted" style="margin:8px 0 4px">Application <b class="purple">${id}</b> has entered underwriting.</p><p class="muted small">CKYC verification is pending — track it live in Insurance Applications.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn" data-close>Stay Here</button><button class="btn btn-primary" id="go-ins">View Insurance Applications</button></div></div>`,{label:"Application submitted"});
      m.querySelector("[data-close]").onclick=closeModal;
      m.querySelector("#go-ins").onclick=()=>{ closeModal(); location.hash="#/insurance/applications"; };
    }
  }
  renderStep();
};
})();
