import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));

export async function createZoomMeeting(booking: any, admin: any) {
  const accountId=Deno.env.get("ZOOM_ACCOUNT_ID")?.trim();
  const clientId=Deno.env.get("ZOOM_CLIENT_ID")?.trim();
  const clientSecret=Deno.env.get("ZOOM_CLIENT_SECRET")?.trim();
  const hostUserId=Deno.env.get("ZOOM_HOST_USER_ID")?.trim();
  if(!accountId||!clientId||!clientSecret||!hostUserId) throw new Error("Zoom API credentials are not configured.");
  if(!booking.slot_id) throw new Error("This booking has no linked availability slot.");
  const {data:slot,error:slotError}=await admin.from("tutor_availability").select("starts_at,ends_at").eq("id",booking.slot_id).maybeSingle();
  if(slotError||!slot) throw new Error("The booked lesson time could not be found.");
  const tokenResponse=await fetch("https://zoom.us/oauth/token?grant_type=account_credentials&account_id="+encodeURIComponent(accountId),{
    method:"POST",headers:{Authorization:"Basic "+btoa(clientId+":"+clientSecret)}
  });
  const tokenData=await tokenResponse.json().catch(()=>null);
  if(!tokenResponse.ok||!tokenData?.access_token) {
    const zoomCode=typeof tokenData?.error==="string"?tokenData.error:"unknown_error";
    const zoomReason=typeof tokenData?.reason==="string"?tokenData.reason.slice(0,240):"";
    console.error("Zoom OAuth token request rejected",{status:tokenResponse.status,code:zoomCode,reason:zoomReason});
    throw new Error("Zoom OAuth authentication failed (HTTP "+tokenResponse.status+", "+zoomCode+")"+(zoomReason?": "+zoomReason:"")+". Check that the Account ID, Client ID and Client Secret are from the same activated app.");
  }
  const start=new Date(slot.starts_at),end=new Date(slot.ends_at);
  const duration=Math.max(15,Math.round(Number(booking.lesson_duration_minutes||((end.getTime()-start.getTime())/60000))));
  const topic="ONI'S Smart Start tutoring: "+(booking.child_profiles?.nickname||"Learner");
  // Reconcile before creating: Zoom may have created a meeting before a previous function crashed.
  let nextPageToken="";
  let pages=0;
  let existing:any=null;
  do {
    const listUrl=new URL("https://api.zoom.us/v2/users/"+encodeURIComponent(hostUserId)+"/meetings");
    listUrl.searchParams.set("type","scheduled");
    listUrl.searchParams.set("page_size","300");
    if(nextPageToken)listUrl.searchParams.set("next_page_token",nextPageToken);
    const listResponse=await fetch(listUrl.toString(),{headers:{Authorization:"Bearer "+tokenData.access_token}});
    const listData=await listResponse.json().catch(()=>null);
    if(!listResponse.ok||!listData)throw new Error("Zoom meetings could not be checked safely before retrying.");
    existing=(listData.meetings||[]).find((m:any)=>m.topic===topic&&Math.abs(new Date(m.start_time).getTime()-start.getTime())<=60000&&Number(m.duration)===duration)||null;
    nextPageToken=listData.next_page_token||"";
    pages++;
    if(existing||!nextPageToken)break;
  } while(pages<5);
  if(!existing&&nextPageToken)throw new Error("Zoom has too many scheduled meetings to safely check for an existing lesson. Please review Zoom before retrying.");
  if(existing){
    const {error:saveExistingError}=await admin.from("tutoring_bookings").update({
      zoom_url:existing.join_url,zoom_meeting_id:String(existing.id),zoom_creation_status:"created"
    }).eq("id",booking.id).eq("payment_status","paid");
    if(saveExistingError)throw new Error("The existing Zoom meeting was found but its link could not be saved.");
    return existing.join_url as string;
  }
  const meetingResponse=await fetch("https://api.zoom.us/v2/users/"+encodeURIComponent(hostUserId)+"/meetings",{
    method:"POST",
    headers:{Authorization:"Bearer "+tokenData.access_token,"Content-Type":"application/json"},
    body:JSON.stringify({
      topic,
      type:2,
      start_time:start.toISOString(),
      duration,
      timezone:"Africa/Lagos",
      settings:{waiting_room:true,join_before_host:false,host_video:false,participant_video:false}
    })
  });
  const meeting=await meetingResponse.json().catch(()=>null);
  if(!meetingResponse.ok||!meeting?.id||!meeting?.join_url) throw new Error("Zoom could not create the meeting.");
  const {error:saveError}=await admin.from("tutoring_bookings").update({
    zoom_url:meeting.join_url,zoom_meeting_id:String(meeting.id),zoom_creation_status:"created"
  }).eq("id",booking.id).eq("payment_status","paid");
  if(saveError) throw new Error("Zoom meeting was created but its link could not be saved. Please contact the tutor.");
  return meeting.join_url as string;
}

export async function sendPaidEmail(admin:any, booking:any, email:string, zoomUrl:string|null) {
  const key=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("EMAIL_FROM");
  if(!key||!from) return {sent:false,reason:"Email sender is not configured."};
  const {data:profile}=await admin.from("parent_profiles").select("parent_name").eq("id",booking.parent_id).maybeSingle();
  const child=booking.child_profiles?.nickname||"your child";
  const date=booking.preferred_date;
  const zoom=zoomUrl?'<p><a href="'+esc(zoomUrl)+'">Join your Zoom lesson</a></p>':'';
  const html='<div style="font-family:Arial,sans-serif;line-height:1.6;color:#243746"><h2>ONI\'S Smart Start</h2><p>Hello '+esc(profile?.parent_name||"there")+',</p><p>Your tutoring payment has been verified and the lesson for <strong>'+esc(child)+'</strong> is confirmed.</p><p><strong>Subject:</strong> '+esc(booking.subject)+'<br><strong>Date:</strong> '+esc(date)+'<br><strong>Time:</strong> '+esc(booking.preferred_time)+' (Lagos time)<br><strong>Duration:</strong> '+esc(String(booking.lesson_duration_minutes||60))+' minutes<br><strong>Lesson type:</strong> '+esc(booking.lesson_mode)+'</p>'+zoom+'<p>Warm regards,<br>Ms. Oni</p></div>';
  try {
    const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"onis-tutoring-confirmation-"+booking.id+(zoomUrl?"-with-zoom":"-without-zoom")},body:JSON.stringify({from,to:[email],subject:"Tutoring payment confirmed | ONI'S Smart Start",html})});
    return response.ok?{sent:true}:{sent:false,reason:"Payment is confirmed, but the notification email could not be sent."};
  } catch { return {sent:false,reason:"Payment is confirmed, but the email service could not be reached."}; }
}

export async function finalizeTutoringPayment(admin:any, bookingId:string, parentId:string, reference:string, amount:number, email:string) {
  const {data:booking,error}=await admin.from("tutoring_bookings")
    .select("*,child_profiles(nickname)").eq("id",bookingId).eq("parent_id",parentId).maybeSingle();
  if(error||!booking) throw new Error("The tutoring booking could not be found for this parent.");
  if(booking.tutoring_fee_kobo!==amount) throw new Error("The verified amount does not match the approved tutoring fee.");
  if(booking.status!=="awaiting_payment" && !(booking.status==="confirmed"&&booking.payment_status==="paid"&&booking.paystack_reference===reference)) {
    throw new Error("This tutoring request is not awaiting payment.");
  }
  if(booking.payment_status!=="paid") {
    const {error:updateError}=await admin.from("tutoring_bookings").update({
      status:"confirmed",payment_status:"paid",paystack_reference:reference
    }).eq("id",bookingId).eq("parent_id",parentId).eq("status","awaiting_payment");
    if(updateError) throw new Error("Payment was verified but the booking could not be confirmed.");
  }
  let zoomUrl=booking.zoom_url||null;
  let zoomError:string|null=null;
  let zoomPending=false;
  if(booking.lesson_mode==="Online"&&!zoomUrl) {
    const {data:claim}=await admin.from("tutoring_bookings").update({zoom_creation_status:"creating",zoom_creation_started_at:new Date().toISOString()})
      .eq("id",bookingId).eq("zoom_creation_status","not_started").select("id").maybeSingle();
    if(claim) {
      try { zoomUrl=await createZoomMeeting(booking,admin); }
      catch(e) {
        zoomError=e instanceof Error?e.message:"Zoom meeting creation failed.";
        await admin.from("tutoring_bookings").update({zoom_creation_status:"failed"}).eq("id",bookingId);
      }
    } else {
      const {data:latest}=await admin.from("tutoring_bookings").select("zoom_url,zoom_creation_status").eq("id",bookingId).maybeSingle();
      zoomUrl=latest?.zoom_url||null;
      if(!zoomUrl&&latest?.zoom_creation_status==="failed") zoomError="Zoom meeting creation needs owner attention.";
      if(!zoomUrl&&latest?.zoom_creation_status==="creating") zoomPending=true;
    }
  }
  let emailResult:any={sent:false,reason:zoomPending?"The Zoom meeting is still being prepared. The confirmation email will follow when its link is ready.":"The payment notification is already being processed."};
  // Online parents must never receive a paid confirmation without the Zoom join link.
  const emailCanSend=!zoomPending&&(booking.lesson_mode!=="Online"||!!zoomUrl);
  if(emailCanSend) {
    const {data:emailClaim}=await admin.from("tutoring_bookings").update({payment_email_status:"sending",payment_email_started_at:new Date().toISOString(),payment_email_recovery_claimed_at:null})
      .eq("id",bookingId).in("payment_email_status",["not_sent","failed"]).select("id").maybeSingle();
    if(emailClaim) {
      emailResult=await sendPaidEmail(admin,booking,email,zoomUrl);
      await admin.from("tutoring_bookings").update({payment_email_status:emailResult.sent?"sent":"failed"}).eq("id",bookingId);
    }
  } else if(booking.lesson_mode==="Online"&&!zoomUrl&&!zoomPending) {
    emailResult={sent:false,reason:"Payment is confirmed, but the Zoom link is not ready. The owner must retry meeting creation before the parent is emailed."};
  }
  return {zoom_created:!!zoomUrl,zoom_error:zoomError,email:emailResult};
}
