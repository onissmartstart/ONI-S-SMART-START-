/* The tools every Play Studio game shares: speaking, dragging, tapping, stars, rounds and the finish.
   A game is a function(ctx) that sets one task on ctx.stage and calls ctx.win() or ctx.miss(). */
(()=>{"use strict";
const el=(tag,cls,...kids)=>{const node=document.createElement(tag);if(cls)node.className=cls;node.append(...kids.filter(kid=>kid!==undefined&&kid!==null&&kid!==""));return node;};
const svg=(tag,props={},...kids)=>{const node=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const name in props)node.setAttribute(name,props[name]);node.append(...kids);return node;};
const rnd=(from,to)=>from+Math.floor(Math.random()*(to-from+1));
const mix=list=>{const out=[...list];for(let i=out.length-1;i>0;i--){const j=rnd(0,i);[out[i],out[j]]=[out[j],out[i]];}return out;};
/* Mixed, but never already in the right order. */
const muddle=list=>{if(new Set(list).size<2)return [...list];let out;do out=mix(list);while(out.every((x,i)=>x===list[i]));return out;};
const button=(text,run,cls="")=>{const b=el("button",cls,text);b.type="button";b.addEventListener("click",run);return b;};
const calm=()=>document.documentElement.classList.contains("calm")||matchMedia("(prefers-reduced-motion:reduce)").matches;
const plain=text=>String(text).replace(/\p{Extended_Pictographic}\uFE0F?/gu," ").replace(/₦(\d+)/g,"$1 naira").replace(/_{2,}/g," blank ").replace(/−/g," minus ").replace(/×/g," times ").replace(/÷/g," shared by ").replace(/\s+/g," ").trim();
/* The site's sound button silences the voice too. A tap on a question's own 🔊 always reads it. */
const muted=()=>{try{return localStorage.getItem("smartstart-sounds")==="off";}catch{return false;}};
function say(text,asked){if(!window.speechSynthesis||(!asked&&muted()))return;const words=plain(text);speechSynthesis.cancel();if(!words)return;const voice=new SpeechSynthesisUtterance(words);voice.rate=.82;voice.pitch=1.05;speechSynthesis.speak(voice);}
const sound=kind=>window.smartStartPlaySound?.(kind);
/* "🐱 cat" is a picture and its word. Either may be missing. */
const parts=text=>{const [,art,word]=String(text).match(/^(\p{Extended_Pictographic}\S*|\d\uFE0F?\u20E3)?\s*(.*)$/u)||[];return {art:art||"",word:word||"",name:word||art||""};};
/* Things with no true emoji are drawn, so a tadpole is never shown as a fish. */
const DRAWN={
 tadpole:()=>[svg("path",{d:"M26 25C34 14 40 34 47 22",fill:"none",stroke:"#5b6b4a","stroke-width":5,"stroke-linecap":"round"}),svg("ellipse",{cx:17,cy:26,rx:14,ry:11,fill:"#5b6b4a"}),svg("circle",{cx:11,cy:23,r:3,fill:"#fff"}),svg("circle",{cx:10.4,cy:23,r:1.6,fill:"#1d2a17"})],
 frogspawn:()=>[[15,17],[31,14],[24,27],[38,28],[12,33],[29,40]].flatMap(([cx,cy])=>[svg("circle",{cx,cy,r:9,fill:"#d9ecdf",stroke:"#9dc3aa","stroke-width":1.5}),svg("circle",{cx,cy,r:3.4,fill:"#27331f"})]),
 chrysalis:()=>[svg("path",{d:"M4 8H44",stroke:"#8a5f38","stroke-width":5,"stroke-linecap":"round"}),svg("path",{d:"M24 9C36 14 36 32 24 45C12 32 12 14 24 9z",fill:"#7fb069"}),svg("path",{d:"M16 21Q24 26 32 21M16 29Q24 34 32 29",fill:"none",stroke:"#55824a","stroke-width":2.4})],
 pod:()=>[svg("path",{d:"M4 15C10 34 34 42 45 32C40 22 22 24 4 15z",fill:"#5a9e4b"}),svg("circle",{cx:18,cy:25,r:3.6,fill:"#a6d68f"}),svg("circle",{cx:27,cy:29,r:3.6,fill:"#a6d68f"}),svg("circle",{cx:36,cy:31,r:3.2,fill:"#a6d68f"})],
 "aluminium can":()=>[svg("rect",{x:13,y:7,width:22,height:36,rx:4,fill:"#c3ccd6"}),svg("rect",{x:13,y:15,width:22,height:19,fill:"#e2574c"}),svg("rect",{x:17,y:7,width:4,height:36,fill:"#fff",opacity:.45}),svg("ellipse",{cx:24,cy:8,rx:10,ry:3,fill:"#e8edf2",stroke:"#9aa6b2"}),svg("ellipse",{cx:24,cy:8,rx:3,ry:1.2,fill:"#8b96a3"})]
};
const picture=(art,word)=>DRAWN[word]?svg("svg",{viewBox:"0 0 48 48",class:"drawn","aria-hidden":"true"},...DRAWN[word]()):art;
/* A piece is a button that can be dragged with a finger or mouse, or tapped and then placed. */
function piece(text,cls="",value=text){const {art,word,name}=parts(text),b=el("button",("piece "+cls+(art?" has-art":"")).trim(),art?el("span","art",picture(art,word)):null,word?el("span","word",word):null);b.type="button";b.value=value;b.setAttribute("aria-label",name);return b;}
function zone(name,cls,label,...kids){const node=el("div",("zone "+cls).trim(),...kids);node.dataset.zone=name;node.setAttribute("role","group");node.setAttribute("aria-label",label||name);return node;}

/* Glides a piece from where it was to where it now is. */
function glide(node,from){
 if(calm()||!node.isConnected||!node.animate)return;const to=node.getBoundingClientRect();if(!to.width)return;
 node.animate([{translate:(from.left+from.width/2-to.left-to.width/2)+"px "+(from.top+from.height/2-to.top-to.height/2)+"px"},{translate:"0 0"}],{duration:240,easing:"cubic-bezier(.2,.8,.3,1)"});
}
const move=(node,change)=>{const from=node.getBoundingClientRect();change();glide(node,from);};
const shake=node=>{node.classList.remove("no");void node.offsetWidth;node.classList.add("no");setTimeout(()=>node.classList.remove("no"),500);};

/* Dragging for one table. drop(piece, zone, point) decides what happens; tap(piece) may handle a tap by returning true. */
function table(root,{drop,tap}){
 let picked=null,drag=null,quiet=false;
 const zones=()=>[...root.querySelectorAll("[data-zone]")];
 const choose=node=>{picked?.classList.remove("picked");picked=node;picked?.classList.add("picked");root.classList.toggle("picking",!!picked);zones().forEach(z=>picked?z.setAttribute("tabindex","0"):z.removeAttribute("tabindex"));};
 const put=(node,place,point,from)=>{choose(null);const start=from||node.getBoundingClientRect();node.style.translate="";drop(node,place,point);glide(node,start);};
 function under(x,y,node){
  const hit=document.elementsFromPoint(x,y).map(n=>n.closest?.("[data-zone]")).find(z=>z&&root.contains(z));if(hit)return hit;
  // A near miss still counts, because small hands aren't exact.
  const box=node.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;let best=null,near=34;
  for(const z of zones()){const r=z.getBoundingClientRect(),d=Math.hypot(Math.max(r.left-cx,0,cx-r.right),Math.max(r.top-cy,0,cy-r.bottom));if(d<near){near=d;best=z;}}
  return best;
 }
 root.addEventListener("pointerdown",event=>{const node=event.target.closest?.(".piece");quiet=false;if(!node||node.disabled||event.button)return;drag={node,x:event.clientX,y:event.clientY,id:event.pointerId,on:false,over:null};});
 root.addEventListener("pointermove",event=>{
  if(!drag||event.pointerId!==drag.id)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.on){if(Math.hypot(dx,dy)<7)return;drag.on=true;choose(null);drag.node.classList.add("dragging");root.classList.add("picking");try{root.setPointerCapture(drag.id);}catch{/* The pointer has gone. */}}
  drag.node.style.translate=dx+"px "+dy+"px";
  const over=under(event.clientX,event.clientY,drag.node);if(over!==drag.over){drag.over?.classList.remove("over");over?.classList.add("over");drag.over=over;}
 });
 const end=event=>{
  if(!drag||event.pointerId!==drag.id)return;const {node,on,over}=drag;drag=null;if(!on)return;
  quiet=true;setTimeout(()=>{quiet=false;},60);over?.classList.remove("over");root.classList.remove("picking");const from=node.getBoundingClientRect();node.classList.remove("dragging");
  if(event.type==="pointerup"&&over&&node.isConnected&&!node.disabled)put(node,over,{x:event.clientX,y:event.clientY},from);else{node.style.translate="";glide(node,from);}
 };
 root.addEventListener("pointerup",end);root.addEventListener("pointercancel",end);
 root.addEventListener("click",event=>{
  if(quiet){quiet=false;event.stopPropagation();return;}
  const node=event.target.closest(".piece"),place=event.target.closest("[data-zone]");
  if(node&&!node.disabled){
   if(picked&&picked!==node&&place&&!place.contains(picked))return put(picked,place,{x:event.clientX,y:event.clientY});
   if(tap?.(node,()=>choose(null)))return;
   choose(picked===node?null:node);return;
  }
  if(picked&&place)put(picked,place,{x:event.clientX,y:event.clientY});
 });
 root.addEventListener("keydown",event=>{const place=event.target.closest?.("[data-zone]");if(picked&&event.target===place&&(event.key==="Enter"||event.key===" ")){event.preventDefault();put(picked,place,null);}});
 return {choose,put};
}

/* A small burst of colour for a right answer. */
function burst(node){
 if(calm()||!node.animate)return;const box=node.getBoundingClientRect(),layer=el("div","burst");layer.setAttribute("aria-hidden","true");document.body.append(layer);
 for(let i=0;i<16;i++){const bit=el("i","bit b"+i%5);bit.style.left=(box.left+box.width/2)+"px";bit.style.top=(box.top+Math.min(box.height/2,150))+"px";layer.append(bit);const turn=i/16*6.283,far=70+Math.random()*90;
  bit.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${Math.cos(turn)*far}px,${Math.sin(turn)*far+50}px) rotate(${rnd(90,360)}deg) scale(.4)`,opacity:0}],{duration:800+Math.random()*300,easing:"cubic-bezier(.1,.7,.3,1)",fill:"forwards"});}
 setTimeout(()=>layer.remove(),1200);
}

const PRAISE=["Yes!","You worked it out!","That's right!","Great thinking!","Well done!"];
/* Runs one game: a few turns, harder after a first-try answer and easier after two misses. */
function run(host,game,{age,data,make,rounds,save,next,home}){
 const little=age==="2-3"||age==="3-4"||age==="4-5",memory={};let turn=0,level=1,stars=0,misses=0;
 host.replaceChildren();
 const dots=el("ol","turns"),starry=el("span","stars"),title=el("h2","game-name",el("span","",game.icon),game.name);title.querySelector("span").setAttribute("aria-hidden","true");title.tabIndex=-1;
 const task=el("p","task"),listen=button("🔊",()=>say(spoken,true),"listen"),note=el("p","note"),foot=el("div","foot");
 let stage=el("div","stage");
 /* Every turn gets a clean table, so nothing from the last turn is still listening. */
 const clear=cls=>{const next=el("div",cls);stage.replaceWith(next);stage=next;};
 listen.setAttribute("aria-label","Hear it again");note.setAttribute("role","status");
 host.append(el("div","game-top",title,starry,dots),el("div","ask",listen,task),stage,note,foot);
 let spoken="";
 function mark(){dots.replaceChildren(...Array.from({length:rounds},(_,i)=>el("li",i<turn?"past":i===turn?"here":"")));dots.setAttribute("aria-label","Turn "+Math.min(turn+1,rounds)+" of "+rounds);starry.textContent="⭐ "+stars;starry.setAttribute("aria-label",stars+(stars===1?" star":" stars"));}
 function round(){
  if(turn===rounds)return finish();
  let tries=0,over=false,show=null;mark();note.className="note";note.textContent="";foot.replaceChildren();clear("stage game-"+game.id);host.classList.remove("finished");
  const ctx={age,data,level,turn,memory,stage,foot,little,say,
   /* The question on screen, and what the speaker button says. Younger children hear it straight away. */
   ask(text,aloud=text){task.textContent=text;spoken=aloud;if(little)say(aloud);},
   tell(text){note.className="note";note.textContent=text;},
   win(why=""){
    if(over)return;over=true;if(!tries){stars++;level=Math.min(3,level+1);}else if(tries>1)level=Math.max(1,level-1);
    const words=(tries?"You kept going. ":PRAISE[rnd(0,PRAISE.length-1)]+" ")+why;note.className="note good";note.textContent=words;sound("correct");burst(stage);if(little)say(words);
    stage.classList.add("solved");stage.querySelectorAll("button,input").forEach(node=>{node.disabled=true;});turn++;mark();
    const go=button(turn===rounds?"Finish":"Next →",round,"button primary next");foot.replaceChildren(go);go.focus({preventScroll:true});note.scrollIntoView({block:"nearest",behavior:"smooth"});
   },
   /* A try that didn't work. The hint says what to look at. After three, the game can show how. */
   miss(hint,node){
    if(over)return;tries++;misses++;sound("wrong");if(node)shake(node);note.className="note hint";note.textContent=hint;if(little)say(hint);
    if(tries>=3&&show&&!foot.querySelector(".show"))foot.append(button("Show me how",()=>{const why=show();tries=Math.max(tries,3);if(typeof why==="string")ctx.win(why);},"button show"));
   },
   check(run,text="Check"){const b=button(text,()=>{if(!over)run();},"button primary check");foot.prepend(b);return b;},
   showHow(run){show=run;},get over(){return over;}
  };
  make(ctx);
 }
 function finish(){
  host.classList.add("finished");task.textContent="";spoken="You finished! "+stars+" stars.";note.textContent="";note.className="note";clear("stage");sound("correct");
  stage.replaceChildren(el("div","done",el("div","done-stars",...Array.from({length:rounds},(_,i)=>el("span",i<stars?"lit":"","⭐"))),el("h3","","You finished!"),el("p","",stars===rounds?"Every one right on the first try.":stars?stars+(stars===1?" star":" stars")+" for first tries. Every try helped you learn.":"You kept trying, and that is how we learn.")));
  foot.replaceChildren(button("Play again",()=>run(host,game,{age,data,make,rounds,save,next,home}),"button primary"),...(next?[button("Next: "+next.name,next.open,"button")]:[]),button("All games",home,"button quiet"));
  burst(stage);save?.({misses,note}).catch(()=>{});
 }
 round();title.focus({preventScroll:true});host.scrollIntoView({block:"start",behavior:"smooth"});
}
window.PlayKit={el,svg,rnd,mix,muddle,button,say,sound,parts,picture,piece,zone,table,move,glide,shake,run,calm};
})();
