/* Shared, child-friendly next steps after an incorrect answer. Kept separate from all question banks. */
(function(){
 const root="topic-help.html";
 const labels={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
 function url(page,context){
  const p=new URLSearchParams();
  Object.entries(context).forEach(([key,value])=>{if(value!==undefined&&value!==null&&String(value).trim())p.set(key,String(value).slice(0,1600));});
  return page+"?"+p.toString();
 }
 function show(target,context={}){
  if(!target)return;
  const host=target.parentElement||target;
  let panel=host.querySelector(":scope > .wrong-answer-support");
  if(!panel){panel=document.createElement("section");panel.className="wrong-answer-support";panel.setAttribute("aria-label","Helpful next steps");target.insertAdjacentElement("afterend",panel);}
  const topic=String(context.topic||"this skill").trim();
  const department=labels[context.department]?" "+labels[context.department]:"";
  const age=String(context.age||"").trim();
  const explanation=url(root,{topic,skill:context.skill||"",department:context.department||"",age,question:context.question||"",passage:context.passage||"",answer:context.answer||"",choices:Array.isArray(context.choices)?context.choices.join(" | "):context.choices||"",teaching:context.teaching||"",example:context.example||"",explanation:context.explanation||"",task:context.task||"",type:context.type||"",wrongAnswer:context.wrongAnswer||"",premium:context.premium?"1":"",child:context.childId||""});
  const tutoring=url("booking.html",{topic,department:context.department||"",age});
  panel.replaceChildren();
  const heading=document.createElement("strong");heading.textContent="Let's learn this together";
  const copy=document.createElement("p");copy.textContent="Let’s go back to the exact question, understand the clue and work out why the correct answer fits.";
  const links=document.createElement("div");links.className="wrong-answer-links";
  const learn=document.createElement("a");learn.className="wrong-answer-learn";learn.href=explanation;learn.textContent="See how to solve this question";
  const tutor=document.createElement("a");tutor.className="wrong-answer-tutor";tutor.href=tutoring;tutor.textContent="Learn with Mrs Oni";
  links.append(learn,tutor);panel.append(heading,copy,links);
 }
 window.ONIWrongAnswerSupport={show};
})();