(async function(){
const path = location.pathname.toLowerCase();
const department = path.includes("maths") ? "maths" : path.includes("reading") ? "reading" : "english";
const labels = {english:"English & Phonics",maths:"Maths",reading:"Reading"};
const requestedAge = new URLSearchParams(location.search).get("age");
const selectedChild = new URLSearchParams(location.search).get("child");
const SUPABASE_URL="https://osowkxxfntwpauajaarc.supabase.co",SUPABASE_ANON_KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const supabaseReady=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&!SUPABASE_ANON_KEY.includes("YOUR_");
let supabase=null;
if(supabaseReady){try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);}catch(error){console.warn("Optional progress sync is unavailable; activities will still work.",error);}}
if(selectedChild&&supabase&&!sessionStorage.getItem("onis_child_session")){
 const {data:{user}}=await supabase.auth.getUser();
 if(user){
  const {data:child}=await supabase.from("child_profiles").select("id,parent_id").eq("id",selectedChild).eq("parent_id",user.id).maybeSingle();
  if(child){
   const {data:membership}=await supabase.from("memberships").select("id").eq("parent_id",user.id).eq("status","active").gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
   if(!membership){
    const {data:primary}=await supabase.from("child_profiles").select("id").eq("parent_id",user.id).order("created_at",{ascending:true}).limit(1).maybeSingle();
    if(primary&&primary.id!==selectedChild){location.replace("pricing.html?notice=plus-required");return;}
   }
  }
 }
}
let age = ["2-3","3-4","4-5","5-6","6-7","7-8"].includes(requestedAge) ? requestedAge : "3-4", selectedQuestions = [], position = 0, stars = 0, answered = new Set(), activityMode="quiz",attempts=0;
const $ = id => document.getElementById(id);
const topicGrid = $("topicGrid"), panel = $("practiceArea");
function topicsForAge(){return window.LIBRARY_DATA[department][age];}
function familyFor(topic){
 const maps={
 english:[["Phonics and sounds",/sound|letter|blending|digraph|vowel|rhym|beginning/i],["Vocabulary and communication",/vocabulary|listening|speaking/i],["Grammar and sentence building",/noun|verb|adjective|adverb|pronoun|conjunction|sentence/i],["Spelling and punctuation",/spelling|punctuation|comma|writing/i],["Early writing skills",/pre-writing/i]],
 maths:[["Numbers and place value",/count|number|sequence|comparing|bond|place value|odd|even/i],["Number operations",/addition|subtraction|multiplication|division|word problem/i],["Shapes and geometry",/shape|geometry|perimeter/i],["Measurement and everyday maths",/measurement|money|time|data/i],["Patterns and sorting",/pattern|sorting/i]],
 reading:[["Books and early reading",/book handling|picture|naming|listening|simple sentences/i],["Understanding what you read",/retrieval|finding details|main idea|comprehension|fact and opinion/i],["Thinking beyond the text",/inference|prediction|cause and effect/i],["Vocabulary and story skills",/vocabulary|sequencing|story/i]]
 };
 return (maps[department]||[]).find(([name,pattern])=>pattern.test(topic))?.[0]||"More practice";
}
function renderTopics(){
 const topics=topicsForAge(); $("activityCount").textContent=topics.length;
 topicGrid.replaceChildren();
 const grouped=new Map();
 topics.forEach((item,index)=>{const family=familyFor(item[0]);if(!grouped.has(family))grouped.set(family,[]);grouped.get(family).push({item,index});});
 grouped.forEach((items,family)=>{
  const section=document.createElement("section");section.className="topic-family";
  const heading=document.createElement("h3");heading.className="topic-family-heading";heading.textContent=family+" · "+items.length+" activities";
  const cards=document.createElement("div");cards.className="topic-family-grid";section.append(heading,cards);
  items.forEach(({item,index})=>{
   const card=document.createElement("article");card.className="topic-card";
   const meta=document.createElement("div");meta.className="topic-meta";meta.textContent="Activity "+(index+1);
   const h=document.createElement("h3");h.textContent=item[0];
   const p=document.createElement("p");p.textContent=item[1];
   const btn=document.createElement("a");btn.className="topic-start";btn.textContent="Start activity →";btn.href="activity.html?department="+encodeURIComponent(department)+"&age="+encodeURIComponent(age)+"&activity="+index+(selectedChild?"&child="+encodeURIComponent(selectedChild):"");btn.setAttribute("aria-label","Open "+item[0]+" activity for ages "+age);
   card.append(meta,h,p,btn);cards.append(card);
  });
  topicGrid.append(section);
 });
}
function start(index){selectedQuestions=topicsForAge();position=index;attempts=0;activityMode="quiz";document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===activityMode));renderQuestion();panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"start"});}
function showBadgeCelebration(badges){
 const old=document.getElementById("smartStartBadgeCelebration");if(old)old.remove();
 const styleId="smartStartBadgeCelebrationStyle";
 if(!document.getElementById(styleId)){const style=document.createElement("style");style.id=styleId;style.textContent=`
 #smartStartBadgeCelebration{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:#142b49b8;backdrop-filter:blur(5px)}
 #smartStartBadgeCelebration .ss-celebration-card{position:relative;width:min(440px,100%);padding:30px 24px;border-radius:26px;text-align:center;background:linear-gradient(160deg,#fff,#fff8e8);box-shadow:0 22px 70px #071a3380;animation:ssBadgeIn .45s cubic-bezier(.2,.8,.2,1)}
 #smartStartBadgeCelebration .ss-mascot{font-size:58px;line-height:1.2}
 #smartStartBadgeCelebration h2{margin:10px 0;color:#173f68;font-size:27px}
 #smartStartBadgeCelebration p{color:#536b80;line-height:1.55}
 #smartStartBadgeCelebration .ss-earned-badge{display:inline-grid;place-items:center;min-width:180px;margin:12px auto;padding:16px 22px;border:2px solid #efcb62;border-radius:20px;background:#fff0bd;color:#684c0a;font-weight:900}
 #smartStartBadgeCelebration .ss-earned-badge span{font-size:40px}
 #smartStartBadgeCelebration button{border:0;border-radius:999px;padding:12px 24px;background:#245b91;color:#fff;font-weight:900;cursor:pointer}
 @keyframes ssBadgeIn{from{opacity:0;transform:translateY(20px) scale(.92)}to{opacity:1;transform:translateY(0) scale(1)}}
 @media(prefers-reduced-motion:reduce){#smartStartBadgeCelebration .ss-celebration-card{animation:none}}
 `;document.head.append(style);}
 const overlay=document.createElement("div");overlay.id="smartStartBadgeCelebration";overlay.setAttribute("role","presentation");
 const card=document.createElement("section");card.className="ss-celebration-card";card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-labelledby","ssBadgeTitle");
 const mascot=document.createElement("div");mascot.className="ss-mascot";mascot.textContent="🦉";
 const heading=document.createElement("h2");heading.id="ssBadgeTitle";heading.textContent=badges.length>1?"You earned new badges!":"You earned a badge!";
 const intro=document.createElement("p");intro.textContent="Your effort paid off. Keep that curious mind growing!";
 card.append(mascot,heading,intro);
 const icons={first_steps:"🚀",practice_star:"⭐",curious_learner:"🔎",all_round_learner:"🌈"};
 badges.forEach(b=>{const item=document.createElement("div");item.className="ss-earned-badge";const icon=document.createElement("span");icon.textContent=icons[b.badge_code]||"🏅";const name=document.createElement("div");name.textContent=b.title||"Achievement unlocked";item.append(icon,name);card.append(item);});
 const close=document.createElement("button");close.type="button";close.textContent="Back to learning";close.addEventListener("click",()=>{overlay.remove();$("practiceFeedback").focus?.();});
 card.append(close);overlay.append(card);overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove();});document.body.append(overlay);close.focus();
 if(window.smartStartPlaySound)window.smartStartPlaySound("correct");if(navigator.vibrate)navigator.vibrate([50,35,90]);
}
function markCorrect(item,mode,options){
 const key=age+'|'+department+'|'+position+'|'+mode;
 $('practiceFeedback').textContent='Correct! '+(item[4]||'Well done. Keep going!');$('practiceFeedback').style.color='#287b52';
 if(!answered.has(key)){
  answered.add(key);stars++;
  if(selectedChild&&supabase){
   const childToken=sessionStorage.getItem('onis_child_session');
   const payload={action:'progress',child_id:selectedChild,department,activity_key:key,skill:item[0],activity_title:item[0],attempt_count:attempts+1,first_try_correct:attempts===0};
   const save=childToken?fetch(SUPABASE_URL+'/functions/v1/child-access',{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_ANON_KEY,'x-child-session':childToken},body:JSON.stringify(payload)}).then(async response=>({data:await response.json(),error:!response.ok})):supabase.functions.invoke('child-access',{body:payload});
   Promise.resolve(save).then(({data,error})=>{if(error){console.warn('Progress could not be saved.');return;}if(data&&data.new_badges&&data.new_badges.length){$('practiceFeedback').textContent+=' New badge earned: '+data.new_badges.map(x=>x.title).join(', ')+'!';showBadgeCelebration(data.new_badges);}}).catch(()=>console.warn('Progress could not be saved.'));
  }
 }
 $('practiceScore').textContent='Stars earned: '+stars;$('nextQuestion').hidden=false;
 options.querySelectorAll('button').forEach(x=>x.disabled=true);
}
function renderQuestion(){
 const item=selectedQuestions[position]; $("practiceTopic").textContent=labels[department]+" · "+item[0];$("practiceTitle").textContent=activityMode==="quiz"?"Quick quiz":activityMode==="fill"?"Fill in the gap":"Match the answer";$("practiceFeedback").textContent="";$("nextQuestion").hidden=true;
 const prompt=$("practiceQuestion"),options=$("practiceOptions");options.replaceChildren();
 const passage=$("readingPassage");
 if(passage){passage.hidden=!item[5];passage.textContent=item[5]||"";}
 if(activityMode==="fill"){
  prompt.textContent=item[1]+" (Type the answer below.)";
  const input=document.createElement("input");input.className="gap-answer";input.type="text";input.placeholder="Your answer";input.setAttribute("aria-label","Type your answer");
  const check=document.createElement("button");check.className="option-button";check.textContent="Check answer";check.type="button";
  check.addEventListener("click",()=>{if(input.value.trim().toLowerCase()===String(item[2][item[3]]).trim().toLowerCase()){markCorrect(item,activityMode,options);input.disabled=true;check.disabled=true;}else{attempts++;$("practiceFeedback").textContent="Not quite. Try again, or look carefully at the question.";$("practiceFeedback").style.color="#b76532";}});
  input.addEventListener("keydown",e=>{if(e.key==="Enter")check.click();});options.append(input,check);return;
 }
 if(activityMode==="match"){
  prompt.textContent="Read the question, then choose the answer that matches it: "+item[1];
  item[2].forEach((value,i)=>{const b=document.createElement("button");b.className="option-button match-option";b.type="button";b.textContent="Match: "+value;b.addEventListener("click",()=>{if(i===item[3])markCorrect(item,activityMode,options);else{attempts++;$("practiceFeedback").textContent="That pair doesn't match yet. Try another answer.";$("practiceFeedback").style.color="#b76532";}});options.append(b);});return;
 }
 prompt.textContent=item[1];
 item[2].forEach((value,i)=>{const b=document.createElement("button");b.className="option-button";b.type="button";b.textContent=value;b.addEventListener("click",()=>{if(i===item[3])markCorrect(item,activityMode,options);else{attempts++;$("practiceFeedback").textContent="Good try. Have another look and try again.";$("practiceFeedback").style.color="#b76532";}});options.append(b);});
}
document.querySelectorAll("[data-age]").forEach(btn=>{btn.setAttribute("aria-pressed",String(btn.dataset.age===age));btn.addEventListener("click",()=>{age=btn.dataset.age;document.querySelectorAll("[data-age]").forEach(x=>{const active=x===btn;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active));});renderTopics();panel.hidden=true;const url=new URL(location.href);url.searchParams.set("age",age);history.replaceState({}, "", url);});});
$("nextQuestion").addEventListener("click",()=>{position=(position+1)%selectedQuestions.length;attempts=0;renderQuestion();});
document.querySelectorAll("[data-mode]").forEach(btn=>btn.addEventListener("click",()=>{activityMode=btn.dataset.mode;renderQuestion();}));
$("closePractice").addEventListener("click",()=>panel.hidden=true);
const menu=$("menuToggle"),nav=$("mainNav");menu?.addEventListener("click",()=>{const opened=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(opened));menu.setAttribute("aria-label",opened?"Close navigation":"Open navigation");});nav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menu?.setAttribute("aria-expanded","false");menu?.setAttribute("aria-label","Open navigation");}));
document.querySelectorAll("[data-age]").forEach(btn=>{const active=btn.dataset.age===age;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));});
renderTopics();
})();