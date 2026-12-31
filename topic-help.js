(function(){
 const p=new URLSearchParams(location.search),topic=(p.get("topic")||"this skill").slice(0,120),dept=p.get("department")||"",age=p.get("age")||"",question=p.get("question")||"",passage=p.get("passage")||"";
 const title=document.getElementById("topicTitle"),intro=document.getElementById("topicIntro"),steps=document.getElementById("topicSteps"),practice=document.getElementById("topicPractice"),original=document.getElementById("topicQuestion"),tutor=document.getElementById("topicTutoring"),again=document.getElementById("topicTryAgain"),back=document.getElementById("topicBack");
 const patterns=[
  [/blend|cvc|phon|sound|digraph|vowel|rhyme|letter|ck/i,"Listen for the sounds in the word. Say each sound clearly, then blend them from left to right. If two letters work together, keep them together as one sound.","Stretch the word slowly, tap once for each sound you hear, then say the whole word smoothly.","Say /s/ /u/ /n/. Blend the sounds. What word do they make?"],
  [/count|number|sequence|addition|add|subtraction|take away|multiplication|times|division|share|fraction|place value|bond|measure|money|time/i,"Use objects, drawings or a number line to make the maths visible. Work out what the question is asking before choosing an operation.","Show the amount with counters or quick drawings. Move or group them, then count again to check.","Make 8 with two groups. How many different ways can you split 8?"],
  [/inference|predict|comprehension|retrieval|story|reading|detail|main idea|cause|effect|sequence|author|character|summari/i,"Go back to the words in the story. Find a clue, say what it tells you, and connect that clue to your answer. A strong answer can point to evidence.","Ask: What do I know? Which words show it? What might that mean?","Read: “Mina took an umbrella and wore her boots.” What might the weather be like? Which clues helped?"],
  [/shape|geometry|pattern|sort|classif|position/i,"Look at the features, not just the name. Count sides and corners, compare sizes, or find the part that repeats.","Describe what you notice. Sort examples by one feature, then explain why each one belongs.","A shape has four straight sides and four corners. What shapes could it be?"],
  [/punctuation|comma|sentence|writing|spelling|pronoun|verb|noun|adjective|adverb|conjunction|contraction|grammar|tense|capital/i,"Read the whole sentence aloud. Check who or what it is about, what is happening, and which punctuation marks help the reader understand it.","Build a sentence orally first. Then check its capital letter, word order and ending punctuation.","Say a sentence about a dog that is running. What is the naming word? What is the action word?"],
  [/vocab|meaning|word/i,"Read the word in its sentence. Look at the words around it for clues, then replace it with a word you know and see whether the sentence still makes sense.","Read the sentence before and after the unfamiliar word. Ask what those details suggest.","“The brittle twig snapped.” If it snapped easily, what might brittle mean?"]
 ];
 const match=patterns.find(([re])=>re.test(topic+" "+question));
 const teaching=match?match[1]:"Read the instruction slowly, pick out the important information and explain what you think the question is asking. Try a small example before attempting the full task.";
 const practiceText=match?match[3]:"Use a familiar object or everyday example. Ask your child to show an answer, then explain how they know.";
 title.textContent="Let's understand "+topic.toLowerCase();
 intro.textContent="A wrong answer does not mean your child cannot do it. It shows us what to practise next"+(age?" for ages "+age.replace("-", "–"):"")+".";
 const list=match?[["Notice",teaching],["Work it out",match[2]],["Check", "Ask your child to explain their thinking. If the answer changes, ask what clue helped them decide."]]:[["Notice","Read the question and identify the skill it is testing."],["Work it out","Try a smaller example with objects, pictures or spoken steps."],["Check","Ask your child to explain their thinking and check the answer another way."]];
 list.forEach(([heading,copy],i)=>{const row=document.createElement("div");row.className="topic-step";const n=document.createElement("b");n.textContent=String(i+1);const body=document.createElement("p");const strong=document.createElement("strong");strong.textContent=heading+": ";body.append(strong,copy);row.append(n,body);steps.append(row);});
 practice.textContent=practiceText;
 if(question||passage){original.hidden=false;original.textContent=(passage?"Story: "+passage+" ":"")+(question?"Original question: "+question:"");}
 const q=new URLSearchParams({topic,department:dept,age});tutor.href="booking.html?"+q.toString();
 const activityPage={english:"english.html",maths:"maths.html",reading:"reading.html"}[dept]||"learning-corner.html";
 again.href=activityPage+(age?"?age="+encodeURIComponent(age):"");
 back.href=again.href;
 document.title="Learn "+topic+" | ONI'S Smart Start";
})();