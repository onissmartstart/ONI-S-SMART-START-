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
 showError("We couldn't find that activity. Please return to the learning library and choose another one.");
 return;
}
const list=window.LIBRARY_DATA?.[department]?.[age]||[];
const item=list[index];
if(!item){showError("This activity may have moved. Please choose another activity from the department page.");return;}
const departmentUrl=department+".html?age="+encodeURIComponent(age);
back.href=departmentUrl;
$("activityMeta").textContent=labels[department]+" · Ages "+age;
$("activityTitle").textContent=item[0];
$("activityQuestion").textContent=item[1];
const passage=$("readingPassage");
if(item[5]){passage.hidden=false;passage.textContent=item[5];}
const options=$("activityOptions"),feedback=$("activityFeedback");
let stars=0,answered=false;
item[2].forEach((answer,answerIndex)=>{
 const button=document.createElement("button");
 button.type="button";button.className="option-button";button.textContent=answer;
 button.addEventListener("click",()=>{
  if(answerIndex===item[3]){
   if(!answered){stars=1;answered=true;}
   feedback.textContent="Correct! "+(item[4]||"Well done. Keep shining!");
   feedback.style.color="#287b52";
   $("activityStars").textContent="⭐ Stars: "+stars;
   options.querySelectorAll("button").forEach(x=>x.disabled=true);
   $("nextActivity").hidden=false;
  }else{
   feedback.textContent="Good try! Have another look and try again.";
   feedback.style.color="#b76532";
  }
 });
 options.append(button);
});
const next=(index+1)%list.length;
$("nextActivity").href="activity.html?department="+encodeURIComponent(department)+"&age="+encodeURIComponent(age)+"&activity="+next;
document.title=item[0]+" | "+labels[department]+" | ONI'S Smart Start";
const desc=document.querySelector('meta[name="description"]');
if(desc)desc.content=item[1]+" Try this "+labels[department]+" activity for ages "+age+" at ONI'S Smart Start.";
const canonical=document.createElement("link");canonical.rel="canonical";canonical.href=location.href;document.head.append(canonical);
})();