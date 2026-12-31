(()=>{"use strict";
const file=location.pathname.split("/").pop()||"index.html";
const params=new URLSearchParams(location.search);
const allowed=["2-3","3-4","4-5","5-6","6-7","7-8"];
const validAge=value=>allowed.includes(value)?value:"3-4";
const ageFromPage=()=>validAge(document.querySelector("#ageFilters .age-button.active")?.dataset.age||document.querySelector(".age-picker .age-button.active")?.dataset.age||params.get("age")||"3-4");
const childMode=()=>{try{return !!(params.get("child")&&sessionStorage.getItem("onis_child_session")&&JSON.parse(sessionStorage.getItem("onis_child_profile")||"null")?.id===params.get("child"));}catch{return false;}};
if(childMode())return;
const subjects={"english":{name:"English & Phonics",slug:"english"},"maths":{name:"Maths",slug:"maths"},"reading":{name:"Reading",slug:"reading"}};
const packUrl=(subject,age)=>"pricing.html?age="+encodeURIComponent(validAge(age))+(subject?"&pack="+encodeURIComponent(subject):"")+"#individual-packs";
const plusUrl="pricing.html#plus-plans";
const makeCard=(kind,eyebrow,heading,copy,primaryText,primaryHref,secondaryText="Compare all options",secondaryHref=plusUrl)=>{const section=document.createElement("section");section.className="premium-discovery-card premium-discovery-"+kind;section.setAttribute("aria-label","Parent information about Smart Start Plus");section.innerHTML='<div class="premium-discovery-copy"><span class="premium-discovery-kicker"></span><h2></h2><p></p></div><div class="premium-discovery-actions"><a class="premium-discovery-primary"></a><a class="premium-discovery-secondary"></a></div><small>Free Explorer activities stay available. Paid access is activated after payment is confirmed.</small>';section.querySelector(".premium-discovery-kicker").textContent=eyebrow;section.querySelector("h2").textContent=heading;section.querySelector("p").textContent=copy;const a=section.querySelector(".premium-discovery-primary");a.textContent=primaryText;a.href=primaryHref;const b=section.querySelector(".premium-discovery-secondary");b.textContent=secondaryText;b.href=secondaryHref;return section;};
if(["english.html","maths.html","reading.html"].includes(file)){
 const subject=subjects[file.replace(".html","")],age=ageFromPage(),target=document.querySelector(".library-intro");
 if(target){const card=makeCard("subject","FOR PARENTS · AGE-MATCHED LEARNING","Want a deeper "+subject.name+" collection?","The matching Plus pack includes 60 age-group activities, guided games, teaching prompts and printable practice. Buy this subject on its own for ₦10,000, or compare the family membership.", "Get "+subject.name+" · ₦10,000",packUrl(subject.slug,age),"See Smart Start Plus",plusUrl);target.insertAdjacentElement("afterend",card);
  document.querySelectorAll("#ageFilters [data-age]").forEach(button=>button.addEventListener("click",()=>{const nextAge=validAge(button.dataset.age);const c=target.nextElementSibling;if(c?.classList.contains("premium-discovery-card"))c.querySelector(".premium-discovery-primary").href=packUrl(subject.slug,nextAge);}));
 }
}
if(file==="learning-corner.html"){
 const link=document.querySelector(".plus-corner-plans");
 const update=()=>{if(link)link.href="pricing.html?age="+encodeURIComponent(ageFromPage())+"#individual-packs";};
 update();document.querySelectorAll(".age-picker [data-age]").forEach(button=>button.addEventListener("click",()=>{if(link)link.href="pricing.html?age="+encodeURIComponent(validAge(button.dataset.age))+"#individual-packs";}));
}
if(file==="activity.html"){
 const target=document.querySelector(".activity-help")||document.querySelector(".activity-card");
 if(target){const subject=(params.get("subject")||params.get("sub")||"").toLowerCase();const key=Object.keys(subjects).find(k=>subject.includes(k))||null;const age=ageFromPage();const card=makeCard("activity","A NOTE FOR GROWN-UPS","Keep the learning going beyond this activity.","Explore deeper age-matched collections with guided games, teaching prompts and printable practice. Choose one subject pack or compare the full family membership.",key?"Explore "+subjects[key].name+" pack":"Explore age-matched packs",packUrl(key,age));target.insertAdjacentElement("afterend",card);}
}
if(file==="dashboard.html"){
 const target=document.querySelector(".dashboard-plus-entry");
 if(target){const card=makeCard("dashboard","GROW YOUR CHILD'S LEARNING LIBRARY","Choose the level of support that suits your family.","Smart Start Plus brings the deeper English, Maths and Reading collections together. Prefer one area first? Buy a single age-group pack for ₦10,000.", "Compare Smart Start Plus",plusUrl,"Browse individual packs","pricing.html#individual-packs");target.insertAdjacentElement("afterend",card);}
}
if(file==="booking.html"){
 const target=document.querySelector(".account-heading");
 if(target){const card=makeCard("booking","LEARNING BETWEEN LESSONS","Build practice around your child's tutoring.","Alongside one-to-one support, your child can explore age-matched activities at home. Choose a single subject pack or compare the wider Plus collection.","Browse individual packs","pricing.html#individual-packs","Explore Smart Start Plus",plusUrl);target.insertAdjacentElement("afterend",card);}
}
if(file==="account.html"){
 const target=document.querySelector(".account-help");
 if(target){const card=makeCard("account","A GOOD PLACE TO BEGIN","Start with a free account. Add more when you're ready.","Your parent account keeps child profiles and learning access together. You can stay with free Explorer activities, choose one subject pack, or unlock the wider Plus experience.", "Compare plans and packs", "pricing.html","See what Plus includes","smart-start-plus.html");target.insertAdjacentElement("beforebegin",card);}
}
if(file==="onis-way.html"){
 const target=document.querySelector(".way-example")||document.querySelector(".way-steps");
 if(target){const card=makeCard("method","FROM UNDERSTANDING TO PRACTICE","Ready to put the next skill into action?","Explore age-matched English, Maths and Reading activities. When your child is ready for more guided practice, Plus offers deeper collections and printables.", "Explore free activities","learning-corner.html","See Plus collections",plusUrl);target.insertAdjacentElement("afterend",card);}
}
})();