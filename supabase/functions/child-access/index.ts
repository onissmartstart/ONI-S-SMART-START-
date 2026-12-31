import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"https://onissmartstart.github.io","Vary":"Origin","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type, x-child-session","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const hex=(bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
async function hash(value:string){const data=new TextEncoder().encode(value);return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",data)));}
function randomHex(size=32){const bytes=new Uint8Array(size);crypto.getRandomValues(bytes);return hex(bytes);}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!service)return reply({error:"Server configuration is incomplete."},503);
 const admin=createClient(url,service);
 let body:any;try{body=await req.json();}catch{return reply({error:"Invalid request."},400);}
 if(body.action==="redeem"){
  const code=String(body.code||"").replace(/\s/g,"");
  if(!/^\d{8}$/.test(code))return reply({error:"Enter the eight-digit code from the parent device."},400);
  const codeHash=await hash(code);
  const {data:pair}=await admin.from("child_access_pairings").select("id,parent_id,child_id,expires_at").eq("code_hash",codeHash).is("consumed_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(!pair)return reply({error:"That code has expired or has already been used. Ask the parent to create a new one."},404);
  const {data:premium}=await admin.from("memberships").select("id").eq("parent_id",pair.parent_id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
  if(!premium){const {count}=await admin.from("child_access_sessions").select("id",{count:"exact",head:true}).eq("parent_id",pair.parent_id).is("revoked_at",null).gt("expires_at",new Date().toISOString());if((count||0)>=1)return reply({error:"Smart Start Explorer includes one connected device. End the existing connection or upgrade to Smart Start Plus for multiple devices."},403);}
  const {data:claimed}=await admin.from("child_access_pairings").update({consumed_at:new Date().toISOString()}).eq("id",pair.id).is("consumed_at",null).select("id").maybeSingle();
  if(!claimed)return reply({error:"That code has already been used. Ask the parent for a new one."},409);
  const token=randomHex(32),tokenHash=await hash(token),expiresAt=new Date(Date.now()+30*24*60*60*1000).toISOString();
  const {data:child}=await admin.from("child_profiles").select("id,nickname,age_band,focus_department").eq("id",pair.child_id).eq("parent_id",pair.parent_id).maybeSingle();
  if(!child)return reply({error:"This child profile is no longer available."},404);
  const {error}=await admin.from("child_access_sessions").insert({parent_id:pair.parent_id,child_id:pair.child_id,token_hash:tokenHash,expires_at:expiresAt});
  if(error)return reply({error:"Could not start the child learning session. Please try a new code."},500);
  return reply({success:true,token,expires_at:expiresAt,child});
 }
 if(body.action==="validate"){
  const token=req.headers.get("x-child-session")||"";
  if(!/^[a-f0-9]{64}$/.test(token))return reply({error:"Child session is missing."},401);
  const {data:session}=await admin.from("child_access_sessions").select("id,child_id,parent_id").eq("token_hash",await hash(token)).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(!session)return reply({error:"This child session has expired or been ended."},401);
  const {data:premium}=await admin.from("memberships").select("id").eq("parent_id",session.parent_id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
  if(!premium){
   const {data:primary}=await admin.from("child_profiles").select("id").eq("parent_id",session.parent_id).order("created_at",{ascending:true}).limit(1).maybeSingle();
   if(primary&&primary.id!==session.child_id){await admin.from("child_access_sessions").update({revoked_at:new Date().toISOString()}).eq("id",session.id);return reply({error:"Smart Start Explorer includes one child profile. Renew Smart Start Plus to reconnect this child's learning space."},403);}
   const {data:oldest}=await admin.from("child_access_sessions").select("id").eq("parent_id",session.parent_id).is("revoked_at",null).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:true}).limit(1).maybeSingle();
   if(oldest&&oldest.id!==session.id){await admin.from("child_access_sessions").update({revoked_at:new Date().toISOString()}).eq("id",session.id);return reply({error:"Smart Start Explorer includes one connected device. Renew Smart Start Plus to use multiple devices."},403);}
  }
  const {data:child}=await admin.from("child_profiles").select("id,nickname,age_band,focus_department").eq("id",session.child_id).eq("parent_id",session.parent_id).maybeSingle();
  if(!child)return reply({error:"This child profile is no longer available."},404);
  await admin.from("child_access_sessions").update({last_seen_at:new Date().toISOString()}).eq("id",session.id);
  return reply({success:true,child});
 }
 if(body.action==="progress"){
  const token=req.headers.get("x-child-session")||"";
  let childId="",parentId="",sessionId="";
  if(/^[a-f0-9]{64}$/.test(token)){
   const {data:session}=await admin.from("child_access_sessions").select("id,child_id,parent_id").eq("token_hash",await hash(token)).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
   if(!session)return reply({error:"This child session has expired. Ask your parent to connect this device again."},401);
   childId=session.child_id;parentId=session.parent_id;sessionId=session.id;
  }else{
   const auth=req.headers.get("Authorization")||"";
   const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
   const {data:{user}}=await userClient.auth.getUser();
   if(!user)return reply({error:"Please sign in or connect this learning device."},401);
   childId=String(body.child_id||"");parentId=user.id;
   const {data:child}=await admin.from("child_profiles").select("id").eq("id",childId).eq("parent_id",parentId).maybeSingle();
   if(!child)return reply({error:"That child profile does not belong to your account."},403);
  }
  const department=String(body.department||"");
  const activityKey=String(body.activity_key||"");
  const skill=String(body.skill||"Learning activity").trim().slice(0,120);
  const activityTitle=String(body.activity_title||skill).trim().slice(0,180);
  const attempts=Math.max(1,Math.min(100,Number(body.attempt_count)||1));
  const firstTry=body.first_try_correct===true;
  if(!["english","maths","reading"].includes(department)||!activityKey||activityKey.length>180)return reply({error:"Invalid activity progress."},400);
  const {error:progressError}=await admin.from("activity_progress").upsert({child_id:childId,department,activity_key:activityKey,score:1},{onConflict:"child_id,activity_key"});
  if(progressError)return reply({error:"Progress could not be saved right now."},500);
  const {data:premium,error:membershipError}=await admin.from("memberships").select("id").eq("parent_id",parentId).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
  if(membershipError)return reply({error:"Could not verify Smart Start Plus access."},500);
  let newBadges:any[]=[];
  if(premium){
   const {error:recordError}=await admin.from("child_learning_records").insert({
    child_id:childId,record_type:"activity",department,skill,activity_key:activityKey,
    activity_title:activityTitle,outcome:firstTry?"completed_first_try":"completed_after_retry",
    attempt_count:attempts,first_try_correct:firstTry,evidence:"Completed in the "+department+" learning library."
   });
   if(recordError)return reply({error:"Your activity was completed, but its learning history could not be saved. Please refresh and try again."},500);
   const {count}=await admin.from("child_learning_records").select("id",{count:"exact",head:true}).eq("child_id",childId).eq("record_type","activity");
   const {data:departments}=await admin.from("child_learning_records").select("department").eq("child_id",childId).eq("record_type","activity");
   const distinct=new Set((departments||[]).map((r:any)=>r.department));
   const candidates=[
    {code:"first_steps",title:"First Steps",description:"Completed your first learning activity.",ready:(count||0)>=1},
    {code:"practice_star",title:"Practice Star",description:"Completed five learning activities.",ready:(count||0)>=5},
    {code:"curious_learner",title:"Curious Learner",description:"Completed ten learning activities.",ready:(count||0)>=10},
    {code:"all_round_learner",title:"All-Round Learner",description:"Practised English, Maths and Reading.",ready:distinct.size===3}
   ].filter(x=>x.ready);
   for(const badge of candidates){
    const {data:created}=await admin.from("child_badges").upsert({child_id:childId,badge_code:badge.code,title:badge.title,description:badge.description},{onConflict:"child_id,badge_code",ignoreDuplicates:true}).select("badge_code,title,description,awarded_at").maybeSingle();
    if(created)newBadges.push(created);
   }
  }
  if(sessionId)await admin.from("child_access_sessions").update({last_seen_at:new Date().toISOString()}).eq("id",sessionId);
  return reply({success:true,premium:!!premium,new_badges:newBadges});
 }

 if(body.action==="badges"){
  const token=req.headers.get("x-child-session")||"";
  if(!/^[a-f0-9]{64}$/.test(token))return reply({error:"Connect your child learning device to view badges."},401);
  const {data:session}=await admin.from("child_access_sessions").select("child_id").eq("token_hash",await hash(token)).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(!session)return reply({error:"This child session has expired."},401);
  const {data:badges,error}=await admin.from("child_badges").select("badge_code,title,description,awarded_at").eq("child_id",session.child_id).order("awarded_at",{ascending:true});
  if(error)return reply({error:"Could not load achievement badges."},500);
  return reply({success:true,badges:badges||[]});
 }
 if(body.action==="pack_access"){
  const packCode=String(body.pack_code||"");
  const match=packCode.match(/^(english|maths|reading|bonus)_(2_3|3_4|4_5|5_6|6_7|7_8)$/);
  if(!match)return reply({error:"Unknown learning pack."},400);
  const expectedAge=match[2].replace("_","-");
  let parentId="",childId="";
  const token=req.headers.get("x-child-session")||"";
  if(/^[a-f0-9]{64}$/.test(token)){
   const {data:session}=await admin.from("child_access_sessions").select("parent_id,child_id").eq("token_hash",await hash(token)).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
   if(!session)return reply({error:"This child session has expired. Reconnect this device."},401);
   parentId=session.parent_id;childId=session.child_id;
  }else{
   const auth=req.headers.get("Authorization")||"";
   const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
   const {data:{user}}=await userClient.auth.getUser();
   if(!user)return reply({error:"Please sign in to the parent account or connect a child device."},401);
   parentId=user.id;childId=String(body.child_id||"");
  }
  if(!childId)return reply({error:"Choose a child profile to open the age-appropriate learning pack."},400);
  const {data:child,error:childError}=await admin.from("child_profiles").select("id,age_band").eq("id",childId).eq("parent_id",parentId).maybeSingle();
  if(childError)return reply({error:"Could not verify this child profile."},500);
  if(!child)return reply({error:"That child profile does not belong to this family."},403);
  if(child.age_band!==expectedAge)return reply({success:true,allowed:false,access:"age_mismatch",child_age:child.age_band,pack_age:expectedAge});
  const {data:pack,error:packError}=await admin.from("learning_packs").select("pack_code,age_band,is_published").eq("pack_code",packCode).maybeSingle();
  if(packError)return reply({error:"Could not verify this learning pack."},500);
  if(!pack||!pack.is_published||pack.age_band!==expectedAge)return reply({success:true,allowed:false,access:"unavailable",child_age:child.age_band,pack_age:expectedAge});
  const {data:membership,error:membershipError}=await admin.from("memberships").select("id").eq("parent_id",parentId).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
  if(membershipError)return reply({error:"Could not verify membership access."},500);
  if(membership)return reply({success:true,allowed:true,access:"membership",child_age:child.age_band});
  const {data:purchase,error:purchaseError}=await admin.from("learning_pack_purchases").select("id").eq("parent_id",parentId).eq("pack_code",packCode).limit(1).maybeSingle();
  if(purchaseError)return reply({error:"Could not verify this pack purchase."},500);
  return reply({success:true,allowed:!!purchase,access:purchase?"individual_purchase":"locked",child_age:child.age_band});
 }
 if(body.action==="get_pack_content"){
  const packCode=String(body.pack_code||"");
  const match=packCode.match(/^(english|maths|reading|bonus)_(2_3|3_4|4_5|5_6|6_7|7_8)$/);
  if(!match)return reply({error:"Unknown learning pack."},400);
  const expectedAge=match[2].replace("_","-");
  let parentId="",childId="",owner=false;
  const token=req.headers.get("x-child-session")||"";
  if(/^[a-f0-9]{64}$/.test(token)){
   const {data:session}=await admin.from("child_access_sessions").select("parent_id,child_id").eq("token_hash",await hash(token)).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
   if(!session)return reply({error:"This child session has expired. Reconnect this device."},401);
   parentId=session.parent_id;childId=session.child_id;
  }else{
   const auth=req.headers.get("Authorization")||"";
   const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
   const {data:{user}}=await userClient.auth.getUser();
   if(!user)return reply({error:"Please sign in to the parent account or connect a child device."},401);
   parentId=user.id;
   const {data:adminRecord,error:adminError}=await admin.from("tutor_admins").select("user_id").eq("user_id",user.id).maybeSingle();
   if(adminError)return reply({error:"Could not verify owner access."},500);
   owner=!!adminRecord;
   if(!owner)childId=String(body.child_id||"");
  }
  if(!owner){
   if(!childId)return reply({error:"Choose a child profile before opening this learning pack."},400);
   const {data:child,error:childError}=await admin.from("child_profiles").select("id,age_band").eq("id",childId).eq("parent_id",parentId).maybeSingle();
   if(childError)return reply({error:"Could not verify this child profile."},500);
   if(!child)return reply({error:"That child profile does not belong to this family."},403);
   if(child.age_band!==expectedAge)return reply({success:true,allowed:false,access:"age_mismatch",child_age:child.age_band,pack_age:expectedAge});
   const {data:pack,error:packError}=await admin.from("learning_packs").select("pack_code,age_band,is_published").eq("pack_code",packCode).maybeSingle();
   if(packError)return reply({error:"Could not verify this learning pack."},500);
   if(!pack||!pack.is_published||pack.age_band!==expectedAge)return reply({success:true,allowed:false,access:"unavailable"});
   const {data:membership,error:membershipError}=await admin.from("memberships").select("id").eq("parent_id",parentId).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
   if(membershipError)return reply({error:"Could not verify membership access."},500);
   if(!membership){
    const {data:purchase,error:purchaseError}=await admin.from("learning_pack_purchases").select("id").eq("parent_id",parentId).eq("pack_code",packCode).limit(1).maybeSingle();
    if(purchaseError)return reply({error:"Could not verify this pack purchase."},500);
    if(!purchase)return reply({success:true,allowed:false,access:"locked"});
   }
  }
  const {data:record,error:contentError}=await admin.from("learning_pack_content").select("content").eq("pack_code",packCode).maybeSingle();
  if(contentError)return reply({error:"Could not load this learning pack."},500);
  if(!record?.content)return reply({success:true,allowed:false,access:"content_missing"},404);
  return reply({success:true,allowed:true,access:owner?"owner_preview":"entitled",content:record.content});
 }
 if(body.action==="parent_end_session"){
  const token=req.headers.get("x-child-session")||"";
  const password=String(body.password||"");
  if(!/^[a-f0-9]{64}$/.test(token)||!password)return reply({error:"Ask your parent to enter their account password."},400);
  const {data:session}=await admin.from("child_access_sessions").select("id,parent_id").eq("token_hash",await hash(token)).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(!session)return reply({error:"This child session has expired. Ask your parent to reconnect this device."},401);
  const {data:parentResult,error:parentError}=await admin.auth.admin.getUserById(session.parent_id);
  if(parentError||!parentResult?.user?.email)return reply({error:"We couldn't identify the connected parent account. Please reconnect from the family dashboard."},401);
  const verifier=createClient(url,anon);
  const {data:verified,error:verifyError}=await verifier.auth.signInWithPassword({email:parentResult.user.email,password});
  if(verifyError||verified?.user?.id!==session.parent_id)return reply({error:"That password wasn't recognised. Check the parent account password and try again."},401);
  const {error}=await admin.from("child_access_sessions").update({revoked_at:new Date().toISOString()}).eq("id",session.id).is("revoked_at",null);
  if(error)return reply({error:"Password verified, but the connection could not be ended. Please try again."},500);
  return reply({success:true});
 }
 if(body.action==="revoke_current"){
  const token=req.headers.get("x-child-session")||"";
  if(!/^[a-f0-9]{64}$/.test(token))return reply({error:"This child session is missing. Please reconnect."},401);
  const {data:session}=await admin.from("child_access_sessions").select("id").eq("token_hash",await hash(token)).is("revoked_at",null).maybeSingle();
  if(!session)return reply({error:"This child session is already ended."},404);
  const {error}=await admin.from("child_access_sessions").update({revoked_at:new Date().toISOString()}).eq("id",session.id).is("revoked_at",null);
  if(error)return reply({error:"Could not end this learner connection."},500);
  return reply({success:true});
 }
 const auth=req.headers.get("Authorization")||"";
 const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user}}=await userClient.auth.getUser();
 if(!user)return reply({error:"Please sign in to the parent account."},401);
 if(body.action==="create_child_profile"){
  const nickname=String(body.nickname||"").trim();
  const ageBand=String(body.age_band||"");
  if(!nickname||nickname.length>30)return reply({error:"Enter a child's first name or nickname (up to 30 characters)."},400);
  if(!["2-3","3-4","4-5","5-6","6-7","7-8"].includes(ageBand))return reply({error:"Choose a valid age group."},400);
  const {count,error:countError}=await admin.from("child_profiles").select("id",{count:"exact",head:true}).eq("parent_id",user.id);
  if(countError)return reply({error:"Could not check your family profiles. Please try again."},500);
  const {data:premium,error:membershipError}=await admin.from("memberships").select("id").eq("parent_id",user.id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
  if(membershipError)return reply({error:"Could not verify Smart Start Plus access. Please try again."},500);
  if((count||0)>=1&&!premium)return reply({error:"Smart Start Explorer includes one child profile. An active Smart Start Plus membership is required to add more children."},403);
  const {data:child,error}=await admin.from("child_profiles").insert({parent_id:user.id,nickname,age_band:ageBand}).select("id,nickname,age_band,focus_department,weekly_target").single();
  if(error)return reply({error:"The child profile could not be created. Please try again."},500);
  return reply({success:true,child});
 }
 if(body.action==="create_pairing"){
  if(typeof body.child_id!=="string")return reply({error:"Choose a child profile."},400);
  const {data:child}=await admin.from("child_profiles").select("id").eq("id",body.child_id).eq("parent_id",user.id).maybeSingle();
  if(!child)return reply({error:"That child profile does not belong to your account."},403);
  const {data:premium}=await admin.from("memberships").select("id").eq("parent_id",user.id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
  if(!premium){const {count}=await admin.from("child_access_sessions").select("id",{count:"exact",head:true}).eq("parent_id",user.id).is("revoked_at",null).gt("expires_at",new Date().toISOString());if((count||0)>=1)return reply({error:"Smart Start Explorer includes one connected device. End the existing connection or upgrade to Smart Start Plus for multiple devices."},403);}
  const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,"0");
  const expiresAt=new Date(Date.now()+5*60*1000).toISOString();
  const {error}=await admin.from("child_access_pairings").insert({parent_id:user.id,child_id:child.id,code_hash:await hash(code),expires_at:expiresAt});
  if(error)return reply({error:"Could not create a pairing code. Please try again."},500);
  return reply({success:true,code,expires_at:expiresAt});
 }
 if(body.action==="list_sessions"){
  const {data:sessions,error}=await admin.from("child_access_sessions").select("id,child_id,created_at,last_seen_at,expires_at").eq("parent_id",user.id).is("revoked_at",null).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false});
  if(error)return reply({error:"Could not load connected devices."},500);
  const ids=[...new Set((sessions||[]).map((s:any)=>s.child_id))];
  const {data:children}=ids.length?await admin.from("child_profiles").select("id,nickname").in("id",ids):{data:[]};
  const names=new Map((children||[]).map((child:any)=>[child.id,child.nickname]));
  return reply({success:true,sessions:(sessions||[]).map((s:any)=>({...s,child_name:names.get(s.child_id)||"Child"}))});
 }
 if(body.action==="revoke_session"){
  if(typeof body.session_id!=="string")return reply({error:"Choose a connected device."},400);
  const {data:session}=await admin.from("child_access_sessions").select("id").eq("id",body.session_id).eq("parent_id",user.id).is("revoked_at",null).maybeSingle();
  if(!session)return reply({error:"That connection is no longer active."},404);
  const {error}=await admin.from("child_access_sessions").update({revoked_at:new Date().toISOString()}).eq("id",session.id);
  if(error)return reply({error:"Could not end the connection."},500);
  return reply({success:true});
 }
 if(body.action==="revoke_sessions"){
  if(typeof body.child_id!=="string")return reply({error:"Choose a child profile."},400);
  const {data:child}=await admin.from("child_profiles").select("id").eq("id",body.child_id).eq("parent_id",user.id).maybeSingle();
  if(!child)return reply({error:"That child profile does not belong to your account."},403);
  const {error}=await admin.from("child_access_sessions").update({revoked_at:new Date().toISOString()}).eq("parent_id",user.id).eq("child_id",child.id).is("revoked_at",null);
  if(error)return reply({error:"Could not end the child sessions."},500);
  return reply({success:true});
 }
 return reply({error:"Unknown action."},400);
});
