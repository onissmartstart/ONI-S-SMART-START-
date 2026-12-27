import {createClient} from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
function validZoomUrl(value:unknown){if(typeof value!=="string"||!value.trim())return false;try{const u=new URL(value);return u.protocol==="https:"&&(u.hostname==="zoom.us"||u.hostname.endsWith(".zoom.us"));}catch{return false;}}
async function sendDecisionEmail(admin:any,booking:any,status:string,zoomUrl:string|null,tutorResponse:string){
 const key=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("EMAIL_FROM");
 if(!key||!from)return {sent:false,reason:"Email is not configured yet."};
 const {data:userData,error:userError}=await admin.auth.admin.getUserById(booking.parent_id);
 const email=userData?.user?.email;if(userError||!email)return {sent:false,reason:"Parent email address could not be found."};
 const child=booking.child_profiles?.nickname||"your child";
 const date=new Date(booking.preferred_date+"T00:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 const confirmed=status==="confirmed";
 const subject=confirmed?"Tutoring lesson confirmed | ONI'S Smart Start":"Tutoring request update | ONI'S Smart Start";
 const message=confirmed
  ? `Hello ${esc(booking.parent_profiles?.parent_name||"there")},<br><br>Good news! The tutoring request for <strong>${esc(child)}</strong> has been confirmed.<br><br><strong>Subject:</strong> ${esc(booking.subject)}<br><strong>Date:</strong> ${esc(date)}<br><strong>Time:</strong> ${esc(booking.preferred_time)} (Lagos time)<br><strong>Lesson type:</strong> ${esc(booking.lesson_mode)}<br><strong>Frequency:</strong> ${esc(booking.frequency)}${zoomUrl?`<br><br><a href="${esc(zoomUrl)}" style="display:inline-block;padding:12px 20px;background:#2878b9;color:#fff;text-decoration:none;border-radius:8px">Join Zoom lesson</a><br><br>If the button does not open, copy this link:<br>${esc(zoomUrl)}`:""}`
  : `Hello ${esc(booking.parent_profiles?.parent_name||"there")},<br><br>Thank you for requesting tutoring for <strong>${esc(child)}</strong>. Unfortunately, the requested slot could not be confirmed.<br><br><strong>Requested date:</strong> ${esc(date)}<br><strong>Requested time:</strong> ${esc(booking.preferred_time)}<br><strong>Subject:</strong> ${esc(booking.subject)}<br><br>${esc(tutorResponse||"Please choose another available time or contact Ms. Oni.")}<br><br>You may return to your Parent Dashboard to request another slot.`;
 const html=`<div style="font-family:Arial,sans-serif;line-height:1.6;color:#243746;max-width:620px;margin:auto"><h2 style="color:#173b5b">ONI'S Smart Start</h2><p>${message}</p><p style="margin-top:28px">Warm regards,<br>Ms. Oni<br>ONI'S Smart Start</p></div>`;
 const res=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to:[email],subject,html})});
 if(!res.ok){const detail=await res.text();console.error("Resend error",res.status,detail);return {sent:false,reason:"The booking was updated, but the email provider could not send the notification."};}
 return {sent:true};
}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const auth=req.headers.get("Authorization")||"";
 const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user}}=await userClient.auth.getUser();
 if(!user)return reply({error:"Please sign in."},401);
 const admin=createClient(url,service);
 const {data:role}=await admin.from("tutor_admins").select("user_id").eq("user_id",user.id).maybeSingle();
 if(!role)return reply({error:"This account is not authorised for the tutor dashboard."},403);
 const body=await req.json();
 if(body.action==="list"){
  const [b,s]=await Promise.all([admin.from("tutoring_bookings").select("*,child_profiles(nickname,age_band),parent_profiles(parent_name)").order("created_at",{ascending:false}),admin.from("tutor_availability").select("*").order("starts_at",{ascending:true}).gte("starts_at",new Date().toISOString())]);
  if(b.error||s.error)return reply({error:"Could not load your tutor data."},500);
  return reply({bookings:b.data,slots:s.data});
 }
 if(body.action==="update_booking"){
  if(!["confirmed","declined"].includes(body.status)||typeof body.booking_id!=="string")return reply({error:"Invalid booking update."},400);
  const {data:booking,error:readError}=await admin.from("tutoring_bookings").select("*,child_profiles(nickname),parent_profiles(parent_name)").eq("id",body.booking_id).maybeSingle();
  if(readError||!booking)return reply({error:"Could not find this booking."},404);
  if(booking.status!=="pending")return reply({error:"This request has already been processed. Refresh the dashboard."},409);
  const zoomUrl=body.status==="confirmed"&&booking.lesson_mode==="Online"?String(body.zoom_url||"").trim():null;
  if(body.status==="confirmed"&&booking.lesson_mode==="Online"&&!validZoomUrl(zoomUrl))return reply({error:"Please enter a valid HTTPS Zoom meeting link before confirming this online lesson."},400);
  const tutorResponse=String(body.tutor_response||"").slice(0,500);
  const {error}=await admin.from("tutoring_bookings").update({status:body.status,tutor_response:tutorResponse,zoom_url:zoomUrl}).eq("id",body.booking_id).eq("status","pending");
  if(error)return reply({error:"Could not update the booking."},500);
  if(body.status==="declined"&&booking.slot_id){const {error:slotError}=await admin.from("tutor_availability").update({status:"available"}).eq("id",booking.slot_id);if(slotError)return reply({error:"Booking was declined, but its time could not be reopened. Please check availability."},500);}
  const email=await sendDecisionEmail(admin,booking,body.status,zoomUrl,tutorResponse);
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
