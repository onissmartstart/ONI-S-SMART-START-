(() => {
 async function request(action,password){return window.SmartStart.call("child",{action,password},{as:"child"});}
 function ask(action){return new Promise(resolve=>{
  let dialog=document.getElementById("parentPasswordGate");
  if(!dialog){
   const {el}=window.SmartStart;
   dialog=el("div",{id:"parentPasswordGate",class:"parent-password-overlay"},
    el("section",{class:"parent-password-card",role:"dialog","aria-modal":"true","aria-labelledby":"parentGateTitle"},
     el("span",{class:"eyebrow",text:"For grown-ups"}),
     el("h2",{id:"parentGateTitle",text:"Ask your parent to continue"}),
     el("p",{class:"parent-gate-copy",text:"A grown-up types the family's 4-number PIN here before this device leaves the learning space."}),
     el("form",{id:"parentGateForm"},
      el("label",{for:"parentGatePassword",text:"Grown-up PIN"}),
      el("input",{id:"parentGatePassword",type:"password",inputmode:"numeric",pattern:"[0-9]{4}",maxlength:"4",autocomplete:"off",required:true}),
      el("p",{id:"parentGateError",role:"alert"}),
      el("div",{class:"parent-gate-actions"},el("button",{type:"button",id:"parentGateCancel",class:"button",text:"Stay here"}),el("button",{type:"submit",id:"parentGateSubmit",class:"button primary",text:"Continue"})))));
   document.body.append(dialog);
   dialog.addEventListener("keydown",event=>{if(event.key==="Escape")dialog.querySelector("#parentGateCancel").click();});
  }
  const form=dialog.querySelector("#parentGateForm"),input=dialog.querySelector("#parentGatePassword"),error=dialog.querySelector("#parentGateError"),submit=dialog.querySelector("#parentGateSubmit"),cancel=dialog.querySelector("#parentGateCancel");
  const finish=value=>{dialog.hidden=true;form.onsubmit=null;cancel.onclick=null;resolve(value);};
  input.value="";error.textContent="";submit.textContent=action==="parent_end_session"?"End connection":"Continue";dialog.hidden=false;cancel.onclick=()=>finish(false);
  form.onsubmit=async event=>{event.preventDefault();if(submit.disabled)return;submit.disabled=true;cancel.disabled=true;error.textContent="Checking…";try{await request(action,input.value);finish(true);}catch(e){error.textContent=e.message||"We couldn't check that. Please try again.";input.value="";input.focus();}finally{submit.disabled=false;cancel.disabled=false;}};
  input.focus();
 });}
 window.OniChildGate={ask};
})();