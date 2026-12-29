import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const URL="https://osowkxxfntwpauajaarc.supabase.co",KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const status=document.getElementById("bookingStatus"),form=document.getElementById("bookingForm");
const slotSelect=document.getElementById("bookingSlot"),modeSelect=document.getElementById("bookingMode"),durationSelect=document.getElementById("bookingDuration");
const supabase=createClient(URL,KEY);let allSlots=[];
function showStatus(message){status.hidden=false;status.textContent=message;}
function renderSlots(){
 const mode=modeSelect.value,duration=Number(durationSelect.value),matches=allSlots.filter(s=>(s.lesson_mode==="Both"||s.lesson_mode===mode)&&((new Date(s.ends_at)-new Date(s.starts_at))/60000)>=duration);
 slotSelect.replaceChildren();const first=document.createElement("option");first.value="";first.textContent=matches.length?"Choose an available date and time":"No available slots for this lesson type";slotSelect.append(first);
 matches.forEach(s=>{const a=new Date(s.starts_at),b=new Date(s.ends_at),o=document.createElement("option");o.value=s.id;o.textContent=a.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"Africa/Lagos"})+" · "+a.toLocaleTimeString("en-GB",{hour:"numeric",minute:"2-digit",timeZone:"Africa/Lagos"})+"–"+b.toLocaleTimeString("en-GB",{hour:"numeric",minute:"2-digit",timeZone:"Africa/Lagos"});slotSelect.append(o);});
 slotSelect.disabled=!matches.length;
}
async function init(){
 const {data:{user}}=await supabase.auth.getUser();
 if(!user){showStatus("Please log in first, then return here to request a tutoring slot.");const a=document.createElement("a");a.href="account.html";a.className="button primary";a.textContent="Parent login";status.append(" ",a);return;}
 const {data:children,error}=await supabase.from("child_profiles").select("id,nickname,age_band").eq("parent_id",user.id);
 if(error){showStatus(error.message);return;}
 if(!children?.length){showStatus("Please add your child's profile in the parent dashboard before booking.");const a=document.createElement("a");a.href="dashboard.html";a.className="button primary";a.textContent="Open dashboard";status.append(" ",a);return;}
 const child=document.getElementById("bookingChild");children.forEach(c=>{const o=document.createElement("option");o.value=c.id;o.textContent=c.nickname+" ("+c.age_band+" years)";child.append(o);});
 const {data:slots,error:slotError}=await supabase.from("tutor_availability").select("id,starts_at,ends_at,lesson_mode").eq("status","available").gte("starts_at",new Date().toISOString()).order("starts_at",{ascending:true});
 if(slotError){showStatus("We couldn't load available lesson times. Please try again later.");return;}
 allSlots=slots||[];renderSlots();modeSelect.addEventListener("change",renderSlots);durationSelect.addEventListener("change",renderSlots);status.hidden=true;form.hidden=false;
 if(!allSlots.length){const note=document.getElementById("noSlotsMessage");note.hidden=false;note.textContent="There are no published lesson times at the moment. Please check again soon or contact Ms. Oni at onissmartstart@gmail.com.";}
}
form.addEventListener("submit",async e=>{
 e.preventDefault();const button=form.querySelector('button[type="submit"]');
 if(!slotSelect.value){showStatus("Please choose one of the available lesson times.");return;}
 button.disabled=true;button.textContent="Sending request…";
 const {data:bookingId,error}=await supabase.rpc("request_tutoring_slot",{p_child_id:document.getElementById("bookingChild").value,p_slot_id:slotSelect.value,p_subject:document.getElementById("bookingSubject").value,p_lesson_mode:modeSelect.value,p_frequency:document.getElementById("bookingFrequency").value,p_notes:document.getElementById("bookingNotes").value.trim(),p_lesson_duration_minutes:Number(durationSelect.value)});
 button.disabled=false;button.textContent="Send lesson request";
 if(error){showStatus(error.message.includes("slot")?"Sorry, that time has just been taken or is not available for this lesson type. Please choose another.":"We could not send the request: "+error.message);const {data:slots}=await supabase.from("tutor_availability").select("id,starts_at,ends_at,lesson_mode").eq("status","available").gte("starts_at",new Date().toISOString()).order("starts_at",{ascending:true});allSlots=slots||[];renderSlots();return;}
 const {data:notification,error:notificationError}=await supabase.functions.invoke("notify-new-booking",{body:{booking_id:bookingId}});
 form.hidden=true;
 const success=document.createElement("section");success.className="account-card booking-success";success.setAttribute("role","status");
 const title=document.createElement("h2");title.textContent="Your request has been received!";
 const intro=document.createElement("p");intro.textContent="Your selected time is being held while Ms. Oni reviews your request. It is not confirmed yet.";
 const ref=document.createElement("p");ref.className="privacy-note";ref.textContent="Booking reference: "+String(bookingId||"Submitted").toUpperCase();
 const steps=document.createElement("ol");["Ms. Oni will review the request.","You can check its status in your Parent Dashboard.","If approved, you will see a payment button in your Parent Dashboard. The lesson becomes confirmed only after Paystack verifies payment. If declined, the slot will be released."].forEach(t=>{const li=document.createElement("li");li.textContent=t;steps.append(li);});
 const dashboard=document.createElement("a");dashboard.href="dashboard.html";dashboard.className="button primary";dashboard.textContent="View my booking status";
 const another=document.createElement("button");another.type="button";another.className="topic-start";another.textContent="Request another lesson";another.addEventListener("click",()=>{success.remove();form.reset();form.hidden=false;renderSlots();});
 const notice=document.createElement("p");notice.className="privacy-note";notice.textContent=notification?.sent?"Ms. Oni has also been notified by email.":"Your request is saved, but the email to Ms. Oni was not sent: "+(notification?.reason||notificationError?.message||"Please check the email service.");success.append(title,intro,notice,ref,steps,dashboard,another);form.parentElement.append(success);status.hidden=true;window.dispatchEvent(new Event("smartstart:success"));form.reset();renderSlots();
});
init();
