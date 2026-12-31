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
const mix=list=>{const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
$("activityQuestion").textContent=interaction.prompt||item[1];
const passage=$("readingPassage");if(item[5]){passage.hidden=false;passage.textContent=item[5];}
const options=$("activityOptions"),feedback=$("activityFeedback");let answered=false,attemptCount=1,explanationComplete=false,applicationComplete=false;
/* On a small phone the message can land below the screen, so bring it into view. */
const card=document.querySelector(".activity-card"),reveal=node=>requestAnimationFrame(()=>node.scrollIntoView({block:"nearest"}));
function sayFeedback(message,correct){feedback.textContent=message;feedback.classList.toggle("is-right",!!correct);if(!correct)reveal(feedback);}
function showBadgeReward(badges){
 const old=document.getElementById("activityBadgeReward");if(old)old.remove();
 const overlay=document.createElement("div");overlay.id="activityBadgeReward";overlay.className="reward-overlay";const card=document.createElement("section");card.className="reward-card";card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-labelledby","rewardTitle");const owl=document.createElement("div");owl.className="reward-owl";owl.textContent="🦉";const title=document.createElement("h2");title.id="rewardTitle";title.textContent=badges.length>1?"New badges unlocked!":"You earned a badge!";const copy=document.createElement("p");copy.textContent="You kept trying, you learned, and you did it. That's worth celebrating!";card.append(owl,title,copy);const icons={first_steps:"🚀",practice_star:"⭐",curious_learner:"🔎",all_round_learner:"🌈"};badges.forEach(b=>{const medal=document.createElement("div");medal.className="reward-medal";const icon=document.createElement("span");icon.textContent=icons[b.badge_code]||"🏅";const name=document.createElement("div");name.textContent=b.title||"Achievement unlocked";medal.append(icon,name);card.append(medal);});const close=document.createElement("button");close.type="button";close.className="button primary";close.textContent="Keep learning";close.addEventListener("click",()=>overlay.remove());card.append(close);overlay.append(card);overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove();});document.body.append(overlay);close.focus();window.smartStartPlaySound?.("correct");if(navigator.vibrate)navigator.vibrate([55,35,90]);
}
async function finishCorrect(message){
 if(answered)return;
 if(!explanationComplete){
  const prompt=document.createElement("section");prompt.className="activity-explanation";prompt.setAttribute("aria-labelledby","explainThinkingTitle");
  const heading=document.createElement("h2");heading.id="explainThinkingTitle";heading.textContent="Question 2: Show how you know";
  const question=document.createElement("p");question.textContent=(age==="2-3"||age==="3-4")?"Grown-up, ask your child: “Can you show me or tell me how you knew?” Let them point, speak, demonstrate with an object or act it out.":"Explain your thinking in your own words. What clue, rule or step helped you decide?";
  const hint=document.createElement("p");hint.className="task-guidance";hint.textContent="There may be more than one good way to explain. Understanding matters more than using perfect words.";
  const done=button("I've explained my thinking",()=>{explanationComplete=true;finishCorrect(message);});
  done.classList.add("check-answer");
  const retry=button("I need a little help",()=>{hint.textContent=teachingTip()+" Try explaining it again, or use an object or drawing to show your idea.";});
  prompt.append(heading,question,hint,done,retry);options.replaceChildren(prompt);feedback.textContent="Good answer. Now let's think about why it works.";reveal(prompt);done.focus({preventScroll:true});return;
 }
 if(!applicationComplete){
  const prompt=document.createElement("section");prompt.className="activity-explanation";prompt.setAttribute("aria-labelledby","applyThinkingTitle");
  const heading=document.createElement("h2");heading.id="applyThinkingTitle";heading.textContent="Question 3: Use what you learned";
  const question=document.createElement("p");
  question.textContent=department==="maths"?"Can you show the same idea using different objects, a drawing or a new number? Tell a grown-up what you did.":department==="english"?"Can you think of another word or sentence that uses this same sound, spelling or language idea? Say it aloud.":"Can you use the same clue-finding idea on a different story, picture or everyday situation? Tell a grown-up what clue you would look for.";
  const hint=document.createElement("p");hint.className="task-guidance";hint.textContent="Try a new example, not just the same answer again. A drawing, objects, pointing or spoken explanation all count.";
  const done=button("I've tried a new example",()=>{applicationComplete=true;finishCorrect(message);});
  done.classList.add("check-answer");
  const retry=button("Give me a hint",()=>{hint.textContent=teachingTip()+" Try changing one part of the example and explain what stays the same.";});
  prompt.append(heading,question,hint,done,retry);options.replaceChildren(prompt);feedback.textContent="Now see if you can use the idea somewhere new.";reveal(prompt);done.focus({preventScroll:true});return;
 }
 answered=true;window.smartStartPlaySound?.("correct");sayFeedback(message||interaction.feedback||item[4]||"Correct! Well done. Keep shining!",true);$("activityStars").textContent="⭐ Stars: 1";options.querySelectorAll("button,input").forEach(x=>x.disabled=true);card.classList.add("done");$("nextActivity").hidden=false;$("nextActivity").focus({preventScroll:true});reveal(card.querySelector(".activity-bottom"));const childId=params.get("child");let earned=[];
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
function wrong(tried){if(answered)return;tried?.classList.add("tried");attemptCount=Math.min(attemptCount+1,100);window.smartStartPlaySound?.("wrong");sayFeedback("Good try! Quick tip: "+teachingTip(),false);}
function button(text,handler){const b=document.createElement("button");b.type="button";b.className="option-button";b.textContent=text;b.addEventListener("click",handler);return b;}
function renderChoices(choices=item[2],correctIndex=item[3]){options.classList.toggle("long",choices.some(c=>c.length>22));options.classList.toggle("three",choices.length===3&&choices.every(c=>c.length<=22));mix(choices.map((text,i)=>({text,right:i===correctIndex}))).forEach(choice=>{const b=button(choice.text,()=>{if(!choice.right)return wrong(b);b.classList.add("right");finishCorrect();});options.append(b);});}
function renderFill(){const wrap=document.createElement("div");wrap.className="typed-answer";const label=document.createElement("label");label.htmlFor="activityAnswer";label.textContent=interaction.label||"Type your answer";const input=document.createElement("input");input.id="activityAnswer";input.type="text";input.inputMode=interaction.inputMode||"text";input.autocomplete="off";input.setAttribute("aria-label",label.textContent);input.placeholder=interaction.placeholder||"Your answer";const check=button("Check answer",()=>submit());check.classList.add("check-answer");const accepted=(interaction.answers||[]).map(x=>String(x).trim().toLocaleLowerCase());function submit(){const value=input.value.trim().toLocaleLowerCase().replace(/\s+/g," ");if(!value){sayFeedback("Type an answer first, then check it.",false);input.focus();return;}accepted.includes(value)?finishCorrect():wrong();}input.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});wrap.append(label,input,check);options.append(wrap);}
/* One row to answer: the item, then every choice as a button, so nothing is hidden in a drop-down list. */
let rowCount=0;
function pickRow(kind,item,choices){
 const row=document.createElement("fieldset"),name="row-"+(rowCount++),title=document.createElement("legend"),shown=document.createElement("span"),list=document.createElement("div");
 row.className=kind;title.className="sr-only";title.textContent=item;shown.className=/^[^\p{L}\p{N}]$/u.test(item)?"row-item symbol":"row-item";shown.textContent=item;shown.setAttribute("aria-hidden","true");list.className="pick-list";
 const inputs=choices.map(([value,text])=>{const label=document.createElement("label"),input=document.createElement("input"),face=document.createElement("span");label.className="pick";input.type="radio";input.name=name;input.value=value;face.textContent=text;label.append(input,face);list.append(label);return input;});
 row.append(title,shown,list);
 return {row,inputs,get value(){return inputs.find(x=>x.checked)?.value??"";}};
}
function finishRows(wrap,rows,label,missing,isRight,praise){
 const check=button(label,()=>{if(rows.some(r=>r.value===""))return sayFeedback(missing,false);isRight()?finishCorrect(praise):wrong();});
 check.classList.add("check-answer");wrap.append(...rows.map(r=>r.row),check);options.append(wrap);
}
function renderMatching(){const wrap=document.createElement("div");wrap.className="matching-task";const choices=mix(interaction.choices).map(c=>[c,c]),rows=interaction.pairs.map(pair=>pickRow("matching-row",pair.left,choices));finishRows(wrap,rows,"Check matches","Choose a match for every item first.",()=>rows.every((r,i)=>r.value===interaction.pairs[i].right),"All the matches are correct. Great work!");}
function renderTrueFalse(){const wrap=document.createElement("div");wrap.className="task-choice-row";[["True",true],["False",false]].forEach(([text,value])=>{const b=button(text,()=>{if(interaction.answer!==value)return wrong(b);b.classList.add("right");finishCorrect();});wrap.append(b);});options.append(wrap);}
function renderMulti(){const wrap=document.createElement("div");wrap.className="multi-task";const inputs=[];mix(interaction.choices).forEach((choice,i)=>{const label=document.createElement("label");label.className="multi-option";const input=document.createElement("input");input.type="checkbox";input.value=choice;input.id="multi-"+i;const span=document.createElement("span");span.textContent=choice;label.append(input,span);wrap.append(label);inputs.push(input);});const check=button("Check selected answers",()=>{const chosen=inputs.filter(x=>x.checked).map(x=>x.value).sort(),expected=[...interaction.answers].sort();chosen.length===expected.length&&chosen.every((x,i)=>x===expected[i])?(inputs.forEach(x=>x.checked&&x.parentElement.classList.add("right")),finishCorrect("You selected all the correct answers. Well done!")):wrong();});check.classList.add("check-answer");wrap.append(check);options.append(wrap);}
function renderOrder(){
 const wrap=document.createElement("div");wrap.className="order-task";let items=mix(interaction.items);if(items.every((x,i)=>x===interaction.answer[i]))items=[...items.slice(1),items[0]];
 const places=items.map((_,n)=>[String(n),String(n+1)]),rows=items.map(text=>pickRow("order-row",text,places));
 // Each place holds one item, so choosing a taken number moves it here.
 rows.forEach(r=>r.inputs.forEach((input,n)=>input.addEventListener("change",()=>rows.forEach(other=>{if(other!==r)other.inputs[n].checked=false;}))));
 finishRows(wrap,rows,"Check order","Choose a place for every item first.",()=>rows.every((r,i)=>interaction.answer[Number(r.value)]===items[i]),"That's the right order. Great thinking!");
}
function renderSort(){const wrap=document.createElement("div");wrap.className="sort-task";const items=mix(interaction.items),groups=interaction.categories.map(c=>[c,c]),rows=items.map(entry=>pickRow("sort-row",entry.label,groups));finishRows(wrap,rows,"Check groups","Choose a group for every item first.",()=>rows.every((r,i)=>r.value===items[i].answer),"Everything is in the right group!");}
if(interaction.type==="blend"){const guide=document.createElement("p");guide.className="task-guidance";guide.textContent="Say each sound aloud, then say the sounds together to make a word. Choose the word you made.";const chips=document.createElement("div");chips.className="sound-chips";chips.setAttribute("aria-label","Sounds to blend");(interaction.sounds||[]).forEach(sound=>{const chip=document.createElement("span");chip.className="sound-chip";chip.textContent=sound;chips.append(chip);});options.append(guide,chips);renderChoices();}
else if(interaction.type==="fill")renderFill();else if(interaction.type==="matching")renderMatching();else if(interaction.type==="truefalse")renderTrueFalse();else if(interaction.type==="multi")renderMulti();else if(interaction.type==="order")renderOrder();else if(interaction.type==="sort")renderSort();else renderChoices();
/* The note for grown-ups sits below the answers, so a child sees only the question and what to tap. */
if(age==="2-3"||age==="3-4"){const support=document.createElement("p");support.className="grown-up-note";support.textContent="Grown-up guide: Read the question and choices aloud. Let your child point, say the answer or tap with help. Keep it playful and stop when your child loses interest.";card.append(support);}
$("nextActivity").href="activity.html?department="+encodeURIComponent(department)+"&age="+encodeURIComponent(age)+"&activity="+((index+1)%list.length)+(params.get("child")?"&child="+encodeURIComponent(params.get("child")):"");
document.title=item[0]+" | "+labels[department]+" | ONI'S Smart Start";
const desc=document.querySelector('meta[name="description"]');if(desc)desc.content=item[1]+" Try this "+labels[department]+" activity for ages "+age+" at ONI'S Smart Start.";
const canonical=document.createElement("link");canonical.rel="canonical";canonical.href=location.href;document.head.append(canonical);
})();