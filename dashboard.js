/* The family dashboard: children, plan and packs, and tutoring requests. */
const SS=window.SmartStart,{invoke,el,payment}=SS,$=id=>document.getElementById(id);
const status=$("dashboardStatus"),content=$("dashboardContent"),parent={as:"parent"};
const ages=band=>"Ages "+String(band).replace("-","–"),longDate=date=>new Date(date).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
let hasPlus=false;

const tabs=[...document.querySelectorAll("[data-dashboard-tab]")];
function openTab(panelId){
 for(const tab of tabs){const active=tab.dataset.dashboardTab===panelId;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));}
 document.querySelectorAll(".dashboard-tab-panel").forEach(panel=>{panel.hidden=panel.id!==panelId;});
}
tabs.forEach(tab=>tab.addEventListener("click",()=>openTab(tab.dataset.dashboardTab)));
/* Shows a message at the top of the page, with an optional link or button after it. */
function tell(text,extra){status.hidden=false;status.replaceChildren(text,...(extra?[" ",extra]:[]));}
const action=(text,run)=>{const button=el("button",{type:"button",class:"topic-start",text});button.addEventListener("click",()=>run(button));return button;};

async function loadDashboard(){
 const login=()=>tell("Log in to open your family dashboard.",el("a",{class:"topic-start",href:SS.loginUrl(),text:"Go to parent login"}));
 content.hidden=true;
 if(!SS.login())return login();
 tell("Opening your family dashboard…");
 const {data,error}=await invoke("family",{action:"me"},{...parent,retry:true});
 if(error)return error.status===401?login():tell(error.message,action("Try again",loadDashboard));
 $("parentGreeting").textContent=data.user.name?"Welcome, "+data.user.name:"Welcome";
 showChildren(data);showPlan(data);showPin(data.pin_set);
 status.hidden=true;content.hidden=false;
 loadBookings();loadPlanPayments();
}

/* Plus and packs */
const packNames={english:"English & Phonics",maths:"Maths",reading:"Reading",bonus:"My World"};
const packLabel=code=>{const match=String(code).match(/^([a-z]+)_(\d)_(\d)$/);return match?(packNames[match[1]]||match[1])+" (ages "+match[2]+"–"+match[3]+")":code;};
function showPlan({plus,packs}){
 $("membershipStatus").textContent=plus?"Smart Start Plus is active until "+longDate(plus.ends_at)+".":"You're on the free plan. All the free activities are open to you.";
 $("learningPacksStatus").textContent=packs.length?"Your learning packs: "+packs.map(p=>packLabel(p.pack_code)).join(", "):"No single subject packs yet.";
}

/* Children */
const focusOptions=[["english","English & phonics"],["maths","Maths"],["reading","Reading"],["balanced","A little of everything"]];
function showChildren({children,plus}){
 hasPlus=!!plus;
 const list=$("childrenList"),adding=$("childCreateDetails"),full=children.length>0&&!hasPlus;
 adding.hidden=full;adding.open=!children.length;
 $("childPlanHint").hidden=!full;$("childPlanHint").textContent="The free plan covers one child. Smart Start Plus covers all your children.";$("childUpgradeLink").hidden=!full;
 if(!children.length){list.replaceChildren("No child profiles yet. Add your first learner below.");return;}
 const names=el("div",{class:"children-profile-tabs",role:"tablist","aria-label":"Choose a child profile"}),panels=el("div",{class:"children-profile-panels"});
 names.hidden=children.length<2;list.replaceChildren(names,panels);
 children.forEach((child,index)=>{
  const id="childProfilePanel"+index,tab=el("button",{type:"button",class:"children-profile-tab"+(index?"":" active"),role:"tab","aria-controls":id,"aria-selected":String(!index),text:child.nickname});
  tab.addEventListener("click",()=>[...names.children].forEach((other,i)=>{const active=i===index;other.classList.toggle("active",active);other.setAttribute("aria-selected",String(active));panels.children[i].hidden=!active;}));
  names.append(tab);
  const body=index>0&&!hasPlus?lockedProfile():childProfile(child);
  const heading=el("div",{class:"child-card-heading"},
   el("strong",{text:child.nickname}),el("span",{text:ages(child.age_band)}));
  if(index===0||hasPlus){
   const edit=el("button",{type:"button",class:"child-edit-icon","aria-label":"Edit "+child.nickname+"'s profile",title:"Edit child profile",text:"✎"});
   edit.addEventListener("click",()=>{
    const details=body.querySelector("details.fold");
    if(details){details.open=true;details.scrollIntoView({behavior:"smooth",block:"nearest"});details.querySelector("select")?.focus({preventScroll:true});}
   });
   heading.append(edit);
  }
  panels.append(el("article",{class:"child-card personalised-child child-profile-panel",id,role:"tabpanel",hidden:index>0},heading,body));
 });
}
const lockedProfile=()=>el("div",{class:"child-profile-body"},el("p",{class:"child-progress",text:"This profile is safely saved. To use it again, renew Smart Start Plus."}),el("a",{class:"dashboard-action-link",href:"pricing",text:"Renew Smart Start Plus"}));
function childProfile(child){
 const query="child="+encodeURIComponent(child.id);
 const subjects=[["english","English & Phonics"],["maths","Maths"],["reading","Reading"]].map(([name,label])=>el("a",{href:name+"?age="+encodeURIComponent(child.age_band)+"&"+query,text:label}));
 const tools=[["learning-profile","Learning Profile","Find the starting point"],["progress-record","Progress Record","See finished activities"],["understanding-check","Understanding Check","Try a fresh example"]]
  .map(([page,label,hint])=>el("a",{class:"oni-tool-link",href:page+"?"+query},el("strong",{text:label}),el("span",{text:hint})));
 return el("div",{class:"child-profile-body"},
  el("small",{class:"child-progress",text:child.finished+(child.finished===1?" activity":" activities")+" finished"}),
  el("h3",{class:"start-heading",text:"Start learning"}),el("div",{class:"child-learning-links"},...subjects),
  el("section",{class:"onis-way-tools"},el("h3",{text:"The ONI'S Way™ tools"}),el("div",{class:"oni-tool-links"},...tools)),
  connectRow(child),
  el("details",{class:"fold"},el("summary",{text:"Profile and devices"}),profileForm(child),...deviceList(child)));
}
function profileForm(child){
 const choice=(options,value)=>{const select=el("select",{class:"child-setting"},...options.map(([v,label])=>el("option",{value:v,text:label})));select.value=value;return select;};
 const age=choice(["2-3","3-4","4-5","5-6","6-7","7-8"].map(v=>[v,v.replace("-", "–")+" years"]),child.age_band);
 const focus=choice(focusOptions,child.focus_department||"balanced"),goal=choice([3,5,7,10].map(n=>[n,n+" activities"]),String(child.weekly_target||5)),note=el("small",{class:"muted",role:"status"});
 const save=action("Save child profile",async()=>{
  save.disabled=true;save.textContent="Saving…";
  const {error}=await invoke("family",{action:"update_child",child_id:child.id,age_band:age.value,focus_department:focus.value,weekly_target:Number(goal.value)},parent);
  save.disabled=false;save.textContent="Save child profile";
  note.textContent=error?error.message:(age.value!==child.age_band?"Age group updated. Learning activities will now follow the new age group. Existing progress has been kept.":"Profile saved.");
  if(!error){const {data}=await invoke("family",{action:"me"},{...parent,retry:true});if(data)showChildren(data);}
 });
 return el("div",{class:"child-edit-fields"},el("label",{},"Age group",age),el("label",{},"Learning focus",focus),el("label",{},"Weekly activity goal",goal),el("small",{class:"muted",text:"Changing the age group updates the learning content. Completed activities and progress records are retained."}),save,note);
}
function connectRow(child){
 const note=el("small",{class:"child-progress",role:"status",text:"Get a one-time code to open this child's learning space on a phone or tablet."});
 const connect=action("Connect a learning device",async()=>{
  connect.disabled=true;connect.textContent="Creating code…";
  const {data,error}=await invoke("family",{action:"connect_device",child_id:child.id},parent);
  connect.disabled=false;connect.textContent="Get a new code";
  if(error){note.textContent=error.message;return;}
  note.replaceChildren(el("span",{class:"pair-code",text:data.code.replace(/(\d{4})(?=\d)/,"$1 ")}),
   el("span",{text:"Type this code on the other device before "+new Date(data.expires_at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})+". It works once, and the device stays connected for up to 30 days. "}),
   el("a",{href:"child-mode",target:"_blank",rel:"noopener noreferrer",text:"Where to type it"}));
 });
 return el("div",{class:"connect-row"},connect,note);
}
function deviceList(child){
 const note=el("p",{class:"privacy-note",role:"status"}),panel=el("div",{class:"connected-devices-panel",hidden:true},note);
 const seen=date=>new Date(date).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
 const show=action("See connected devices",async()=>{
  panel.hidden=!panel.hidden;if(panel.hidden)return;
  panel.replaceChildren(note);note.textContent="Loading connected devices…";
  const {data,error}=await invoke("family",{action:"devices"},{...parent,retry:true});
  if(error){note.textContent=error.message;return;}
  const mine=data.sessions.filter(s=>s.child_id===child.id);
  note.textContent=mine.length?"Active connections for "+child.nickname+":":"No active devices are connected to this child.";
  panel.append(...mine.map(session=>{
   const stop=action("End connection",async()=>{
    stop.disabled=true;stop.textContent="Ending…";
    const {error:failed}=await invoke("family",{action:"end_device",session_id:session.id},parent);
    if(failed){stop.disabled=false;stop.textContent="End connection";note.textContent=failed.message;return;}
    item.remove();note.textContent="Connection ended. The device will need a new code to reconnect.";
   });
   const item=el("article",{class:"connected-device child-card"},el("p",{text:"Connected device · Last active "+seen(session.last_seen_at)+" · Expires "+longDate(session.expires_at)}),
    el("div",{class:"child-learning-links"},el("a",{class:"topic-start dashboard-action-link",href:"progress-record?child="+encodeURIComponent(child.id),text:"View child progress"}),stop));
   return item;
  }));
 });
 return [show,panel];
}
$("childForm").addEventListener("submit",async event=>{
 event.preventDefault();
 const button=event.target.querySelector("button"),note=$("childFormNote"),nickname=$("childNickname").value.trim();if(!nickname)return;
 button.disabled=true;note.textContent="";
 const {error}=await invoke("family",{action:"add_child",nickname,age_band:$("childAge").value},parent);
 button.disabled=false;
 if(error){note.textContent=error.message;return;}
 event.target.reset();
 const {data}=await invoke("family",{action:"me"},{...parent,retry:true});
 if(data)showChildren(data);else loadDashboard();
});

/* The grown-up PIN keeps a child inside their learning space on a connected device. */
function showPin(set){
 $("pinState").textContent=set?"Your PIN is set. Choose a new one here if you've forgotten it.":"You haven't chosen a PIN yet.";
 $("pinSave").textContent=set?"Change PIN":"Save PIN";
}
$("pinForm").addEventListener("submit",async event=>{
 event.preventDefault();
 const field=$("grownUpPin"),button=$("pinSave"),note=$("pinNote");
 if(!/^\d{4}$/.test(field.value)){note.textContent="Choose exactly 4 numbers.";field.focus();return;}
 button.disabled=true;const {error}=await invoke("family",{action:"set_pin",pin:field.value},parent);button.disabled=false;
 if(error){note.textContent=error.message;return;}
 field.value="";note.textContent="PIN saved.";showPin(true);
});

/* A reminder at the top of the dashboard, shown only when there is something to pay. */
const due={lessons:[],plans:[]};
function showDue(kind,lines){
 due[kind]=lines;
 $("paymentsDue").replaceChildren(...[...due.lessons,...due.plans].map(([title,text,link])=>el("div",{class:"payment-due"},el("p",{},el("strong",{text:title+" "}),text),link())));
}
async function loadPlanPayments(){
 const {data}=await invoke("payments",{action:"my_requests"},{...parent,retry:true});
 const open=(data?.requests||[]).filter(r=>r.status==="pending");
 showDue("plans",open.length?[[open.length===1?"You have a payment waiting.":"You have "+open.length+" payments waiting.","If you've sent the money and your receipt, Mrs Oni will confirm it soon.",()=>el("a",{class:"button",href:"pricing",text:"See payment details"})]]:[]);
}

/* Tutoring */
const bookingStatus={pending:"Awaiting Mrs Oni's approval",awaiting_payment:"Approved. Please pay to confirm your lesson",confirmed:"Paid and confirmed",declined:"Declined"};
const refresh=$("refreshBookings");
async function loadBookings(){
 const list=$("parentBookings");
 refresh.disabled=true;refresh.textContent="Refreshing…";
 const {data,error}=await invoke("tutoring",{action:"my_bookings"},{...parent,retry:true});
 refresh.disabled=false;refresh.textContent="Refresh";
 if(error){list.replaceChildren(el("p",{text:error.message}));return;}
 showDue("lessons",data.bookings.filter(b=>b.status==="awaiting_payment").map(b=>["Your "+b.subject+" lesson is approved.","Pay "+payment.naira(b.tutoring_fee_kobo)+" by bank transfer to confirm it.",()=>{
  const open=el("button",{type:"button",class:"button primary",text:"How to pay"});open.addEventListener("click",()=>{openTab("panelTutoring");$("booking-"+b.id).scrollIntoView({block:"start"});});return open;
 }]));
 if(!data.bookings.length){list.replaceChildren(el("p",{text:"You have no tutoring requests yet."}));return;}
 list.replaceChildren(...data.bookings.map(b=>bookingCard(b,data.bank)));
}
function bookingCard(b,bank){
 const online=b.lesson_mode==="Online",date=new Date(b.preferred_date+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}),note=text=>el("p",{class:"privacy-note",text});
 const card=el("article",{class:"child-card",id:"booking-"+b.id,"data-status":b.status},el("strong",{text:b.nickname+" · "+b.subject}),note(bookingStatus[b.status]||b.status),el("p",{text:b.lesson_mode+" · "+date+" · "+b.preferred_time+" (Lagos time) · "+b.frequency}));
 if(b.status==="awaiting_payment")card.append(bank?payment.steps({bank,amount:b.tutoring_fee_kobo,reference:"ONI-"+b.id.slice(0,8).toUpperCase(),item:"a "+b.subject+" lesson",after:"Mrs Oni checks that the money has arrived, then emails you to confirm the lesson."+(online?" Your Zoom link will be in that email and on this page.":"")}):el("p",{text:"We couldn't load the account number. Please email onissmartstart@gmail.com and we'll send it to you."}));
 if(b.tutor_response)card.append(el("p",{text:"Mrs Oni's response: "+b.tutor_response}));
 if(b.status==="confirmed"){
  card.append(note("We've received your payment."+(b.zoom_url?" Your Zoom link is below.":"")));
  if(b.zoom_url)card.append(el("a",{class:"button primary",href:b.zoom_url,target:"_blank",rel:"noopener noreferrer",text:"Join Zoom lesson"}));
  else if(online)card.append(note("Your Zoom link is on its way. Mrs Oni will email it to you, and it will appear here too."));
 }
 return card;
}
refresh.addEventListener("click",loadBookings);
$("signOut").addEventListener("click",async event=>{event.target.disabled=true;await SS.logout();location.href="account";});
loadDashboard();
