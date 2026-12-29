import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendPaidEmail, createZoomMeeting } from "../_shared/tutoring-payment.ts";

const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const secret=Deno.env.get("WORKFLOW_RECOVERY_SECRET");
 if(!secret||req.headers.get("x-recovery-secret")!==secret)return reply({error:"Not authorised."},401);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key)return reply({error:"Server configuration is incomplete."},503);
 const admin=createClient(url,key);
 const now=Date.now();
 const recentCutoff=new Date(now-20*60*1000).toISOString();
 const safeWindowCutoff=new Date(now-23*60*60*1000).toISOString();

 // Recover interrupted email sends, but never send an online lesson email without its Zoom URL.
 const {data:staleEmails,error}=await admin.from("tutoring_bookings")
  .select("*,child_profiles(nickname)")
  .eq("status","confirmed").eq("payment_status","paid").eq("payment_email_status","sending")
  .lt("payment_email_started_at",recentCutoff).gt("payment_email_started_at",safeWindowCutoff)
  .or("payment_email_recovery_claimed_at.is.null,payment_email_recovery_claimed_at.lt."+recentCutoff).limit(50);
 if(error)return reply({error:"Could not inspect pending email tasks."},500);
 const results=[];
 for(const booking of staleEmails||[]){
  if(booking.lesson_mode==="Online"&&!booking.zoom_url)continue;
  const {data:claim}=await admin.from("tutoring_bookings").update({payment_email_recovery_claimed_at:new Date().toISOString()})
   .eq("id",booking.id).eq("payment_email_status","sending")
   .eq("payment_email_started_at",booking.payment_email_started_at)
   .or("payment_email_recovery_claimed_at.is.null,payment_email_recovery_claimed_at.lt."+recentCutoff).select("id").maybeSingle();
  if(!claim)continue;
  const {data:user}=await admin.auth.admin.getUserById(booking.parent_id);
  const email=user?.user?.email||"";
  const result=email?await sendPaidEmail(admin,booking,email,booking.zoom_url||null):{sent:false,reason:"Parent email could not be found."};
  await admin.from("tutoring_bookings").update({payment_email_status:result.sent?"sent":"failed"}).eq("id",booking.id).eq("payment_email_status","sending");
  results.push({booking_id:booking.id,email_sent:result.sent});
 }

 // Recover paid online lessons whose Zoom creation was interrupted.
 const {data:staleZoom,error:zoomError}=await admin.from("tutoring_bookings")
  .select("*,child_profiles(nickname)").eq("status","confirmed").eq("payment_status","paid").eq("lesson_mode","Online")
  .eq("zoom_creation_status","creating").lt("zoom_creation_started_at",recentCutoff).limit(50);
 if(zoomError)return reply({error:"Could not inspect pending Zoom tasks."},500);
 let zoomRecovered=0,zoomFailed=0,zoomEmailsSent=0,zoomEmailsFailed=0;
 for(const booking of staleZoom||[]){
  const claimedAt=new Date().toISOString();
  const {data:claim}=await admin.from("tutoring_bookings").update({zoom_creation_started_at:claimedAt})
   .eq("id",booking.id).eq("zoom_creation_status","creating")
   .eq("zoom_creation_started_at",booking.zoom_creation_started_at).select("id").maybeSingle();
  if(!claim)continue;
  try{
   await createZoomMeeting({...booking,zoom_creation_started_at:claimedAt},admin);
   zoomRecovered++;
   const {data:latest}=await admin.from("tutoring_bookings")
    .select("*,child_profiles(nickname)").eq("id",booking.id).eq("status","confirmed").eq("payment_status","paid").maybeSingle();
   if(latest?.zoom_url&&["not_sent","failed"].includes(latest.payment_email_status||"not_sent")){
    const {data:emailClaim}=await admin.from("tutoring_bookings").update({
      payment_email_status:"sending",payment_email_started_at:new Date().toISOString(),payment_email_recovery_claimed_at:null
    }).eq("id",booking.id).in("payment_email_status",["not_sent","failed"]).select("id").maybeSingle();
    if(emailClaim){
     const {data:user}=await admin.auth.admin.getUserById(booking.parent_id);
     const email=user?.user?.email||"";
     const emailResult=email?await sendPaidEmail(admin,latest,email,latest.zoom_url):{sent:false,reason:"Parent email could not be found."};
     await admin.from("tutoring_bookings").update({payment_email_status:emailResult.sent?"sent":"failed"}).eq("id",booking.id).eq("payment_email_status","sending");
     if(emailResult.sent)zoomEmailsSent++;else zoomEmailsFailed++;
    }
   }
  }catch(error){
   await admin.from("tutoring_bookings").update({zoom_creation_status:"failed"})
    .eq("id",booking.id).eq("zoom_creation_status","creating").eq("zoom_creation_started_at",claimedAt);
   zoomFailed++;
  }
 }
 return reply({success:true,recovered_emails:results,zoom_recovered:zoomRecovered,zoom_needs_owner_review:zoomFailed,zoom_emails_sent:zoomEmailsSent,zoom_emails_failed:zoomEmailsFailed});
});
