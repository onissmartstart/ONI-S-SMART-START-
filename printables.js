(async function(){
const $=id=>document.getElementById(id),out=$("out"),msg=$("msg");
const SS=window.SmartStart;
const params=new URLSearchParams(location.search),childId=params.get("child");
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=text;if(cls)n.className=cls;return n;};
const ICON={moon:"🌙",sun:"☀️",apple:"🍎",top:"🔝",pig:"🐷",igloo:"🛖",nest:"🪺",cat:"🐱",kite:"🪁",egg:"🥚",hat:"🎩",rain:"🌧️",dog:"🐶",goat:"🐐",leaf:"🍃",fish:"🐟",ball:"⚽",umbrella:"☂️",jam:"🍓",van:"🚐",web:"🕸️",zebra:"🦓",box:"📦",duck:"🦆",head:"🙂",hands:"👐",feet:"🦶",eyes:"👀",ears:"👂",nose:"👃",mouth:"👄",red:"🔴",blue:"🔵",yellow:"🟡",green:"🟢",sight:"👀",hearing:"👂",smell:"👃",taste:"👅",touch:"✋"};
const GUIDE={english:"Say the sound, not the letter name. Keep it short and clear. Then find the sound in a familiar word.",maths:"Start with real objects. Touch, move and count them before looking at numerals. Ask: how do you know?",reading:"Read aloud and point to the words. Pause to ask what is happening, why it happened and which clue helped.",bonus:"Explore together with real, safe things. Name it, point to it, and talk about what it does."};
const back=document.querySelector(".bar a");if(back)back.href="premium-pack-2-3.html?age="+encodeURIComponent(params.get("age")||"2-3")+(childId?"&child="+encodeURIComponent(childId):"");
async function fetchContent(age,subject){
 const result=await SS.pack(subject,age,{childId:childId||"",owner:await SS.isOwner()});
 if(!result.ok)throw new Error(result.message);
 return result.content;
}
function brand(){const b=el("div",null,"print-brand");b.append(el("span","ONI'S Smart Start"),el("span","No Child Is Dull."));return b;}
/* A short note for the grown-up at the top of the first page, so it doesn't use up a sheet of paper. */
function guide(text){const box=el("aside",null,"sheet-guide");box.append(el("strong","For grown-ups"),el("p",text+" Then ask: “How do you know?”"));return box;}
function nameLine(){const line=el("div",null,"sheet-name");line.append(el("span","Name"),el("span","Date"));return line;}
function referenceObjects(task){
 const t=String(task||"").toLowerCase();
 const bank={
  moon:"🌙",sun:"☀️",apple:"🍎",banana:"🍌",orange:"🍊",pear:"🍐",grapes:"🍇",strawberry:"🍓",lemon:"🍋",
  pig:"🐷",cat:"🐱",dog:"🐶",fish:"🐟",duck:"🦆",goat:"🐐",puppy:"🐶",turtle:"🐢",monkey:"🐒",
  train:"🚆",ship:"🚢",boat:"⛵",plane:"✈️",kite:"🪁",bus:"🚌",car:"🚗",ball:"⚽",book:"📘",seed:"🌱",plant:"🪴",
  flower:"🌼",leaf:"🍃",water:"💧",rain:"🌧️",umbrella:"☂️",bell:"🔔",pencil:"✏️",sock:"🧦",shoe:"👟",
  nose:"👃",eyes:"👀",ears:"👂",hands:"👐",fingers:"🤏",knees:"🦵",feet:"🦶",skull:"💀",
  circle:"⚪",square:"🟦",triangle:"🔺",rectangle:"▭",cube:"🧊",red:"🔴",blue:"🔵",yellow:"🟡",green:"🟢",
  hearing:"👂",smell:"👃",taste:"👅",touch:"✋",sight:"👀",magnet:"🧲",ice:"🧊",root:"🌱",roots:"🌱",
  star:"⭐",counter:"🔵",counters:"🔵",block:"🧱",blocks:"🧱",basket:"🧺",tomato:"🍅",bottle:"🍼"
 };
 const found=[],tokens=t.match(/[a-z]+/g)||[];
 for(const word of Object.keys(bank))if(tokens.includes(word)&&!found.some(x=>x.label===word))found.push({label:word,icon:bank[word]});
 for(const [word,icon] of Object.entries(bank))if(String(task||"").includes(icon)&&!found.some(x=>x.icon===icon))found.push({label:word,icon});
 // Only pictures the task names. A picture that has nothing to do with it would send a child the wrong way.
 return found.slice(0,4);
}
function renderSheets(age,subject,content){
 const structured=Array.isArray(content.worksheets)?content.worksheets:[];
 const sheets=structured.length?structured.map(x=>({
  title:x.title||"Learning sheet",instructions:x.instructions||GUIDE[subject],
  tasks:Array.isArray(x.tasks)?x.tasks:[],note:x.printNote||""
 })):(content.printableSheets||[]).map(line=>{
  const parts=String(line).split("|");
  return {title:parts[0]||"Learning sheet",instructions:parts[1]||GUIDE[subject],
   tasks:(parts[2]||"").split(";").filter(Boolean),note:"Use real objects, pictures or spoken answers where appropriate."};
 });
 if(!sheets.length)throw new Error("Worksheets for this pack are not ready yet.");
 sheets.forEach(sheet=>{
  const tasks=sheet.tasks.length?sheet.tasks:["Talk about what you noticed. Draw or explain one thing you learned."];
  for(let start=0;start<tasks.length;start+=2){
   const page=el("section",null,"worksheet-page");
   const part=tasks.length>2?" · Part "+(start/2+1):"";
   page.append(brand(),el("h2",sheet.title+part,"sheet-title"),nameLine());
   if(!start)page.append(guide([sheet.instructions,sheet.instructions===GUIDE[subject]?"":GUIDE[subject]].filter(Boolean).join(" ")));
   const list=el("ol");
   tasks.slice(start,start+2).forEach((task,index)=>{
    const li=el("li",null,"worksheet-task"),pictures=referenceObjects(task);li.dataset.number=start+index+1;
    li.append(el("p",task));
    if(pictures.length){
     const refs=el("div",null,"worksheet-reference-objects");
     pictures.forEach(object=>{const chip=el("div",null,"worksheet-reference-object");chip.append(el("span",object.icon),el("small",object.label));refs.append(chip);});
     li.append(refs);
    }
    li.append(el("div","Draw, write or show your answer here.","worksheet-response-line"));
    list.append(li);
   });
   page.append(list);
   if(sheet.note)page.append(el("p","Grown-up guide: "+sheet.note,"worksheet-note"));
   page.append(el("p","⭐ I looked. I thought. I tried.","collectible-footer"));
   out.append(page);
  }
 });
}
const NAMES={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
const labelled=(label,text)=>{const p=el("p");p.append(el("b",label+": "),text);return p;};
function cardFace(item,index,total,subject,back){
 const card=el("article",null,"collectible-card"+(back?" back":""));
 const top=el("div",null,"collectible-top");top.append(el("span","ONI'S Smart Start · "+NAMES[subject]),el("span",(index+1)+" of "+total));card.append(top);
 if(!back){
  const word=String(item.word||item.answer||item.symbol||item.numeral||"").toLowerCase();
  const symbol=item.symbol||item.numeral||ICON[word]||item.word,art=el("div",symbol,"collectible-art");
  if(!symbol){const picture=el("img");picture.src="assets/subject-"+subject+".svg";picture.alt="";art.append(picture);}
  card.append(art,el("h2",item.title||"Learning card"),el("p",item.example||item.story||item.teach||"Look closely. Say what you notice."));
  card.append(el("div","Look. Think. Then turn me over.","collectible-footer"));
 }else{
  card.append(el("div","Understand it, then try","back-label"),el("h2",item.title||"Learning card"),el("p",item.teach||"Talk about what this card is teaching."));
  if(item.example)card.append(labelled("Look and listen",item.example));
  if(item.task)card.append(labelled("Your turn",item.task));
  if(item.answer)card.append(el("p","Answer: "+item.answer,"answer"));
  card.append(el("div","Ask: “How do you know?”","collectible-footer"));
 }
 return card;
}
function renderCards(age,subject,content){
 const items=content.items||[];if(!items.length)throw new Error("Flashcards for this pack are not ready yet.");
 const cards=items.map((item,index)=>({item,index})).filter(x=>!x.item.story);
 const stories=items.map((item,index)=>({item,index})).filter(x=>!!x.item.story);
 for(let start=0;start<cards.length;start+=4){
  const front=el("section",null,"card-sheet"),back=el("section",null,"card-sheet back-sheet");
  cards.slice(start,start+4).forEach(({item,index})=>{front.append(cardFace(item,index,items.length,subject,false));back.append(cardFace(item,index,items.length,subject,true));});
  out.append(front,back);
 }
 stories.forEach(({item,index})=>{
  const page=el("section",null,"worksheet-page story-print-page");
  page.append(brand(),el("h2",item.title||"Story time","sheet-title"),el("p",item.story));
  page.append(el("h2","Think and tell"),el("p",item.followUpQuestion||item.task||"What happened in the story?"));
  page.append(el("h2","What clue helped you?"),el("p","Tell the story in your own words. Point to a detail that helped you understand."));
  if(item.followUpAnswer||item.answer){const key=el("div",null,"worksheet-note");key.append(el("strong","Adult guide"),el("p",item.followUpAnswer||item.answer));page.append(key);}
  out.append(page);
 });
 msg.textContent="Print on both sides and choose “flip on the long edge”, so each back lands behind its front.";
}
$("show").addEventListener("click",async()=>{
 const age=$("age").value,subject=$("sub").value,kind=$("kind").value;
 out.replaceChildren();$("print").disabled=true;msg.textContent="Getting your sheets ready…";
 try{
  const content=await fetchContent(age,subject);
  msg.textContent="";
  if(kind==="cards")renderCards(age,subject,content);else renderSheets(age,subject,content);
  $("print").disabled=false;$("show").classList.remove("primary");
 }catch(e){msg.textContent=e.message||"We could not open this learning pack. Please sign in and try again.";}
});
/* A new choice means new sheets, so "Show the sheets" leads again. */
for(const id of ["age","sub","kind"])$(id).addEventListener("change",()=>{out.replaceChildren();msg.textContent="";$("print").disabled=true;$("show").classList.add("primary");});
const requestedAge=params.get("age");if(requestedAge&&[...$("age").options].some(x=>x.value===requestedAge))$("age").value=requestedAge;
$("print").addEventListener("click",()=>{
 if(!out.children.length){msg.textContent="Choose a worksheet or card set before printing.";return;}
 const oldTitle=document.title;
 document.title="ONI'S Smart Start · Ages "+$("age").value+" · "+$("sub").value;
 msg.textContent="Opening your device's print preview…";
 try{window.print();}catch(e){msg.textContent="Print preview could not open. Use your browser's Print option.";document.title=oldTitle;}
});
window.addEventListener("afterprint",()=>{msg.textContent="";});

})();