/* One short, parent-facing note about Plus, shown only when it is useful:
   after a finished activity or learning check, or when a paid game or worksheet is locked. */
(()=>{"use strict";
const file=location.pathname.split("/").pop(),params=new URLSearchParams(location.search),$=id=>document.getElementById(id);
if(window.SmartStart?.isChildDevice(params.get("child")))return;
const ages=["2-3","3-4","4-5","5-6","6-7","7-8"],names={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
function currentAge(){
 const chosen=$("age")?.value||params.get("age");if(ages.includes(chosen))return chosen;
 const match=($("childAge")?.textContent||$("assessmentAge")?.textContent||"").match(/([2-7])\s*[–-]\s*([3-8])/);
 return match?match[1]+"-"+match[2]:"3-4";
}
const packUrl=subject=>"pricing.html?age="+encodeURIComponent(currentAge())+(subject?"&pack="+encodeURIComponent(subject):"")+"#individual-packs";
function card(heading,copy,subject){
 const section=document.createElement("aside");section.className="premium-discovery-card";section.setAttribute("aria-label","For parents: Smart Start Plus");
 const text=document.createElement("div"),title=document.createElement("h2"),body=document.createElement("p"),actions=document.createElement("div");
 title.textContent=heading;body.textContent=copy;text.append(title,body);actions.className="premium-discovery-actions";
 const pack=document.createElement("a");pack.className="button primary";pack.href=packUrl(subject);pack.textContent=subject?"Get "+names[subject]+" · ₦10,000":"See packs for this age";
 const plus=document.createElement("a");plus.className="text-link";plus.href="smart-start-plus.html";plus.textContent="What's in Plus?";
 actions.append(pack,plus);section.append(text,actions);return section;
}
function when(node,options,ready,show){
 if(!node)return;let done=false;
 const check=()=>{if(done||!ready())return;done=true;watcher.disconnect();show();};
 const watcher=new MutationObserver(check);watcher.observe(node,options);check();
}
if(file==="activity.html"){
 const subject=names[params.get("department")]?params.get("department"):null,next=$("nextActivity");
 when(next,{attributes:true,attributeFilter:["hidden"]},()=>!next.hidden,()=>document.querySelector(".activity-card").insertAdjacentElement("afterend",card("Ready for more"+(subject?" "+names[subject]:"")+"?","The Plus collection for this age has 60 activities, guided games and worksheets to print.",subject)));
}
const locked=/not unlocked|isn't unlocked|log in|connect this device|connect it again/i;
if(file==="printables.html")when($("msg"),{subtree:true,childList:true,characterData:true},()=>locked.test($("msg").textContent),()=>$("msg").insertAdjacentElement("afterend",card("These sheets are part of Plus","They open with the matching subject pack or a Smart Start Plus membership.",$("sub")?.value)));
if(file==="play-studio.html"){
 let subject="english";const bySound={alphabet:"english",Bead:"maths",Sorting:"bonus",order:"reading"};
 $("menu")?.addEventListener("click",event=>{const label=event.target.closest("button")?.textContent||"";for(const [word,key] of Object.entries(bySound))if(label.includes(word))subject=key;});
 when($("play"),{subtree:true,childList:true,characterData:true},()=>locked.test($("play").textContent),()=>$("play").insertAdjacentElement("afterend",card("These games are part of Plus","They open with the matching subject pack or a Smart Start Plus membership.",subject)));
}
const after=()=>document.querySelector(".account-card");
const nextStep=()=>after()?.insertAdjacentElement("afterend",card("Practise the next step together","Plus collections match your child's age, with 60 activities in English, Maths and Reading."));
if(file==="learning-profile.html")when($("assessmentFinish"),{attributes:true,attributeFilter:["hidden"]},()=>!$("assessmentFinish").hidden,nextStep);
if(file==="understanding-check.html")when($("checkStatus"),{subtree:true,childList:true,characterData:true},()=>/saved|recorded/i.test($("checkStatus").textContent),nextStep);
})();
