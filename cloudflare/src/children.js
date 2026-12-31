// Parents' family details, children's devices, progress and the paid lessons.
import {AGES,HAS_PLUS,Problem,SUBJECTS,hash,isId,isToken,later,limit,needParent,network,note,now,oneOf,parentFrom,randomHex,same,seal,text} from "./lib.js";

const NOT_YOURS="This child profile could not be found in your account.";
const CHILD="id,nickname,age_band,focus_department,weekly_target";
const ONE_CHILD="The free plan covers one child. Smart Start Plus covers all your children.";
const ONE_DEVICE="The free plan covers one connected device. End the other connection first, or choose Smart Start Plus to use more.";

const BADGES=[["first_steps","First Steps","Completed your first learning activity.",t=>t.done>=1],["practice_star","Practice Star","Completed five learning activities.",t=>t.done>=5],
 ["curious_learner","Curious Learner","Completed ten learning activities.",t=>t.done>=10],["all_round_learner","All-Round Learner","Practised English, Maths and Reading.",t=>t.subjects===3]];
const skillName=value=>{const skill=text(value,120);if(!skill)throw new Problem("Choose a skill.");return skill;};

async function ownChild(env,parentId,childId){
 const child=isId(childId)&&await env.DB.prepare("select "+CHILD+" from children where id=? and parent_id=?").bind(childId,parentId).first();
 if(!child)throw new Problem(NOT_YOURS,403);
 return child;
}

/** Everything a logged-in parent's own pages need. */
export async function family(body,request,env){
 const parent=await needParent(request,env),db=env.DB,time=now();
 switch(body.action){
  case "me":{
   const [children,plus,packs]=await db.batch([
    db.prepare("select "+CHILD+",(select count(*) from progress where child_id=children.id) finished from children where parent_id=? order by created_at").bind(parent.id),
    db.prepare("select plan_code,(select max(ends_at) from memberships where parent_id=?1) ends_at from memberships where parent_id=?1 and starts_at<=?2 and ends_at>?2 limit 1").bind(parent.id,time),
    db.prepare("select pack_code,purchased_at from pack_purchases where parent_id=? order by purchased_at desc").bind(parent.id)]);
   return {user:{id:parent.id,email:parent.email,name:parent.name,owner:parent.owner},pin_set:!!parent.pin_hash,children:children.results,plus:plus.results[0]||null,packs:packs.results};
  }
  case "add_child":{
   const nickname=text(body.nickname,31);
   if(!nickname||nickname.length>30)throw new Problem("Enter your child's first name or nickname, up to 30 characters.");
   oneOf(body.age_band,AGES,"Choose an age group.");
   // One statement, so two requests at the same moment can't get past the limit.
   const child=await db.prepare("insert into children(id,parent_id,nickname,age_band,created_at) select ?1,?2,?3,?4,?5 where (select count(*) from children where parent_id=?2)<case when exists(select 1 from memberships where parent_id=?2 and starts_at<=?5 and ends_at>?5) then 12 else 1 end returning "+CHILD)
    .bind(crypto.randomUUID(),parent.id,nickname,body.age_band,time).first();
   if(!child)throw new Problem(ONE_CHILD,403);
   return {child};
  }
  case "update_child":{
   oneOf(body.focus_department,[...SUBJECTS,"balanced"],"Choose a learning focus.");oneOf(body.weekly_target,[3,5,7,10],"Choose a weekly goal.");
   await ownChild(env,parent.id,body.child_id);
   await db.prepare("update children set focus_department=?,weekly_target=? where id=?").bind(body.focus_department,body.weekly_target,body.child_id).run();
   return {success:true};
  }
  case "set_pin":{
   if(typeof body.pin!=="string"||!/^\d{4}$/.test(body.pin))throw new Problem("Choose a PIN of exactly 4 numbers.");
   await db.prepare("update parents set pin_hash=? where id=?").bind(await seal(env,"pin",parent.id+":"+body.pin),parent.id).run();
   return {success:true};
  }
  case "learning":{
   const child=await ownChild(env,parent.id,body.child_id);
   const [profiles,records,badges]=await db.batch([
    db.prepare("select department,skill,starting_level,evidence,assessed_at from learning_profiles where child_id=? order by assessed_at desc").bind(child.id),
    db.prepare("select record_type,department,skill,activity_title,outcome,attempt_count,first_try_correct,evidence,created_at from learning_records where child_id=? order by created_at desc limit 100").bind(child.id),
    db.prepare("select badge_code,title,description,awarded_at from badges where child_id=? order by awarded_at desc").bind(child.id)]);
   return {child,profiles:profiles.results,records:records.results.map(r=>({...r,first_try_correct:!!r.first_try_correct})),badges:badges.results};
  }
  case "save_profile":{
   const child=await ownChild(env,parent.id,body.child_id),results=Array.isArray(body.results)?body.results.slice(0,20):[];
   if(!results.length)throw new Problem("Complete at least one observation before saving.");
   await limit(env,"profile:"+child.id,30,3600,"That's a lot of changes at once. Please wait a little while and try again.");
   await db.batch(results.map(r=>db.prepare("insert into learning_profiles(child_id,department,skill,starting_level,evidence,assessed_at) values(?,?,?,?,?,?) on conflict do update set starting_level=excluded.starting_level,evidence=excluded.evidence,assessed_at=excluded.assessed_at")
    .bind(child.id,oneOf(r?.department,SUBJECTS,"Choose a subject."),skillName(r.skill),oneOf(r.starting_level,["confident","developing","needs_support","not_yet_observed"],"Choose what you observed."),note(r.evidence,600),time)));
   return {success:true};
  }
  case "save_check":{
   const child=await ownChild(env,parent.id,body.child_id);
   await limit(env,"check:"+child.id,60,600,"That's a lot of checks at once. Please wait a few minutes.");
   await db.prepare("insert into learning_records(child_id,record_type,department,skill,activity_title,outcome,evidence,created_at) values(?,'understanding_check',?,?,'Fresh example',?,?,?)")
    .bind(child.id,oneOf(body.department,SUBJECTS,"Choose a subject."),skillName(body.skill),oneOf(body.outcome,["independent","with_support","not_yet"],"Choose what you observed."),note(body.evidence,600),time).run();
   return {success:true};
  }
  case "connect_device":{
   const child=await ownChild(env,parent.id,body.child_id);
   await limit(env,"connect:"+parent.id,10,600,"You've asked for a lot of codes. Please wait ten minutes and try again.");
   const allowed=await db.prepare("select "+HAS_PLUS+" or ?3=(select id from children where parent_id=?1 order by created_at limit 1) ok").bind(parent.id,time,child.id).first();
   if(!allowed.ok)throw new Problem(ONE_CHILD,403);
   if(await deviceLimitReached(env,parent.id,time))throw new Problem(ONE_DEVICE,403);
   const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,"0"),expires_at=later(300);
   await db.batch([db.prepare("delete from device_codes where child_id=?").bind(child.id),
    db.prepare("insert into device_codes(code_hash,parent_id,child_id,expires_at) values(?,?,?,?)").bind(await hash(code),parent.id,child.id,expires_at)]);
   return {code,expires_at};
  }
  case "devices":{
   const {results}=await db.prepare("select id,child_id,created_at,last_seen_at,expires_at from devices where parent_id=? and expires_at>? order by created_at desc").bind(parent.id,time).all();
   return {sessions:results};
  }
  case "end_device":{
   const {meta}=await db.prepare("delete from devices where id=? and parent_id=?").bind(text(body.session_id,36),parent.id).run();
   if(!meta.changes)throw new Problem("That connection has already ended.",404);
   return {success:true};
  }
 }
 throw new Problem("Unknown action.");
}

const deviceLimitReached=async(env,parentId,time)=>!!(await env.DB.prepare("select 1 blocked where not "+HAS_PLUS+" and exists(select 1 from devices where parent_id=?1 and expires_at>?2)").bind(parentId,time).first());

/** The connected child's device. It can only ever see its own child, and learns nothing else about the family. */
async function deviceFrom(request,env){
 const token=request.headers.get("x-child-session");
 if(!isToken(token))return null;
 return env.DB.prepare("select id,parent_id,child_id from devices where token_hash=? and expires_at>?").bind(await hash(token),now()).first();
}
async function needDevice(request,env){
 const device=await deviceFrom(request,env);
 if(!device)throw new Problem("This connection has ended. Ask your parent to connect this device again.",401);
 return device;
}

/** Actions used on learning pages, by a child's connected device or by the parent. */
export async function child(body,request,env){
 const db=env.DB,time=now();
 if(body.action==="redeem"){
  const code=text(body.code,20).replace(/\s/g,"");
  if(!/^\d{8}$/.test(code))throw new Problem("Enter the eight-digit code from the parent device.");
  const slow="Too many codes have been tried. Please wait ten minutes and try again.";
  await limit(env,"redeem:"+network(request),40,600,slow);
  await limit(env,"redeem:everyone",3000,300,slow);
  const code_hash=await hash(code),pair=await db.prepare("select parent_id from device_codes where code_hash=? and expires_at>?").bind(code_hash,time).first();
  const expired=new Problem("That code has expired or has already been used. Ask your parent for a new one.",404);
  if(!pair)throw expired;
  if(await deviceLimitReached(env,pair.parent_id,time))throw new Problem(ONE_DEVICE,403);
  // Taking the code out of the table is what makes it work only once.
  const taken=await db.prepare("delete from device_codes where code_hash=? returning parent_id,child_id").bind(code_hash).first();
  if(!taken)throw expired;
  const token=randomHex(),expires_at=later(30*86400);
  const [,found]=await db.batch([
   db.prepare("insert into devices(id,token_hash,parent_id,child_id,created_at,last_seen_at,expires_at) values(?,?,?,?,?,?,?)").bind(crypto.randomUUID(),await hash(token),taken.parent_id,taken.child_id,time,time,expires_at),
   db.prepare("select id,nickname,age_band,focus_department from children where id=?").bind(taken.child_id)]);
  return {token,expires_at,child:found.results[0]};
 }
 if(body.action==="validate"){
  const device=await needDevice(request,env);
  const row=await db.prepare("select id,nickname,age_band,focus_department,"+HAS_PLUS+" plus,(select id from children where parent_id=?1 order by created_at limit 1) first_child,(select id from devices where parent_id=?1 and expires_at>?2 order by created_at limit 1) first_device from children where id=?3")
   .bind(device.parent_id,time,device.child_id).first();
  if(!row.plus&&(row.first_child!==row.id||row.first_device!==device.id)){
   await db.prepare("delete from devices where id=?").bind(device.id).run();
   throw new Problem("The free plan covers one child on one device. Ask your parent about Smart Start Plus.",403);
  }
  await db.prepare("update devices set last_seen_at=? where id=? and last_seen_at<?").bind(time,device.id,later(-600)).run();
  return {child:{id:row.id,nickname:row.nickname,age_band:row.age_band,focus_department:row.focus_department}};
 }
 if(body.action==="badges"){
  const device=await needDevice(request,env);
  return {badges:(await db.prepare("select badge_code,title,description,awarded_at from badges where child_id=? order by awarded_at").bind(device.child_id).all()).results};
 }
 if(body.action==="revoke_current"){
  const device=await needDevice(request,env);
  await db.prepare("delete from devices where id=?").bind(device.id).run();
  return {success:true};
 }
 if(body.action==="parent_end_session"){
  const device=await needDevice(request,env);
  const parent=await db.prepare("select pin_hash from parents where id=?").bind(device.parent_id).first();
  if(!parent.pin_hash)throw new Problem("You haven't chosen a grown-up PIN yet. You can end this connection from your family dashboard.",409);
  await limit(env,"pin:"+device.parent_id,8,900,"Too many tries. Please wait 15 minutes, or end this connection from the family dashboard.");
  if(!same(await seal(env,"pin",device.parent_id+":"+text(body.password,10)),parent.pin_hash))throw new Problem("That PIN isn't right. Please try again.",403);
  await db.prepare("delete from devices where id=?").bind(device.id).run();
  return {success:true};
 }
 // The rest work for a connected device, or for a logged-in parent who names one of their own children.
 const device=await deviceFrom(request,env),parent=device?null:await parentFrom(request,env);
 if(!device&&!parent)throw new Problem("Please log in, or connect this device to your child.",401);
 const parentId=device?device.parent_id:parent.id;
 if(body.action==="progress"){
  const childId=device?device.child_id:(await ownChild(env,parentId,body.child_id)).id;
  await limit(env,"progress:"+childId,200,3600,"That's a lot of activities! Take a short break and try again.");
  oneOf(body.department,SUBJECTS,"This activity couldn't be saved.");
  const key=text(body.activity_key,181),skill=text(body.skill,120)||"Learning activity",first=body.first_try_correct===true,tries=Math.max(1,Math.min(100,Math.trunc(Number(text(body.attempt_count,10)))||1));
  if(!key||key.length>180)throw new Problem("This activity couldn't be saved.");
  const [,,totals]=await db.batch([
   db.prepare("insert into progress(child_id,activity_key,department,completed_at) values(?,?,?,?) on conflict do nothing").bind(childId,key,body.department,time),
   // The page sends again when a reply gets lost, so the same activity within a minute is one finished activity.
   db.prepare("insert into learning_records(child_id,record_type,department,skill,activity_key,activity_title,outcome,attempt_count,first_try_correct,evidence,created_at) select ?1,'activity',?2,?3,?4,?5,?6,?7,?8,?9,?10 where not exists(select 1 from learning_records where child_id=?1 and record_type='activity' and created_at>?11 and activity_key=?4)")
    .bind(childId,body.department,skill,key,text(body.activity_title,180)||skill,first?"completed_first_try":"completed_after_retry",tries,first?1:0,first?"Right on the first try.":"Finished after more than one try.",time,later(-60)),
   db.prepare("select "+HAS_PLUS+" plus,(select json_group_array(badge_code) from badges where child_id=?3) have").bind(parentId,time,childId)]);
  const {plus,have}=totals.results[0],missing=BADGES.filter(([code])=>!have.includes('"'+code+'"'));
  let new_badges=[];
  // A child's whole history is only counted while there is still a badge to earn.
  if(plus&&missing.length){
   const reached=await db.prepare("select count(*) done,count(distinct department) subjects from learning_records where child_id=? and record_type='activity'").bind(childId).first(),earned=missing.filter(badge=>badge[3](reached));
   const saved=earned.length?await db.batch(earned.map(([code,title,description])=>db.prepare("insert into badges(child_id,badge_code,title,description,awarded_at) values(?,?,?,?,?) on conflict do nothing returning badge_code,title,description,awarded_at").bind(childId,code,title,description,time))):[];
   new_badges=saved.flatMap(r=>r.results);
  }
  return {success:true,premium:!!plus,new_badges};
 }
 if(body.action==="get_pack_content"){
  const code=text(body.pack_code,40),match=code.match(/^(?:english|maths|reading|bonus)_([2-7])_([3-8])$/),age=match&&match[1]+"-"+match[2];
  if(!AGES.includes(age))throw new Problem("Unknown learning pack.");
  if(!parent?.owner){
   const childId=device?device.child_id:body.child_id;
   if(!childId)throw new Problem("Choose a child profile before opening this learning pack.");
   const who=await ownChild(env,parentId,childId);
   if(who.age_band!==age)return {allowed:false,access:"age_mismatch",child_age:who.age_band};
   const access=await db.prepare("select exists(select 1 from packs where pack_code=?3 and is_published=1) ready,"+HAS_PLUS+" or exists(select 1 from pack_purchases where parent_id=?1 and pack_code=?3) paid").bind(parentId,time,code).first();
   if(!access.ready)return {allowed:false,access:"unavailable"};
   if(!access.paid)return {allowed:false,access:"locked"};
  }
  const pack=await db.prepare("select content from packs where pack_code=?").bind(code).first();
  if(!pack)return {allowed:false,access:"content_missing"};
  // The content is already checked JSON, so it goes out as it is. Reading it in and out again would waste time.
  return new Response('{"allowed":true,"content":'+pack.content+"}");
 }
 throw new Problem("Unknown action.");
}
