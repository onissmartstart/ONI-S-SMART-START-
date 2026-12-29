import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const origin="https://onissmartstart.github.io";
const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed."},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!service)return reply({error:"Server configuration is incomplete."},503);
 const auth=req.headers.get("Authorization")||"";
 const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user},error:authError}=await userClient.auth.getUser();
 if(authError||!user)return reply({error:"Please sign in again."},401);
 const admin=createClient(url,service);
 const {data:adminUser}=await admin.from("tutor_admins").select("user_id").eq("user_id",user.id).maybeSingle();
 if(!adminUser)return reply({error:"You are not authorised to manage tutoring links."},403);
 let body:{booking_id?:string;zoom_url?:string};try{body=await req.json();}catch{return reply({error:"Invalid request."},400);}
 if(typeof body.booking_id!=="string"||typeof body.zoom_url!=="string")return reply({error:"Booking and Zoom link are required."},400);
 let parsed:URL;try{parsed=new URL(body.zoom_url.trim());}catch{return reply({error:"Enter a valid Zoom meeting URL."},400);}
 if(parsed.protocol!=="https:"||!(parsed.hostname==="zoom.us"||parsed.hostname.endsWith(".zoom.us")))return reply({error:"Only a secure Zoom meeting link is accepted."},400);
 const {data:booking,error}=await admin.from("tutoring_bookings").select("*,child_profiles(nickname),parent_profiles(parent_name)").eq("id",body.booking_id).maybeSingle();
 if(error||!booking)return reply({error:"Booking not found."},404);
 if(booking.lesson_mode!=="Online"||booking.status!=="confirmed"||booking.payment_status!=="paid")return reply({error:"A Zoom link can only be added to a confirmed, paid online lesson."},409);
 const {error:saveError}=await admin.from("tutoring_bookings").update({zoom_url:parsed.toString(),zoom_creation_status:"created"}).eq("id",booking.id).eq("status","confirmed").eq("payment_status","paid");
 if(saveError)return reply({error:"The Zoom link could not be saved."},500);
 const {data:parent}=await admin.auth.admin.getUserById(booking.parent_id);
 const email=parent?.user?.email;
 const key=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("EMAIL_FROM");
 if(!email||!key||!from)return reply({success:true,email_sent:false,message:"Zoom link saved. Parent email could not be sent because the email recipient or sender configuration is unavailable."});
 const {data:profile}=await admin.from("parent_profiles").select("parent_name").eq("id",booking.parent_id).maybeSingle();
 const html='<div style="font-family:Arial,sans-serif;line-height:1.6;color:#243746"><h2>ONI\'S Smart Start</h2><p>Hello '+esc(profile?.parent_name||"there")+',</p><p>Your online lesson for <strong>'+esc(booking.child_profiles?.nickname||"your child")+'</strong> is confirmed and your Zoom link is ready.</p><p><strong>Subject:</strong> '+esc(booking.subject)+'<br><strong>Date:</strong> '+esc(booking.preferred_date)+'<br><strong>Time:</strong> '+esc(booking.preferred_time)+' (Lagos time)<br><strong>Duration:</strong> '+esc(String(booking.lesson_duration_minutes||60))+' minutes</p><p><a href="'+esc(parsed.toString())+'">Join your Zoom lesson</a></p><p>Warm regards,<br>Ms. Oni</p></div>';
 const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"onis-manual-zoom-"+booking.id+"-"+parsed.toString()},body:JSON.stringify({from,to:[email],subject:"Your online lesson Zoom link | ONI'S Smart Start",html})});
 await admin.from("tutoring_bookings").update({payment_email_status:sent.ok?"sent":"failed"}).eq("id",booking.id);
 return reply({success:true,email_sent:sent.ok,message:sent.ok?"Zoom link saved and emailed to the parent.":"Zoom link saved, but the email could not be sent. You can retry after checking email settings."});
});