import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase=createClient("https://osowkxxfntwpauajaarc.supabase.co","sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9");
const $=id=>document.getElementById(id),status=$("plusStatus"),content=$("plusContent");
const badgeCatalog=[
 ["first_steps","First Steps","Complete your first learning activity.","🚀","A brilliant beginning!"],
 ["practice_star","Practice Star","Complete five learning activities.","⭐","Practice makes progress!"],
 ["curious_learner","Curious Learner","Complete ten learning activities.","🔎","Curiosity looks good on you!"],
 ["all_round_learner","All-Round Learner","Practise English, Maths and Reading.","🌈","A star across all three subjects!"]
];
const labels={english:"English & Phonics",maths:"Maths",reading:"Reading"};
function row(parent,text){const p=document.createElement("p");p.className="plus-history-row";p.textContent=text;parent.append(p);}
function celebrate(){
 const earned=[...document.querySelectorAll(".plus-badge.earned")];
 const message=$("celebrationMessage");
 if(!earned.length){message.hidden=false;message.textContent="Your badge shelf is waiting. Complete a learning activity to earn your first badge!";return;}
 if(window.smartStartPlaySound)window.smartStartPlaySound("correct");
 if(navigator.vibrate)navigator.vibrate([45,35,70]);
 earned.forEach((card,i)=>{card.classList.remove("celebrate");void card.offsetWidth;setTimeout(()=>card.classList.add("celebrate"),i*110);});
 message.hidden=false;message.textContent=earned.length===1?"Your first badge is a lovely start. Keep going!":"Look at those achievements! Every badge represents learning effort worth celebrating.";
}
$("celebrateBadges")?.addEventListener("click",celebrate);
function showSummary(earnedCount,totalActivities,subjectCount){
 $("plusSummary").replaceChildren();
 [[String(earnedCount)+"/4","badges earned"],[String(totalActivities),"activities recorded"],[String(subjectCount)+"/3","subjects explored"]].forEach(([n,l])=>{const item=document.createElement("div");item.className="plus-summary-stat";const strong=document.createElement("strong");strong.textContent=n;const small=document.createElement("span");small.textContent=l;item.append(strong,small);$("plusSummary").append(item);});
}
function showBadges(earned,records=[]){
 const grid=$("badgeGrid");grid.replaceChildren();
 const activities=records.filter(r=>r.record_type==="activity");
 const subjectSet=new Set(activities.map(r=>r.department).filter(k=>["english","maths","reading"].includes(k)));
 const count=activities.length;
 const progress={
  first_steps:{value:Math.min(count,1),max:1,label:count>=1?"First activity completed":"Complete 1 activity"},
  practice_star:{value:Math.min(count,5),max:5,label:count>=5?"5 activities completed":count+" of 5 activities"},
  curious_learner:{value:Math.min(count,10),max:10,label:count>=10?"10 activities completed":count+" of 10 activities"},
  all_round_learner:{value:subjectSet.size,max:3,label:subjectSet.size===3?"All three subjects explored":subjectSet.size+" of 3 subjects explored"}
 };
 $("badgeIntro").textContent=earned.size+" of 4 badges earned. Locked badges show progress from recorded learning activities.";
 badgeCatalog.forEach(([code,title,description,emoji,cheer])=>{
  const b=earned.get(code),p=progress[code],card=document.createElement("article");card.className="plus-badge "+(b?"earned":"locked");
  const mark=document.createElement("span");mark.className="plus-badge-mark";mark.textContent=emoji;
  const name=document.createElement("strong");name.textContent=title;
  const detail=document.createElement("small");detail.textContent=b?(b.awarded_at?"Earned "+new Date(b.awarded_at).toLocaleDateString():cheer):description;
  const track=document.createElement("div");track.className="plus-progress-track";track.setAttribute("role","progressbar");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(p.max));track.setAttribute("aria-valuenow",String(b?p.max:p.value));track.setAttribute("aria-label",title+" progress");
  const fill=document.createElement("span");fill.style.width=(b?100:Math.round(p.value/p.max*100))+"%";track.append(fill);
  const progressText=document.createElement("small");progressText.className="plus-progress-text";progressText.textContent=b?"Milestone reached":p.label;
  const state=document.createElement("span");state.className="plus-badge-state";state.textContent=b?"BADGE EARNED":"IN PROGRESS";
  card.append(mark,name,detail,track,progressText,state);grid.append(card);
 });
 showSummary(earned.size,count,subjectSet.size);
}
function showDemo(){
 status.hidden=true;content.hidden=false;
 const select=$("plusChild");select.replaceChildren();const option=document.createElement("option");option.textContent="Sample learner · Ages 5–6";select.append(option);select.disabled=true;
 const demoRecords=[...Array(7)].map((_,i)=>({record_type:"activity",department:["english","maths","reading"][i%3],activity_title:"Sample learning activity"}));
 const earned=new Map(badgeCatalog.slice(0,2).map(([code,title,description])=>[code,{badge_code:code,title,description,awarded_at:new Date().toISOString()}]));
 showBadges(earned,demoRecords);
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
 const grid=$("badgeGrid");
 if(badges.error){grid.replaceChildren();row(grid,"Badges could not be loaded. Please refresh.");}
 const records=history.data||[];
 if(!badges.error)showBadges(new Map((badges.data||[]).map(b=>[b.badge_code,b])),records);
 const list=$("historyList");list.replaceChildren();
 if(history.error){row(list,"Learning history could not be loaded.");return;}
 if(!records.length)row(list,"No completed activities have been recorded yet. Complete activities to begin building this learning journey.");
 records.forEach(r=>{const title=r.activity_title||r.skill||"Learning activity",kind=r.record_type==="understanding_check"?"Understanding check":"Completed activity",outcome=r.outcome==="completed_first_try"?"Correct on first try":r.outcome==="completed_after_retry"?"Completed after "+r.attempt_count+" attempts":r.outcome||"Completed";row(list,kind+" · "+(labels[r.department]||r.department||"Learning")+" · "+title+" · "+outcome+" · "+new Date(r.created_at).toLocaleDateString());});
 const totals={english:0,maths:0,reading:0};records.filter(r=>r.record_type==="activity").forEach(r=>{if(r.department in totals)totals[r.department]++;});
 const least=Object.entries(totals).sort((a,b)=>a[1]-b[1])[0];
 $("learningPath").textContent=records.length<5?"Build a steady routine with short activities across English, Maths and Reading. Each completed activity adds to your child's learning record.":totals[least[0]]===0?"Suggested next focus: "+labels[least[0]]+". Try an activity in this subject to build a more balanced foundation.":"Keep building consistency. Recorded activities: "+Object.entries(totals).map(([k,v])=>labels[k]+": "+v).join(" · ")+". A useful next step is "+labels[least[0]]+".";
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
