(() => {
 const SS=window.SmartStart,childId=new URLSearchParams(location.search).get("child"),token=SS?.childToken()||"",profile=SS?.childProfile()||null;
 if(!childId||!token||!profile||profile.id!==childId)return;
 const header=document.querySelector(".site-header"),main=document.querySelector("main");if(!header||!main)return;
 const menu=header.querySelector(".menu-toggle"),nav=header.querySelector("nav");if(menu)menu.hidden=true;if(nav)nav.hidden=true;
 const brand=header.querySelector(".brand");if(brand){brand.href="child-mode.html";brand.setAttribute("aria-label","Return to my learning space");}
 document.body.classList.add("child-view");
 const bar=document.createElement("div");bar.className="child-space-return";const link=document.createElement("a");link.href="child-mode.html";link.textContent="← My learning space";bar.append(link);header.insertAdjacentElement("afterend",bar);
 document.addEventListener("click",async event=>{
  const anchor=event.target.closest("a[href]");if(!anchor)return;
  const url=new URL(anchor.href,location.href),file=url.pathname.split("/").pop();
  if(file!=="child-mode.html")return;
  event.preventDefault();event.stopImmediatePropagation();
  location.assign(anchor.href);
 },true);
 SS.invoke("child",{action:"validate"},{as:"child",retry:true}).then(({error})=>{if(error?.status===401){SS.clearChild();location.replace("child-mode.html");}});
})();