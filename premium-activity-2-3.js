(async function(){
 const SS=window.SmartStart,$=id=>document.getElementById(id),status=$("activityStatus"),root=$("premiumActivity"),params=new URLSearchParams(location.search),pack=["english","maths","reading","bonus"].includes(params.get("pack"))?params.get("pack"):"english",itemId=params.get("id"),gameId=params.get("game");let data={},gameData={};
 const token=SS.childToken(),childId=params.get("child")||"",age=(["2-3","3-4","4-5","5-6","6-7","7-8"].includes(params.get("age"))?params.get("age"):"2-3");
 const backLink=$("backLink");if(backLink)backLink.href="premium-pack-2-3.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):"");
 const opened=await SS.pack(pack,age,{childId,owner:await SS.isOwner()});
 if(!opened.ok){
  status.textContent=opened.message+" ";
  const next=document.createElement(opened.reason==="offline"?"button":"a");next.className="pack-action primary";
  if(opened.reason==="offline"){next.type="button";next.textContent="Try again";next.addEventListener("click",()=>location.reload());}
  else{next.href=opened.reason==="signin"?"account.html":opened.reason==="locked"?"pricing.html?age="+encodeURIComponent(age):"plus-learning.html";next.textContent=opened.reason==="signin"?"Parent login":opened.reason==="locked"?"See plans and packs":"Go to My Plus Learning";}
  status.append(next);return;
 }
 data[pack]=opened.content.items||[];gameData=opened.content.games||{};
 const names={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};document.title=names[pack]+" · Ages "+age+" | ONI'S Smart Start";
 if(!data||!data[pack]){status.textContent="This learning adventure could not be found.";return;}
 const item=(data[pack]||[]).find(x=>x.id===itemId);
 if(!item&&!gameId){status.textContent="This activity could not be found. Please return to your collection.";return;}
 status.hidden=true;root.hidden=false;
 const card=document.createElement("article");card.className="plus-activity-card";root.append(card);
 const ribbon=document.createElement("span");ribbon.className="plus-ribbon";ribbon.textContent=names[pack]+" · Ages "+age.replace("-","–");card.append(ribbon);
 const title=document.createElement("h1");title.textContent=gameId?gameData[gameId]?.title||gameTitle(gameId):item.title;card.append(title);
 function gameTitle(id){return ({ "sound-hunt":"Sound Scout Hunt","blend-builder":"Blend Builder","word-match":"Word Detective","count-and-tap":"Count & Tap","pattern-play":"Pattern Parade","shape-sort":"Shape Sorting Party","story-sequencer":"Story Sequencer","picture-clues":"Picture Clue Detective","what-happens-next":"What Happens Next?","body-bingo":"Body Parts Bingo","colour-search":"Colour Search","five-senses":"Five Senses Explorer"})[id]||"Learning Game";}
 function say(t){if(!("speechSynthesis"in window))return;t=String(t).replace(/\/([a-z]+)\//gi,"$1").replace(/_{2,}/g," blank ").replace(/\p{Extended_Pictographic}\uFE0F?/gu,"");speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.78;u.pitch=1.05;speechSynthesis.speak(u);}
 function panel(label,text,cls){const p=document.createElement("section");p.className=cls;const l=stepLabel(label);const body=document.createElement("p");body.textContent=text;p.append(l,body);return p;}
/* "1 · Understand" becomes a number in a circle and a word. */
 function stepLabel(text){const label=document.createElement("span"),[,number,word]=text.match(/^(\d) · (.+)$/)||[null,"",text];label.className="panel-label";if(number){const dot=document.createElement("b");dot.textContent=number;label.append(dot," ");}label.append(word);return label;}
/* Pictures sit in a grid, words get word-sized letters, and long answers become full rows. */
 const wordy=values=>values.some(value=>/[a-z0-9]/i.test(value)),longest=values=>Math.max(0,...values.flatMap(value=>String(value).split(/[\s-]+/)).map(word=>word.length)),shape=values=>!wordy(values)?"":longest(values)>8||values.some(value=>String(value).length>16)?" rows":longest(values)>6?" words long":" words";
/* A short, kind reaction from the pictures themselves, so the answer is clear without reading. */
 function react(tiles,right){tiles.forEach(tile=>{if(!tile.classList.contains("selected"))return;tile.classList.remove("right","not-yet");void tile.offsetWidth;tile.classList.add(right?"right":"not-yet");});window.smartStartPlaySound?.(right?"correct":"wrong");}
 function btn(text,fn,cls=""){const b=document.createElement("button");b.type="button";b.className="plus-button "+cls;b.textContent=text;b.addEventListener("click",fn);return b;}
  async function save(attempts,feedback){
  if(pack==="bonus"||(!childId&&!token))return;
  try{await SS.saveActivity(childId,{department:pack,activity_key:"plus-"+age+":"+item.id,skill:item.area||"Smart Start Plus",activity_title:item.title,attempt_count:attempts,first_try_correct:attempts===1});}
  catch(error){feedback.append(document.createElement("br"),"Your answer is right, but we couldn't save it to your progress. "+error.message);}
 }
 if(gameId){
  const game=gameData[gameId];
  if(game?.pool)PlusGame.play(card,game,{id:gameId,age,say,shape,react,backHref:backLink?.href||"plus-learning.html",
   help:(note,q,wrongAnswer)=>window.ONIWrongAnswerSupport?.show(note,{topic:game.title,skill:game.title,department:pack,age,question:q.task,answer:q.answer,choices:q.choices||[],explanation:q.why||"",task:q.task,type:q.format?.type||"choice",wrongAnswer,premium:true,childId,pack})});
  else renderGame(gameId);
  return;
 }
 card.append(panel("1 · Understand",item.teach||"Let's look carefully and learn together.", "teaching-panel"));
 // A story has its own book below, so it isn't printed twice.
 if(!item.story||(item.example&&item.example!==item.story))card.append(panel("2 · Watch and listen",item.example||item.task,"example-panel"));
 // Each activity uses its own task interaction; no generic object-moving mat.
 if(item.story)renderStory(item);
 else if(item.symbol||item.numeral)renderFlashcard(item);
 else if(item.icon&&item.word){const picture=document.createElement("p");picture.className="word-picture";const art=document.createElement("span");art.textContent=item.icon;art.setAttribute("aria-hidden","true");picture.append(art,item.word);card.append(picture);}
 const audio=btn("🔊 Listen",()=>say([item.teach,item.example,item.story,item.task,item.followUpQuestion].filter(Boolean).join(". ")),"gold listen");
 // Listening comes first, because many of these children can't read yet.
 title.insertAdjacentElement("afterend",audio);
 const begin=btn("I understand. Let's try!",()=>{begin.hidden=true;renderQuestion(item);},"primary begin");card.append(begin);
function renderTracePractice(x){
 const section=document.createElement("section");section.className="trace-practice";
 const label=document.createElement("span");label.className="panel-label";label.textContent=x.numeral?"Number writing":"Letter writing";
 const heading=document.createElement("h2");heading.textContent=x.numeral?"Trace number "+x.numeral:"Trace "+x.symbol;
 const guide=document.createElement("p");guide.textContent=x.numeral?"Follow the dots with your finger. Say the number.":"Follow the dots with your finger. Say the sound as you go.";
 const canvas=document.createElement("canvas");canvas.className="trace-canvas";canvas.width=window.innerWidth<620?600:900;canvas.height=420;canvas.setAttribute("role","img");canvas.setAttribute("aria-label","Finger tracing practice for "+(x.numeral||x.symbol));canvas.style.touchAction="none";
 const ctx=canvas.getContext("2d");const target=String(x.numeral||x.symbol);function drawGuide(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();let size=370;ctx.font="bold "+size+"px Arial";size=Math.min(size,size*canvas.width*.86/ctx.measureText(target).width);ctx.font="bold "+size+"px Arial";ctx.textAlign="center";const box=ctx.measureText(target);ctx.lineWidth=7;ctx.lineCap="round";ctx.strokeStyle="#5f93b8";ctx.setLineDash([1,15]);ctx.strokeText(target,canvas.width/2,(canvas.height+box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2);ctx.restore();}drawGuide();
 let drawing=false,last=null;const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
 canvas.addEventListener("pointerdown",e=>{drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle="#2878b9";ctx.lineWidth=24;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();last=p;});
 const stop=()=>{drawing=false;last=null;if(navigator.vibrate)navigator.vibrate(15);};canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
 const retry=btn("↻ Start again",drawGuide);const soundBtn=btn("🔊 Hear it",()=>say(x.numeral?"Number "+x.numeral:x.word),"gold");
 const challenge=document.createElement("p");challenge.className="trace-challenge";challenge.textContent=x.numeral?"Now write it in the air, then make a group of "+x.numeral+" objects.":"Now find the letter on your keyboard or in a book. Say its sound when you spot it.";
 const controls=document.createElement("div");controls.className="plus-buttons";controls.append(soundBtn,retry);section.append(label,heading,guide,canvas,controls,challenge);return section;
}
 function printTwoSidedCard(x){
 document.querySelectorAll(".worksheet-print,.flashcard-print-set,.plus-card-print-set").forEach(n=>n.remove());const set=document.createElement("div");set.className="plus-card-print-set";
 const front=document.createElement("section");front.className="plus-print-face plus-print-front";
 const brand=document.createElement("div");brand.className="plus-print-brand";brand.textContent="ONI'S SMART START · "+(x.numeral?"NUMBER EXPLORER":"SOUND SCOUT");
 const emblem=document.createElement("div");emblem.className="plus-print-emblem";emblem.textContent=x.numeral||x.symbol;
 const picture=document.createElement("div");picture.className="plus-print-picture";picture.textContent=x.numeral?"🔢":x.icon||({apple:"🍎",moon:"🌙",sun:"☀️",cat:"🐱",dog:"🐶",fish:"🐟",pig:"🐷",duck:"🦆",ball:"⚽",egg:"🥚",orange:"🍊",leaf:"🍃",kite:"🪁",nest:"🪺",hat:"🎩",goat:"🐐",jam:"🍓",van:"🚐",zebra:"🦓",box:"📦"}[String(x.word||"").toLowerCase()]||"🔎");
 const word=document.createElement("h2");word.textContent=x.numeral?x.numeral+" · "+x.word:(x.word||"Listen and say");
 const cue=document.createElement("p");cue.textContent=x.numeral?"Say the number. Trace it in the air. Count a group of "+x.numeral+".":soundCue(x);
 front.append(brand,emblem,picture,word,cue);
 const back=document.createElement("section");back.className="plus-print-face plus-print-back";
 const owl=document.createElement("div");owl.className="plus-print-owl";owl.textContent="🦉";
 const h=document.createElement("h2");h.textContent=x.numeral?"Let's explore number "+x.numeral:"Sound Scout challenge";
 const teach=document.createElement("p");teach.textContent=x.numeral?"Make a group of "+x.numeral+" safe objects. Touch each one once as you count.":x.cardBack||"Stretch "+x.word+" slowly. Listen for the sound.";
 const task=document.createElement("div");task.className="plus-print-challenge";task.textContent=x.numeral?"My challenge: Show "+x.numeral+" in a different way.":"My challenge: Find another word with "+(/^[a-z]$/.test(x.symbol)?"this sound.":"this pattern.");
 const foot=document.createElement("small");foot.textContent="LOOK · LISTEN · THINK · SAY";back.append(owl,h,teach,task,foot);set.append(front,back);document.body.append(set);
 document.body.classList.add("print-only-plus-cards");
 window.addEventListener("afterprint",()=>{document.body.classList.remove("print-only-plus-cards");set.remove();},{once:true});
 setTimeout(()=>window.print(),180);
 }
 function renderFlashcard(x){const f=document.createElement("section");f.className="plus-flashcard";const head=document.createElement("div");head.className="card-brand";for(const text of ["ONI'S SMART START",x.numeral?"NUMBER EXPLORER":"SOUND SCOUT"]){const part=document.createElement("span");part.textContent=text;head.append(part);}const symbol=document.createElement("div");symbol.className="card-symbol";symbol.textContent=x.numeral||x.symbol;const word=document.createElement("div");word.className="card-word";word.textContent=x.numeral?(x.numeral+" · "+x.word):(x.word||"Listen and say");const cue=document.createElement("p");cue.className="card-cue";cue.textContent=x.numeral?"Count "+x.numeral+" objects.":soundCue(x);const print=btn("Print card · front + back",()=>printTwoSidedCard(x));f.append(head,symbol,word,cue,print);card.append(f);if(x.numeral||/^[a-z]{1,3}$/.test(x.symbol))card.append(renderTracePractice(x));}
 /* Each card says where to listen, because not every sound comes at the start of its word. */
 function soundCue(x){return x.cue||"Say the sound as in "+x.word+".";}
 function renderStory(x){const book=document.createElement("section");book.className="story-book";const cover=document.createElement("div");cover.className="story-cover";const art=document.createElement("div");art.className="story-art";art.textContent=x.icon||"📚";const cap=document.createElement("p");cover.append(art,cap);const pages=document.createElement("div");pages.className="story-pages";const paragraphs=x.story.split(/(?<=[.!?])\s+/).reduce((o,s,i)=>{if(i%2)o[o.length-1]+=" "+s;else o.push(s);return o;},[]);let page=0;const para=document.createElement("p");const progress=document.createElement("div");progress.className="story-progress";const bar=document.createElement("span");progress.append(bar);const controls=document.createElement("div");controls.className="story-controls";const prev=btn("←",()=>showPage(-1));prev.setAttribute("aria-label","Previous page");const next=btn("Next page →",()=>{if(page<paragraphs.length-1){showPage(1);return;}say("Well done. You listened to the whole story. Now let's think about it.");(x.followUpQuestion?question:begin).scrollIntoView({behavior:"smooth",block:"center"});},"primary");const listen=btn("🔊 Read story aloud",()=>say(x.story),"gold");controls.append(listen,prev,next);function showPage(delta){page=Math.max(0,Math.min(paragraphs.length-1,page+delta));para.textContent=paragraphs[page];cap.textContent="Page "+(page+1)+" of "+paragraphs.length;bar.style.width=((page+1)/paragraphs.length*100)+"%";prev.disabled=page===0;next.textContent=page===paragraphs.length-1?"Story finished ✓":"Next page →";}const question=document.createElement("div");question.className="question-panel";const thinking=document.createElement("span");thinking.className="panel-label";thinking.textContent="Story thinking";const ask=document.createElement("p");ask.textContent=x.followUpQuestion||"Tell the story back in your own words.";question.append(thinking,ask);book.append(cover,pages,progress,controls);pages.append(para);card.append(book);showPage(0);if(x.followUpQuestion)card.append(question);}
 function renderQuestion(x){
  card.querySelector(".question-panel.active")?.remove();
  const area=document.createElement("section");area.className="question-panel active activity-workbench";
  const label=stepLabel("3 · Your turn");
  const q=document.createElement("p");q.className="activity-task-prompt";q.textContent=x.task;
  const hear=btn("🔊 Hear the question",()=>say([x.task,x.format&&x.format.type!=="blend"?AnswerFormats.spoken(x.format):(x.choices||[]).join(", or ")].filter(Boolean).join(". ")),"gold listen");
  const tray=document.createElement("div");tray.className="activity-object-tray";
  const mat=document.createElement("div");mat.className="activity-answer-mat";const matTitle=document.createElement("strong");matTitle.textContent="Your answer mat";const matHint=document.createElement("span");matHint.textContent="Tap an answer to put it here.";mat.append(matTitle,matHint);
  const feedback=document.createElement("p");feedback.className="plus-feedback";feedback.setAttribute("aria-live","polite");
  const icons={"cat":"🐱","dog":"🐶","fish":"🐟","sun":"☀️","moon":"🌙","apple":"🍎","banana":"🍌","orange":"🍊","pear":"🍐","ball":"⚽","hat":"🎩","sock":"🧦","duck":"🦆","pig":"🐷","map":"🗺️","cup":"🥤","car":"🚗","bus":"🚌","bird":"🐦","tree":"🌳","flower":"🌼","seed":"🌱","water":"💧","rain":"🌧️","star":"⭐","circle":"⚪","square":"🟦","triangle":"🔺","red":"🔴","blue":"🔵","green":"🟢","yellow":"🟡","nose":"👃","hands":"👏","eyes":"👀","ears":"👂","hearing":"👂","taste":"👅","touch":"✋","smell":"👃","sight":"👀","strawberry":"🍓","grapes":"🍇","lemon":"🍋","leaf":"🍃","monkey":"🐒","turtle":"🐢","tiger":"🐯","frog":"🐸","hen":"🐔","egg":"🥚","kite":"🪁","house":"🏠","school":"🏫","water":"💧"};
  const iconFor=value=>{if(x.pictures)return x.pictures[value]||"";for(const word of String(value).toLowerCase().match(/[a-z]+/g)||[]){const icon=icons[word]||icons[word.replace(/s$/,"")];if(icon)return icon;}return "";};
  // After a wrong answer, offer the step-by-step help page and a lesson with Mrs Oni.
  const learnTogether=wrongAnswer=>window.ONIWrongAnswerSupport?.show(feedback,{topic:item.area||item.title||"learning skill",skill:item.area||item.title||"",department:pack,age,question:x.task,passage:item.story||"",answer:x.answer||item.answer||"",choices:x.choices||[],teaching:item.teach||"",example:item.example===item.story?"":item.example||"",explanation:x.why||item.explanation||"",task:x.task||item.task||"",type:x.format?.type||"choice",wrongAnswer:wrongAnswer||"",premium:true,childId,pack});
  // Matching, sorting, ordering, typing and theory share one set of tools with the free activities.
  if(x.format&&x.format.type!=="blend"){
   const host=document.createElement("div");host.className="answer-area";let tries=0,done=false;
   const tell=(text,cls)=>{feedback.textContent=text;feedback.className="plus-feedback"+cls;if(text)feedback.scrollIntoView({block:"nearest",behavior:"smooth"});};
   AnswerFormats.render(x.format,host,{
    say:text=>tell(text,""),
    wrong(tile){if(done)return;tries++;tile?.classList.add("tried");window.smartStartPlaySound?.("wrong");tell("Not yet. "+(x.hint||"Look at the example again, then try another way."),"");feedback.classList.add("try-again");learnTogether(tile?.textContent);},
    right(message,{again}={}){if(done)return;done=true;area.querySelector(".wrong-answer-support")?.remove();host.querySelectorAll("button,input,textarea").forEach(node=>node.disabled=true);window.smartStartPlaySound?.("correct");tell((x.why||message||"You got it!")+" ⭐"," success");save(Math.max(1,tries+1+(again?1:0)),feedback);area.append(finish());}
   });
   area.append(label,q,hear,host,feedback);card.append(area);area.scrollIntoView({behavior:"smooth",block:"center"});return;
  }
  let selected=-1,attempts=0,locked=false;const tiles=[],exact=(x.choices||[]).includes(x.answer),same=(a,b)=>exact?a===b:String(a).toLowerCase().trim()===String(b).toLowerCase().trim();
  // Never show a question that can't be answered: the right answer is always one of the choices.
  const choices=[...(x.choices||[])];if(x.answer&&choices.length&&!choices.some(choice=>same(choice,x.answer)))choices[choices.length>2?choices.length-1:choices.length]=x.answer;
  if(!choices.length){
   // Some activities are for doing or saying, so there is nothing to choose.
   const done=btn("I did it! ⭐",()=>{done.disabled=true;feedback.textContent="Wonderful! Tell a grown-up what you noticed.";feedback.className="plus-feedback success";save(1,feedback);area.append(finish());},"primary");
   feedback.textContent="Take your time. Try it, then tell a grown-up what you did.";area.append(label,q,done,feedback);card.append(area);area.scrollIntoView({behavior:"smooth",block:"center"});return;
  }
  // Every choice has a picture or none has, so the pictures never give the answer away.
  const pictured=choices.every(iconFor),art=value=>{const node=document.createElement("span");node.className="activity-object-art";node.setAttribute("aria-hidden","true");node.textContent=iconFor(value);return node;};
  tray.className+=pictured?"":shape(choices)||" words";
  choices.forEach((choice,i)=>{const b=document.createElement("button");b.type="button";b.className="activity-object";b.draggable=true;b.setAttribute("aria-label",choice);const name=document.createElement("small");name.textContent=choice;b.append(...(pictured?[art(choice)]:[]),name);b.addEventListener("click",()=>choose(i));b.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",String(i)));tiles.push(b);});[...tiles].sort(()=>Math.random()-.5).forEach(t=>tray.append(t));
  function choose(i){if(locked)return;selected=i;reset.hidden=false;feedback.className="plus-feedback";tiles.forEach((tile,j)=>{tile.classList.remove("not-yet");tile.classList.toggle("selected",j===i);});mat.querySelector(".activity-picked")?.remove();const picked=document.createElement("div");picked.className="activity-picked";const name=document.createElement("strong");name.textContent=choices[i];picked.append(...(pictured?[art(choices[i])]:[]),name);mat.append(picked);feedback.textContent="";}
  mat.addEventListener("dragover",e=>e.preventDefault());mat.addEventListener("drop",e=>{e.preventDefault();const i=Number(e.dataTransfer.getData("text/plain"));if(Number.isInteger(i)&&i>=0&&i<tiles.length)choose(i);});
  const controls=document.createElement("div");controls.className="plus-buttons";
  const check=btn("Check my answer",()=>{if(selected<0){feedback.textContent="Tap an answer first.";return;}attempts++;react(tiles,same(choices[selected],x.answer));if(same(choices[selected],x.answer)){locked=true;area.querySelector(".wrong-answer-support")?.remove();feedback.textContent="You got it! ⭐ "+(x.why||"What clue helped you?");feedback.className="plus-feedback success";tiles.forEach(t=>t.disabled=true);check.hidden=reset.hidden=true;save(attempts,feedback);controls.append(finish());}else{feedback.textContent="Not yet. "+(x.hint||"Look at the example again, then try another one.");feedback.className="plus-feedback try-again";learnTogether(choices[selected]);if(navigator.vibrate)navigator.vibrate(25);}},"primary");
  const reset=btn("Put it back",()=>{if(locked)return;selected=-1;reset.hidden=true;feedback.className="plus-feedback";feedback.textContent="";tiles.forEach(t=>t.classList.remove("selected","not-yet"));mat.querySelector(".activity-picked")?.remove();},"quiet");reset.hidden=true;
  controls.append(check,reset);if(x.format?.type==="blend"){const chips=document.createElement("div");chips.className="sound-chips";chips.setAttribute("aria-label","Sounds to blend");x.format.sounds.forEach(sound=>{const chip=document.createElement("span");chip.className="sound-chip";chip.textContent=sound;chips.append(chip);});q.after(chips);area.append(label,q,hear,chips,tray,mat,feedback,controls);}
  else area.append(label,q,hear,tray,mat,feedback,controls);card.append(area);area.scrollIntoView({behavior:"smooth",block:"center"});
 }
 function finish(){const box=document.createElement("section");box.className="premium-finish";const h=document.createElement("h2");h.textContent="You're a Smart Start star!";const p=document.createElement("p");p.textContent="You listened, thought and tried.";const back=btn("Back to my collection",()=>location.href="premium-pack-2-3.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):""),"primary");box.append(h,p,back);return box;}
 function renderGame(id){
 const G=gameData;
 const g=G[id];if(!g){card.append(panel("Game unavailable","Please return to the collection and choose another adventure.","teaching-panel"));return;}
 const board=document.createElement("section");board.className="game-board";const story=document.createElement("p");story.className="game-story";story.textContent=g[0];card.append(story,board);
 const progress=document.createElement("div");progress.className="game-progress";const label=document.createElement("small");const track=document.createElement("div");track.className="game-progress-track";const fill=document.createElement("span");track.append(fill);progress.append(label,track);board.append(progress);
 let n=0;
 function round(){
  board.querySelector(".game-round")?.remove();
  if(n>=g[2].length){label.textContent="Mission complete";fill.style.width="100%";const done=document.createElement("section");done.className="premium-finish";const h=document.createElement("h2");h.textContent="Adventure complete!";const p=document.createElement("p");p.textContent="You found the clues and solved every challenge.";const again=btn("Play again",()=>{n=0;round();},"gold");const back=btn("Back to my collection",()=>location.href="premium-pack-2-3.html?age="+encodeURIComponent(age)+(childId?"&child="+encodeURIComponent(childId):""),"primary");done.append(h,p,again,back);board.append(done);return;}
  const r=g[2][n],wrap=document.createElement("section");wrap.className="game-round";
  label.textContent="Challenge "+(n+1)+" of "+g[2].length;fill.style.width=(n/g[2].length*100)+"%";
  const q=document.createElement("h3");q.textContent=r[0];
  const tray=document.createElement("div");tray.className="game-objects"+shape(r[1]);const target=document.createElement("div");target.className="game-target";const targetTitle=document.createElement("strong");targetTitle.textContent=id==="count-and-tap"?"Customer's basket":id==="word-match"?"Toy shop counter":id==="story-sequencer"?"Garden story board":"Your answer space";const hint=document.createElement("span");hint.textContent="Tap a card to put it here.";target.append(targetTitle,hint);
  const feedback=document.createElement("p");feedback.className="game-feedback";feedback.setAttribute("aria-live","polite");
  let selected=[];const multi=id==="count-and-tap";const tiles=[];
  r[1].forEach((value,i)=>{const b=document.createElement("button");b.type="button";b.className="game-object";b.draggable=true;b.textContent=value;b.setAttribute("aria-label",value);b.addEventListener("click",()=>choose(i));b.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",String(i)));tiles.push(b);});[...tiles].sort(()=>Math.random()-.5).forEach(t=>tray.append(t));
  function choose(i){if(multi){const at=selected.indexOf(i);if(at>=0)selected.splice(at,1);else selected.push(i);}else selected=[i];reset.hidden=!selected.length;feedback.className="game-feedback";feedback.textContent="";tiles.forEach((t,j)=>{t.classList.remove("not-yet");t.classList.toggle("selected",selected.includes(j));});target.querySelectorAll(".basket-chip").forEach(x=>x.remove());selected.forEach(j=>{const chip=document.createElement("span");chip.className="basket-chip";chip.textContent=r[1][j];target.append(chip);});}
  target.addEventListener("dragover",e=>e.preventDefault());target.addEventListener("drop",e=>{e.preventDefault();const i=Number(e.dataTransfer.getData("text/plain"));if(Number.isInteger(i)&&i>=0&&i<tiles.length)choose(i);});
  const actions=document.createElement("div");actions.className="plus-buttons";
  const check=btn("Check my answer",()=>{if(!selected.length){feedback.textContent="Tap a card first.";return;}const right=multi?selected.length===r[2]&&selected.every(i=>r[1][i]===r[1][0]):selected[0]===r[2];react(tiles,right);if(right){feedback.textContent=r[3]+" ⭐";feedback.className="game-feedback success";tiles.forEach(t=>t.disabled=true);check.hidden=reset.hidden=true;actions.append(btn(n===g[2].length-1?"Finish adventure":"Next challenge →",()=>{n++;round();},"primary"));}else{feedback.textContent=multi?"Not yet. Count them again, then take one away or add one more.":"Not yet. Look at the clue again, then try a different card.";feedback.className="game-feedback try-again";window.ONIWrongAnswerSupport?.show(feedback,{topic:gameTitle(id),skill:gameTitle(id),department:pack,age,question:r[0],passage:g[0]||"",answer:Array.isArray(r[1])?r[1][r[2]]:"",choices:r[1]||[],teaching:g[1]||"",explanation:r[3]||"",task:r[0]||"",premium:true,childId,pack});}},"primary");
  const reset=btn("Put them back",()=>{selected=[];reset.hidden=true;feedback.className="game-feedback";feedback.textContent="";tiles.forEach(t=>t.classList.remove("selected","not-yet"));target.querySelectorAll(".basket-chip").forEach(x=>x.remove());},"quiet");reset.hidden=true;
  actions.append(check,reset);wrap.append(q,tray,target,feedback,actions);board.append(wrap);
 }
 round();
}

})();
