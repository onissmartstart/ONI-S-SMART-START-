/* Supabase browser client. The publishable key is intended for browser use; database access must remain protected by RLS. */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL="https://osowkxxfntwpauajaarc.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&!SUPABASE_ANON_KEY.includes("YOUR_");
const form=document.getElementById("accountForm"),message=document.getElementById("accountMessage"),submit=document.getElementById("accountSubmit"),forgot=document.getElementById("forgotPassword");
const emailField=document.getElementById("email"),passwordField=document.getElementById("password"),client=configured?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let mode="signup",busy=false;
function accountEmailRedirect(){const next=new URLSearchParams(location.search).get("next");const safeNext=next&&/^pricing\\.html(?:[?#].*)?$/.test(next)?next:null;return "https://onissmartstart.github.io/ONI-S-SMART-START-/account.html"+(safeNext?"?next="+encodeURIComponent(safeNext):"");}
function dashboardDestination(){const params=new URLSearchParams(location.search),tool=params.get("tool"),next=params.get("next"),child=params.get("child");if(next&&/^pricing\.html(?:[?#].*)?$/.test(next))return next;if(next==="learning-profile")return "learning-profile.html"+(child?"?child="+encodeURIComponent(child):"");if(tool==="learning-profile")return "learning-profile.html";return ["progress-record","understanding-check"].includes(tool)?"dashboard.html?tool="+encodeURIComponent(tool)+"#childrenList":"dashboard.html";}
function setMode(next){
 mode=next;
 document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
 document.getElementById("nameLabel").hidden=mode!=="signup";
 document.getElementById("parentName").required=mode==="signup";
 emailField.required=mode!=="reset";
 document.getElementById("passwordLabel").hidden=false;
 passwordField.required=true;
 passwordField.autocomplete=mode==="login"?"current-password":"new-password";
 forgot.hidden=mode!=="login";
 submit.textContent=mode==="login"?"Log in":mode==="reset"?"Save new password":"Create parent account";
}
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{if(!busy){setMode(b.dataset.mode);message.textContent=mode==="login"?"Enter the email address and password used when you created your parent account.":"Create a parent account. Check your email for a confirmation link after signing up.";}}));
forgot.addEventListener("click",async()=>{
 if(busy)return;
 const email=emailField.value.trim().toLowerCase();
 if(!email){message.textContent="Enter your parent email address first.";emailField.focus();return;}
 busy=true;forgot.disabled=true;message.textContent="Requesting a password reset…";
 try{
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:"https://onissmartstart.github.io/ONI-S-SMART-START-/account.html?reset=1"});
  message.textContent=error?"We couldn't send a reset email just now. Please try again later or contact Ms. Oni.":"If an account exists for that email, a password reset link will be sent. Check your inbox and spam folder.";
 }catch(e){message.textContent="We couldn't reach the account service. Please try again later.";}
 finally{busy=false;forgot.disabled=false;}
});
client?.auth.onAuthStateChange((event)=>{
 if(event==="PASSWORD_RECOVERY"){
  setMode("reset");document.querySelectorAll("[data-mode]").forEach(b=>b.classList.remove("active"));
  document.getElementById("nameLabel").hidden=true;emailField.required=false;passwordField.placeholder="Enter your new password";message.textContent="Enter a new password of at least 8 characters.";
 }
});
form.addEventListener("submit",async event=>{
 event.preventDefault();
 if(busy)return;
 if(!configured){message.textContent="Parent accounts are not configured yet. No information has been sent.";return;}
 const email=emailField.value.trim().toLowerCase(),password=passwordField.value;
 if((mode!=="reset"&&!email)||!password){message.textContent="Enter the required information.";return;}
 if(password.length<8){message.textContent="Your password must contain at least 8 characters.";return;}
 busy=true;submit.disabled=true;submit.textContent=mode==="login"?"Checking login…":mode==="reset"?"Saving password…":"Creating account…";message.textContent="Please wait…";
 try{
  let result;
  if(mode==="reset")result=await client.auth.updateUser({password});
  else if(mode==="signup")result=await client.auth.signUp({email,password,options:{data:{parent_name:document.getElementById("parentName").value.trim()},emailRedirectTo:accountEmailRedirect()}});
  else result=await client.auth.signInWithPassword({email,password});
  if(result.error){
   const code=result.error.code||"",detail=(result.error.message||"").toLowerCase();
   if(mode==="login"&&(code==="email_not_confirmed"||detail.includes("email not confirmed"))){
    const resent=await client.auth.resend({type:"signup",email,options:{emailRedirectTo:"https://onissmartstart.github.io/ONI-S-SMART-START-/account.html"}});
    message.textContent=resent.error?"Your email address still needs confirmation. We couldn't resend the confirmation email just now. Please try again shortly.":"Your email address hasn't been confirmed yet. We've requested a fresh confirmation email. Check your inbox and spam folder.";
   }else if(mode==="login"&&(code==="invalid_credentials"||detail.includes("invalid login credentials")))message.textContent="That email and password combination wasn't recognised. Check both and try again, or use Forgot password.";
   else if(mode==="signup"&&(code==="user_already_exists"||detail.includes("already registered")))message.textContent="An account may already exist with this email address. Choose Log in instead.";
   else message.textContent=mode==="reset"?"We couldn't update your password. Request a fresh reset link and try again.":"We couldn't complete that request just now. Please try again. If it keeps happening, contact Ms. Oni.";
   return;
  }
  if(mode==="signup"){
   if(result.data?.user&&Array.isArray(result.data.user.identities)&&result.data.user.identities.length===0){message.textContent="An account already exists with this email address. Please choose Log in or use Forgot password.";return;}
   if(result.data?.session){message.textContent="Your account is ready. Opening your parent dashboard…";setTimeout(()=>location.assign(dashboardDestination()),500);}
   else message.textContent="Your sign-up request was accepted. Check your inbox and spam folder for a confirmation email. If no email arrives, choose Log in or contact Ms. Oni before trying to register again.";
  }else if(mode==="login"){
   if(!result.data?.session){message.textContent="Your login details were accepted, but we couldn't start a session. Please try again.";return;}
   message.textContent="Login successful. Opening your parent dashboard…";setTimeout(()=>location.assign(dashboardDestination()),500);
  }else{
   message.textContent="Your password has been updated. You can now log in with your new password.";
   passwordField.value="";setMode("login");history.replaceState(null,"",location.pathname);
  }
 }catch(e){message.textContent="We couldn't reach the account service just now. Please try again in a moment.";}
 finally{busy=false;submit.disabled=false;submit.textContent=mode==="login"?"Log in":mode==="reset"?"Save new password":"Create parent account";}
});
if(new URLSearchParams(location.search).get("reset")==="1"){setMode("reset");document.querySelectorAll("[data-mode]").forEach(b=>b.classList.remove("active"));document.getElementById("nameLabel").hidden=true;emailField.required=false;passwordField.placeholder="Enter your new password";message.textContent="Enter your new password below. If the link has expired, request a fresh password reset."; }
