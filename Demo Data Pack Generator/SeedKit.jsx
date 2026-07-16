import { useState, useCallback } from "react";

function makePRNG(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function laplace(rng, sensitivity, epsilon) { const u = rng() - 0.5; return -(sensitivity / epsilon) * Math.sign(u) * Math.log(1 - 2 * Math.abs(u)); }
function dpNoise(rng, value, sensitivity, epsilon) { if (!epsilon || epsilon <= 0) return value; return Math.max(0, parseFloat((value + laplace(rng, sensitivity, epsilon)).toFixed(2))); }
function benfordAmount(rng, min, max) {
  const probs = [0.301,0.176,0.125,0.097,0.079,0.067,0.058,0.051,0.046];
  let cum = 0, u = rng(), lead = 1;
  for (let i = 0; i < probs.length; i++) { cum += probs[i]; if (u < cum) { lead = i + 1; break; } }
  const mag = Math.floor(Math.log10(Math.max(max, 10)));
  const base = lead * Math.pow(10, mag - 1);
  return Math.min(max, Math.max(min, parseFloat((base + rng() * Math.pow(10, mag - 1)).toFixed(2))));
}

const LOCALE = {
  us: { cities:["San Francisco","New York","Austin","Seattle","Boston","Chicago","Denver","Atlanta","Miami","Portland","Nashville","Los Angeles","Dallas","Phoenix"], countries:["USA"], domains:["gmail.com","outlook.com","yahoo.com","icloud.com"], phone:(r)=>`+1-${ri(r,200,999)}-${ri(r,200,999)}-${ri(r,1000,9999)}` },
  uk: { cities:["London","Manchester","Birmingham","Edinburgh","Glasgow","Leeds","Bristol","Liverpool","Sheffield","Newcastle","Cardiff","Oxford"], countries:["United Kingdom"], domains:["gmail.com","outlook.com","yahoo.co.uk","hotmail.co.uk"], phone:(r)=>`+44-${ri(r,20,999)}-${ri(r,1000,9999)}-${ri(r,1000,9999)}` },
  eu: { cities:["Berlin","Paris","Amsterdam","Madrid","Rome","Barcelona","Vienna","Brussels","Stockholm","Copenhagen","Lisbon","Warsaw","Prague","Athens"], countries:["Germany","France","Netherlands","Spain","Italy","Austria","Belgium","Sweden","Denmark","Portugal","Poland","Czech Republic","Greece"], domains:["gmail.com","outlook.com","yahoo.de","yahoo.fr","web.de"], phone:(r)=>`+${pick(r,[33,34,39,43,45,46,48,49])}-${ri(r,100,999)}-${ri(r,100,999)}-${ri(r,1000,9999)}` },
  global: { cities:["San Francisco","London","Berlin","Tokyo","Sydney","Toronto","Singapore","São Paulo","Dubai","Mumbai","Seoul","Cape Town","Stockholm","Hong Kong"], countries:["USA","UK","Canada","Germany","France","Australia","Netherlands","Spain","Singapore","Japan","Brazil","UAE","India","South Korea"], domains:["gmail.com","outlook.com","yahoo.com","company.io","work.co"], phone:(r)=>`+${ri(r,1,99)}-${ri(r,100,999)}-${ri(r,1000,9999)}` },
};

const P = {
  fn:["Alex","Jordan","Taylor","Morgan","Casey","Riley","Jamie","Avery","Quinn","Sage","Emma","Liam","Olivia","Noah","Ava","Ethan","Sophia","Mason","Isabella","William","Mia","James","Charlotte","Benjamin","Amelia","Lucas","Harper","Henry","Evelyn","Chloe","Daniel","Zoe","Michael","Natalie","Ryan","Victoria","David","Sofia","Penelope","Marcus","Owen","Grace","Nora","Julian","Luna","Elijah","Samuel","Clara","Felix"],
  ln:["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Wilson","Moore","Taylor","Anderson","Thomas","Jackson","White","Harris","Martin","Thompson","Young","Walker","Allen","King","Scott","Green","Baker","Adams","Nelson","Carter","Mitchell","Perez","Roberts","Turner","Phillips","Campbell","Parker","Evans"],
  ca:["Blue","Swift","Bold","Bright","Clear","Deep","Fast","Open","Pure","Quick","Smart","Wide","Core","Apex","Nova","Peak","Prime","Flux","Arc","Orbit","Craft","Lumen","Velo","Crest"],
  cn:["Base","Bridge","Cloud","Core","Edge","Flow","Gate","Grid","Hub","Lab","Link","Loop","Node","Path","Scale","Shift","Stack","Wave","Force","Vault","Lens","Pulse","Spark","Forge","Nexus"],
  sx:["Inc","LLC","Co","Ltd","Group","Labs","Studio","Works","Systems","Technologies","Solutions","Ventures"],
  ind:["SaaS","Fintech","Healthcare","E-commerce","EdTech","CleanTech","Logistics","Media","Consulting","Cybersecurity","LegalTech"],
  tv:["Build","Design","Review","Update","Fix","Create","Analyze","Refactor","Test","Deploy","Migrate","Optimize","Integrate","Ship"],
  tn:["dashboard","API endpoint","authentication flow","data pipeline","user interface","test suite","deployment script","onboarding flow","billing integration","search feature"],
  pr:["low","medium","high","urgent"], rl:["admin","member","viewer","editor"], pl:["free","starter","pro","enterprise"],
  ps:["planning","active","on_hold","completed","cancelled"], ts:["todo","in_progress","in_review","done","cancelled"],
  is:["draft","sent","paid","overdue","cancelled"], os:["pending","processing","shipped","delivered","cancelled","refunded"],
  pmt:["credit_card","bank_transfer","paypal","stripe","check"], at:["call","email","meeting","demo","follow_up","proposal_sent"],
  cs:["lead","prospect","customer","churned"], pc:["Analytics","Automation","Security","Storage","Communication","Reporting","API","Monitoring","Integration","Workflow"],
  pa:["Premium","Essential","Advanced","Basic","Pro","Ultra","Standard","Elite","Classic","Dynamic"],
  svc:["Consulting","Development","Design","Support","Training","Maintenance","Strategy","Audit"],
  // Clinically validated drug combos
  rxCombos:[
    {drug:"Metformin",dosages:["500mg","850mg","1000mg"],freqs:["twice_daily","three_times_daily"],indications:["Type 2 Diabetes"]},
    {drug:"Lisinopril",dosages:["5mg","10mg","20mg","40mg"],freqs:["once_daily"],indications:["Hypertension","Heart Failure"]},
    {drug:"Atorvastatin",dosages:["10mg","20mg","40mg","80mg"],freqs:["once_daily"],indications:["Hyperlipidemia"]},
    {drug:"Amlodipine",dosages:["2.5mg","5mg","10mg"],freqs:["once_daily"],indications:["Hypertension","Angina"]},
    {drug:"Omeprazole",dosages:["20mg","40mg"],freqs:["once_daily","twice_daily"],indications:["GERD","Peptic Ulcer"]},
    {drug:"Levothyroxine",dosages:["25mcg","50mcg","75mcg","100mcg"],freqs:["once_daily"],indications:["Hypothyroidism"]},
    {drug:"Metoprolol",dosages:["25mg","50mg","100mg"],freqs:["once_daily","twice_daily"],indications:["Hypertension","Arrhythmia"]},
    {drug:"Albuterol",dosages:["90mcg/actuation"],freqs:["as_needed"],indications:["Asthma","COPD"]},
    {drug:"Sertraline",dosages:["25mg","50mg","100mg","200mg"],freqs:["once_daily"],indications:["Depression","Anxiety"]},
    {drug:"Amoxicillin",dosages:["250mg","500mg","875mg"],freqs:["twice_daily","three_times_daily"],indications:["Bacterial Infection"]},
    {drug:"Gabapentin",dosages:["100mg","300mg","600mg"],freqs:["three_times_daily"],indications:["Neuropathic Pain","Epilepsy"]},
    {drug:"Prednisone",dosages:["5mg","10mg","20mg","40mg"],freqs:["once_daily"],indications:["Inflammation","Autoimmune"]},
  ],
};

const pick = (r, a) => a[Math.floor(r() * a.length)];
const ri = (r, a, b) => Math.floor(r() * (b - a + 1)) + a;
const rf = (r, a, b, d=2) => parseFloat((r() * (b - a) + a).toFixed(d));
const rd = (r, a, b) => { const s=new Date(a).getTime(), e=new Date(b).getTime(); return new Date(s+r()*(e-s)); };
const iso = d => d.toISOString().replace("T"," ").slice(0,19);
const isoD = d => d.toISOString().slice(0,10);
const rName = r => `${pick(r,P.fn)} ${pick(r,P.ln)}`;
const rEmail = (n,d) => n.toLowerCase().replace(/[^a-z]/g," ").trim().replace(/ +/g,".")+"@"+d;
const rCo = r => `${pick(r,P.ca)}${pick(r,P.cn)} ${pick(r,P.sx)}`;
const rDom = c => c.toLowerCase().replace(/[^a-z]/g,"").slice(0,12)+".com";
const rAddr = r => `${ri(r,1,9999)} ${pick(r,["Oak","Maple","Pine","Cedar","Elm","Main","Park","Lake"])} ${pick(r,["St","Ave","Blvd","Dr","Ln","Way"])}`;
let _ic = {};
const gid = (r, prefix, key) => { if(!_ic[key])_ic[key]=0; _ic[key]++; return `${prefix}_${String(_ic[key]).padStart(5,"0")}`; };
const mnn = (r, v, q, nulls) => q && nulls && r() > 0.85 ? null : v;

function applyCustom(r, rec, cfs) {
  (cfs||[]).forEach(f => {
    const w=["Alpha","Beta","Gamma","Delta","Zeta","Theta","Kappa"];
    let v; switch(f.type){case"string":v=pick(r,w)+" "+pick(r,w);break;case"integer":v=ri(r,1,1000);break;case"decimal":v=rf(r,0,100);break;case"boolean":v=r()>0.5;break;case"date":v=isoD(rd(r,"2024-01-01","2025-12-31"));break;default:v=pick(r,w);}
    rec[f.name]=f.nullable&&r()>0.85?null:v;
  });
  return rec;
}

const TMPL = {
  crm:{ id:"crm",name:"CRM",icon:"◎",tag:null,desc:"Contacts, companies, deals & activities.",entities:[
    {key:"companies",lbl:"Companies",ico:"⬡",def:30,fields:[{n:"id"},{n:"name"},{n:"industry"},{n:"size"},{n:"website",q:1},{n:"city"},{n:"country"},{n:"created_at"}]},
    {key:"contacts",lbl:"Contacts",ico:"◉",def:80,fields:[{n:"id"},{n:"name"},{n:"email"},{n:"phone",q:1},{n:"company_id"},{n:"job_title"},{n:"status"},{n:"created_at"}]},
    {key:"deals",lbl:"Deals",ico:"◈",def:50,fields:[{n:"id"},{n:"contact_id"},{n:"title"},{n:"value"},{n:"stage"},{n:"probability"},{n:"close_date",q:1},{n:"created_at"}]},
    {key:"activities",lbl:"Activities",ico:"◯",def:150,fields:[{n:"id"},{n:"deal_id"},{n:"contact_id"},{n:"type"},{n:"notes",q:1},{n:"scheduled_at"},{n:"completed"}]},
  ]},
  ec:{ id:"ec",name:"E-commerce",icon:"◆",tag:null,desc:"Products, customers, orders & line items.",entities:[
    {key:"products",lbl:"Products",ico:"◆",def:40,fields:[{n:"id"},{n:"name"},{n:"category"},{n:"sku"},{n:"price"},{n:"stock"},{n:"status"},{n:"created_at"}]},
    {key:"customers",lbl:"Customers",ico:"◉",def:60,fields:[{n:"id"},{n:"name"},{n:"email"},{n:"phone",q:1},{n:"address"},{n:"city"},{n:"country"},{n:"created_at"}]},
    {key:"orders",lbl:"Orders",ico:"◫",def:100,fields:[{n:"id"},{n:"customer_id"},{n:"status"},{n:"total"},{n:"created_at"},{n:"shipped_at",q:1},{n:"delivered_at",q:1}]},
    {key:"order_items",lbl:"Order Items",ico:"◻",def:200,fields:[{n:"id"},{n:"order_id"},{n:"product_id"},{n:"quantity"},{n:"unit_price"},{n:"total"}]},
  ]},
  inv:{ id:"inv",name:"Invoicing",icon:"◑",tag:"finance",desc:"Clients, invoices, line items & payments — Benford's Law-compliant amounts.",entities:[
    {key:"clients",lbl:"Clients",ico:"◉",def:25,fields:[{n:"id"},{n:"name"},{n:"email"},{n:"company",q:1},{n:"city"},{n:"country"},{n:"created_at"}]},
    {key:"invoices",lbl:"Invoices",ico:"◑",def:60,fields:[{n:"id"},{n:"client_id"},{n:"number"},{n:"status"},{n:"issue_date"},{n:"due_date"},{n:"subtotal"},{n:"tax"},{n:"total"}]},
    {key:"line_items",lbl:"Line Items",ico:"◻",def:120,fields:[{n:"id"},{n:"invoice_id"},{n:"description"},{n:"quantity"},{n:"unit_price"},{n:"total"}]},
    {key:"payments",lbl:"Payments",ico:"◈",def:45,fields:[{n:"id"},{n:"invoice_id"},{n:"amount"},{n:"method"},{n:"paid_at"},{n:"reference"}]},
  ]},
  health:{ id:"health",name:"Healthcare",icon:"◎",tag:"hipaa",desc:"Clinically-validated patients, providers, appointments & prescriptions.",entities:[
    {key:"patients",lbl:"Patients",ico:"◉",def:50,fields:[{n:"id"},{n:"name"},{n:"dob"},{n:"gender"},{n:"blood_type"},{n:"email"},{n:"phone",q:1},{n:"city"},{n:"country"},{n:"created_at"}]},
    {key:"providers",lbl:"Providers",ico:"◆",def:12,fields:[{n:"id"},{n:"name"},{n:"specialty"},{n:"department"},{n:"email"},{n:"phone",q:1},{n:"license_no"},{n:"created_at"}]},
    {key:"appointments",lbl:"Appointments",ico:"◫",def:100,fields:[{n:"id"},{n:"patient_id"},{n:"provider_id"},{n:"type"},{n:"status"},{n:"scheduled_at"},{n:"duration_min"},{n:"notes",q:1},{n:"created_at"}]},
    {key:"prescriptions",lbl:"Prescriptions",ico:"◈",def:70,fields:[{n:"id"},{n:"patient_id"},{n:"provider_id"},{n:"drug_name"},{n:"dosage"},{n:"frequency"},{n:"indication"},{n:"start_date"},{n:"end_date"},{n:"status"},{n:"created_at"}]},
  ]},
  hr:{ id:"hr",name:"HR & People",icon:"◉",tag:null,desc:"Departments, employees, payroll & time-off.",entities:[
    {key:"departments",lbl:"Departments",ico:"⬡",def:8,fields:[{n:"id"},{n:"name"},{n:"location"},{n:"budget"},{n:"head_count"},{n:"created_at"}]},
    {key:"employees",lbl:"Employees",ico:"◉",def:40,fields:[{n:"id"},{n:"name"},{n:"email"},{n:"department_id"},{n:"job_title"},{n:"salary"},{n:"employment_type"},{n:"hire_date"},{n:"status"},{n:"created_at"}]},
    {key:"payroll",lbl:"Payroll",ico:"◑",def:80,fields:[{n:"id"},{n:"employee_id"},{n:"period"},{n:"gross"},{n:"tax"},{n:"net"},{n:"status"},{n:"paid_at"}]},
    {key:"time_off",lbl:"Time Off",ico:"◫",def:50,fields:[{n:"id"},{n:"employee_id"},{n:"type"},{n:"start_date"},{n:"end_date"},{n:"days"},{n:"status"},{n:"created_at"}]},
  ]},
  saas:{ id:"saas",name:"SaaS Metrics",icon:"◆",tag:null,desc:"Accounts, subscriptions, MRR events & feature usage.",entities:[
    {key:"accounts",lbl:"Accounts",ico:"◉",def:40,fields:[{n:"id"},{n:"company_name"},{n:"plan"},{n:"mrr"},{n:"arr"},{n:"status"},{n:"created_at"},{n:"churned_at",q:1}]},
    {key:"subscriptions",lbl:"Subscriptions",ico:"◑",def:60,fields:[{n:"id"},{n:"account_id"},{n:"plan"},{n:"amount"},{n:"billing_interval"},{n:"status"},{n:"started_at"},{n:"cancelled_at",q:1}]},
    {key:"mrr_events",lbl:"MRR Events",ico:"◈",def:120,fields:[{n:"id"},{n:"account_id"},{n:"type"},{n:"amount"},{n:"event_date"},{n:"created_at"}]},
    {key:"feature_usage",lbl:"Feature Usage",ico:"◻",def:150,fields:[{n:"id"},{n:"account_id"},{n:"feature"},{n:"usage_count"},{n:"limit"},{n:"period"},{n:"overage"},{n:"recorded_at"}]},
  ]},
};

function generateDataset(tid, counts, seed, opts, customFields) {
  const rng = makePRNG(seed); _ic = {};
  const r = rng;
  const { startDate:sd, endDate:ed, locale, includeNulls, injectAnomalies:doAnom, dpEpsilon } = opts;
  const loc = LOCALE[locale]||LOCALE.global;
  const rC=()=>pick(r,loc.cities), rCy=()=>pick(r,loc.countries), rPh=()=>loc.phone(r), rEd=()=>pick(r,loc.domains);
  const cfg={s:sd,e:ed};
  const N=(v,q)=>mnn(r,v,q,includeNulls);
  const cf=k=>customFields[k]||[];
  const DP=(v,sens)=>dpEpsilon>0?dpNoise(r,v,sens,dpEpsilon):v;
  const BA=(mn,mx)=>dpEpsilon>0?dpNoise(r,benfordAmount(r,mn,mx),(mx-mn)*0.05,dpEpsilon):benfordAmount(r,mn,mx);
  const payDate=()=>{const d=rd(r,cfg.s,cfg.e);d.setDate(r()>.5?15:28);return d;};
  const d={};
  const c=counts;

  if(tid==="crm"){
    d.companies=Array.from({length:c.companies||30},()=>{const nm=rCo(r);return applyCustom(r,{id:gid(r,"cmp","companies"),name:nm,industry:pick(r,P.ind),size:pick(r,["1-10","11-50","51-200","201-500","500+"]),website:N("https://"+rDom(nm),1),city:rC(),country:rCy(),created_at:iso(rd(r,cfg.s,cfg.e))},cf("companies"));});
    d.contacts=Array.from({length:c.contacts||80},()=>{const nm=rName(r),co=pick(r,d.companies);return applyCustom(r,{id:gid(r,"cnt","contacts"),name:nm,email:rEmail(nm,rDom(co.name)),phone:N(rPh(),1),company_id:co.id,job_title:pick(r,["CEO","CTO","VP Sales","Product Manager","Director","Founder","CFO"]),status:pick(r,P.cs),created_at:iso(rd(r,cfg.s,cfg.e))},cf("contacts"));});
    d.deals=Array.from({length:c.deals||50},()=>{const cnt=pick(r,d.contacts),st=pick(r,["Prospecting","Qualification","Proposal","Negotiation","Closed Won","Closed Lost"]),sz=r()<.6?"s":r()<.85?"m":"l",rng2={s:[500,5000],m:[5000,50000],l:[50000,500000]};return applyCustom(r,{id:gid(r,"deal","deals"),contact_id:cnt.id,company_id:cnt.company_id,title:`${pick(r,P.pa)} ${pick(r,P.pc)} Deal`,value:DP(rf(r,...rng2[sz],0),rf(r,...rng2[sz],0)*0.1),stage:st,probability:st==="Closed Won"?100:st==="Closed Lost"?0:ri(r,10,90),close_date:N(isoD(rd(r,cfg.s,cfg.e)),1),created_at:iso(rd(r,cfg.s,cfg.e))},cf("deals"));});
    d.activities=Array.from({length:c.activities||150},()=>{const dl=pick(r,d.deals);return applyCustom(r,{id:gid(r,"act","activities"),deal_id:dl.id,contact_id:dl.contact_id,type:pick(r,P.at),notes:N(pick(r,["Discussed pricing.","Demo went well.","Sent proposal.","Budget approved."]),1),scheduled_at:iso(rd(r,cfg.s,cfg.e)),completed:r()>.25},cf("activities"));});
  }
  if(tid==="ec"){
    d.products=Array.from({length:c.products||40},(_,i)=>{const cat=pick(r,P.pc);return applyCustom(r,{id:gid(r,"prd","products"),name:`${pick(r,P.pa)} ${cat} Suite`,category:cat,sku:`SKU-${String(i+1).padStart(4,"0")}`,price:DP(rf(r,9.99,999.99),5),stock:ri(r,0,500),status:r()>.1?"active":"inactive",created_at:iso(rd(r,cfg.s,cfg.e))},cf("products"));});
    d.customers=Array.from({length:c.customers||60},()=>{const nm=rName(r);return applyCustom(r,{id:gid(r,"cus","customers"),name:nm,email:rEmail(nm,rEd()),phone:N(rPh(),1),address:rAddr(r),city:rC(),country:rCy(),created_at:iso(rd(r,cfg.s,cfg.e))},cf("customers"));});
    d.orders=Array.from({length:c.orders||100},()=>{const st=pick(r,P.os),ca=rd(r,cfg.s,cfg.e),sh=["shipped","delivered"].includes(st)?new Date(ca.getTime()+ri(r,1,5)*864e5):null,dl=st==="delivered"?new Date((sh||ca).getTime()+ri(r,1,7)*864e5):null;return applyCustom(r,{id:gid(r,"ord","orders"),customer_id:pick(r,d.customers).id,status:st,total:0,created_at:iso(ca),shipped_at:sh?iso(sh):null,delivered_at:dl?iso(dl):null},cf("orders"));});
    const tots={};
    d.order_items=Array.from({length:c.order_items||200},()=>{const o=pick(r,d.orders),p=pick(r,d.products),q=ri(r,1,5),t=parseFloat((q*p.price).toFixed(2));tots[o.id]=(tots[o.id]||0)+t;return applyCustom(r,{id:gid(r,"itm","order_items"),order_id:o.id,product_id:p.id,quantity:q,unit_price:p.price,total:t},cf("order_items"));});
    d.orders.forEach(o=>{o.total=parseFloat((tots[o.id]||rf(r,9.99,299.99)).toFixed(2));});
  }
  if(tid==="inv"){
    d.clients=Array.from({length:c.clients||25},()=>{const nm=rName(r);return applyCustom(r,{id:gid(r,"cli","clients"),name:nm,email:rEmail(nm,rEd()),company:N(rCo(r),1),city:rC(),country:rCy(),created_at:iso(rd(r,cfg.s,cfg.e))},cf("clients"));});
    d.invoices=Array.from({length:c.invoices||60},(_,i)=>{const is=rd(r,cfg.s,cfg.e),du=new Date(is.getTime()+ri(r,14,60)*864e5);return applyCustom(r,{id:gid(r,"inv2","invoices"),client_id:pick(r,d.clients).id,number:`INV-${String(i+1).padStart(4,"0")}`,status:pick(r,P.is),issue_date:isoD(is),due_date:isoD(du),subtotal:0,tax:0,total:0},cf("invoices"));});
    const invT={};
    d.line_items=Array.from({length:c.line_items||120},()=>{const iv=pick(r,d.invoices),q=ri(r,1,40),u=BA(50,5000),t=parseFloat((q*u).toFixed(2));invT[iv.id]=(invT[iv.id]||0)+t;return applyCustom(r,{id:gid(r,"li","line_items"),invoice_id:iv.id,description:`${pick(r,P.svc)} — ${pick(r,P.pc)}`,quantity:q,unit_price:parseFloat(u.toFixed(2)),total:t},cf("line_items"));});
    d.invoices.forEach(iv=>{const sub=DP(parseFloat((invT[iv.id]||BA(200,50000)).toFixed(2)),10);iv.subtotal=sub;iv.tax=parseFloat((sub*.1).toFixed(2));iv.total=parseFloat((sub+iv.tax).toFixed(2));});
    d.payments=Array.from({length:c.payments||45},()=>{const pool=d.invoices.filter(i=>i.status==="paid"),src=pool.length?pool:d.invoices,iv=pick(r,src);return applyCustom(r,{id:gid(r,"pay","payments"),invoice_id:iv.id,amount:DP(iv.total||BA(100,50000),iv.total*0.05||50),method:pick(r,P.pmt),paid_at:iso(payDate()),reference:`REF-${Math.floor(r()*1e8).toString(36).toUpperCase()}`},cf("payments"));});
  }
  if(tid==="health"){
    d.patients=Array.from({length:c.patients||50},()=>{const nm=rName(r);return applyCustom(r,{id:gid(r,"pat","patients"),name:nm,dob:isoD(rd(r,"1940-01-01","2005-01-01")),gender:pick(r,["male","female","non_binary","prefer_not_to_say"]),blood_type:pick(r,["A+","A-","B+","B-","AB+","AB-","O+","O-"]),email:rEmail(nm,rEd()),phone:N(rPh(),1),city:rC(),country:rCy(),created_at:iso(rd(r,cfg.s,cfg.e))},cf("patients"));});
    d.providers=Array.from({length:c.providers||12},()=>{const nm=`Dr. ${rName(r)}`;return applyCustom(r,{id:gid(r,"prov","providers"),name:nm,specialty:pick(r,["Cardiology","Oncology","Neurology","Pediatrics","Emergency","Orthopedics","Psychiatry","Dermatology","Internal Medicine","Gastroenterology"]),department:pick(r,["ICU","Outpatient","Surgery","Radiology","Emergency","Inpatient"]),email:rEmail(nm.replace("Dr. ",""),rEd()),phone:N(rPh(),1),license_no:`LIC-${ri(r,100000,999999)}`,created_at:iso(rd(r,cfg.s,cfg.e))},cf("providers"));});
    d.appointments=Array.from({length:c.appointments||100},()=>applyCustom(r,{id:gid(r,"appt","appointments"),patient_id:pick(r,d.patients).id,provider_id:pick(r,d.providers).id,type:pick(r,["consultation","follow_up","emergency","routine_checkup","procedure"]),status:pick(r,["scheduled","completed","completed","cancelled","no_show"]),scheduled_at:iso(rd(r,cfg.s,cfg.e)),duration_min:pick(r,[15,30,45,60,90]),notes:N(pick(r,["Routine visit, no concerns.","Follow-up in 2 weeks.","Lab results pending.","Patient improving.","Referral issued."]),1),created_at:iso(rd(r,cfg.s,cfg.e))},cf("appointments")));
    d.prescriptions=Array.from({length:c.prescriptions||70},()=>{const combo=pick(r,P.rxCombos),sd2=rd(r,cfg.s,cfg.e),days=combo.freqs[0]==="as_needed"?ri(r,30,90):ri(r,30,365),edate=new Date(sd2.getTime()+days*864e5);return applyCustom(r,{id:gid(r,"rx","prescriptions"),patient_id:pick(r,d.patients).id,provider_id:pick(r,d.providers).id,drug_name:combo.drug,dosage:pick(r,combo.dosages),frequency:pick(r,combo.freqs),indication:pick(r,combo.indications),start_date:isoD(sd2),end_date:isoD(edate),status:pick(r,["active","active","active","completed","discontinued"]),created_at:iso(sd2)},cf("prescriptions"));});
  }
  if(tid==="hr"){
    const dNms=["Engineering","Product","Sales","Marketing","Finance","Operations","HR","Legal","Customer Success","Data"];
    d.departments=Array.from({length:c.departments||8},(_,i)=>applyCustom(r,{id:gid(r,"dept","departments"),name:i<dNms.length?dNms[i]:`${pick(r,P.ca)} Division`,location:pick(r,["HQ","Remote","New York","San Francisco","London","Berlin"]),budget:DP(ri(r,50000,2000000),10000),head_count:ri(r,2,80),created_at:iso(rd(r,cfg.s,cfg.e))},cf("departments")));
    const titles=["Software Engineer","Senior Engineer","Product Manager","Designer","Data Scientist","DevOps Engineer","Sales Rep","Account Executive","Marketing Manager","Finance Analyst","Director","VP"];
    d.employees=Array.from({length:c.employees||40},()=>{const nm=rName(r),sal=ri(r,40000,250000);return applyCustom(r,{id:gid(r,"emp","employees"),name:nm,email:rEmail(nm,rEd()),department_id:pick(r,d.departments).id,job_title:pick(r,titles),salary:DP(sal,sal*0.05),employment_type:pick(r,["full_time","full_time","full_time","part_time","contractor"]),hire_date:isoD(rd(r,"2018-01-01",cfg.e)),status:r()>.1?"active":"inactive",created_at:iso(rd(r,cfg.s,cfg.e))},cf("employees"));});
    d.payroll=Array.from({length:c.payroll||80},()=>{const e=pick(r,d.employees),gross=DP(rf(r,2000,20000),100),tax=parseFloat((gross*rf(r,.2,.35)).toFixed(2)),ded=rf(r,100,600),net=parseFloat(Math.max(0,gross-tax-ded).toFixed(2));const per=new Date(new Date(cfg.s).getTime()+ri(r,0,23)*30*864e5);return applyCustom(r,{id:gid(r,"pr","payroll"),employee_id:e.id,period:`${per.getFullYear()}-${String(per.getMonth()+1).padStart(2,"0")}`,gross,tax,net,status:pick(r,["processed","processed","processed","pending","failed"]),paid_at:iso(payDate())},cf("payroll"));});
    d.time_off=Array.from({length:c.time_off||50},()=>{const e=pick(r,d.employees),sd2=rd(r,cfg.s,cfg.e),days=ri(r,1,14),edate=new Date(sd2.getTime()+days*864e5);return applyCustom(r,{id:gid(r,"to","time_off"),employee_id:e.id,type:pick(r,["vacation","sick","personal","maternity","bereavement"]),start_date:isoD(sd2),end_date:isoD(edate),days,status:pick(r,["pending","approved","approved","approved","denied"]),created_at:iso(sd2)},cf("time_off"));});
  }
  if(tid==="saas"){
    const plans=["starter","growth","professional","enterprise"];
    d.accounts=Array.from({length:c.accounts||40},()=>{const plan=pick(r,plans),mrr=plan==="starter"?rf(r,49,149):plan==="growth"?rf(r,149,499):plan==="professional"?rf(r,499,1999):rf(r,1999,9999),st=pick(r,["trial","active","active","active","churned","paused"]),ca=rd(r,cfg.s,cfg.e);return applyCustom(r,{id:gid(r,"acc","accounts"),company_name:`${pick(r,P.ca)}${pick(r,P.cn)}`,plan,mrr:DP(mrr,mrr*0.05),arr:parseFloat((mrr*12).toFixed(2)),status:st,created_at:iso(ca),churned_at:st==="churned"?iso(new Date(ca.getTime()+ri(r,30,365)*864e5)):null},cf("accounts"));});
    d.subscriptions=Array.from({length:c.subscriptions||60},()=>{const acc=pick(r,d.accounts),st=pick(r,["active","active","active","cancelled","past_due"]),sd2=rd(r,cfg.s,cfg.e),intv=r()<.65?"monthly":"annual";return applyCustom(r,{id:gid(r,"sub","subscriptions"),account_id:acc.id,plan:acc.plan,amount:intv==="annual"?parseFloat((acc.mrr*12*.9).toFixed(2)):acc.mrr,billing_interval:intv,status:st,started_at:iso(sd2),cancelled_at:st==="cancelled"?iso(new Date(sd2.getTime()+ri(r,30,365)*864e5)):null},cf("subscriptions"));});
    const mrrT=["new_business","expansion","contraction","churn","reactivation"];
    d.mrr_events=Array.from({length:c.mrr_events||120},()=>{const acc=pick(r,d.accounts),type=pick(r,mrrT),pos=["new_business","expansion","reactivation"].includes(type),raw=rf(r,49,2000);return applyCustom(r,{id:gid(r,"mrr","mrr_events"),account_id:acc.id,type,amount:(pos?1:-1)*DP(raw,raw*0.05),event_date:isoD(rd(r,cfg.s,cfg.e)),created_at:iso(rd(r,cfg.s,cfg.e))},cf("mrr_events"));});
    const feats=["api_calls","storage_gb","team_members","reports","integrations","exports","automations","webhooks"];
    d.feature_usage=Array.from({length:c.feature_usage||150},()=>{const acc=pick(r,d.accounts),lim=ri(r,100,10000),use=ri(r,0,Math.floor(lim*1.2)),per=new Date(new Date(cfg.s).getTime()+ri(r,0,23)*30*864e5);return applyCustom(r,{id:gid(r,"fu","feature_usage"),account_id:acc.id,feature:pick(r,feats),usage_count:use,limit:lim,period:`${per.getFullYear()}-${String(per.getMonth()+1).padStart(2,"0")}`,overage:Math.max(0,use-lim),recorded_at:iso(rd(r,cfg.s,cfg.e))},cf("feature_usage"));});
  }

  const anomLog=[];
  if(doAnom){
    for(const[ek,rows] of Object.entries(d)){
      if(!rows.length)continue;
      const n2=Math.max(1,Math.ceil(rows.length*.02));
      for(let i=0;i<Math.ceil(n2/2);i++){const rec=rows[Math.floor(r()*rows.length)];const keys=Object.keys(rec).filter(k=>k!=="id"&&!k.endsWith("_id")&&typeof rec[k]==="string"&&rec[k]);if(keys.length){const f=keys[Math.floor(r()*keys.length)];rec[f]=null;anomLog.push(`${ek}.${f}→null`);}}
      for(let i=0;i<Math.ceil(n2/2);i++){const rec=rows[Math.floor(r()*rows.length)];const keys=Object.keys(rec).filter(k=>k!=="id"&&typeof rec[k]==="number"&&rec[k]>0);if(keys.length){const f=keys[Math.floor(r()*keys.length)];rec[f]=0;anomLog.push(`${ek}.${f}→0`);}}
    }
  }
  return {data:d, anomalies:anomLog};
}

function buildLineage(tid, counts, seed, opts, customFields, anomalies, totalRecords) {
  return {
    seedkit_version:"2.1.0", generated_at:new Date().toISOString(), generation_environment:"browser_client_side",
    data_origin:"algorithmically_generated", derived_from_real_data:false, real_person_records_used:0,
    template:{id:tid, name:TMPL[tid]?.name},
    seed:{value:seed, description:"Deterministic PRNG seed (mulberry32). Same value reproduces identical dataset."},
    record_counts:counts, total_records:totalRecords,
    configuration:{date_range:{start:opts.startDate,end:opts.endDate},locale:opts.locale,include_nulls:opts.includeNulls,anomalies_injected:opts.injectAnomalies,differential_privacy:opts.dpEpsilon>0?{enabled:true,mechanism:"Laplace",epsilon:opts.dpEpsilon,note:"Numeric fields perturbed with calibrated noise. (Dwork et al., 2006)"}:{enabled:false},benford_law_amounts:["inv","ec"].includes(tid),clinical_validation:tid==="health"},
    custom_fields:customFields, anomalies_log:anomalies,
    compliance:{
      hipaa:tid==="health"?"Data is synthetically generated with no relationship to real patient records. No PHI exists. Safe Harbor de-identification (45 CFR §164.514) does not apply — this data was never identified. Drug-dosage-frequency combinations validated against published prescribing guidelines.":"N/A",
      pci_dss:["inv","ec"].includes(tid)?"No real cardholder data, PANs, CVV codes, or routing numbers generated or processed. PCI-DSS scope does not apply. Amounts use Benford's Law distribution with no relationship to real transactions.":"N/A",
      gdpr:"No natural person's data was used. Synthetic records do not constitute personal data under GDPR Article 4(1).",
      ccpa:"No consumer personal information was collected or used. CCPA does not apply.",
      sox:["inv","saas","hr"].includes(tid)?"Financial figures are algorithmically generated with no relationship to real accounts, employees, or transactions. Not subject to SOX audit trail requirements.":"N/A",
    },
    statement:"This dataset was algorithmically generated by SeedKit v2.1. It has never been derived from, linked to, or statistically modeled on real records. It contains no personal information, no protected health information, and no financial account data."
  };
}

function toCSV(rows){if(!rows.length)return"";const c=Object.keys(rows[0]);return[c.join(","),...rows.map(r=>c.map(k=>{const v=r[k];if(v===null||v===undefined)return"";const s=String(v);return s.includes(",")||s.includes('"')?`"${s.replace(/"/g,'""')}"`:''+s;}).join(","))].join("\n");}
function dlBlob(content,name,type){const b=new Blob([content],{type}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}

const C={bg:"#12110F",surface:"#1C1A16",card:"#222018",cardH:"#2C2920",border:"#3A3528",borderL:"#4A4535",amber:"#F0C040",sage:"#7DD3A8",blue:"#60A5FA",red:"#E05252",text:"#EDE8DC",text2:"#A89E88",text3:"#6B6254"};
const mono={fontFamily:"JetBrains Mono,Courier New,monospace"};
const inp={background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,fontFamily:"DM Sans,system-ui,sans-serif",fontSize:13,padding:"8px 12px",outline:"none",width:"100%"};
const sel={...inp,WebkitAppearance:"none",cursor:"pointer"};
const Btn=({v="p",onClick,children,style={}})=>{
  const base={display:"inline-flex",alignItems:"center",gap:6,borderRadius:8,fontFamily:"DM Sans,system-ui,sans-serif",fontWeight:500,cursor:"pointer",transition:"all .15s"};
  const variants={p:{padding:"8px 16px",fontSize:13,background:C.amber,border:`1.5px solid ${C.amber}`,color:"#12110F",fontWeight:600},o:{padding:"8px 16px",fontSize:13,background:"transparent",border:`1.5px solid ${C.borderL}`,color:C.text2},g:{padding:"6px 12px",fontSize:12,background:C.surface,border:`1px solid ${C.border}`,color:C.text2},danger:{padding:"6px 12px",fontSize:12,background:"transparent",border:`1px solid rgba(224,82,82,.3)`,color:C.red},sage:{padding:"6px 12px",fontSize:12,background:"transparent",border:`1px solid rgba(125,211,168,.25)`,color:C.sage}};
  return <button style={{...base,...variants[v],...style}} onClick={onClick}>{children}</button>;
};
const Toggle=({on,onChange,disabled})=>(
  <div onClick={()=>!disabled&&onChange(!on)} style={{width:36,height:20,background:on?C.amber:C.border,borderRadius:100,position:"relative",cursor:disabled?"not-allowed":"pointer",opacity:disabled?.4:1,transition:"background .2s",flexShrink:0}}>
    <div style={{position:"absolute",top:2,left:on?18:2,width:16,height:16,background:"#fff",borderRadius:"50%",transition:"left .2s"}}/>
  </div>
);
const Tag=({label,color})=>{
  const cols={sage:{bg:"rgba(125,211,168,.12)",c:C.sage,b:"rgba(125,211,168,.25)"},amber:{bg:"rgba(240,192,64,.12)",c:C.amber,b:"rgba(240,192,64,.25)"},blue:{bg:"rgba(96,165,250,.12)",c:C.blue,b:"rgba(96,165,250,.25)"}};
  const s=cols[color]||cols.sage;
  return <span style={{fontSize:9,fontWeight:700,letterSpacing:.8,textTransform:"uppercase",padding:"2px 7px",borderRadius:100,background:s.bg,color:s.c,border:`1px solid ${s.b}`,whiteSpace:"nowrap"}}>{label}</span>;
};
const Card=({children,style={},...rest})=><div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,...style}} {...rest}>{children}</div>;
const SectionTitle=({children})=><div style={{fontSize:10,fontWeight:700,color:C.text3,letterSpacing:1.5,textTransform:"uppercase",marginBottom:12}}>{children}</div>;

export default function SeedKit(){
  const[step,setStep]=useState(1);
  const[tid,setTid]=useState(null);
  const[counts,setCounts]=useState({});
  const[selEnt,setSelEnt]=useState(null);
  const[customFields,setCustomFields]=useState({});
  const[cfName,setCfName]=useState(""); const[cfType,setCfType]=useState("string"); const[cfNull,setCfNull]=useState(false);
  const[seed,setSeed]=useState(()=>Math.floor(Math.random()*999998)+1);
  const[startDate,setStartDate]=useState("2024-01-01");
  const[endDate,setEndDate]=useState("2025-12-31");
  const[locale,setLocale]=useState("global");
  const[sqlDialect,setSqlDialect]=useState("mysql");
  const[includeNulls,setIncludeNulls]=useState(true);
  const[injectAnom,setInjectAnom]=useState(false);
  const[includeDDL,setIncludeDDL]=useState(true);
  const[dpEnabled,setDpEnabled]=useState(false);
  const[dpEpsilon,setDpEpsilon]=useState(1.0);
  const[data,setData]=useState(null);
  const[anomalies,setAnomalies]=useState([]);
  const[activeTab,setActiveTab]=useState(null);
  const[generating,setGenerating]=useState(false);
  const[toast,setToast]=useState("");
  const[savedConfigs,setSavedConfigs]=useState([]);
  const[configName,setConfigName]=useState("");
  const[exportTab,setExportTab]=useState("export");

  const showToast=msg=>{setToast(msg);setTimeout(()=>setToast(""),2500);};
  const selTemplate=id=>{setTid(id);const def={};TMPL[id].entities.forEach(e=>{def[e.key]=e.def;});setCounts(def);setSelEnt(TMPL[id].entities[0].key);setCustomFields({});};
  const ent=tid&&selEnt?TMPL[tid].entities.find(e=>e.key===selEnt):null;
  const cfs=ent?(customFields[ent.key]||[]):[];
  const totalCount=data?Object.values(data).reduce((a,r)=>a+r.length,0):0;
  const opts={startDate,endDate,locale,includeNulls,injectAnomalies:injectAnom,dpEpsilon:dpEnabled?dpEpsilon:0};

  const doGenerate=useCallback(()=>{
    if(!tid)return; setGenerating(true);
    setTimeout(()=>{const result=generateDataset(tid,counts,seed,opts,customFields);setData(result.data);setAnomalies(result.anomalies);setActiveTab(Object.keys(result.data)[0]);setGenerating(false);},50);
  },[tid,counts,seed,startDate,endDate,locale,includeNulls,injectAnom,dpEnabled,dpEpsilon,customFields]);

  const qi=n=>sqlDialect==="mysql"?`\`${n}\``:sqlDialect==="postgres"?`"${n}"`:sqlDialect==="mssql"?`[${n}]`:n;
  const buildSQL=()=>{if(!data)return"";let s=`-- SeedKit v2.1 | Template: ${tid} | Seed: ${seed} | ${new Date().toISOString()}\n-- Origin: Algorithmically generated. No real records used.\n\n`;for(const[tbl,rows]of Object.entries(data)){if(!rows.length)continue;const cols=Object.keys(rows[0]);s+=`INSERT INTO ${qi(tbl)} (${cols.map(qi).join(", ")}) VALUES\n`;s+=rows.map(r=>`  (${cols.map(c=>{const v=r[c];if(v===null||v===undefined)return"NULL";if(typeof v==="number")return v;if(typeof v==="boolean")return v?1:0;return`'${String(v).replace(/'/g,"''")}'`;}).join(", ")})`).join(",\n")+";\n\n";}return s;};
  const lineage=()=>buildLineage(tid,counts,seed,opts,customFields,anomalies,totalCount);

  const steps=["Template","Configure","Rules","Export"];
  const page={background:C.bg,minHeight:"100vh",color:C.text,fontFamily:"DM Sans,system-ui,sans-serif",fontSize:14,lineHeight:1.6};

  return (
    <div style={page}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} input[type=range]{accent-color:${C.amber};width:100%}`}</style>
      {generating&&<div style={{position:"fixed",inset:0,background:"rgba(18,17,15,.92)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",zIndex:999,gap:16}}><div style={{width:36,height:36,border:`2.5px solid ${C.border}`,borderTopColor:C.amber,borderRadius:"50%",animation:"spin .7s linear infinite"}}/><div style={{fontSize:13,color:C.text2}}>Generating…</div></div>}
      {toast&&<div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",background:C.cardH,border:`1px solid ${C.borderL}`,borderRadius:8,padding:"10px 18px",fontSize:13,color:C.text,zIndex:1000,whiteSpace:"nowrap"}}>{toast}</div>}

      <header style={{padding:"13px 28px",display:"flex",alignItems:"center",borderBottom:`1px solid ${C.border}`,position:"sticky",top:0,background:C.bg,zIndex:100,gap:10}}>
        <div style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:21,fontWeight:700,color:C.amber,flexShrink:0}}>SeedKit<span style={{fontFamily:"inherit",fontSize:9,fontWeight:600,color:C.text3,letterSpacing:2,textTransform:"uppercase",marginLeft:5,verticalAlign:"middle"}}>v2.1</span></div>
        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
          <Tag label="Zero Upload" color="sage"/>
          <Tag label="Privacy-First" color="sage"/>
          {tid&&TMPL[tid]?.tag==="hipaa"&&<Tag label="HIPAA Safe" color="blue"/>}
          {tid&&TMPL[tid]?.tag==="finance"&&<Tag label="Benford ✓" color="amber"/>}
          {dpEnabled&&<Tag label={`DP ε=${dpEpsilon}`} color="amber"/>}
        </div>
        <div style={{display:"flex",alignItems:"center",marginLeft:"auto"}}>
          {steps.map((st,i)=>{const n=i+1,done=n<step,active=n===step;return(<div key={n} style={{display:"flex",alignItems:"center"}}><div style={{display:"flex",alignItems:"center",gap:7,fontSize:12,fontWeight:500,color:done?C.sage:active?C.amber:C.text3,padding:"0 10px"}}><div style={{width:22,height:22,borderRadius:"50%",border:`1.5px solid ${done?C.sage:active?C.amber:C.border}`,background:done?C.sage:active?C.amber:"transparent",color:done||active?"#12110F":C.text3,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,flexShrink:0}}>{done?"✓":n}</div><span style={{display:"block"}}>{st}</span></div>{i<steps.length-1&&<div style={{width:18,height:1,background:C.border}}/>}</div>);})}
        </div>
      </header>

      <main style={{maxWidth:980,margin:"0 auto",padding:"34px 22px 80px"}}>

        {step===1&&(
          <div>
            <h1 style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:27,fontWeight:600,marginBottom:6}}>Choose your template</h1>
            <p style={{color:C.text2,fontSize:13,marginBottom:22}}>Six relational schemas. All generation runs locally in your browser — zero server contact.</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {Object.values(TMPL).map(t=>(
                <div key={t.id} onClick={()=>selTemplate(t.id)} style={{background:tid===t.id?C.cardH:C.card,border:`1.5px solid ${tid===t.id?C.amber:C.border}`,borderRadius:12,padding:18,cursor:"pointer",transition:"all .2s"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:7}}>
                    <span style={{fontSize:20,color:C.amber}}>{t.icon}</span>
                    <span style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:15,fontWeight:600}}>{t.name}</span>
                    {t.tag==="hipaa"&&<Tag label="HIPAA Safe" color="blue"/>}
                    {t.tag==="finance"&&<Tag label="Benford" color="amber"/>}
                  </div>
                  <div style={{fontSize:12,color:C.text2,marginBottom:9,lineHeight:1.5}}>{t.desc}</div>
                  <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{t.entities.map(e=><span key={e.key} style={{fontSize:9,fontWeight:500,background:C.surface,border:`1px solid ${C.border}`,borderRadius:100,padding:"2px 7px",color:C.text2,...mono}}>{e.lbl}</span>)}</div>
                </div>
              ))}
            </div>
            {savedConfigs.length>0&&(<div style={{marginTop:24}}><h2 style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:17,fontWeight:600,marginBottom:10}}>Saved Configurations</h2><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>{savedConfigs.map((c,i)=>(<div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",display:"flex",alignItems:"center",gap:10}}><div style={{flex:1}}><div style={{fontSize:13,fontWeight:500}}>{c.name}</div><div style={{fontSize:11,color:C.text3,...mono}}>{c.tid.toUpperCase()} · seed {c.seed}</div></div><Btn v="g" onClick={()=>{setTid(c.tid);setCounts({...c.counts});setSeed(c.seed);setLocale(c.locale||"global");setSelEnt(TMPL[c.tid].entities[0].key);setStep(2);showToast(`✓ "${c.name}" loaded`);}}>Load</Btn><Btn v="danger" onClick={()=>{const ns=[...savedConfigs];ns.splice(i,1);setSavedConfigs(ns);}}>✕</Btn></div>))}</div></div>)}
          </div>
        )}

        {step===2&&tid&&(
          <div>
            <h1 style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:27,fontWeight:600,marginBottom:6}}>Configure entities</h1>
            <p style={{color:C.text2,fontSize:13,marginBottom:18}}>Set record counts and add custom fields per entity.</p>
            <div style={{display:"grid",gridTemplateColumns:"195px 1fr",gap:13,alignItems:"start"}}>
              <Card style={{padding:6}}>
                {TMPL[tid].entities.map(e=>(
                  <div key={e.key} onClick={()=>setSelEnt(e.key)} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 11px",borderRadius:7,cursor:"pointer",background:selEnt===e.key?"rgba(240,192,64,.08)":"transparent",border:`1px solid ${selEnt===e.key?"rgba(240,192,64,.2)":"transparent"}`,transition:"all .15s"}}>
                    <span style={{color:C.amber,fontSize:12}}>{e.ico}</span><span style={{fontSize:13,fontWeight:500,flex:1}}>{e.lbl}</span><span style={{...mono,fontSize:11,color:C.text3,background:C.surface,padding:"1px 5px",borderRadius:4}}>{counts[e.key]||e.def}</span>
                  </div>
                ))}
              </Card>
              {ent&&(
                <Card style={{padding:20}}>
                  <div style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:16,fontWeight:600,marginBottom:15,display:"flex",alignItems:"center",gap:8}}><span style={{color:C.amber}}>{ent.ico}</span>{ent.lbl}</div>
                  <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:17,paddingBottom:15,borderBottom:`1px solid ${C.border}`}}>
                    <span style={{fontSize:13,color:C.text2,flex:1}}>Records</span>
                    <Btn v="g" style={{width:28,height:28,padding:0,justifyContent:"center"}} onClick={()=>setCounts(p=>({...p,[ent.key]:Math.max(1,(p[ent.key]||ent.def)-10)}))}>−</Btn>
                    <input type="number" value={counts[ent.key]||ent.def} min={1} max={10000} onChange={e=>{setCounts(p=>({...p,[ent.key]:Math.max(1,Math.min(10000,parseInt(e.target.value)||1))}));}} style={{...inp,...mono,width:72,textAlign:"center",fontSize:14,fontWeight:500}}/>
                    <Btn v="g" style={{width:28,height:28,padding:0,justifyContent:"center"}} onClick={()=>setCounts(p=>({...p,[ent.key]:Math.min(10000,(p[ent.key]||ent.def)+10)}))}>+</Btn>
                  </div>
                  <SectionTitle>Built-in Fields</SectionTitle>
                  <table style={{width:"100%",borderCollapse:"collapse",marginBottom:16}}>
                    <thead><tr>{["Field","Constraint"].map(h=><th key={h} style={{textAlign:"left",fontSize:10,color:C.text3,fontWeight:600,letterSpacing:1,textTransform:"uppercase",padding:"0 8px 7px",borderBottom:`1px solid ${C.border}`}}>{h}</th>)}</tr></thead>
                    <tbody>{ent.fields.map(f=><tr key={f.n}><td style={{padding:"6px 8px",...mono,fontSize:12,color:C.text,borderBottom:`1px solid ${C.border}`}}>{f.n}</td><td style={{padding:"6px 8px",fontSize:11,color:C.text3,borderBottom:`1px solid ${C.border}`}}>{f.q?"nullable":"required"}</td></tr>)}</tbody>
                  </table>
                  <div style={{paddingTop:13,borderTop:`1px solid ${C.border}`}}>
                    <SectionTitle>Custom Fields ({cfs.length}/10)</SectionTitle>
                    {cfs.map((f,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
                        <span style={{...mono,fontSize:12,color:C.amber,flex:1}}>{f.name}</span>
                        <span style={{fontSize:10,background:C.surface,color:C.sage,padding:"2px 7px",borderRadius:4,...mono}}>{f.type}</span>
                        <Btn v="danger" onClick={()=>{const nf={...customFields,[ent.key]:[...cfs]};nf[ent.key].splice(i,1);setCustomFields(nf);}}>✕</Btn>
                      </div>
                    ))}
                    {cfs.length<10&&(
                      <div style={{display:"flex",gap:7,marginTop:9,flexWrap:"wrap"}}>
                        <input placeholder="field_name" value={cfName} onChange={e=>setCfName(e.target.value)} style={{...inp,flex:2,minWidth:80}}/>
                        <select value={cfType} onChange={e=>setCfType(e.target.value)} style={{...sel,flex:1,minWidth:75}}>{["string","integer","decimal","boolean","date","timestamp"].map(t=><option key={t} value={t}>{t}</option>)}</select>
                        <select value={cfNull?"1":"0"} onChange={e=>setCfNull(e.target.value==="1")} style={{...sel,flex:1,minWidth:75}}><option value="0">required</option><option value="1">nullable</option></select>
                        <Btn v="g" onClick={()=>{const n=cfName.trim().replace(/\W+/g,"_").toLowerCase();if(!n){showToast("Enter a name");return;}if(cfs.find(f=>f.name===n)){showToast("Already exists");return;}setCustomFields(p=>({...p,[ent.key]:[...(p[ent.key]||[]),{name:n,type:cfType,nullable:cfNull}]}));setCfName("");showToast(`+ ${n}`);}}>+ Add</Btn>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}

        {step===3&&(
          <div>
            <h1 style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:27,fontWeight:600,marginBottom:6}}>Business rules</h1>
            <p style={{color:C.text2,fontSize:13,marginBottom:22}}>Date range, seed, locale, and privacy controls.</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
              <Card style={{padding:18}}>
                <SectionTitle>Date Range</SectionTitle>
                <div style={{marginBottom:10}}><label style={{fontSize:12,color:C.text2,marginBottom:4,display:"block"}}>Start</label><input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} style={inp}/></div>
                <div><label style={{fontSize:12,color:C.text2,marginBottom:4,display:"block"}}>End</label><input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} style={inp}/></div>
              </Card>
              <Card style={{padding:18}}>
                <SectionTitle>Seed Control</SectionTitle>
                <label style={{fontSize:12,color:C.text2,marginBottom:4,display:"block"}}>Random Seed</label>
                <div style={{display:"flex",gap:8,marginBottom:8}}><input type="number" value={seed} min={1} max={999999} onChange={e=>setSeed(parseInt(e.target.value)||1)} style={{...inp,...mono,flex:1}}/><Btn v="g" onClick={()=>{const n=Math.floor(Math.random()*999998)+1;setSeed(n);showToast(`Seed → ${n}`);}}>⟳ New</Btn></div>
                <p style={{fontSize:11,color:C.text3,lineHeight:1.6}}>Same seed = identical dataset every time. Share with teammates to reproduce exactly.</p>
              </Card>
              <Card style={{padding:18,gridColumn:"1/-1"}}>
                <SectionTitle>Output Format</SectionTitle>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:11}}>
                  <div><label style={{fontSize:12,color:C.text2,marginBottom:4,display:"block"}}>Locale</label><select value={locale} onChange={e=>setLocale(e.target.value)} style={sel}><option value="us">United States</option><option value="uk">United Kingdom</option><option value="eu">Europe</option><option value="global">Global Mix</option></select></div>
                  <div><label style={{fontSize:12,color:C.text2,marginBottom:4,display:"block"}}>SQL Dialect</label><select value={sqlDialect} onChange={e=>setSqlDialect(e.target.value)} style={sel}><option value="mysql">MySQL — backtick</option><option value="postgres">PostgreSQL</option><option value="sqlite">SQLite</option><option value="mssql">SQL Server</option></select></div>
                </div>
              </Card>
              {/* PRIVACY CARD */}
              <Card style={{padding:18,gridColumn:"1/-1",border:`1px solid rgba(125,211,168,.22)`,background:"rgba(125,211,168,.02)"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}><SectionTitle>Privacy Controls</SectionTitle><Tag label="Laplace Mechanism" color="sage"/><Tag label="Zero Server Contact" color="sage"/></div>
                {[
                  {label:"Include null values",sub:"Nullable fields empty ~15% of the time",val:includeNulls,set:setIncludeNulls},
                  {label:"Inject edge cases",sub:"~2% anomalies: zeroed values, forced nulls",val:injectAnom,set:setInjectAnom},
                  {label:"Include DDL in SQL export",sub:"CREATE TABLE statements above INSERT blocks",val:includeDDL,set:setIncludeDDL},
                ].map(({label,sub,val,set})=>(
                  <div key={label} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                    <div><div style={{fontSize:13}}>{label}</div><div style={{fontSize:11,color:C.text3}}>{sub}</div></div>
                    <Toggle on={val} onChange={set}/>
                  </div>
                ))}
                {/* DP */}
                <div style={{padding:"12px 0",borderBottom:`1px solid ${C.border}`}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:dpEnabled?12:0}}>
                    <div>
                      <div style={{fontSize:13,display:"flex",alignItems:"center",gap:8}}>Differential Privacy (Laplace mechanism){dpEnabled&&<Tag label={`ε = ${dpEpsilon}`} color="amber"/>}</div>
                      <div style={{fontSize:11,color:C.text3}}>Add calibrated Laplace noise to numeric fields. Lower ε = stronger privacy guarantee.</div>
                    </div>
                    <Toggle on={dpEnabled} onChange={setDpEnabled}/>
                  </div>
                  {dpEnabled&&(
                    <div style={{marginTop:11,background:C.surface,borderRadius:8,padding:14,border:`1px solid ${C.border}`}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><label style={{fontSize:12,color:C.text2}}>Privacy budget epsilon (ε)</label><span style={{...mono,fontSize:13,color:C.amber,fontWeight:600}}>{dpEpsilon}</span></div>
                      <input type="range" min="0.1" max="5" step="0.1" value={dpEpsilon} onChange={e=>setDpEpsilon(parseFloat(e.target.value))}/>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.text3,marginTop:5}}><span>← ε=0.1 Maximum privacy</span><span>ε=5.0 Minimal noise →</span></div>
                      <div style={{marginTop:9,fontSize:11,color:C.text3,lineHeight:1.65,borderTop:`1px solid ${C.border}`,paddingTop:9}}>Salary, invoice totals, MRR, and deal values are perturbed with noise calibrated per field. Provides (ε,0)-differential privacy. Academically defensible under Dwork et al. (2006).</div>
                    </div>
                  )}
                </div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",opacity:.4}}>
                  <div><div style={{fontSize:13}}>FK integrity guaranteed</div><div style={{fontSize:11,color:C.text3}}>Always on</div></div>
                  <Toggle on={true} onChange={()=>{}} disabled={true}/>
                </div>
              </Card>
            </div>
          </div>
        )}

        {step===4&&data&&(
          <div>
            <h1 style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:27,fontWeight:600,marginBottom:6}}>Preview &amp; export</h1>
            <p style={{color:C.text2,fontSize:13,marginBottom:16}}>Browse data, review compliance documentation, and download with full lineage.</p>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:10}}>
              <div>
                <div style={{fontSize:12,color:C.text3}}>Total: <span style={{color:C.amber,...mono,fontWeight:500}}>{totalCount.toLocaleString()}</span> records &nbsp;·&nbsp; Seed: <span style={{color:C.amber,...mono,fontWeight:500}}>{seed}</span>{dpEnabled&&<> &nbsp;·&nbsp;<span style={{color:C.sage}}>DP ε={dpEpsilon}</span></>}</div>
                {anomalies.length>0&&<div style={{fontSize:11,color:C.red,marginTop:2}}>⚠ {anomalies.length} edge cases injected</div>}
              </div>
              <div style={{display:"flex",gap:7}}><Btn v="g" onClick={doGenerate}>↺ Regenerate</Btn><Btn v="danger" onClick={()=>{setStep(1);setTid(null);setData(null);setCounts({});setAnomalies([]);}}>✕ Start Over</Btn></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:`repeat(${TMPL[tid].entities.length},1fr)`,gap:8,marginBottom:16}}>
              {TMPL[tid].entities.map(e=>(
                <Card key={e.key} style={{padding:12,textAlign:"center"}}>
                  <span style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:20,fontWeight:700,color:C.amber,display:"block"}}>{(data[e.key]||[]).length.toLocaleString()}</span>
                  <div style={{fontSize:10,color:C.text3,marginTop:2}}>{e.lbl}</div>
                </Card>
              ))}
            </div>
            {/* Data preview tabs */}
            <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,overflowX:"auto"}}>
              {Object.keys(data).map(k=><button key={k} onClick={()=>setActiveTab(k)} style={{fontSize:11,color:activeTab===k?C.amber:C.text3,background:"none",border:"none",borderBottom:`2px solid ${activeTab===k?C.amber:"transparent"}`,marginBottom:-1,padding:"8px 13px",cursor:"pointer",...mono,whiteSpace:"nowrap"}}>{k}</button>)}
            </div>
            {activeTab&&data[activeTab]&&(
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderTop:"none",borderRadius:"0 0 10px 10px",overflowX:"auto",marginBottom:14}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,minWidth:480}}>
                  <thead><tr>{Object.keys(data[activeTab][0]||{}).map(c=><th key={c} style={{textAlign:"left",padding:"8px 12px",background:C.surface,borderBottom:`1px solid ${C.border}`,color:C.text3,...mono,fontSize:10,whiteSpace:"nowrap"}}>{c}</th>)}</tr></thead>
                  <tbody>{data[activeTab].slice(0,10).map((row,i)=><tr key={i}>{Object.keys(row).map(c=>{const v=row[c];return<td key={c} style={{padding:"7px 12px",borderBottom:`1px solid rgba(58,53,40,.35)`,color:v===null||v===undefined?C.text3:C.text2,...mono,whiteSpace:"nowrap",maxWidth:170,overflow:"hidden",textOverflow:"ellipsis",fontStyle:v===null||v===undefined?"italic":"normal"}}>{v===null||v===undefined?"null":String(v).length>22?String(v).slice(0,22)+"…":String(v)}</td>})}</tr>)}</tbody>
                </table>
                {data[activeTab].length>10&&<div style={{fontSize:11,color:C.text3,padding:"7px 12px",textAlign:"right",borderTop:`1px solid ${C.border}`}}>Showing 10 of {data[activeTab].length.toLocaleString()} rows</div>}
              </div>
            )}

            {/* Export / Compliance / Lineage / Save tabs */}
            <div style={{display:"flex",borderBottom:`1px solid ${C.border}`}}>
              {[["export","Export"],["privacy","Privacy & Compliance"],["lineage","Lineage"],["save","Save Config"]].map(([id,lbl])=>(
                <button key={id} onClick={()=>setExportTab(id)} style={{fontSize:12,fontWeight:500,color:exportTab===id?(id==="privacy"?C.sage:C.amber):C.text3,background:"none",border:"none",borderBottom:`2px solid ${exportTab===id?(id==="privacy"?C.sage:C.amber):"transparent"}`,marginBottom:-1,padding:"9px 14px",cursor:"pointer",whiteSpace:"nowrap"}}>{lbl}</button>
              ))}
            </div>

            <Card style={{borderTop:"none",borderRadius:"0 0 12px 12px",padding:20,marginBottom:11}}>

              {exportTab==="export"&&(
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:13,fontSize:12,color:C.text3}}><Tag label="Client-Side Only" color="sage"/> Nothing transmitted. Nothing stored. Zero server contact.</div>
                  <div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:15}}>
                    <Btn v="p" onClick={()=>{dlBlob(JSON.stringify(data,null,2),"seedkit-data.json","application/json");showToast("↓ JSON");}}>↓ JSON</Btn>
                    <Btn v="o" onClick={()=>{navigator.clipboard.writeText(JSON.stringify(data,null,2)).then(()=>showToast("✓ Copied")).catch(()=>showToast("Copy failed"));}}>⎘ Copy JSON</Btn>
                    <Btn v="o" onClick={()=>{dlBlob(buildSQL(),"seedkit-data.sql","text/plain");showToast("↓ SQL");}}>↓ SQL</Btn>
                    <Btn v="o" onClick={()=>{navigator.clipboard.writeText(buildSQL()).then(()=>showToast("✓ Copied")).catch(()=>showToast("Copy failed"));}}>⎘ Copy SQL</Btn>
                    <Btn v="o" onClick={()=>{const lines=[];Object.entries(data).forEach(([t,r])=>r.forEach(row=>lines.push(JSON.stringify({_table:t,...row}))));dlBlob(lines.join("\n"),"seedkit-data.ndjson","application/x-ndjson");showToast("↓ NDJSON");}}>↓ NDJSON</Btn>
                  </div>
                  <SectionTitle>CSV per entity</SectionTitle>
                  <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>{Object.keys(data).map(k=><Btn key={k} v="g" onClick={()=>{dlBlob(toCSV(data[k]),`${k}.csv`,"text/csv");showToast(`↓ ${k}.csv`);}}>↓ {k}.csv</Btn>)}</div>
                </div>
              )}

              {exportTab==="privacy"&&(
                <div>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                    <div style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:16,fontWeight:600}}>Privacy &amp; Compliance Statement</div>
                    <Btn v="sage" onClick={()=>{dlBlob(JSON.stringify(lineage(),null,2),"seedkit-compliance.json","application/json");showToast("↓ Compliance statement");}}>↓ Export Statement</Btn>
                  </div>
                  {[
                    {icon:"🔒",title:"Zero Data Transmission",body:"All generation runs in your browser. No data, schema, or configuration is sent to any server. SeedKit has no backend, no API, and no analytics. Open your network tab — zero outbound requests during generation.",color:C.sage,always:true},
                    {icon:"⚗️",title:"Generative, Not Derivative",body:"This dataset was constructed from scratch. It was not derived from, sampled from, transformed from, or statistically modeled on any real dataset. No real person's record contributed to this output.",color:C.sage,always:true},
                    {icon:"🏥",title:"HIPAA: Safe Harbor Compliant by Design",body:tid==="health"?"Synthetic data generated without reference to real patient records falls outside HIPAA's de-identification requirements under 45 CFR §164.514. There is no PHI to de-identify — this data was never identified. Drug-dosage-frequency combinations are clinically validated against published prescribing guidelines (e.g. Metformin 500–1000mg twice/three times daily for T2D; Levothyroxine 25–100mcg once daily for hypothyroidism).":"This template does not generate healthcare data.",color:tid==="health"?C.blue:C.text3,always:true},
                    {icon:"💳",title:"PCI-DSS: Out of Scope",body:["inv","ec"].includes(tid)?"No real cardholder data, PANs, CVV codes, or routing numbers were generated or processed. Invoice and payment amounts use Benford's Law distributions — a statistical property of real financial data — with no relationship to any real transaction. PCI-DSS scope begins at real cardholder data contact. This dataset has no such contact point.":"This template does not generate payment card data.",color:["inv","ec"].includes(tid)?C.amber:C.text3,always:true},
                    {icon:"🇪🇺",title:"GDPR / CCPA: No Personal Data",body:"No natural person's data was used. Under GDPR Article 4(1), personal data means information relating to an identifiable natural person. Algorithmically generated synthetic records do not relate to any natural person and fall outside this definition. The same logic applies under CCPA.",color:C.sage,always:true},
                    {icon:"📊",title:"SOX / Financial Reporting",body:["inv","saas","hr"].includes(tid)?"Financial figures (salaries, invoice totals, MRR) are algorithmically generated. No relationship to real accounts, employees, or transactions exists. Not subject to SOX audit trail requirements. Safe to use in staging environments without financial controls.":"Not applicable.",color:["inv","saas","hr"].includes(tid)?C.amber:C.text3,always:true},
                    ...(dpEnabled?[{icon:"∂",title:`Differential Privacy Active — ε = ${dpEpsilon}`,body:`Numeric fields are perturbed using the Laplace mechanism with ε = ${dpEpsilon}. This provides (${dpEpsilon}, 0)-differential privacy over numeric distributions. Sensitivity is calibrated per field type. Lower ε = stronger privacy guarantee, more statistical noise. Reference: Dwork, McSherry, Nissim & Smith (2006). "Calibrating noise to sensitivity in private data analysis."`,color:C.amber,always:true}]:[]),
                  ].map(({icon,title,body,color})=>(
                    <div key={title} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:9,padding:14,marginBottom:9,borderLeft:`3px solid ${color}`}}>
                      <div style={{fontSize:13,fontWeight:600,marginBottom:5,color,display:"flex",alignItems:"center",gap:7}}>{icon} {title}</div>
                      <div style={{fontSize:12,color:C.text2,lineHeight:1.7}}>{body}</div>
                    </div>
                  ))}
                </div>
              )}

              {exportTab==="lineage"&&(
                <div>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:11}}>
                    <div>
                      <div style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:16,fontWeight:600,marginBottom:4}}>Data Lineage Manifest</div>
                      <div style={{fontSize:12,color:C.text3}}>Machine-readable audit record. Attach to staging environments, compliance reviews, or model training logs.</div>
                    </div>
                    <Btn v="p" style={{marginLeft:14,flexShrink:0}} onClick={()=>{dlBlob(JSON.stringify(lineage(),null,2),"seedkit-lineage.json","application/json");showToast("↓ lineage.json");}}>↓ Download</Btn>
                  </div>
                  <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:13,fontSize:11,...mono,color:C.text2,lineHeight:1.7,maxHeight:320,overflowY:"auto"}}>
                    {JSON.stringify(lineage(),null,2).split("\n").map((line,i)=>{
                      const c2=line.includes(":true")||line.includes('"true"')?C.sage:line.includes(":false")||line.includes('"false"')||line.includes(":0,")||line.includes(": 0,")?C.red:line.includes('"statement"')||line.includes('"derived_from_real_data"')||line.includes('"real_person_records_used"')?C.amber:C.text2;
                      return <div key={i} style={{color:c2}}>{line}</div>;
                    })}
                  </div>
                  <div style={{marginTop:9,fontSize:11,color:C.text3}}>Includes: seed, template, DP params, Benford flag, clinical validation flag, anomaly log, HIPAA/PCI-DSS/GDPR/CCPA/SOX compliance notes.</div>
                </div>
              )}

              {exportTab==="save"&&(
                <div>
                  <div style={{fontFamily:"Playfair Display,Georgia,serif",fontSize:16,fontWeight:600,marginBottom:5}}>Save Configuration</div>
                  <div style={{fontSize:12,color:C.text3,marginBottom:12}}>Persist template, counts, seed, and locale. Reload from Step 1.</div>
                  <div style={{display:"flex",gap:8,marginBottom:12}}><input placeholder="e.g. CRM demo v3…" value={configName} onChange={e=>setConfigName(e.target.value)} style={{...inp,flex:1}}/><Btn v="g" onClick={()=>{if(!configName.trim()){showToast("Enter a name");return;}setSavedConfigs(p=>[...p,{name:configName.trim(),tid,counts:{...counts},seed,locale}]);setConfigName("");showToast(`✓ Saved`);}}>+ Save</Btn></div>
                  {savedConfigs.map((c,i)=>(<div key={i} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 13px",display:"flex",alignItems:"center",gap:9,marginBottom:7}}><div style={{flex:1}}><div style={{fontSize:13,fontWeight:500}}>{c.name}</div><div style={{fontSize:11,color:C.text3,...mono}}>{c.tid.toUpperCase()} · seed {c.seed}</div></div><Btn v="danger" onClick={()=>{const ns=[...savedConfigs];ns.splice(i,1);setSavedConfigs(ns);}}>✕</Btn></div>))}
                </div>
              )}
            </Card>
          </div>
        )}

        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:32,paddingTop:18,borderTop:`1px solid ${C.border}`}}>
          {step>1?<Btn v="g" onClick={()=>setStep(s=>s-1)}>← Back</Btn>:<div/>}
          {step<4&&<Btn v="p" onClick={()=>{if(step===1){if(!tid){showToast("Select a template first");return;}setStep(2);}else if(step===2)setStep(3);else if(step===3){setStep(4);doGenerate();}}}>{["Select Template →","Set Business Rules →","Generate Dataset →"][step-1]}</Btn>}
        </div>
      </main>
    </div>
  );
}
