(() => {
 const endpoint="https://osowkxxfntwpauajaarc.supabase.co/functions/v1/child-access",publicKey="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9",tokenKey="onis_child_session";
 const getChildToken=()=>{const value=localStorage.getItem(tokenKey)||getChildToken();if(value)localStorage.setItem(tokenKey,value);sessionStorage.removeItem(tokenKey);return value;};
 async function request(action,password){
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","apikey":publicKey,"x-child-session":sessionStorage.getItem(tokenKey)||""},body:JSON.stringify({action,password})});
  let data={};try{data=await response.json();}catch{}
  if(!response.ok||!data.success)throw new Error(data.error||"We couldn't verify the parent password.");return data;
 }
 function ask(action){return new Promise(resolve=>{
  let dialog=document.getElementById("parentPasswordGate");
  if(!dialog){dialog=document.createElement("div");dialog.id="parentPasswordGate";dialog.className="parent-password-overlay";dialog.innerHTML='<section class="parent-password-card" role="dialog" aria-modal="true" aria-labelledby="parentGateTitle"><span class="eyebrow">Parent permission</span><h2 id="parentGateTitle">Ask your parent to continue</h2><p class="parent-gate-copy">A parent must enter their account password before leaving this learning space or ending its connection.</p><form id="parentGateForm"><label for="parentGatePassword">Parent account password</label><input id="parentGatePassword" type="password" autocomplete="current-password" required><p id="parentGateError" role="alert" aria-live="polite"></p><div class="parent-gate-actions"><button type="button" id="parentGateCancel">Stay here</button><button type="submit" id="parentGateSubmit">Verify parent</button></div></form></section>';document.body.append(dialog);}
  const form=dialog.querySelector("#parentGateForm"),input=dialog.querySelector("#parentGatePassword"),error=dialog.querySelector("#parentGateError"),submit=dialog.querySelector("#parentGateSubmit"),cancel=dialog.querySelector("#parentGateCancel");
  const finish=value=>{dialog.hidden=true;form.onsubmit=null;cancel.onclick=null;resolve(value);};
  input.value="";error.textContent="";submit.textContent=action==="parent_end_session"?"Verify and end session":"Verify parent";dialog.hidden=false;cancel.onclick=()=>finish(false);
  form.onsubmit=async event=>{event.preventDefault();if(submit.disabled)return;submit.disabled=true;cancel.disabled=true;error.textContent="Checking with the parent account…";try{await request(action,input.value);finish(true);}catch(e){error.textContent=e.message||"Password verification failed. Please try again.";input.value="";input.focus();}finally{submit.disabled=false;cancel.disabled=false;}};
  input.focus();
 });}
 window.OniChildGate={ask};
})();