const {invoke,childToken,saveChild,clearChild,el}=window.SmartStart;
const pairPanel=document.getElementById("pairPanel"),learningPanel=document.getElementById("learningPanel"),message=document.getElementById("pairMessage");
async function requestPersistentStorage(){try{if(navigator.storage?.persist)await navigator.storage.persist();}catch{}}
requestPersistentStorage();
function showChild(child){pairPanel.hidden=true;learningPanel.hidden=false;document.getElementById("childHeading").textContent="Hello, "+child.nickname+"!";document.getElementById("childIntro").textContent="Tap a picture to start.";const links=document.getElementById("childLinks");links.replaceChildren();const deps=child.focus_department&&child.focus_department!=="balanced"?[child.focus_department]:["english","maths","reading"];deps.forEach(dep=>{links.append(subjectCard(dep+".html?age="+encodeURIComponent(child.age_band)+"&child="+encodeURIComponent(child.id),dep,dep==="english"?"English & Phonics":dep==="maths"?"Maths":"Reading"));});
 links.append(subjectCard("premium-pack-2-3.html?age="+encodeURIComponent(child.age_band)+"&child="+encodeURIComponent(child.id),"plus","Smart Start Plus"));
}
/* A big picture and one name, so a child who can't read yet can still choose. */
function subjectCard(href,picture,title){
 return el("a",{class:"child-subject-card "+picture,href},el("img",{src:"assets/subject-"+picture+".svg",width:"88",height:"88",alt:""}),el("span",{text:title}));
}
/* The owl reads the greeting aloud, but only when it's tapped. */
const owl=document.getElementById("owlHello");
owl.addEventListener("click",()=>{
 owl.classList.remove("hello");void owl.offsetWidth;owl.classList.add("hello");
 if(!window.speechSynthesis)return;
 const words=new SpeechSynthesisUtterance([document.getElementById("childHeading"),document.getElementById("childIntro")].map(line=>line.textContent).join(" "));
 words.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(words);
});
/* The dashboard shows the code as 4820 1936, so this field shows it the same way and accepts it pasted. */
document.getElementById("pairCode").addEventListener("input",event=>{
 const field=event.target,numbers=field.value.replace(/\D/g,"").slice(0,8);
 if(field.selectionStart===field.value.length)field.value=numbers.replace(/^(\d{4})(\d)/,"$1 $2");
});
async function verifySaved(){
 if(!childToken())return;
 message.textContent="Opening your learning space…";
 const {data,error}=await invoke("child",{action:"validate"},{as:"child",retry:true});
 if(error){
  if(error.status===401){clearChild();message.textContent="This connection has ended. Ask your parent for a new code to connect this device again.";return;}
  message.textContent=error.status===403?error.message:"We couldn't check this connection. Your device is still connected. Check the internet, then try again.";
  const retry=document.createElement("button");retry.type="button";retry.className="topic-start";retry.textContent="Try again";retry.addEventListener("click",verifySaved);message.append(" ",retry);return;
 }
 message.textContent="";saveChild("",data.child);showChild(data.child);
}
verifySaved();
document.getElementById("pairForm").addEventListener("submit",async e=>{e.preventDefault();const code=document.getElementById("pairCode").value.replace(/\D/g,"");message.textContent="Connecting…";const button=e.target.querySelector('[type="submit"]');button.disabled=true;const {data,error}=await invoke("child",{action:"redeem",code});button.disabled=false;if(error){message.textContent=error.message;return;}message.textContent="";saveChild(data.token,data.child);requestPersistentStorage();document.getElementById("pairCode").value="";showChild(data.child);});
document.getElementById("childSwitchLearner").addEventListener("click",async()=>{const button=document.getElementById("childSwitchLearner");button.disabled=true;button.textContent="Switching…";try{await window.SmartStart.call("child",{action:"revoke_current"},{as:"child"});clearChild();location.reload();}catch(error){if([401,404].includes(error.status)){clearChild();location.reload();return;}button.disabled=false;button.textContent="Switch learner";message.textContent=error.message||"Could not switch learner. Please try again.";}});
document.getElementById("childLogout").addEventListener("click",async()=>{const allowed=await window.OniChildGate?.ask("parent_end_session");if(!allowed)return;clearChild();location.reload();});
