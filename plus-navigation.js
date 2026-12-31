/* The small Smart Start Plus menu shown under the header on collection, play and print pages. */
(()=>{"use strict";
const params=new URLSearchParams(location.search),child=params.get("child"),file=location.pathname.split("/").pop();
const ages=["2-3","3-4","4-5","5-6","6-7","7-8"],ageSelect=document.getElementById("age");
let age=ages.includes(params.get("age"))?params.get("age"):"2-3";
const url=page=>page+"?age="+encodeURIComponent(age)+(child?"&child="+encodeURIComponent(child):"");
const onChildDevice=!!window.SmartStart?.isChildDevice(child);
const pages=[["premium-pack-2-3.html","Collection",""],["play-studio.html","Play"," Studio"],["printables.html","Print"," Studio"]];
const nav=document.createElement("nav");nav.className="plus-journey";nav.setAttribute("aria-label","Smart Start Plus");
const inner=document.createElement("div");inner.className="plus-journey-inner";nav.append(inner);
const links=pages.map(([page,name,more])=>{
 const a=document.createElement("a");a.textContent=name;a.dataset.page=page;
 // Phones show the short name, so every choice fits on one line.
 if(more){const rest=document.createElement("span");rest.textContent=more;a.append(rest);a.setAttribute("aria-label",name+more);}
 if(page===file||(file==="premium-activity-2-3.html"&&page==="premium-pack-2-3.html"))a.setAttribute("aria-current","page");
 inner.append(a);return a;
});
// Choosing another child needs the parent's login, so a child's own device doesn't offer it.
if(!onChildDevice){const a=document.createElement("a");a.className="plus-journey-family";a.href="plus-learning.html";a.textContent="Change child";inner.append(a);}
const back=document.getElementById("backToCollection")||document.getElementById("playStudioBack")||document.getElementById("backLink");
const refresh=()=>{links.forEach(a=>{a.href=url(a.dataset.page);});if(back)back.href=url("premium-pack-2-3.html");};
refresh();
if(ageSelect)ageSelect.addEventListener("change",()=>{
 age=ageSelect.value;const next=new URL(location.href);next.searchParams.set("age",age);history.replaceState(null,"",next);refresh();
});
(document.querySelector(".child-space-return")||document.querySelector(".site-header"))?.insertAdjacentElement("afterend",nav);
})();
