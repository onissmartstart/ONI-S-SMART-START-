import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const secret=Deno.env.get("WORKFLOW_RECOVERY_SECRET");
 if(!secret||req.headers.get("x-recovery-secret")!==secret)return reply({error:"Not authorised."},401);
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),resend=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("EMAIL_FROM");
 if(!url||!key||!resend||!from)return reply({error:"Server configuration is incomplete."},503);
 const admin=createClient(url,key),cutoff=new Date(Date.now()-20*60*1000).toISOString();
 const {data:rows,error}=await admin.from("tutoring_bookings").select("*,child_profiles(nickname)").eq("status","confirmed").eq("payment_status","paid").eq("payment_email_status","sending").lt("payment_email_started_at",cutoff).or("lesson_mode.eq.Home visit,and(lesson_mode.eq.Online,zoom_url.not.is.null)").limit(50);
 if(error)return reply({error:"Could not inspect pending email tasks."},500);
 const results=[];
 for(const b of rows||[]){
  const {data:claim}=await admin.from("tutoring_bookings").update({payment_email_started_at:new Date().toISOString()}).eq("id",b.id).eq("payment_email_status","sending").eq("payment_email_started_at",b.payment_email_started_at).select("id").maybeSingle();
  if(!claim)continue;
  const {data:u}=await admin.auth.admin.getUserById(b.parent_id),email=u?.user?.email||"";
  if(!email){await admin.from("tutoring_bookings").update({payment_email_status:"failed"}).eq("id",b.id);results.push({booking_id:b.id,sent:false});continue;}
  const {data:profile}=await admin.from("parent_profiles").select("parent_name").eq("id",b.parent_id).maybeSingle();
  const zoom=b.zoom_url?'<p><a href="'+esc(b.zoom_url)+'">Join your Zoom lesson</a></p>':"";
  const html='<div style="font-family:Arial,sans-serif;line-height:1.6;color:#243746"><h2>ONI\'S Smart Start</h2><p>Hello '+esc(profile?.parent_name||"there")+',</p><p>Your tutoring payment has been verified and the lesson for <strong>'+esc(b.child_profiles?.nickname||"your child")+'</strong> is confirmed.</p><p><strong>Subject:</strong> '+esc(b.subject)+'<br><strong>Date:</strong> '+esc(b.preferred_date)+'<br><strong>Time:</strong> '+esc(b.preferred_time)+' (Lagos time)<br><strong>Duration:</strong> '+esc(String(b.lesson_duration_minutes||60))+' minutes<br><strong>Lesson type:</strong> '+esc(b.lesson_mode)+'</p>'+zoom+'<p>Warm regards,<br>Ms. Oni</p></div>';
  const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+resend,"Content-Type":"application/json","Idempotency-Key":"onis-tutoring-confirmation-"+b.id+(b.zoom_url?"-with-zoom":"-without-zoom")},body:JSON.stringify({from,to:[email],subject:"Tutoring payment confirmed | ONI'S Smart Start",html})});
  await admin.from("tutoring_bookings").update({payment_email_status:r.ok?"sent":"failed"}).eq("id",b.id).eq("payment_email_status","sending");
  results.push({booking_id:b.id,sent:r.ok});
 }
 return reply({success:true,recovered_emails:results,zoom_automation:"disabled"});
});