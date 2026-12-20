/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* data.js — single data source for every rendered card/table (Rulebook §5.3 DRY).
   New applications created in wizards are appended here and persisted to localStorage. */
window.FINPULSE = {
  employees: ["Rohan Deshmukh","Ananya Iyer","Vikram Malhotra","Priya Nair"],
  loanTypes: [
    {id:"personal",name:"Personal Loan",icon:"user",desc:"Unsecured instant credit for personal needs with quick disbursal.",rate:"10.5% – 16.5% p.a.",max:"Up to ₹25L",tenure:"12–60 mos",fee:"1.5% – 2.0%",borrowers:"4,120",img:"https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=900&auto=format&fit=crop",criteria:[["Age","21–60 years"],["Min. Income","₹25,000 / month"],["Credit Score","650+"],["Employment","Salaried / Self-employed"],["max-age",""]],eligibility:["Resident Indian, age 21–60","Net monthly income ≥ ₹25,000 (salaried) / ₹3L p.a. (self-employed)","CIBIL score 650 or above","No default in last 12 months"]},
    {id:"home",name:"Home Loan",icon:"home",desc:"Long-term residential property financing with attractive floating rates.",rate:"8.4% – 9.8% p.a.",max:"Up to ₹5 Cr",tenure:"60–360 mos",fee:"0.5% – 1.0%",borrowers:"1,850",img:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=900&auto=format&fit=crop",eligibility:["Age 23–65 at loan maturity","Property must be clear-title & RERA-registered (new) ","FOIR ≤ 50% of household income","Min. income ₹40,000 / month"]},
    {id:"sme",name:"SME Business Loan",icon:"store",desc:"Working capital & enterprise expansion credit for growing businesses.",rate:"11.2% – 15.0% p.a.",max:"Up to ₹1 Cr",tenure:"12–84 mos",fee:"1.5% – 2.5%",borrowers:"940",img:"https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=900&auto=format&fit=crop",eligibility:["Business vintage ≥ 24 months","Annual turnover ≥ ₹40L","GST filings for last 12 months","No wilful-default record"]},
    {id:"auto",name:"Auto Loan",icon:"car",desc:"New & pre-owned vehicle financing with same-day approval.",rate:"8.9% – 11.5% p.a.",max:"Up to ₹75L",tenure:"12–84 mos",fee:"0.5% – 1.5%",borrowers:"2,310",img:"https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=900&auto=format&fit=crop",eligibility:["Age 21–65 years","Vehicle ≤ 8 years old (pre-owned)","Min. income ₹30,000 / month","Down payment ≥ 10% (new) / 20% (pre-owned)"]},
    {id:"education",name:"Education Loan",icon:"grad",desc:"Domestic & international higher studies funding with moratorium options.",rate:"9.0% – 12.0% p.a.",max:"Up to ₹1.5 Cr",tenure:"24–180 mos",fee:"0.5% – 1.0%",borrowers:"680",img:"https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=900&auto=format&fit=crop",eligibility:["Admission proof to recognised institution","Co-applicant income proof (above ₹3L course loan)","Collateral for loans above ₹7.5L","Moratorium till course + 6 months"]},
    {id:"lap",name:"Loan Against Property",icon:"building",desc:"High-value liquidity against residential / commercial real estate.",rate:"9.2% – 11.8% p.a.",max:"Up to ₹3 Cr",tenure:"36–180 mos",fee:"1.0% – 1.5%",borrowers:"510",img:"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=900&auto=format&fit=crop",eligibility:["Clear, marketable title deed","LTV up to 60% of valuation","Property insurance assigned to lender","Age 25–65 years"]}
  ],
  loanApplications: [
    {id:"LN-90421",name:"Aarav Mehta",type:"Business",amount:"₹45,00,000",amountNum:4500000,date:"14 May 2025",status:"Under Review",kyc:"Verified",employee:"Rohan Deshmukh"},
    {id:"LN-90418",name:"Sneha Kulkarni",type:"Home",amount:"₹82,50,000",amountNum:8250000,date:"13 May 2025",status:"Approved",kyc:"Verified",employee:"Ananya Iyer"},
    {id:"LN-90412",name:"Kabir Sharma",type:"Personal",amount:"₹6,50,000",amountNum:650000,date:"12 May 2025",status:"Submitted",kyc:"Pending",employee:"Vikram Malhotra"},
    {id:"LN-90405",name:"Meera Nair",type:"Auto",amount:"₹14,20,000",amountNum:1420000,date:"10 May 2025",status:"Disbursed",kyc:"Verified",employee:"Priya Nair"},
    {id:"LN-90398",name:"Devansh Kapoor",type:"Personal",amount:"₹9,00,000",amountNum:900000,date:"09 May 2025",status:"Rejected",kyc:"Rejected",employee:"Rohan Deshmukh"},
    {id:"LN-90391",name:"Ishita Chatterjee",type:"Business",amount:"₹32,00,000",amountNum:3200000,date:"08 May 2025",status:"Draft",kyc:"Pending",employee:"Ananya Iyer"}
  ],
  creditCards: [
    {id:"regalia-gold-hdfc",name:"Regalia Gold",bank:"HDFC Bank",tier:"Super Premium",network:"Visa Signature",category:"Travel & Lifestyle",fee:"₹2,500",reward:"4 pts / ₹150",income:"₹12L p.a.",active:"1,240",img:"/assets/credit-cards/hdfc-regalia-gold.png",imgTag:true,eligibility:["Min. income ₹12L p.a.","Age 21–65 years","Credit score 720+","Existing relationship preferred"]},
    {id:"sapphiro-icici",name:"Sapphiro",bank:"ICICI Bank",tier:"Luxury",network:"Visa Signature",category:"Travel & Lifestyle",fee:"₹3,500",reward:"2X Dining & Travel",income:"₹15L p.a.",active:"890",img:"/assets/credit-cards/icici-sapphiro.png",eligibility:["Min. income ₹15L p.a.","Credit score 720+","Spend-based fee waiver ₹3L/year"]},
    {id:"sbi-cashback",name:"SBI Cashback",bank:"SBI Card",tier:"Cashback",network:"Visa Platinum",category:"Cashback",fee:"₹999",reward:"5% Online Cashback",income:"₹6L p.a.",active:"2,150",img:"/assets/credit-cards/sbi-cashback.png",eligibility:["Min. income ₹6L p.a.","Age 21–65 years","No prior card default"]},
    {id:"axis-magnus",name:"Axis Magnus",bank:"Axis Bank",tier:"Reserve",network:"Visa Infinite",category:"Ultra-Premium Travel",fee:"₹12,500",reward:"12 Edge pts / ₹200",income:"₹24L p.a.",active:"410",img:"/assets/credit-cards/axis-magnus.png",eligibility:["Min. income ₹24L p.a.","Credit score 750+","Relationship banking ≥ ₹30L AUM"]},
    {id:"privy-kotak",name:"Privy League",bank:"Kotak Mahindra",tier:"Wealth",network:"Visa Signature",category:"Business & Wealth",fee:"₹2,500",reward:"5X Overseas Spend",income:"₹18L p.a.",active:"530",img:"/assets/credit-cards/kotak-privy-league.png",eligibility:["Min. income ₹18L p.a.","Credit score 730+","Kotak Privy relationship"]},
    {id:"amex-platinum",name:"Platinum Travel",bank:"American Express",tier:"Travel",network:"American Express",category:"Travel Milestones",fee:"₹5,000",reward:"Milestone 40k Pts",income:"₹10L p.a.",active:"675",img:"/assets/credit-cards/amex-platinum-travel.png",eligibility:["Min. income ₹10L p.a.","Credit score 720+","Charge-card eligibility check"]}
  ],
  cardApplications: [
    {id:"CC-40821",name:"Aarav Mehta",bankCard:"HDFC Bank • Regalia Gold",limit:"₹5,00,000",date:"14 May 2025",status:"Under Review",kyc:"Verified",employee:"Rohan Deshmukh"},
    {id:"CC-40822",name:"Sneha Kulkarni",bankCard:"ICICI Bank • Sapphiro",limit:"₹8,50,000",date:"13 May 2025",status:"Approved",kyc:"Verified",employee:"Ananya Iyer"},
    {id:"CC-40823",name:"Kabir Sharma",bankCard:"SBI Card • SBI Cashback",limit:"₹2,00,000",date:"12 May 2025",status:"Submitted",kyc:"Pending",employee:"Vikram Malhotra"},
    {id:"CC-40824",name:"Meera Nair",bankCard:"Axis Bank • Magnus",limit:"₹12,20,000",date:"10 May 2025",status:"Card Issued",kyc:"Verified",employee:"Priya Nair"},
    {id:"CC-40825",name:"Devansh Kapoor",bankCard:"Kotak Mahindra • Privy League",limit:"₹6,00,000",date:"09 May 2025",status:"Rejected",kyc:"Rejected",employee:"Rohan Deshmukh"},
    {id:"CC-40826",name:"Ishita Chatterjee",bankCard:"Amex • Platinum Travel",limit:"₹4,50,000",date:"08 May 2025",status:"Draft",kyc:"Pending",employee:"Ananya Iyer"}
  ],
  insurancePlans: [
    {id:"term-life-shield",name:"Term Life Shield",provider:"HDFC Life",category:"Life & Term",desc:"High-value pure protection plan with flexible payout options.",img:"https://images.unsplash.com/photo-1609220136736-443140cffec6?q=80&w=900&auto=format&fit=crop",specs:[["Coverage","Up to ₹5 Cr"],["Premium","From ₹850/mo",1],["Claim Settlement","99.4%",1],["Active Policies","1,420"]]},
    {id:"health-guard",name:"Comprehensive Health Guard",provider:"Star Health",category:"Health",desc:"Family floater & individual cover with wide cashless network.",img:"https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=900&auto=format&fit=crop",specs:[["Coverage","Up to ₹50L"],["Premium","₹4,500+",1],["Claim Settlement","98.2%",1],["Active Policies","2,180"]]},
    {id:"zero-dep",name:"Zero-Dep Motor Protect",provider:"ICICI Lombard",category:"Motor",desc:"Bumper-to-bumper vehicle protection with instant digital claims.",img:"https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=900&auto=format&fit=crop",specs:[["Coverage","100%"],["Premium","₹9,900/yr",1],["Claim Settlement","Instant Digital",1],["Active Policies","940"]]},
    {id:"home-secure",name:"Home & Asset Secure",provider:"Bajaj Allianz",category:"Home & Property",desc:"All-risk residential structure and high-value contents shield.",img:"https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=900&auto=format&fit=crop",specs:[["Coverage","Structure + Contents"],["Premium","Calamity & Theft",1],["Tenure","Up to 20 Yrs"],["Active Policies","385"]]},
    {id:"critical-care",name:"Critical Illness Care",provider:"Max Bupa / Niva Bupa",category:"Health",desc:"Fixed-benefit lump-sum payout upon diagnosis of major illnesses.",img:"https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=900&auto=format&fit=crop",specs:[["Condition","64 Illnesses"],["Premium","Lump-Sum Payout",1],["Claim Settlement","u/s 80D"],["Active Policies","610"]]},
    {id:"cyber-liability",name:"Commercial Cyber & Liability",provider:"Tata AIG",category:"Business & Commercial",desc:"Enterprise risk protection for data breaches and regulatory claims.",img:"https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=900&auto=format&fit=crop",specs:[["Primary Risk","Data Breach"],["Protection","Legal & Recovery",1],["Underwriting","Custom"],["Active Policies","195"]]}
  ],
  insuranceApplications: [
    {id:"INS-2025-8841",name:"Rohan Deshmukh",email:"rohan.deshmukh@nexacorp.in",plan:"Term Life Shield",provider:"HDFC Life",coverage:"₹2,00,00,000",premium:"₹28,450 / yr",date:"14 May 2025",status:"Pending Review"},
    {id:"INS-2025-8839",name:"Meera Krishnan",email:"meera.k@finventures.co",plan:"Comprehensive Health Guard",provider:"Star Health",coverage:"₹25,00,000",premium:"₹34,200 / yr",date:"13 May 2025",status:"Medical/Inspection"},
    {id:"INS-2025-8834",name:"Vikramaditya Singh",email:"v.singh@apexlogistics.in",plan:"Zero-Dep Motor Protect",provider:"ICICI Lombard",coverage:"₹18,50,000",premium:"₹22,900 / yr",date:"12 May 2025",status:"Approved"},
    {id:"INS-2025-8828",name:"Kavita Nair",email:"kavita.nair@cloudscale.io",plan:"Home & Asset Secure",provider:"Bajaj Allianz",coverage:"₹1,50,00,000",premium:"₹19,800 / yr",date:"10 May 2025",status:"Approved"},
    {id:"INS-2025-8819",name:"Arjun Malhotra",email:"arjun@malhotratextiles.com",plan:"Commercial Liability Plus",provider:"Tata AIG",coverage:"₹5,00,00,000",premium:"₹1,12,000 / yr",date:"08 May 2025",status:"Rejected"}
  ],
  kycCases: [
    {id:"KYC-9042",name:"Rohan Deshmukh",initials:"RD",product:"Personal Loan",productType:"loan",status:"Pending Review",pan:"ABCDE1234F",time:"10:42 AM IST",ago:"14m ago",docs:"3/3 Docs • 99% Match",docsCount:3,timeline:[["Aadhaar XML & Face Match","Automated liveness check passed (98.4% confidence).","10:44 AM",""], ["PAN NSDL Verification","Name & DOB matched with NSDL registry.","10:43 AM",""], ["Documents Uploaded","Submitted by customer via FinPulse Mobile SDK.","10:42 AM","dim"]],api:{provider:"Karza Technologies",latency:"142ms",code:200,json:{requestId:"kz_9948102a",status:"VALID",pan:"ABCDE1234F",nameMatchScore:0.99,aadhaarSeeded:true}}},
    {id:"KYC-9041",name:"Meera Krishnan",initials:"MK",product:"Credit Card",productType:"card",status:"Approved",pan:"FGHIJ5678K",time:"10:05 AM IST",ago:"38m ago",docs:"3/3 Docs • Verified",docsCount:3,timeline:[["PAN NSDL Verification","Name & DOB matched with NSDL registry.","10:06 AM",""], ["Documents Uploaded","Submitted by customer via FinPulse Mobile SDK.","10:05 AM","dim"]],api:{provider:"Karza Technologies",latency:"138ms",code:200,json:{requestId:"kz_9948091b",status:"VALID",pan:"FGHIJ5678K",nameMatchScore:0.98,aadhaarSeeded:true}}},
    {id:"KYC-9038",name:"Vikramaditya Singh",initials:"VS",product:"Term Insurance",productType:"insurance",status:"Awaiting KYC",pan:"LMNOP9012Q",time:"09:31 AM IST",ago:"1h ago",docs:"1/3 Docs",docsCount:1,timeline:[["Documents Uploaded","Only PAN received. Aadhaar & income proof pending.","09:31 AM","dim"]],api:{provider:"Karza Technologies",latency:"—",code:0,json:{status:"AWAITING_DOCUMENTS",received:["PAN_CARD"],missing:["AADHAAR","INCOME_PROOF"]}}},
    {id:"KYC-9035",name:"Priya Nair",initials:"PN",product:"Business Loan",productType:"loan",status:"Rejected",pan:"RSTUV3456W",time:"08:17 AM IST",ago:"2h ago",docs:"2/3 Docs • Mismatch",docsCount:2,timeline:[["Aadhaar XML & Face Match","Address mismatch between PAN and Aadhaar. Correction requested.","08:19 AM",""], ["Documents Uploaded","Submitted by customer via branch desk.","08:17 AM","dim"]],api:{provider:"Karza Technologies",latency:"151ms",code:422,json:{requestId:"kz_9947900c",status:"MISMATCH",field:"address",panState:"DL",aadhaarState:"UP"}}},
    {id:"KYC-9029",name:"Arjun Malhotra",initials:"AM",product:"Platinum Card",productType:"card",status:"Pending KYC",pan:"XYZAB7890C",time:"07:48 AM IST",ago:"3h ago",docs:"3/3 Docs • 94% Match",docsCount:3,timeline:[["PAN NSDL Verification","Partial name match (94%) — likely spelling variant.","07:50 AM",""], ["Documents Uploaded","Submitted by customer via FinPulse Mobile SDK.","07:48 AM","dim"]],api:{provider:"Karza Technologies",latency:"147ms",code:200,json:{requestId:"kz_9947712d",status:"VALID",pan:"XYZAB7890C",nameMatchScore:0.94,aadhaarSeeded:true}}}
  ],
  apiProviders: [
    {name:"Karza KYC Suite",sub:"PAN, Aadhaar & Video KYC",calls:"412,800",success:"410,120",failed:"2,680",resp:"245 ms",cost:"₹0.41",used:91,budget:"₹1,90,000"},
    {name:"CIBIL Bureau API",sub:"Hard & Soft Credit Pull",calls:"184,200",success:"183,410",failed:"790",resp:"410 ms",cost:"₹0.68",used:88,budget:"₹1,40,000"},
    {name:"Setu Account Aggregator",sub:"Bank Statement & Penny Drop",calls:"296,400",success:"295,810",failed:"590",resp:"182 ms",cost:"₹0.31",used:64,budget:"₹1,45,000"},
    {name:"Perfios StatementAnalyzer",sub:"OCR & Cashflow Underwriting",calls:"198,100",success:"197,650",failed:"450",resp:"315 ms",cost:"₹0.29",used:52,budget:"₹1,10,000"},
    {name:"Digio eSign & eNACH",sub:"Aadhaar eSign & Mandate",calls:"148,500",success:"148,120",failed:"380",resp:"165 ms",cost:"₹0.26",used:41,budget:"₹95,000"}
  ],
  apiErrors: [
    {title:"Karza PAN endpoint — 429 rate-limit spike",detail:"412 requests throttled between 10:02–10:11 AM IST. Retry-with-backoff absorbed 96%.",time:"12 mins ago",sev:"High"},
    {title:"CIBIL bureau — latency degradation (p95 > 900ms)",detail:"Avg response drifted from 410ms to 940ms on hard-pull endpoint. Failover to soft-pull suggested.",time:"44 mins ago",sev:"Medium"},
    {title:"Setu AA — consent expired on 590 accounts",detail:"Customer re-consent journeys auto-triggered; no disbursement impact.",time:"2 hrs ago",sev:"Low"}
  ],
  dashboardTrend:{labels:["Jan","Feb","Mar","Apr","May","Jun"],volume:[2800,3000,3400,3150,3550,3700],approved:[2150,2400,2700,2650,2900,3100]},
  apiTrendDaily:{labels:["May 12","May 13","May 14","May 15","May 16","May 17","May 18","May 19","May 20","May 21"],values:[16500,18900,17200,20100,22800,19300,23400,21200,22300,19600]},
  roles:[
    {name:"Manav Tyagi",role:"VP, Portfolio Ops",initials:"MT"},
    {name:"Rohan Deshmukh",role:"Loan Officer",initials:"RD"},
    {name:"Ananya Iyer",role:"KYC Analyst",initials:"AI"},
    {name:"System Admin",role:"Administrator",initials:"SA"}
  ]
};
/* restore wizard-created applications (persisted) */
try{
  const saved = JSON.parse(localStorage.getItem("finpulse-apps")||"{}");
  if(saved.loans) window.FINPULSE.loanApplications = saved.loans.concat(window.FINPULSE.loanApplications);
  if(saved.cards) window.FINPULSE.cardApplications = saved.cards.concat(window.FINPULSE.cardApplications);
  if(saved.insurance) window.FINPULSE.insuranceApplications = saved.insurance.concat(window.FINPULSE.insuranceApplications);
  if(saved.kyc) window.FINPULSE.kycCases = saved.kyc.concat(window.FINPULSE.kycCases);
}catch(e){}
window.FINPULSE.persist = function(){
  try{ localStorage.setItem("finpulse-apps", JSON.stringify({
    loans: FINPULSE.loanApplications.filter(a=>a._new),
    cards: FINPULSE.cardApplications.filter(a=>a._new),
    insurance: FINPULSE.insuranceApplications.filter(a=>a._new),
    kyc: FINPULSE.kycCases.filter(a=>a._new)
  })); }catch(e){}
};
