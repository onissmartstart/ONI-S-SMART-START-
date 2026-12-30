import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase=createClient("https://osowkxxfntwpauajaarc.supabase.co","sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9");
const $=id=>document.getElementById(id),status=$("plusStatus"),content=$("plusContent");
const badgeCatalog=[
 ["first_steps","First Steps","Completed your first learning activity.","🚀","A brilliant beginning!"],
 ["practice_star","Practice Star","Completed five learning activities.","⭐","Practice makes progress!"],
 ["curious_learner","Curious Learner","Completed ten learning activities.","🔎","Curiosity looks good on you!"],
 ["all_round_learner","All-Round Learner","Practised English, Maths and Reading.","🏆","A star across all three subjects!"]
];
const labels={english:"English & Phonics",maths:"Maths",reading:"Reading"};
function row(parent,text){const p=document.createElement("p");p.className="plus-history-row";p.textContent=text;parent.append(p);}
function celebrate(){
 if(window.smartStartPlaySound)window.smartStartPlaySound("correct");
 if(navigator.vibrate)navigator.vibrate([45,35,70]);
 const cards=[...document.querySelectorAll(".plus-badge.earned")];
 cards.forEach((card,i)=>{card.classList.remove("celebrate");void card.offsetWidth;setTimeout(()=>card.classList.add("celebrate"),i*90);});
}
$("celebrateBadges")?.addEventListener("click",celebrate);
function showBadges(earned){
 const grid=$("badgeGrid");grid.replaceChildren();
 $("badgeIntro").textContent=earned.size+" of "+badgeCatalog.length+" badges earned. Every badge marks real learning effort.";
 badgeCatalog.forEach(([code,title,description,emoji,cheer])=>{
  const b=earned.get(code),card=document.createElement("article");card.className="plus-badge "+(b?"earned":"locked");
  const mark=document.createElement("span");mark.className="plus-badge-mark";mark.textContent=emoji;
  const name=document.createElement("strong");name.textContent=title;
  const detail=document.createElement("small");detail.textContent=b?(b.awarded_at?"Earned "+new Date(b.awarded_at).toLocaleDateString():cheer):description;
  const state=document.createElement("span");state.className="plus-badge-state";state.textContent=b?"BADGE EARNED":"KEEP LEARNING";
  card.append(mark,name,detail,state);grid.append(card);
 });
}
function showDemo(){
 status.hidden=true;content.hidden=false;
 $("plusHeroMode")?.remove();
 const select=$("plusChild");select.replaceChildren();const option=document.createElement("option");option.textContent="Sample learner · Ages 5–6";select.append(option);select.disabled=true;
 const earned=new Map(badgeCatalog.slice(0,3).map(([code,title,description])=>[code,{badge_code:code,title,description,awarded_at:new Date().toISOString()}]));
 showBadges(earned);
 const history=$("historyList");history.replaceChildren();
 ["Completed activity · English & Phonics · Blending sounds · Correct on first try","Completed activity · Maths · Number patterns · Completed after 2 attempts","Understanding check · Reading · Story sequencing · Completed","Completed activity · English & Phonics · Initial sounds · Correct on first try"].forEach(t=>row(history,t));
 $("learningPath").textContent="Sample pathway: build confidence with early reading, practise number patterns, then complete a short comprehension challenge. This is illustrative preview data, not a real child's record.";
 const notice=document.createElement("p");notice.className="plus-preview-notice";notice.textContent="OWNER PREVIEW · Sample data only. No real child records or premium pack lessons are shown here.";content.prepend(notice);
}
async function loadChild(id){
 const [badges,history]=await Promise.all([
  supabase.from("child_badges").select("badge_code,title,description,awarded_at").eq("child_id",id).order("awarded_at",{ascending:false}),
  supabase.from("child_learning_records").select("record_type,department,skill,activity_title,outcome,attempt_count,created_at,evidence").eq("child_id",id).order("created_at",{ascending:false}).limit(100)
 ]);
 const grid=$("badgeGrid");grid.replaceChildren();
 if(badges.error){row(grid,"Badges could not be loaded. Please refresh.");}
 else showBadges(new Map((badges.data||[]).map(b=>[b.badge_code,b])));
 const list=$("historyList");list.replaceChildren();
 if(history.error){row(list,"Learning history could not be loaded.");return;}
 const records=history.data||[];
 if(!records.length)row(list,"No completed activities have been recorded yet. Complete activities while signed in or on a connected learning device.");
 records.forEach(r=>{const title=r.activity_title||r.skill,kind=r.record_type==="understanding_check"?"Understanding check":"Completed activity",outcome=r.outcome==="completed_first_try"?"Correct on first try":r.outcome==="completed_after_retry"?"Completed after "+r.attempt_count+" attempts":r.outcome;row(list,kind+" · "+(labels[r.department]||r.department||"Learning")+" · "+title+" · "+outcome+" · "+new Date(r.created_at).toLocaleDateString());});
 const totals={english:0,maths:0,reading:0};records.filter(r=>r.record_type==="activity").forEach(r=>totals[r.department]=(totals[r.department]||0)+1);
 const least=Object.entries(totals).sort((a,b)=>a[1]-b[1])[0];
 $("learningPath").textContent=records.length<5?"Start with a short, regular practice routine. Complete activities across English, Maths and Reading to build a balanced foundation.":totals[least[0]]===0?"Your next suggested focus is "+labels[least[0]]+". Add a little practice in this area to balance your learning.":"Keep building consistency. Your current activity mix is "+Object.entries(totals).map(([k,v])=>labels[k]+": "+v).join(" · ")+". Try a fresh activity in "+labels[least[0]]+" next.";
}
async function init(){
 if(new URLSearchParams(location.search).get("preview")==="demo"){showDemo();return;}
 const {data:{user}}=await supabase.auth.getUser();
 if(!user){status.textContent="Please sign in to view your family's Smart Start Plus learning history.";const a=document.createElement("a");a.href="account.html";a.className="dashboard-action-link";a.textContent="Parent login";status.append(" ",a);return;}
 const {data:membership,error}=await supabase.from("memberships").select("id").eq("parent_id",user.id).eq("status","active").gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
 if(error||!membership){status.textContent="An active Smart Start Plus membership is needed to open detailed learning history and achievement badges.";const a=document.createElement("a");a.href="pricing.html";a.className="dashboard-action-link";a.textContent="Explore Smart Start Plus";status.append(" ",a);return;}
 const {data:children,error:childError}=await supabase.from("child_profiles").select("id,nickname,age_band").eq("parent_id",user.id).order("created_at");
 if(childError||!children?.length){status.textContent="Add a child profile first, then return here to view learning history.";return;}
 const select=$("plusChild");children.forEach(c=>{const o=document.createElement("option");o.value=c.id;o.textContent=c.nickname+" · Ages "+c.age_band;select.append(o);});
 const requested=new URLSearchParams(location.search).get("child");if(children.some(c=>c.id===requested))select.value=requested;
 status.hidden=true;content.hidden=false;await loadChild(select.value);select.addEventListener("change",()=>loadChild(select.value));
}
init();
