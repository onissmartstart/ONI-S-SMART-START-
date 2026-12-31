(()=>{"use strict";
const q=new URLSearchParams(location.search);
const allowed=["2-3","3-4","4-5","5-6","6-7","7-8"];
const ageOptions=allowed.map(v=>({value:v,label:v.replace("-","–")+" years"}));
const ageSelect=document.querySelector("#age");
let age=allowed.includes(q.get("age"))?q.get("age"):(ageSelect&&allowed.includes(ageSelect.value)?ageSelect.value:"2-3");
const child=q.get("child");
const current=location.pathname.split("/").pop();
const pages=[
 ["plus-learning.html","My Plus Learning","family"],
 ["premium-pack-2-3.html","My Collection","collection"],
 ["play-studio.html","Play Studio","play"],
 ["printables.html","Print Studio","print"]
];
const active=current==="premium-activity-2-3.html"?"collection":current==="play-studio.html"?"play":current==="printables.html"?"print":current==="plus-learning.html"?"family":"collection";
const url=(file)=>file+"?age="+encodeURIComponent(age)+(child?"&child="+encodeURIComponent(child):"");
const shell=document.createElement("nav");shell.className="plus-journey";shell.setAttribute("aria-label","Smart Start Plus navigation");
const inner=document.createElement("div");inner.className="plus-journey-inner";
const label=document.createElement("span");label.className="plus-journey-label";label.textContent="Smart Start Plus";
const links=document.createElement("div");links.className="plus-journey-links";
pages.forEach(([file,name,key])=>{const a=document.createElement("a");a.href=key==="family"?"plus-learning.html":url(file);a.textContent=name;if(key===active)a.setAttribute("aria-current","page");links.append(a);});
const ageWrap=document.createElement("label");ageWrap.className="plus-age";ageWrap.append(document.createTextNode("Age group "));
const select=document.createElement("select");select.setAttribute("aria-label","Change child age group");
ageOptions.forEach(o=>{const option=document.createElement("option");option.value=o.value;option.textContent=o.label;select.append(option);});
select.value=age;
select.addEventListener("change",()=>{age=select.value;if(ageSelect)ageSelect.value=age;const destination=active==="play"?"play-studio.html":active==="print"?"printables.html":"premium-pack-2-3.html";location.href=url(destination);});
ageWrap.append(select);if(active==="family")ageWrap.hidden=true;inner.append(label,links,ageWrap);shell.append(inner);
const siteHeader=document.querySelector(".site-header");
const main=document.querySelector("main");
if(siteHeader)siteHeader.insertAdjacentElement("afterend",shell);
else if(main)main.insertAdjacentElement("beforebegin",shell);
else document.body.insertBefore(shell,document.body.firstChild);
if(ageSelect){ageSelect.value=age;ageSelect.addEventListener("change",()=>{age=ageSelect.value;const next=new URL(location.href);next.searchParams.set("age",age);if(child)next.searchParams.set("child",child);history.replaceState(null,"",next);select.value=age;});}
const back=document.getElementById("backToCollection")||document.getElementById("playStudioBack")||document.getElementById("backLink");
if(back)back.href=url("premium-pack-2-3.html");
})();