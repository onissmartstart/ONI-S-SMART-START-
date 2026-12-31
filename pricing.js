import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const URL="https://osowkxxfntwpauajaarc.supabase.co",KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const client=createClient(URL,KEY),message=document.getElementById("pricingMessage");
const panel=document.getElementById("premiumPaymentPanel");
const money=kobo=>"₦"+(Number(kobo||0)/100).toLocaleString("en-NG",{maximumFractionDigits:0});
function showBank(data){
 const bank=data.bank,request=data.request;
 document.getElementById("premiumPaymentTitle").textContent=request.purchase_type==="membership"?"Smart Start Plus payment details":"Learning pack payment details";
 document.getElementById("premiumPaymentMessage").textContent="Please transfer "+money(request.amount_kobo)+" to the account below. Use the exact reference when emailing your proof.";
 document.getElementById("premiumBankDetails").innerHTML="";
 const lines=[["Bank",bank.bank_name],["Account name",bank.account_name],["Account number",bank.account_number]];
 for(const [label,value] of lines){const p=document.createElement("p");const strong=document.createElement("strong");strong.textContent=label+": ";p.append(strong,document.createTextNode(value));document.getElementById("premiumBankDetails").append(p);}
 document.getElementById("premiumReference").textContent=request.reference;
 panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"start"});
}
async function loadHistory(){
 const {data:{session}}=await client.auth.getSession();if(!session)return;
 const {data,error}=await client.functions.invoke("premium-access",{body:{action:"my_requests"}});
 if(error||!data?.requests?.length)return;
 const wrap=document.getElementById("premiumHistory");wrap.replaceChildren();
 for(const r of data.requests){const p=document.createElement("p");const label=r.purchase_type==="membership"?"Smart Start Plus · "+r.item_code.replaceAll("_"," "):"Learning pack · "+r.item_code;p.textContent=label+" · "+money(r.amount_kobo)+" · "+r.status.toUpperCase()+" · "+r.reference;wrap.append(p);}
 document.getElementById("premiumHistoryPanel").hidden=false;
}
const individualPackAge=document.getElementById("individualPackAge");
const purchaseParams=new URLSearchParams(location.search);
const requestedAge=purchaseParams.get("age");
if(individualPackAge&&["2-3","3-4","4-5","5-6","6-7","7-8"].includes(requestedAge))individualPackAge.value=requestedAge;
const packNames={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
function syncIndividualPackChoices(){
 const age=individualPackAge?.value||"2-3",ageLabel=age.replace("-", "–");
 document.querySelectorAll("[data-pack-subject]").forEach(button=>{
  const subject=button.dataset.packSubject;
  button.dataset.code=subject+"_"+age.replace("-","_");
  button.textContent="Get "+packNames[subject]+" · Ages "+ageLabel;
  const label=button.closest(".plan-card")?.querySelector("[data-pack-age-label]");
  if(label)label.textContent="AGES "+ageLabel+" · "+(subject==="bonus"?20:60)+" ACTIVITIES";
 });
}
individualPackAge?.addEventListener("change",syncIndividualPackChoices);
syncIndividualPackChoices();
const requestedPack=purchaseParams.get("pack");
if(["english","maths","reading","bonus"].includes(requestedPack)){
 const chosen=document.querySelector(`[data-pack-subject="${requestedPack}"]`);
 const card=chosen?.closest(".plan-card");
 if(card){card.classList.add("pack-selected");card.setAttribute("aria-label","Selected learning pack");setTimeout(()=>card.scrollIntoView({behavior:"smooth",block:"center"}),250);}
}
document.querySelectorAll("[data-type][data-code]").forEach(button=>button.addEventListener("click",async()=>{
 const original=button.textContent;button.disabled=true;button.textContent="Preparing bank details…";message.textContent="";
 try{
  const {data:{session}}=await client.auth.getSession();
  if(!session){message.textContent="Please log in to your parent account before choosing a paid option.";location.href="account.html?next="+encodeURIComponent("pricing.html"+location.search+location.hash);return;}
  const {data,error}=await client.functions.invoke("premium-access",{body:{action:"create_request",purchase_type:button.dataset.type,item_code:button.dataset.code}});
  if(error||!data?.request){message.textContent=data?.error||error?.message||"We could not prepare your payment request. Please try again.";return;}
  showBank(data);message.textContent=data.reused?"We found your existing payment request. Use the same reference and send your proof of payment.":"Your payment request has been created. Access is pending payment confirmation.";await loadHistory();
 }catch(e){message.textContent="We could not reach the payment service. Please try again.";}
 finally{button.disabled=false;button.textContent=original;}
}));
loadHistory();
