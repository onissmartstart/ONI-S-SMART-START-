/* Parent login, new accounts and forgotten passwords.
   The password never leaves this page. This device turns it into a "proof" with a deliberately slow scramble that every
   browser has built in, and only the proof is sent. Creating an account and choosing a new password both use a code sent by email. */
const SS=window.SmartStart,$=id=>document.getElementById(id);
const form=$("loginForm"),message=$("accountMessage"),submit=$("loginSubmit"),email=$("email"),password=$("password"),code=$("emailCode"),parentName=$("parentName");
/* After login, only ever go to one of this site's own family pages. Anything else in the link is ignored. */
const FAMILY_PAGES=/^(pricing|booking|dashboard|plus-learning|plus-progress|collection|activities|play|print|learn|learning-profile|progress-record|understanding-check)(\?[\w=&%.\-]*)?(#[\w-]*)?$/;
const params=new URLSearchParams(location.search),asked=params.get("next")||"",next=FAMILY_PAGES.test(asked)?asked:"";
const LEAST=10,ROUNDS=600000;
const bytes=text=>new TextEncoder().encode(text),hex=buffer=>Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,"0")).join("");
const typedEmail=()=>email.value.trim().toLowerCase();

async function prove(address,secret){
 if(!window.crypto?.subtle)throw new Error("This browser is too old to log in safely. Please update it or try another one.");
 const key=await crypto.subtle.importKey("raw",bytes(secret.normalize("NFKC")),"PBKDF2",false,["deriveBits"]);
 return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:bytes("onis-smart-start:"+address),iterations:ROUNDS},key,256));
}
/* Returns what's wrong with a new password, or nothing. */
function weakness(secret,address){
 const letters=secret.toLowerCase().replace(/[^a-z]/g,""),plain=secret.toLowerCase().replace(/[^a-z0-9]/g,"");
 if(secret.length<LEAST)return "Use at least "+LEAST+" characters. Three random words work well.";
 if(new Set(plain).size<5||/^(?:0?1234567890?|9876543210?)\d*$/.test(plain)||/^(?:password|passw|qwerty(?:uiop)?|abc(?:defghij?k?)?|welcome|iloveyou|letmein|admin|onis?smartstart|smartstart|jesus(?:christ)?|nigeria)?$/.test(letters)&&plain.length<16)return "That password is too easy to guess. Try three random words.";
 if(plain===address.replace(/[^a-z0-9]/g,"")||plain===address.split("@")[0].replace(/[^a-z0-9]/g,""))return "Please don't use your email address as your password.";
 return "";
}

/* One form, four looks. "code" comes after "join" or "forgot", once the email is on its way. */
let mode="login",from="",ticket="",proof=null,busy=false;
const looks={
 login:{button:"Log in",show:["emailField","passwordField"]},
 join:{button:"Create account",show:["nameField","emailField","passwordField","passwordHint"]},
 forgot:{button:"Email me a code",show:["forgotIntro","emailField"]},
 code:{show:["codeField"]}
};
function look(which){
 if(which==="code")from=mode;else{ticket="";proof=null;}
 mode=which;
 const show=new Set(looks[mode].show);if(mode==="code"&&from==="forgot"){show.add("passwordField");show.add("passwordHint");}
 for(const id of ["forgotIntro","nameField","emailField","codeField","passwordField","passwordHint"])$(id).hidden=!show.has(id);
 parentName.required=show.has("nameField");email.required=show.has("emailField");code.required=show.has("codeField");password.required=show.has("passwordField");
 password.autocomplete=mode==="login"?"current-password":"new-password";$("passwordLabel").textContent=mode==="code"?"New password":"Password";
 submit.textContent=looks[mode].button||(from==="join"?"Finish and open my account":"Save and log in");
 $("loginTabs").hidden=mode==="code"||mode==="forgot";$("forgotPassword").hidden=mode!=="login";$("newCode").hidden=mode!=="code";$("backToLogin").hidden=mode!=="code"&&mode!=="forgot";
 for(const tab of $("loginTabs").children)tab.setAttribute("aria-pressed",String(tab.dataset.mode===mode));
}
const say=(text,field)=>{message.textContent=text;if(field)field.focus();};

async function sendCode(){
 const address=typedEmail();code.value="";
 const sent=await SS.call("login",{action:"send_code",email:address});ticket=sent.ticket;
 if(mode!=="code"){if(mode==="forgot")password.value="";look("code");}
 $("codeSent").textContent="We've emailed an 8-number code to "+address+". It can take a minute, and it may be in your spam folder.";
 say("");code.focus();
}
async function enter(address,secret){
 const mine=await prove(address,secret);
 try{return await SS.call("login",{action:"login",email:address,proof:mine});}
 catch(error){
  const salt=error.data?.old_salt;
  if(error.status!==401||!/^\$2[aby]\$10\$[./A-Za-z0-9]{22}$/.test(salt||""))throw error;
  // It may be a password from the old website. Check it the old way, once, and the server keeps the new way from then on.
  const {scramble}=await import("./old-login.js?v=20261231");
  return SS.call("login",{action:"login",email:address,proof:mine,old_proof:hex(await crypto.subtle.digest("SHA-256",bytes(scramble(secret,salt))))});
 }
}
function open(result){
 SS.saveLogin(result);say("You're in. Opening your page…");
 location.replace(next||(result.user.owner?"admin":"dashboard"));
}

form.addEventListener("submit",async event=>{
 event.preventDefault();if(busy)return;
 const address=typedEmail(),secret=password.value;
 if(mode!=="code"&&(!address||!email.checkValidity()))return say("Enter your email address, like name@example.com.",email);
 if(mode==="join"&&!parentName.value.trim())return say("Enter your name.",parentName);
 if(mode==="login"&&!secret)return say("Enter your password.",password);
 if(mode==="code"&&code.value.replace(/\D/g,"").length!==8)return say("Enter the 8 numbers from the email.",code);
 if(mode==="join"||(mode==="code"&&from==="forgot")){const problem=weakness(secret,address);if(problem)return say(problem,password);}
 busy=true;submit.disabled=true;form.setAttribute("aria-busy","true");let done=false;
 say({login:"Logging you in…",join:"Sending your code…",forgot:"Sending your code…",code:"Checking your code…"}[mode]);
 try{
  if(mode==="login"){open(await enter(address,secret));done=true;}
  else if(mode==="code"){
   // For a new account this was already worked out while the email was on its way.
   proof=from==="join"&&proof||prove(address,secret);
   open(await SS.call("login",{action:"set_password",ticket,code:code.value,proof:await proof,name:from==="join"?parentName.value.trim():""}));done=true;
  }else{
   if(mode==="join"){proof=prove(address,secret);proof.catch(()=>{});}
   await sendCode();
  }
 }catch(error){say(error.message||"Something went wrong. Please try again.",mode==="login"?password:mode==="code"?code:email);}
 // Once logged in, stay busy until the next page opens.
 if(!done){busy=false;submit.disabled=false;form.removeAttribute("aria-busy");}
});
$("newCode").addEventListener("click",async()=>{
 if(busy)return;busy=true;$("newCode").disabled=true;say("Sending a new code…");
 try{await sendCode();say("We've sent a new code. The old one still works until it runs out.");}catch(error){say(error.message);}
 busy=false;$("newCode").disabled=false;
});
for(const tab of $("loginTabs").children)tab.addEventListener("click",()=>{if(!busy){look(tab.dataset.mode);say("");}});
$("forgotPassword").addEventListener("click",()=>{if(!busy){look("forgot");say("",email);}});
$("backToLogin").addEventListener("click",()=>{if(!busy){look("login");say("",email);}});
$("showPassword").addEventListener("click",()=>{const shown=password.type==="password";password.type=shown?"text":"password";$("showPassword").textContent=shown?"Hide":"Show";$("showPassword").setAttribute("aria-label",shown?"Hide password":"Show password");});
// Coming back with the browser's Back button can restore this page mid-login, so make it usable again.
window.addEventListener("pageshow",event=>{if(event.persisted){busy=false;submit.disabled=false;form.removeAttribute("aria-busy");say("");}});

const already=SS.login();
look({signup:"join",forgot:"forgot"}[params.get("mode")]||"login");
if(already){
 if(mode==="forgot")email.value=already.user.email;
 else message.append("You're already logged in as "+already.user.email+". ",SS.el("a",{class:"text-link",href:next||"dashboard",text:"Open your family dashboard"}));
}
form.hidden=false;
