/* The Play Studio page: choose a game, play it, and keep the child's progress. The games are in play-maths.js and play-words.js. */
(async()=>{"use strict";
const SS=window.SmartStart,{el,button,run}=window.PlayKit,RULES=window.PlayRules,LIST=window.PlayList,$=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),{child,age:startAge}=SS.place(),ageBox=$("age"),menu=$("menu"),tabs=$("playTabs"),shelf=$("shelf"),play=$("play"),head=$("playHead");
const SUBJECTS=[["","All games"],["english","English & Phonics"],["maths","Maths"],["reading","Reading"],["bonus","My World"]];
const owner=SS.isOwner();let age=startAge,subject=SUBJECTS.some(([key])=>key===params.get("subject"))?params.get("subject"):"",content={},opening="";
ageBox.value=age;
// A child's collection matches the child's age, so only a visitor or the owner chooses another one.
if(child&&!owner)ageBox.closest("label").hidden=true;
const link=extra=>{const next=new URL(location.href);for(const [key,value] of Object.entries({age,subject,game:"",...extra}))value?next.searchParams.set(key,value):next.searchParams.delete(key);return next;};
const key="play-stars",stars=()=>{try{return JSON.parse(localStorage.getItem(key)||"{}");}catch{return {};}},played=id=>stars()[(child||"any").slice(0,8)+":"+age+":"+id];

function drawTabs(){
 tabs.replaceChildren(...SUBJECTS.map(([id,name])=>{const b=button("",()=>{subject=id;history.replaceState(null,"",link({}));drawTabs();drawMenu();window.PlusNav?.refresh();},"pack-tab "+(id||"all")+(id===subject?" active":""));
  b.replaceChildren(id?SS.el("img",{src:"assets/subject-"+id+".svg",width:"34",height:"34",alt:""}):el("span","tab-icon","🎲"),name);b.setAttribute("aria-pressed",String(id===subject));return b;}));
 shelf.dataset.subject=subject;
}
const card=game=>{const a=el("a","play-card "+game.subject,el("span","play-icon",game.icon),el("strong","",game.name),el("span","blurb",game.blurb));a.firstElementChild.setAttribute("aria-hidden","true");if(played(game.id)){const mark=el("span","played","✓");mark.setAttribute("aria-label","Played");a.append(mark);}a.href=link({game:game.id});a.addEventListener("click",event=>{if(event.metaKey||event.ctrlKey||event.shiftKey)return;event.preventDefault();history.pushState(null,"",a.href);open(game.id);});return a;};
function drawMenu(){
 const games=LIST.forAge(age,subject),groups=subject?[subject]:SUBJECTS.slice(1).map(([id])=>id);
 menu.replaceChildren(...groups.map(id=>{const own=games.filter(g=>g.subject===id),name=SUBJECTS.find(([k])=>k===id)[1];return el("section","play-group",...(subject?[]:[el("h2","",name)]),el("div","play-cards",...own.map(card)));}));
}
function home(){speechSynthesis?.cancel?.();opening="";play.hidden=true;play.replaceChildren();shelf.hidden=head.hidden=false;drawTabs();drawMenu();}
const leave=()=>{history.pushState(null,"",link({}));home();$("shelf").scrollIntoView({block:"start"});};

/* Opens one game. The server checks the family's access before any words or questions arrive. */
async function open(id){
 const game=LIST.games.find(g=>g.id===id&&g.ages.includes(age));if(!game)return home();
 opening=id;shelf.hidden=head.hidden=true;play.hidden=false;play.className="play-table "+game.subject;
 const back=button("← All games",leave,"back-link");play.replaceChildren(back,el("p","wait","Opening your game…"));
 const pack=content[game.subject+age]??=await SS.pack(game.subject,age,{childId:child,owner});if(opening!==id)return;
 if(!pack.ok){content[game.subject+age]=null;const again=pack.reason==="offline"?button("Try again",()=>open(id),"button primary"):null;const go=pack.reason==="signin"?["Parent login",SS.loginUrl()]:pack.reason==="offline"?null:["Go to My Plus Learning","plus-learning"];
  play.replaceChildren(back,el("p","wait",pack.message),again||(go?SS.el("a",{class:"button primary",href:go[1],text:go[0]}):""));return;}
 const rules=RULES[id],data=pack.content.play||{};
 if(!rules||(rules.ready&&!rules.ready(data))){play.replaceChildren(back,el("p","wait","This game is still being prepared for this age group. Try another one."));return;}
 const table=el("div","game-table");play.replaceChildren(back,table);
 const games=LIST.forAge(age,subject),next=games[(games.findIndex(g=>g.id===id)+1)%games.length];
 run(table,game,{age,data,make:rules.make,rounds:rules.rounds,home:leave,next:next&&next.id!==id?{name:next.name,open:()=>{history.pushState(null,"",link({game:next.id}));open(next.id);}}:null,
  async save({misses,note}){
   const done=stars();done[(child||"any").slice(0,8)+":"+age+":"+id]=1;try{localStorage.setItem(key,JSON.stringify(done));}catch{/* Private windows can't remember, and that's fine. */}
   // My World has no progress record of its own, the same as its activities.
   if(game.subject==="bonus"||(!child&&!SS.childToken()))return;
   try{await SS.saveActivity(child,{department:game.subject,activity_key:"play-"+age+":"+id,skill:"Play Studio",activity_title:game.name,attempt_count:misses+1,first_try_correct:!misses});}
   catch(error){note.className="note hint";note.textContent="We couldn't save this game to your progress. "+error.message;}
  }});
}
const go=()=>{const id=new URLSearchParams(location.search).get("game");id?open(id):home();};
ageBox.addEventListener("change",()=>{age=ageBox.value;home();});
addEventListener("popstate",go);go();
})();
