/* Print Studio: worksheets (one page each, with answers for grown-ups), question cards and stories. */
(async function(){
const SS=window.SmartStart,$=id=>document.getElementById(id),out=$("out"),msg=$("msg");
const params=new URLSearchParams(location.search),{child:childId,age:startAge}=SS.place(),owner=SS.isOwner();
const el=(tag,cls,...kids)=>{const node=document.createElement(tag);if(cls)node.className=cls;node.append(...kids.filter(kid=>kid!==undefined&&kid!==null));return node;};
const button=(text,run,cls="")=>{const b=el("button",("button "+cls).trim(),text);b.type="button";b.addEventListener("click",run);return b;};
const NAMES={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
let only=Number(params.get("sheet"))||0;

/* ----- One sheet of paper ----- */
const paper=(cls,...kids)=>el("section","paper "+cls,el("div","paper-in",...kids));
const brand=right=>el("div","print-brand",el("span","","ONI'S Smart Start"),el("span","",right||"No Child Is Dull."));
const nameLine=()=>el("div","sheet-name",el("span","","Name"),el("span","","Date"));
const lines=count=>el("div","ruled",...Array.from({length:count},()=>el("i")));
const letters="abcdefghijkl";
const row=(i,rows,...kids)=>el("div","row",rows.length>1?el("span","letter",letters[i]):null,...kids);
/* With no instruction of its own, a part's question becomes its heading. */
const leads=s=>s.kind==="draw"||(!s.how&&["write","tick"].includes(s.kind)),ask=s=>s.q&&!leads(s)?el("p","ask",s.q):null;
const PART={
 trace:s=>[].concat(s.text).map(text=>el("div","trace-line"+(String(text).length>16?" long":String(text).length>7?" mid":""),el("span","",text),el("i"))),
 circle:s=>s.rows.map((r,i)=>row(i,s.rows,el("span","q",r.q),el("span","options"+(r.options.some(o=>o.length>18)?" long":""),...r.options.map(o=>el("span","",o))))),
 tick:s=>{const ring=/circle/i.test(s.how+s.q);return [ask(s),el("div","ticks"+(ring?" ring":"")+(s.options.some(o=>o.length>24)?" long":""),...s.options.map(o=>el("span","",ring?null:el("b"),o)))];},
 match:s=>[el("div","pairs",el("div","",...s.left.map(t=>el("span","",t,el("b")))),el("div","",...s.right.map(t=>el("span","",el("b"),t))))],
 fill:s=>s.rows.map((r,i)=>row(i,s.rows,el("span","q",r.q))),
 sums:s=>[el("div","sum-grid",...s.rows.map(r=>el("span","",r.q+(/=|__/.test(r.q)?"":" ="),/__/.test(r.q)?null:el("b"))))],
 count:s=>s.rows.map((r,i)=>row(i,s.rows,el("span","q",r.q),el("b","answer-box"))),
 tf:s=>s.rows.map((r,i)=>row(i,s.rows,el("span","q",r.q),el("b","answer-box"))),
 order:s=>[el("div","steps",...s.items.map(t=>el("span","",el("b"),t)))],
 sort:s=>[el("div","bank",...s.items.map(t=>el("span","",t))),el("div","groups",...s.groups.map(g=>el("div","",el("strong","",g))))],
 write:s=>[ask(s),lines(s.lines||3)],
 draw:s=>[s.how?el("p","ask",s.how):null,el("div","draw-box")],
 say:s=>[el("p","ask","🗣️ "+s.q)],
 story:s=>[el("div","story-text",...String(s.text).split("\n").map(p=>el("p","",p)))]
};
function section(s){const box=el("section","part part-"+s.kind);const title=leads(s)?s.q:s.how;if(s.part||title)box.append(el("h3","",s.part?el("b","",s.part):null,title||""));box.append(...(PART[s.kind]?.(s)||[]).filter(Boolean));return box;}
const answerFor=s=>s.rows?s.rows.map((r,i)=>(s.rows.length>1?letters[i]+") ":"")+r.a).join("   "):[].concat(s.a||[]).join(s.kind==="order"?" → ":"; ");
function answers(sheet){
 const list=el("dl","answers");
 for(const s of sheet.sections){const text=answerFor(s);if(text)list.append(el("dt","",s.part||"•"),el("dd","",text));}
 return el("section","answer-block",el("h3","",sheet.title),el("p","",sheet.help),list);
}
const worksheet=sheet=>paper("worksheet",brand(),el("h2","sheet-title",sheet.title),el("p","sheet-skill",sheet.skill),nameLine(),el("div","parts",...sheet.sections.map(section)),el("p","sheet-foot","⭐ I looked. I thought. I tried."));
/* Older packs keep their worksheets as a plain list of tasks. */
const modern=sheet=>sheet.sections?sheet:{title:sheet.title||"Learning sheet",skill:sheet.instructions||"",help:sheet.printNote||"",sections:(sheet.tasks||[]).slice(0,4).map((q,i)=>({kind:"draw",part:"ABCD"[i],how:"",q}))};

/* ----- Fit everything on its page: tighten the spacing when needed, never cut anything off. ----- */
function fit(){for(const page of out.querySelectorAll(".paper")){const inside=page.firstElementChild;for(const step of ["","snug","tight","tiny"]){page.classList.remove("snug","tight","tiny");if(step)page.classList.add(step);if(inside.scrollHeight<=inside.clientHeight+1)break;}}}
/* The page on screen is the page on paper, only smaller on a phone. */
const size=()=>out.style.setProperty("--fit",String(Math.min(1,(document.documentElement.clientWidth-24)/794)));
addEventListener("resize",size);size();

function printOnly(pages){
 out.classList.add("some");pages.forEach(page=>page.classList.add("chosen"));
 addEventListener("afterprint",()=>{out.classList.remove("some");pages.forEach(page=>page.classList.remove("chosen"));},{once:true});window.print();
}
const heading=(text,...buttons)=>el("div","sheet-bar",el("span","",text),...buttons);
function renderSheets(content){
 const all=(content.worksheets||[]).map(modern);if(!all.length)throw new Error("Worksheets for this pack are not ready yet.");
 const shown=only&&all[only-1]?[all[only-1]]:all;
 for(const sheet of shown){const page=worksheet(sheet);out.append(heading("Worksheet "+(all.indexOf(sheet)+1)+" of "+all.length,button("Print this one",()=>printOnly([page]))),page);}
 // The answers come last, so they can stay with the grown-up.
 const pages=[];
 for(let at=0;at<shown.length;at+=4)pages.push(paper("answer-page",brand("For grown-ups"),el("h2","sheet-title","Answers"),...shown.slice(at,at+4).map(answers)));
 out.append(heading("Answers for grown-ups",button("Print the answers",()=>printOnly(pages))),...pages);
 if(shown.length<all.length)out.append(heading("",button("Show all "+all.length+" worksheets",()=>{only=0;show();},"primary")));
 msg.textContent=shown.length>1?shown.length+" worksheets, one page each, then the answers. “Print” prints them all.":"";
}

/* ----- Cards to cut out, and stories ----- */
/* An on-screen question, drawn the way a worksheet asks it. */
function asSheet(item){
 const f=item.format||{},q=item.followUpQuestion||item.task,az=list=>[...list].sort((a,b)=>String(a).localeCompare(String(b)));
 if(f.type==="matching")return {kind:"match",how:q,left:f.pairs.map(p=>p.left),right:az(f.choices)};
 if(f.type==="order")return {kind:"order",how:q,items:az(f.items)};
 if(f.type==="sort")return {kind:"sort",how:q,groups:f.categories,items:az(f.items.map(x=>x.label))};
 if(f.type==="multi")return {kind:"tick",how:q,options:az(f.choices)};
 if(f.type==="truefalse")return {kind:"circle",how:q,rows:[{q:"",options:f.labels||["True","False"]}]};
 if(!f.type&&item.choices?.length)return {kind:"circle",how:q,rows:[{q:"",options:az(item.choices)}]};
 return {kind:"write",how:q,lines:f.type==="fill"?1:2};
}
function card(item,number,total,subject,back){
 const face=el("article","print-card"+(back?" back":""),el("div","card-top",el("span","",NAMES[subject]),el("span","",number+" of "+total)));
 if(back){face.append(el("strong","card-answer","Answer: "+item.answer),el("p","",item.why||""),el("p","card-teach",item.teach||""));return face;}
 const big=String(item.numeral||item.symbol||item.word||""),choices=item.choices?.length?item.choices:item.format?.choices||item.format?.items?.map(x=>x.label||x)||[];
 if(big)face.append(el("div","card-art"+(big.length>4?" word":""),item.icon?el("span","",item.icon):null,big));
 face.append(el("h3","",item.title),el("p","",item.task));
 if(choices.length)face.append(el("p","card-choices",[...choices].sort().join("   ·   ")));
 return face;
}
function renderCards(content,subject){
 const items=content.items||[],cards=items.filter(item=>!item.story),stories=new Map();
 // Several lessons share one story, so the story prints once with all of its questions.
 for(const item of items)if(item.story)stories.set(item.story,[...(stories.get(item.story)||[]),item]);
 for(const [text,about] of stories)out.append(paper("story-page",brand(NAMES[subject]),el("h2","sheet-title",(about[0].icon||"📖")+" "+(about[0].title||"Story time").replace(/^Story time: /,"")),
  el("div","story-text",...text.split("\n").map(p=>el("p","",p))),el("div","parts",...about.map((item,i)=>section({...asSheet(item),part:"ABCDEFGH"[i]})),section({kind:"draw",how:"",q:"Draw your favourite part."})),
  el("p","story-answers","For grown-ups: "+about.map((item,i)=>"ABCDEFGH"[i]+") "+(item.followUpAnswer||item.answer)).join("   "))));
 for(let at=0;at<cards.length;at+=4){const side=back=>paper("card-page"+(back?" back-page":""),...cards.slice(at,at+4).map((item,i)=>card(item,at+i+1,cards.length,subject,back)));out.append(side(false),side(true));}
 if(!out.children.length)throw new Error("Cards for this pack are not ready yet.");
 msg.textContent=cards.length?"For the cards, print on both sides and choose “flip on the long edge”, so each answer lands behind its question.":"";
}

/* ----- Choosing what to print: a subject, then worksheets or cards, then one page or all of them ----- */
let subject=NAMES[params.get("subject")]?params.get("subject"):"english",kind=params.get("kind")==="cards"?"cards":"sheets",all=params.has("kind"),turn=0;
const ageBox=$("age"),go=extra=>{const next=new URL(location.href);for(const [key,value] of Object.entries(extra))value?next.searchParams.set(key,value):next.searchParams.delete(key);history.replaceState(null,"",next);window.PlusNav?.refresh();};
ageBox.value=startAge;if(childId&&!owner)ageBox.closest("label").hidden=true;
function drawTabs(){
 $("subs").replaceChildren(...Object.keys(NAMES).map(key=>{const picture=SS.el("img",{src:"assets/subject-"+key+".svg",width:"34",height:"34",alt:""}),b=el("button","pack-tab "+key+(key===subject?" active":""),picture,NAMES[key]);b.type="button";b.setAttribute("aria-pressed",String(key===subject));b.addEventListener("click",()=>{subject=key;only=0;all=kind==="cards";go({subject,sheet:"",kind:all?kind:""});show();});return b;}));
 $("kinds").replaceChildren(...[["sheets","Worksheets"],["cards","Cards and stories"]].map(([key,name])=>{const b=el("button","kind-tab"+(key===kind?" active":""),name);b.type="button";b.setAttribute("aria-pressed",String(key===kind));b.addEventListener("click",()=>{kind=key;only=0;all=key==="cards";go({kind:all?key:"",sheet:""});show();});return b;}));
}
async function show(){
 const mine=++turn,age=ageBox.value,print=$("print"),back=$("show");drawTabs();out.replaceChildren();$("list").replaceChildren();print.disabled=true;print.hidden=back.hidden=true;msg.textContent="Getting your pages ready…";
 try{
  const result=await SS.pack(subject,age,{childId,owner});if(mine!==turn)return;if(!result.ok)throw new Error(result.message);
  msg.textContent="";const sheets=(result.content.worksheets||[]).map(modern);
  if(kind==="sheets"&&!only&&!all){
   // First a list, so a family can open the one page it needs.
   if(!sheets.length)throw new Error("Worksheets for this pack are not ready yet.");
   const open=button("Print all "+sheets.length+" worksheets",()=>{all=true;go({kind:"sheets"});show();},"gold");
   $("list").append(el("div","list-head",el("strong","",sheets.length+" worksheets, one page each"),open),el("ul","topic-list",...sheets.map((sheet,i)=>{const a=el("a","topic-card",el("strong","",sheet.title),el("span","",sheet.skill));a.href="print?"+new URLSearchParams({age,subject,sheet:i+1});return el("li","",a);})));return;
  }
  if(kind==="cards")renderCards(result.content,subject);else renderSheets(result.content);
  await document.fonts?.ready;fit();print.hidden=false;print.disabled=false;print.textContent=only?"Print this worksheet":"Print all these pages";back.hidden=kind==="cards";
 }catch(error){if(mine!==turn)return;out.replaceChildren();msg.textContent=error.message||"We could not open this pack. Please sign in and try again.";}
}
document.querySelector(".pack-kicker").textContent="Smart Start Plus · Ages "+startAge.replace("-","–");
ageBox.addEventListener("change",()=>{only=0;all=kind==="cards";go({sheet:""});document.querySelector(".pack-kicker").textContent="Smart Start Plus · Ages "+ageBox.value.replace("-","–");show();});
$("show").addEventListener("click",()=>{only=0;all=false;go({sheet:"",kind:""});show();});
$("print").addEventListener("click",()=>{const title=document.title;document.title="ONI'S Smart Start · Ages "+ageBox.value+" · "+NAMES[subject];addEventListener("afterprint",()=>{document.title=title;},{once:true});window.print();});
show();
})();
