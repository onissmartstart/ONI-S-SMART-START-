import {openChild} from "./child-tools.js";
const {invoke}=window.SmartStart;
const $=id=>document.getElementById(id);
const status=$("profileStatus"),chooser=$("profileChooser"),area=$("assessmentArea");
const assessment={
 "2-3":[
  {department:"english",subject:"English & Phonics",levels:[
   {skill:"Beginning sounds",level:"Challenge",prompt:"Say moon, sun and cup. Ask which begins with /m/, then ask your child to think of another /m/ word. Do not give a model first."},
   {skill:"Letter recognition",level:"One step easier",prompt:"Show A, M and S in mixed order. Ask your child to find or name M."},
   {skill:"Listening and speaking",level:"Starting point",prompt:"Give a simple instruction: “Touch your head, then clap.” Ask your child to follow it."}]},
  {department:"maths",subject:"Maths",levels:[
   {skill:"Patterns",level:"Challenge",prompt:"Build a red-blue-blue pattern with objects. Ask your child to predict the next two objects, then explain the repeating part."},
   {skill:"Counting objects",level:"One step easier",prompt:"Place five familiar objects in front of your child. Ask them to count each one."},
   {skill:"Shapes",level:"Starting point",prompt:"Show a circle, triangle and square. Ask your child to find the circle."}]},
  {department:"reading",subject:"Reading",levels:[
   {skill:"Listening to a story",level:"Challenge",prompt:"Read a short three-sentence story. Ask what happened first, what changed, and how the character might feel. Ask which words gave that clue."},
   {skill:"Naming pictures",level:"One step easier",prompt:"Show pictures of a bus, banana and spoon. Ask your child to find the vehicle and name it."},
   {skill:"Book handling",level:"Starting point",prompt:"Give your child a familiar book. Ask them to show its front cover and turn one page."}]}
 ],
 "3-4":[
  {department:"english",subject:"English & Phonics",levels:[
   {skill:"Sound discrimination",level:"Challenge",prompt:"Say moon, map, sun and sock. Ask the child to group the words by first sound, then think of another word for each group."},
   {skill:"Rhyme and sound awareness",level:"One step easier",prompt:"Say cat, hat and sun. Ask which two rhyme and what part of the words sounds the same."},
   {skill:"Listening and recall",level:"Starting point",prompt:"Give two linked instructions: touch your head, then bring the blue block. Observe whether the child remembers both in order."}]},
  {department:"maths",subject:"Maths",levels:[
   {skill:"Pattern reasoning",level:"Challenge",prompt:"Make a red-blue-blue pattern. Ask the child to continue it for three turns and explain which part repeats."},
   {skill:"Missing quantity",level:"One step easier",prompt:"Place 5 counters, hide some under a cup and leave 2 visible. Ask how many are hidden and how they know."},
   {skill:"Comparing quantities",level:"Starting point",prompt:"Show groups of 3 and 5 objects. Ask which has more, then ask how many more."}]},
  {department:"reading",subject:"Reading",levels:[
   {skill:"Inference and evidence",level:"Challenge",prompt:"Tell a short story: The ground was wet. Tola's umbrella was dripping. Ask what may have happened and which two clues support the answer."},
   {skill:"Story sequencing",level:"One step easier",prompt:"Describe three familiar actions in mixed order. Ask the child to put them in the order they would happen and explain the first step."},
   {skill:"Listening comprehension",level:"Starting point",prompt:"Read a three-sentence story. Ask who it was about, what happened and one detail the child remembers."}]}
 ],
 "4-5":[
  {department:"english",subject:"English & Phonics",levels:[
   {skill:"Digraphs",level:"Challenge",prompt:"Say ship, chair and thumb. Ask your child to identify each first sound, group the words with the same sound, and explain the grouping."},
   {skill:"CVC blending",level:"One step easier",prompt:"Ask your child to blend /c/ /a/ /t/ and read the word."},
   {skill:"Letter sounds",level:"Starting point",prompt:"Show five familiar letters in mixed order. Ask your child to say their sounds."}]},
  {department:"maths",subject:"Maths",levels:[
   {skill:"Counting in twos",level:"Challenge",prompt:"Complete 2, 4, 6, __, __, then start at 18 and count backwards in twos. Ask what changes and what stays the same."},
   {skill:"Comparing numbers",level:"One step easier",prompt:"Show 6 and 9. Ask which number is greater and how they know."},
   {skill:"Number sequence",level:"Starting point",prompt:"Ask what number comes after 9."}]},
  {department:"reading",subject:"Reading",levels:[
   {skill:"Prediction",level:"Challenge",prompt:"Read a short passage with two clues. Ask what is most likely to happen next, identify both clues, and suggest one other possibility that is less likely."},
   {skill:"Finding details",level:"One step easier",prompt:"Say: “Tola has a blue cup.” Ask what colour the cup is."},
   {skill:"Simple sentences",level:"Starting point",prompt:"Read: “The dog is under the table.” Ask where the dog is."}]}
 ],
 "5-6":[
  {department:"english",subject:"English & Phonics",levels:[
   {skill:"Spelling",level:"Challenge",prompt:"Say “friend” and “because”. Ask your child to write each word without copying."},
   {skill:"Blending",level:"One step easier",prompt:"Ask your child to blend /sh/ /i/ /p/ and read the word."},
   {skill:"Nouns and verbs",level:"Starting point",prompt:"In “The girl jumps”, ask your child to identify the naming word and the action word."}]},
  {department:"maths",subject:"Maths",levels:[
   {skill:"Tens and units",level:"Challenge",prompt:"Show 34 and 43. Ask the child to partition both numbers, compare them, and explain why the same digits have different values."},
   {skill:"Number bonds",level:"One step easier",prompt:"Complete 7 + __ = 10. Ask your child to explain how they found the missing number."},
   {skill:"Addition",level:"Starting point",prompt:"Ask your child to solve 8 + 5 using objects, a drawing or mental maths."}]},
  {department:"reading",subject:"Reading",levels:[
   {skill:"Inference",level:"Challenge",prompt:"Read a short passage. Ask the child to infer what happened before the story began, quote two clues, and distinguish evidence from a guess."},
   {skill:"Retrieval",level:"One step easier",prompt:"Read a short three-sentence passage. Ask your child to find one detail stated in it."},
   {skill:"Sequencing",level:"Starting point",prompt:"“First, Sade washed the apples. Then she cut them.” Ask what she did first."}]}
 ],
  "6-7":[
  {department:"english",subject:"English & Phonics",levels:[
   {skill:"Long vowel patterns",level:"Challenge",prompt:"Show cake, cat and cap. Ask which word has the long a sound, what the silent e changes, and for another example."},
   {skill:"Prefixes and meaning",level:"One step easier",prompt:"Ask what un- changes in unhappy and unkind. Then ask your child to use one word in a sentence."},
   {skill:"Sentence punctuation",level:"Starting point",prompt:"Say: where is my bag and ask your child to write it with the correct capital letter and punctuation."}]},
  {department:"maths",subject:"Maths",levels:[
   {skill:"Two-digit addition",level:"Challenge",prompt:"Ask your child to solve 24 + 13 by partitioning tens and ones, then explain why the answer is 37."},
   {skill:"Subtraction",level:"One step easier",prompt:"Show 42 counters or a number line. Ask your child to work out 42 − 18 and explain the steps."},
   {skill:"Arrays",level:"Starting point",prompt:"Arrange 3 rows of 4 counters. Ask how many counters there are and how the rows help with counting."}]},
  {department:"reading",subject:"Reading",levels:[
   {skill:"Inference with evidence",level:"Challenge",prompt:"Say: Wet footprints led from the door to the kitchen. Ask what may have happened and which two clues support the idea."},
   {skill:"Main idea and detail",level:"One step easier",prompt:"Read a short paragraph about bees helping flowers. Ask what the whole paragraph is mostly about, then name one detail."},
   {skill:"Vocabulary in context",level:"Starting point",prompt:"Read: The sturdy box did not bend. Ask what sturdy means and which clue helped your child work it out."}]}
 ],
 "7-8":[
  {department:"english",subject:"English & Phonics",levels:[
   {skill:"Commas in a list",level:"Challenge",prompt:"Ask your child to write: “I packed a book, pencil and ruler.” Check the commas and full stop."},
   {skill:"Pronouns",level:"One step easier",prompt:"Replace “Ada and I” with a pronoun. Then replace “the girls” with a pronoun."},
   {skill:"Adjectives",level:"Starting point",prompt:"In “The bright star shines”, ask your child to identify the word that describes the star."}]},
  {department:"maths",subject:"Maths",levels:[
   {skill:"Word problems",level:"Challenge",prompt:"Five bags contain four oranges each. Ask how many oranges there are altogether and how they know."},
   {skill:"Fractions",level:"One step easier",prompt:"Ask your child to find one half of 18 and explain their method."},
   {skill:"Place value",level:"Starting point",prompt:"In 364, ask what the 6 is worth and why."}]},
  {department:"reading",subject:"Reading",levels:[
   {skill:"Fact and opinion",level:"Challenge",prompt:"Which is an opinion: “A week has seven days” or “Blue is the prettiest colour”? Ask why."},
   {skill:"Cause and effect",level:"One step easier",prompt:"“The road was wet because it rained.” Ask what caused the road to become wet."},
   {skill:"Sequencing",level:"Starting point",prompt:"“First, Bisi packed her bag. Next, she put on her shoes.” Ask what happened second."}]}
 ]};
const picked=()=>$("assessmentOutcome").querySelector(":checked");
let child=null,areaIndex=0,levelIndex=0,results=[];
function showStatus(message,link){status.hidden=false;status.textContent=message;if(link){const a=document.createElement("a");a.href=link.href;a.className="dashboard-action-link";a.textContent=link.label;status.append(" ",a);}}
function renderTask(){const group=assessment[child.age_band];if(!group){showStatus("This age band is not yet configured for assessment. Please contact ONI’S Smart Start.");return;}if(areaIndex>=group.length){$("assessmentProgressFill").style.width="100%";$("assessmentProgressText").textContent="Assessment complete";$("assessmentArea").querySelector(".assessment-task").hidden=true;$("assessmentFinish").hidden=false;const names=results.map(r=>r.department).filter((v,i,a)=>a.indexOf(v)===i);const list=names.map(n=>({english:"English & Phonics",maths:"Maths",reading:"Reading"}[n])||n),said=list.length>1?list.slice(0,-1).join(", ")+" and "+list.at(-1):list[0];$("assessmentSummary").textContent=(said?"You've checked "+said+". ":"")+"Save what you saw to create the starting profile.";return;}
 const domain=group[areaIndex],task=domain.levels[levelIndex];$("assessmentChildName").textContent=child.nickname;$("assessmentAge").textContent="Ages "+child.age_band.replace("-","–");$("assessmentLevel").textContent=task.level;$("assessmentSkill").textContent=task.skill;$("assessmentPrompt").textContent=task.prompt;if(picked())picked().checked=false;$("assessmentNote").textContent="";$("assessmentEvidence").value="";$("assessmentProgressFill").style.width=((areaIndex+levelIndex/3)/group.length*100)+"%";$("assessmentProgressText").textContent=domain.subject+" · "+(levelIndex+1)+" of 3";$("assessmentContinue").textContent=levelIndex===2?"Save and move on":"Save and continue";}
function next(){const outcome=picked()?.value;if(!outcome){$("assessmentNote").textContent="Tap what you saw first.";$("assessmentOutcome").querySelector("input").focus();return;}status.hidden=true;const domain=assessment[child.age_band][areaIndex],task=domain.levels[levelIndex];results.push({department:domain.department,skill:task.skill,starting_level:outcome,evidence:(task.prompt+" "+$("assessmentEvidence").value.trim()).trim().slice(0,600)});if(outcome==="confident"||levelIndex===2){areaIndex++;levelIndex=0;}else levelIndex++;renderTask();toTop();}
/* The next challenge starts at the top of the card, so bring that into view on a phone. */
function toTop(){$("profileCard").scrollIntoView({behavior:"smooth",block:"start"});}
function skip(){status.hidden=true;const domain=assessment[child.age_band][areaIndex];const task=domain.levels[levelIndex];results.push({department:domain.department,skill:task.skill,starting_level:"not_yet_observed",evidence:"Skipped during initial assessment."});if(levelIndex===2){areaIndex++;levelIndex=0;}else levelIndex++;renderTask();toTop();}
function start(c){child=c;areaIndex=0;levelIndex=0;results=[];status.hidden=true;chooser.hidden=true;area.hidden=false;$("assessmentFinish").hidden=true;$("assessmentArea").querySelector(".assessment-task").hidden=false;renderTask();}
async function init(){const found=await openChild(status,{onlyChild:true});if(found)start(found);}
$("assessmentOutcome").addEventListener("change",()=>{$("assessmentNote").textContent="";});
$("assessmentContinue").addEventListener("click",next);$("assessmentSkip").addEventListener("click",skip);
$("assessmentSave").addEventListener("click",async()=>{if(!results.length){showStatus("Complete at least one observation before saving.");return;}$("assessmentSave").disabled=true;$("assessmentSave").textContent="Saving…";const {error}=await invoke("family",{action:"save_profile",child_id:child.id,results},{as:"parent"});$("assessmentSave").disabled=false;$("assessmentSave").textContent="Save Learning Profile";if(error){showStatus(error.message);return;}showStatus("Learning Profile saved. Your child's starting observations are ready in the family dashboard.",{href:"dashboard.html",label:"Return to family dashboard"});$("assessmentArea").hidden=true;});
init();