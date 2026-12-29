import {createClient} from "https://esm.sh/@supabase/supabase-js@2";
import {createZoomMeeting,sendPaidEmail,finalizeTutoringPayment} from "../_shared/tutoring-payment.ts";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
async function sendDecisionEmail(admin:any,booking:any,status:string,tutorResponse:string){
 const key=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("EMAIL_FROM");
 if(!key||!from)return {sent:false,reason:"Email is not configured yet."};
 let userData:any=null;let userError:any=null;
 for(let attempt=0;attempt<2;attempt++){
  const lookup=await admin.auth.admin.getUserById(booking.parent_id);
  userData=lookup.data;userError=lookup.error;
  if(userData?.user?.email)break;
  if(attempt===0)await new Promise(resolve=>setTimeout(resolve,250));
 }
 const email=userData?.user?.email;if(userError||!email){console.error("Parent email lookup failed",booking.parent_id,userError?.message||"No email on auth user");return {sent:false,reason:"The parent account email could not be retrieved. Please retry the notification."};}
 const child=booking.child_profiles?.nickname||"your child";
 const date=new Date(booking.preferred_date+"T00:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 const approved=status==="awaiting_payment";
 const {data:bank}=approved?await admin.from("tutor_bank_details").select("*").maybeSingle():{data:null};
 const pay=bank?"<br><br><strong>Bank:</strong> "+esc(bank.bank_name)+"<br><strong>Account name:</strong> "+esc(bank.account_name)+"<br><strong>Account number:</strong> "+esc(bank.account_number)+"<br><strong>Booking reference:</strong> ONI-"+booking.id.slice(0,8).toUpperCase():"<br><br>Bank details are in your Parent Dashboard.";
 const subject=approved?"Tutoring request approved. Payment required | ONI'S Smart Start":"Tutoring request update | ONI'S Smart Start";
 const body=approved
  ? "Hello "+esc(booking.parent_profiles?.parent_name||"there")+",<br><br>Ms. Oni has approved the tutoring request for <strong>"+esc(child)+"</strong>.<br><br><strong>Subject:</strong> "+esc(booking.subject)+"<br><strong>Date:</strong> "+esc(date)+"<br><strong>Time:</strong> "+esc(booking.preferred_time)+" (Lagos time)<br><strong>Duration:</strong> "+esc(String(booking.lesson_duration_minutes||60))+" minutes<br><strong>Lesson type:</strong> "+esc(booking.lesson_mode)+"<br><strong>Approved fee:</strong> ₦"+(Number(booking.tutoring_fee_kobo||0)/100).toLocaleString("en-NG")+""+pay+"<br><br>Please transfer the fee using the booking reference, then email your proof of payment to onissmartstart@gmail.com. After sending it, please wait for another email from Mrs Oni. She will confirm your payment and let you know when your Zoom meeting link is available on the website."
  : "Hello "+esc(booking.parent_profiles?.parent_name||"there")+",<br><br>Thank you for requesting tutoring for <strong>"+esc(child)+"</strong>. Unfortunately, the requested slot could not be confirmed.<br><br><strong>Requested date:</strong> "+esc(date)+"<br><strong>Requested time:</strong> "+esc(booking.preferred_time)+"<br><strong>Subject:</strong> "+esc(booking.subject)+"<br><br>"+esc(tutorResponse||"Please choose another available time or contact Ms. Oni.")+"<br><br>You may return to your Parent Dashboard to request another slot.";
 const html="<div style=\"font-family:Arial,sans-serif;line-height:1.6;color:#243746;max-width:620px;margin:auto\"><h2 style=\"color:#173b5b\">ONI'S Smart Start</h2><p>"+body+"</p><p style=\"margin-top:28px\">Warm regards,<br>Ms. Oni<br>ONI'S Smart Start</p></div>";
 const res=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"onis-booking-decision-"+booking.id+"-"+status},body:JSON.stringify({from,to:[email],subject,html})});
 if(!res.ok){console.error("Resend error",res.status,await res.text());return {sent:false,reason:"The booking was updated, but the email provider could not send the notification."};}
 return {sent:true};
}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!service)return reply({error:"Server configuration is incomplete."},503);
 const auth=req.headers.get("Authorization")||"";
 const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user}}=await userClient.auth.getUser();
 if(!user)return reply({error:"Please sign in."},401);
 const admin=createClient(url,service);
 const {data:role}=await admin.from("tutor_admins").select("user_id").eq("user_id",user.id).maybeSingle();
 if(!role)return reply({error:"This account is not authorised for the tutor dashboard."},403);
 let body:any;try{body=await req.json();}catch{return reply({error:"Invalid request body."},400);}
 if(body.action==="list"){
  const [b,s]=await Promise.all([admin.from("tutoring_bookings").select("*,child_profiles(nickname,age_band),parent_profiles(parent_name)").order("created_at",{ascending:false}),admin.from("tutor_availability").select("*").order("starts_at",{ascending:true}).gte("starts_at",new Date().toISOString())]);
  if(b.error||s.error)return reply({error:"Could not load your tutor data."},500);
  return reply({bookings:b.data,slots:s.data});
 }
 if(body.action==="update_booking"){
  if(!["awaiting_payment","declined"].includes(body.status)||typeof body.booking_id!=="string")return reply({error:"Invalid booking update."},400);
  const {data:booking,error:readError}=await admin.from("tutoring_bookings").select("*,child_profiles(nickname),parent_profiles(parent_name)").eq("id",body.booking_id).maybeSingle();
  if(readError||!booking)return reply({error:"Could not find this booking."},404);
  if(booking.status!=="pending")return reply({error:"This request has already been processed. Refresh the dashboard."},409);
  let fee=0;
  if(body.status==="awaiting_payment"){
   const minutes=Number(booking.lesson_duration_minutes||60);
   if(!Number.isFinite(minutes)||![30,45,60,90,120].includes(minutes))return reply({error:"The selected lesson length is invalid."},400);
   fee=Math.max(1000000,Math.round(minutes/60*1000000));
  }
  const tutorResponse=String(body.tutor_response||"").slice(0,500);
  const update:any={status:body.status,tutor_response:tutorResponse};
  if(body.status==="awaiting_payment"){update.tutoring_fee_kobo=fee;update.payment_status="unpaid";}
  const {data:updated,error}=await admin.from("tutoring_bookings").update(update)
   .eq("id",body.booking_id).eq("status","pending").select("id").maybeSingle();
  if(error)return reply({error:"Could not update the booking."},500);
  if(!updated)return reply({error:"This request has already been processed. Refresh the dashboard."},409);
  if(body.status==="declined"&&booking.slot_id){const {error:slotError}=await admin.from("tutor_availability").update({status:"available"}).eq("id",booking.slot_id);if(slotError)return reply({error:"Booking was declined, but its time could not be reopened. Please check availability."},500);}
  const updatedBooking={...booking,...update};
  const email=await sendDecisionEmail(admin,updatedBooking,body.status,tutorResponse);
  return reply({success:true,email});
 }
 if(body.action==="confirm_payment"){
  if(typeof body.booking_id!=="string")return reply({error:"Invalid booking."},400);
  const {data:b}=await admin.from("tutoring_bookings").select("id,parent_id,status,tutoring_fee_kobo").eq("id",body.booking_id).maybeSingle();
  if(!b||b.status!=="awaiting_payment")return reply({error:"This booking is not awaiting payment. Refresh the dashboard."},409);
  const {data:parent}=await admin.auth.admin.getUserById(b.parent_id);
  try{
   const result=await finalizeTutoringPayment(admin,b.id,b.parent_id,"BANK-"+b.id,b.tutoring_fee_kobo,parent?.user?.email||"");
   return reply({success:true,...result});
  }catch(e){return reply({error:e instanceof Error?e.message:"Payment could not be confirmed."},500);}
 }
 if(body.action==="retry_zoom"){
  if(typeof body.booking_id!=="string")return reply({error:"Invalid booking."},400);
  const {data:booking,error}=await admin.from("tutoring_bookings").select("*,child_profiles(nickname)").eq("id",body.booking_id).maybeSingle();
  if(error||!booking)return reply({error:"Could not find this booking."},404);
  if(booking.status!=="confirmed"||booking.payment_status!=="paid"||booking.lesson_mode!=="Online"||booking.zoom_url)return reply({error:"Only paid online lessons without a Zoom link can be retried."},409);
  const {data:claim}=await admin.from("tutoring_bookings").update({zoom_creation_status:"creating",zoom_creation_started_at:new Date().toISOString()}).eq("id",booking.id).in("zoom_creation_status",["failed","not_started"]).select("id").maybeSingle();
  if(!claim)return reply({error:"Zoom creation is already running or this lesson already has a link. Refresh the dashboard."},409);
  try{
   const zoomUrl=await createZoomMeeting(booking,admin);
   const {data:parent}=await admin.auth.admin.getUserById(booking.parent_id);
   const email=await sendPaidEmail(admin,booking,parent?.user?.email||"",zoomUrl);
   await admin.from("tutoring_bookings").update({
    payment_email_status:email.sent?"sent":"failed",
    payment_email_started_at:new Date().toISOString(),
    payment_email_recovery_claimed_at:null
   }).eq("id",booking.id).eq("status","confirmed").eq("payment_status","paid");
   return reply({success:true,email});
  }catch(e){
   await admin.from("tutoring_bookings").update({zoom_creation_status:"failed"}).eq("id",booking.id);
   return reply({error:e instanceof Error?e.message:"Zoom meeting could not be created."},502);
  }
 }
 if(body.action==="retry_email"){
  if(typeof body.booking_id!=="string")return reply({error:"Invalid booking."},400);
  const {data:booking,error}=await admin.from("tutoring_bookings").select("*,child_profiles(nickname)").eq("id",body.booking_id).maybeSingle();
  if(error||!booking)return reply({error:"Could not find this booking."},404);
  if(booking.status!=="confirmed"||booking.payment_status!=="paid")return reply({error:"Only paid, confirmed lessons can have their notification resent."},409);
  if(booking.lesson_mode==="Online"&&!booking.zoom_url)return reply({error:"Create the Zoom meeting before resending the lesson email."},409);
  const {data:claim}=await admin.from("tutoring_bookings").update({payment_email_status:"sending",payment_email_started_at:new Date().toISOString(),payment_email_recovery_claimed_at:null})
   .eq("id",booking.id).eq("payment_email_status","failed").select("id").maybeSingle();
  if(!claim)return reply({error:"The email is already being processed or does not need a retry. Refresh the dashboard."},409);
  const {data:parent}=await admin.auth.admin.getUserById(booking.parent_id);
  const email=await sendPaidEmail(admin,booking,parent?.user?.email||"",booking.zoom_url||null);
  await admin.from("tutoring_bookings").update({payment_email_status:email.sent?"sent":"failed"}).eq("id",booking.id);
  return reply({success:true,email});
 }
 if(body.action==="add_slot"){
  const start=new Date(body.starts_at),end=new Date(body.ends_at);
  if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||end<=start||start<=new Date())return reply({error:"Choose a future time and a valid end time."},400);
  if(!["Online","Home visit","Both"].includes(body.lesson_mode))return reply({error:"Choose a valid lesson type."},400);
  const {data:overlap}=await admin.from("tutor_availability").select("id").lt("starts_at",end.toISOString()).gt("ends_at",start.toISOString()).limit(1);
  if(overlap?.length)return reply({error:"That time overlaps an existing availability slot."},409);
  const {error}=await admin.from("tutor_availability").insert({starts_at:start.toISOString(),ends_at:end.toISOString(),lesson_mode:body.lesson_mode,status:"available",created_by:user.id});
  if(error)return reply({error:"Could not add this slot."},500);
  return reply({success:true});
 }
 if(body.action==="delete_slot"){
  if(typeof body.slot_id!=="string")return reply({error:"Invalid slot."},400);
  const {error}=await admin.from("tutor_availability").delete().eq("id",body.slot_id).eq("status","available");
  if(error)return reply({error:"Could not remove slot."},500);
  return reply({success:true});
 }
 return reply({error:"Unknown action."},400);
});
