(async function(){
 const $=id=>document.getElementById(id),status=$("activityStatus"),root=$("premiumActivity"),params=new URLSearchParams(location.search),pack=params.get("pack")||"english",itemId=params.get("id"),gameId=params.get("game");let data={},gameData={};
 const supabaseUrl="https://osowkxxfntwpauajaarc.supabase.co",anon="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9",endpoint=supabaseUrl+"/functions/v1/child-access",token=(localStorage.getItem("onis_child_session")||sessionStorage.getItem("onis_child_session")||""),childId=params.get("child")||new URLSearchParams(location.search).get("child"),age=(["2-3","3-4","4-5","5-6","6-7","7-8"].includes(params.get("age"))?params.get("age"):"2-3");
 const backLink=$("backLink");if(backLink)backLink.href="premium-pack-2-3.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):"");
 let parentToken="",ownerPreview=false;
 try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const c=createClient(supabaseUrl,anon);const {data:{user}}=await c.auth.getUser();ownerPreview=user?.email?.trim().toLowerCase()==="onissmartstart@gmail.com";const {data:{session}}=await c.auth.getSession();parentToken=session?.access_token||"";}catch(e){}
 const code=pack+"_"+age.replace("-","_");
 try{
  const headers={"Content-Type":"application/json","apikey":anon};
  if((childId||ownerPreview)&&parentToken)headers.Authorization="Bearer "+parentToken;
  else if(token)headers["x-child-session"]=token;
  else if(parentToken)headers.Authorization="Bearer "+parentToken;
  const res=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({action:"get_pack_content",pack_code:code,child_id:childId})});
  const result=await res.json().catch(()=>({}));
  if(!res.ok||!result.allowed||!result.content)throw new Error(result.error||"This collection is not unlocked for this child yet. Check the child's age band and confirmed Plus access.");
  data[pack]=result.content.items||[];gameData=result.content.games||{};
 }catch(e){status.textContent=e.message||"Please return to your collection and check access.";return;}
 const names={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};document.title=names[pack]+" · Ages "+age+" | ONI'S Smart Start";
 if(!data||!data[pack]){status.textContent="This learning adventure could not be found.";return;}
 const item=(data[pack]||[]).find(x=>x.id===itemId);
 if(!item&&!gameId){status.textContent="This activity could not be found. Please return to your collection.";return;}
 status.hidden=true;root.hidden=false;
 const card=document.createElement("article");card.className="plus-activity-card";root.append(card);
 const ribbon=document.createElement("span");ribbon.className="plus-ribbon";ribbon.textContent="✦ SMART START PLUS · AGE "+age+" · "+names[pack].toUpperCase();card.append(ribbon);
 const title=document.createElement("h1");title.textContent=gameId?gameTitle(gameId):item.title;card.append(title);
 const sub=document.createElement("p");sub.className="plus-subtitle";sub.textContent="A little learning adventure made for curious minds. First we understand, then we explore, play and show what we know.";card.append(sub);
 const mascot=document.createElement("div");mascot.className="plus-mascot-banner";mascot.innerHTML='<div class="plus-mascot" aria-hidden="true">🦉</div><p><strong>Hello, little explorer!</strong><br>Take your time. You can listen again, ask an adult to help, and try more than once.</p>';card.append(mascot);
 function gameTitle(id){return ({ "sound-hunt":"Sound Scout Hunt","blend-builder":"Blend Builder","word-match":"Word Detective","count-and-tap":"Count & Tap","pattern-play":"Pattern Parade","shape-sort":"Shape Sorting Party","story-sequencer":"Story Sequencer","picture-clues":"Picture Clue Detective","what-happens-next":"What Happens Next?","body-bingo":"Body Parts Bingo","colour-search":"Colour Search","five-senses":"Five Senses Explorer"})[id]||"Learning Game";}
 function say(t){if(!("speechSynthesis"in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.78;u.pitch=1.05;speechSynthesis.speak(u);}
 function panel(label,text,cls){const p=document.createElement("section");p.className=cls;const l=document.createElement("span");l.className="panel-label";l.textContent=label;const body=document.createElement("p");body.textContent=text;p.append(l,body);return p;}
 function btn(text,fn,cls=""){const b=document.createElement("button");b.type="button";b.className="plus-button "+cls;b.textContent=text;b.addEventListener("click",fn);return b;}
 function save(attempts=1){if(pack==="bonus"||(!token&&!parentToken)||(!token&&!childId))return;const headers={"Content-Type":"application/json","apikey":anon};if(token)headers["x-child-session"]=token;else headers.Authorization="Bearer "+parentToken;const body={action:"progress",department:pack,activity_key:"plus-"+age+":"+item.id,skill:item.area||"Smart Start Plus",activity_title:item.title,attempt_count:attempts,first_try_correct:attempts===1};if(!token)body.child_id=childId;fetch(endpoint,{method:"POST",headers,body:JSON.stringify(body)}).catch(()=>{});}
 if(gameId){renderGame(gameId);return;}
 card.append(panel("01 · Understand this first",item.teach||"Let's look carefully and learn together.", "teaching-panel"));
 card.append(panel("02 · Watch and listen",item.example||item.story||item.task,"example-panel"));
 // Each activity uses its own task interaction; no generic object-moving mat.
 if(item.story)renderStory(item);
 else if(item.symbol||item.numeral)renderFlashcard(item);
 const audio=btn("🔊 Listen to the explanation",()=>say([item.teach,item.example,item.story,item.task,item.followUpQuestion].filter(Boolean).join(". ")),"gold");
 card.append(Object.assign(document.createElement("div"),{className:"plus-buttons"}));card.lastChild.append(audio);
 const begin=btn("I understand. Let's try!",()=>renderQuestion(item),"primary");card.append(begin);
function renderTracePractice(x){
 const section=document.createElement("section");section.className="trace-practice";
 const label=document.createElement("span");label.className="panel-label";label.textContent=x.numeral?"NUMBER WRITING STUDIO":"LETTER & SOUND WRITING STUDIO";
 const heading=document.createElement("h2");heading.textContent=x.numeral?"Trace number "+x.numeral:"Trace "+x.symbol;
 const guide=document.createElement("p");guide.textContent=x.numeral?"Start at the top. Follow the number's shape with your finger. Say the number, then count that many objects.":"Look at the letter. Start where the small dot appears and follow the dotted path. Say the sound as your finger moves.";
 const model=document.createElement("div");model.className="trace-model";const big=document.createElement("span");big.textContent=x.numeral||x.symbol;const sound=document.createElement("small");sound.textContent=x.numeral?"SAY IT · TRACE IT · COUNT IT":"LOOK · TRACE · SAY THE SOUND";model.append(big,sound);
 const canvas=document.createElement("canvas");canvas.className="trace-canvas";canvas.width=900;canvas.height=300;canvas.setAttribute("aria-label","Finger tracing practice for "+(x.numeral||x.symbol));canvas.style.touchAction="none";
 const ctx=canvas.getContext("2d");const target=String(x.numeral||x.symbol).toUpperCase();function drawGuide(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.font="bold 238px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=5;ctx.strokeStyle="#9bbbd0";ctx.setLineDash([5,10]);ctx.strokeText(target,450,142);ctx.setLineDash([]);ctx.fillStyle="#4f91b7";ctx.beginPath();ctx.arc(450,25,9,0,Math.PI*2);ctx.fill();ctx.restore();}drawGuide();
 let drawing=false,last=null;const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
 canvas.addEventListener("pointerdown",e=>{drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle="#2878b9";ctx.lineWidth=15;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();last=p;});
 const stop=()=>{drawing=false;last=null;if(navigator.vibrate)navigator.vibrate(15);};canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
 const retry=btn("↻ Clear and trace again",drawGuide);const soundBtn=btn("🔊 Hear it again",()=>say(x.numeral?"Number "+x.numeral:x.symbol+" as in "+x.word),"gold");
 const challenge=document.createElement("p");challenge.className="trace-challenge";challenge.textContent=x.numeral?"Now write it in the air, then make a group of "+x.numeral+" objects.":"Now find the letter on your keyboard or in a book. Say its sound when you spot it.";
 section.append(label,heading,guide,model,canvas,retry,soundBtn,challenge);return section;
}
 function printTwoSidedCard(x){
 document.querySelectorAll(".worksheet-print,.flashcard-print-set,.plus-card-print-set").forEach(n=>n.remove());const set=document.createElement("div");set.className="plus-card-print-set";
 const front=document.createElement("section");front.className="plus-print-face plus-print-front";
 const brand=document.createElement("div");brand.className="plus-print-brand";brand.textContent="ONI'S SMART START · "+(x.numeral?"NUMBER EXPLORER":x.symbol==="ck"?"SPELLING TEAM":"SOUND SCOUT");
 const emblem=document.createElement("div");emblem.className="plus-print-emblem";emblem.textContent=x.numeral||x.symbol;
 const picture=document.createElement("div");picture.className="plus-print-picture";picture.textContent=x.numeral?"🔢":({apple:"🍎",moon:"🌙",sun:"☀️",cat:"🐱",dog:"🐶",fish:"🐟",pig:"🐷",duck:"🦆",ball:"⚽",egg:"🥚",orange:"🍊",leaf:"🍃",kite:"🪁",nest:"🪺",hat:"🎩",goat:"🐐",jam:"🍓",van:"🚐",zebra:"🦓",box:"📦"}[String(x.word||"").toLowerCase()]||"🔎");
 const word=document.createElement("h2");word.textContent=x.numeral?x.numeral+" · "+x.word:(x.word||"Listen and say");
 const cue=document.createElement("p");cue.textContent=x.numeral?"Say the number. Trace it in the air. Count a group of "+x.numeral+".":x.symbol==="ck"?"ck is a spelling team. In duck, c and k work together to spell /k/.":"Say "+(x.answer||("the sound "+x.symbol))+" as in "+x.word+". Listen for it at the beginning.";
 front.append(brand,emblem,picture,word,cue);
 const back=document.createElement("section");back.className="plus-print-face plus-print-back";
 const owl=document.createElement("div");owl.className="plus-print-owl";owl.textContent="🦉";
 const h=document.createElement("h2");h.textContent=x.numeral?"Let's explore number "+x.numeral:x.symbol==="ck"?"Meet the ck spelling":"Sound Scout challenge";
 const teach=document.createElement("p");teach.textContent=x.numeral?"Make a group of "+x.numeral+" safe objects. Touch each one once as you count.":x.symbol==="ck"?"Say duck and sock. What do you notice about the final two letters?":"The letter "+x.symbol+" represents "+(x.answer||("the "+x.symbol+" sound"))+". Stretch "+x.word+" slowly and listen for it.";
 const task=document.createElement("div");task.className="plus-print-challenge";task.textContent=x.numeral?"My challenge: Show "+x.numeral+" in a different way.":"My challenge: Find another word with this sound.";
 const foot=document.createElement("small");foot.textContent="LOOK · LISTEN · THINK · SAY";back.append(owl,h,teach,task,foot);set.append(front,back);document.body.append(set);
 document.body.classList.add("print-only-plus-cards");
 window.addEventListener("afterprint",()=>{document.body.classList.remove("print-only-plus-cards");set.remove();},{once:true});
 setTimeout(()=>window.print(),180);
 }
 function renderFlashcard(x){const f=document.createElement("section");f.className="plus-flashcard";const head=document.createElement("div");head.className="card-brand";head.innerHTML="<span>ONI'S SMART START</span><span>"+(x.numeral?"NUMBER EXPLORER":x.symbol==="ck"?"SPELLING TEAM":"SOUND SCOUT")+"</span>";const symbol=document.createElement("div");symbol.className="card-symbol";symbol.textContent=x.numeral||x.symbol;const word=document.createElement("div");word.className="card-word";word.textContent=x.numeral?(x.numeral+" · "+x.word):(x.word||"Listen and say");const cue=document.createElement("p");cue.className="card-cue";cue.textContent=x.numeral?"Count "+x.numeral+" objects.":x.symbol==="ck"?"The letters c and k work together to spell /k/.":"Say "+(x.answer||("the sound "+x.symbol))+" as in "+x.word+". Listen for it at the beginning.";const print=btn("Print card · front + back",()=>printTwoSidedCard(x));f.append(head,symbol,word,cue,print);card.append(f);if(x.symbol||x.numeral)card.append(renderTracePractice(x));}
 function renderStory(x){const book=document.createElement("section");book.className="story-book";const cover=document.createElement("div");cover.className="story-cover";const art=document.createElement("div");art.className="story-art";art.textContent=({"re-story-1":"🔴","re-story-2":"🐈","re-story-3":"☔","re-story-4":"🐔","re-story-5":"🧦","re-story-6":"🌱","re-story-7":"🥭","re-story-8":"🦆"})[x.id]||"📚";const h=document.createElement("h2");h.textContent=x.title.replace("Story time: ","");const cap=document.createElement("p");cap.textContent="An ONI'S Smart Start original story";cover.append(art,h,cap);const pages=document.createElement("div");pages.className="story-pages";const paragraphs=x.story.split(/(?<=[.!?])\s+/).reduce((o,s,i)=>{if(i%2)o[o.length-1]+=" "+s;else o.push(s);return o;},[]);let page=0;const para=document.createElement("p");const progress=document.createElement("div");progress.className="story-progress";const bar=document.createElement("span");progress.append(bar);const controls=document.createElement("div");controls.className="story-controls";const prev=btn("← Previous",()=>showPage(-1));const next=btn("Next page →",()=>{if(page<paragraphs.length-1){showPage(1);return;}say("Well done. You listened to the whole story. Now let's think about it.");question.scrollIntoView({behavior:"smooth"});},"primary");const listen=btn("🔊 Read story aloud",()=>say(x.story),"gold");controls.append(prev,next,listen);function showPage(delta){page=Math.max(0,Math.min(paragraphs.length-1,page+delta));para.textContent=paragraphs[page];bar.style.width=((page+1)/paragraphs.length*100)+"%";prev.disabled=page===0;next.textContent=page===paragraphs.length-1?"Story finished ✓":"Next page →";}const question=document.createElement("div");question.className="question-panel";question.innerHTML="<span class='panel-label'>Story thinking</span><p>"+(x.followUpQuestion||"Tell the story back in your own words.")+"</p>";book.append(cover,pages,progress,controls);pages.append(para);card.append(book);showPage(0);card.append(question);}
function renderHandsOn(x){
 const area=document.createElement("section");area.className="game-board hands-on-mat";
 const heading=document.createElement("span");heading.className="panel-label";heading.textContent="Explore with real-world objects";
 const intro=document.createElement("p");intro.textContent="Touch an object to pick it up. Move it into your work space, count it, compare it or say its name.";
 area.append(heading,intro);
 const shelf=document.createElement("div");shelf.className="game-objects";const tray=document.createElement("div");tray.className="game-tray";tray.innerHTML="<strong>Your work mat</strong><span>Move objects here.</span>";
 const selected=document.createElement("p");selected.className="plus-feedback";selected.textContent="Choose an object to begin.";
 const maths=pack==="maths"||/^ma-/.test(x.id||"");
 const english=pack==="english"||/^en-/.test(x.id||"");
 let objects=maths?["🍎","🍌","🍊","🍐","🍓"]:english?["🐱","☀️","🐟","🐒","🍎"]:["📖","🧸","🌱","🐦","🏡"];
 if(/shape/i.test(x.title+" "+x.task))objects=["🔵","🟦","🔺","🟢","🟨"];
 if(/pattern/i.test(x.title+" "+x.task))objects=["🔴","🔵","🔴","🔵","🟡"];
 if(/finger|toe/i.test(x.title+" "+x.task))objects=["🖐️","🦶","🖐️","🦶"];
 let count=0;
 objects.forEach((symbol,i)=>{const b=document.createElement("button");b.type="button";b.className="game-object";b.textContent=symbol;b.setAttribute("aria-label","Object "+(i+1));b.addEventListener("click",()=>{if(b.disabled)return;b.disabled=true;b.classList.add("selected");tray.append(b);count++;selected.textContent="You moved "+count+" object"+(count===1?"":"s")+". Count, name or compare them.";if(navigator.vibrate)navigator.vibrate(12);});shelf.append(b);});
 const controls=document.createElement("div");controls.className="plus-buttons";
 const reset=btn("Put objects back",()=>{objects.forEach((_,i)=>{const b=tray.querySelectorAll(".game-object")[0];if(b){b.disabled=false;b.classList.remove("selected");shelf.append(b);}});count=0;selected.textContent="Choose an object to begin.";},"gold");
 const countBtn=btn("Count my objects",()=>{const n=tray.querySelectorAll(".game-object").length;selected.textContent="You moved "+n+" objects. Touch each one and count aloud."+(n===0?" Choose some objects first.":"");say("You moved "+n+" objects. Count them one by one.");});
 controls.append(countBtn,reset);area.append(shelf,tray,selected,controls);
 if(english&&x.symbol){const speakBtn=btn("🔊 Say the sound",()=>say(x.symbol==="ck"?"The letters c and k work together to spell the k sound.":"Say "+(x.answer||("the sound "+x.symbol))+" as in "+x.word),"primary");controls.append(speakBtn);}
 card.append(area);
}
 function renderQuestion(x){
  card.querySelector(".question-panel.active")?.remove();
  const area=document.createElement("section");area.className="question-panel active activity-workbench";
  const label=document.createElement("span");label.className="panel-label";label.textContent="03 · Your turn";
  const q=document.createElement("p");q.className="activity-task-prompt";q.textContent=x.task;
  const helper=document.createElement("p");helper.className="activity-workbench-hint";helper.textContent="Look at the objects. Pick the one that answers this task and place it on the work mat.";
  const tray=document.createElement("div");tray.className="activity-object-tray";
  const mat=document.createElement("div");mat.className="activity-answer-mat";const matTitle=document.createElement("strong");matTitle.textContent="Your answer mat";const matHint=document.createElement("span");matHint.textContent="Tap or drag your chosen object here.";mat.append(matTitle,matHint);
  const feedback=document.createElement("p");feedback.className="plus-feedback";feedback.setAttribute("aria-live","polite");feedback.textContent="You can change your mind before checking.";
  const icons={"cat":"🐱","dog":"🐶","fish":"🐟","sun":"☀️","moon":"🌙","apple":"🍎","banana":"🍌","orange":"🍊","pear":"🍐","ball":"⚽","hat":"🎩","sock":"🧦","duck":"🦆","pig":"🐷","map":"🗺️","cup":"🥤","car":"🚗","bus":"🚌","bird":"🐦","tree":"🌳","flower":"🌼","seed":"🌱","water":"💧","rain":"🌧️","star":"⭐","circle":"⚪","square":"🟦","triangle":"🔺","red":"🔴","blue":"🔵","green":"🟢","yellow":"🟡","nose":"👃","hands":"👏","eyes":"👀","ears":"👂","hearing":"👂","taste":"👅","touch":"✋","smell":"👃","sight":"👀","sock":"🧦","sock":"🧦","strawberry":"🍓","grapes":"🍇","lemon":"🍋","leaf":"🍃","monkey":"🐒","turtle":"🐢","tiger":"🐯","frog":"🐸","hen":"🐔","egg":"🥚","kite":"🪁","house":"🏠","school":"🏫","water":"💧"};
  const iconFor=value=>{const s=String(value).toLowerCase();for(const [word,icon] of Object.entries(icons)){if(s.includes(word))return icon;}return "🧩";};
  let selected=-1,attempts=0,locked=false;const tiles=[];
  (x.choices||[]).forEach((choice,i)=>{const b=document.createElement("button");b.type="button";b.className="activity-object";b.draggable=true;b.setAttribute("aria-label",choice);const art=document.createElement("span");art.className="activity-object-art";art.textContent=iconFor(choice);const name=document.createElement("small");name.textContent=choice;b.append(art,name);b.addEventListener("click",()=>choose(i));b.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",String(i)));tiles.push(b);});[...tiles].sort(()=>Math.random()-.5).forEach(t=>tray.append(t));
  function choose(i){if(locked)return;selected=i;tiles.forEach((tile,j)=>tile.classList.toggle("selected",j===i));mat.querySelector(".activity-picked")?.remove();const picked=document.createElement("div");picked.className="activity-picked";const art=document.createElement("span");art.textContent=iconFor(x.choices[i]);const name=document.createElement("strong");name.textContent=x.choices[i];picked.append(art,name);mat.append(picked);feedback.textContent="You placed "+x.choices[i]+". Check whether it fits the task.";}
  mat.addEventListener("dragover",e=>e.preventDefault());mat.addEventListener("drop",e=>{e.preventDefault();const i=Number(e.dataTransfer.getData("text/plain"));if(Number.isInteger(i)&&i>=0&&i<tiles.length)choose(i);});
  const controls=document.createElement("div");controls.className="plus-buttons";
  const check=btn("Check my answer",()=>{if(selected<0){feedback.textContent="Choose an object and place it on the mat first.";return;}attempts++;if(String(x.choices[selected]).toLowerCase().trim()===String(x.answer).toLowerCase().trim()){locked=true;feedback.textContent="You got it! Now tell us what clue helped you decide. ⭐";feedback.style.background="#e9f8ee";tiles.forEach(t=>t.disabled=true);check.disabled=true;save(attempts);controls.append(finish());}else{feedback.textContent="Good thinking. Look back at the example and try another object.";feedback.style.background="#fff4e8";if(navigator.vibrate)navigator.vibrate(25);}},"primary");
  const reset=btn("Put it back",()=>{if(locked)return;selected=-1;tiles.forEach(t=>t.classList.remove("selected"));mat.querySelector(".activity-picked")?.remove();feedback.textContent="The mat is clear. Choose another object.";},"gold");
  controls.append(check,reset);area.append(label,q,helper,tray,mat,feedback,controls);card.append(area);area.scrollIntoView({behavior:"smooth",block:"center"});
 }
 function finish(){const box=document.createElement("section");box.className="premium-finish";const h=document.createElement("h2");h.textContent="🌟 Smart Start Star!";const p=document.createElement("p");p.textContent="You listened, thought and tried. That is how learning grows.";const back=btn("Back to my collection",()=>location.href="premium-pack-2-3.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):""),"primary");box.append(h,p,back);return box;}
 function renderGame(id){
 const G=gameData;
 const g=G[id];if(!g){card.append(panel("Game unavailable","Please return to the collection and choose another adventure.","teaching-panel"));return;}
 const board=document.createElement("section");board.className="game-board";card.append(panel("Your adventure",g[0],"teaching-panel"),board);
 const goal=document.createElement("p");goal.className="game-goal";goal.textContent="Your mission: solve each challenge and help the story move forward.";board.append(goal);
 const progress=document.createElement("div");progress.className="game-progress";const label=document.createElement("small");const track=document.createElement("div");track.className="game-progress-track";const fill=document.createElement("span");track.append(fill);progress.append(label,track);board.append(progress);
 let n=0;
 function round(){
  board.querySelector(".game-round")?.remove();
  if(n>=g[2].length){label.textContent="Mission complete";fill.style.width="100%";const done=document.createElement("section");done.className="premium-finish";const h=document.createElement("h2");h.textContent="🏆 Adventure complete!";const p=document.createElement("p");p.textContent="You noticed clues, made choices and solved the mission.";const again=btn("Play again",()=>{n=0;round();},"gold");const back=btn("Back to my collection",()=>location.href="premium-pack-2-3.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):""),"primary");done.append(h,p,again,back);board.append(done);return;}
  const r=g[2][n],wrap=document.createElement("section");wrap.className="game-round";
  label.textContent="Challenge "+(n+1)+" of "+g[2].length;fill.style.width=(n/g[2].length*100)+"%";
  const q=document.createElement("h3");q.textContent=r[0];
  const tray=document.createElement("div");tray.className="game-objects";const target=document.createElement("div");target.className="game-target";const targetTitle=document.createElement("strong");targetTitle.textContent=id==="count-and-tap"?"Customer's basket":id==="word-match"?"Toy shop counter":id==="story-sequencer"?"Garden story board":"Your answer space";const hint=document.createElement("span");hint.textContent="Tap a card or drag it into this space.";target.append(targetTitle,hint);
  const feedback=document.createElement("p");feedback.className="game-feedback";feedback.setAttribute("aria-live","polite");feedback.textContent="Look carefully at the clue before choosing.";
  let selected=[];const multi=id==="count-and-tap";const tiles=[];
  r[1].forEach((value,i)=>{const b=document.createElement("button");b.type="button";b.className="game-object";b.draggable=true;b.textContent=value;b.setAttribute("aria-label",value);b.addEventListener("click",()=>choose(i));b.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",String(i)));tiles.push(b);});[...tiles].sort(()=>Math.random()-.5).forEach(t=>tray.append(t));
  function choose(i){if(multi){const at=selected.indexOf(i);if(at>=0)selected.splice(at,1);else selected.push(i);}else selected=[i];tiles.forEach((t,j)=>t.classList.toggle("selected",selected.includes(j)));target.querySelectorAll(".basket-chip").forEach(x=>x.remove());selected.forEach(j=>{const chip=document.createElement("span");chip.className="basket-chip";chip.textContent=r[1][j];target.append(chip);});feedback.textContent=multi?"Count the items in your basket before checking.":"Card selected. Check whether it solves the clue.";}
  target.addEventListener("dragover",e=>e.preventDefault());target.addEventListener("drop",e=>{e.preventDefault();const i=Number(e.dataTransfer.getData("text/plain"));if(Number.isInteger(i)&&i>=0&&i<tiles.length)choose(i);});
  const actions=document.createElement("div");actions.className="plus-buttons";
  const check=btn("Check my answer",()=>{if(!selected.length){feedback.textContent="Choose an item first, then place it in the answer space.";return;}const right=multi?selected.length===r[2]&&selected.every(i=>r[1][i]===r[1][0]):selected[0]===r[2];if(right){feedback.textContent=r[3]+" ⭐";feedback.classList.add("success");tiles.forEach(t=>t.disabled=true);check.disabled=true;actions.append(btn(n===g[2].length-1?"Finish adventure":"Next challenge →",()=>{n++;round();},"primary"));}else{feedback.textContent=multi?"Count the requested fruit carefully. Remove extras or add the missing pieces.":"Not quite. Look at the clue again, then move a different card.";feedback.classList.add("try-again");}},"primary");
  const reset=btn("Return cards and try again",()=>{selected=[];tiles.forEach(t=>t.classList.remove("selected"));target.querySelectorAll(".basket-chip").forEach(x=>x.remove());feedback.textContent="Cards returned. Take another look at the clue.";});
  actions.append(check,reset);wrap.append(q,tray,target,feedback,actions);board.append(wrap);
 }
 round();
}

})();
