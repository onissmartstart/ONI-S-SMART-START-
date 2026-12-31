(function(){
 const p=new URLSearchParams(location.search);
 const get=k=>(p.get(k)||"").slice(0,1600);
 const topic=get("topic")||"this skill",skill=get("skill")||topic,dept=get("department"),age=get("age"),question=get("question"),passage=get("passage"),answer=get("answer"),choices=get("choices").split(" | ").filter(Boolean),teaching=get("teaching"),example=get("example"),explanation=get("explanation"),task=get("task");
 const $=id=>document.getElementById(id);
 const title=$("topicTitle"),intro=$("topicIntro"),steps=$("topicSteps"),practice=$("topicPractice"),original=$("topicQuestion"),tutor=$("topicTutoring"),again=$("topicTryAgain"),back=$("topicBack");
 const clean=s=>String(s||"").trim().replace(/\s+/g," ");
 const answerText=clean(answer);
 const q=clean(question||task);
 const isPhonics=/phon|sound|blend|cvc|digraph|vowel|letter|rhyme|syllable|ck/i.test(skill+" "+q);
 const isMath=/math|count|number|add|subtract|multiply|divide|fraction|shape|pattern|measure|time|money|share/i.test(skill+" "+q);
 const isReading=/read|story|comprehension|infer|predict|retriev|character|sequence|passage|clue/i.test(skill+" "+q);
 const isGrammar=/grammar|punct|sentence|noun|verb|adjective|pronoun|tense|capital|spelling|writing/i.test(skill+" "+q);
 title.textContent=q?"Let's solve this question":"Let's understand "+skill.toLowerCase();
 intro.textContent=q?"You were working on this exact question. Let's look at what it asks, identify the clue and see why the answer fits." : "Let's focus on the skill: "+skill+".";
 steps.replaceChildren();
 function addStep(label,copy){const row=document.createElement("div");row.className="topic-step";const n=document.createElement("b");n.textContent=String(steps.children.length+1);const body=document.createElement("p");const strong=document.createElement("strong");strong.textContent=label+": ";body.append(strong,copy);row.append(n,body);steps.append(row);}
 if(q)addStep("Read the question",q);
 if(choices.length)addStep("Look at the options","Compare each option with the question. Cross out any option that does not answer exactly what was asked: "+choices.join(", ")+".");
 if(teaching)addStep("Remember this idea",teaching);
 else if(isPhonics)addStep("Listen for the sounds","Say the word slowly. Identify each sound you can hear, then blend the sounds without adding extra vowel sounds.");
 else if(isMath)addStep("Show the maths","Use the numbers or objects named in the question. Draw, group, count or calculate one step at a time, then check that your result answers the question.");
 else if(isReading)addStep("Find the evidence","Return to the passage and point to the exact word or sentence that supports the answer. For an inference, connect that clue to what you already know.");
 else if(isGrammar)addStep("Check how the words work","Read the whole sentence. Identify the job of the word or punctuation mark asked about, then check that it makes the sentence correct and clear.");
 else addStep("Work from the clue","Use the key word or detail in the question. Explain what it means and how it helps you choose an answer.");
 if(answerText){
  addStep("The correct answer",answerText);
  let why=clean(explanation||example);
  if(!why){
   if(isPhonics)why="Say "+answerText+" aloud and listen for the sound or spelling pattern named in the question. Check that the sounds match the letters in the word.";
   else if(isMath)why="Use the numbers and operation in the question to check "+answerText+". Show the working with objects, a drawing or a number line so your child can see why it is correct.";
   else if(isReading)why="Check "+answerText+" against the passage. The answer should be supported by the detail or clue in the text, not just a guess.";
   else if(isGrammar)why="Put "+answerText+" back into the original sentence and read it aloud. Check that it does the job the question asks about.";
   else why="Compare "+answerText+" with the exact instruction. It is correct when it answers what the question asks, not just because it looks familiar.";
  }
  addStep("Why it fits",why);
 }else if(explanation)addStep("A useful clue",explanation);
 if(passage)addStep("Use the passage",passage);
 practice.textContent=answerText&&q?"Cover the correct answer. Ask your child to answer the question again, then explain: “Which clue helped you choose "+answerText+"?”":q?"Ask your child to say what the question is asking in their own words, then try it again using the steps above.":"Practise "+skill+" with one new example and ask your child to explain how they know.";
 if(original&&(q||passage)){original.hidden=false;original.textContent=(passage?"Passage: "+passage+"\n":"")+(q?"Question: "+q:"")+(choices.length?"\nOptions: "+choices.join(" · "):"");}
 const params=new URLSearchParams({topic:skill,department:dept,age});
 tutor.href="booking.html?"+params.toString();
 const activityPage={english:"english.html",maths:"maths.html",reading:"reading.html"}[dept]||"learning-corner.html";
 again.href=activityPage+(age?"?age="+encodeURIComponent(age):"");
 back.href=again.href;
 document.title="Question help: "+skill+" | ONI'S Smart Start";
})();