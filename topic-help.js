(function(){
 const p=new URLSearchParams(location.search),get=k=>(p.get(k)||"").trim(),topic=get("topic")||"this skill",dept=get("department"),age=get("age"),question=get("question"),passage=get("passage"),task=get("task"),teaching=get("teaching"),example=get("example"),answer=get("answer"),choices=get("choices"),feedback=get("feedback");
 const $=id=>document.getElementById(id),title=$("topicTitle"),intro=$("topicIntro"),steps=$("topicSteps"),practice=$("topicPractice"),original=$("topicQuestion"),tutor=$("topicTutoring"),again=$("topicTryAgain"),back=$("topicBack");
 const add=(heading,copy)=>{const row=document.createElement("div");row.className="topic-step";const n=document.createElement("b");n.textContent=String(steps.children.length+1);const body=document.createElement("p"),strong=document.createElement("strong");strong.textContent=heading+": ";body.append(strong,copy);row.append(n,body);steps.append(row);};
 title.textContent="Let's understand "+topic.toLowerCase();
 intro.textContent="Let's look closely at the exact question and work out how to solve it"+(age?" · Ages "+age.replace("-", "–"):"")+".";
 steps.replaceChildren();
 if(teaching)add("Remember this",teaching);
 if(question||task)add("What the question is asking",task||question);
 if(passage)add("Look back at the text",passage);
 if(example)add("A worked example",example);
 if(answer)add("Check the answer",answer);
 if(feedback)add("Why this is correct",feedback);
 if(!teaching&&!example&&!answer&&!feedback){
  const lower=(topic+" "+question+" "+task).toLowerCase();
  if(/ck|digraph/.test(lower)){add("Focus on the spelling team","In words such as duck and sock, c and k sit together at the end to spell one /k/ sound. Say the whole word, then listen for that final sound.");}
  else if(/count.*two|twos|2,\s*4|skip count/.test(lower)){add("Count in equal jumps","Counting in twos means adding 2 each time. Say 2, 4, 6, 8. Each number is two more than the one before it.");}
  else if(/blend|cvc|phon|sound/.test(lower)){add("Listen and blend",answer?"The answer is "+answer+". Say the individual sounds in order, then slide them together smoothly to hear the whole word.":"Say each sound in order, then slide them together without long pauses. For example, /s/ /u/ /n/ becomes sun.");}
  else if(/add|altogether|more|sum|plus/.test(lower)){add("Combine the amounts","Start with one amount. Count on the second amount, or put the two groups together and count every object once.");}
  else if(/subtract|remain|left|take away|fewer/.test(lower)){add("Take away carefully","Start with the total. Remove or cross out the amount being taken away, then count what remains.");}
  else if(/inference|infer|clue|predict/.test(lower)){add("Use evidence","Find the exact words or details that act as clues. Use those clues to explain what you think, rather than guessing.");}
  else if(/rhym/.test(lower)){add("Listen to the ending",answer?"The matching word is "+answer+". Say both words aloud and listen to the sound from the vowel to the end.":"Say both words aloud. Rhyming words have the same ending sound, even when their first sounds are different.");}
  else if(/shape|side|corner|triangle|square|rectangle/.test(lower)){add("Check the features",answer?"The answer is "+answer+". Trace around it and count its sides and corners to check that it matches the question.":"Trace around the shape and count its straight sides and corners. Use those features to identify it.");}
  else if(/sentence|capital|punctuation|question mark|verb|noun|tense/.test(lower)){add("Check how the sentence works","Read the whole sentence. Check its word order, what it tells us, and the punctuation needed at the end.");}
  else if(answer){add("Use the answer as evidence","The correct answer is "+answer+". Compare it with the question and the choices. Explain which detail makes this answer fit and why the other choices do not.");}\n  else if(question||task){add("Work it out","Break this particular question into smaller steps. Point to the information you need, show it with objects or a drawing, and explain each step aloud.");}
  else add("Work it out","Use a small example from this same skill. Show each step and explain why it works.");
 }
 practice.textContent=answer?"Try it again without looking: "+(task||question||"the same skill"):"Try a new example using the same skill. Explain how you know your answer is right.";
 if(question||task||passage){original.hidden=false;original.textContent=(passage?"Story or information: "+passage+" ":"")+(task?"Task: "+task+" ":"")+(question?"Question: "+question:"");}
 const q=new URLSearchParams({topic,department:dept,age});tutor.href="booking.html?"+q.toString();
 const activityPage={english:"english.html",maths:"maths.html",reading:"reading.html"}[dept]||"learning-corner.html";
 again.href=activityPage+(age?"?age="+encodeURIComponent(age):"");back.href=again.href;document.title="Learn "+topic+" | ONI'S Smart Start";
})();