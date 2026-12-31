(async function(){
 const $=id=>document.getElementById(id),SS=window.SmartStart,status=$("packStatus"),app=$("packApp"),data={worksheets:{},games:{}};
 const token=SS.childToken(),params=new URLSearchParams(location.search),childId=params.get("child"),age=(["2-3","3-4","4-5","5-6","6-7","7-8"].includes(params.get("age"))?params.get("age"):"2-3"),ageCode=age.replace("-","_");
 document.title="Smart Start Plus · Ages "+age+" | ONI'S Smart Start";
 const heroAge=document.querySelector(".pack-hero .pack-kicker");if(heroAge)heroAge.textContent="Smart Start Plus · Ages "+age.replace("-","–");
 const ownerPreview=await SS.isOwner();
 let current="english";
 const howToHelp={
  english:"A sound is what we hear and say. Letters are the marks we see. Say the sound clearly, find it in a word, then use the word in a sentence.",
  maths:"Start with real things. Let your child touch, move and draw before choosing an answer, then ask: how do you know?",
  reading:"Read the story aloud together. Ask what happened, why it happened, and which words helped your child decide.",
  bonus:"Explore with real, safe things. Name what you notice, guess what might happen, then talk about what did."
 };
 const subjects=["english","maths","reading","bonus"];
 const results=await SS.packs(subjects,age,{childId:childId||"",owner:ownerPreview});
 subjects.forEach((subject,i)=>{if(!results[i].ok)return;data[subject]=results[i].content.items||[];data.worksheets[subject]=results[i].content.worksheets||[];data.games[subject]=results[i].content.games||{};});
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
  intro.replaceChildren(el("details",{},el("summary",{text:"For grown-ups: what this covers"}),el("p",{text:"In this collection: "+[...new Set(items.map(item=>item.area).filter(Boolean))].join(", ")+"."}),el("p",{text:howToHelp[current]})));$("packCount").textContent=items.length+(items.length===1?" activity":" activities");renderGames();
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
  const own=data.games[current]||{};
  // Each age has its own story, so the card shows that story's name and hero.
  (sets[current]||[]).map(([id,title,desc,icon])=>own[id]?.pool?[id,own[id].title,own[id].intro,own[id].hero]:[id,title,desc,icon]).forEach(([id,title,desc,icon])=>{grid.append(el("a",{class:"game-card",href:open({game:id})},el("span",{class:"game-icon","aria-hidden":"true",text:icon}),el("strong",{text:title}),el("span",{text:desc})));});
  gamesArea.append(heading,grid);
 }
 // Worksheets wait behind one line, like the lessons. Each opens in the Print Studio, ready to print.
 function renderWorksheets(){
  const sheets=data.worksheets[current]||[];worksheetArea.replaceChildren();if(!sheets.length)return;
  const sheetLink=extra=>"printables.html?"+new URLSearchParams({age,subject:current,...extra,...(childId?{child:childId}:{})});
  worksheetArea.append(el("h2",{text:"Worksheets to print"}),el("details",{class:"pack-area"},
   el("summary",{},el("span",{text:"One page each, with answers"}),el("small",{text:sheets.length+(sheets.length===1?" worksheet":" worksheets")})),
   el("ul",{class:"topic-list"},...sheets.map((sheet,i)=>el("li",{},el("a",{class:"topic-card",href:sheetLink({sheet:i+1})},el("strong",{text:sheet.title}),el("span",{text:sheet.skill||sheet.instructions||""})))))),
   el("a",{class:"pack-action",href:sheetLink({})},"Print all "+sheets.length+" worksheets"));
 }
 renderTabs();current=available[0];renderTabs();renderCollection();
})();