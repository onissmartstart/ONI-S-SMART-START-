(function(){
const $=id=>document.getElementById(id),menu=$("menu"),play=$("play"),age=$("age"),ROUNDS=10;
const SS=window.SmartStart;
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(p=>p[1]);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(t,f,cls)=>{const b=el("button",t,cls);b.type="button";b.onclick=f;return b;};
/* Speaking and starting again sit side by side under the pieces. */
const tools=(...buttons)=>{const row=el("div",null,"play-tools");row.append(...buttons);return row;};
const say=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.8;speechSynthesis.speak(u);};
const list=s=>String(s||"").split(" ").filter(Boolean);
let PLAY_DATA={};
const G={
words(a){const ws=mix(list(PLAY_DATA.words));if(!ws.length)return null;return i=>{const w=ws[i%ws.length];play.append(el("h2","Listen, then build the word."),btn("🔊 Hear the word",()=>say(w),"listen"));
 if(a==="2-3")play.append(el("div",w,"big"));
 const mat=el("div","","mat"),tray=el("div",null,"tiles letters");let made="";const tiles=mix([...w]).map(c=>{const b=btn(c,()=>{made+=c;mat.textContent=made;b.disabled=true;});tray.append(b);return b;});
 play.append(mat,tray,tools(btn("↺ Start again",()=>{made="";mat.textContent="";tiles.forEach(t=>t.disabled=false);},"quiet")));say(w);return()=>made===w;};},
beads(a){return()=>{let q,ans;
 if(a==="2-3"||a==="3-4"){ans=rnd(1,a==="2-3"?5:10);q="Put "+ans+" beads on the mat.";}
 else if(a==="7-8"){const x=rnd(2,5),y=rnd(2,10);ans=x*y;q="Make "+x+" groups of "+y+". How many altogether?";}
 else if(a==="6-7"){ans=rnd(11,99);q="Build "+ans+" with ten-bars and units.";}
 else{const max=a==="4-5"?10:20;let x=rnd(2,max-1),y=rnd(1,max-x);if(a==="5-6"&&Math.random()<.5){ans=y;q=(x+y)+" − "+x+" = ?";}else{ans=x+y;q=x+" + "+y+" = ?";}}
 let tens=0,ones=0;const mat=el("div","","mat beads"),count=el("p",null,"bead-count"),controls=el("div",null,"tiles");const draw=()=>{mat.textContent="🟨".repeat(tens)+" "+"🔵".repeat(ones);count.textContent=(tens?tens+(tens===1?" ten-bar, ":" ten-bars, "):"")+ones+(ones===1?" bead":" beads");};
 play.append(el("h2",q),mat,count,controls);
 const add=(t,f)=>controls.append(btn(t,()=>{f();draw();}));
 if(a==="6-7"||a==="7-8"){add("+ ten-bar 🟨",()=>tens=Math.min(9,tens+1));add("− ten-bar",()=>tens=Math.max(0,tens-1));}
 add("+ bead 🔵",()=>ones=Math.min(20,ones+1));add("− bead",()=>ones=Math.max(0,ones-1));draw();say(q);return()=>tens*10+ones===ans;};},
sort(a){const source=PLAY_DATA.sort;if(!Array.isArray(source)||!source[1])return null;const[title,groups]=source;const all=mix(Object.entries(groups).flatMap(([g,s])=>list(s).map(v=>[v,g])));return i=>{const[v,g]=all[i%all.length];let pick;
 play.append(el("h2",title),el("div",v,"big"));const trays=el("div","","trays");Object.keys(groups).forEach(k=>{const b=btn(k,()=>{pick=k;[...trays.children].forEach(c=>c.classList.toggle("on",c===b));});trays.append(b);});play.append(trays,tools(btn("🔊 Hear it",()=>say(v),"listen")));return()=>pick===g;};},
order(a){const sequence=Array.isArray(PLAY_DATA.seq)?PLAY_DATA.seq:[];if(!sequence.length)return null;return i=>{const right=sequence[i%sequence.length].split("|");let made=[];const mat=el("div","","mat steps"),tray=el("div",null,"tiles steps");
 play.append(el("h2","Put these in order. Tap what comes first."),mat,tray);
 let mixed=mix(right);if(mixed.join()===right.join())mixed.push(mixed.shift());
 const cards=mixed.map(s=>{const b=btn(s,()=>{made.push(s);mat.textContent=made.join(" → ");b.disabled=true;});tray.append(b);return b;});
 play.append(tools(btn("↺ Start again",()=>{made=[];mat.textContent="";cards.forEach(c=>c.disabled=false);},"quiet")));return()=>made.join()===right.join();};}
};
const NAMES={words:["🔤 Movable alphabet","english",ROUNDS],beads:["🔵 Bead counting","maths",ROUNDS],sort:["🧺 Sorting trays","bonus",ROUNDS],order:["🪜 Put in order","reading",4]};
function start(id){const make=G[id](age.value);if(!make){play.replaceChildren(el("p","This game is still being prepared for this age group. Try another one."));return;}
 const available=id==="order"?PLAY_DATA.seq.length:id==="words"?list(PLAY_DATA.words).length:NAMES[id][2],total=Math.min(NAMES[id][2],available);let n=0;
 (function round(){play.replaceChildren();if(n===total){const done=el("div",null,"play-done");done.append(el("h2","You finished!"),el("p","Tell a grown-up one thing you noticed."),btn("Play again",()=>start(id),"check"));play.append(done);return;}
  const turn=el("div",null,"play-turn"),track=el("div",null,"play-track"),fill=el("span");fill.style.width=(n/total*100)+"%";track.append(fill);turn.append(el("small","Turn "+(n+1)+" of "+total),track);play.append(turn);
  const check=make(n),fb=el("p");fb.id="fb";fb.setAttribute("role","status");
  const go=btn("✔ Check my work",()=>{const right=check();fb.className=right?"yes":"not-yet";window.smartStartPlaySound?.(right?"correct":"wrong");if(right){fb.textContent="Yes! You worked it out. ⭐";say("Yes, well done");go.textContent="Next →";go.onclick=()=>{n++;round();};}else fb.textContent="Not yet. Change it and check again.";});
  go.className="check";play.append(fb,go);})();}
const child=new URLSearchParams(location.search).get("child");
const query=new URLSearchParams(location.search),selectedAge=query.get("age")||"2-3";if(query.has("age")&&[...age.options].some(o=>o.value===selectedAge))age.value=selectedAge;const back=document.getElementById("playStudioBack");if(back)back.href="premium-pack-2-3.html?age="+encodeURIComponent(selectedAge)+(child?"&child="+encodeURIComponent(child):"");
async function open(id){
 play.replaceChildren(el("p","Opening your game…"));
 const result=await SS.pack(NAMES[id][1],age.value,{childId:child||"",owner:await SS.isOwner()});
 if(result.ok){PLAY_DATA=result.content.playStudio||result.content.play_studio||{};start(id);return;}
 play.replaceChildren(el("p",result.message));
 if(result.reason==="offline")play.append(btn("Try again",()=>open(id)));
}
/* Each game is a picture with its name. The one being played stays marked. */
Object.keys(NAMES).forEach(id=>{
 const [picture,...words]=NAMES[id][0].split(" "),choice=btn(null,()=>{
  [...menu.children].forEach(other=>other.setAttribute("aria-pressed",String(other===choice)));
  open(id);play.scrollIntoView({behavior:"smooth",block:"start"});
 });
 const art=el("span",picture);art.setAttribute("aria-hidden","true");choice.append(art,words.join(" "));choice.setAttribute("aria-pressed","false");menu.append(choice);
});
const q=new URLSearchParams(location.search).get("age");if(q)age.value=q;
age.onchange=()=>{play.replaceChildren();[...menu.children].forEach(choice=>choice.setAttribute("aria-pressed","false"));};
})();
