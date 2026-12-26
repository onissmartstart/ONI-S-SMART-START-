import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const URL="https://osowkxxfntwpauajaarc.supabase.co",KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const client=createClient(URL,KEY),message=document.getElementById("pricingMessage");
document.querySelectorAll("[data-plan]").forEach(button=>button.addEventListener("click",async()=>{
 button.disabled=true;const original=button.textContent;button.textContent="Checking account…";message.textContent="";
 const {data:{session}}=await client.auth.getSession();
 if(!session){message.textContent="Please log in to your parent account before choosing a paid plan.";button.disabled=false;button.textContent=original;location.href="account.html";return;}
 button.textContent="Preparing secure checkout…";
 const {data,error}=await client.functions.invoke("create-checkout",{body:{plan_code:button.dataset.plan}});
 if(error||!data?.authorization_url){message.textContent=data?.error||error?.message||"Checkout is not ready yet. Please try again later.";button.disabled=false;button.textContent=original;return;}
 location.href=data.authorization_url;
}));
