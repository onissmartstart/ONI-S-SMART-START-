/* The Smart Start Plus tabs under the header: everything together, then activities, games and worksheets on their own. */
(()=>{"use strict";
const SS=window.SmartStart,{child,inTab}=SS.place(),ageSelect=document.getElementById("age"),{el}=SS;
const pages=[["collection","🗂️","Collection",""],["activities","✏️","Activities",""],["play","🎲","Play"," Studio"],["print","🖨️","Print"," Studio"]],now=SS.page==="learn"?"activities":SS.page;
const nav=el("nav",{class:"plus-journey","aria-label":"Smart Start Plus"}),inner=el("div",{class:"plus-journey-inner"});nav.append(inner);
const tab=(icon,name,more)=>{const a=el("a",{"aria-label":name+more},el("i",{"aria-hidden":"true",text:icon}),name);if(more)a.append(el("span",{text:more}));inner.append(a);return a;};
const links=pages.map(([page,icon,name,more])=>{const a=tab(icon,name,more);a.dataset.page=page;if(page===now)a.setAttribute("aria-current","page");return a;});
// Choosing another child needs the parent's login, so a child's own device doesn't offer it.
if(!(inTab&&SS.isChildDevice(child))){const a=tab("👧","child","");a.className="plus-journey-family";a.href="plus-learning";a.setAttribute("aria-label","Change child");a.lastChild.before(el("b",{text:"Change "}));}
/* The age and the subject stay the same from tab to tab. */
function refresh(){
 const params=new URLSearchParams(location.search),keep=new URLSearchParams({age:SS.place().age}),subject=params.get("subject")||params.get("pack");if(["english","maths","reading","bonus"].includes(subject))keep.set("subject",subject);
 links.forEach(a=>{a.href=a.dataset.page+"?"+keep;});const back=document.getElementById("backLink");if(back)back.href="activities?"+keep;
}
window.PlusNav={refresh};refresh();
ageSelect?.addEventListener("change",()=>{const next=new URL(location.href);next.searchParams.set("age",ageSelect.value);history.replaceState(null,"",next);refresh();});
(document.querySelector(".child-space-return")||document.querySelector(".site-header"))?.insertAdjacentElement("afterend",nav);
})();
