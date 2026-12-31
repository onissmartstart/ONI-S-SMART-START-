(async function(){
const $=id=>document.getElementById(id),out=$("out"),msg=$("msg");
const url="https://osowkxxfntwpauajaarc.supabase.co",anon="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const endpoint=url+"/functions/v1/child-access";
const params=new URLSearchParams(location.search),childId=params.get("child");
const token=(localStorage.getItem("onis_child_session")||sessionStorage.getItem("onis_child_session")||"");
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=text;if(cls)n.className=cls;return n;};
const ICON={moon:"🌙",sun:"☀️",apple:"🍎",top:"🔝",pig:"🐷",igloo:"🛖",nest:"🪺",cat:"🐱",kite:"🪁",egg:"🥚",hat:"🎩",rain:"🌧️",dog:"🐶",goat:"🐐",leaf:"🍃",fish:"🐟",ball:"⚽",umbrella:"☂️",jam:"🍓",van:"🚐",web:"🕸️",zebra:"🦓",box:"📦",duck:"🦆",head:"🙂",hands:"👐",feet:"🦶",eyes:"👀",ears:"👂",nose:"👃",mouth:"👄",red:"🔴",blue:"🔵",yellow:"🟡",green:"🟢",sight:"👀",hearing:"👂",smell:"👃",taste:"👅",touch:"✋"};
const GUIDE={english:"Say the sound, not the letter name. Keep it short and clear. Then find the sound in a familiar word.",maths:"Start with real objects. Touch, move and count them before looking at numerals. Ask: how do you know?",reading:"Read aloud and point to the words. Pause to ask what is happening, why it happened and which clue helped.",bonus:"Explore together with real, safe things. Name it, point to it, and talk about what it does."};
let parentToken="";
try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const client=createClient(url,anon);const {data:{session}}=await client.auth.getSession();parentToken=session?.access_token||"";}catch(e){}
const back=document.querySelector(".bar a");if(back)back.href="premium-pack-2-3.html?age="+encodeURIComponent(params.get("age")||"2-3")+(childId?"&child="+encodeURIComponent(childId):"");
const style=document.createElement("style");
style.textContent=`
#out{max-width:210mm;margin:0 auto;padding:8px 10px 30px;color:#173b5b}
.print-guide,.worksheet-page{box-sizing:border-box;width:190mm;max-width:100%;min-height:250mm;margin:12px auto;padding:12mm;background:#fff;border:2px solid #c8dfed;border-radius:5mm;box-shadow:0 6px 22px #173b5b12}
.print-brand{display:flex;justify-content:space-between;gap:8px;align-items:center;padding-bottom:5mm;border-bottom:2px solid #e2eff6;font-size:9pt;font-weight:900;letter-spacing:.5px;color:#2878b9}
.print-guide h1,.worksheet-page h1{font-size:25pt;color:#173b5b;margin:12mm 0 5mm}
.print-guide h2{color:#b27b20;font-size:15pt;margin:10mm 0 3mm}
.print-guide p,.worksheet-page p{font-size:13pt;line-height:1.55}
.worksheet-page ol{padding-left:8mm}
.worksheet-page li{font-size:12pt;line-height:1.35;margin:3mm 0;break-inside:avoid}
.worksheet-note{margin-top:8mm;padding:4mm;border-radius:3mm;background:#f1f8fc;font-size:9pt}
.worksheet-task{padding:2mm 0;border-bottom:1px dashed #c8dce8}.worksheet-reference-objects{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2mm;margin:2mm 0}.worksheet-reference-object{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1mm;min-height:18mm;padding:1.5mm;border:1px solid #d6e7f1;border-radius:3mm;background:#f8fcff;text-align:center}.worksheet-reference-object span{font-size:20pt}.worksheet-reference-object small{font-size:7.5pt;font-weight:800}.worksheet-response-line{min-height:18mm;margin-top:1mm;border-bottom:1px solid #aabfce}
.card-sheet{box-sizing:border-box;width:190mm;max-width:100%;margin:10px auto;padding:0;display:grid;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(2,128mm);gap:5mm;break-after:page;page-break-after:always}
.collectible-card{box-sizing:border-box;min-height:128mm;padding:5mm;border:2.5px solid #8ebfe0;border-radius:5mm;background:#fff;display:flex;flex-direction:column;gap:3mm;overflow:hidden;break-inside:avoid}
.collectible-card.back{border-color:#e5c36b;background:#fffefa}
.collectible-top{display:flex;justify-content:space-between;gap:4px;font-size:8pt;font-weight:900;color:#47718c}
.collectible-art{display:grid;place-items:center;min-height:45mm;margin:2mm 0;border:1.5px solid #d4e7f2;border-radius:4mm;background:#f5fbff;font-size:43pt;font-weight:900}
.collectible-card h2{font-size:14pt;line-height:1.2;margin:1mm 0;color:#173b5b}
.collectible-card p{font-size:9.5pt;line-height:1.35;margin:1mm 0}
.collectible-card .back-label{font-size:8pt;font-weight:1000;letter-spacing:1px;color:#a7791b}
.collectible-card .answer{margin-top:auto;padding:3mm;border-radius:3mm;background:#f2f8fc;font-weight:900}
.collectible-footer{margin-top:auto;padding-top:2mm;border-top:1px dashed #c8dce8;font-size:8pt;font-weight:900;color:#64849a}
@media(max-width:700px){.card-sheet{grid-template-columns:1fr;grid-template-rows:auto}.collectible-card{min-height:120mm}.print-guide,.worksheet-page{padding:7mm}}
@media print{
 @page{size:A4 portrait;margin:10mm}
 html,body{height:auto!important;min-height:0!important;background:#fff!important}
 body *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
 .bar{display:none!important}
 #out{width:auto;max-width:none;margin:0;padding:0}
 .print-guide,.worksheet-page{box-sizing:border-box;width:auto;max-width:none;height:auto;min-height:265mm;max-height:none;margin:0;padding:8mm;border-radius:0;box-shadow:none;break-after:page;page-break-after:always;overflow:visible}
 .worksheet-page li{break-inside:avoid}
 .worksheet-reference-objects{min-height:0}
 .worksheet-response-line{min-height:14mm}
 .card-sheet{box-sizing:border-box;width:auto;max-width:none;margin:0;padding:0;gap:4mm;grid-template-rows:repeat(2,128mm);break-after:page;page-break-after:always}
 .collectible-card{min-height:128mm}
 .back-sheet{direction:rtl}.back-sheet .collectible-card{direction:ltr}
 #out>:last-child{break-after:auto!important;page-break-after:auto!important}
}
`;
document.head.append(style);
async function fetchContent(age,subject){
 const headers={"Content-Type":"application/json","apikey":anon};
 const ownerPreview=!!(await (async()=>{try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const c=createClient(url,anon);const {data:{user}}=await c.auth.getUser();return user?.email?.trim().toLowerCase()==="onissmartstart@gmail.com";}catch(e){return false;}})());
 if((childId||ownerPreview)&&parentToken)headers.Authorization="Bearer "+parentToken;
 else if(token)headers["x-child-session"]=token;
 else if(parentToken)headers.Authorization="Bearer "+parentToken;
 const packCode=subject+"_"+age.replace("-","_");
 const response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({action:"get_pack_content",pack_code:packCode,child_id:childId})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.allowed||!result.content)throw new Error(result.error||"This age-group pack is not unlocked or has not been released yet.");
 return result.content;
}
function brand(){const b=el("div",null,"print-brand");b.append(el("span","ONI'S SMART START 🦉"),el("span","BUILDING LITTLE MINDS"));return b;}
function addGuide(title,text,subject){const p=el("section",null,"print-guide");p.append(brand(),el("h1",title),el("h2","Understand it first"),el("p",text||GUIDE[subject]),el("h2","How to explore"),el("p","Talk about the idea. Show it with real objects. Let your child try. Then ask: “How do you know?” Praise careful thinking, not speed."));out.append(p);}
function referenceObjects(task,index,subject){
 const t=String(task||"").toLowerCase();
 const bank={
  moon:"🌙",sun:"☀️",apple:"🍎",banana:"🍌",orange:"🍊",pear:"🍐",grapes:"🍇",strawberry:"🍓",lemon:"🍋",
  pig:"🐷",cat:"🐱",dog:"🐶",fish:"🐟",duck:"🦆",goat:"🐐",puppy:"🐶",turtle:"🐢",monkey:"🐒",
  train:"🚆",ship:"🚢",boat:"⛵",plane:"✈️",kite:"🪁",bus:"🚌",car:"🚗",ball:"⚽",book:"📘",seed:"🌱",plant:"🪴",
  flower:"🌼",leaf:"🍃",water:"💧",rain:"🌧️",umbrella:"☂️",bell:"🔔",pencil:"✏️",sock:"🧦",shoe:"👟",
  nose:"👃",eyes:"👀",ears:"👂",hands:"👐",fingers:"🤏",knees:"🦵",feet:"🦶",skull:"💀",
  circle:"⚪",square:"🟦",triangle:"🔺",rectangle:"▭",cube:"🧊",red:"🔴",blue:"🔵",yellow:"🟡",green:"🟢",
  hearing:"👂",smell:"👃",taste:"👅",touch:"✋",sight:"👀",magnet:"🧲",ice:"🧊",root:"🌱",roots:"🌱",
  star:"⭐",counter:"🔵",counters:"🔵",block:"🧱",blocks:"🧱",basket:"🧺",tomato:"🍅",bottle:"🍼",bottle:"🍼"
 };
 const found=[];
 const tokens=t.match(/[a-z]+/g)||[];
 for(const word of Object.keys(bank))if(tokens.includes(word)&&!found.some(x=>x.label===word))found.push({label:word,icon:bank[word]});
 for(const [word,icon] of Object.entries(bank))if(String(task||"").includes(icon)&&!found.some(x=>x.icon===icon))found.push({label:word,icon});
 if(found.length>=2)return found.slice(0,4);
 const presets={
  english:[["moon","🌙"],["sun","☀️"],["cat","🐱"],["fish","🐟"]],
  maths:[["apple","🍎"],["banana","🍌"],["orange","🍊"],["star","⭐"]],
  reading:[["book","📘"],["plant","🪴"],["kite","🪁"],["bus","🚌"]],
  bonus:[["eyes","👀"],["ears","👂"],["nose","👃"],["hands","👐"]]
 };
 return (presets[subject]||presets.english).map(([label,icon],i)=>({label,icon})).slice(0,4);
}
function referenceObjects(task,index,subject){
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
 if(found.length>=2)return found.slice(0,4);
 const presets={
  english:[["moon","🌙"],["sun","☀️"],["cat","🐱"],["fish","🐟"]],
  maths:[["apple","🍎"],["banana","🍌"],["orange","🍊"],["star","⭐"]],
  reading:[["book","📘"],["plant","🪴"],["kite","🪁"],["bus","🚌"]],
  bonus:[["eyes","👀"],["ears","👂"],["nose","👃"],["hands","👐"]]
 };
 return (presets[subject]||presets.english).map(([label,icon])=>({label,icon})).slice(0,4);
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
 sheets.forEach((sheet,sheetIndex)=>{
  addGuide(sheet.title,sheet.instructions+" "+GUIDE[subject],subject);
  const tasks=sheet.tasks.length?sheet.tasks:["Talk about what you noticed. Draw or explain one thing you learned."];
  for(let start=0;start<tasks.length;start+=2){
   const page=el("section",null,"worksheet-page");
   const part=tasks.length>4?" · Part "+(Math.floor(start/2)+1):"";
   page.append(brand(),el("h1",sheet.title+part),el("p","Name: ______________________________    Date: ______________"));
   const list=el("ol");
   tasks.slice(start,start+2).forEach((task,index)=>{
    const li=el("li",null,"worksheet-task");
    li.append(el("p",task));
    const refs=el("div",null,"worksheet-reference-objects");
    referenceObjects(task,index+sheetIndex+start,subject).forEach(object=>{
     const chip=el("div",null,"worksheet-reference-object");
     chip.append(el("span",object.icon),el("small",object.label));refs.append(chip);
    });
    li.append(refs,el("p","Show your thinking. Draw, point, write or use real objects."));
    li.append(el("div",null,"worksheet-response-line"));
    list.append(li);
   });
   page.append(list,el("p","⭐ I tried. I can explain my thinking."));
   if(sheet.note)page.append(el("p","Grown-up guide: "+sheet.note,"worksheet-note"));
   page.append(el("p","ONI'S SMART START · I looked. I thought. I tried.","collectible-footer"));
   out.append(page);
  }
 });
}
function cardFace(item,index,total,subject,back){
 const card=el("article",null,"collectible-card"+(back?" back":""));
 const top=el("div",null,"collectible-top");top.append(el("span","ONI'S SMART START · "+subject.toUpperCase()),el("span",String(index+1).padStart(2,"0")+" / "+total));card.append(top);
 if(!back){
  const word=String(item.word||item.answer||item.symbol||item.numeral||"").toLowerCase();
  const symbol=item.symbol||item.numeral||ICON[word]||item.word||"✦";
  card.append(el("div",symbol,"collectible-art"),el("h2",item.title||"Learning card"),el("p",item.example||item.story||item.teach||"Look closely. Say what you notice."));
  card.append(el("div","COLLECT · NOTICE · DISCOVER","collectible-footer"));
 }else{
  card.append(el("div","THE BACK · UNDERSTAND & TRY","back-label"),el("h2",item.title||"Learning card"),el("p",item.teach||"Talk about what this card is teaching."));
  if(item.example)card.append(el("p","Look and listen: "+item.example));
  if(item.task)card.append(el("p","Your turn: "+item.task));
  if(item.answer)card.append(el("p","Answer clue: "+item.answer,"answer"));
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
  page.append(brand(),el("h1",item.title||"Story time"),el("p",item.story));
  page.append(el("h2","Think and tell"),el("p",item.followUpQuestion||item.task||"What happened in the story?"));
  page.append(el("h2","What clue helped you?"),el("p","Tell the story in your own words. Point to a detail that helped you understand."));
  if(item.followUpAnswer||item.answer){const key=el("div",null,"worksheet-note");key.append(el("strong","Adult guide"),el("p",item.followUpAnswer||item.answer));page.append(key);}
  out.append(page);
 });
 msg.textContent="Front and back card sheets are paired in order. For double-sided printing, choose flip on the long edge.";
}
$("show").addEventListener("click",async()=>{
 const age=$("age").value,subject=$("sub").value,kind=$("kind").value;
 out.replaceChildren();$("print").disabled=true;msg.textContent="Checking your family's access…";
 try{
  const content=await fetchContent(age,subject);
  msg.textContent="";
  if(kind==="cards")renderCards(age,subject,content);else renderSheets(age,subject,content);
  $("print").disabled=false;
 }catch(e){msg.textContent=e.message||"We could not open this learning pack. Please sign in and try again.";}
});
const requestedAge=params.get("age");if(requestedAge&&[...$("age").options].some(x=>x.value===requestedAge))$("age").value=requestedAge;
$("print").addEventListener("click",()=>{
 if(!out.children.length){msg.textContent="Choose a worksheet or card set before printing.";return;}
 const oldTitle=document.title;
 document.title="ONI'S Smart Start · Ages "+$("age").value+" · "+$("sub").value;
 msg.textContent="Opening your device's print preview…";
 try{window.print();}catch(e){msg.textContent="Print preview could not open. Use your browser's Print option.";document.title=oldTitle;}
});
window.addEventListener("afterprint",()=>{msg.textContent="Print preview closed. You can print this set again or choose another activity.";});

})();