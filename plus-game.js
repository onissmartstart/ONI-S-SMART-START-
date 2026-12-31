/* Smart Start Plus adventures. Each game is a story: a hero, a place, a trail of stops, a choice of path and an ending.
   Every stop asks one question. Questions get harder after a first-try answer and easier after two misses,
   and a replay brings new ones. PlusGame.play(host, game, tools) runs one adventure. */
(function(){
const el=(tag,cls,...kids)=>{const node=document.createElement(tag);if(cls)node.className=cls;node.append(...kids.filter(kid=>kid!==undefined&&kid!==null));return node;};
const mix=list=>window.AnswerFormats.mix(list);
/* Two layers of scenery for each kind of place. They drift gently behind the hero. */
const PLACES={town:["🏠","🌳","🏪","🌳"],forest:["🌲","🍄","🌳","🌲"],sea:["⛵","🐠","🐚","🌊"],castle:["🏰","🚩","🌲","🛡️"],river:["🌾","🐟","🛶","🌿"],city:["🏢","🚦","🚌","🏙️"],hills:["⛰️","🌿","🐑","🌲"],space:["🪐","✨","🌙","⭐"],sky:["☁️","🎈","🐦","☁️"],home:["🪴","🖼️","🛋️","🧸"],garden:["🌻","🦋","🌷","🌳"],desert:["🌵","🐪","🏜️","🌵"],body:["💗","🫧","🧠","🫧"]};
const PRAISE=["You did it!","Well worked out!","Yes, that's it!","Great thinking!","You solved it!"];

function play(host,game,{id,age,say,shape,react,help,backHref}){
 const little=age==="2-3"||age==="3-4",half=Math.ceil(game.beats.length/2);
 let step,level,stars,bag,path,seen;
 // Questions from earlier plays wait until every other one has had a turn.
 const memory="plus-game:"+id+":"+age;
 try{seen=new Set(JSON.parse(localStorage.getItem(memory)||"[]"));}catch{seen=new Set();}
 const remember=()=>{try{localStorage.setItem(memory,JSON.stringify([...seen]));}catch{/* Private windows can't remember, and that's fine. */}};
 function pick(){
  let left=game.pool.filter(q=>!seen.has(q.task+q.answer));if(!left.length){seen.clear();left=game.pool;}
  const near=Math.min(...left.map(q=>Math.abs(q.level-level))),fits=left.filter(q=>Math.abs(q.level-level)===near),q=fits[Math.floor(Math.random()*fits.length)];
  seen.add(q.task+q.answer);remember();return q;
 }

 /* ----- The picture at the top: the place, the hero, and the trail so far ----- */
 const total=game.beats.length+1,scene=el("div","scene place-"+game.place),hero=el("span","scene-hero",game.hero),thing=el("span","scene-thing"),trail=el("ol","trail"),told=el("p","told"),stage=el("div","stage"),pocket=el("div","pocket");
 scene.setAttribute("aria-hidden","true");scene.append(...(PLACES[game.place]||PLACES.town).map((art,i)=>el("span","scenery s"+(i+1),art)),el("i","ground"),hero,thing);
 trail.setAttribute("aria-label","Your trail");
 const listen=el("button","plus-button gold listen","🔊",el("span","word"," Listen"));listen.type="button";
 let speech="";listen.addEventListener("click",()=>say(speech));
 const tell=(text,extra="")=>{told.textContent=text;speech=[text,extra].filter(Boolean).join(" ");if(little&&step>=0)say(speech);};
 const button=(text,run,cls="primary")=>{const b=el("button","plus-button "+cls,text);b.type="button";b.addEventListener("click",run);return b;};
 function draw(icon){
  thing.textContent=icon||"";scene.style.setProperty("--at",String(Math.max(0,step)/total));hero.classList.remove("hop");void hero.offsetWidth;hero.classList.add("hop");
  trail.replaceChildren(...Array.from({length:total},(_,i)=>{const stop=el("li",i<step?"done":i===step?"here":"",i<step?bag[i]||"⭐":i===step?game.hero:"");stop.setAttribute("aria-label","Stop "+(i+1)+(i<step?", done":i===step?", you are here":""));return stop;}));
  pocket.replaceChildren(...(age==="2-3"?[]:[el("span","","⭐ "+stars)]),el("span","","Stop "+Math.min(step+1,total)+" of "+total));pocket.hidden=step<0;
 }

 /* ----- One question ----- */
 function ask(q,won){
  const box=el("section","challenge"),task=el("h2","challenge-task",q.task),area=el("div","challenge-area"),note=el("p","plus-feedback");note.setAttribute("aria-live","polite");
  let misses=0,done=false;
  const f=q.format,choices=q.choices||[],read=f&&!["blend","collect"].includes(f.type)?window.AnswerFormats.spoken(f):choices.join(", or ");
  speech=[told.textContent,q.task,read].filter(Boolean).join(" ");if(little)say(speech);
  function solved(first){
   if(done)return;done=true;if(first&&!misses){stars++;level=Math.min(3,level+1);}else if(misses>1)level=Math.max(1,level-1);
   box.querySelector(".wrong-answer-support")?.remove();area.querySelectorAll("button,input").forEach(node=>node.disabled=true);window.smartStartPlaySound?.("correct");
   note.className="plus-feedback success";note.textContent=(misses?"Good, you kept going. ":PRAISE[Math.floor(Math.random()*PRAISE.length)]+" ")+(q.why||"");bag.push(won);
   const next=button(step===total-1?"See what happens →":"Go on →",()=>{step++;stop();});box.append(el("p","won",el("span","won-item",won),el("span","","Into your bag!")),next);draw(thing.textContent);
   if(little)say(note.textContent);next.focus({preventScroll:true});next.scrollIntoView({block:"nearest",behavior:"smooth"});
  }
  function missed(node){
   if(done)return;misses++;node?.classList.add("tried");window.smartStartPlaySound?.("wrong");note.className="plus-feedback try-again";
   note.textContent="Not yet. "+(q.hint||(f?.type==="collect"?"Count them again, one at a time.":misses<2?"Look again, then try another way.":"Take your time. Say the question in your own words."));
   if(misses>=2)help(note,q,node?.textContent||"");
   // After three tries nobody is stuck: work through it together, and carry on with the story.
   if(misses>=3&&!box.querySelector(".together")){const together=button("Show me, and let's go on",()=>{together.remove();note.textContent="";q={...q,why:"The answer is "+q.answer+". "+(q.why||"")};solved(false);},"quiet together");box.append(together);}
  }
  if(f?.type==="collect")collect(f,area,note,solved,missed);
  else if(choices.length){
   if(f?.type==="blend")area.append(el("div","sound-chips",...f.sounds.map(sound=>el("span","sound-chip",sound))));
   const tray=el("div","game-objects"+(choices.every(c=>/^\p{Extended_Pictographic}/u.test(c))?"":shape(choices)));
   for(const value of mix(choices)){
    const [,art,word]=value.match(/^(\p{Extended_Pictographic}\S*) (.+)$/u)||[],tile=el("button","game-object",...(art?[el("span","tile-art",art),el("small","",word)]:[value]));tile.type="button";tile.setAttribute("aria-label",value);
    tile.addEventListener("click",()=>{tile.classList.add("selected");const right=value===q.answer;react([tile],right);if(right)return solved(true);tile.disabled=true;tile.classList.remove("selected");missed(tile);});tray.append(tile);
   }
   area.append(tray);
  }else window.AnswerFormats.render(f,area,{say:text=>{note.className="plus-feedback";note.textContent=text;},wrong:missed,right:()=>solved(true)});
  box.append(task,area,note);stage.replaceChildren(box);
 }
 /* Tap things into the basket, then check how many. */
 function collect(f,area,note,solved,missed){
  const basket=el("div","basket"),tray=el("div","game-objects small"),count=()=>basket.children.length;
  basket.setAttribute("aria-label","Your basket");
  mix(f.pool).forEach(thing=>{const tile=el("button","game-object",thing);tile.type="button";tile.setAttribute("aria-label",thing);tile.setAttribute("aria-pressed","false");
   const packed=el("span","",thing);tile.addEventListener("click",()=>{const on=tile.classList.toggle("packed");tile.setAttribute("aria-pressed",String(on));if(on)basket.append(packed);else packed.remove();note.textContent="";note.className="plus-feedback";});tray.append(tile);});
  area.append(tray,basket,button("Check my basket",()=>{if(!count()){note.textContent="Tap some to pack them first.";return;}const all=[...basket.children].map(x=>x.textContent);all.length===f.count&&all.every(x=>x===f.item)?solved(true):missed();}));
 }

 /* ----- The story, stop by stop ----- */
 function stop(){
  if(step===total)return finish();
  // The middle stop is the child's own choice, so there is always another way to play.
  if(step===half){
   draw("🧭");tell(game.fork.ask,game.fork.paths.map(p=>p.label).join(", or ")+"?");
   stage.replaceChildren(el("div","fork",...game.fork.paths.map(way=>{const b=el("button","fork-path",el("span","",way.icon),el("strong","",way.label));b.type="button";b.addEventListener("click",()=>{path=way;draw(way.icon);told.textContent=way.text;ask(pick(),way.won);show();});return b;})));show();return;
  }
  const beat=game.beats[step<half?step:step-1];draw(beat.icon);told.textContent=beat.text;ask(pick(),beat.won);show();
 }
 const show=()=>scene.scrollIntoView({block:"start",behavior:"smooth"});
 function finish(){
  draw("🎉");tell(game.ending);scene.classList.add("party");window.smartStartPlaySound?.("correct");const other=game.fork.paths.find(p=>p!==path);
  stage.replaceChildren(el("section","premium-finish",el("h2","","The end!"),el("p","bag-title","You brought home:"),el("p","bag",...bag.map(x=>el("span","",x))),
   ...(age==="2-3"?[]:[el("p","",stars+(stars===1?" star":" stars")+" for first-try answers.")]),el("p","",little?"Tell a grown-up the story!":"Tell the story to somebody in your own words. Next time, try “"+other.label+"”."),
   button("Play again with new questions",begin,"gold"),button("Back to my collection",()=>{location.href=backHref;})));show();
 }
 function begin(){step=0;level=1;stars=0;bag=[];path=null;scene.classList.remove("party");stop();}
 step=-1;stars=0;bag=[];host.append(el("section","adventure",scene,trail,el("div","story-line",told,listen),pocket,stage));
 draw("");tell(game.intro);stage.append(button("Start the adventure →",begin,"primary begin"));
}
window.PlusGame={play};
})();
