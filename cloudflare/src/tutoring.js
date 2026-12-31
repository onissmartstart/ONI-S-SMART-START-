// Lesson requests from parents, and the owner's dashboard.
import {Problem,isId,limit,needOwner,needParent,note,now,oneOf,text} from "./lib.js";
import {ownerBank} from "./payments.js";
import {approved,declined,newRequest,paid,sendMail} from "./mail.js";

const LAGOS="Africa/Lagos",LENGTHS=[30,45,60,90,120],MODES=["Online","Home visit"];
const dayFormat=new Intl.DateTimeFormat("en-CA",{timeZone:LAGOS}),hourFormat=new Intl.DateTimeFormat("en-GB",{timeZone:LAGOS,hour:"2-digit",minute:"2-digit"});
const day=date=>dayFormat.format(new Date(date)),hour=date=>hourFormat.format(new Date(date));
const fee=minutes=>Math.max(1000000,Math.round(minutes/60*1000000));
const JOINED="select b.*,c.nickname,c.age_band,p.name parent_name,p.email parent_email from bookings b join children c on c.id=b.child_id join parents p on p.id=b.parent_id";

/** What a parent can do on the tutoring page and in the dashboard's Tutoring tab. */
export async function tutoring(body,request,env){
 const parent=await needParent(request,env),db=env.DB,time=now();
 if(body.action==="slots")return {slots:(await db.prepare("select id,starts_at,ends_at,lesson_mode from slots where status='available' and starts_at>? order by starts_at limit 200").bind(time).all()).results};
 if(body.action==="my_bookings"){
  const [bookings,bank]=await db.batch([
   db.prepare("select b.id,subject,lesson_mode,preferred_date,preferred_time,frequency,lesson_duration_minutes,status,tutor_response,zoom_url,tutoring_fee_kobo,b.created_at,c.nickname from bookings b join children c on c.id=b.child_id where b.parent_id=? order by b.created_at desc limit 20").bind(parent.id),
   db.prepare("select bank_name,account_name,account_number from bank_account where id=1 and exists(select 1 from bookings where parent_id=? and status='awaiting_payment')").bind(parent.id)]);
  return {bookings:bookings.results,bank:bank.results[0]||null};
 }
 if(body.action==="request_slot"){
  const length=oneOf(body.lesson_duration_minutes,LENGTHS,"Choose a lesson length."),mode=oneOf(body.lesson_mode,MODES,"Choose a lesson type.");
  const subject=oneOf(body.subject,["English & phonics","Reading","Maths","Combined support"],"Choose a subject.");
  const frequency=oneOf(body.frequency||"One lesson",["One lesson","Two lessons per week","Three lessons per week","Weekly ongoing lessons"],"Choose how often.");
  await limit(env,"booking:"+parent.id,20,3600,"You've sent a lot of requests. Please wait an hour and try again.");
  const slot=isId(body.slot_id)&&await db.prepare("select * from slots where id=? and status='available' and starts_at>?").bind(body.slot_id,time).first();
  const taken=new Problem("Sorry, that time has just been taken or doesn't fit this lesson. Please choose another.",409);
  if(!slot||!["Both",mode].includes(slot.lesson_mode)||new Date(slot.ends_at)-new Date(slot.starts_at)<length*60000)throw taken;
  const id=crypto.randomUUID(),ends=new Date(new Date(slot.starts_at).getTime()+length*60000);
  // Saved only if the child is theirs, the time is still free and they have fewer than 5 open requests.
  const [added]=await db.batch([
   db.prepare("insert into bookings(id,parent_id,child_id,slot_id,subject,lesson_mode,preferred_date,preferred_time,lesson_duration_minutes,frequency,notes,created_at) select ?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12 where exists(select 1 from children where id=?3 and parent_id=?2) and exists(select 1 from slots where id=?4 and status='available') and (select count(*) from bookings where parent_id=?2 and status in ('pending','awaiting_payment'))<5")
    .bind(id,parent.id,text(body.child_id,36),slot.id,subject,mode,day(slot.starts_at),hour(slot.starts_at)+" to "+hour(ends),length,frequency,note(body.notes,1000),time),
   db.prepare("update slots set status='unavailable' where id=?1 and exists(select 1 from bookings where id=?2)").bind(slot.id,id)]);
  if(!added.meta.changes){
   const why=await db.prepare("select (select count(*) from bookings where parent_id=?1 and status in ('pending','awaiting_payment')) waiting,exists(select 1 from children where id=?2 and parent_id=?1) theirs").bind(parent.id,text(body.child_id,36)).first();
   if(why.waiting>=5)throw new Problem("You already have 5 lesson requests waiting. Please wait for a reply from Mrs Oni before asking for more.",409);
   if(!why.theirs)throw new Problem("This child profile could not be found in your account.",403);
   throw taken;
  }
  const booking=await db.prepare(JOINED+" where b.id=?").bind(id).first(),email=await sendMail(env,{to:env.OWNER_EMAIL,...newRequest(booking)});
  return {booking_id:id,sent:email.sent};
 }
 throw new Problem("Unknown action.");
}

export async function owner(body,request,env){
 await needOwner(request,env);
 const db=env.DB,time=now();
 const booking=async()=>{const found=isId(body.booking_id)&&await db.prepare(JOINED+" where b.id=?").bind(body.booking_id).first();if(!found)throw new Problem("Booking not found.",404);return found;};
 /** Sends the parent the lesson confirmation and remembers whether it worked, so it can be sent again. */
 const confirmByEmail=async item=>{
  const email=await sendMail(env,{to:item.parent_email,...paid(item)});
  await db.prepare("update bookings set email_status=? where id=?").bind(email.sent?"sent":"failed",item.id).run();
  return email;
 };
 switch(body.action){
  case "list":{
   const [bookings,slots]=await db.batch([db.prepare(JOINED+" order by b.created_at desc limit 200"),db.prepare("select * from slots where starts_at>? order by starts_at").bind(time)]);
   return {slots:slots.results,bookings:bookings.results.map(({nickname,age_band,parent_name,parent_email,...b})=>({...b,child_profiles:{nickname,age_band},parent_profiles:{parent_name:parent_name||parent_email}}))};
  }
  case "list_parents":{
   const {results}=await db.prepare("select p.name,p.email,group_concat(c.nickname,char(10)) children from parents p left join children c on c.parent_id=p.id group by p.id order by p.created_at desc limit 2000").all();
   return {parents:results.map(p=>({...p,name:p.name||p.email,children:p.children?p.children.split("\n"):[]}))};
  }
  case "update_booking":{
   const item=await booking(),answered=new Problem("This request has already been answered. Refresh the dashboard.",409);
   oneOf(body.status,["awaiting_payment","declined"],"Choose approve or decline.");
   const reply=note(body.tutor_response,500),cost=body.status==="awaiting_payment"?fee(item.lesson_duration_minutes):null;
   const [changed]=await db.batch([
    db.prepare("update bookings set status=?,tutor_response=?,tutoring_fee_kobo=? where id=? and status='pending'").bind(body.status,reply,cost,item.id),
    db.prepare("update slots set status='available' where id=?1 and not exists(select 1 from bookings where slot_id=?1 and status<>'declined')").bind(item.slot_id||"")]);
   if(!changed.meta.changes)throw answered;
   const next={...item,status:body.status,tutor_response:reply,tutoring_fee_kobo:cost};
   const bank=cost&&await db.prepare("select * from bank_account where id=1").first();
   return {success:true,email:await sendMail(env,{to:item.parent_email,...(cost?approved(next,bank):declined(next))})};
  }
  case "confirm_payment":{
   const item=await booking(),{meta}=await db.prepare("update bookings set status='confirmed' where id=? and status='awaiting_payment'").bind(item.id).run();
   if(!meta.changes)throw new Problem("This booking isn't waiting for payment. Refresh the dashboard.",409);
   // A parent with an online lesson is emailed once the Zoom link is ready, so they get one complete message.
   if(item.lesson_mode==="Online")return {success:true,manual_zoom_required:true};
   return {success:true,email:await confirmByEmail(item)};
  }
  case "add_zoom_link":{
   const item=await booking();let link;try{link=new URL(text(body.zoom_url,600));}catch{throw new Problem("Enter a full Zoom link.");}
   if(link.protocol!=="https:"||!(link.hostname==="zoom.us"||link.hostname.endsWith(".zoom.us")))throw new Problem("Only a Zoom link (https://…zoom.us/…) can be added.");
   if(item.lesson_mode!=="Online"||item.status!=="confirmed")throw new Problem("A Zoom link can only be added to a paid online lesson.",409);
   await db.prepare("update bookings set zoom_url=? where id=?").bind(link.href,item.id).run();
   const email=await confirmByEmail({...item,zoom_url:link.href});
   return {success:true,email_sent:email.sent,message:email.reason||""};
  }
  case "retry_email":{
   const item=await booking();
   if(item.status!=="confirmed"||(item.lesson_mode==="Online"&&!item.zoom_url))throw new Problem("Add the Zoom link before sending the lesson email.",409);
   return {success:true,email:await confirmByEmail(item)};
  }
  case "add_slot":{
   const start=new Date(text(body.starts_at,40)),end=new Date(text(body.ends_at,40));
   if(!(end>start)||start<=new Date()||end-start>12*3600000)throw new Problem("Choose a future time and a valid end time.");
   oneOf(body.lesson_mode,["Both",...MODES],"Choose a lesson type.");
   const {meta}=await db.prepare("insert into slots(id,starts_at,ends_at,lesson_mode) select ?1,?2,?3,?4 where not exists(select 1 from slots where starts_at<?3 and ends_at>?2)").bind(crypto.randomUUID(),start.toISOString(),end.toISOString(),body.lesson_mode).run();
   if(!meta.changes)throw new Problem("That time overlaps one you've already added.",409);
   return {success:true};
  }
  case "delete_slot":{
   const {meta}=await db.prepare("delete from slots where id=? and status='available'").bind(text(body.slot_id,36)).run();
   if(!meta.changes)throw new Problem("That time has been booked or already removed. Refresh the dashboard.",409);
   return {success:true};
  }
 }
 const result=await ownerBank(body,env);
 if(!result)throw new Problem("Unknown action.");
 return result;
}
