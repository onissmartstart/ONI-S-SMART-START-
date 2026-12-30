(function(){
const $=id=>document.getElementById(id),menu=$("menu"),play=$("play"),age=$("age"),ROUNDS=10;
const url="https://osowkxxfntwpauajaarc.supabase.co",anon="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(p=>p[1]);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(t,f)=>{const b=el("button",t);b.type="button";b.onclick=f;return b;};
const say=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.8;speechSynthesis.speak(u);};
const list=s=>s.split(" ");
const WORDS={"2-3":"at am on in up it an ox if us","3-4":"cat sun pig hat dog bed cup fox map net","4-5":"fish ship duck frog drum nest milk tent sock lamp","5-6":"train green chair sheep cloud snail broom spoon light night","6-7":"rabbit garden basket pencil window monkey dragon yellow market rocket","7-8":"elephant kitchen blanket journey because friend thought beautiful library science"};
const SORT={
"2-3":["Which colour tray?",{Red:"🍓 🍎 🚒 ❤️ 🌹",Yellow:"🍌 🌟 🐥 🍋 🌻"}],
"3-4":["Which shape tray?",{Round:"⚽ 🍊 🌕 🪙 🏀",Square:"🟥 🟦 🟩 🟨 🟪"}],
"4-5":["Which first sound?",{"s":"sun sock sand soap seed","m":"moon map milk mat mango"}],
"5-6":["Living or not living?",{Living:"🐶 🌳 🐟 🌻 🐝",Nonliving:"🪨 🚗 🥄 ⚽ 🪑"}],
"6-7":["Naming word or doing word?",{Noun:"table teacher river book goat",Verb:"jump eat sing write sleep"}],
"7-8":["Solid, liquid or gas?",{Solid:"stone ice wood brick",Liquid:"milk rain juice oil",Gas:"steam air oxygen helium"}]};
const SEQ={"2-3":["Wash hands|Dry hands|Eat","Put on socks|Put on shoes|Go outside"],
"3-4":["Seed|Shoot|Plant|Flower","Wake up|Bathe|Dress|Eat breakfast"],
"4-5":["Egg|Chick|Young hen|Hen","Wet the brush|Add toothpaste|Brush|Rinse"],
"5-6":["Monday|Tuesday|Wednesday|Thursday|Friday","Egg|Caterpillar|Chrysalis|Butterfly"],
"6-7":["January|February|March|April|May","Egg|Tadpole|Froglet|Frog"],
"7-8":["Second|Minute|Hour|Day|Week","Evaporation|Condensation|Rain|Collection"]};
const G={
words(a){const ws=mix(list(WORDS[a]));return i=>{const w=ws[i];play.append(el("p","Listen, then build the word with the movable letters."),btn("🔊 Hear the word",()=>say(w)));
 if(a==="2-3")play.append(el("div",w,"big"));
 const mat=el("div","","mat"),tray=el("div");let made="";const tiles=mix([...w]).map(c=>{const b=btn(c,()=>{made+=c;mat.textContent=made;b.disabled=true;});tray.append(b);return b;});
 play.append(mat,tray,btn("↺ Start again",()=>{made="";mat.textContent="";tiles.forEach(t=>t.disabled=false);}));say(w);return()=>made===w;};},
beads(a){return()=>{let q,ans;
 if(a==="2-3"||a==="3-4"){ans=rnd(1,a==="2-3"?5:10);q="Put "+ans+" beads on the mat.";}
 else if(a==="7-8"){const x=rnd(2,5),y=rnd(2,10);ans=x*y;q="Make "+x+" groups of "+y+". How many altogether?";}
 else if(a==="6-7"){ans=rnd(11,99);q="Build "+ans+" with ten-bars and units.";}
 else{const max=a==="4-5"?10:20;let x=rnd(2,max-1),y=rnd(1,max-x);if(a==="5-6"&&Math.random()<.5){ans=y;q=(x+y)+" − "+x+" = ?";}else{ans=x+y;q=x+" + "+y+" = ?";}}
 let tens=0,ones=0;const mat=el("div","","mat"),count=el("p");const draw=()=>{mat.textContent="🟨".repeat(tens)+" "+"🔵".repeat(ones);count.textContent=(tens?tens+" ten-bars, ":"")+ones+" beads";};
 play.append(el("h2",q),mat,count);
 const add=(t,f)=>play.append(btn(t,()=>{f();draw();}));
 if(a==="6-7"||a==="7-8"){add("+ ten-bar 🟨",()=>tens=Math.min(9,tens+1));add("− ten-bar",()=>tens=Math.max(0,tens-1));}
 add("+ bead 🔵",()=>ones=Math.min(20,ones+1));add("− bead",()=>ones=Math.max(0,ones-1));draw();say(q);return()=>tens*10+ones===ans;};},
sort(a){const[title,groups]=SORT[a];const all=mix(Object.entries(groups).flatMap(([g,s])=>list(s).map(v=>[v,g])));return i=>{const[v,g]=all[i%all.length];let pick;
 play.append(el("h2",title),el("div",v,"big"));const trays=el("div","","trays");Object.keys(groups).forEach(k=>{const b=btn(k,()=>{pick=k;[...trays.children].forEach(c=>c.classList.toggle("on",c===b));});trays.append(b);});play.append(trays,btn("🔊 Hear it",()=>say(v)));return()=>pick===g;};},
order(a){return i=>{const right=SEQ[a][i%SEQ[a].length].split("|");let made=[];const mat=el("div","","mat"),tray=el("div");
 play.append(el("h2","Put these in order. Tap what comes first."),mat,tray);
 let mixed=mix(right);if(mixed[0]===right[0])mixed.push(mixed.shift());
 const cards=mixed.map(s=>{const b=btn(s,()=>{made.push(s);mat.textContent=made.join(" → ");b.disabled=true;});tray.append(b);return b;});
 play.append(btn("↺ Start again",()=>{made=[];mat.textContent="";cards.forEach(c=>c.disabled=false);}));return()=>made.join()===right.join();};}
};
const NAMES={words:["🔤 Movable alphabet","english",ROUNDS],beads:["🔵 Bead counting","maths",ROUNDS],sort:["🧺 Sorting trays","bonus",ROUNDS],order:["🪜 Put in order","reading",2]};
function start(id){const make=G[id](age.value),total=NAMES[id][2];let n=0;
 (function round(){play.replaceChildren();if(n===total){play.append(el("h2","🌟 You finished! Tell a grown-up one thing you noticed."),btn("Play again",()=>start(id)));return;}
  play.append(el("p","Turn "+(n+1)+" of "+total));const check=make(n),fb=el("p");fb.id="fb";
  const go=btn("✔ Check my work",()=>{if(check()){fb.textContent="Yes! You worked it out. ⭐";say("Yes, well done");go.textContent="Next →";go.onclick=()=>{n++;round();};}else fb.textContent="Not yet. Look carefully, change it and check again.";});
  play.append(el("br"),go,fb);})();}
let owner=false,headers={"Content-Type":"application/json",apikey:anon};
const child=new URLSearchParams(location.search).get("child");
const ready=(async()=>{try{const{createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const c=createClient(url,anon);const{data:{session}}=await c.auth.getSession();owner=session?.user?.email?.toLowerCase()==="onissmartstart@gmail.com"&&!!(await c.auth.getUser()).data.user;const t=sessionStorage.getItem("onis_child_session");if(session){const m=await c.from("memberships").select("id").eq("parent_id",session.user.id).eq("status","active").gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1);owner=owner||!!m.data?.length;}if(t)headers["x-child-session"]=t;else if(session)headers.Authorization="Bearer "+session.access_token;}catch(e){}})();
async function open(id){await ready;play.textContent="Checking access…";let ok=owner;
 if(!ok)try{const r=await fetch(url+"/functions/v1/child-access",{method:"POST",headers,body:JSON.stringify({action:"pack_access",pack_code:NAMES[id][1]+"_"+age.value.replace("-","_"),child_id:child})});ok=r.ok&&(await r.json()).allowed===true;}catch(e){}
 if(ok)start(id);else play.textContent="This game is not unlocked for this child yet. Please sign in to the parent account.";}
Object.keys(NAMES).forEach(id=>menu.append(btn(NAMES[id][0],()=>open(id))));
const q=new URLSearchParams(location.search).get("age");if(q)age.value=q;
age.onchange=()=>play.replaceChildren();
})();
