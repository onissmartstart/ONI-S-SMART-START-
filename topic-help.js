(function(){
 const p=new URLSearchParams(location.search);
 const get=k=>(p.get(k)||"").slice(0,1600);
 const clean=s=>String(s||"").trim().replace(/\\s+/g," ");
 const topic=clean(get("topic"))||"this skill",skill=clean(get("skill"))||topic,dept=get("department"),age=get("age");
 const question=clean(get("question")||get("task")),passage=clean(get("passage")),answer=clean(get("answer")),wrong=clean(get("wrongAnswer"));
 const choices=get("choices").split(" | ").map(clean).filter(Boolean),teaching=clean(get("teaching")),example=clean(get("example")),explanation=clean(get("explanation")),type=get("type");
 const $=id=>document.getElementById(id),title=$("topicTitle"),intro=$("topicIntro"),steps=$("topicSteps"),practice=$("topicPractice"),original=$("topicQuestion"),tutor=$("topicTutoring"),again=$("topicTryAgain"),back=$("topicBack");
 const phonics=/phon|sound|blend|cvc|digraph|vowel|letter|rhyme|syllable/i.test(skill+" "+question);
 const maths=/math|count|number|add|subtract|multiply|divide|fraction|shape|pattern|measure|time|money|share/i.test(skill+" "+question);
 const reading=/read|story|comprehension|infer|predict|retriev|character|sequence|passage|clue/i.test(skill+" "+question);
 const grammar=/grammar|punct|sentence|noun|verb|adjective|pronoun|tense|capital|spelling|writing/i.test(skill+" "+question);
 title.textContent=question?"Let's work through this exact question":"Let's understand "+skill.toLowerCase();
 intro.textContent=wrong?"You chose “"+wrong+"”. Let's compare that choice with the question and see what the question is really asking.":question?"This is the question you missed. We will unpack its important words, work through the thinking and check why the answer fits.":"Let's focus on "+skill+" using a clear example.";
 steps.replaceChildren();
 function add(label,copy){if(!copy)return;const row=document.createElement("div");row.className="topic-step";const n=document.createElement("b");n.textContent=String(steps.children.length+1);const body=document.createElement("p"),strong=document.createElement("strong");strong.textContent=label+": ";body.append(strong,document.createTextNode(copy));row.append(n,body);steps.append(row);}
 if(question)add("The question",question);
 if(wrong)add("Your answer","“"+wrong+"” is the choice you made. Keep it in mind while we check the clue and the rule the question is testing.");
 if(choices.length)add("Check every option",choices.map(c=>(c===answer?"✓ ":"• ")+c).join("   "));
 if(passage)add("Read the evidence",passage);
 if(teaching)add("The idea you need",teaching);
 if(example)add("A worked example",example);
 if(explanation)add("Why the answer is correct",explanation);
 else if(answer){
  let worked="";
  if(type==="matching")worked="Match by meaning, not by position. Start with the pair you know, then check each remaining pair. The correct matches are: "+answer+".";
  else if(type==="multi")worked="This asks you to select every correct response, not just one. Check each option against the instruction separately. The complete correct set is: "+answer+".";
  else if(type==="truefalse")worked="Turn the statement into a claim and test it against the information in the question. The statement is "+answer+".";
  else if(type==="order")worked="Look for the event or step that must happen first. Then ask what can happen next. The correct sequence is: "+answer+".";
  else if(type==="sort")worked="Choose the category by checking the defining feature of each item. The correct groups are: "+answer+".";
  else if(type==="fill")worked="Work out what belongs in the missing space. Read the whole question again with "+answer+" in the gap and check that it makes sense and answers exactly what was asked.";
  else if(phonics)worked="Say the word slowly and listen for each sound. Keep the sounds in the same order, then blend them smoothly. The answer is "+answer+".";
  else if(maths)worked="Represent the quantities in the question with counters or a drawing. Do the operation one step at a time, then check the result against the question. The answer is "+answer+".";
  else if(reading)worked="Find the sentence or detail in the passage that supports the answer. Do not choose something just because it sounds possible. The answer is "+answer+".";
  else if(grammar)worked="Read the complete sentence and check the job each word or punctuation mark is doing. Test the answer in the sentence. The answer is "+answer+".";
  else worked="Compare the answer with the instruction word in the question. Check that it satisfies the whole task, not just one familiar word. The answer is "+answer+".";
  add("Let's work it out",worked);
 }
 if(answer)add("Check the correct answer","The correct answer is: "+answer+".");
 if(wrong&&answer&&wrong.toLowerCase()!==answer.toLowerCase())add("What to notice","“"+wrong+"” does not answer the question as accurately as “"+answer+"”. Point to the word, clue, number or feature that makes the difference.");
 practice.textContent=question&&answer?"Try the same question again without looking at the answer. Then explain aloud: “I chose "+answer+" because…”. Finally, change one detail in the question and see whether the answer changes.":question?"Say what the question is asking in your own words. Underline or point to its clue, then solve it one step at a time.":"Practise "+skill+" with a fresh example and explain how you know.";
 if(original&&(question||passage)){original.hidden=false;original.textContent=(passage?"Passage: "+passage+"\n":"")+(question?"Question: "+question:"")+(wrong?"\nYour answer: "+wrong:"")+(choices.length?"\nOptions: "+choices.join(" · "):"");}
 const params=new URLSearchParams({topic:skill,department:dept,age});tutor.href="booking.html?"+params.toString();
 const activityPage={english:"english.html",maths:"maths.html",reading:"reading.html"}[dept]||"learning-corner.html";
 again.href=activityPage+(age?"?age="+encodeURIComponent(age):"");back.href=again.href;document.title="Question help: "+skill+" | ONI'S Smart Start";
})();