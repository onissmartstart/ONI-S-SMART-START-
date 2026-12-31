/* Play Studio: the English, Reading and My World games. Their words and questions come with the family's Plus collection. */
(()=>{"use strict";
const {el,svg,mix,muddle,button,say,parts,picture,piece,zone,table,move,glide,calm}=window.PlayKit,G=window.PlayRules=window.PlayRules||{};
const cap=text=>text.charAt(0).toUpperCase()+text.slice(1),soon=run=>setTimeout(run,calm()?0:260);
/* Works through a list in a new order each game, without repeats until every one has had a turn. */
const deal=(ctx,list)=>{ctx.memory.deck??=[];if(!ctx.memory.deck.length)ctx.memory.deck=mix(list.map((_,i)=>i));return list[ctx.memory.deck.pop()];};

/* ----- Movable Alphabet ----- "sh-ar-k|🦈|clue|spare tiles" */
G.build={rounds:6,ready:d=>d.build?.length,make(ctx){
 const [split,art,clue,spare]=deal(ctx,ctx.data.build).split("|"),bits=split.split("-"),word=bits.join(""),older=ctx.age==="7-8",faint=ctx.age==="2-3";
 const boxes=el("div","word-boxes"),spots=bits.map((bit,i)=>{const z=zone("b"+i,"box"+(/^[aeiou]/.test(bit)&&!older?" vowel":""),"Box "+(i+1));if(faint)z.append(el("span","ghost",bit));return z;}),tray=zone("tray","tray letters"+(older?" long":""),"Sound tiles");boxes.append(...spots);
 const extra=faint?[]:(spare||"").split(" ").filter(Boolean).slice(0,older?3:ctx.level+(ctx.age==="3-4"?0:1));
 for(const bit of muddle([...bits,...extra]))tray.append(piece(bit,"letter"+(/^[aeiou]/.test(bit)&&!older?" vowel":"")));
 ctx.stage.append(...(art?[el("div","word-art",art)]:[]),boxes,tray);ctx.stage.querySelector(".word-art")?.setAttribute("aria-hidden","true");
 const held=z=>z.querySelector(".piece");
 const put=(p,z)=>{if(z===tray){tray.append(p);return;}const from=p.closest(".box"),old=held(z);if(old&&old!==p)(from||tray).append(old);z.append(p);ctx.tell("");if(spots.every(held))soon(look);};
 function look(){if(ctx.over||!spots.every(held))return;const wrong=spots.filter((z,i)=>held(z).value!==bits[i]);if(!wrong.length)return ctx.win(older?cap(word)+" means "+clue+".":cap(bits.join(" - "))+". "+cap(word)+"!");
  const made=spots.map(z=>held(z).value).join("");ctx.miss(older?"That makes “"+made+"”. We want the word that means "+clue+".":"That says “"+made+"”. Listen for “"+word+"”. Which sound needs to change?",boxes);
  for(const z of wrong)move(held(z),()=>tray.append(held(z)));}
 table(ctx.stage,{drop:put,tap(p,clear){clear();const spot=spots.find(z=>!held(z));if(tray.contains(p)){if(spot)move(p,()=>put(p,spot));}else move(p,()=>put(p,tray));return true;}});
 ctx.ask(older?"Build the word that means: "+clue+".":ctx.little?"Build the word: "+(faint?word:"listen!"):"Listen, then build the word.",older?"Build the word that means "+clue:"Build the word "+word+". "+word+".");
 ctx.showHow(()=>{const tiles=[...ctx.stage.querySelectorAll(".letter")];for(const z of spots)if(held(z))tray.append(held(z));spots.forEach((z,i)=>z.append(tiles.find(p=>p.value===bits[i]&&tray.contains(p))));return "Here it is: "+bits.join(" - ")+". "+cap(word)+".";});
}};

/* ----- Sound Bubbles ----- {ask, yes:[], no:[], why} */
G.bubbles={rounds:5,ready:d=>d.bubbles?.length,make(ctx){
 const q=deal(ctx,ctx.data.bubbles),count=[[3,2],[4,3],[5,4]][ctx.level-1],yes=mix(q.yes).slice(0,count[0]),no=mix(q.no).slice(0,count[1]),pond=el("div","bubbles");let left=yes.length;const tally=el("p","count small");
 const show=()=>{tally.textContent=left?left+" to find":"";};show();
 mix([...yes,...no]).forEach((text,i)=>{const good=yes.includes(text),{art,word}=parts(text),b=button("",()=>{if(ctx.over||b.classList.contains("popped"))return;
   if(!good)return ctx.miss((word?cap(word):"That one")+" doesn't fit. "+(q.hint||"Say it slowly and listen."),b);
   b.classList.add("popped");b.disabled=true;left--;show();window.smartStartPlaySound?.("correct");if(left){if(word)say(word);ctx.tell("");}else ctx.win(q.why);},"bubble u"+i%5);
  b.append(art?el("span","art",art):null,word?el("span","word",word):null);[...b.childNodes].forEach(n=>{if(n.nodeType===3)n.remove();});b.setAttribute("aria-label",word||art);b.dataset.good=good?"yes":"";pond.append(b);});
 ctx.stage.append(pond,tally);ctx.ask(q.ask);
 ctx.showHow(()=>{pond.querySelectorAll("[data-good=yes]").forEach(b=>b.classList.add("popped"));return "They were: "+yes.map(x=>parts(x).word||x).join(", ")+". "+q.why;});
}};

/* ----- Baskets and trays share one table: {ask, groups:{name:[things]}, why:{name:reason}, hint} ----- */
function sorting(key,look){return {rounds:4,ready:d=>d[key]?.length,make(ctx){
 const q=deal(ctx,ctx.data[key]),names=Object.keys(q.groups),each=names.length>2?ctx.level+1:ctx.level+2,things=names.flatMap(name=>mix(q.groups[name]).slice(0,each).map(text=>[text,name]));
 const pile=zone("pile","tray things","Things to sort"),row=el("div","bins g"+names.length),bins={};let left=things.length;
 for(const name of names){const {art,word}=parts(name),z=zone(name,look,word||name,el("strong","",art?el("span","art",art):null,word),el("div","bin-in"));bins[name]=z;row.append(z);}
 for(const [text,name] of mix(things)){const p=piece(text,"thing",text);p.group=name;pile.append(p);}
 const wordy=things.every(([text])=>!parts(text).art);pile.classList.toggle("wordy",wordy);
 ctx.stage.append(pile,row);
 const keep=(p,z)=>{z.querySelector(".bin-in").append(p);p.disabled=true;left--;};
 table(ctx.stage,{drop(p,z){if(z===pile)return;const name=z.dataset.zone,word=parts(p.value).name;if(p.group===name){keep(p,z);if(left){window.smartStartPlaySound?.("correct");ctx.tell(cap(word)+": "+(q.why?.[name]||"yes!"));if(ctx.little)say(word);}else ctx.win(q.end||"Everything is in its place.");}
  else ctx.miss(cap(word)+" doesn't go there. "+(q.hint||"Look closely and think again."),p);},
  tap(p){say(parts(p.value).name);return false;}});
 ctx.ask(q.ask);ctx.tell("Drag each one, or tap it and then tap where it goes.");
 ctx.showHow(()=>{for(const p of [...pile.children])keep(p,bins[p.group]);return names.map(name=>parts(name).word+": "+(q.why?.[name]||"")).join(" ");});
}};}
G.baskets=sorting("baskets","basket");G.trays=sorting("trays","bin");

/* ----- Change One Sound ----- a chain: "c-a-t|🐱|a pet that purrs" ... each step swaps one tile */
G.change={rounds:5,ready:d=>d.change?.length,make(ctx){
 const m=ctx.memory;if(!m.chain||m.at>=m.chain.length){m.chain=deal(ctx,ctx.data.change).words;m.at=1;}
 const read=text=>{const [split,art,clue]=text.split("|");return {bits:split.split("-"),word:split.replaceAll("-",""),art,clue};},from=read(m.chain[m.at-1]),to=read(m.chain[m.at]),i=to.bits.findIndex((bit,k)=>bit!==from.bits[k]);m.at++;
 const boxes=el("div","word-boxes"),tray=zone("tray","tray letters","Sound tiles"),tiles=from.bits.map((bit,k)=>{const z=zone("c"+k,"box full"+(/^[aeiou]/.test(bit)?" vowel":""),"Sound "+(k+1)+", "+bit);z.append(el("b","",bit));return z;});boxes.append(...tiles);
 const unit=["6-7","7-8"].includes(ctx.age)?"letter":"sound",vowel=/^[aeiou]/.test(to.bits[i]),pool=mix((vowel?"a e i o u":"b d f g h l m n p r s t").split(" ")).filter(x=>x!==to.bits[i]&&x!==from.bits[i]);
 for(const bit of mix([to.bits[i],...pool.slice(0,ctx.level+1)]))tray.append(piece(bit,"letter"+(/^[aeiou]/.test(bit)?" vowel":"")));
 ctx.stage.append(el("div","swap-words",el("span","",el("i","art",from.art||""),el("b","",from.word)),el("span","arrow","→"),el("span","",el("i","art",to.art||""),el("b","","?"))),boxes,tray);
 const why=()=>"Only one "+unit+" changed: "+from.word+", "+to.word+".";
 table(ctx.stage,{drop(p,z){if(z===tray)return;const k=tiles.indexOf(z),bits=[...from.bits];bits[k]=p.value;const made=bits.join("");
   if(made===to.word){z.replaceChildren(p);ctx.stage.querySelector(".swap-words span:last-child b").textContent=to.word;return ctx.win(why());}
   ctx.miss("That makes “"+made+"”. We want “"+to.word+"”. "+(k===i?"You chose the right place. Try another "+unit+".":"Say both words slowly. Which "+unit+" is different?"),z);}});
 ctx.ask("Change one "+unit+" to turn “"+from.word+"” into "+(to.clue?"“"+to.word+"”: "+to.clue+".":"“"+to.word+"”."),"Change one "+unit+". "+from.word+". Now make "+to.word+".");ctx.tell("Drop a new tile on the one that changes.");
 ctx.showHow(()=>{tiles[i].replaceChildren([...tray.children].find(p=>p.value===to.bits[i]));ctx.stage.querySelector(".swap-words span:last-child b").textContent=to.word;return why();});
}};

/* ----- Join the Pairs ----- {ask, pairs:[[left,right]], why, hint} */
G.pairs={rounds:4,ready:d=>d.pairs?.length,make(ctx){
 const q=deal(ctx,ctx.data.pairs),some=mix(q.pairs).slice(0,ctx.level+2),board=el("div","pairs-board"),lines=svg("svg",{class:"threads","aria-hidden":"true"}),sides=[el("div","side"),el("div","side")];let held=null,left=some.length,live=null;
 const card=(text,side,mate)=>{const b=piece(text,"card");b.classList.remove("piece");b.side=side;b.mate=mate;sides[side].append(b);return b;};
 some.forEach(([l,r])=>card(l,0,r));muddle(some.map(x=>x[1])).forEach(r=>card(r,1,some.find(x=>x[1]===r)[0]));board.append(lines,sides[0],sides[1]);ctx.stage.append(board);
 const knot=b=>{const o=board.getBoundingClientRect(),r=b.getBoundingClientRect();return [b.side?r.left-o.left:r.right-o.left,r.top+r.height/2-o.top];},line=(x1,y1,x2,y2,cls)=>svg("line",{x1,y1,x2,y2,class:cls});
 const hold=b=>{held?.classList.remove("picked");held=b;b?.classList.add("picked");},fits=(a,b)=>a.side!==b.side&&(a.mate===b.value||some.some(([l,r])=>a.side===0?l===a.value&&r===b.value:l===b.value&&r===a.value));
 const tie=(a,b)=>{const one=a.side?b:a,two=a.side?a:b;lines.append(line(...knot(one),...knot(two),"thread t"+left%5));one.classList.add("tied");two.classList.add("tied");one.disabled=two.disabled=true;one.end=two;left--;};
 const join=(a,b)=>{hold(null);if(a===b||a.side===b.side)return;if(fits(a,b)){tie(a,b);if(left){window.smartStartPlaySound?.("correct");ctx.tell("");}else ctx.win(q.why);}else ctx.miss(cap(parts(a.value).name)+" and "+parts(b.value).name+" don't go together. "+(q.hint||"Try another."),b);};
 let start=null,drawn=false;
 board.addEventListener("pointerdown",e=>{const b=e.target.closest(".card");drawn=false;if(!b||b.disabled||ctx.over)return;start={b,x:e.clientX,y:e.clientY};});
 board.addEventListener("pointermove",e=>{if(!start)return;if(!drawn&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<8)return;if(!drawn){drawn=true;hold(start.b);live=line(0,0,0,0,"thread live");lines.append(live);try{board.setPointerCapture(e.pointerId);}catch{/* gone */}}const o=board.getBoundingClientRect(),[x,y]=knot(start.b);for(const [k,v] of Object.entries({x1:x,y1:y,x2:e.clientX-o.left,y2:e.clientY-o.top}))live.setAttribute(k,v);});
 const drop=e=>{if(!start)return;const from=start.b;start=null;live?.remove();live=null;if(!drawn)return;const b=e.type==="pointerup"&&document.elementsFromPoint(e.clientX,e.clientY).map(n=>n.closest?.(".card")).find(n=>n&&n!==from&&board.contains(n)&&!n.disabled);if(b)join(from,b);else hold(null);setTimeout(()=>{drawn=false;},50);};
 board.addEventListener("pointerup",drop);board.addEventListener("pointercancel",drop);
 board.addEventListener("click",e=>{if(drawn)return;const b=e.target.closest(".card");if(!b||b.disabled||ctx.over)return;say(parts(b.value).name);if(!held||held.side===b.side)hold(held===b?null:b);else join(held,b);});
 // Lines are drawn from where the cards are, so they are drawn again when the screen turns.
 const again=()=>{if(!board.isConnected)return removeEventListener("resize",again);lines.replaceChildren();let i=0;for(const a of sides[0].children)if(a.end)lines.append(line(...knot(a),...knot(a.end),"thread t"+i++%5));};addEventListener("resize",again);
 ctx.ask(q.ask);ctx.tell("Drag from one side to the other, or tap two cards.");
 ctx.showHow(()=>{for(const a of [...sides[0].children])if(!a.disabled)tie(a,[...sides[1].children].find(b=>!b.disabled&&fits(a,b)));return q.why;});
}};

/* ----- Story Steps ----- "One|Two|Three", one list to put in order by moving the cards */
G.steps={rounds:4,ready:d=>d.steps?.length,make(ctx){
 const right=deal(ctx,ctx.data.steps).split("|"),list=el("ol","steps"),spots=[];
 muddle(right).forEach((text,i)=>{const z=zone("s"+i,"step","Place "+(i+1),piece(text,"step-card"));const li=el("li","",el("b","",i+1),z);spots.push(z);list.append(li);});ctx.stage.append(list);
 const order=()=>spots.map(z=>z.querySelector(".piece"));
 const put=(p,z)=>{const cards=order(),from=cards.indexOf(p),to=spots.indexOf(z);if(from===to)return;const was=new Map(cards.map(c=>[c,c.getBoundingClientRect()]));cards.splice(to,0,...cards.splice(from,1));cards.forEach((c,i)=>spots[i].append(c));spots.forEach(s=>s.classList.remove("ok"));ctx.tell("");cards.forEach(c=>{if(c!==p)glide(c,was.get(c));});};
 table(ctx.stage,{drop:put});
 ctx.ask("What happened first? Put the story in order.","Put the story in order. "+order().map(p=>parts(p.value).word).join(". "));ctx.tell("Drag a card up or down, or tap a card and then tap its new place.");
 const told=()=>"First: "+parts(right[0]).word.replace(/[.!]$/,"")+". Last: "+parts(right.at(-1)).word.replace(/[.!]$/,"")+".";
 ctx.check(()=>{const wrong=order().map((p,i)=>p.value===right[i]);spots.forEach((z,i)=>z.classList.toggle("ok",wrong[i]));if(wrong.every(Boolean))return ctx.win(told());const n=wrong.filter(Boolean).length;
  ctx.miss((n?n+(n===1?" card is":" cards are")+" in the right place. ":"")+"Ask: what must happen before that?",list);});
 ctx.showHow(()=>{const cards=order();right.forEach((text,i)=>spots[i].append(cards.find(c=>c.value===text)));spots.forEach(z=>z.classList.add("ok"));return told();});
}};

/* ----- Sentence Builder ----- "The dog ran.|🐶|spare words|why" */
G.sentence={rounds:5,ready:d=>d.sentence?.length,make(ctx){
 const [text,art,spare,why]=deal(ctx,ctx.data.sentence).split("|"),words=text.split(" "),line=zone("line","tray sentence","Your sentence"),pile=zone("pile","tray words","Words");
 for(const w of muddle([...words,...(spare||"").split(" ").filter(Boolean)]))pile.append(piece(w,"word-card"));
 ctx.stage.append(...(art?[el("div","word-art",art)]:[]),line,pile);ctx.stage.querySelector(".word-art")?.setAttribute("aria-hidden","true");
 const put=(p,z,at)=>{if(z===pile||!at||z.children.length===0){z.append(p);ctx.tell("");return;}
  const next=[...line.children].filter(c=>c!==p).find(c=>{const r=c.getBoundingClientRect();return at.y<r.bottom&&at.x<r.left+r.width/2;});line.insertBefore(p,next||null);ctx.tell("");};
 table(ctx.stage,{drop:put,tap(p,clear){clear();move(p,()=>(line.contains(p)?pile:line).append(p));say(p.value);return true;}});
 ctx.ask("Build a sentence that makes sense."+(spare?" One word won't fit.":""));
 ctx.check(()=>{const made=[...line.children].map(p=>p.value).join(" ");if(made===text)return ctx.win(why||"“"+text+"”");
  const hint=!made?"Tap the word that starts with a capital letter.":!/^[A-Z“]/.test(made)?"A sentence starts with a capital letter.":!/[.?!”]$/.test(made)?"The word with the end mark goes last.":line.children.length!==words.length?(line.children.length<words.length?"Some words are missing.":"One word doesn't belong. Read it aloud."):"Read it aloud. Does it make sense?";ctx.miss(hint,line);});
 ctx.showHow(()=>{const all=[...ctx.stage.querySelectorAll(".word-card")];pile.append(...all);for(const w of words)line.append([...pile.children].find(p=>p.value===w));return "“"+text+"” "+(why||"");});
}};

/* ----- Read and Do ----- {say, do:[["🐱 cat","table"]], more:["⚽ ball"], hint, why} */
const PLACES={table:["on the table",[8,45,25,18]],under:["under the table",[10,67,21,19]],box:["in the box",[39,60,17,25]],tree:["in the tree",[64,10,30,36]],water:["in the pond",[64,72,33,24]],sky:["in the sky",[4,3,54,24]],grass:["under the tree",[60,48,34,21]]};
function yard(){const p=(d,fill,x={})=>svg("path",{d,fill,...x}),r=(x,y,width,height,fill,rx=0)=>svg("rect",{x,y,width,height,fill,rx}),e=(cx,cy,rx,ry,fill)=>svg("ellipse",{cx,cy,rx,ry,fill});
 return svg("svg",{viewBox:"0 0 800 500",preserveAspectRatio:"none","aria-hidden":"true"},r(0,0,800,500,"#dff1fd"),e(110,70,52,20,"#fff"),e(150,58,42,24,"#fff"),e(395,96,46,17,"#fff"),e(425,84,32,20,"#fff"),p("M0 330Q200 270 420 318T800 300V500H0z","#bfe3b4"),p("M0 392Q260 350 520 384T800 372V500H0z","#a9d79c"),
  r(616,215,34,150,"#8a5a36",8),e(633,150,128,92,"#5aa869"),e(570,170,66,54,"#4d9a5d"),e(700,168,62,54,"#68b577"),svg("circle",{cx:590,cy:120,r:9,fill:"#d9483b"}),svg("circle",{cx:690,cy:118,r:9,fill:"#d9483b"}),svg("circle",{cx:640,cy:205,r:9,fill:"#d9483b"}),
  e(650,428,132,46,"#5db3df"),e(642,420,96,24,"#8fd0ee"),
  r(70,308,190,17,"#c98a4e",7),r(84,322,15,106,"#a96f3a",5),r(231,322,15,106,"#a96f3a",5),
  p("M318 318H446L434 424H330z","#e0a45c"),p("M318 318L300 294H466L446 318z","#c98a4e"),r(330,330,104,10,"#f0c285",4));}
G.scene={rounds:5,ready:d=>d.scene?.length,make(ctx){
 const q=deal(ctx,ctx.data.scene),view=el("div","yard",yard()),tray=zone("tray","tray things","Things"),goals=[...q.do];
 for(const [id,[label,[x,y,w,h]]] of Object.entries(PLACES)){const z=zone(id,"spot",cap(label));for(const [k,v] of Object.entries({left:x,top:y,width:w,height:h}))z.style[k]=v+"%";view.append(z);}
 for(const text of mix([...new Set([...q.do.map(g=>g[0]),...(q.more||[])])]))tray.append(piece(text,"thing prop"));ctx.stage.append(view,tray);
 const done=(p,z)=>{z.append(p);p.disabled=true;p.classList.add("home");};
 table(ctx.stage,{drop(p,z){if(z===tray)return;const at=goals.findIndex(([thing,place])=>thing===p.value&&place===z.dataset.zone),name=parts(p.value).name;
   if(at>=0){goals.splice(at,1);done(p,z);if(goals.length){window.smartStartPlaySound?.("correct");ctx.tell("Yes: "+name+" "+PLACES[z.dataset.zone][0]+". There's more to do.");}else ctx.win(q.why||cap(q.do.map(([thing,place])=>parts(thing).name+" "+PLACES[place][0]).join(", "))+".");return;}
   ctx.miss(goals.some(([thing])=>thing===p.value)?"You put the "+name+" "+PLACES[z.dataset.zone][0]+". "+(q.hint||"Read it again. Where should it go?"):"Read it again. Does it ask for the "+name+"?",p);},
  tap(p){say(parts(p.value).name);return false;}});
 ctx.ask(q.say);ctx.tell("Drag it, or tap it and then tap the place.");
 ctx.showHow(()=>{for(const [thing,place] of goals.splice(0))done([...tray.children].find(p=>p.value===thing),view.querySelector(`[data-zone=${place}]`));return q.why||"Look where each one is now.";});
}};

/* ----- Clue Detective ----- {cards:{"🦉 owl":"flies night"}, clues:[["It can fly.","flies"]], what} */
G.clues={rounds:4,ready:d=>d.clues?.length,make(ctx){
 const q=deal(ctx,ctx.data.clues),grid=el("div","suspects"),box=el("ol","clue-list"),fits=(name,tag)=>tag[0]==="!"?!q.cards[name].split(" ").includes(tag.slice(1)):q.cards[name].split(" ").includes(tag),clues=q.clues;let at=0;const cards=[];
 for(const name of mix(Object.keys(q.cards))){const b=piece(name,"suspect");b.classList.remove("piece");b.addEventListener("click",()=>{if(ctx.over||b.classList.contains("out"))return;const word=parts(name).name;if(fits(name,clues[at][1]))return ctx.miss("Keep "+word+". This clue fits it.",b);out(b);window.smartStartPlaySound?.("click");next();});cards.push(b);grid.append(b);}
 const out=b=>{b.classList.add("out");b.disabled=true;},wrong=()=>cards.filter(b=>!b.disabled&&!fits(b.value,clues[at][1]));
 const last=()=>cards.find(b=>!b.disabled),clue=()=>{box.append(el("li","",clues[at][0]));ctx.ask("Clue "+(at+1)+": "+clues[at][0],"Clue. "+clues[at][0]+" Turn over the cards that don't fit.");ctx.tell("Tap every card that doesn't fit the clue.");};
 function next(){if(wrong().length){ctx.tell(wrong().length+" more to turn over.");return;}at++;if(at===clues.length){at--;const b=last();b.classList.add("found");return ctx.win("It's "+(q.what||"the")+" "+parts(b.value).name+". Only one card fits every clue.");}window.smartStartPlaySound?.("correct");clue();}
 ctx.stage.append(grid,box);clue();
 ctx.showHow(()=>{for(;at<clues.length;at++)wrong().forEach(out);at--;last().classList.add("found");return "Only "+parts(last().value).name+" fits every clue: "+clues.map(c=>c[0]).join(" ");});
}};

/* ----- Round and Round ----- {name, steps:["🥚 egg",...], why:[...], hint} */
G.cycle={rounds:3,ready:d=>d.cycle?.length,make(ctx){
 const q=deal(ctx,ctx.data.cycle),n=q.steps.length,ring=el("div","ring n"+n),tray=zone("tray","tray things","Cards"),spots=[];
 q.steps.forEach((text,i)=>{const z=zone("r"+i,"ring-spot","Place "+(i+1)),turn=i/n*2*Math.PI;z.style.left=(50+36*Math.sin(turn))+"%";z.style.top=(50-36*Math.cos(turn))+"%";z.append(el("b","",i+1));if(!i){const p=piece(text,"thing fixed");p.disabled=true;z.append(p);}spots.push(z);ring.append(z);});
 ring.prepend(svg("svg",{viewBox:"0 0 100 100","aria-hidden":"true"},svg("circle",{cx:50,cy:50,r:36}),...q.steps.map((_,i)=>svg("path",{d:"M-2.4 -2.4L2.4 0L-2.4 2.4z",transform:`rotate(${(i+.5)/n*360} 50 50) translate(50 14)`}))),el("strong","ring-name",q.name));
 for(const text of muddle(q.steps.slice(1)))tray.append(piece(text,"thing"));ctx.stage.append(ring,tray);const held=z=>z.querySelector(".piece");
 const put=(p,z)=>{if(z===spots[0])return;if(z===tray){tray.append(p);return;}const from=p.closest(".ring-spot"),old=held(z);if(old&&old!==p)(from||tray).append(old);z.append(p);ctx.tell("");if(spots.every(held))soon(look);};
 function look(){if(ctx.over||!spots.every(held))return;const wrong=spots.filter((z,i)=>held(z).value!==q.steps[i]);if(!wrong.length)return ctx.win(q.why);ctx.miss(q.hint||"Go round from the start. What does each one turn into?",ring);for(const z of wrong)move(held(z),()=>tray.append(held(z)));}
 table(ctx.stage,{drop:put,tap(p,clear){if(tray.contains(p))return false;clear();move(p,()=>tray.append(p));return true;}});
 ctx.ask("What comes next? Fill the circle.");ctx.tell("Start at 1 and follow the arrows.");
 ctx.showHow(()=>{const all=[...ctx.stage.querySelectorAll(".piece")];q.steps.forEach((text,i)=>spots[i].append(all.find(p=>p.value===text)));return q.why;});
}};

/* ----- Colour Lab ----- paint, so blue and yellow make green */
const PAINT={red:"#e23d3d",yellow:"#ffd21f",blue:"#2f6fd6",white:"#ffffff",black:"#2b2b33"},MADE={"red":["red","#e23d3d"],"yellow":["yellow","#ffd21f"],"blue":["blue","#2f6fd6"],"white":["white","#ffffff"],"black":["black","#2b2b33"],"red+yellow":["orange","#f58a1f"],"blue+yellow":["green","#3aa655"],"blue+red":["purple","#7d4bb5"],"red+white":["pink","#f7a1b5"],"blue+white":["light blue","#a3cbf5"],"black+white":["grey","#9a9aa3"],"white+yellow":["pale yellow","#fff0a3"],"black+red":["dark red","#7d1f22"],"black+blue":["dark blue","#1a2f66"],"blue+red+yellow":["brown","#7a5233"],"red+white+yellow":["peach","#ffc79a"],"blue+white+yellow":["light green","#a5dba9"],"blue+red+white":["lilac","#c9aee6"]};
const THINGS={red:"🍎",yellow:"🍌",blue:"👖",orange:"🍊",green:"🍃",purple:"🍇",pink:"🌸","light blue":"☁️",grey:"🐘",brown:"🥥","dark blue":"🌌","light green":"🥬",peach:"🍑"};
G.colour={rounds:6,make(ctx){
 const a=["2-3","3-4","4-5","5-6"].indexOf(ctx.age),aims=[[["red","yellow","blue"],["orange","green"],["orange","green","purple"]],[["orange","green"],["orange","green","purple"],["purple","pink"]],[["orange","green","purple"],["pink","light blue","grey"],["pink","grey","dark blue"]],[["green","purple","pink"],["grey","light blue","dark blue"],["brown","light green","peach"]]][Math.max(0,a)][ctx.level-1];
 let want;const seen=ctx.memory.seen??=[];want=mix(aims).find(x=>!seen.includes(x))||mix(aims)[0];seen.push(want);if(seen.length>3)seen.shift();
 const recipe=Object.keys(MADE).find(k=>MADE[k][0]===want).split("+"),names=a<1?["red","yellow","blue"]:a===1?["red","yellow","blue","white"]:["red","yellow","blue","white","black"],pots=el("div","pots"),bowl=zone("bowl","bowl","The mixing bowl"),shade=el("i","paint"),label=el("p","count small"),used=new Set();
 bowl.append(shade);const goal=el("div","aim",el("i","swatch"),el("b","",cap(want)));goal.querySelector("i").style.background=MADE[recipe.join("+")][1];
 for(const name of names){const p=piece("","pot",name);p.setAttribute("aria-label",name+" paint");const drop=el("i","drop");drop.style.background=PAINT[name];p.append(drop,el("span","word",name));pots.append(p);}
 ctx.stage.append(el("div","lab",goal,bowl),label,pots);
 const now=()=>MADE[[...used].sort().join("+")],wash=()=>{used.clear();shade.style.background="";bowl.classList.remove("wet");label.textContent="";};
 const add=name=>{if(ctx.over||used.has(name))return;used.add(name);const [made,colour]=now()||["mud","#5d4a3a"];shade.style.background=colour;bowl.classList.add("wet");bowl.classList.remove("stir");void bowl.offsetWidth;bowl.classList.add("stir");label.textContent=used.size>1?[...used].join(" + ")+" → "+made:cap(made);if(ctx.little)say(used.size>1?made:name);
  if(made===want)return ctx.win(recipe.length>1?cap(recipe.join(" and "))+" make "+want+".":"That's "+want+".");
  if([...used].some(x=>!recipe.includes(x)))setTimeout(()=>{if(ctx.over)return;ctx.miss(cap([...used].join(" and "))+(used.size>1?" made "+made:" is "+made)+". We want "+want+". Wash the bowl and try again.",bowl);wash();},calm()?0:900);else ctx.tell("Good start. What could you add?");};
 table(ctx.stage,{drop(p,z){if(z===bowl)add(p.value);},tap(p){add(p.value);return true;}});
 ctx.ask(recipe.length>1?"Mix paint to make "+want+".":"Put "+want+" in the bowl.");if(THINGS[want])goal.append(el("span","art",THINGS[want]));
 ctx.showHow(()=>{wash();recipe.forEach(x=>used.add(x));shade.style.background=now()[1];bowl.classList.add("wet");return cap(recipe.join(" and "))+" make "+want+".";});
}};

/* ----- Guess, then test: water, a magnet and a circuit ----- "🔑 key|yes or no|why" */
function testing(key,{yes,no,ask,rig,run}){return {rounds:7,ready:d=>d[key]?.length,make(ctx){
 const [thing,answer,why]=deal(ctx,ctx.data[key]).split("|"),{art,word}=parts(thing),good=answer==="yes",item=el("span","tester",picture(art,word)),place=rig(item);ctx.stage.append(place);item.setAttribute("aria-hidden","true");let asked=false;
 const guess=(says,b)=>{if(asked)return;asked=true;row.querySelectorAll("button").forEach(x=>{x.disabled=true;});b.classList.add("picked");ctx.tell("Watch…");run(place,item,good);
  setTimeout(()=>{if(!place.isConnected)return;const told="The "+word+(good?" "+yes[1]:" "+no[1])+". "+why;if(says===good)return ctx.win(told);ctx.miss("A surprise! "+told,place);ctx.foot.replaceChildren(button("Next test →",()=>ctx.win("Now you know: "+word+(good?" "+yes[1]:" "+no[1])+"."),"button primary"));},calm()?0:1500);};
 const row=el("div","guesses");for(const [says,[name],icon] of [[true,yes,yes[2]],[false,no,no[2]]]){const b=button("",()=>guess(says,b),"tile guess");b.replaceChildren(el("span","art",icon),name);b.dataset.right=says===good?"yes":"";row.append(b);}
 ctx.stage.append(row);ctx.ask(ask(word));
}};}
G.tank=testing("tank",{yes:["Floats","floats","⬆️"],no:["Sinks","sinks","⬇️"],ask:w=>"Will the "+w+" float or sink?",rig:item=>el("div","tank",el("i","sea"),item),run:(place,_,good)=>{place.classList.add("go",good?"floats":"sinks");}});
G.magnet=testing("magnet",{yes:["Sticks","sticks to the magnet","🧲"],no:["Doesn't stick","doesn't stick","✋"],ask:w=>"Will the magnet pull the "+w+"?",rig:item=>el("div","magnet",el("span","pull","🧲"),item),run:(place,_,good)=>{place.classList.add("go",good?"sticks":"stays");}});
G.circuit=testing("circuit",{yes:["Lights up","lets electricity through","💡"],no:["Stays off","doesn't let electricity through","⚫"],ask:w=>"Put the "+w+" in the gap. Will the bulb light?",
 rig:item=>el("div","circuit",svg("svg",{viewBox:"0 0 320 190","aria-hidden":"true"},svg("path",{d:"M96 150H40V44H128",class:"wire"}),svg("path",{d:"M192 44H280V150H224",class:"wire"}),svg("rect",{x:96,y:128,width:128,height:44,rx:8,fill:"#f3b43f"}),svg("rect",{x:96,y:128,width:84,height:44,rx:8,fill:"#39424e"}),svg("rect",{x:224,y:140,width:8,height:20,fill:"#8b96a3"}),svg("circle",{cx:280,cy:94,r:24,class:"glass"}),svg("path",{d:"M270 104L275 86L280 100L285 86L290 104",class:"coil"}),svg("circle",{cx:128,cy:44,r:6,class:"clip"}),svg("circle",{cx:192,cy:44,r:6,class:"clip"})),item),run:(place,_,good)=>{place.classList.add("go",good?"lit":"dark");}});

/* ----- My Body ----- the outside for younger children, the inside for older ones */
const OUT={head:[50,9],hair:[57,3.5],eyes:[45.6,12.4],ears:[37.4,13.6],nose:[50,14.6],mouth:[50,18.2],neck:[50,23.4],shoulder:[63.5,28.4],arm:[29,37],elbow:[75.2,40],hand:[20.6,52.4],tummy:[50,45],knee:[42.6,73],leg:[57.4,66],foot:[40.8,93.6]};
const IN={brain:[50,8],lungs:[42,36],heart:[53.6,38.4],liver:[42.6,48],stomach:[55.4,49.4],kidneys:[58.6,55],intestines:[50,60.4],muscles:[23.6,38],bones:[42.2,80]};
function figure(inside){
 const p=(d,fill,x={})=>svg("path",{d,fill,...x}),c=(cx,cy,r,fill)=>svg("circle",{cx,cy,r,fill}),skin="#a86b43",deep="#8f5834",limb=(d,w)=>svg("path",{d,stroke:inside?"#f3dccb":skin,"stroke-width":w,"stroke-linecap":"round","stroke-linejoin":"round",fill:"none"});
 const kid=svg("svg",{viewBox:"0 0 200 400","aria-hidden":"true"});
 if(!inside){kid.append(limb("M66 118L46 160L40 204",19),limb("M134 118L154 160L160 204",19),limb("M84 232L84 296L82 362",24),limb("M116 232L116 296L118 362",24),c(39,212,12,skin),c(161,212,12,skin),svg("rect",{x:89,y:82,width:22,height:26,fill:deep}),
   p("M62 112Q66 100 88 98H112Q134 100 138 112L132 178H68z","#ffcf5a"),p("M50 142L64 104L80 110L70 146z","#ffcf5a"),p("M150 142L136 104L120 110L130 146z","#ffcf5a"),p("M68 176H132L134 244H104L100 214L96 244H66z","#3f7fd0"),
   svg("ellipse",{cx:78,cy:374,rx:20,ry:11,fill:skin}),svg("ellipse",{cx:122,cy:374,rx:20,ry:11,fill:skin}),c(73,54,8,skin),c(127,54,8,skin),svg("ellipse",{cx:100,cy:50,rx:29,ry:35,fill:skin}),p("M70 46C66 12 86 6 100 6C114 6 134 12 130 46C124 30 116 25 100 25C84 25 76 30 70 46z","#2a1c17"),
   svg("ellipse",{cx:89,cy:50,rx:5.4,ry:6,fill:"#fff"}),svg("ellipse",{cx:111,cy:50,rx:5.4,ry:6,fill:"#fff"}),c(89.6,50.6,3,"#2a1c17"),c(110.4,50.6,3,"#2a1c17"),p("M97 58Q100 62 103 58",  "none",{stroke:deep,"stroke-width":2.4,"stroke-linecap":"round"}),p("M89 69Q100 79 111 69","#fff",{stroke:"#7c3a2a","stroke-width":2}));return kid;}
 const line=(d,stroke,w)=>svg("path",{d,stroke,"stroke-width":w,fill:"none","stroke-linecap":"round","stroke-linejoin":"round"});
 kid.append(limb("M62 124L44 172L38 218",24),limb("M138 124L156 172L162 218",24),limb("M84 246L84 306L82 376",30),limb("M116 246L116 306L118 376",30),p("M58 116Q66 102 90 100H110Q134 102 142 116L136 190Q134 236 132 254H68Q66 236 64 190z","#f3dccb"),svg("rect",{x:88,y:80,width:24,height:28,fill:"#f3dccb"}),svg("ellipse",{cx:100,cy:48,rx:33,ry:39,fill:"#f3dccb"}),
  p("M74 38C72 20 86 14 98 17C112 11 129 21 126 38C130 48 118 54 108 51C98 56 74 54 74 38z","#e79aa8"),line("M99 18C95 28 102 34 98 50M84 26Q90 32 84 40M114 24Q108 32 116 40","#c9707f",2.4),line("M100 86V120","#9fb8c9",6),
  p("M94 118C78 114 70 134 70 156C70 170 82 170 92 164z","#ef9d9a"),p("M106 118C122 114 130 134 130 156C130 170 118 170 108 164z","#ef9d9a"),p("M107 168C92 156 95 141 104 144C107 145 108 148 108 148C111 142 122 144 119 155C117 162 112 165 107 168z","#c8323f"),
  p("M70 180Q92 170 108 180Q100 200 74 204Q66 194 70 180z","#8f3b2f"),p("M108 178C128 176 128 204 108 206C98 206 98 198 106 196C112 192 106 186 108 178z","#e8a24a"),svg("ellipse",{cx:77,cy:220,rx:6.4,ry:10,fill:"#a5483c"}),svg("ellipse",{cx:123,cy:220,rx:6.4,ry:10,fill:"#a5483c"}),
  line("M84 232H116Q124 238 116 243H84Q76 248 84 254H112","#e58f7b",8),line("M84 268V304M82 314L80 372","#fff",8),line("M116 268V304M118 314L120 372","#fff",8),line("M58 132Q46 150 47 170","#d3665f",12),line("M142 132Q154 150 153 170","#d3665f",12));return kid;
}
G.body={rounds:4,ready:d=>d.body?.length,make(ctx){
 const inside=["5-6","6-7","7-8"].includes(ctx.age),spots=inside?IN:OUT,q=ctx.data.body.map(x=>x.split("|")),n=Math.min(q.length,ctx.level+2);
 if(!ctx.memory.deck||ctx.memory.deck.length<n)ctx.memory.deck=mix(q.map((_,i)=>i));
 // Names that sit close together never come up in the same turn, so the dots never crowd.
 const now=[];for(const i of [...ctx.memory.deck]){if(now.length===n)break;const [x,y]=spots[q[i][0]];if(now.every(j=>{const [u,v]=spots[q[j][0]];return Math.hypot((x-u)*.5,y-v)>(inside?6:5);})){now.push(i);ctx.memory.deck.splice(ctx.memory.deck.indexOf(i),1);}}
 const map=el("div","figure",figure(inside)),tray=zone("tray","tray names","Names"),pads={};let left=now.length;
 for(const i of now){const [name,clue]=q[i],z=zone(name,"dot","A place on the body"),[x,y]=spots[name];z.style.left=x+"%";z.style.top=y+"%";map.append(z);pads[name]=z;const p=piece(clue&&ctx.age==="7-8"?clue:name,"name"+(clue&&ctx.age==="7-8"?" clue":""),name);p.clue=clue;tray.append(p);}
 for(const p of mix([...tray.children]))tray.append(p);ctx.stage.append(el("div","body-board",map,tray));
 const home=p=>{const z=pads[p.value];z.classList.add("named");z.dataset.name=cap(p.value);p.remove();left--;};
 table(ctx.stage,{drop(p,z){if(z===tray)return;if(z.dataset.zone===p.value){const fact=cap(p.value)+(p.clue?": "+p.clue+".":"!");home(p);if(left){window.smartStartPlaySound?.("correct");ctx.tell(fact);if(ctx.little)say(p.value);}else ctx.win(fact);}
   else ctx.miss(ctx.little?"That's not the "+p.value+". Touch your own "+p.value+", then look again.":"Not there. "+(p.clue?"It "+p.clue+".":"")+" Where is it in your body?",p);},tap(p){say(p.getAttribute("aria-label"));return false;}});
 ctx.ask(ctx.age==="7-8"?"Which part does each job?":inside?"Where is each part inside your body?":"Put each name in its place.");ctx.tell("Drag a name to its dot, or tap the name and then the dot.");
 ctx.showHow(()=>{for(const p of [...tray.children])home(p);return "Look where each one is.";});
}};
})();
