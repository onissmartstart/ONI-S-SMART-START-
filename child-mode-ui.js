(() => {
 const params=new URLSearchParams(location.search),childId=params.get("child"),cookieMatch=document.cookie.match(/(?:^|; )onis_child_session=([^;]+)/),token=localStorage.getItem("onis_child_session")||sessionStorage.getItem("onis_child_session")||(cookieMatch?decodeURIComponent(cookieMatch[1]):"");if(token){localStorage.setItem("onis_child_session",token);document.cookie="onis_child_session="+encodeURIComponent(token)+"; Max-Age=2592000; Path=/; SameSite=Lax; Secure";}sessionStorage.removeItem("onis_child_session");let profile=null;
 try{profile=JSON.parse(localStorage.getItem("onis_child_profile")||sessionStorage.getItem("onis_child_profile")||"null");}catch{}
 if(!childId||!token||!profile||profile.id!==childId)return;
 const header=document.querySelector(".site-header"),main=document.querySelector("main");if(!header||!main)return;
 const menu=header.querySelector(".menu-toggle"),nav=header.querySelector("nav");if(menu)menu.hidden=true;if(nav)nav.hidden=true;
 const brand=header.querySelector(".brand");if(brand){brand.href="child-mode.html";brand.setAttribute("aria-label","Return to my learning space");}
 const style=document.createElement("style");
 style.textContent=".child-space-return{max-width:1100px;margin:14px auto 0;padding:0 5%}.child-space-return a{display:inline-flex;align-items:center;gap:8px;padding:10px 15px;border:1px solid #d5e7f5;border-radius:12px;background:#eaf5ff;color:#174b73;font-weight:900;text-decoration:none;font-size:14px}.child-space-return a:hover{background:#dcefff}.site-header nav[hidden],.site-header .menu-toggle[hidden]{display:none!important}.parent-password-overlay{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:20px;background:#102b40a8}.parent-password-overlay[hidden]{display:none!important}.parent-password-card{width:min(100%,430px);padding:25px;border-radius:20px;background:#fff;box-shadow:0 20px 60px #102b4050}.parent-password-card h2{margin:7px 0;color:#173b5b}.parent-gate-copy{color:#61788a;font-size:13px;line-height:1.6}.parent-password-card label{display:block;margin:15px 0 6px;font-size:13px;font-weight:900;color:#173b5b}.parent-password-card input{width:100%;padding:13px;border:1px solid #cbdce8;border-radius:11px;font:15px Nunito,sans-serif}.parent-password-card #parentGateError{min-height:20px;color:#a33d3d;font-size:12px}.parent-gate-actions{display:flex;justify-content:flex-end;gap:9px}.parent-gate-actions button{padding:10px 13px;border:0;border-radius:10px;font:900 12px Nunito,sans-serif;cursor:pointer}.parent-gate-actions button[type=button]{background:#f0f4f7;color:#526879}.parent-gate-actions button[type=submit]{background:#2878b9;color:#fff}";
 document.head.append(style);
 const bar=document.createElement("div");bar.className="child-space-return";const link=document.createElement("a");link.href="child-mode.html";link.textContent="← My learning space";bar.append(link);header.insertAdjacentElement("afterend",bar);
 document.addEventListener("click",async event=>{
  const anchor=event.target.closest("a[href]");if(!anchor)return;
  const url=new URL(anchor.href,location.href),file=url.pathname.split("/").pop();
  if(file!=="child-mode.html")return;
  event.preventDefault();event.stopImmediatePropagation();
  location.assign(anchor.href);
 },true);
 fetch("https://osowkxxfntwpauajaarc.supabase.co/functions/v1/child-access",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9","x-child-session":token},body:JSON.stringify({action:"validate"})}).then(response=>{
  if(response.status===401){localStorage.removeItem("onis_child_session");localStorage.removeItem("onis_child_profile");sessionStorage.removeItem("onis_child_session");sessionStorage.removeItem("onis_child_profile");document.cookie="onis_child_session=; Max-Age=0; Path=/; SameSite=Lax; Secure";location.replace("child-mode.html");}
 }).catch(()=>{});
})();