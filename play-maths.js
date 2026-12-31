/* Play Studio: the maths games. Each one lets a child move real-looking things and see why an answer is right. */
(()=>{"use strict";
const {el,svg,rnd,mix,button,say,piece,zone,table,move,calm}=window.PlayKit,G=window.PlayRules=window.PlayRules||{};
const AGES=["2-3","3-4","4-5","5-6","6-7","7-8"],step=age=>AGES.indexOf(age),pick=list=>list[rnd(0,list.length-1)];
/* Keeps the last few questions of a game, so the same one doesn't come straight back. */
const fresh=(ctx,make)=>{const seen=ctx.memory.seen??=[];let x,n=0;do x=make();while(seen.includes(JSON.stringify(x))&&++n<30);seen.push(JSON.stringify(x));if(seen.length>4)seen.shift();return x;};
const s=(n,one,many=one+"s")=>n+" "+(n===1?one:many);
/* Four number tiles to choose from, always with sensible near misses. */
function numbers(ctx,answer,right,hint,low=0){
 const near=new Set([answer]);for(const d of mix([1,-1,2,-2,10,-10]).filter(d=>answer>=20||Math.abs(d)<10)){if(near.size<4&&answer+d>=low)near.add(answer+d);}for(let d=3;near.size<4;d++)near.add(answer+d);
 const row=el("div","tiles number-tiles");for(const n of [...near].sort((a,b)=>a-b)){const b=button(String(n),()=>{if(ctx.over)return;if(n===answer){b.classList.add("right");ctx.win(right);}else{b.disabled=true;ctx.miss(typeof hint==="function"?hint(n):hint,b);}},"tile");b.dataset.right=n===answer?"yes":"";row.append(b);}
 return row;
}

/* ----- Ten-Frame Counters ----- */
G.frame={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level,THINGS=[["🍎","apples","apple"],["🍓","strawberries","strawberry"],["🐞","ladybirds","ladybird"],["⭐","stars","star"],["🍪","biscuits","biscuit"]],[art,many,one]=THINGS[(ctx.turn+(ctx.memory.start??=rnd(0,4)))%THINGS.length];
 const q=fresh(ctx,()=>{
  if(a===0)return {want:rnd(1,[3,4,5][L-1])};if(a===1)return {want:rnd([2,4,6][L-1],[5,8,10][L-1])};
  if(a===2)return L===1?{want:rnd(5,10)}:{want:10,have:L===2?rnd(5,9):rnd(1,6)};
  if(L===1)return {want:rnd(11,19)};const have=rnd(L===2?7:5,9),add=rnd(11-have,Math.min(9,L===2?6:9));return {want:have+add,have,add};
 });
 const cells=a===0?5:a===3?20:10,frames=el("div","frames"),said=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"],slots=[];
 for(let f=0;f<Math.ceil(cells/10);f++){const frame=el("div","frame"+(cells===5?" five":""));for(let i=0;i<Math.min(10,cells);i++){const slot=el("span","cell");slots.push(slot);frame.append(slot);}frames.append(frame);}
 const board=zone("frame","frame-board","The frame",frames),box=zone("box","counter-box","The box of "+many),count=el("p","count");let filled=0,done=false;
 const show=()=>{count.textContent=q.add||(q.have&&a===2)?"":String(filled);};
 const put=(old=false)=>{if(filled>=cells)return;const p=piece(art,"counter"+(old?" fixed":""));p.setAttribute("aria-label",one);if(old)p.disabled=true;slots[filled].append(p);filled++;};
 for(let i=0;i<(q.have||0);i++)put(true);
 for(let i=0;i<(ctx.little?3:4);i++)box.append(piece(art,"counter"));
 const talk=()=>{show();if(ctx.little||a===3)say(said[filled]);ctx.tell("");};
 const add=()=>{if(done||filled>=cells)return;put();const last=slots[filled-1].firstElementChild;last.animate?.([{scale:".3"},{scale:"1.15"},{scale:"1"}],{duration:calm()?0:220});talk();};
 const take=()=>{if(done||filled<=(q.have||0))return;filled--;slots[filled].replaceChildren();talk();};
 ctx.stage.append(board,count,box);show();
 table(ctx.stage,{drop(p,place){const inFrame=board.contains(p);if(place.dataset.zone==="frame"&&!inFrame)add();if(place.dataset.zone==="box"&&inFrame)take();},tap(p){board.contains(p)?take():add();return true;}});
 if(q.add){ctx.ask(q.have+" + "+q.add+" = ?","Here are "+q.have+". Put in "+q.add+" more. How many altogether?");ctx.tell("Put in "+q.add+" more. Fill the ten first.");}
 else if(q.have)ctx.ask("How many more to fill the ten?","There are "+s(q.have,one,many)+". Fill the ten. How many more did you need?");
 else ctx.ask("Put "+s(q.want,one,many)+" in the frame.");
 const target=q.want,ask=()=>{
  done=true;board.querySelectorAll(".piece").forEach(p=>{p.disabled=true;});box.remove();check.remove();
  const answer=q.add?q.want:10-q.have;ctx.showHow(()=>q.add?q.have+" and "+q.add+" make "+q.want+": a full ten and "+(q.want-10)+" more.":q.have+" and "+answer+" make 10.");
  ctx.ask(q.add?q.have+" + "+q.add+" = ?":q.have+" and how many more make 10?");ctx.stage.append(numbers(ctx,answer,q.add?q.have+" and "+q.add+" make "+q.want+". That is ten and "+(q.want-10)+" more.":q.have+" and "+answer+" make 10.",q.add?"Look: one full ten. Now count on from ten.":"Count only the ones you put in.",1));
 };
 const check=ctx.check(()=>{if(filled===target){if(q.have)return ask();const tens=target>10?" One full ten and "+(target-10)+" more.":target===10?" The ten is full.":target>5&&cells>5?" That is five and "+(target-5)+" more.":"";count.textContent=String(target);return ctx.win(s(target,one,many)+"."+tens);}
  ctx.miss(q.add?(filled<target?"Not all in yet. Count the ones you added.":"That's too many. Tap one to take it out."):filled<target?"You have "+filled+". You need some more.":"You have "+filled+". That's too many. Tap one to take it out.",board);});
 ctx.showHow(()=>{while(filled<target)put();while(filled>target){filled--;slots[filled].replaceChildren();}show();if(q.have){ask();return;}return "Count with me. "+s(target,one,many)+".";});
}};

/* ----- Golden Bead Bank: place value, and swapping ten for one ----- */
G.bank={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level,big=a===5;
 const q=fresh(ctx,()=>{
  if(a===3)return {want:L===1?rnd(11,19):L===2?rnd(20,49):rnd(30,99)};
  if(a===4){if(L===1)return {want:rnd(21,99)};const x=rnd(15,L===2?48:68),y=L===2?rnd(10-x%10||1,9):rnd(12,29);return x%10?{have:x,add:y,want:x+y}:{have:x+7,add:y,want:x+7+y};}
  if(L===1)return {want:rnd(101,399)};if(L===2){const x=rnd(125,289),y=rnd(15,68);return {have:x,add:y,want:x+y};}const x=rnd(4,9)*10+rnd(1,4),y=rnd(5,9)+rnd(0,2)*10;return {have:x,take:y,want:x-y};
 });
 const KINDS=big?[["hundred",100,"Hundreds"],["ten",10,"Tens"],["one",1,"Ones"]]:[["ten",10,"Tens"],["one",1,"Ones"]],n={hundred:0,ten:0,one:0},mats={},heads={},LIMIT={hundred:9,ten:19,one:19};
 const mat=el("div","bank-mat"+(big?" three":"")),shelf=zone("bank","bank-shelf","The bank"),swap=el("div","swaps"),bead=(kind,cls="")=>{const p=piece("","bead bead-"+kind+" "+cls,kind);p.setAttribute("aria-label",kind==="one"?"one bead":kind==="ten"?"a bar of ten":"a square of one hundred");p.append(el("i"));return p;};
 for(const [kind,,name] of KINDS){heads[kind]=el("b","","0");mats[kind]=zone(kind,"bank-col col-"+kind,name);mat.append(el("div","bank-side",el("div","bank-head",el("span","",name),heads[kind]),mats[kind]));shelf.append(el("div","shelf-item",bead(kind),el("small","",kind==="one"?"1":kind==="ten"?"10":"100")));}
 const total=()=>n.hundred*100+n.ten*10+n.one;
 function draw(){
  for(const [kind] of KINDS){while(mats[kind].children.length<n[kind])mats[kind].append(bead(kind));while(mats[kind].children.length>n[kind])mats[kind].lastElementChild.remove();heads[kind].textContent=n[kind];mats[kind].classList.toggle("full",n[kind]>9);mats[kind].classList.toggle("packed",n[kind]>10);}
  const offers=[];
  if(n.one>=10)offers.push(["Swap 10 beads for a ten-bar",()=>{n.one-=10;n.ten++;}]);if(big&&n.ten>=10)offers.push(["Swap 10 bars for a hundred",()=>{n.ten-=10;n.hundred++;}]);
  if(q.take&&n.ten&&n.one<10)offers.push(["Open a ten-bar into 10 beads",()=>{n.ten--;n.one+=10;}]);
  swap.replaceChildren(...offers.map(([text,run])=>button("🔄 "+text,()=>{run();draw();window.smartStartPlaySound?.("correct");ctx.tell("Same amount, different pieces.");},"button swap")));
 }
 const add=kind=>{if(n[kind]>=LIMIT[kind])return ctx.tell("That column is full. Swap ten of them first.");n[kind]++;draw();ctx.tell("");},take=kind=>{if(n[kind]){n[kind]--;draw();ctx.tell("");}};
 if(q.have){n.hundred=big?Math.floor(q.have/100):0;n.ten=Math.floor(q.have/10)%10;n.one=q.have%10;}
 ctx.stage.append(mat,swap,shelf);draw();
 table(ctx.stage,{drop(p,place){const inBank=shelf.contains(p),home=place.dataset.zone==="bank";if(inBank&&!home)add(p.value);if(!inBank&&home)take(p.value);},tap(p){shelf.contains(p)?add(p.value):take(p.value);return true;}});
 ctx.ask(q.add?q.have+" + "+q.add+" = ?":q.take?q.have+" − "+q.take+" = ?":"Build "+q.want+".",q.add?"Here is "+q.have+". Put in "+q.add+" more. Swap when you have ten.":q.take?"Here is "+q.have+". Take away "+q.take+". Open a ten bar if you need more beads.":"Build "+q.want+".");
 if(q.add)ctx.tell("Here is "+q.have+". Put in "+q.add+" more.");if(q.take)ctx.tell("Here is "+q.have+". Take "+q.take+" back to the bank.");
 const words=v=>[Math.floor(v/100)&&s(Math.floor(v/100),"hundred"),Math.floor(v/10)%10&&s(Math.floor(v/10)%10,"ten"),v%10&&s(v%10,"one")].filter(Boolean).join(", ").replace(/, ([^,]*)$/," and $1");
 ctx.check(()=>{const v=total();if(v===q.want){if(n.one>9||n.ten>9)return ctx.miss("The amount is right. Now swap ten of them to make it easy to read.",swap);return ctx.win((q.add?q.have+" + "+q.add+" = "+q.want+". ":q.take?q.have+" − "+q.take+" = "+q.want+". ":"")+q.want+" is "+words(q.want)+".");}
  ctx.miss("Your beads make "+v+". "+(q.add||q.take?(v<q.want?"That's too few.":"That's too many.")+" Start from "+q.have+" and go one step at a time.":"Look at the tens first, then the ones."),mat);});
 ctx.showHow(()=>{n.hundred=big?Math.floor(q.want/100):0;n.ten=big?Math.floor(q.want/10)%10:Math.floor(q.want/10);n.one=q.want%10;draw();return "Look: "+q.want+" is "+words(q.want)+".";});
}};

/* ----- Balance Scale: equal means "the same on both sides" ----- */
G.balance={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level;
 const q=fresh(ctx,()=>{
  if(a===1)return {left:rnd(1,[3,4,5][L-1]),text:"",free:true};
  if(a===2){const t=rnd(L===1?3:5,L===3?10:L===2?8:5),h=rnd(1,t-1);return {left:t,have:h,free:true};}
  if(a===3){const t=rnd([6,9,12][L-1],[10,14,20][L-1]),h=rnd(2,t-2);return {left:t,have:h};}
  if(a===4){const x=rnd(3,9),y=rnd(4,9),t=x+y;let h;do h=rnd(2,t-2);while(h===x||h===y);return L===3?{left:t+10,text:(x+10)+" + "+y,have:h+5}:{left:t,text:x+" + "+y,have:h};}
  if(L===1){const x=pick([2,5,10]),y=rnd(2,6);return {left:x*y,text:x+" × "+y,have:rnd(1,x*y-1)};}
  const pairs=[[3,4,2,6],[4,3,6,2],[2,6,4,3],[2,8,4,4],[3,6,2,9],[4,5,2,10],[5,4,10,2],[6,2,3,4],[2,10,5,4],[3,8,4,6],[4,6,3,8],[5,6,3,10]];const [x,y,u,v]=pick(pairs);return L===2?{left:x*y,text:x+" × "+y,times:u,want:v}:pick([{left:x*y,text:x+" × "+y,times:u,want:v},(()=>{const t=rnd(6,20)*2;return {left:t/2,text:"half of "+t,have:rnd(2,t/2-2)};})()]);
 });
 const want=q.want??q.left-(q.have||0),beam=el("i","beam"),pan=(side,...kids)=>el("div","pan-hang "+side,el("i","rope"),kids[0]),scale=el("div","scale"),count=el("div","weights");
 const block=(text,cls="")=>el("span","weight "+cls,text),left=el("div","pan"),right=zone("pan","pan","The right side of the scale"),shelf=zone("shelf","shelf","Weights");let added=0,placed=null;
 const cubes=(node,n,cls)=>{for(let i=0;i<n;i++)node.append(el("i","cube "+cls));};
 if(q.free){cubes(left,q.left,"blue");cubes(right,q.have||0,"blue");}else{left.append(block(q.text||String(q.left),"blue"));if(q.have)right.append(block(String(q.have),"blue"));if(q.times)right.append(block(q.times+" ×","blue"));}
 scale.append(el("div","post"),beam,pan("left",left),pan("right",right));
 const now=()=>q.free?(q.have||0)+added:q.times?(placed?q.times*Number(placed.value):0):(q.have||0)+(placed?Number(placed.value):0);
 const tilt=()=>{const d=Math.max(-1,Math.min(1,(now()-q.left)/Math.max(3,q.left*.35)));scale.style.setProperty("--tilt",String(d?Math.sign(d)*Math.max(.3,Math.abs(d)):0));};
 ctx.stage.append(scale,shelf);tilt();
 const why=()=>q.free?(q.have?q.have+" and "+want+" make "+q.left+". Both sides are the same.":"There are "+q.left+" on each side. They are equal."):(q.text||q.left)+" is the same as "+(q.times?q.times+" × "+want:q.have+" + "+want)+(q.text?". Both make "+q.left+".":".");
 if(q.free){
  const refill=()=>{shelf.replaceChildren(...Array.from({length:4},()=>{const p=piece("","cube-piece","cube");p.setAttribute("aria-label","one cube");p.append(el("i","cube gold"));return p;}));};refill();
  const add=()=>{if(now()>=14)return;const p=piece("","cube-piece","cube");p.setAttribute("aria-label","one cube");p.append(el("i","cube gold"));right.append(p);added++;tilt();look();},take=p=>{p.remove();added--;tilt();look();};
  // The scale itself shows whether it is right, so nobody has to press anything.
  let settle;const look=()=>{clearTimeout(settle);ctx.tell("");if(now()===q.left)settle=setTimeout(()=>{if(now()===q.left)ctx.win(why());},ctx.little?700:900);else if(now()>q.left)settle=setTimeout(()=>ctx.miss("The right side is too heavy now. Take one off.",right),600);};
  table(ctx.stage,{drop(p,place){const on=right.contains(p);if(place===right&&!on)add();if(place===shelf&&on)take(p);},tap(p){right.contains(p)?take(p):add();return true;}});
  ctx.showHow(()=>{while(now()>q.left){right.lastElementChild.remove();added--;}while(now()<q.left){right.append(el("i","cube gold"));added++;}tilt();return why();});
  ctx.ask(q.have?"How many more make both sides the same?":"Make both sides the same.",q.have?"One side has "+q.left+". The other side has "+q.have+". Add cubes until both sides are the same.":"Add cubes until both sides are the same.");
 }else{
  const tiles=new Set([want]);for(const d of mix([1,-1,2,-2,3,10]))if(tiles.size<4&&want+d>0)tiles.add(want+d);
  for(const n of [...tiles].sort((x,y)=>x-y))shelf.append(piece(String(n),"weight gold",String(n)));
  const off=()=>{if(placed){const p=placed;placed=null;move(p,()=>shelf.append(p));}};
  const on=p=>{if(placed===p)return;off();right.append(p);placed=p;tilt();if(now()===q.left)setTimeout(()=>ctx.win(why()),calm()?0:450);else setTimeout(()=>{if(placed===p)ctx.miss(now()>q.left?"Too heavy: that side makes "+now()+". Try a smaller number.":"Too light: that side makes "+now()+". Try a bigger number.",p);},calm()?0:450);};
  table(ctx.stage,{drop(p,place){if(place===right)on(p);if(place===shelf&&placed===p){off();tilt();}},tap(p,clear){clear();if(placed===p){off();tilt();}else move(p,()=>on(p));return true;}});
  ctx.showHow(()=>{const p=[...ctx.stage.querySelectorAll(".piece")].find(x=>Number(x.value)===want);off();right.append(p);placed=p;tilt();return why();});
  ctx.ask("Which weight makes it balance?",(q.text||q.left)+" on one side. "+(q.times?q.times+" times something":q.have+" and something")+" on the other. Which weight makes it balance?");
 }
}};

/* ----- Frog Jumps: a number line you can guess on, then watch ----- */
G.jump={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level;
 const q=fresh(ctx,()=>{
  if(a===1){const f=rnd(0,4),n=rnd(1,L+1);return {from:f,n,by:1,low:0,high:10};}
  if(a===2){const back=L>1&&Math.random()<.5,n=rnd(2,L+2),f=back?rnd(n,10):rnd(0,10-n);return {from:f,n:back?-n:n,by:1,low:0,high:10};}
  if(a===3){const back=L>1&&Math.random()<.5,n=rnd(3,L+4),f=back?rnd(10,20):rnd(4,20-n),low=Math.max(0,Math.min(10,back?f-n-2:f-2));return {from:f,n:back?-n:n,by:1,low,high:low+10};}
  if(a===4){const by=pick(L===1?[10,2]:[2,5,10]),start=L===3?pick([0,1,2,3]):0,n=rnd(3,6),back=L>1&&Math.random()<.4,f=start*by+(back?n*by:0);return {from:f,n:back?-n:n,by,low:0,high:by*10};}
  const by=pick(L===1?[2,5,10]:L===2?[3,4,5]:[3,4,6,8]),n=rnd(3,L===1?6:9),back=L>1&&Math.random()<.4;return {from:back?n*by:0,n:back?-n:n,by,low:0,high:by*10};
 });
 const end=q.from+q.n*q.by,jumps=Math.abs(q.n),ticks=(q.high-q.low)/q.by,line=el("div","line"),frog=el("span","frog","🐸"),flag=el("span","flag","🚩"),arcs=svg("svg",{viewBox:"0 0 100 30",preserveAspectRatio:"none","aria-hidden":"true",class:"arcs"}),at=v=>(v-q.low)/(q.high-q.low)*100;
 let guess=null,moving=false;const marks=[],hide=a>=4&&L===3;
 for(let i=0;i<=ticks;i++){const v=q.low+i*q.by,shown=!hide||i===0||i===ticks||v===q.from,t=button("",()=>aim(v),"tick");t.append(el("i"),el("b","",shown?String(v):"·"));t.setAttribute("aria-label",shown?String(v):"mark "+i);t.style.setProperty("--x",at(v)+"%");t.dataset.v=v;marks.push(t);line.append(t);}
 const set=(node,v)=>node.style.setProperty("--x",at(v)+"%");set(frog,q.from);flag.hidden=true;for(const n of [frog,flag])n.setAttribute("aria-hidden","true");line.prepend(arcs,frog,flag);
 function aim(v){if(moving||ctx.over)return;guess=v;flag.hidden=false;set(flag,v);marks.forEach(t=>t.classList.toggle("aim",Number(t.dataset.v)===v));go.disabled=false;ctx.tell("");}
 // The flag also follows a finger along the line.
 let dragging=false;const slide=e=>{const r=line.getBoundingClientRect(),i=Math.max(0,Math.min(ticks,Math.round((e.clientX-r.left)/r.width*ticks)));aim(q.low+i*q.by);};
 line.addEventListener("pointerdown",e=>{dragging=true;slide(e);});line.addEventListener("pointermove",e=>{if(dragging)slide(e);});for(const x of ["pointerup","pointercancel","pointerleave"])line.addEventListener(x,()=>{dragging=false;});
 ctx.stage.append(line);
 const unit=q.by===1?"":" of "+q.by,way=q.n<0?" back":" forward",text="The frog is on "+q.from+". He takes "+s(jumps,"jump")+unit+way+".";
 ctx.ask(text+" Where will he land?");ctx.tell("Tap the number where you think he will land.");
 const sum=()=>q.by===1?q.from+(q.n<0?" − ":" + ")+jumps+" = "+end:q.from?q.from+(q.n<0?" − ":" + ")+jumps+" × "+q.by+" = "+end:jumps+" × "+q.by+" = "+end;
 async function hop(){moving=true;go.disabled=true;arcs.replaceChildren();const wait=ms=>new Promise(r=>setTimeout(r,calm()?0:ms));set(frog,q.from);await wait(200);
  for(let i=1;i<=jumps;i++){const from=q.from+(i-1)*Math.sign(q.n)*q.by,to=from+Math.sign(q.n)*q.by,x=at(from),y=at(to);arcs.append(svg("path",{d:`M${x} 29Q${(x+y)/2} -8 ${y} 29`,"vector-effect":"non-scaling-stroke"}));if(!calm())frog.animate?.([{translate:"0 0"},{translate:"0 -30px"},{translate:"0 0"}],{duration:330,easing:"ease-out"});set(frog,to);if(ctx.little||jumps<7)say(String(i));await wait(430);if(!line.isConnected)return;}
  moving=false;marks.forEach(t=>{if(Number(t.dataset.v)===end)t.querySelector("b").textContent=String(end);});
 }
 const go=ctx.check(async()=>{if(guess===null||moving)return;await hop();if(!line.isConnected)return;if(guess===end)return ctx.win("He landed on "+end+". "+sum()+".");
  ctx.miss("You guessed "+guess+", but he landed on "+end+". Count each jump, not the number he starts on.",flag);
  // He has shown this answer, so a new jump tests the idea instead of the memory.
  const again=button("Try another jump",()=>{ctx.stage.replaceChildren();ctx.foot.replaceChildren();G.jump.make(ctx);},"button primary");go.remove();ctx.foot.replaceChildren(again);},"Jump! 🐸");go.disabled=true;
}};

/* ----- Fair Shares ----- */
G.share={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level,FOOD=[["🍪","biscuits","biscuit"],["🍌","bananas","banana"],["🍓","strawberries","strawberry"],["🍊","oranges","orange"],["🥕","carrots","carrot"]],[art,many,one]=FOOD[(ctx.turn+(ctx.memory.start??=rnd(0,4)))%5],WHO=["🐻","🐰","🐱","🐶","🐵"];
 const q=fresh(ctx,()=>{
  if(a===0){const k=rnd(2,L+1);return {k,each:1,left:0};}if(a===1)return {k:2,each:rnd(1,L+1),left:0};if(a===2)return {k:rnd(2,L===1?2:3),each:rnd(2,L+2),left:0};
  if(a===3)return {k:rnd(2,L+2),each:rnd(2,L===3?3:4),left:0};if(a===4)return {k:pick([2,3,4,5]),each:rnd(3,L===1?3:4),left:0};const k=rnd(2,L===1?3:5);return {k,each:rnd(2,L===3?3:4),left:rnd(L===1?0:1,k-1)};
 });
 const total=q.k*q.each+q.left,plates=el("div","plates p"+q.k),pile=zone("pile","pile","The plate of "+many),spots=[];let done=false;
 for(let i=0;i<total;i++){const p=piece(art,"food");p.setAttribute("aria-label",one);pile.append(p);}
 for(let i=0;i<q.k;i++){const z=zone("p"+i,"plate","Friend "+(i+1));spots.push(z);const box=el("div","friend",el("span","face",WHO[i]),z);box.querySelector(".face").setAttribute("aria-hidden","true");plates.append(box);
  // A tap on a plate gives it one from the middle, which is how children really share.
  z.addEventListener("click",e=>{if(done||ctx.over||e.target.closest(".piece")||ctx.stage.classList.contains("picking"))return;const p=pile.querySelector(".piece");if(p)move(p,()=>z.append(p));});}
 ctx.stage.append(pile,plates);
 table(ctx.stage,{drop(p,place){if(!done)place.append(p);},tap(p,clear){if(done)return true;if(!pile.contains(p)){clear();move(p,()=>pile.append(p));return true;}return false;}});
 
 ctx.ask(a===0?"Give each friend one "+one+".":"Share "+s(total,one,many)+" between "+q.k+" friends, so they all have the same."+(a===5?" Some may be left over.":""),a===0?"Give each friend one "+one+".":"Share the "+many+" so that every friend has the same.");ctx.tell("Drag one to each friend, or tap a plate.");
 const line=()=>total+" shared between "+q.k+" is "+q.each+" each"+(q.left?", with "+q.left+" left over":"")+".";
 const check=ctx.check(()=>{
  const got=spots.map(z=>z.children.length),rest=pile.children.length,most=Math.max(...got),least=Math.min(...got);
  if(most!==least)return ctx.miss("Not the same yet. One friend has "+most+" and one has "+least+".",spots[got.indexOf(least)]);
  if(rest>=q.k||!most)return ctx.miss(most?"They all have the same, but there are enough left to go round again.":"Nobody has any yet. Give them one each.",pile);
  if(a<3)return ctx.win(a===0?"One each. Everybody has one.":"Everybody has "+q.each+". That's fair!");
  done=true;ctx.stage.querySelectorAll(".piece").forEach(p=>{p.disabled=true;});check.remove();
  ctx.ask(q.left?"How many are left over?":total+" ÷ "+q.k+" = ?",q.left?"How many are left over?":"How many did each friend get?");ctx.showHow(()=>line());
  ctx.stage.append(numbers(ctx,q.left||q.each,line()+(q.left?"":" "+total+" ÷ "+q.k+" = "+q.each+"."),q.left?"Look in the middle. How many could not be shared?":"Count what is on one plate."));
 });
 ctx.showHow(()=>{if(done)return line();const all=[...ctx.stage.querySelectorAll(".piece")];all.forEach((p,i)=>i<q.k*q.each?spots[i%q.k].append(p):pile.append(p));if(a===0)return "One for you, one for you. Everybody has one.";return "One for each friend, then round again. "+line();});
}};

/* ----- Bead Patterns ----- */
G.pattern={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level,LOOK=[["red","circle"],["blue","square"],["gold","star"],["green","triangle"]];
 const q=fresh(ctx,()=>{
  if(a<4){const rules=[["AB","AB","ABB"],["AB","ABB","AAB"],["ABB","AAB","ABC"],["AABB","ABC","ABAC"]][a],rule=rules[L-1],looks=mix(LOOK).slice(0,3);return {rule,looks,shown:Math.max(4,rule.length*2),gaps:a===0?[1,2,2][L-1]:3};}
  const by=a===4?pick([2,5,10,3]):pick(L===1?[3,4]:[4,6,25,50]),down=L===3||(a===5&&L===2&&Math.random()<.5),start=down?by*9+(a===4&&by>2?0:rnd(0,1)*by):rnd(0,a===4?3:2)*(L===1?by:1)+by;
  if(a===5&&L===3)return {doubles:pick([1,2,3,5]),shown:4,gaps:2};return {by:down?-by:by,start,shown:4,gaps:3};
 });
 const bead=([colour,form],cls="",v)=>{const p=piece("","pbead c-"+colour+" f-"+form+" "+cls,v);p.setAttribute("aria-label",colour+" "+form);p.append(el("i"));return p;},string=el("div","string"),shelf=zone("shelf","shelf","Beads"),n=q.shown+q.gaps,numbersToo=!q.rule;
 const seq=Array.from({length:n},(_,i)=>q.rule?q.looks["ABC".indexOf(q.rule[i%q.rule.length])]:q.doubles?q.doubles*2**i:q.start+q.by*i),name=v=>numbersToo?String(v):v.join(" "),num=(v,cls="")=>piece(String(v),"nbead "+cls,String(v)),spots=[];
 seq.forEach((v,i)=>{if(i<q.shown){const p=numbersToo?num(v):bead(v);p.disabled=true;p.classList.add("fixed");string.append(p);}else{const z=zone("g"+i,"gap","Gap "+(i-q.shown+1));z.answer=name(v);spots.push(z);string.append(z);}});
 if(numbersToo){const need=seq.slice(q.shown),wrong=new Set();for(const v of need)for(const d of [1,-1,2,Math.abs(q.by||v/2)])if(wrong.size<3&&v+d>0&&!seq.includes(v+d))wrong.add(v+d);for(const v of mix([...need,...wrong]))shelf.append(num(v));}
 else for(const look of mix(q.looks.slice(0,Math.max(new Set(q.rule).size,a?3:2)))){const p=bead(look,"",look.join(" "));p.look=look;shelf.append(p);}
 ctx.stage.append(string,shelf);
 const rule=()=>q.rule?"The part that repeats is "+[...q.rule].map(c=>q.looks["ABC".indexOf(c)][0]).join(", ")+".":q.doubles?"Each number is double the one before.":"Each number is "+Math.abs(q.by)+(q.by<0?" less":" more")+" than the one before.";
 const fill=(p,place)=>{
  if(place===shelf){if(numbersToo&&!shelf.contains(p))shelf.append(p);else if(!shelf.contains(p))p.remove();return;}
  const from=p.closest(".gap"),old=place.firstElementChild;let q2=p;
  if(!numbersToo&&!from){q2=bead(p.look,"",p.value);q2.look=p.look;}
  if(old){if(numbersToo)(from||shelf).append(old);else old.remove();}
  place.append(q2);ctx.tell("");
  if(spots.every(z=>z.firstElementChild))setTimeout(look,calm()?0:260);
 };
 function look(){if(ctx.over||!spots.every(z=>z.firstElementChild))return;const wrong=spots.filter(z=>z.firstElementChild.value!==z.answer);if(!wrong.length)return ctx.win(rule());
  ctx.miss(q.rule?"Say the pattern aloud from the start. What comes next?":"Find the jump from one number to the next. Is it the same each time?",string);for(const z of wrong){const p=z.firstElementChild;if(numbersToo)move(p,()=>shelf.append(p));else p.remove();}}
 table(ctx.stage,{drop:fill,tap(p,clear){const spot=spots.find(z=>!z.firstElementChild);clear();if(shelf.contains(p)){if(spot){if(numbersToo)move(p,()=>fill(p,spot));else fill(p,spot);}}else move(p,()=>fill(p,shelf));return true;}});
 ctx.ask(numbersToo?"What comes next? Find the rule.":"Carry on the pattern.",numbersToo?"What comes next? "+seq.slice(0,q.shown).join(", "):"Carry on the pattern. "+seq.slice(0,q.shown).map(x=>x[0]).join(", ")+". What comes next?");
 ctx.showHow(()=>{spots.forEach((z,i)=>{const v=seq[q.shown+i];z.replaceChildren(numbersToo?num(v):bead(v));});return rule();});
}};

/* ----- Shape Holes ----- */
const SHAPES={circle:{sides:0,say:"round, with no straight sides",d:"M50 6a44 44 0 1 0 .01 0z"},square:{sides:4,say:"4 equal sides and 4 square corners",d:"M12 12H88V88H12z"},triangle:{sides:3,say:"3 straight sides",d:"M50 9L93 86H7z"},rectangle:{sides:4,say:"2 long sides and 2 short sides",d:"M5 27H95V73H5z"},star:{sides:10,say:"5 points",d:"M50 4L62 36L96 37L69 58L79 91L50 71L21 91L31 58L4 37L38 36z"},heart:{sides:0,say:"2 round tops and 1 point",d:"M50 90C10 60 5 42 7 30C10 10 38 6 50 28C62 6 90 10 93 30C95 42 90 60 50 90z"},oval:{sides:0,say:"round, but longer one way",d:"M50 22a45 28 0 1 0 .01 0z"},pentagon:{sides:5,say:"5 straight sides",d:"M50 6L95 39L78 91H22L5 39z"},hexagon:{sides:6,say:"6 straight sides",d:"M27 10H73L96 50L73 90H27L4 50z"},diamond:{sides:4,say:"4 equal sides, but no square corners",d:"M50 3L80 50L50 97L20 50z"}};
G.shapes={rounds:5,make(ctx){
 const a=step(ctx.age),L=ctx.level,sets=[["circle","square","triangle","star","heart"],["circle","square","triangle","rectangle","star","oval"],["triangle","rectangle","pentagon","hexagon","oval","diamond","square"]],names=fresh(ctx,()=>mix(sets[a]).slice(0,Math.min(5,a+2+(L>1?1:0)+(a===2?1:0)))),COLOURS=["red","blue","gold","green","plum"],turns=a===0?[0,0,0]:a===1?[0,20,-20]:[25,-30,55,180,-15];
 const art=(name,cls="")=>svg("svg",{viewBox:"0 0 100 100","aria-hidden":"true",class:cls},svg("path",{d:SHAPES[name].d})),board=el("div","holes n"+names.length),tray=zone("tray","shape-tray","Shapes");
 for(const name of mix(names)){const z=zone(name,"hole","A hole shaped like a "+name,art(name));board.append(z);}
 mix(names).forEach((name,i)=>{const p=piece("","shape s-"+COLOURS[i%5],name);p.setAttribute("aria-label",name);const pic=art(name),spin=L>1||a>1?turns[i%turns.length]:0;pic.style.rotate=(["circle"].includes(name)?0:spin)+"deg";p.append(pic);tray.append(p);});
 ctx.stage.append(board,tray);let left=names.length;
 const fit=(p,z)=>{p.querySelector("svg").style.rotate="0deg";p.classList.add("home");z.append(p);p.disabled=true;left--;};
 table(ctx.stage,{drop(p,z){if(z===tray||z.querySelector(".piece"))return;if(z.dataset.zone===p.value){fit(p,z);const name=p.value,fact=name[0].toUpperCase()+name.slice(1)+": "+SHAPES[name].say+".";if(left){ctx.tell(fact);window.smartStartPlaySound?.("correct");if(ctx.little)say(fact);}else ctx.win(fact+" Turning a shape doesn't change its name.");}
  else ctx.miss("This one is a "+p.value+": "+SHAPES[p.value].say+". Look for the same.",p);}});
 ctx.ask("Put each shape in its hole.");ctx.showHow(()=>{for(const p of [...tray.children])fit(p,board.querySelector(`[data-zone="${p.value}"]`));return "Look at the sides and corners of each one.";});
}};

/* ----- Set the Clock: the long hand moves the short one, as on a real clock ----- */
const timeWords=t=>{const h=Math.floor(t/60)%12||12,m=t%60,next=h%12+1;return m===0?h+" o'clock":m===30?"half past "+h:m===15?"quarter past "+h:m===45?"quarter to "+next:m<30?m+" minutes past "+h:60-m+" minutes to "+next;};
const digital=t=>(Math.floor(t/60)%12||12)+":"+String(t%60).padStart(2,"0");
G.clock={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level,by=a===3?30:a===4?15:5;
 const q=fresh(ctx,()=>{const h=rnd(1,12)*60;if(a===3)return {t:h+(L===1?0:pick([0,30,30]))};if(a===4)return {t:h+pick(L===1?[0,30]:[15,30,45])};if(L===3){const from=h+rnd(0,8)*5,add=pick([15,20,25,30,40]);return {t:from+add,from,add};}return {t:h+(L===1?rnd(1,6)*5:rnd(1,11)*5)};});
 let now=(rnd(1,12)*60)%720;if(now===q.t%720)now=(now+180)%720;if(q.from)now=q.from%720;const face=svg("svg",{viewBox:"-110 -110 220 220",class:"clock",role:"img"});
 face.append(svg("circle",{r:104,class:"rim"}));for(let i=0;i<60;i++){const r=i*Math.PI/30;face.append(svg("line",{x1:Math.sin(r)*(i%5?94:90),y1:-Math.cos(r)*(i%5?94:90),x2:Math.sin(r)*99,y2:-Math.cos(r)*99,class:i%5?"min":"five"}));}
 for(let i=1;i<=12;i++){const r=i*Math.PI/6,t=svg("text",{x:Math.sin(r)*76,y:-Math.cos(r)*76,"text-anchor":"middle","dominant-baseline":"central"});t.textContent=i;face.append(t);}
 const hour=svg("g",{class:"hour"},svg("line",{x1:0,y1:10,x2:0,y2:-38}),svg("circle",{cx:0,cy:-30,r:16,class:"grip"})),minute=svg("g",{class:"minute"},svg("line",{x1:0,y1:14,x2:0,y2:-60}),svg("circle",{cx:0,cy:-52,r:16,class:"grip"}));face.append(hour,minute,svg("circle",{r:7,class:"pin"}));
 const draw=()=>{hour.setAttribute("transform","rotate("+now/2+")");minute.setAttribute("transform","rotate("+now%60*6+")");face.setAttribute("aria-label","The clock shows "+timeWords(now));};
 const shift=d=>{if(ctx.over)return;now=(now+d+1440)%720;draw();ctx.tell("");};
 let hold=null;const angle=e=>{const r=face.getBoundingClientRect();return (Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI+360)%360;};
 face.addEventListener("pointerdown",e=>{if(ctx.over)return;const g=angle(e),gap=(x,y)=>Math.min(Math.abs(x-y),360-Math.abs(x-y)),r=face.getBoundingClientRect(),far=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/(r.width/2),m=gap(g,now%60*6),h=gap(g,now/2);hold=Math.abs(m-h)<14?(far<.48?"h":"m"):m<h?"m":"h";try{face.setPointerCapture(e.pointerId);}catch{/* gone */}});
 face.addEventListener("pointermove",e=>{if(!hold||ctx.over)return;const g=angle(e);if(hold==="m"){const m=Math.round(g/6/by)*by%60;let d=m-now%60;if(d>30)d-=60;if(d<-30)d+=60;if(d)shift(d);}else{const h=Math.round((g*2-now%60)/60)*60+now%60,next=(h+720)%720;if(next!==now){now=next;draw();ctx.tell("");}}});
 for(const x of ["pointerup","pointercancel"])face.addEventListener(x,()=>{hold=null;});
 const controls=el("div","clock-buttons",el("div","",el("small","","Hour"),button("−",()=>shift(-60),"tile"),button("+",()=>shift(60),"tile")),by<60?el("div","",el("small","","Minutes"),button("−",()=>shift(-by),"tile"),button("+",()=>shift(by),"tile")):null);
 [["1 hour back","1 hour on"],[by+" minutes back",by+" minutes on"]].forEach((pair,i)=>controls.children[i]?.querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-label",pair[j])));
 draw();ctx.stage.append(face,controls);const words=timeWords(q.t);
 ctx.ask(q.from?"Reading starts at "+digital(q.from)+" and lasts "+q.add+" minutes. Show when it ends.":"Set the clock to "+(a===5&&L===2?digital(q.t):words)+".",q.from?"Reading starts at "+timeWords(q.from)+" and lasts "+q.add+" minutes. Show when it ends.":"Set the clock to "+words+".");ctx.tell("Turn the hands, or use the buttons.");
 const why=()=>(q.t%60===0?"The long hand points straight up at 12, and the short hand points at "+(q.t/60%12||12)+".":q.t%60===30?"The long hand is halfway round, so the short hand is halfway to the next hour.":"The long hand is on "+q.t%60/5+", and that is "+q.t%60+" minutes.")+(a===5?" That's "+digital(q.t)+".":"");
 ctx.check(()=>now===q.t%720?ctx.win((q.from?q.add+" minutes later is "+words+". ":"That's "+words+". ")+why()):ctx.miss("Your clock shows "+timeWords(now)+". "+(now%60===q.t%60?"The minutes are right. Now fix the hour.":"Start with the long hand: it shows the minutes."),face));
 ctx.showHow(()=>{now=q.t%720;draw();return "This is "+words+". "+why();});
}};

/* ----- Market Stall: naira notes ----- */
G.shop={rounds:6,make(ctx){
 const a=step(ctx.age),L=ctx.level,GOODS=["🍌 a banana","🥭 a mango","✏️ a pencil","🍞 some bread","🥚 an egg","🍍 a pineapple","🧃 a drink","📕 a storybook","⚽ a ball","🪁 a kite"],thing=GOODS[(ctx.turn+(ctx.memory.start??=rnd(0,9)))%10];
 const q=fresh(ctx,()=>{if(a===3)return {price:rnd(2,[5,8,12][L-1])*5,notes:L===1?[5,10]:[5,10,20]};if(a===4)return {price:rnd(L===1?3:6,L===3?40:18)*10,notes:L===1?[10,20,50]:[10,20,50,100]};if(L===1)return {price:rnd(12,60)*10,notes:[10,20,50,100,200]};const give=pick(L===2?[200,500]:[500,1000]),price=rnd(3,give/10-3)*10;return {price,give,notes:[10,20,50,100,200].concat(give===1000?[500]:[])};});
 const want=q.give?q.give-q.price:q.price,till=zone("till","till","The counter"),purse=zone("purse","purse","Notes"),sum=el("p","count"),[art,...name]=thing.split(" "),clear=a===3||L===1,note=v=>{const p=piece("₦"+v,"naira n"+v,String(v));p.setAttribute("aria-label",v+" naira");return p;};
 const total=()=>[...till.querySelectorAll(".piece")].reduce((t,p)=>t+Number(p.value),0),show=()=>{sum.textContent=clear?"₦"+total():"";};
 ctx.stage.append(el("div","stall",el("span","goods",art),el("b","price","₦"+q.price),...(q.give?[el("span","paid","The buyer gave ₦"+q.give)]:[])),till,sum,purse);ctx.stage.querySelector(".goods").setAttribute("aria-hidden","true");for(const v of q.notes)purse.append(note(v));show();
 const add=v=>{if(till.children.length>=14)return ctx.tell("That's a lot of notes. Try some bigger ones.");till.append(note(v));show();ctx.tell("");},take=p=>{p.remove();show();ctx.tell("");};
 table(ctx.stage,{drop(p,place){const on=till.contains(p);if(place===till&&!on)add(p.value);if(place===purse&&on)take(p);},tap(p){till.contains(p)?take(p):add(p.value);return true;}});
 const what=name.join(" ");ctx.ask(q.give?"Give the right change.":"Pay exactly ₦"+q.price+" for "+what+".",q.give?what+" costs "+q.price+" naira. The buyer gave "+q.give+" naira. How much change should you give?":undefined);
 const best=v=>{const out=[];for(const n of [...q.notes].sort((x,y)=>y-x))while(v>=n){out.push(n);v-=n;}return out;},adds=list=>list.length>1?list.map(n=>"₦"+n).join(" + ")+" = ₦"+list.reduce((x,y)=>x+y,0):"₦"+list[0];
 ctx.check(()=>{const t=total();if(t===want){show();const few=best(want).length,used=till.children.length;return ctx.win((q.give?"₦"+q.give+" − ₦"+q.price+" = ₦"+want+".":adds([...till.children].map(p=>Number(p.value)).sort((x,y)=>y-x))+".")+(used>few&&a>3?" You could also do it with only "+s(few,"note")+".":""));}
  ctx.miss(!t?"Put some notes on the counter first.":q.give?"That's ₦"+t+". Count on from ₦"+q.price+" up to ₦"+q.give+". "+(t<want?"It needs more.":"That's too much."):"That's ₦"+t+". "+(t<want?"It needs ₦"+(want-t)+" more.":"That's ₦"+(t-want)+" too much. Tap a note to take it back."),till);});
 ctx.showHow(()=>{till.replaceChildren(...best(want).map(note));sum.textContent="₦"+want;return (q.give?"Count on from ₦"+q.price+": ":"Start with the biggest note that fits: ")+adds(best(want))+".";});
}};
})();
