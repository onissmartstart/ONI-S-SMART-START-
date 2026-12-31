(async function(){
 const $=id=>document.getElementById(id),SS=window.SmartStart,status=$("packStatus"),app=$("packApp"),data={worksheets:{}};
 const token=SS.childToken(),params=new URLSearchParams(location.search),childId=params.get("child"),age=(["2-3","3-4","4-5","5-6","6-7","7-8"].includes(params.get("age"))?params.get("age"):"2-3"),ageCode=age.replace("-","_");
 document.title="Smart Start Plus · Ages "+age+" | ONI'S Smart Start";
 const heroAge=document.querySelector(".pack-hero .pack-kicker");if(heroAge)heroAge.textContent="Smart Start Plus · Ages "+age.replace("-","–");
 const ownerPreview=await SS.isOwner();
 let current="english";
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
 const subjects=["english","maths","reading","bonus"];
 const results=await Promise.all(subjects.map(subject=>SS.pack(subject,age,{childId:childId||"",owner:ownerPreview})));
 subjects.forEach((subject,i)=>{if(!results[i].ok)return;data[subject]=results[i].content.items||[];data.worksheets[subject]=results[i].content.worksheets||[];});
 const available=subjects.filter((_,i)=>results[i].ok),offline=results.some(r=>r.reason==="offline");
 const link=(text,href)=>{const a=document.createElement("a");a.className="pack-action";a.href=href;a.textContent=text;return a;};
 const tryAgain=()=>{const b=document.createElement("button");b.type="button";b.className="pack-action primary";b.textContent="Try again";b.addEventListener("click",()=>location.reload());return b;};
 if(!available.length){
  // Say why it didn't open. A connection problem must never look like an unpaid pack.
  const first=results.find(r=>r.reason==="offline")||results[0],actions=document.createElement("div");actions.className="pack-status-actions";
  const text=document.createElement("p");text.textContent=first.reason==="offline"?first.message+" Your family's access hasn't changed.":first.message;
  if(first.reason==="offline")actions.append(tryAgain());
  else if(first.reason==="signin")actions.append(link("Parent login","account.html"),link("Connect this device","child-mode.html"));
  else if(first.reason==="age_mismatch")actions.append(link("Choose the right collection","plus-learning.html"));
  else if(first.reason==="choose_child"||first.reason==="wrong_family")actions.append(link("Choose a child","plus-learning.html"));
  else if(first.reason==="unavailable")actions.append(link("Explore free activities","learning-corner.html"));
  else actions.append(link("See plans and packs","pricing.html?age="+encodeURIComponent(age)),link("Explore free activities","learning-corner.html"));
  status.replaceChildren(text,actions);return;
 }
 if(offline){const note=document.createElement("p");note.className="pack-status";note.textContent="Some subjects couldn't load just now. ";note.append(tryAgain());app.prepend(note);}
 if(ownerPreview){const note=document.createElement("p");note.className="owner-preview-note";note.textContent="Owner preview · Ages "+age+" collections are open for review. Parent purchase and membership restrictions remain unchanged.";status.before(note);}
 status.hidden=true;app.hidden=false;addOwnerAgeSwitch();
 const tabs=$("packTabs"),list=$("packList"),intro=$("packIntro"),worksheetArea=$("worksheets"),gamesArea=$("packGames");
 const labels={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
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
  tabs.replaceChildren();available.forEach(key=>{const b=document.createElement("button");b.className="pack-tab "+key+(key===current?" active":"");b.type="button";b.append(SS.el("img",{src:"assets/subject-"+key+".svg",width:"34",height:"34",alt:""}),labels[key]);b.setAttribute("role","tab");b.setAttribute("aria-selected",String(key===current));b.addEventListener("click",()=>{current=key;renderTabs();renderCollection();});tabs.append(b);});
 }
 const {el}=SS,open=extra=>"premium-activity-2-3.html?"+new URLSearchParams({pack:current,age,...extra,...(childId?{child:childId}:{})});
 function renderCollection(){
  const items=data[current]||[],areas=new Map();
  // The words are for parents, so they wait behind one line. Children go straight to the games.
  intro.replaceChildren(el("details",{},el("summary",{text:"For grown-ups: what this covers"}),el("p",{text:collections[current].intro}),el("p",{text:collections[current].learn})));$("packCount").textContent=items.length+(items.length===1?" activity":" activities");renderGames();
  items.forEach(item=>{const area=item.area||"Activities";if(!areas.has(area))areas.set(area,[]);areas.get(area).push(item);});
  // The first group starts open. The rest open with a tap, so sixty activities never arrive at once.
  list.replaceChildren(...[...areas].map(([area,group],i)=>el("details",{class:"pack-area",open:i===0},
   el("summary",{},el("span",{text:area}),el("small",{text:group.length+(group.length===1?" activity":" activities")})),
   el("ul",{class:"topic-list"},...group.map(item=>el("li",{},el("a",{class:"topic-card",href:open({id:item.id})},el("strong",{text:item.title}),el("span",{text:item.task}))))))));
  renderWorksheets();
 }
function renderGames(){
  gamesArea.replaceChildren();
  const heading=document.createElement("h2");heading.textContent="Games";
  const grid=document.createElement("div");grid.className="game-grid";
  const sets={english:[["sound-hunt","Sound Scout Hunt","Listen for a sound, then find the word that begins with it.","🔎"],["blend-builder","Blend Builder","Slide sounds together to build a word.","🧩"],["word-match","Word Detective","Match a word to the sound pattern you can hear.","⭐"]],maths:[["count-and-tap","Count & Tap","Touch each object once, then tell how many.","🔢"],["pattern-play","Pattern Parade","Spot the repeating part and finish the pattern.","🎨"],["shape-sort","Shape Sorting Party","Sort shapes by their sides, corners and curves.","🔷"]],reading:[["story-sequencer","Story Sequencer","Put story events in order and explain your clue.","📖"],["picture-clues","Picture Clue Detective","Listen to a scene and infer what may be happening.","🕵️"],["what-happens-next","What Happens Next?","Make a sensible prediction using a story clue.","💭"]],bonus:[["body-bingo","Body Parts Bingo","Listen to a clue and find the body part.","🙋"],["colour-search","Colour Search","Find and sort objects by colour.","🌈"],["five-senses","Five Senses Explorer","Choose which sense helps in each situation.","👀"]]};
  (sets[current]||[]).forEach(([id,title,desc,icon])=>{grid.append(el("a",{class:"game-card",href:open({game:id})},el("span",{class:"game-icon","aria-hidden":"true",text:icon}),el("strong",{text:title}),el("span",{text:desc})));});
  gamesArea.append(heading,grid);
 }
 function renderWorksheets(){
  worksheetArea.replaceChildren();const sheets=data.worksheets[current]||[];if(!sheets.length)return;const h=document.createElement("h2");h.textContent="Printable practice sheets";const grid=document.createElement("div");grid.className="worksheet-grid";
  sheets.forEach(sheet=>{const card=document.createElement("article");card.className="worksheet-card";const title=document.createElement("h3");title.textContent=sheet.title;const p=document.createElement("p");p.textContent=sheet.instructions;const btn=document.createElement("button");btn.type="button";btn.textContent="Print";btn.setAttribute("aria-label","Print worksheet: "+sheet.title);btn.addEventListener("click",()=>printSheet(sheet));const words=document.createElement("div");words.append(title,p);card.append(words,btn);grid.append(card);});worksheetArea.append(h,grid);
 }
 function printSheet(sheet){
  document.querySelectorAll(".worksheet-print,.flashcard-print-set,.plus-card-print-set").forEach(n=>n.remove());
  const page=document.createElement("section");page.className="worksheet-print";
  const top=document.createElement("div");top.className="worksheet-brandline";const brand=document.createElement("strong");brand.textContent="ONI'S Smart Start";const pack=document.createElement("span");pack.textContent="Smart Start Plus · Ages "+age.replace("-","–");top.append(brand,pack);
  const h=document.createElement("h1");h.textContent=sheet.title;
  const subtitle=document.createElement("p");subtitle.className="worksheet-subtitle";subtitle.textContent=sheet.instructions;
  const name=document.createElement("p");name.className="worksheet-name";for(const label of ["My name","Date"]){const part=document.createElement("span");part.textContent=label;name.append(part);}
  const list=document.createElement("ol");sheet.tasks.forEach((task,index)=>{
   const li=document.createElement("li");li.className="worksheet-task";
   const prompt=document.createElement("p");prompt.className="worksheet-task-prompt";prompt.textContent=task;
   const refs=document.createElement("div");refs.className="worksheet-reference-objects";
   const pictures=worksheetObjects(task);
   pictures.forEach(obj=>{const item=document.createElement("span");item.className="worksheet-object";const picture=document.createElement("span");picture.className="worksheet-picture";picture.textContent=obj.icon;const caption=document.createElement("small");caption.textContent=obj.label;item.append(picture,caption);refs.append(item);});
   const action=document.createElement("p");action.className="worksheet-do-this";action.textContent=pictures.length?worksheetAction(task):"Show your thinking. Draw, write or say your answer.";
   const answer=document.createElement("div");answer.className="worksheet-answer-row";(!pictures.length?[]:/●/.test(task)?["1","2","3","4","5"]:/pattern|○|△|wash hands|socks/i.test(task)?[]:["A","B","C"]).forEach(letter=>{const bubble=document.createElement("span");bubble.textContent=letter;answer.append(bubble);});
   const space=document.createElement("div");space.className="worksheet-response";space.textContent=pictures.length?worksheetResponse(task):"";
   // Counting, circling and A, B, C only go with tasks that come with pictures. Every other task gets room to draw or write.
   li.append(prompt,...(pictures.length?[refs]:[]),action,...(answer.children.length?[answer]:[]),space);if(!pictures.length)li.classList.add("open-task");list.append(li);
  });
  const guide=document.createElement("p");guide.className="worksheet-grownup";guide.textContent="Grown-up guide: "+sheet.printNote;
  const foot=document.createElement("div");foot.className="worksheet-footer";foot.textContent="⭐ I looked. I thought. I tried.";
  page.append(top,h,subtitle,name,list,guide,foot);document.body.append(page);
  document.body.classList.add("print-only-worksheet");
  window.addEventListener("afterprint",()=>{document.body.classList.remove("print-only-worksheet");page.remove();},{once:true});
  setTimeout(()=>window.print(),180);
 }
 function worksheetAction(task){
  const t=String(task).toLowerCase();
  if(/\/m\//.test(t)||/\/s\//.test(t)||/\/t\//.test(t))return "Say the first sound. Circle the picture that begins with that sound.";
  if(/c\s*·\s*a\s*·\s*t|m\s*·\s*a\s*·\s*p|s\s*·\s*u\s*·\s*n/.test(t))return "Touch each letter sound. Blend them together. Circle the matching picture.";
  if(/pattern|○|□|△/.test(t))return "Say the pattern aloud. Draw the next shape in the empty space.";
  if(/sort:/.test(t))return "Look at each object. Circle the two that belong in the same colour group.";
  if(/where|who|what colour|what color/.test(t))return "Listen to the sentence. Point to the answer, then circle it.";
  if(/wash hands|socks|shoes/.test(t))return "Think about what happens first, next and last. Number the steps.";
  return "Touch and count each picture once. Circle the number that tells how many.";
 }
 function worksheetResponse(task){
  const t=String(task).toLowerCase();
  if(/pattern|○|□|△/.test(t))return "Draw what comes next here: __________________________________";
  if(/where|who|what colour|what color/.test(t))return "My answer: ______________________________________________";
  if(/wash hands|socks|shoes/.test(t))return "First: ________     Next: ________     Last: ________";
  if(/c\s*·\s*a\s*·\s*t|m\s*·\s*a\s*·\s*p|s\s*·\s*u\s*·\s*n/.test(t))return "I blended: ____________________";
  return "I counted: ________";
 }
 function worksheetObjects(task){
  const t=String(task).toLowerCase(),sentence=/where|who|what colou?r/.test(t);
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
  if(sentence&&/cat/.test(t))return [{icon:"🐱",label:"cat"},{icon:"🛏️",label:"mat"},{icon:"🐶",label:"dog"}];
  if(sentence&&/cup/.test(t))return [{icon:"🥤",label:"cup"},{icon:"🍎",label:"apple"},{icon:"⚽",label:"ball"}];
  if(sentence&&/boy/.test(t))return [{icon:"👦",label:"boy"},{icon:"👨",label:"Dad"},{icon:"👩",label:"Mum"}];
  if(/wash hands/.test(t))return [{icon:"🧼",label:"wash"},{icon:"🧻",label:"dry"},{icon:"🍽️",label:"eat"}];
  if(/socks/.test(t))return [{icon:"🧦",label:"socks"},{icon:"👟",label:"shoes"},{icon:"🚪",label:"go out"}];
  return [];
 }
 renderTabs();current=available[0];renderTabs();renderCollection();
})();