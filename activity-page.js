(function(){
const params=new URLSearchParams(location.search);
const department=params.get("department"),age=params.get("age"),index=Number(params.get("activity"));
const validDepartments=["english","maths","reading"],validAges=["2-3","4-5","5-6","7-8"];
const labels={english:"English & Phonics",maths:"Maths",reading:"Reading"};
const $=id=>document.getElementById(id);
const back=$("backToDepartment");
function showError(message){
 $("activityMeta").textContent="Activity unavailable";
 $("activityTitle").textContent="Let's find another activity";
 $("activityQuestion").textContent=message;
 $("activityOptions").replaceChildren();
 back.href=validDepartments.includes(department)?department+".html?age="+encodeURIComponent(validAges.includes(age)?age:"2-3"):"index.html";
}
if(!validDepartments.includes(department)||!validAges.includes(age)||!Number.isInteger(index)||index<0){
 showError("We couldn't find that activity. Please return to the learning library and choose another one.");return;
}
const list=window.LIBRARY_DATA?.[department]?.[age]||[],item=list[index];
if(!item){showError("This activity may have moved. Please choose another activity from the department page.");return;}
const departmentUrl=department+".html?age="+encodeURIComponent(age);
back.href=departmentUrl;
$("activityMeta").textContent=labels[department]+" · Ages "+age;
$("activityTitle").textContent=item[0];
const interaction=window.ACTIVITY_INTERACTIONS?.[department+"|"+age+"|"+index]||{type:"choice"};
$("activityQuestion").textContent=interaction.prompt||item[1];
const passage=$("readingPassage");
if(item[5]){passage.hidden=false;passage.textContent=item[5];}
const options=$("activityOptions"),feedback=$("activityFeedback");
let answered=false;
function sayFeedback(message,correct){
 feedback.textContent=message;
 feedback.style.color=correct?"#287b52":"#b76532";
}
function finishCorrect(message){
 if(answered)return;
 answered=true;
 sayFeedback(message||item[4]||"Correct! Well done. Keep shining!",true);
 $("activityStars").textContent="⭐ Stars: 1";
 options.querySelectorAll("button,input,select").forEach(x=>x.disabled=true);
 $("nextActivity").hidden=false;
}
function wrong(){sayFeedback("Good try! Have another look and try again.",false);}
function renderChoices(choices=item[2],correctIndex=item[3]){
 choices.forEach((answer,answerIndex)=>{
  const button=document.createElement("button");
  button.type="button";button.className="option-button";button.textContent=answer;
  button.addEventListener("click",()=>answerIndex===correctIndex?finishCorrect():wrong());
  options.append(button);
 });
}
function renderFill(){
 const wrap=document.createElement("div");wrap.className="typed-answer";
 const label=document.createElement("label");label.htmlFor="activityAnswer";label.textContent=interaction.label||"Type your answer";
 const input=document.createElement("input");input.id="activityAnswer";input.type="text";input.inputMode=interaction.inputMode||"text";input.autocomplete="off";input.setAttribute("aria-label",label.textContent);input.placeholder=interaction.placeholder||"Your answer";
 const check=document.createElement("button");check.type="button";check.className="option-button check-answer";check.textContent="Check answer";
 const accepted=(interaction.answers||[]).map(x=>String(x).trim().toLocaleLowerCase());
 const submit=()=>{const value=input.value.trim().toLocaleLowerCase().replace(/\s+/g," ");if(!value){sayFeedback("Type an answer first, then check it.",false);input.focus();return;}if(accepted.includes(value))finishCorrect();else wrong();};
 check.addEventListener("click",submit);input.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});
 wrap.append(label,input,check);options.append(wrap);
}
function renderMatching(){
 const wrap=document.createElement("div");wrap.className="matching-task";
 const selects=[];
 interaction.pairs.forEach(pair=>{
  const row=document.createElement("label");row.className="matching-row";
  const left=document.createElement("span");left.textContent=pair.left;
  const select=document.createElement("select");select.setAttribute("aria-label","Match for "+pair.left);
  const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Choose a match";select.append(placeholder);
  interaction.choices.forEach(choice=>{const option=document.createElement("option");option.value=choice;option.textContent=choice;select.append(option);});
  row.append(left,select);wrap.append(row);selects.push(select);
 });
 const check=document.createElement("button");check.type="button";check.className="option-button check-answer";check.textContent="Check matches";
 check.addEventListener("click",()=>{
  if(selects.some(s=>!s.value)){sayFeedback("Choose a match for every item first.",false);return;}
  if(selects.every((s,i)=>s.value===interaction.pairs[i].right))finishCorrect("All the matches are correct. Great work!");
  else wrong();
 });
 wrap.append(check);options.append(wrap);
}
if(age==="2-3"){
 const support=document.createElement("p");support.className="task-guidance";support.textContent="Grown-up guide: Read the question and choices aloud. Let your child point, say the answer or tap with help. Keep it playful and stop when your child loses interest.";
 options.append(support);
}
if(interaction.type==="blend"){
 const guide=document.createElement("p");guide.className="task-guidance";guide.textContent="Say each sound aloud, then say the sounds together to make a word. Choose the word you made.";
 const chips=document.createElement("div");chips.className="sound-chips";chips.setAttribute("aria-label","Sounds to blend");
 (interaction.sounds||[]).forEach(sound=>{const chip=document.createElement("span");chip.className="sound-chip";chip.textContent=sound;chips.append(chip);});
 options.append(guide,chips);renderChoices();
}else if(interaction.type==="fill")renderFill();
else if(interaction.type==="matching")renderMatching();
else renderChoices();
const next=(index+1)%list.length;
$("nextActivity").href="activity.html?department="+encodeURIComponent(department)+"&age="+encodeURIComponent(age)+"&activity="+next;
document.title=item[0]+" | "+labels[department]+" | ONI'S Smart Start";
const desc=document.querySelector('meta[name="description"]');
if(desc)desc.content=item[1]+" Try this "+labels[department]+" activity for ages "+age+" at ONI'S Smart Start.";
const canonical=document.createElement("link");canonical.rel="canonical";canonical.href=location.href;document.head.append(canonical);
})();