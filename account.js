/* Supabase browser client. The publishable key is intended for browser use; database access must remain protected by RLS. */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL = "https://osowkxxfntwpauajaarc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const form=document.getElementById("accountForm"),message=document.getElementById("accountMessage");
const submit=document.getElementById("accountSubmit");
let mode="signup",busy=false;
document.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>{
 if(busy)return;
 mode=button.dataset.mode;
 document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b===button));
 document.getElementById("nameLabel").hidden=mode==="login";
 document.getElementById("parentName").required=mode==="signup";
 document.getElementById("password").autocomplete=mode==="login"?"current-password":"new-password";
 submit.textContent=mode==="login"?"Log in":"Create parent account";
 message.textContent=mode==="login"?"Enter the email address and password used when you created your parent account.":"Create a parent account. If email confirmation is required, we'll tell you what to do next.";
}));
form.addEventListener("submit",async event=>{
 event.preventDefault();
 if(busy)return;
 if(!configured){message.textContent="Parent accounts are not configured yet. No information has been sent.";return;}
 const email=document.getElementById("email").value.trim().toLowerCase();
 const password=document.getElementById("password").value;
 if(!email||!password){message.textContent="Enter your email address and password.";return;}
 busy=true;submit.disabled=true;submit.textContent=mode==="login"?"Checking login…":"Creating account…";
 message.textContent="Please wait…";
 try{
  const client=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  const result=mode==="signup"
   ? await client.auth.signUp({email,password,options:{data:{parent_name:document.getElementById("parentName").value.trim()},emailRedirectTo:"https://onissmartstart.github.io/ONI-S-SMART-START-/account.html"}})
   : await client.auth.signInWithPassword({email,password});
  if(result.error){
   const code=result.error.code||"";
   const detail=(result.error.message||"").toLowerCase();
   if(mode==="login"&&(code==="email_not_confirmed"||detail.includes("email not confirmed"))){
    const resent=await client.auth.resend({type:"signup",email,options:{emailRedirectTo:"https://onissmartstart.github.io/ONI-S-SMART-START-/account.html"}});
    message.textContent=resent.error?"Your email address still needs confirmation. We couldn't resend the confirmation email just now. Please try again shortly.":"Your email address hasn't been confirmed yet. We've sent a fresh confirmation email. Open the newest email and follow its link.";
   }else if(mode==="login"&&(code==="invalid_credentials"||detail.includes("invalid login credentials"))){
    message.textContent="That email and password combination wasn't recognised. Check the email address and password, then try again. If you just created the account, check whether you need to confirm your email first.";
   }else if(mode==="signup"&&(code==="user_already_exists"||detail.includes("already registered"))){
    message.textContent="An account may already exist with this email address. Choose Log in instead.";
   }else{
    message.textContent="We couldn't complete that request just now. Please check your connection and try again. If it keeps happening, contact Ms. Oni.";
   }
   return;
  }
  if(mode==="signup"){
   // Supabase may return a successful-looking response with no identities when
   // the email already belongs to an account and email confirmation is enabled.
   if(result.data?.user && Array.isArray(result.data.user.identities) && result.data.user.identities.length===0){
    message.textContent="An account already exists with this email address. Please choose Log in. If you cannot remember the password, use the password reset option.";
    return;
   }
   if(result.data?.session){message.textContent="Your account is ready. Opening your parent dashboard…";setTimeout(()=>location.assign("dashboard.html"),500);}
   else message.textContent="Your sign-up request was accepted. Check your inbox and spam folder for a confirmation email. If no email arrives, choose Log in or contact Ms. Oni before trying to register again.";
  }else{
   if(!result.data?.session){message.textContent="Your login details were accepted, but we couldn't start a session. Please try again.";return;}
   message.textContent="Login successful. Opening your parent dashboard…";
   setTimeout(()=>location.assign("dashboard.html"),500);
  }
 }catch(error){
  message.textContent="We couldn't reach the account service just now. Please try again in a moment.";
 }finally{
  busy=false;submit.disabled=false;submit.textContent=mode==="login"?"Log in":"Create parent account";
 }
});