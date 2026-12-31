/* Asking for a private lesson. Times are always Lagos time, wherever the parent is. */
const SS=window.SmartStart,{invoke,el}=SS,$=id=>document.getElementById(id),parent={as:"parent"};
const status=$("bookingStatus"),form=$("bookingForm"),slotSelect=$("bookingSlot"),modeSelect=$("bookingMode"),durationSelect=$("bookingDuration");
let slots=[];
const show=(text,href,label)=>{status.hidden=false;status.replaceChildren(text,...(href?[" ",el("a",{class:"button primary",href,text:label})]:[]));};
const lagos=(date,options)=>new Date(date).toLocaleString("en-GB",{timeZone:"Africa/Lagos",...options});
const time=date=>lagos(date,{hour:"numeric",minute:"2-digit"});
function renderSlots(){
 const mode=modeSelect.value,length=Number(durationSelect.value)*60000,fits=slots.filter(s=>["Both",mode].includes(s.lesson_mode)&&new Date(s.ends_at)-new Date(s.starts_at)>=length);
 slotSelect.replaceChildren(el("option",{value:"",text:fits.length?"Choose an available date and time":"No available times for this lesson"}),
  ...fits.map(s=>el("option",{value:s.id,text:lagos(s.starts_at,{weekday:"short",day:"numeric",month:"short",year:"numeric"})+" · "+time(s.starts_at)+"–"+time(s.ends_at)})));
 slotSelect.disabled=!fits.length;
}
async function loadSlots(){
 const {data,error}=await invoke("tutoring",{action:"slots"},{...parent,retry:true});
 if(error)return error;
 slots=data.slots;renderSlots();
 const note=$("noSlotsMessage");note.hidden=slots.length>0;note.textContent="There are no lesson times to choose from just now. Please check again soon, or email Mrs Oni at onissmartstart@gmail.com.";
 return null;
}
async function init(){
 const login=()=>show("Log in to your parent account to see lesson times. We'll bring you straight back here.",SS.loginUrl(),"Parent login");
 if(!SS.login())return login();
 const [{data,error},slotError]=await Promise.all([invoke("family",{action:"me"},{...parent,retry:true}),loadSlots()]);
 if(error||slotError)return (error||slotError).status===401?login():show((error||slotError).message);
 if(!data.children.length)return show("Please add your child's profile in the parent dashboard before booking.","dashboard.html","Open dashboard");
 $("bookingChild").replaceChildren(...data.children.map(c=>el("option",{value:c.id,text:c.nickname+" (ages "+c.age_band.replace("-","–")+")"})));
 status.hidden=true;form.hidden=false;
 const query=new URLSearchParams(location.search),topic=query.get("topic"),department=query.get("department"),age=query.get("age");
 if(topic){const subject=department==="maths"?"Maths":department==="reading"?"Reading":department==="english"?"English & phonics":"";if(subject&&[...$("bookingSubject").options].some(option=>option.value===subject))$("bookingSubject").value=subject;$("bookingNotes").value=("I would like help with "+topic+(age?" (ages "+age.replace("-","–")+")":"")+".").slice(0,1000);}
}
modeSelect.addEventListener("change",renderSlots);durationSelect.addEventListener("change",renderSlots);
form.addEventListener("submit",async event=>{
 event.preventDefault();
 if(!slotSelect.value)return show("Please choose one of the available lesson times.");
 const button=form.querySelector('button[type="submit"]');button.disabled=true;button.textContent="Sending request…";
 const {data,error}=await invoke("tutoring",{action:"request_slot",child_id:$("bookingChild").value,slot_id:slotSelect.value,subject:$("bookingSubject").value,lesson_mode:modeSelect.value,frequency:$("bookingFrequency").value,notes:$("bookingNotes").value.trim(),lesson_duration_minutes:Number(durationSelect.value)},parent);
 button.disabled=false;button.textContent="Send lesson request";
 if(error){show(error.message);status.scrollIntoView({block:"center"});if(error.status===409)await loadSlots();return;}
 const another=el("button",{type:"button",class:"topic-start",text:"Request another lesson"});
 const success=el("section",{class:"booking-success",role:"status"},el("h2",{text:"Your request has been received!"}),
  el("p",{text:"Thank you. There's nothing to pay yet. If Mrs Oni approves the lesson, she'll email you the account number and how to pay. You can follow your request in your family dashboard too."}),
  el("p",{class:"privacy-note",text:data.sent?"Mrs Oni has also been notified by email.":"Your request is saved. The email alert to Mrs Oni didn't go through, but she will still see your request in her bookings."}),
  el("p",{class:"privacy-note",text:"Booking reference: ONI-"+data.booking_id.slice(0,8).toUpperCase()}),
  el("div",{class:"actions"},el("a",{class:"button primary",href:"dashboard.html",text:"View my booking status"}),another));
 another.addEventListener("click",()=>{success.remove();form.hidden=false;});
 form.reset();form.hidden=true;status.hidden=true;form.parentElement.append(success);window.dispatchEvent(new Event("smartstart:success"));loadSlots();
});
init();
