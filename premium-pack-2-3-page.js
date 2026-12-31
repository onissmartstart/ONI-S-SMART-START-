/* My collection: everything for one age, in three clear parts. The Activities tab uses the same page and shows only its own part. */
(async function(){
 const $=id=>document.getElementById(id),SS=window.SmartStart,{el}=SS,status=$("packStatus"),app=$("packApp"),only=document.querySelector("main").dataset.view==="activities";
 const token=SS.childToken(),params=new URLSearchParams(location.search),{child:childId,age}=SS.place(),data={items:{},worksheets:{}};
 document.title=(only?"Activities":"My collection")+" · Ages "+age+" | ONI'S Smart Start";
 document.querySelector(".pack-kicker").textContent="Smart Start Plus · Ages "+age.replace("-","–");
 const ownerPreview=SS.isOwner(),subjects=["english","maths","reading","bonus"],labels={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
 const howToHelp={
  english:"A sound is what we hear and say. Letters are the marks we see. Say the sound clearly, find it in a word, then use the word in a sentence.",
  maths:"Start with real things. Let your child touch, move and draw before choosing an answer, then ask: how do you know?",
  reading:"Read the story aloud together. Ask what happened, why it happened, and which words helped your child decide.",
  bonus:"Explore with real, safe things. Name what you notice, guess what might happen, then talk about what did."
 };
 const results=await SS.packs(subjects,age,{childId,owner:ownerPreview});
 subjects.forEach((subject,i)=>{if(!results[i].ok)return;data.items[subject]=results[i].content.items||[];data.worksheets[subject]=results[i].content.worksheets||[];});
 const available=subjects.filter((_,i)=>results[i].ok),offline=results.some(r=>r.reason==="offline");
 const link=(text,href)=>el("a",{class:"pack-action",href,text}),tryAgain=()=>{const b=el("button",{type:"button",class:"pack-action primary",text:"Try again"});b.addEventListener("click",()=>location.reload());return b;};
 if(!available.length){
  // Say why it didn't open. A connection problem must never look like an unpaid pack.
  const first=results.find(r=>r.reason==="offline")||results[0],actions=el("div",{class:"pack-status-actions"});
  if(first.reason==="offline")actions.append(tryAgain());
  else if(first.reason==="signin")actions.append(link("Parent login",SS.loginUrl()),link("Connect this device","child-mode"));
  else if(first.reason==="age_mismatch")actions.append(link("Choose the right collection","plus-learning"));
  else if(first.reason==="choose_child"||first.reason==="wrong_family")actions.append(link("Choose a child","plus-learning"));
  else if(first.reason==="unavailable")actions.append(link("Explore free activities","learning-corner"));
  else actions.append(link("See plans and packs","pricing?age="+encodeURIComponent(age)),link("Explore free activities","learning-corner"));
  status.replaceChildren(el("p",{text:first.message+(first.reason==="offline"?" Your family's access hasn't changed.":"")}),actions);return;
 }
 if(offline)app.prepend(el("p",{class:"pack-status"},"Some subjects couldn't load just now. ",tryAgain()));
 if(ownerPreview){
  status.before(el("p",{class:"owner-preview-note",text:"Owner preview · Ages "+age+" collections are open for review. Parent purchase and membership restrictions remain unchanged."}));
  if(!childId&&!token){const select=el("select",{"aria-label":"Preview age group"},...window.PlayList.AGES.map(value=>el("option",{value,text:"Ages "+value})));select.value=age;select.addEventListener("change",()=>{location.href=SS.page+"?age="+encodeURIComponent(select.value);});app.prepend(el("section",{class:"owner-age-switch"},el("label",{},"Owner preview · Choose an age group ",select)));}
 }
 status.hidden=true;app.hidden=false;
 let current=available.includes(params.get("subject"))?params.get("subject"):available[0];
 const to=(page,extra={})=>page+"?"+new URLSearchParams({age,...extra}),count=(n,one,many)=>n+" "+(n===1?one:many);
 function renderTabs(){
  $("packTabs").replaceChildren(...available.map(key=>{const b=el("button",{class:"pack-tab "+key+(key===current?" active":""),type:"button",role:"tab","aria-selected":String(key===current)},el("img",{src:"assets/subject-"+key+".svg",width:"34",height:"34",alt:""}),labels[key]);
   b.addEventListener("click",()=>{current=key;const next=new URL(location.href);next.searchParams.set("subject",key);history.replaceState(null,"",next);window.PlusNav?.refresh();render();});return b;}));
 }
 /* One part of the collection: a picture, a name, how much is in it, and the way to its own tab. */
 const part=(name,icon,title,amount,more,...inside)=>only?el("section",{class:"pack-part only"},...inside):el("section",{class:"pack-part "+name},el("header",{class:"part-head"},el("span",{class:"part-icon","aria-hidden":"true",text:icon}),el("div",{},el("h2",{text:title}),el("span",{class:"part-count",text:amount})),el("a",{class:"part-more",href:more},"Open "+title+" ",el("span",{"aria-hidden":"true",text:"→"}))),...inside);
 const rows=list=>el("ul",{class:"topic-list"},...list.map(([href,title,text])=>el("li",{},el("a",{class:"topic-card",href},el("strong",{text:title}),el("span",{text})))));
 const fold=(name,amount,open,list)=>el("details",{class:"pack-area",open},el("summary",{},el("span",{text:name}),el("small",{text:amount})),rows(list));
 function activities(){
  const items=data.items[current],areas=new Map();items.forEach(item=>{const area=item.area||"Activities";if(!areas.has(area))areas.set(area,[]);areas.get(area).push(item);});
  // Groups open with a tap, so sixty activities never arrive at once.
  return part("activities","✏️","Activities",count(items.length,"activity","activities"),to("activities",{subject:current}),...[...areas].map(([area,group],i)=>fold(area,count(group.length,"activity","activities"),only&&!i,group.map(item=>["learn?"+new URLSearchParams({pack:current,age,id:item.id}),item.title,item.task]))));
 }
 function games(){
  const list=window.PlayList.forAge(age,current);
  return part("play","🎲","Play Studio",count(list.length,"game","games"),to("play",{subject:current}),el("div",{class:"game-grid"},...list.map(game=>el("a",{class:"game-card",href:to("play",{subject:current,game:game.id})},el("span",{class:"game-icon","aria-hidden":"true",text:game.icon}),el("strong",{text:game.name}),el("span",{text:game.blurb})))));
 }
 function sheets(){
  const list=data.worksheets[current];if(!list.length)return "";
  return part("print","🖨️","Print Studio",count(list.length,"worksheet","worksheets"),to("print",{subject:current}),fold("One page each, with answers",count(list.length,"worksheet","worksheets"),false,list.map((sheet,i)=>[to("print",{subject:current,sheet:i+1}),sheet.title,sheet.skill||sheet.instructions||""])));
 }
 function render(){
  renderTabs();
  // The words are for parents, so they wait behind one line. Children go straight to the pictures.
  $("packIntro").replaceChildren(el("details",{},el("summary",{text:"For grown-ups: what this covers"}),el("p",{text:"In this collection: "+[...new Set(data.items[current].map(item=>item.area).filter(Boolean))].join(", ")+"."}),el("p",{text:howToHelp[current]})));
  $("packParts").replaceChildren(activities(),...(only?[]:[games(),sheets()]));
 }
 render();
})();
