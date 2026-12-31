(()=>{"use strict";
const file=location.pathname.split("/").pop()||"index.html";
const params=new URLSearchParams(location.search);
const ages=["2-3","3-4","4-5","5-6","6-7","7-8"];
const validAge=v=>ages.includes(v)?v:"3-4";
const ageFromPage=()=>{
 const selected=document.querySelector("#ageFilters .age-button.active")?.dataset.age||document.querySelector(".age-picker .age-button.active")?.dataset.age||document.getElementById("age")?.value||params.get("age");
 if(ages.includes(selected))return selected;
 const label=document.getElementById("childAge")?.textContent||document.getElementById("assessmentAge")?.textContent||"";
 const match=label.match(/([2-7])\s*[–-]\s*([3-8])/);
 return validAge(match?match[1]+"-"+match[2]:"3-4");
};
const childMode=()=>{try{return !!(params.get("child")&&sessionStorage.getItem("onis_child_session")&&JSON.parse(sessionStorage.getItem("onis_child_profile")||"null")?.id===params.get("child"));}catch{return false;}};
if(childMode())return;
const subjects={
 english:{name:"English & Phonics",slug:"english"},
 maths:{name:"Maths",slug:"maths"},
 reading:{name:"Reading",slug:"reading"},
 bonus:{name:"My World",slug:"bonus"}
};
const packUrl=(subject,age)=>"pricing.html?age="+encodeURIComponent(validAge(age))+(subject?"&pack="+encodeURIComponent(subject):"")+"#individual-packs";
const plusUrl="pricing.html#plus-plans";
function makeCard(kind,eyebrow,heading,copy,primaryText,primaryHref,secondaryText="Compare all options",secondaryHref=plusUrl){
 const section=document.createElement("section");
 section.className="premium-discovery-card premium-discovery-"+kind;
 section.setAttribute("aria-label","Parent information about Smart Start Plus");
 const content=document.createElement("div");content.className="premium-discovery-copy";
 const kicker=document.createElement("span");kicker.className="premium-discovery-kicker";kicker.textContent=eyebrow;
 const title=document.createElement("h2");title.textContent=heading;
 const paragraph=document.createElement("p");paragraph.textContent=copy;
 content.append(kicker,title,paragraph);
 const actions=document.createElement("div");actions.className="premium-discovery-actions";
 const primary=document.createElement("a");primary.className="premium-discovery-primary";primary.textContent=primaryText;primary.href=primaryHref;
 const secondary=document.createElement("a");secondary.className="premium-discovery-secondary";secondary.textContent=secondaryText;secondary.href=secondaryHref;
 actions.append(primary,secondary);
 const note=document.createElement("small");note.textContent="Free Explorer activities stay available. Paid access is activated only after payment is confirmed.";
 section.append(content,actions,note);
 return section;
}
function revealAfterSuccess(feedback,card){
 if(!feedback||!card)return;
 card.hidden=true;
 const reveal=()=>{
  const text=(feedback.textContent||"").trim().toLowerCase();
  const color=(feedback.style.color||"").replace(/\s/g,"").toLowerCase();
  const success=color==="#287b52"||color==="rgb(40,123,82)"||/^(correct!|yes!|that's it!|that’s it!|well done|exactly)/.test(text);
  if(success&&!card.dataset.revealed){card.dataset.revealed="true";card.hidden=false;card.classList.add("premium-discovery-revealed");}
 };
 new MutationObserver(reveal).observe(feedback,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["style"]});
 reveal();
}
function watchLockedMessage(node,buildCard){
 if(!node)return;
 let inserted=false;
 const check=()=>{
  if(inserted)return;
  const text=(node.textContent||"").toLowerCase();
  if(!/not unlocked|not released|please sign in|not available for this child|access.*locked|choose the correct child/.test(text))return;
  const card=buildCard();if(!card)return;
  inserted=true;node.insertAdjacentElement("afterend",card);
 };
 new MutationObserver(check).observe(node,{subtree:true,childList:true,characterData:true});
 check();
}
if(["english.html","maths.html","reading.html"].includes(file)){
 const key=file.replace(".html","");
 const subject=subjects[key];
 const practice=document.querySelector("#practiceArea");
 if(subject&&practice){
  const card=makeCard("success","YOU'VE GOT THE IDEA · KEEP GOING","Ready for a bigger challenge in "+subject.name+"?","The matching age-group pack adds 60 activities, three guided games, teaching prompts and printable practice. Get just this subject for ₦10,000, or compare the family membership.","Get "+subject.name+" · ₦10,000",packUrl(key,ageFromPage()),"Compare family Plus",plusUrl);
  practice.insertAdjacentElement("afterend",card);
  document.querySelectorAll("#ageFilters [data-age]").forEach(button=>button.addEventListener("click",()=>{card.querySelector(".premium-discovery-primary").href=packUrl(key,button.dataset.age);}));
  revealAfterSuccess(document.getElementById("practiceFeedback"),card);
 }
}
if(file==="learning-corner.html"){
 const link=document.querySelector(".plus-corner-plans");
 const update=()=>{if(link)link.href=packUrl(null,ageFromPage());};
 update();
 document.querySelectorAll(".age-picker [data-age]").forEach(button=>button.addEventListener("click",()=>{if(link)link.href=packUrl(null,button.dataset.age);}));
}
if(file==="activity.html"){
 const subjectKey=(params.get("department")||params.get("subject")||params.get("sub")||"").toLowerCase();
 const key=Object.keys(subjects).find(k=>subjectKey.includes(k))||null;
 const target=document.querySelector(".activity-help")||document.querySelector(".activity-card");
 if(target){
  const card=makeCard("success","STARTER ACTIVITY COMPLETE","Keep the learning going beyond this challenge.","Explore the age-matched "+(key?subjects[key].name:"learning")+" collection with guided games, teaching prompts and printable practice. Choose one pack or compare the full family membership.",key?"Get "+subjects[key].name+" · ₦10,000":"Browse age-matched packs",packUrl(key,ageFromPage()),"Compare family Plus",plusUrl);
  target.insertAdjacentElement("afterend",card);revealAfterSuccess(document.getElementById("activityFeedback"),card);
 }
}
if(file==="dashboard.html"){
 const target=document.querySelector(".dashboard-plus-entry");
 if(target){
  const card=makeCard("dashboard","GROW YOUR CHILD'S LEARNING LIBRARY","Choose the level of support that suits your family.","Smart Start Plus brings the deeper English, Maths and Reading collections together. Prefer to start with one area? Choose a single age-group pack for ₦10,000.","Compare Smart Start Plus",plusUrl,"Browse individual packs","pricing.html#individual-packs");
  target.insertAdjacentElement("afterend",card);
 }
}
if(file==="booking.html"){
 const target=document.querySelector(".account-heading");
 if(target){
  const card=makeCard("booking","LEARNING BETWEEN LESSONS","Build practice around your child's tutoring.","Alongside one-to-one support, your child can explore age-matched activities at home. Choose a single subject pack or compare the wider Plus collection.","Browse individual packs","pricing.html#individual-packs","Explore Smart Start Plus","smart-start-plus.html");
  target.insertAdjacentElement("afterend",card);
 }
}
if(file==="account.html"){
 const target=document.querySelector(".account-help");
 if(target){
  const card=makeCard("account","A GOOD PLACE TO BEGIN","Start with a free account. Add more when you're ready.","Your parent account keeps child profiles and learning access together. Stay with free Explorer activities, choose one subject pack, or unlock the wider Plus family experience.","Compare plans and packs","pricing.html","See what Plus includes","smart-start-plus.html");
  target.insertAdjacentElement("beforebegin",card);
 }
}
if(file==="onis-way.html"){
 const target=document.querySelector(".way-example")||document.querySelector(".way-steps");
 if(target){
  const card=makeCard("method","FROM UNDERSTANDING TO PRACTICE","Ready to put the next skill into action?","Explore age-matched English, Maths and Reading activities. When your child is ready for more guided practice, Plus offers deeper collections and printables.","Explore free activities","learning-corner.html","See Plus collections",plusUrl);
  target.insertAdjacentElement("afterend",card);
 }
}
if(file==="meet-mrs-oni.html"){
 const target=document.querySelector(".meet-cta");
 if(target){
  const card=makeCard("trust","YOUR CHILD'S NEXT LITTLE STEP","Bring purposeful learning home, too.","Start with the free Learning Corner, then choose deeper age-matched subject packs or Smart Start Plus when your family is ready.","Explore free learning","learning-corner.html","See plans and packs","pricing.html");
  target.insertAdjacentElement("beforebegin",card);
 }
}
if(file==="printables.html"){
 const msg=document.getElementById("msg");
 watchLockedMessage(msg,()=>{
  const subject=document.getElementById("sub")?.value||"english";
  const name=subjects[subject]?.name||"learning";
  return makeCard("locked","PRINT STUDIO ACCESS","Want to open these printable resources?","This collection is included with the matching Smart Start Plus learning pack. Choose the age group and subject you need; a single pack is ₦10,000.","Get "+name+" pack · ₦10,000",packUrl(subject,ageFromPage()),"Compare family Plus",plusUrl);
 });
}
if(file==="play-studio.html"){
 const play=document.getElementById("play"),menu=document.getElementById("menu");
 let gameSubject="english";
 const gameMap={"🔤 Movable alphabet":"english","🔵 Bead counting":"maths","🧺 Sorting trays":"bonus","🪜 Put in order":"reading"};
 menu?.addEventListener("click",event=>{const button=event.target.closest("button");if(button&&gameMap[button.textContent.trim()])gameSubject=gameMap[button.textContent.trim()];});
 watchLockedMessage(play,()=>{
  const name=subjects[gameSubject]?.name||"learning";
  return makeCard("locked","PLAY STUDIO ACCESS","Unlock more hands-on learning.","This Montessori-inspired game belongs to the age-matched learning pack. Choose just the relevant pack for ₦10,000, or compare family Plus.","Get "+name+" · ₦10,000",packUrl(gameSubject,ageFromPage()),"Compare family Plus",plusUrl);
 });
}

if(file==="learning-profile.html"){
 const finish=document.getElementById("assessmentFinish");
 if(finish){
  const card=makeCard("method","YOU'VE FOUND THE STARTING POINT","Turn what you've noticed into purposeful practice.","Use your child's starting profile to choose age-matched learning. Start with one subject pack or compare the wider family membership.","Browse packs for this age",packUrl(null,ageFromPage()),"Explore Smart Start Plus",plusUrl);
  finish.insertAdjacentElement("afterend",card);card.hidden=true;
  const reveal=()=>{if(!finish.hidden){card.hidden=false;card.classList.add("premium-discovery-revealed");}};
  new MutationObserver(reveal).observe(finish,{attributes:true,attributeFilter:["hidden"]});reveal();
 }
}
if(file==="progress-record.html"){
 const content=document.getElementById("toolContent"),target=document.querySelector(".account-card");
 if(content&&target){
  const card=makeCard("method","FROM PROGRESS TO THE NEXT STEP","Ready to build on these learning wins?","Choose an age-matched English, Maths or Reading pack for more guided practice, games and printable resources. Or compare the full family Plus membership.","Browse age-matched packs",packUrl(null,ageFromPage()),"Compare family Plus",plusUrl);
  target.insertAdjacentElement("afterend",card);card.hidden=true;
  const reveal=()=>{if(!content.hidden){card.hidden=false;card.classList.add("premium-discovery-revealed");}};
  new MutationObserver(reveal).observe(content,{attributes:true,attributeFilter:["hidden"]});reveal();
 }
}
if(file==="understanding-check.html"){
 const status=document.getElementById("checkStatus"),content=document.getElementById("toolContent"),target=document.querySelector(".account-card");
 if(status&&content&&target){
  const card=makeCard("method","YOU'VE CHECKED UNDERSTANDING","Now give that skill room to grow.","Once you've spotted what your child can apply independently and where support is still needed, choose age-matched practice to work on the next step.","Browse age-matched packs",packUrl(null,ageFromPage()),"Explore Smart Start Plus",plusUrl);
  target.insertAdjacentElement("afterend",card);card.hidden=true;
  const reveal=()=>{const message=(status.textContent||"").toLowerCase();if(/saved|recorded|successfully/.test(message)&&!card.dataset.revealed){card.dataset.revealed="true";card.hidden=false;card.classList.add("premium-discovery-revealed");}};
  new MutationObserver(reveal).observe(status,{subtree:true,childList:true,characterData:true});reveal();
 }
}
})();