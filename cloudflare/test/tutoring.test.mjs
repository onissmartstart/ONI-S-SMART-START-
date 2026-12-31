import {after,test} from "node:test";import assert from "node:assert/strict";
import {OWNER,server,soon} from "./helpers.mjs";
const s=await server({mail:"ok"});after(s.stop);await s.bank();
const boss=await s.owner(),own=(action,more={})=>s.api("owner",{action,...more},boss);
let hour=48;
/** A free lesson time, some hours ahead, that never overlaps another. */
const slot=async(minutes=60,lesson_mode="Both")=>{const starts_at=soon(hour*3600);hour+=5;const r=await own("add_slot",{starts_at,ends_at:new Date(+new Date(starts_at)+minutes*60000).toISOString(),lesson_mode});assert.equal(r.status,200);return (await s.db.prepare("select * from slots where starts_at=?").bind(starts_at).first());};
const book=(p,slot_id,more={})=>s.api("tutoring",{action:"request_slot",slot_id,child_id:p.child.id,subject:"Maths",lesson_mode:"Online",frequency:"One lesson",lesson_duration_minutes:60,notes:"",...more},p.key);
const booking=id=>s.db.prepare("select * from bookings where id=?").bind(id).first(),status=async id=>(await s.db.prepare("select status from slots where id=?").bind(id).first()).status;
const sent=()=>{const raw=s.world.mails.at(-1)||"",[head,body]=raw.split("\r\n\r\n");return {to:head.match(/^To: <(.*)>$/m)?.[1],subject:[...head.matchAll(/=\?utf-8\?B\?(.*?)\?=/g)].map(m=>Buffer.from(m[1],"base64").toString()).join(""),html:Buffer.from(body.split("\r\n.\r\n")[0].replace(/\r\n/g,""),"base64").toString()};};
const answer=(id,state="awaiting_payment",more={})=>own("update_booking",{booking_id:id,status:state,tutor_response:"See you soon",...more});

test("a whole online lesson, from asking to the Zoom link",async()=>{
 const p=await s.parent({name:"Bisi <b>"}),time=await slot(90),r=await book(p,time.id,{lesson_duration_minutes:90,notes:"Likes <script>\nnew line"});
 assert.equal(r.status,200);assert.equal(r.data.sent,true);assert.equal(await status(time.id),"unavailable");
 let mail=sent();assert.equal(mail.to,OWNER);assert.match(mail.subject,/New lesson request/);assert.ok(!mail.html.includes("<script>")&&mail.html.includes("&lt;script&gt;")&&!mail.html.includes("Bisi <b>"));
 const id=r.data.booking_id;assert.equal((await own("confirm_payment",{booking_id:id})).status,409);assert.equal((await own("add_zoom_link",{booking_id:id,zoom_url:"https://zoom.us/j/1"})).status,409);
 const ok=await answer(id,"awaiting_payment",{tutoring_fee_kobo:1});assert.equal(ok.data.email.sent,true);assert.equal((await booking(id)).tutoring_fee_kobo,1500000);
 mail=sent();assert.equal(mail.to,p.email);assert.ok(mail.html.includes("₦15,000")&&mail.html.includes("0123456789")&&mail.html.includes("ONI-"+id.slice(0,8).toUpperCase())&&mail.html.includes("Lagos time"));
 const seen=(await s.api("tutoring",{action:"my_bookings"},p.key)).data;assert.equal(seen.bank.account_number,"0123456789");assert.equal(seen.bookings[0].tutoring_fee_kobo,1500000);assert.equal(seen.bookings[0].nickname,"Child0");
 assert.equal((await answer(id)).status,409);assert.equal((await answer(id,"declined")).status,409);assert.equal(await status(time.id),"unavailable");
 const done=await own("confirm_payment",{booking_id:id});assert.equal(done.data.manual_zoom_required,true);assert.equal((await own("confirm_payment",{booking_id:id})).status,409);assert.equal((await own("retry_email",{booking_id:id})).status,409);
 assert.equal((await s.api("tutoring",{action:"my_bookings"},p.key)).data.bank,null);
 for(const bad of ["","zoom.us/j/1","http://zoom.us/j/1","https://evil.example/zoom.us","https://zoom.us.evil.example/j/1","https://evilzoom.us/j/1","https://zoom.us@evil.example/","javascript:alert(1)//zoom.us",null,{}])assert.equal((await own("add_zoom_link",{booking_id:id,zoom_url:bad})).status,400,String(bad));
 const link=await own("add_zoom_link",{booking_id:id,zoom_url:"https://us05web.zoom.us/j/1?pwd=\"x&y"});assert.deepEqual([link.status,link.data.email_sent],[200,true]);mail=sent();assert.match(mail.subject,/Zoom link/);assert.ok(mail.html.includes("https://us05web.zoom.us/j/1?pwd=%22x&amp;y"));
 assert.equal((await booking(id)).email_status,"sent");assert.equal((await own("retry_email",{booking_id:id})).data.email.sent,true);
});
test("a home visit is confirmed by email straight away and needs no Zoom link",async()=>{
 const p=await s.parent(),time=await slot(60,"Home visit");assert.equal((await book(p,time.id)).status,409);const id=(await book(p,time.id,{lesson_mode:"Home visit"})).data.booking_id;
 await answer(id);const r=await own("confirm_payment",{booking_id:id});assert.equal(r.data.email.sent,true);assert.equal(r.data.manual_zoom_required,undefined);assert.equal((await own("add_zoom_link",{booking_id:id,zoom_url:"https://zoom.us/j/1"})).status,409);
});
test("two families can't take the same time",async()=>{
 const people=await Promise.all([1,2,3,4,5,6].map(()=>s.parent()));
 // Several rounds, because the requests only sometimes overlap closely enough to matter.
 for(let round=0;round<12;round++){
  const time=await slot(),all=await Promise.all(people.map(p=>book(p,time.id)));
  assert.deepEqual(all.map(r=>r.status).sort(),[200,409,409,409,409,409]);assert.equal(await s.count("bookings","slot_id=?",time.id),1);assert.match(all.find(r=>r.status===409).data.error,/just been taken/);
  await s.db.batch([s.db.prepare("delete from bookings where slot_id=?").bind(time.id),s.db.prepare("delete from attempts")]);
 }
});
test("declining frees the time for someone else",async()=>{
 const a=await s.parent(),b=await s.parent(),time=await slot(),id=(await book(a,time.id)).data.booking_id;assert.equal((await answer(id,"declined")).data.email.sent,true);assert.match(sent().html,/can't offer this time/);assert.equal(await status(time.id),"available");
 assert.equal((await book(b,time.id)).status,200);assert.equal((await answer(id,"declined")).status,409);assert.equal(await status(time.id),"unavailable");
});
test("a family can have five open requests, even when sent together",async()=>{
 const p=await s.parent(),times=[];for(let i=0;i<7;i++)times.push(await slot());
 const all=await Promise.all(times.map(t=>book(p,t.id)));assert.equal(all.filter(r=>r.status===200).length,5);assert.match(all.find(r=>r.status===409).data.error,/5 lesson requests/);assert.equal(await s.count("slots","status='available' and id in (select value from json_each(?))",JSON.stringify(times.map(t=>t.id))),2);
});
test("a request is refused when anything about it is wrong",async()=>{
 const p=await s.parent(),other=await s.parent(),time=await slot(60,"Online");
 for(const [more,code] of [[{child_id:other.child.id},403],[{child_id:null},403],[{lesson_duration_minutes:90},409],[{lesson_duration_minutes:61},400],[{lesson_duration_minutes:"60"},400],[{lesson_mode:"Home visit"},409],[{lesson_mode:"Both"},400],[{subject:"Art"},400],[{frequency:"Hourly"},400],[{slot_id:"x"},409],[{slot_id:crypto.randomUUID()},409],[{slot_id:null},409]])assert.equal((await book(p,time.id,more)).status,code,JSON.stringify(more));
 assert.equal(await status(time.id),"available");await s.db.prepare("update slots set starts_at=?,ends_at=? where id=?").bind(soon(-7200),soon(-3600),time.id).run();assert.equal((await book(p,time.id)).status,409);
 assert.ok(!(await s.api("tutoring",{action:"slots"},p.key)).data.slots.some(x=>x.id===time.id));assert.equal((await s.api("tutoring",{action:"slots"})).status,401);
});
test("lesson times are saved as Lagos time",async()=>{
 const p=await s.parent(),starts=new Date(Date.UTC(new Date().getUTCFullYear()+1,5,10,23,30)).toISOString();await own("add_slot",{starts_at:starts,ends_at:new Date(+new Date(starts)+36e5).toISOString(),lesson_mode:"Both"});
 const time=await s.db.prepare("select id from slots where starts_at=?").bind(starts).first(),b=await booking((await book(p,time.id)).data.booking_id);assert.match(b.preferred_date,/-06-11$/);assert.equal(b.preferred_time,"00:30 to 01:30");
});
test("one parent never sees another's lessons",async()=>{
 const a=await s.parent(),b=await s.parent();await book(a,(await slot()).id,{notes:"private"});assert.deepEqual((await s.api("tutoring",{action:"my_bookings"},b.key)).data,{bookings:[],bank:null});
});
test("the owner's lesson times: no overlaps, no past times, and booked ones stay",async()=>{
 const base=+new Date(soon(hour*3600));hour+=8;const add=(from,to,lesson_mode="Both")=>own("add_slot",{starts_at:from===null?null:new Date(base+from*6e4).toISOString(),ends_at:new Date(base+to*6e4).toISOString(),lesson_mode});
 assert.equal((await add(0,60)).status,200);for(const [a,b] of [[0,60],[30,90],[-30,30],[10,20],[-30,90]])assert.equal((await add(a,b)).status,409,a+"-"+b);assert.equal((await add(60,120)).status,200);
 for(const [a,b,m] of [[200,200],[200,100],[200,2000],[-1e6,-1e6+60],[200,260,"Phone"]])assert.equal((await add(a,b,m)).status,400,a+"-"+b);
 for(const more of [{},{starts_at:"x",ends_at:"y"},{starts_at:null,ends_at:null},{starts_at:{},ends_at:[]}])assert.equal((await own("add_slot",{lesson_mode:"Both",...more})).status,400,JSON.stringify(more));
 const p=await s.parent(),free=await s.db.prepare("select id from slots where starts_at=?").bind(new Date(base).toISOString()).first(),taken=await slot();await book(p,taken.id);
 assert.equal((await own("delete_slot",{slot_id:free.id})).status,200);assert.equal((await own("delete_slot",{slot_id:free.id})).status,409);assert.equal((await own("delete_slot",{slot_id:taken.id})).status,409);assert.equal((await own("delete_slot",{})).status,409);
});
test("the owner's lists have what the dashboard shows, and no secrets",async()=>{
 const p=await s.parent({name:"Ngozi",plus:true,ages:["4-5","6-7"]});await book(p,(await slot()).id);
 const {data}=await own("list"),mine=data.bookings.find(b=>b.child_id===p.child.id);assert.deepEqual([mine.child_profiles.nickname,mine.child_profiles.age_band,mine.parent_profiles.parent_name,mine.status],["Child0","4-5","Ngozi","pending"]);assert.ok(data.slots.every(x=>x.starts_at>new Date().toISOString()));
 const people=(await own("list_parents")).data.parents,me=people.find(x=>x.email===p.email);assert.deepEqual([me.name,[...me.children].sort()],["Ngozi",["Child0","Child1"]]);assert.ok(!/hash|google/.test(JSON.stringify([data,people])));
});
test("a broken mail server never breaks a booking or a payment",async()=>{
 for(const mode of ["refuse","badpassword"]){
  s.world.mail=mode;const p=await s.parent(),r=await book(p,(await slot()).id);assert.deepEqual([r.status,r.data.sent],[200,false],mode);const id=r.data.booking_id;
  assert.deepEqual((({status,data})=>[status,data.email.sent])(await answer(id)),[200,false]);assert.equal((await own("confirm_payment",{booking_id:id})).status,200);const link=await own("add_zoom_link",{booking_id:id,zoom_url:"https://zoom.us/j/2"});assert.deepEqual([link.status,link.data.email_sent],[200,false]);
  assert.ok(!/smtp|535|421|password/i.test(JSON.stringify(link.data)));const b=await booking(id);assert.deepEqual([b.status,b.email_status,b.zoom_url],["confirmed","failed","https://zoom.us/j/2"]);
  s.world.mail="ok";assert.equal((await own("retry_email",{booking_id:id})).data.email.sent,true);assert.equal((await booking(id)).email_status,"sent");
 }
 assert.ok(!s.world.logs.join("").includes("abcd"),"the mail password never reaches the logs");
});
test("booking ids that aren't real",async()=>{for(const booking_id of [undefined,"x",{},crypto.randomUUID()])for(const a of ["update_booking","confirm_payment","add_zoom_link","retry_email"])assert.equal((await own(a,{booking_id,status:"declined",zoom_url:"https://zoom.us/j/1"})).status,404,a);});
