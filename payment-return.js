import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL="https://osowkxxfntwpauajaarc.supabase.co",SUPABASE_ANON_KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const message=document.getElementById("paymentMessage"),link=document.getElementById("dashboardLink");
if(!SUPABASE_URL.startsWith("https://")||SUPABASE_URL.includes("YOUR_")||SUPABASE_ANON_KEY.includes("YOUR_")){message.textContent="Payment confirmation is not live yet because the secure account connection has not been configured.";throw new Error("Supabase is not configured.");}
const supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY),reference=new URLSearchParams(location.search).get("reference");
if(!reference){message.textContent="No payment reference was found. If you completed a payment, please contact ONI'S Smart Start before trying again.";throw new Error("Missing payment reference.");}
const {data:{session}}=await supabase.auth.getSession();
if(!session){message.textContent="Please log in with the parent account used for the payment, then open the payment confirmation link again.";throw new Error("Parent session required.");}
const {data,error}=await supabase.functions.invoke("verify-payment",{body:{reference}});
if(error||!data?.success){message.textContent=data?.error||error?.message||"We could not confirm this payment. Please contact support.";throw new Error("Payment verification failed.");}
message.textContent="Your payment has been verified and premium access is active.";link.hidden=false;