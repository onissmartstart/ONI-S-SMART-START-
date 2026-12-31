import {ages,openChild} from "./child-tools.js";
const $=id=>document.getElementById(id),status=$("toolStatus"),content=$("toolContent");
const {el}=window.SmartStart,subjects={english:"English & Phonics",maths:"Maths",reading:"Reading"};
const starts={confident:"Could do it alone",developing:"Needed some help",needs_support:"Needed more teaching",not_yet_observed:"Not seen yet"};
const note=(target,text)=>target.append(el("p",{class:"record-note",text})),total=(number,one,many)=>el("p",{},el("strong",{text:number}),number===1?one:many);
const tries=r=>r.first_try_correct?"Right first time":"Finished after "+r.attempt_count+(r.attempt_count===1?" try":" tries"),same=text=>(text||"").trim().toLowerCase();
const child=await openChild(status);
if(child){
 $("childName").textContent=child.nickname;$("childAge").textContent=ages(child.age_band);content.hidden=false;
 const {data,error}=await window.SmartStart.invoke("family",{action:"learning",child_id:child.id},{as:"parent",retry:true});
 const summary=$("progressSummary"),comparisons=$("progressComparisons"),activities=$("activityRecords");
 if(error){summary.hidden=true;for(const list of [comparisons,activities])note(list,"We couldn't load this just now. Please try again.");}
 else{
  const profiles=data.profiles,done=data.records.filter(r=>r.record_type==="activity");
  summary.append(total(profiles.length,"starting skill noted","starting skills noted"),total(done.length,"activity finished","activities finished"));
  if(!profiles.length)comparisons.append(el("p",{class:"record-note"},"Do the Learning Profile first, and your child's starting point will show here. ",el("a",{href:"learning-profile.html?child="+encodeURIComponent(child.id),text:"Open the Learning Profile"})));
  // Each starting skill, next to how the latest matching activity went.
  profiles.forEach(p=>{
   const match=done.find(r=>same(r.skill)===same(p.skill));
   comparisons.append(el("div",{class:"way-record-row"},el("strong",{text:p.skill}),el("time",{text:subjects[p.department]||p.department}),
    el("div",{class:"then-now"},el("span",{text:starts[p.starting_level]||p.starting_level}),el("div",{},el("i",{"aria-label":"now",role:"img",text:"→"}),el("span",{class:match?"good":"",text:match?tries(match):"Not practised yet"})))));
  });
  if(!done.length)note(activities,"No finished activities yet. They show here as your child completes them.");
  done.forEach(r=>activities.append(el("div",{class:"way-record-row"},el("strong",{text:r.activity_title}),el("time",{text:new Date(r.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}),
   el("span",{text:[subjects[r.department],r.skill!==r.activity_title&&r.skill,tries(r)].filter(Boolean).join(" · ")}))));
 }
}
