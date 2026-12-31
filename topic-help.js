(function(){
 const p=new URLSearchParams(location.search);
 const get=k=>(p.get(k)||"").slice(0,1800);
 const clean=s=>String(s||"").trim().replace(/\s+/g," ");
 const topic=clean(get("topic"))||"this skill",skill=clean(get("skill"))||topic,dept=get("department"),age=get("age");
 const question=clean(get("question")||get("task")),passage=clean(get("passage")),answer=clean(get("answer")),wrong=clean(get("wrongAnswer"));
 const choices=get("choices").split(" | ").map(clean).filter(Boolean),teaching=clean(get("teaching")),example=clean(get("example")),explanation=clean(get("explanation")),type=get("type");
 const $=id=>document.getElementById(id),title=$("topicTitle"),intro=$("topicIntro"),steps=$("topicSteps"),practice=$("topicPractice"),original=$("topicQuestion"),tutor=$("topicTutoring"),again=$("topicTryAgain"),back=$("topicBack");
 const all=skill+" "+topic+" "+question+" "+teaching;
 const maths=dept==="maths"||/math|count|number|add|subtract|multiply|divide|fraction|shape|pattern|measure|time|money|share/i.test(all);
 const phonics=/phon|sound|blend|cvc|digraph|vowel|letter|rhyme|syllable/i.test(all);
 const reading=dept==="reading"||/read|story|comprehension|infer|predict|retriev|character|sequence|passage|clue/i.test(all);
 const grammar=dept==="english"||/grammar|punct|sentence|noun|verb|adjective|pronoun|tense|capital|spelling|writing/i.test(all);
 title.textContent=question?"Let's work through this step by step":"Let's understand "+skill.toLowerCase();
 intro.textContent=wrong?"You chose “"+wrong+"”. Let's learn the method, spot the clue and work out the answer together.":"We will learn what the question is asking, how to choose a method and how to check the answer.";
 steps.replaceChildren();
 function add(label,copy){if(!copy)return;const row=document.createElement("div");row.className="topic-step";const n=document.createElement("b");n.textContent=String(steps.children.length+1);const body=document.createElement("p"),strong=document.createElement("strong");strong.textContent=label+": ";body.append(strong,document.createTextNode(copy));row.append(n,body);steps.append(row);}
 if(question)add("Read the question",question);
 if(wrong)add("Your first answer","You chose “"+wrong+"”. That is our starting point. We will compare it with the clues and the method rather than simply memorising another answer.");
 if(maths){
  const nums=(question.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  const q=question.toLowerCase();
  let op=/\b(shared? equally|share equally|among|each child|each person|divide|divided|groups? of equal)\b/.test(q)?"divide":/\b(groups? of|times as many|rows? of|bags? with|boxes? with|\d+\s*[×x])\b/.test(q)?"multiply":/\b(left|remain|remaining|how many more|difference|take away|gave away|spent|lost|fewer|less than)\b/.test(q)?"subtract":(/\b(altogether|in all|total|combined|together|more|added)\b/.test(q)||(/\band\b/.test(q)&&nums.length>=2&&/\bhow many\b/.test(q)))||/[+] /.test(question)?"add":"";
  if(!op&&/[−-]/.test(question))op="subtract";if(!op&&/[×x]/.test(question))op="multiply";if(!op&&/[÷/]/.test(question))op="divide";
  const names={add:"addition (+)",subtract:"subtraction (−)",multiply:"multiplication (×)",divide:"division (÷)"};
  if(op){
   const clues={add:"Words such as “altogether”, “in all”, “total” and, in a combining question, “and” tell us that separate amounts are being put together.",subtract:"Words such as “left”, “remain”, “fewer” or “gave away” tell us that an amount is being taken from a starting amount.",multiply:"“Each” or “groups of” can tell us that equal groups are involved. Repeated addition can be shortened using multiplication.",divide:"“Shared equally” or “among” tells us to split a total into equal groups or find how many each group receives."};
   add("Spot the clue",clues[op]);
   add("Choose the operation","This is "+names[op]+".");
   if(nums.length>=2){
    const a=nums[0],b=nums[1];let result=op==="add"?a+b:op==="subtract"?a-b:op==="multiply"?a*b:a/b;
    const symbol={add:"+",subtract:"−",multiply:"×",divide:"÷"}[op];
    add("Write the number sentence",a+" "+symbol+" "+b+" = ?");
    if(op==="add"&&Number.isInteger(a)&&Number.isInteger(b)&&b>0&&b<=20){
     const bridge=Math.min(b,10-(a%10||0));if(a%10!==0&&bridge>0&&bridge<b)add("Make a ten first",a+" + "+bridge+" = "+(a+bridge)+". There are "+(b-bridge)+" more to add.");
    }
    if(op==="subtract"&&Number.isInteger(a)&&Number.isInteger(b)&&a>=b)add("Count back or take away","Start at "+a+" and take away "+b+". You can use counters, a number line or count backwards in steps.");
    if(op==="multiply")add("Think in equal groups", "Make "+a+" groups with "+b+" in each group (or "+b+" groups of "+a+"). Add the equal groups to find the total.");
    if(op==="divide")add("Share into equal groups","Draw "+b+" groups and share "+a+" objects one at a time. Check that every group has the same amount.");
    if(Number.isFinite(result))add("Calculate and check",a+" "+symbol+" "+b+" = "+result+". Check by using the opposite operation where possible.");
   }else add("Work it out","Use counters, a drawing or a number line to show the quantities. Complete the number sentence and check that your result answers the question.");
  }else{
   add("Find what the question wants","Look for the quantity or fact you need to find. Decide whether you are joining, taking away, making equal groups, sharing, comparing or spotting a pattern.");
   add("Show your thinking","Draw the quantities or use objects. Label each part, choose the operation that matches the situation, then calculate.");
  }
  if(answer){const unitMatch=question.match(/how many\s+([a-z]+(?:\s+[a-z]+)?)/i);const unit=unitMatch?unitMatch[1].replace(/[?.!,;:]+$/,""):"";const answerWithUnit=unit&&!new RegExp("\\b"+unit+"\\b","i").test(answer)?answer+" "+unit:answer;add("Answer to this question",answerWithUnit+". Say what the number represents and include the correct unit or object.");}
  let ex=example;
  if(!ex&&nums.length>=2&&op){
   const a=nums[0],b=nums[1],x=op==="subtract"?a+1:op==="divide"?(b*Math.max(2,Math.round(a/b))):Math.max(1,a-1),y=op==="subtract"?Math.max(1,b-1):op==="divide"?b:Math.max(1,b-1),sym={add:"+",subtract:"−",multiply:"×",divide:"÷"}[op];
   const val=op==="add"?x+y:op==="subtract"?x-y:op==="multiply"?x*y:x/y;
   ex="There are "+x+" red counters and "+y+" blue counters. How many counters are there altogether? "+x+" + "+y+" = "+val+".";
   if(op==="subtract")ex="A child has "+x+" stickers and gives away "+y+". How many remain? "+x+" − "+y+" = "+val+".";
   if(op==="multiply")ex="There are "+x+" bags with "+y+" oranges in each. "+x+" × "+y+" = "+val+" oranges.";
   if(op==="divide"){const each=x/y;ex=x+" objects are shared equally among "+y+" children. "+x+" ÷ "+y+" = "+each+", so each child receives "+each+" objects.";}
  }
  if(ex)add("A relevant example",ex);
 }else if(phonics){
  add("Listen for the sounds","Say the word slowly. Listen for the first, middle and final sounds. Do not add an extra vowel sound to a consonant.");
  add("Map each sound","Point to or move one counter for each sound you hear. If two letters make one sound, keep those letters together.");
  add("Blend the sounds","Say the sounds in order, then say them closer together until you can hear the whole word.");
  if(answer)add("Check the word","The answer is "+answer+". Say it aloud and check that every sound matches the letters.");
  add("A relevant example",example||"For “ship”, the sounds are /sh/ /i/ /p/. The letters sh work together to make one sound. Blend them: sh-i-p, ship.");
 }else if(reading){
  add("Read the whole text","Read the sentence or passage carefully. Do not choose an answer just because it sounds sensible.");
  add("Find the key words","Circle the names, actions, time words or details that connect directly to what the question asks.");
  add("Find the evidence",passage?"Look back at this passage: “"+passage+"”. Point to the exact words that support your answer.":"Go back to the sentence that gives you the information. Point to the words that prove your answer.");
  add("Explain the link","Tell how the evidence answers the question. For an inference, combine a clue from the text with what you already know.");
  if(answer)add("Check your answer",answer+". Make sure the passage supports it.");
  add("A relevant example",example||"Text: “Ada put on her coat and wrapped a scarf around her neck.” Question: How might the weather feel? Find the clues (coat and scarf), then explain what they suggest.");
 }else if(grammar){
  add("Read the whole sentence","Do not judge a word on its own. Read the complete sentence so you understand its meaning.");
  add("Identify the job","Ask what the question wants you to find: a naming word, action word, describing word, joining word, punctuation mark or a correctly formed sentence.");
  add("Test the choice","Put the option into the sentence. Read it aloud and check that the grammar, meaning and punctuation all work.");
  if(teaching)add("Remember this rule",teaching);
  if(answer)add("Check the answer",answer+". Explain what makes it fit the sentence.");
  add("A relevant example",example||"In “The happy dog barked loudly”, dog names an animal, happy describes the dog, and barked tells what it did.");
 }else{
  add("Understand the task","Say in your own words what the question is asking you to find, match, order, explain or choose.");
  add("Look for the useful clue","Use the key word, picture, example or information in the question. Ignore details that do not help solve the task.");
  if(teaching)add("Learn the idea",teaching);
  if(example)add("A relevant example",example);
  if(answer)add("Check the answer",answer+". Explain which clue helped you decide.");
 }
 if(explanation)add("Why this answer fits",explanation);
 if(choices.length)add("Compare the choices",choices.map(c=>(c.toLowerCase()===answer.toLowerCase()?"✓ ":"• ")+c).join("   "));
 if(wrong&&answer&&wrong.toLowerCase()!==answer.toLowerCase())add("Learn from the difference","Your choice was “"+wrong+"”. Compare it with “"+answer+"”. Which clue or step shows that the correct answer fits the whole question?");
 practice.textContent=question?"Now try the original question again without looking at the worked steps. Explain each step aloud. Then solve the new example using the same method.":"Practise "+skill+" with a new example. Explain how you know, not just what you chose.";
 if(original&&(question||passage)){original.hidden=false;original.textContent=(passage?"Passage: "+passage+"\n":"")+(question?"Question: "+question:"")+(wrong?"\nYour answer: "+wrong:"")+(choices.length?"\nOptions: "+choices.join(" · "):"");}
 const params=new URLSearchParams({topic:skill,department:dept,age});tutor.href="booking.html?"+params.toString();
 const activityPage={english:"english.html",maths:"maths.html",reading:"reading.html"}[dept]||"learning-corner.html";
 again.href=activityPage+(age?"?age="+encodeURIComponent(age):"");back.href=again.href;document.title="Step-by-step help: "+skill+" | ONI'S Smart Start";
})();