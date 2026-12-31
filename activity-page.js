(function(){
const params=new URLSearchParams(location.search);
const department=params.get("department"),age=params.get("age"),index=Number(params.get("activity"));
const validDepartments=["english","maths","reading"],validAges=["2-3","3-4","4-5","5-6","6-7","7-8"];
const labels={english:"English & Phonics",maths:"Maths",reading:"Reading"};
const $=id=>document.getElementById(id),back=$("backToDepartment");
function showError(message){$("activityMeta").textContent="Activity unavailable";$("activityTitle").textContent="Let's find another activity";$("activityQuestion").textContent=message;back.href=validDepartments.includes(department)?department+".html?age="+encodeURIComponent(validAges.includes(age)?age:"2-3"):"learning-corner.html";const choose=document.createElement("a");choose.className="button primary";choose.href=back.href;choose.textContent="Choose another activity";$("activityOptions").replaceChildren(choose);document.querySelector(".activity-bottom").hidden=true;}
if(!validDepartments.includes(department)||!validAges.includes(age)||!Number.isInteger(index)||index<0){showError("We couldn't find that activity. Please return to the learning library and choose another one.");return;}
const list=window.LIBRARY_DATA?.[department]?.[age]||[],item=list[index];
if(!item){showError("This activity may have moved. Please choose another activity from the department page.");return;}
back.href=department+".html?age="+encodeURIComponent(age)+(params.get("child")?"&child="+encodeURIComponent(params.get("child")):"");
document.querySelector(".activity-page").classList.add(department);
$("activityMeta").textContent=labels[department]+" · Ages "+age.replace("-","–")+" · "+(index+1)+" of "+list.length;
$("activityTitle").textContent=item[0];
const interaction=window.ACTIVITY_INTERACTIONS?.[department+"|"+age+"|"+item[1]]||{type:"choice"};
const {mix}=window.AnswerFormats;
$("activityQuestion").textContent=interaction.prompt||item[1];
const passage=$("readingPassage");if(item[5]){passage.hidden=false;passage.textContent=item[5];}
const options=$("activityOptions"),feedback=$("activityFeedback");let answered=false,attemptCount=1;
/* On a small phone the message can land below the screen, so bring it into view. */
const card=document.querySelector(".activity-card"),reveal=node=>requestAnimationFrame(()=>node.scrollIntoView({block:"nearest"}));
function sayFeedback(message,correct){feedback.textContent=message;feedback.classList.toggle("is-right",!!correct);if(!correct)reveal(feedback);}
function showBadgeReward(badges){
 const old=document.getElementById("activityBadgeReward");if(old)old.remove();
 const overlay=document.createElement("div");overlay.id="activityBadgeReward";overlay.className="reward-overlay";const card=document.createElement("section");card.className="reward-card";card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-labelledby","rewardTitle");const owl=document.createElement("div");owl.className="reward-owl";owl.textContent="🦉";const title=document.createElement("h2");title.id="rewardTitle";title.textContent=badges.length>1?"New badges unlocked!":"You earned a badge!";const copy=document.createElement("p");copy.textContent="You kept trying, you learned, and you did it. That's worth celebrating!";card.append(owl,title,copy);const icons={first_steps:"🚀",practice_star:"⭐",curious_learner:"🔎",all_round_learner:"🌈"};badges.forEach(b=>{const medal=document.createElement("div");medal.className="reward-medal";const icon=document.createElement("span");icon.textContent=icons[b.badge_code]||"🏅";const name=document.createElement("div");name.textContent=b.title||"Achievement unlocked";medal.append(icon,name);card.append(medal);});const close=document.createElement("button");close.type="button";close.className="button primary";close.textContent="Keep learning";close.addEventListener("click",()=>overlay.remove());card.append(close);overlay.append(card);overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove();});document.body.append(overlay);close.focus();window.smartStartPlaySound?.("correct");if(navigator.vibrate)navigator.vibrate([55,35,90]);
}
async function finishCorrect(message){
 if(answered)return;answered=true;window.smartStartPlaySound?.("correct");sayFeedback(interaction.feedback||message||item[4]||"Correct! Well done. Keep shining!",true);$("activityStars").textContent="⭐ Stars: 1";options.querySelectorAll("button,input,textarea").forEach(x=>x.disabled=true);card.classList.add("done");$("nextActivity").hidden=false;$("nextActivity").focus({preventScroll:true});reveal(card.querySelector(".activity-bottom"));const childId=params.get("child");let earned=[];
 if(childId){
  try{
   const data=await window.SmartStart.saveActivity(childId,{department,activity_key:age+"|"+department+"|"+index+"|activity",activity_title:item[0],skill:interaction.skill||item[0],attempt_count:attemptCount,first_try_correct:attemptCount===1});
   if(Array.isArray(data.new_badges))earned=data.new_badges;
  }catch(error){
   console.warn("Progress could not be saved:",error.message);
   const note=document.createElement("small");note.className="activity-save-note";note.textContent="Your answer is right, but we couldn't save it to your progress. "+error.message;feedback.append(document.createElement("br"),note);
  }
 }
 if(earned.length)showBadgeReward(earned);
}
function teachingTip(){
 const topic=String(item[0]||"").toLowerCase();
 if(/blend|cvc|digraph|sound|phonics|phoneme|rhym|vowel|syllable/.test(topic))return "Say each sound clearly, then slide the sounds together. Try not to leave long gaps between the sounds.";
 if(/count|sequence|number|addition|subtraction|multiplication|division|fraction|place value|bond/.test(topic))return "Break the numbers into small steps. Use objects, a drawing or a number line to show how you worked it out.";
 if(/inference|prediction|comprehension|retrieval|story|reading|detail|main idea|cause and effect/.test(topic))return "Look for clues in the words. Ask what the text tells you directly, then use those clues to work out the answer.";
 if(/shape|geometry|pattern|sorting/.test(topic))return "Look carefully at the features. Count the sides or corners, or check what repeats before choosing.";
 if(/punctuation|comma|sentence|writing|spelling|pronoun|verb|noun|adjective|adverb|conjunction|contraction|grammar|tense/.test(topic))return "Read the whole sentence aloud. Check what each word is doing and look for the punctuation that makes the meaning clear.";
 return "Read the question again, pick out the important clue and explain your thinking before choosing an answer.";
}
function correctAnswerForHelp(){
 const type=interaction.type||"choice";
 if(type==="choice")return Array.isArray(item[2])?item[2][item[3]]:"";
 if(type==="fill")return (interaction.answers||[]).join(" / ");
 if(type==="truefalse")return interaction.answer===true?"True":interaction.answer===false?"False":"";
 if(type==="multi")return (interaction.answers||[]).join(", ");
 if(type==="matching")return (interaction.pairs||[]).map(pair=>pair.left+" → "+pair.right).join("; ");
 if(type==="sort")return (interaction.items||[]).map(entry=>entry.label+" → "+entry.answer).join("; ");
 if(type==="order")return (interaction.answer||interaction.items||[]).join(" → ");
 return interaction.answer!==undefined?String(interaction.answer):"";
}
function wrong(tried){if(answered)return;tried?.classList.add("tried");attemptCount=Math.min(attemptCount+1,100);window.smartStartPlaySound?.("wrong");sayFeedback("Good try. Let's look closely at this question and work it out.",false);window.ONIWrongAnswerSupport?.show(feedback,{topic:interaction.skill||item[0],skill:interaction.skill||item[0],department,age,question:interaction.prompt||item[1],passage:item[5]||"",answer:correctAnswerForHelp(),choices:interaction.choices||item[2]||[],teaching:interaction.teaching||interaction.explanation||"",example:interaction.example||"",explanation:interaction.feedback||item[4]||"",task:item[1]||"",type:interaction.type||"choice",wrongAnswer:tried?.textContent||""});}
function button(text,handler){const b=document.createElement("button");b.type="button";b.className="option-button";b.textContent=text;b.addEventListener("click",handler);return b;}
function renderChoices(choices=item[2],correctIndex=item[3]){options.classList.toggle("long",choices.some(c=>c.length>22));options.classList.toggle("three",choices.length===3&&choices.every(c=>c.length<=22));mix(choices.map((text,i)=>({text,right:i===correctIndex}))).forEach(choice=>{const b=button(choice.text,()=>{if(!choice.right)return wrong(b);b.classList.add("right");finishCorrect();});options.append(b);});}
if(interaction.type==="blend"){const guide=document.createElement("p");guide.className="task-guidance";guide.textContent="Say each sound aloud, then say the sounds together to make a word. Choose the word you made.";const chips=document.createElement("div");chips.className="sound-chips";chips.setAttribute("aria-label","Sounds to blend");(interaction.sounds||[]).forEach(sound=>{const chip=document.createElement("span");chip.className="sound-chip";chip.textContent=sound;chips.append(chip);});options.append(guide,chips);renderChoices();}
else if(interaction.type!=="choice")AnswerFormats.render(interaction,options,{right:(message,{again}={})=>{if(again)attemptCount=Math.max(attemptCount,2);finishCorrect(message);},wrong,say:message=>sayFeedback(message,false)});
else renderChoices();
/* The note for grown-ups sits below the answers, so a child sees only the question and what to tap. */
if(age==="2-3"||age==="3-4"){const support=document.createElement("p");support.className="grown-up-note";support.textContent="Grown-up guide: Read the question and choices aloud. Let your child point, say the answer or tap with help. Keep it playful and stop when your child loses interest.";card.append(support);}
$("nextActivity").href="activity.html?department="+encodeURIComponent(department)+"&age="+encodeURIComponent(age)+"&activity="+((index+1)%list.length)+(params.get("child")?"&child="+encodeURIComponent(params.get("child")):"");
document.title=item[0]+" | "+labels[department]+" | ONI'S Smart Start";
const desc=document.querySelector('meta[name="description"]');if(desc)desc.content=item[1]+" Try this "+labels[department]+" activity for ages "+age+" at ONI'S Smart Start.";
const canonical=document.createElement("link");canonical.rel="canonical";canonical.href=location.href;document.head.append(canonical);
})();