import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));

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
  const zoomUrl=booking.zoom_url||null;
  // Zoom creation is manual. Online lesson emails wait for the tutor to add the meeting link.

  let emailResult:any={sent:false,reason:"The Zoom link will be added manually by the tutor before the parent is emailed."};
  // Online parents must never receive a paid confirmation without the Zoom join link.
  const emailCanSend=booking.lesson_mode!=="Online"||!!zoomUrl;
  if(emailCanSend) {
    const {data:emailClaim}=await admin.from("tutoring_bookings").update({payment_email_status:"sending",payment_email_started_at:new Date().toISOString(),payment_email_recovery_claimed_at:null})
      .eq("id",bookingId).in("payment_email_status",["not_sent","failed"]).select("id").maybeSingle();
    if(emailClaim) {
      emailResult=await sendPaidEmail(admin,booking,email,zoomUrl);
      await admin.from("tutoring_bookings").update({payment_email_status:emailResult.sent?"sent":"failed"}).eq("id",bookingId);
    }
  } else if(booking.lesson_mode==="Online"&&!zoomUrl) {
    emailResult={sent:false,reason:"Payment is confirmed, but the Zoom link is not ready. The owner must retry meeting creation before the parent is emailed."};
  }
  return {zoom_created:false,zoom_error:null,email:emailResult,manual_zoom_required:booking.lesson_mode==="Online"&&!zoomUrl};
}
