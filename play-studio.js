(function(){
const $=id=>document.getElementById(id),menu=$("menu"),play=$("play"),age=$("age"),ROUNDS=10;
const url="https://osowkxxfntwpauajaarc.supabase.co",anon="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(p=>p[1]);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(t,f)=>{const b=el("button",t);b.type="button";b.onclick=f;return b;};
const say=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.8;speechSynthesis.speak(u);};
const list=s=>s.split(" ");
let PLAY_DATA={};
const G={
words(a){const ws=mix(list(PLAY_DATA.words||""));return i=>{const w=ws[i];play.append(el("p","Listen, then build the word with the movable letters."),btn("🔊 Hear the word",()=>say(w)));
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
sort(a){const source=PLAY_DATA.sort;if(!Array.isArray(source)||!source[1])return()=>false;const[title,groups]=source;const all=mix(Object.entries(groups).flatMap(([g,s])=>list(s).map(v=>[v,g])));return i=>{const[v,g]=all[i%all.length];let pick;
 play.append(el("h2",title),el("div",v,"big"));const trays=el("div","","trays");Object.keys(groups).forEach(k=>{const b=btn(k,()=>{pick=k;[...trays.children].forEach(c=>c.classList.toggle("on",c===b));});trays.append(b);});play.append(trays,btn("🔊 Hear it",()=>say(v)));return()=>pick===g;};},
order(a){const sequence=Array.isArray(PLAY_DATA.seq)?PLAY_DATA.seq:[];return i=>{if(!sequence.length)return false;const right=sequence[i%sequence.length].split("|");let made=[];const mat=el("div","","mat"),tray=el("div");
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
let headers={"Content-Type":"application/json",apikey:anon};
const child=new URLSearchParams(location.search).get("child");
const query=new URLSearchParams(location.search),selectedAge=query.get("age")||"2-3";if(query.has("age")&&[...age.options].some(o=>o.value===selectedAge))age.value=selectedAge;const back=document.getElementById("playStudioBack");if(back)back.href="premium-pack-2-3.html?age="+encodeURIComponent(selectedAge)+(child?"&child="+encodeURIComponent(child):"");
const ready=(async()=>{try{const{createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");const c=createClient(url,anon);const{data:{session}}=await c.auth.getSession();const t=localStorage.getItem("onis_child_session")||sessionStorage.getItem("onis_child_session");if(session?.access_token&&(child||!t))headers.Authorization="Bearer "+session.access_token;else if(t)headers["x-child-session"]=t;else if(session?.access_token)headers.Authorization="Bearer "+session.access_token;}catch(e){}})();
async function open(id){await ready;play.textContent="Checking access…";let ok=false;
 try{const r=await fetch(url+"/functions/v1/child-access",{method:"POST",headers,body:JSON.stringify({action:"get_pack_content",pack_code:NAMES[id][1]+"_"+age.value.replace("-","_"),child_id:child})});const data=await r.json().catch(()=>({}));ok=r.ok&&data.allowed===true;if(ok)PLAY_DATA=data.content?.playStudio||data.content?.play_studio||{};}catch(e){}
 if(ok)start(id);else play.textContent="This game is not unlocked for this child yet, or the Plus collection for this age has not been released. Please sign in and choose the correct child profile.";
}
Object.keys(NAMES).forEach(id=>menu.append(btn(NAMES[id][0],()=>open(id))));
const q=new URLSearchParams(location.search).get("age");if(q)age.value=q;
age.onchange=()=>play.replaceChildren();
})();
