import {ages,openChild} from "./child-tools.js";
const {invoke}=window.SmartStart;
const $=id=>document.getElementById(id),status=$("toolStatus"),content=$("toolContent");
const {el}=window.SmartStart,note=(target,text)=>target.append(el("p",{class:"record-note",text}));
const outcomes={independent:"Used it on their own",with_support:"Used it with some help",not_yet:"Not yet"};
const examples={"2-3":{"english":[["Beginning sounds","Say /m/. Which word begins with /m/: moon, sun or cup?"],["Letter recognition","Show B, S and T. Ask your child to find S."]],"maths":[["Counting objects","Put 4 blocks down, add 1 more and ask how many altogether."],["Shapes","Show a triangle and a circle. Which one has three sides?"]],"reading":[["Naming pictures","Show a bus, spoon and banana. Find the vehicle and say what it is used for."],["Book handling","Show the front cover of a familiar book and turn to the next page."]]},"3-4":{"english":[["Rhyme and sound awareness","Say cat, hat and sun. Ask which two rhyme and what part sounds the same."],["Following directions","Ask your child to touch their head, then clap twice. Which action came first?"]],"maths":[["Pattern reasoning","Make a red, blue, blue pattern. Ask your child to continue it for three turns and tell you which part repeats."],["Missing quantity","Show 5 counters, hide 3 under a cup and leave 2 showing. Ask how many are hidden and how they know."]],"reading":[["Inference with familiar clues","Say: 'The ground was wet and Tola's umbrella was dripping.' Ask what may have happened and which clues helped."],["Story sequencing","Tell three familiar actions in mixed order, such as eat, wash hands and dry hands. Ask your child to put them in order."]]},"4-5":{"english":[["CVC blending","Blend /d/ /o/ /g/ and say the word."],["Letter sounds","Show f, m and t. Ask your child to say each sound."]],"maths":[["Counting in twos","Continue: 12, 14, 16, __, 20."],["Comparing numbers","Which is greater, 13 or 9? Explain how you know."]],"reading":[["Prediction","The sky grew dark and the wind grew stronger. What might happen next? Which clues helped?"],["Simple sentences","Read: 'The little bird sat inside its nest.' Where did the bird sit?"]]},"5-6":{"english":[["Digraphs","Which word begins with /ch/: chair, fish or sun?"],["Blending","Blend /sh/ /o/ /p/ to make a word."]],"maths":[["Number bonds","Complete 9 + __ = 15. Show how you found the missing number."],["Addition","A child has 8 beads and gets 6 more. How many now?"]],"reading":[["Inference","Tunde put on boots and picked up an umbrella. What might the weather be like? Which clues helped?"],["Retrieval","Read a short two-sentence story and ask for one detail stated in it."]]},"6-7":{"english":[["Syllables","Say 'banana' slowly. Ask your child to clap each part and count them."],["Prefixes","Ask what un- does to the word 'happy', then use 'unhappy' in a sentence."]],"maths":[["Arrays","Arrange 3 rows of 5 counters. Ask how many there are and how the rows help."],["Fractions","Fold a paper circle into four equal parts. Ask what one part is called."]],"reading":[["Cause and effect","Say: 'The ice melted because it was left in the sun.' Ask what happened and why."],["Vocabulary in context","Say: 'The bag was so heavy that Musa had to drag it.' Ask what 'drag' means and which clue helps."]]},"7-8":{"english":[["Pronouns","Replace 'the players' with a pronoun: 'The players are ready.'"],["Commas in a list","Write a sentence naming three fruits, using commas correctly."]],"maths":[["Place value","What is the value of 7 in 572? Explain its position."],["Multiplication","There are 5 bags with 4 oranges in each. How many altogether?"]],"reading":[["Cause and effect","The lights went out, so Kemi lit a candle. Why did she light it?"],["Inference","Musa checked the clock, picked up his bag and hurried outside. What can you infer?"]]}};const child=await openChild(status);
if(child){
 $("childName").textContent=child.nickname;$("childAge").textContent=ages(child.age_band);content.hidden=false;
 let index=0,current=null;
 const area=$("checkArea"),prompt=$("freshPrompt"),evidence=$("checkEvidence"),save=$("saveCheck"),form=$("checkForm"),records=$("checkRecords"),saved=$("checkStatus");
 // There is always an example ready, so nobody has to ask for the first one.
 function next(){
  const list=examples[child.age_band]?.[area.value]||[];
  current=list.length?list[index++%list.length]:null;
  prompt.textContent=current?current[1]:"There's no example for this age group yet.";$("freshExample").hidden=list.length<2;
 }
 $("freshExample").addEventListener("click",()=>{saved.textContent="";next();});
 area.addEventListener("change",()=>{index=0;saved.textContent="";next();});
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!current||!evidence.value.trim())return;
  save.disabled=true;save.textContent="Saving…";
  const {error}=await invoke("family",{action:"save_check",child_id:child.id,department:area.value,skill:current[0],outcome:form.elements.outcome.value,evidence:(current[1]+" Child's response: "+evidence.value.trim()).slice(0,600)},{as:"parent"});
  save.disabled=false;save.textContent="Save this check";saved.textContent=error?error.message:"Saved. Here's another example if you'd like one.";
  if(error)return;
  evidence.value="";form.elements.outcome.forEach(choice=>{choice.checked=false;});next();await loadChecks();
 });
 async function loadChecks(){
  const {data,error}=await invoke("family",{action:"learning",child_id:child.id},{as:"parent",retry:true});
  records.replaceChildren();
  if(error){note(records,"We couldn't load earlier checks just now.");return;}
  const checks=data.records.filter(r=>r.record_type==="understanding_check").slice(0,20);
  if(!checks.length)note(records,"No checks saved yet.");
  checks.forEach(r=>{
   const said=String(r.evidence||"").split("Child's response: ")[1];
   records.append(el("div",{class:"way-record-row"},el("strong",{text:r.skill}),el("time",{text:new Date(r.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}),
    el("span",{text:(outcomes[r.outcome]||r.outcome)+(said?". “"+said.trim()+"”":"")})));
  });
 }
 next();await loadChecks();
}
