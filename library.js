import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
(function(){
const path = location.pathname.toLowerCase();
const department = path.includes("maths") ? "maths" : path.includes("reading") ? "reading" : "english";
const labels = {english:"English & Phonics",maths:"Maths",reading:"Reading"};
const requestedAge = new URLSearchParams(location.search).get("age");
const selectedChild = new URLSearchParams(location.search).get("child");
const SUPABASE_URL="https://osowkxxfntwpauajaarc.supabase.co",SUPABASE_ANON_KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const supabaseReady=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&!SUPABASE_ANON_KEY.includes("YOUR_");
const supabase=supabaseReady?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let age = ["2-3","4-5","5-6","7-8"].includes(requestedAge) ? requestedAge : "2-3", selectedQuestions = [], position = 0, stars = 0, answered = new Set();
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
   const btn=document.createElement("button");btn.className="topic-start";btn.textContent="Start activity →";btn.addEventListener("click",()=>start(index));
   card.append(meta,h,p,btn);cards.append(card);
  });
  topicGrid.append(section);
 });
}
function start(index){selectedQuestions=topicsForAge();position=index;renderQuestion();panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"start"});}
function renderQuestion(){
 const item=selectedQuestions[position]; $("practiceTopic").textContent=labels[department]+" · "+item[0];$("practiceTitle").textContent="Let's practise";$("practiceQuestion").textContent=item[1];$("practiceFeedback").textContent="";$("nextQuestion").hidden=true;
 const options=$("practiceOptions");options.replaceChildren();
 item[2].forEach((value,i)=>{const b=document.createElement("button");b.className="option-button";b.type="button";b.textContent=value;b.addEventListener("click",()=>{
  const key=age+"|"+department+"|"+position;
  if(i===item[3]){ $("practiceFeedback").textContent="Correct! "+(item[4]||"Well done. Keep going!");$("practiceFeedback").style.color="#287b52";if(!answered.has(key)){answered.add(key);stars++;if(selectedChild&&supabase){supabase.from("activity_progress").upsert({child_id:selectedChild,department,activity_key:key,score:1},{onConflict:"child_id,activity_key"}).then(({error})=>{if(error)console.warn("Progress could not be saved:",error.message);});}}$("practiceScore").textContent="Stars earned: "+stars;$("nextQuestion").hidden=false;options.querySelectorAll("button").forEach(x=>x.disabled=true);}
  else{$("practiceFeedback").textContent="Good try. Have another look and try again.";$("practiceFeedback").style.color="#b76532";}
 });options.append(b);});
}
document.querySelectorAll("[data-age]").forEach(btn=>btn.addEventListener("click",()=>{age=btn.dataset.age;document.querySelectorAll("[data-age]").forEach(x=>x.classList.toggle("active",x===btn));renderTopics();panel.hidden=true;}));
$("nextQuestion").addEventListener("click",()=>{position=(position+1)%selectedQuestions.length;renderQuestion();});
$("closePractice").addEventListener("click",()=>panel.hidden=true);
const menu=$("menuToggle"),nav=$("mainNav");menu?.addEventListener("click",()=>nav.classList.toggle("open"));
document.querySelectorAll("[data-age]").forEach(btn=>btn.classList.toggle("active",btn.dataset.age===age));
renderTopics();
})();