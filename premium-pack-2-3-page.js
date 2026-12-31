(async function(){
 const $=id=>document.getElementById(id),status=$("packStatus"),app=$("packApp");let data={worksheets:{}};
 const supabaseUrl="https://osowkxxfntwpauajaarc.supabase.co",anon="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9",endpoint=supabaseUrl+"/functions/v1/child-access";
 const token=(localStorage.getItem("onis_child_session")||sessionStorage.getItem("onis_child_session")||""),params=new URLSearchParams(location.search),childId=params.get("child"),age=(["2-3","3-4","4-5","5-6","6-7","7-8"].includes(params.get("age"))?params.get("age"):"2-3"),ageCode=age.replace("-","_");
 document.title="Smart Start Plus · Ages "+age+" | ONI'S Smart Start";
 const heroAge=document.querySelector(".pack-hero .pack-kicker");if(heroAge)heroAge.textContent="SMART START PLUS · AGE "+age;
 const collectionAge=document.querySelector("#packApp .pack-toolbar .pack-kicker");if(collectionAge)collectionAge.textContent="YOUR AGE "+age+" COLLECTION";
 const printablesLink=document.getElementById("plusPrintablesLink");if(printablesLink)printablesLink.href="printables.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):"");
 const playStudioLink=document.getElementById("plusPlayStudioLink");if(playStudioLink)playStudioLink.href="play-studio.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):"");
 let ownerPreview=false;
 try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const ownerClient=createClient(supabaseUrl,anon);const {data:{user}}=await ownerClient.auth.getUser();ownerPreview=user?.email?.trim().toLowerCase()==="onissmartstart@gmail.com";}catch(e){ownerPreview=false;}

 let access={},current="english",parentToken="";
 const collections={english:{label:"English & Phonics",intro:"Explore listening, single sounds, early blending, CVC words, the special ck spelling, simple sentences and sound cards.",learn:"A sound is what we hear and say. Letters are the marks we see. We listen carefully, say the sound clearly, then notice it in a word."},maths:{label:"Maths",intro:"Explore number cards 1–20, counting, number recognition, shapes, patterns, comparing, tracing and early operations with real objects.",learn:"Maths begins with real things. Touch, move, compare and count objects before choosing a number or answer."},reading:{label:"Reading",intro:"Enjoy original read-aloud stories, picture talk, listening, story order, prediction, feelings and simple comprehension.",learn:"Reading is making meaning. Listen to the whole idea, build a picture in your mind, find clues and tell what you understand."},bonus:{label:"Bonus: My World",intro:"Discover body parts, colours and the five senses through safe, guided activities.",learn:"We learn about ourselves and the world by noticing, naming and exploring safely."}};

 const ageGuides={
  "2-3":{
   english:{intro:"Sound play, single sounds, early blending, simple CVC words, the ck spelling and first spoken sentences.",learn:"Listen first. Say a short sound, find it in a familiar word and blend only when your child is ready."},
   maths:{intro:"Count real objects, recognise numbers 1–20, match groups to numerals, explore shapes and patterns, and try one more or one less.",learn:"Touch and move real objects as you count. Ask your child to show how they know, not just say a number."},
   reading:{intro:"Original read-aloud stories, picture talk, simple story details, listening, recall and first steps in sequencing.",learn:"Read aloud slowly. Pause, point to a clue and let your child answer by speaking, pointing or acting it out."},
   bonus:{intro:"Discover body parts, colours and the five senses through familiar objects and safe everyday experiences.",learn:"Explore together. Name what you notice, point to it and connect it to something your child knows."}
  },
  "3-4":{
   english:{intro:"Build secure single-sound knowledge, hear first sounds, blend short words and notice familiar spelling patterns.",learn:"Say each sound clearly, then blend it into a whole word. Use objects and pictures to make the word meaningful."},
   maths:{intro:"Recognise numbers to 20, count groups accurately, compare quantities, continue patterns and solve simple one-more problems.",learn:"Move counters one at a time. Ask what changed and how your child can prove the amount."},
   reading:{intro:"Enjoy short original stories, retell events, identify important details and begin to use simple clues.",learn:"Listen to the whole story. Ask what happened, what came first and which detail helped."},
   bonus:{intro:"Explore body functions, colour mixing, the five senses, plants, animals and safe ways to care for the environment.",learn:"Use familiar examples. Invite your child to compare, sort, describe and explain what they notice."}
  },
  "4-5":{
   english:{intro:"Work with ck and other common digraphs, blend and read words, hear spelling patterns and read short meaningful sentences.",learn:"Notice the letters working together. Say the word, find the spelling pattern and use the sentence to check meaning."},
   maths:{intro:"Secure number recognition to 20, match quantities, make ten with counters, explore shapes and explain repeating patterns.",learn:"Use a ten-frame and real counters. Ask how many more are needed and how the child worked it out."},
   reading:{intro:"Read and discuss original stories, sequence events, compare characters, infer simple feelings and use context clues.",learn:"Ask for evidence. A good answer should connect to a word, action or event in the text."},
   bonus:{intro:"Investigate body care, senses, materials, plant needs, simple weather changes and everyday safety.",learn:"Let children handle safe materials, predict what might happen and describe what they observed."}
  },
  "5-6":{
   english:{intro:"Strengthen vowel teams, consonant digraphs, split digraphs, word reading and sentence-level understanding.",learn:"Look closely at the grapheme, blend the whole word and explain how the spelling changes the sound."},
   maths:{intro:"Work with numbers to 20, match quantities, add within 20, compare groups and explain strategies using objects and drawings.",learn:"Build both amounts before calculating. Ask the child to show the parts and explain the total."},
   reading:{intro:"Read longer stories, retrieve details, infer motives, understand vocabulary in context and explain cause and effect.",learn:"Move beyond recall. Ask why something happened and which sentence supports the explanation."},
   bonus:{intro:"Explore the heart, lungs, muscles, materials, plant life cycles, habitats and simple forces in everyday life.",learn:"Connect science ideas to the child's body and surroundings. Ask for a prediction, observation and explanation."}
  },
  "6-7":{
   english:{intro:"Read more complex graphemes, split digraphs, suffixes and prefixes, and explain how spelling patterns help decode words.",learn:"Break unfamiliar words into meaningful parts. Read the sentence again to confirm that it makes sense."},
   maths:{intro:"Recognise numbers to 100, reason with tens and ones, solve addition problems and explain place-value strategies.",learn:"Build numbers with tens and units. Ask the child to explain what each digit represents."},
   reading:{intro:"Develop evidence-based inference, main idea, text structure, character understanding, vocabulary and thoughtful prediction.",learn:"Require evidence. Ask which detail supports the answer and whether another interpretation is possible."},
   bonus:{intro:"Investigate body systems, habitats, food chains, materials, condensation, energy and simple electrical circuits.",learn:"Observe carefully and connect cause with effect. Encourage the child to use the correct scientific words."}
  },
  "7-8":{
   english:{intro:"Explore prefixes, suffixes, complex spelling patterns, word meaning and fluent reading with careful attention to context.",learn:"Study word parts and spelling patterns. Use context to check meaning, then explain how you reached the answer."},
   maths:{intro:"Work with numbers to 999, place value, equal groups, multiplication reasoning, patterns and multi-step thinking.",learn:"Represent a problem with groups, arrays or place-value models before choosing an operation."},
   reading:{intro:"Read original stories and tackle main idea, inference, evidence, vocabulary, comparison and character motivation.",learn:"Separate what the text states from what you infer. Support each inference with evidence."},
   bonus:{intro:"Explore body systems, nutrition, materials, sensory processing, ecosystems, energy and fair scientific testing.",learn:"Use evidence and precise vocabulary. Predict, test one factor at a time and explain the result."}
  }
 };
 for(const [key,guide] of Object.entries(ageGuides[age]||{})){
  collections[key].intro=guide.intro;
  collections[key].learn=guide.learn;
 }
 async function check(code){
  const headers={"Content-Type":"application/json","apikey":anon};
  try{
   const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
   const client=createClient(supabaseUrl,anon);
   const {data:{session}}=await client.auth.getSession();
   parentToken=session?.access_token||"";
  }catch(e){}
  if((childId||ownerPreview)&&parentToken)headers.Authorization="Bearer "+parentToken;
  else if(token)headers["x-child-session"]=token;
  else if(parentToken)headers.Authorization="Bearer "+parentToken;
  const response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({action:"get_pack_content",pack_code:code,child_id:childId})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.allowed||!result.content)return false;
  const subject=code.split("_")[0];
  data[subject]=result.content.items||[];
  data.worksheets[subject]=result.content.worksheets||[];
  return true;
 }
 async function saveProgress(item,attempts){
  if(current==="bonus"||(!token&&!childId)||(!token&&!parentToken))return false;
  const headers={"Content-Type":"application/json","apikey":anon};
  if(token)headers["x-child-session"]=token;else headers.Authorization="Bearer "+parentToken;
  const body={action:"progress",department:current,activity_key:"plus-"+age+":"+item.id,skill:item.area||"Smart Start Plus",activity_title:item.title,attempt_count:attempts,first_try_correct:attempts===1};
  if(!token)body.child_id=childId;
  try{const response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify(body)});return response.ok;}catch(e){return false;}
 }
 const codes={english:"english_"+ageCode,maths:"maths_"+ageCode,reading:"reading_"+ageCode,bonus:"bonus_"+ageCode};
 for(const key of Object.keys(codes)){try{access[key]=await check(codes[key]);}catch(e){access[key]=false;}}
 const available=ownerPreview?Object.keys(codes):Object.keys(codes).filter(k=>access[k]);
 if(!available.length){status.innerHTML='These learning packs are for Smart Start Plus members and families who have purchased the individual pack. <a href="pricing.html">View Smart Start Plus</a> or sign in to the parent account, then return here. If you have already paid, access appears after the owner confirms your payment.';return;}
 if(ownerPreview){const note=document.createElement("p");note.className="owner-preview-note";note.textContent="Owner preview · Ages "+age+" collections are open for review. Parent purchase and membership restrictions remain unchanged.";status.before(note);}
 status.hidden=true;app.hidden=false;addFreeExplore();addOwnerAgeSwitch();
 const tabs=$("packTabs"),list=$("packList"),intro=$("packIntro"),lesson=$("packLesson"),worksheetArea=$("worksheets"),gamesArea=$("packGames");
 const labels={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
 function speak(text){if(!("speechSynthesis" in window)){say("Audio reading is not available in this browser.");return;}speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.rate=.78;utterance.pitch=1.04;speechSynthesis.speak(utterance);}
 function say(text){const feedback=$("lessonFeedback");if(feedback)feedback.textContent=text;}
function addFreeExplore(){
 const panel=document.createElement("section");panel.className="free-explore-panel";
 const copy=document.createElement("div");const h=document.createElement("strong");h.textContent="Want to explore beyond Plus?";const p=document.createElement("p");p.textContent="Your child's free learning library stays available too. Try more free English, Maths and Reading activities at any time.";copy.append(h,p);
 const links=document.createElement("div");links.className="free-explore-links";[["English","english.html?age="+age],["Maths","maths.html?age="+age],["Reading","reading.html?age="+age]].forEach(([label,url])=>{const a=document.createElement("a");a.href=url;a.textContent="Free "+label;links.append(a);});panel.append(copy,links);app.insertBefore(panel,app.querySelector("#packTabs"));
 }
 function addOwnerAgeSwitch(){
  if(!ownerPreview||childId||token)return;
  const wrap=document.createElement("section");wrap.className="owner-age-switch";
  const label=document.createElement("label");label.textContent="Owner preview · Choose an age group ";
  const select=document.createElement("select");select.setAttribute("aria-label","Preview age group");
  ["2-3","3-4","4-5","5-6","6-7","7-8"].forEach(value=>{const option=document.createElement("option");option.value=value;option.textContent="Ages "+value;select.append(option);});
  select.value=age;select.addEventListener("change",()=>{location.href="premium-pack-2-3.html?age="+encodeURIComponent(select.value);});
  label.append(select);wrap.append(label);app.prepend(wrap);
 }
 function renderTabs(){
  tabs.replaceChildren();available.forEach(key=>{const b=document.createElement("button");b.className="pack-tab"+(key===current?" active":"");b.type="button";b.textContent=labels[key];b.setAttribute("role","tab");b.setAttribute("aria-selected",String(key===current));b.addEventListener("click",()=>{current=key;renderTabs();renderCollection();lesson.hidden=true;});tabs.append(b);});
 }
 function renderCollection(){
  const pack=data[current],items=pack||[];intro.textContent=collections[current].intro;$("packCount").textContent=items.length+" learning activities";list.replaceChildren();renderGames();
  items.forEach((item,index)=>{const card=document.createElement("article");card.className="pack-item";const meta=document.createElement("small");meta.textContent="Activity "+(index+1)+" · "+item.area;const h=document.createElement("h3");h.textContent=item.title;const p=document.createElement("p");p.textContent=item.task;const btn=document.createElement("button");btn.type="button";btn.textContent="Open this activity →";btn.addEventListener("click",()=>{location.href="premium-activity-2-3.html?pack="+encodeURIComponent(current)+"&age="+encodeURIComponent(age)+"&id="+encodeURIComponent(item.id)+(childId?"&child="+encodeURIComponent(childId):"");});card.append(meta,h,p,btn);list.append(card);});
  renderWorksheets();
 }
function renderGames(){
  gamesArea.replaceChildren();
  const heading=document.createElement("h2");heading.textContent="Playful learning games";
  const sub=document.createElement("p");sub.textContent="Short, hands-on games that help children notice, think, choose and explain. Each game opens on its own page.";
  const grid=document.createElement("div");grid.className="game-grid";
  const sets={english:[["sound-hunt","Sound Scout Hunt","Listen for a sound, then find the word that begins with it.","🔎"],["blend-builder","Blend Builder","Slide sounds together to build a word.","🧩"],["word-match","Word Detective","Match a word to the sound pattern you can hear.","⭐"]],maths:[["count-and-tap","Count & Tap","Touch each object once, then tell how many.","🔢"],["pattern-play","Pattern Parade","Spot the repeating part and finish the pattern.","🎨"],["shape-sort","Shape Sorting Party","Sort shapes by their sides, corners and curves.","🔷"]],reading:[["story-sequencer","Story Sequencer","Put story events in order and explain your clue.","📖"],["picture-clues","Picture Clue Detective","Listen to a scene and infer what may be happening.","🕵️"],["what-happens-next","What Happens Next?","Make a sensible prediction using a story clue.","💭"]],bonus:[["body-bingo","Body Parts Bingo","Listen to a clue and find the body part.","🙋"],["colour-search","Colour Search","Find and sort objects by colour.","🌈"],["five-senses","Five Senses Explorer","Choose which sense helps in each situation.","👀"]]};
  (sets[current]||[]).forEach(([id,title,desc,icon])=>{const card=document.createElement("article");card.className="game-card";const emoji=document.createElement("span");emoji.className="game-icon";emoji.textContent=icon;const name=document.createElement("h3");name.textContent=title;const copy=document.createElement("p");copy.textContent=desc;const button=document.createElement("button");button.type="button";button.textContent="Play game →";button.addEventListener("click",()=>{location.href="premium-activity-2-3.html?pack="+encodeURIComponent(current)+"&age="+encodeURIComponent(age)+"&game="+encodeURIComponent(id)+(childId?"&child="+encodeURIComponent(childId):"");});card.append(emoji,name,copy,button);grid.append(card);});
  gamesArea.append(heading,sub,grid);
 }
  function makeTracePad(value,label){
  const wrap=document.createElement("section");wrap.className="lesson-step";
  const heading=document.createElement("h3");heading.textContent="3. Trace with your finger";
  const copy=document.createElement("p");copy.textContent="Follow the large outline slowly. Say the sound or number as you trace. An adult can guide the child's finger.";
  const canvas=document.createElement("canvas");canvas.width=640;canvas.height=210;canvas.setAttribute("aria-label","Finger tracing practice for "+label);
  canvas.style.cssText="display:block;width:100%;height:auto;max-width:640px;margin:12px auto;border:1px dashed #a9c7dc;border-radius:14px;background:#fff;touch-action:none";
  const ctx=canvas.getContext("2d");ctx.font="bold 158px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=4;ctx.strokeStyle="#c7d9e6";ctx.setLineDash([7,7]);ctx.strokeText(String(value).toUpperCase(),320,105);ctx.setLineDash([]);
  let drawing=false,last=null;
  const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
  canvas.addEventListener("pointerdown",e=>{drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle="#2878b9";ctx.lineWidth=9;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();last=p;});
  canvas.addEventListener("pointerup",()=>{drawing=false;last=null;if(navigator.vibrate)navigator.vibrate(12);});
  canvas.addEventListener("pointercancel",()=>{drawing=false;last=null;});
  const clear=document.createElement("button");clear.type="button";clear.className="pack-action";clear.textContent="Try again";clear.addEventListener("click",()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.font="bold 158px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=4;ctx.strokeStyle="#c7d9e6";ctx.setLineDash([7,7]);ctx.strokeText(String(value).toUpperCase(),320,105);ctx.setLineDash([]);});
  wrap.append(heading,copy,canvas,clear);return wrap;
 }
 function makeFlashcard(item){
  const card=document.createElement("section");card.className="smart-flashcard "+(item.numeral?"number-card":item.symbol==="ck"?"ck-card":"sound-card");
  const head=document.createElement("div");head.className="flashcard-head";const brand=document.createElement("span");brand.textContent="ONI'S SMART START";const series=document.createElement("span");series.textContent=item.numeral?"NUMBER EXPLORER":item.symbol==="ck"?"SPELLING TEAM":"SOUND SCOUT";head.append(brand,series);
  const art=document.createElement("div");art.className="flashcard-art";const star=document.createElement("span");star.className="flashcard-star";star.textContent="✦";const orb=document.createElement("span");orb.className="flashcard-orb";orb.textContent=item.numeral?String(item.numeral):item.symbol;
  const mascot=document.createElement("div");mascot.className="flashcard-mascot";mascot.setAttribute("role","img");mascot.setAttribute("aria-label","Original Smart Start owl mascot");mascot.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M24 44 18 13 43 30Q60 20 77 30L102 13 96 47Q105 61 98 83Q88 108 60 109Q32 108 22 83Q15 61 24 44Z" fill="#8fc2df" stroke="#3f779b" stroke-width="4"/><path d="M23 70Q6 62 13 48Q27 49 31 62M97 70Q114 62 107 48Q93 49 89 62" fill="#6da9cb" stroke="#3f779b" stroke-width="3"/><circle cx="45" cy="58" r="17" fill="#fff"/><circle cx="75" cy="58" r="17" fill="#fff"/><circle cx="47" cy="60" r="7" fill="#244d68"/><circle cx="73" cy="60" r="7" fill="#244d68"/><path d="m60 68-8 10h16Z" fill="#f1b94d"/><path d="M42 91Q60 101 78 91" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="m16 25 4-8 4 8 8 4-8 4-4 8-4-8-8-4Z" fill="#f4c75e"/></svg>';
  art.append(star,mascot,orb);
  const word=document.createElement("div");word.className="flashcard-word";word.textContent=item.numeral?(item.numeral+" · "+item.word):(item.word||"Listen and say");
  const cue=document.createElement("p");cue.className="flashcard-cue";cue.textContent=item.numeral?"Count "+item.numeral+" objects.":(item.symbol==="ck"?"The letters c and k work together to spell /k/.":"Say "+(item.answer||("the sound "+item.symbol))+" as in "+item.word+".");
  card.append(head,art,word,cue);return card;
 }
 function printFlashcard(item){
  document.querySelectorAll(".worksheet-print,.flashcard-print-set,.plus-card-print-set").forEach(n=>n.remove());
  const set=document.createElement("div");set.className="flashcard-print-set";
  const front=makeFlashcard(item);front.classList.add("flashcard-print","flashcard-front");
  const back=document.createElement("section");back.className="flashcard-print flashcard-back";
  const series=document.createElement("div");series.className="card-back-series";series.textContent=item.numeral?"NUMBER EXPLORER":item.symbol==="ck"?"SPELLING TEAM":"SOUND SCOUT";
  const owl=document.createElement("div");owl.className="card-back-owl";owl.textContent="🦉";
  const heading=document.createElement("h2");heading.textContent=item.numeral?"Let's explore number "+item.numeral:item.symbol==="ck"?"Meet the ck spelling":"Sound Scout challenge";
  const word=document.createElement("p");word.className="card-back-word";word.textContent=item.numeral?(item.numeral+" · "+item.word):(item.word||"Listen and say");
  const picture=document.createElement("div");picture.className="card-back-picture";picture.textContent=item.numeral?Array.from({length:Math.min(10,item.numeral)},()=>"●").join(" "):({apple:"🍎",moon:"🌙",sun:"☀️",cat:"🐱",dog:"🐶",fish:"🐟",pig:"🐷",duck:"🦆",ball:"⚽",egg:"🥚",orange:"🍊",leaf:"🍃",kite:"🪁",nest:"🪺",hat:"🎩",goat:"🐐",jam:"🍓",van:"🚐",zebra:"🦓",box:"📦"}[String(item.word||"").toLowerCase()]||"🔎");
  const sound=document.createElement("p");sound.className="card-back-teach";sound.textContent=item.numeral?"Build a set of "+item.numeral+" objects. Touch each one as you count.":(item.symbol==="ck"?"Say duck. Listen to the /k/ sound at the end. The letters c and k work together.":"The letter "+item.symbol+" represents "+(item.answer||("the "+item.symbol+" sound"))+". Say it, then listen for it at the start of "+item.word+".");
  const clue=document.createElement("div");clue.className="card-back-clue";clue.textContent=item.numeral?"Try it: Can you find "+item.numeral+" safe objects? Count them one by one.":"Try it: Find something nearby that begins with this sound. Tell a grown-up what you found.";
  const footer=document.createElement("small");footer.textContent="ONI'S SMART START · LOOK · LISTEN · SAY · EXPLORE";
  back.append(series,owl,heading,word,picture,sound,clue,footer);set.append(front,back);document.body.append(set);
  document.body.classList.add("print-only-flashcards");
  window.addEventListener("afterprint",()=>{document.body.classList.remove("print-only-flashcards");set.remove();},{once:true});
  setTimeout(()=>window.print(),180);
 }
 function openLesson(item,index){
  lesson.hidden=false;lesson.replaceChildren();lesson.scrollIntoView({behavior:"smooth",block:"start"});
  const top=document.createElement("div");top.className="lesson-top";const meta=document.createElement("span");meta.className="pack-kicker";meta.textContent=labels[current]+" · Activity "+(index+1);const close=document.createElement("button");close.type="button";close.textContent="Close ×";close.addEventListener("click",()=>lesson.hidden=true);top.append(meta,close);
  const title=document.createElement("h2");title.className="lesson-lesson-title";title.textContent=item.title;
  const step=document.createElement("section");step.className="lesson-step";const sh=document.createElement("h3");sh.textContent="1. Let's understand it";const sp=document.createElement("p");sp.textContent=item.teach||collections[current].learn;step.append(sh,sp);
  const model=document.createElement("section");model.className="lesson-step";const mh=document.createElement("h3");mh.textContent="2. Watch and listen to an example";const mp=document.createElement("p");mp.className="lesson-example";mp.textContent=item.example||"Let's look closely together.";model.append(mh,mp);
  const actions=document.createElement("div");actions.className="lesson-actions";const hear=document.createElement("button");hear.type="button";hear.textContent="🔊 Hear it";hear.addEventListener("click",()=>speak((item.teach||"")+ " "+(item.example||"")+" "+(item.task||"")));actions.append(hear);if(item.symbol||item.numeral){const print=document.createElement("button");print.type="button";print.textContent="Print card · front + back";print.addEventListener("click",()=>printFlashcard(item));actions.append(print);}
  if(item.symbol){lesson.append(top,title,step,model,makeFlashcard(item),actions,makeTracePad(item.symbol,"letter "+item.symbol));}else if(item.numeral){lesson.append(top,title,step,model,makeFlashcard(item),actions,makeTracePad(item.numeral,"number "+item.numeral));}else{lesson.append(top,title,step,model,actions);}
  const begin=document.createElement("button");begin.type="button";begin.className="pack-action primary";begin.textContent="I understand. Let's try!";begin.addEventListener("click",()=>showQuestion(item));const ready=document.createElement("section");ready.className="lesson-step";ready.append(begin);lesson.append(ready);
 }
 function showQuestion(item){
  const old=lesson.querySelector(".lesson-question-area");if(old)old.remove();
  const area=document.createElement("section");area.className="lesson-step lesson-question-area";const q=document.createElement("p");q.className="lesson-question";q.textContent=item.task;area.append(q);
  if(item.story){const story=document.createElement("p");story.textContent=item.story;story.style.lineHeight="1.8";story.style.fontSize="17px";area.insertBefore(story,q);}
  if(item.followUpQuestion){const follow=document.createElement("p");follow.textContent=item.followUpQuestion;follow.style.fontWeight="900";area.append(follow);}
  if(item.kind==="count"){
   const game=document.createElement("section");game.className="counting-game";const label=document.createElement("p");label.textContent="Tap each object once as you count aloud.";const objects=document.createElement("div");objects.className="counting-objects";const progress=document.createElement("p");progress.className="counting-progress";progress.textContent="Objects counted: 0";let touched=0;const total=Math.max(1,Math.min(20,Number(item.answer)||1));
   for(let i=0;i<total;i++){const object=document.createElement("button");object.type="button";object.className="counting-object";object.textContent="●";object.setAttribute("aria-label","Object "+(i+1));object.addEventListener("click",()=>{if(object.disabled)return;object.disabled=true;object.classList.add("counted");touched++;progress.textContent="Objects counted: "+touched+" of "+total;if(touched===total)progress.textContent+=" · Now choose how many you counted.";if(navigator.vibrate)navigator.vibrate(12);});objects.append(object);}
   game.append(label,objects,progress);area.append(game);
  }
  const options=document.createElement("div");options.className="lesson-options";const feedback=document.createElement("p");feedback.className="lesson-feedback";feedback.id="lessonFeedback";let answered=false,attempts=0;
  (item.choices||[]).forEach(choice=>{const b=document.createElement("button");b.type="button";b.textContent=choice;b.addEventListener("click",()=>{if(answered)return;attempts++;answered=true;const correct=String(choice).trim().toLowerCase()===String(item.answer).trim().toLowerCase();if(correct){feedback.textContent="That's it! You understood the idea. Tell someone how you knew.";feedback.style.color="#287b52";saveProgress(item,attempts).then(saved=>{if(!saved&&current!=="bonus"&&(token||childId))feedback.textContent+=" Your answer is right, but progress could not sync.";});if(navigator.vibrate)navigator.vibrate([35,25,65]);if(window.smartStartPlaySound)window.smartStartPlaySound("correct");}else{feedback.textContent="Good try. Let's look at the example again, then have another go.";feedback.style.color="#a45e27";if(navigator.vibrate)navigator.vibrate(35);answered=false;} });options.append(b);});
  area.append(options,feedback);const controls=document.createElement("div");controls.className="lesson-actions";const read=document.createElement("button");read.type="button";read.textContent="🔊 Read the question";read.addEventListener("click",()=>speak((item.story||"")+" "+item.task));controls.append(read);area.append(controls);lesson.append(area);
 }
 function renderWorksheets(){
  worksheetArea.replaceChildren();const sheets=data.worksheets[current]||[];if(!sheets.length)return;const h=document.createElement("h2");h.textContent="Printable practice sheets";const grid=document.createElement("div");grid.className="worksheet-grid";
  sheets.forEach(sheet=>{const card=document.createElement("article");card.className="worksheet-card";const title=document.createElement("h3");title.textContent=sheet.title;const p=document.createElement("p");p.textContent=sheet.instructions;const btn=document.createElement("button");btn.type="button";btn.textContent="Print worksheet";btn.addEventListener("click",()=>printSheet(sheet));card.append(title,p,btn);grid.append(card);});worksheetArea.append(h,grid);
 }
 function printSheet(sheet){
  document.querySelectorAll(".worksheet-print,.flashcard-print-set,.plus-card-print-set").forEach(n=>n.remove());
  const page=document.createElement("section");page.className="worksheet-print";
  const top=document.createElement("div");top.className="worksheet-brandline";const brand=document.createElement("strong");brand.textContent="ONI'S SMART START";const pack=document.createElement("span");pack.textContent="SMART START PLUS · AGE "+age;top.append(brand,pack);
  const h=document.createElement("h1");h.textContent=sheet.title;
  const subtitle=document.createElement("p");subtitle.className="worksheet-subtitle";subtitle.textContent="I can explore, think and show what I know.";
  const name=document.createElement("p");name.className="worksheet-name";name.textContent="My name: ______________________________   Date: ______________";
  const intro=document.createElement("p");intro.className="worksheet-instructions";intro.textContent=sheet.instructions;
  const list=document.createElement("ol");sheet.tasks.forEach((task,index)=>{
   const li=document.createElement("li");li.className="worksheet-task";
   const prompt=document.createElement("p");prompt.className="worksheet-task-prompt";prompt.textContent=task;
   const refs=document.createElement("div");refs.className="worksheet-reference-objects";
   worksheetObjects(task,index).forEach(obj=>{const item=document.createElement("span");item.className="worksheet-object";const picture=document.createElement("span");picture.className="worksheet-picture";picture.textContent=obj.icon;const caption=document.createElement("small");caption.textContent=obj.label;item.append(picture,caption);refs.append(item);});
   const action=document.createElement("p");action.className="worksheet-do-this";action.textContent=worksheetAction(task,index);
   const answer=document.createElement("div");answer.className="worksheet-answer-row";(/●/.test(task)?["1","2","3","4","5"]:/pattern|○|△|wash hands|socks/i.test(task)?[]:["A","B","C"]).forEach(letter=>{const bubble=document.createElement("span");bubble.textContent=letter;answer.append(bubble);});
   const space=document.createElement("div");space.className="worksheet-response";space.textContent=worksheetResponse(task,index);
   li.append(prompt,refs,action,answer,space);list.append(li);
  });
  const guide=document.createElement("p");guide.className="worksheet-grownup";guide.textContent="Grown-up guide: "+sheet.printNote;
  const foot=document.createElement("div");foot.className="worksheet-footer";foot.textContent="I looked. I thought. I tried. I am a Smart Start learner!";
  page.append(top,h,subtitle,name,intro,list,guide,foot);document.body.append(page);
  document.body.classList.add("print-only-worksheet");
  window.addEventListener("afterprint",()=>{document.body.classList.remove("print-only-worksheet");page.remove();},{once:true});
  setTimeout(()=>window.print(),180);
 }
 function worksheetAction(task,index){
  const t=String(task).toLowerCase();
  if(/\/m\//.test(t)||/\/s\//.test(t)||/\/t\//.test(t))return "Say the first sound. Circle the picture that begins with that sound.";
  if(/c\s*·\s*a\s*·\s*t|m\s*·\s*a\s*·\s*p|s\s*·\s*u\s*·\s*n/.test(t))return "Touch each letter sound. Blend them together. Circle the matching picture.";
  if(/pattern|○|□|△/.test(t))return "Say the pattern aloud. Draw the next shape in the empty space.";
  if(/sort:/.test(t))return "Look at each object. Circle the two that belong in the same colour group.";
  if(/where|who|what colour|what color/.test(t))return "Listen to the sentence. Point to the answer, then circle it.";
  if(/wash hands|socks|shoes/.test(t))return "Think about what happens first, next and last. Number the steps.";
  return "Touch and count each picture once. Circle the number that tells how many.";
 }
 function worksheetResponse(task,index){
  const t=String(task).toLowerCase();
  if(/pattern|○|□|△/.test(t))return "Draw what comes next here: __________________________________";
  if(/where|who|what colour|what color/.test(t))return "My answer: ______________________________________________";
  if(/wash hands|socks|shoes/.test(t))return "First: ________     Next: ________     Last: ________";
  if(/c\s*·\s*a\s*·\s*t|m\s*·\s*a\s*·\s*p|s\s*·\s*u\s*·\s*n/.test(t))return "I blended: ____________________";
  return "I counted: ________";
 }
 function worksheetObjects(task,index){
  const t=String(task).toLowerCase();
  if(/\/m\//.test(t))return [{icon:"🌙",label:"moon"},{icon:"☀️",label:"sun"},{icon:"🎩",label:"hat"}];
  if(/\/s\//.test(t))return [{icon:"🧦",label:"sock"},{icon:"🐷",label:"pig"},{icon:"🍎",label:"apple"}];
  if(/\/t\//.test(t))return [{icon:"⛺",label:"tent"},{icon:"🗺️",label:"map"},{icon:"🥚",label:"egg"}];
  if(/c\s*·\s*a\s*·\s*t/.test(t))return [{icon:"🐱",label:"cat"},{icon:"🐶",label:"dog"},{icon:"🐟",label:"fish"}];
  if(/m\s*·\s*a\s*·\s*p/.test(t))return [{icon:"🗺️",label:"map"},{icon:"🍎",label:"apple"},{icon:"🌙",label:"moon"}];
  if(/s\s*·\s*u\s*·\s*n/.test(t))return [{icon:"☀️",label:"sun"},{icon:"🐱",label:"cat"},{icon:"🚗",label:"car"}];
  if(/1\s*●/.test(t))return [{icon:"⭐",label:"one star"}];
  if(/2\s*●/.test(t))return [{icon:"🍐",label:"pear"},{icon:"🍐",label:"pear"}];
  if(/3\s*●/.test(t))return [{icon:"🐞",label:"ladybird"},{icon:"🐞",label:"ladybird"},{icon:"🐞",label:"ladybird"}];
  if(/4\s*●/.test(t))return [{icon:"🚗",label:"car"},{icon:"🚗",label:"car"},{icon:"🚗",label:"car"},{icon:"🚗",label:"car"}];
  if(/5\s*●/.test(t))return [{icon:"🌼",label:"flower"},{icon:"🌼",label:"flower"},{icon:"🌼",label:"flower"},{icon:"🌼",label:"flower"},{icon:"🌼",label:"flower"}];
  if(/○/.test(t))return [{icon:"⚪",label:"circle"},{icon:"🟦",label:"square"},{icon:"⚪",label:"circle"},{icon:"🟦",label:"square"},{icon:"❔",label:"next"}];
  if(/△/.test(t))return [{icon:"🔺",label:"triangle"},{icon:"⚪",label:"circle"},{icon:"🔺",label:"triangle"},{icon:"⚪",label:"circle"},{icon:"❔",label:"next"}];
  if(/sort:/.test(t))return [{icon:"🔴",label:"red"},{icon:"🔵",label:"blue"},{icon:"🔴",label:"red"},{icon:"🔵",label:"blue"}];
  if(/cat/.test(t))return [{icon:"🐱",label:"cat"},{icon:"🛏️",label:"mat"},{icon:"🐶",label:"dog"}];
  if(/cup/.test(t))return [{icon:"🥤",label:"cup"},{icon:"🍎",label:"apple"},{icon:"⚽",label:"ball"}];
  if(/boy/.test(t))return [{icon:"👦",label:"boy"},{icon:"👨",label:"Dad"},{icon:"👩",label:"Mum"}];
  if(/wash hands/.test(t))return [{icon:"🧼",label:"wash"},{icon:"🧻",label:"dry"},{icon:"🍽️",label:"eat"}];
  if(/socks/.test(t))return [{icon:"🧦",label:"socks"},{icon:"👟",label:"shoes"},{icon:"🚪",label:"go out"}];
  return [{icon:"🐱",label:"cat"},{icon:"☀️",label:"sun"},{icon:"🐟",label:"fish"}];
 }
 renderTabs();current=available[0];renderTabs();renderCollection();
})();