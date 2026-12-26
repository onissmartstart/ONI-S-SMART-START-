import {createClient} from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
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
  const {data:booking,error:readError}=await admin.from("tutoring_bookings").select("slot_id").eq("id",body.booking_id).maybeSingle();
  if(readError||!booking)return reply({error:"Could not find this booking."},404);
  const {error}=await admin.from("tutoring_bookings").update({status:body.status,tutor_response:String(body.tutor_response||"").slice(0,500)}).eq("id",body.booking_id);
  if(error)return reply({error:"Could not update the booking."},500);
  if(body.status==="declined"&&booking.slot_id){const {error:slotError}=await admin.from("tutor_availability").update({status:"available"}).eq("id",booking.slot_id);if(slotError)return reply({error:"Booking was declined, but its time could not be reopened. Please check availability."},500);}
  return reply({success:true});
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
