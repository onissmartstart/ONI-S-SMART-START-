/* Supabase browser client. Public anon key is safe only when database RLS is correctly enabled. */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL = "https://osowkxxfntwpauajaarc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const form=document.getElementById("accountForm"),message=document.getElementById("accountMessage");
let mode="signup";
document.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>{
 mode=button.dataset.mode;
 document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b===button));
 document.getElementById("nameLabel").hidden=mode==="login";
 document.getElementById("parentName").required=mode==="signup";
 document.getElementById("password").autocomplete=mode==="login"?"current-password":"new-password";
 document.getElementById("accountSubmit").textContent=mode==="login"?"Log in":"Create parent account";
 message.textContent=mode==="login"?"Log in to your parent account.":"Create a parent account to manage your family's learning.";
}));
form.addEventListener("submit",async event=>{
 event.preventDefault();
 if(!configured){message.textContent="Parent accounts are not live yet. The Supabase project URL and public anon key must be added after the project is created. No information has been sent.";return;}
 const { createClient }=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
 const client=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 const email=document.getElementById("email").value.trim(),password=document.getElementById("password").value;
 message.textContent="Please wait…";
 const result=mode==="signup"?await client.auth.signUp({email,password,options:{data:{parent_name:document.getElementById("parentName").value.trim()},emailRedirectTo:"https://onissmartstart.github.io/ONI-S-SMART-START-/account.html"}}):await client.auth.signInWithPassword({email,password});
 if(result.error){
  if(mode==="login" && (result.error.code==="email_not_confirmed" || result.error.message?.toLowerCase().includes("email not confirmed"))){
   const resent=await client.auth.resend({type:"signup",email,options:{emailRedirectTo:"https://onissmartstart.github.io/ONI-S-SMART-START-/account.html"}});
   message.textContent=resent.error?"Your email is not confirmed. "+resent.error.message:"A fresh confirmation email has been sent. Open the newest email and click its link once.";
   return;
  }
  message.textContent=result.error.message;return;
 }
 message.textContent=mode==="signup"?"Account created. Check your email to confirm your address, then log in.":"You are logged in. Opening your parent dashboard…";
 if(mode==="login")setTimeout(()=>location.href="dashboard.html",700);
});