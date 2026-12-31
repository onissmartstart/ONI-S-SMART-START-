/* Choosing a plan or pack shows how to pay by bank transfer. Access opens after Mrs Oni confirms the money has arrived. */
const SS=window.SmartStart,{invoke,el}=SS,{naira:money,steps}=SS.payment,$=id=>document.getElementById(id),message=$("pricingMessage"),panel=$("premiumPaymentPanel");
const ages=["2-3","3-4","4-5","5-6","6-7","7-8"],subjects={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
const plans={plus_monthly:"Smart Start Plus, 1 month",plus_six_months:"Smart Start Plus, 6 months",plus_yearly:"Smart Start Plus, 1 year"};
const statuses={pending:"Waiting for Mrs Oni to confirm your payment",processing:"Being checked now",approved:"Paid",rejected:"Not confirmed",cancelled:"Cancelled"};
const packOf=code=>String(code).match(/^([a-z]+)_(\d)_(\d)$/);
const itemName=code=>{const pack=packOf(code);return plans[code]||(pack?(subjects[pack[1]]||pack[1])+", ages "+pack[2]+"–"+pack[3]:String(code).replaceAll("_"," "));};

function showBank({bank,request}){
 $("premiumPaymentTitle").textContent="How to pay for "+itemName(request.item_code);
 $("premiumBankDetails").replaceChildren(steps({bank,amount:request.amount_kobo,reference:request.reference,item:itemName(request.item_code),after:"Mrs Oni checks that the money has arrived, then opens your access. This page will say “Paid”. You can come back here to see these details at any time."}));
 panel.hidden=false;panel.scrollIntoView({block:"start"});$("premiumPaymentTitle").focus({preventScroll:true});
}
async function choose(type,code){
 message.textContent="";
 const {data,error}=await invoke("payments",{action:"create_request",purchase_type:type,item_code:code},{as:"parent"});
 if(error||!data?.request||!data?.bank){message.textContent=error?.message||"We couldn't prepare your payment details. Please try again.";message.scrollIntoView({block:"center"});return;}
 showBank(data);await loadHistory();
}
function busy(button,task){
 const label=button.textContent;button.disabled=true;button.textContent="One moment…";
 return task().finally(()=>{button.disabled=false;button.textContent=label;});
}
async function loadHistory(){
 if(!SS.login())return;
 const {data,error}=await invoke("payments",{action:"my_requests"},{as:"parent",retry:true});
 if(error||!data?.requests?.length)return;
 $("premiumHistory").replaceChildren(...data.requests.map(r=>{
  const status=(statuses[r.status]||r.status)+(r.status==="rejected"&&r.review_note?". "+r.review_note:"");
  const line=el("div",{class:"request-row"},el("div",{},el("strong",{text:itemName(r.item_code)+", "+money(r.amount_kobo)}),el("span",{text:status}),el("span",{text:"Reference: "+r.reference})));
  if(r.status==="pending"){
   const details=el("button",{type:"button",class:"button","aria-label":"How to pay for "+itemName(r.item_code),text:"How to pay"});
   details.addEventListener("click",()=>busy(details,()=>choose(packOf(r.item_code)?"pack":"membership",r.item_code)));line.append(details);
  }
  return line;
 }));
 $("premiumHistoryPanel").hidden=false;
}
const params=new URLSearchParams(location.search),ageSelect=$("individualPackAge"),packButtons=[...document.querySelectorAll("[data-pack-subject]")];
if(ages.includes(params.get("age")))ageSelect.value=params.get("age");
function syncPacks(){
 for(const button of packButtons){
  const subject=button.dataset.packSubject;button.dataset.code=subject+"_"+ageSelect.value.replace("-","_");
  button.setAttribute("aria-label","Get "+subjects[subject]+" for ages "+ageSelect.value.replace("-"," to ")+", ₦10,000");
 }
}
ageSelect.addEventListener("change",syncPacks);syncPacks();
const wanted=packButtons.find(b=>b.dataset.packSubject===params.get("pack"))?.closest(".plan-card");
if(wanted)wanted.classList.add("pack-selected");

// Someone who isn't logged in goes to the login page first. Their choice waits in this tab, then carries on.
const waiting="smartstart-choice";
document.querySelectorAll(".payment-choice").forEach(button=>button.addEventListener("click",()=>busy(button,async()=>{
 const {type,code}=button.dataset;
 if(!SS.login()){try{sessionStorage.setItem(waiting,type+":"+code);}catch{}location.href="account.html?next="+encodeURIComponent("pricing.html"+location.search+location.hash);return;}
 await choose(type,code);
})));
async function start(){
 let choice="";try{choice=sessionStorage.getItem(waiting)||"";sessionStorage.removeItem(waiting);}catch{}
 const [type,code]=choice.split(":");
 if(code&&SS.login())return choose(type,code);
 return loadHistory();
}
start();
if(params.get("notice")==="plus-required")message.textContent="The free plan covers one child. Choose Smart Start Plus to open learning for all your children.";
