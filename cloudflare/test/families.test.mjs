import {after,test} from "node:test";import assert from "node:assert/strict";
import {progress,server,sha,soon,token} from "./helpers.mjs";
const s=await server();after(s.stop);
await s.pack("maths_4_5","4-5");await s.pack("maths_6_7","6-7");await s.pack("english_4_5","4-5",0);
const boss=await s.owner(),pack=(code,extra={})=>({action:"get_pack_content",pack_code:code,...extra});

test("free plan: one child, even when two requests arrive together",async()=>{
 const p=await s.parent({ages:[]}),add=()=>s.api("family",{action:"add_child",nickname:"Ada",age_band:"4-5"},p.key);
 assert.deepEqual((await Promise.all([add(),add(),add()])).map(r=>r.status).sort(),[200,403,403]);
 await s.givePlus(p.user.id);const more=[];for(let i=0;i<13;i++)more.push((await add()).status);assert.equal(more.filter(x=>x===200).length,11);
});
test("a child's details are checked",async()=>{
 const p=await s.parent({ages:[]});
 for(const body of [{nickname:"",age_band:"4-5"},{nickname:"x".repeat(31),age_band:"4-5"},{nickname:"Ada",age_band:"9-10"},{nickname:"Ada",age_band:["4-5"]},{nickname:null,age_band:"4-5"}])assert.equal((await s.api("family",{action:"add_child",...body},p.key)).status,400,JSON.stringify(body));
 const made=await s.api("family",{action:"add_child",nickname:"A\nd\u0000a\t<b>",age_band:"4-5"},p.key);assert.equal(made.status,200);assert.doesNotMatch(made.data.child.nickname,/[\u0000-\u001f]/);
 for(const body of [{focus_department:"art",weekly_target:5},{focus_department:"maths",weekly_target:4},{focus_department:"maths",weekly_target:"5"}])assert.equal((await s.api("family",{action:"update_child",child_id:made.data.child.id,...body},p.key)).status,400);
 assert.equal((await s.api("family",{action:"update_child",child_id:made.data.child.id,focus_department:"maths",weekly_target:7},p.key)).status,200);
});
test("the family page has everything in one reply",async()=>{
 const p=await s.parent({plus:true,ages:["4-5","6-7"]});await s.api("child",{...progress("k1"),child_id:p.child.id},p.key);
 const {data}=await s.api("family",{action:"me"},p.key);
 assert.deepEqual(data.children.map(c=>[c.nickname,c.finished]),[["Child0",1],["Child1",0]]);assert.equal(data.plus.plan_code,"plus_monthly");assert.equal(data.pin_set,false);assert.ok(!JSON.stringify(data).includes("pin_hash")&&!JSON.stringify(data).includes("google"));
});
test("one family can never reach another's",async()=>{
 const a=await s.parent({plus:true}),b=await s.parent({plus:true}),id=a.child.id,tablet=await s.device(a),session=(await s.api("family",{action:"devices"},a.key)).data.sessions[0].id;
 await s.api("child",{...progress("secret")},tablet);
 for(const [service,body] of [["family",{action:"update_child",child_id:id,focus_department:"maths",weekly_target:5}],["family",{action:"learning",child_id:id}],["family",{action:"save_profile",child_id:id,results:[{department:"maths",skill:"x",starting_level:"confident"}]}],["family",{action:"save_check",child_id:id,department:"maths",skill:"x",outcome:"independent"}],["family",{action:"connect_device",child_id:id}],["child",{...progress("k"),child_id:id}],["child",pack("maths_4_5",{child_id:id})]]){
  const r=await s.api(service,body,b.key);assert.equal(r.status,403,body.action);assert.ok(!JSON.stringify(r.data).includes("Child0"));}
 assert.equal((await s.api("family",{action:"end_device",session_id:session},b.key)).status,404);assert.equal((await s.api("child",{action:"validate"},tablet)).status,200);
 assert.equal((await s.api("family",{action:"devices"},b.key)).data.sessions.length,0);
 for(const bad of [undefined,null,"",{},[id],"' or '1'='1",id.toUpperCase()+"x"])assert.equal((await s.api("family",{action:"learning",child_id:bad},a.key)).status,403);
 assert.equal((await s.api("family",{action:"end_device",session_id:session},a.key)).status,200);assert.equal((await s.api("child",{action:"validate"},tablet)).status,401);
});
test("a connected device only ever acts for its own child",async()=>{
 const a=await s.parent({plus:true,ages:["4-5","6-7"]}),tablet=await s.device(a,a.children[0]);
 await s.api("child",{...progress("k"),child_id:a.children[1].id},tablet);assert.equal(await s.count("progress","child_id=?",a.children[1].id),0);assert.equal(await s.count("progress","child_id=?",a.children[0].id),1);
 for(const [service,body] of [["family",{action:"me"}],["payments",{action:"my_requests"}],["tutoring",{action:"my_bookings"}],["owner",{action:"list"}]])assert.equal((await s.api(service,body,tablet)).status,401);
 assert.equal((await s.api("child",pack("maths_6_7",{child_id:a.children[1].id}),tablet)).data.access,"age_mismatch");
});
test("a connection code works once, for five minutes, and a new code replaces the old one",async()=>{
 const p=await s.parent({plus:true}),make=async()=>(await s.api("family",{action:"connect_device",child_id:p.child.id},p.key)).data,redeem=code=>s.api("child",{action:"redeem",code});
 const first=await make(),second=await make();assert.match(first.code,/^\d{8}$/);assert.equal(await s.count("device_codes","code_hash=?",second.code),0);
 assert.equal((await redeem(first.code)).status,404);
 const both=await Promise.all([1,2,3].map(()=>redeem(second.code.replace(/(....)/,"$1 "))));assert.deepEqual(both.map(r=>r.status).sort(),[200,404,404]);
 const late=await make();await s.db.prepare("update device_codes set expires_at=? where child_id=?").bind(soon(-1),p.child.id).run();assert.equal((await redeem(late.code)).status,404);
 for(const code of ["","1234","123456789",{},null,"abcdefgh"])assert.equal((await redeem(code)).status,400);
 const good=both.find(r=>r.status===200).data;assert.equal(await s.count("devices","token_hash=?",good.token),0);assert.deepEqual(Object.keys(good.child).sort(),["age_band","focus_department","id","nickname"]);
});
test("free plan: one device, on the first child",async()=>{
 const p=await s.parent(),tablet=await s.device(p);assert.ok(tablet.child);assert.equal((await s.api("family",{action:"connect_device",child_id:p.child.id},p.key)).status,403);
 const lapsed=await s.parent({plus:true,ages:["4-5","6-7"]}),one=await s.device(lapsed,lapsed.children[0]),two=await s.device(lapsed,lapsed.children[1]);
 await s.db.prepare("update memberships set ends_at=? where parent_id=?").bind(soon(-1),lapsed.user.id).run();
 assert.equal((await s.api("child",{action:"validate"},two)).status,403);assert.equal((await s.api("child",{action:"validate"},two)).status,401);assert.equal((await s.api("child",{action:"validate"},one)).status,200);
 await s.api("child",{action:"revoke_current"},one);
 const second=await s.api("family",{action:"connect_device",child_id:lapsed.children[1].id},lapsed.key);assert.equal(second.status,403,"a second child needs Plus, so no code that would only fail later");
});
test("an expired device stops working",async()=>{
 const p=await s.parent(),tablet=await s.device(p);await s.db.prepare("update devices set expires_at=? where token_hash=?").bind(soon(-1),sha(tablet.child)).run();
 for(const body of [{action:"validate"},{action:"badges"},progress("k"),pack("maths_4_5"),{action:"revoke_current"}])assert.equal((await s.api("child",body,tablet)).status,401,body.action);
});
test("grown-up PIN: checked, limited, and never stored as typed",async()=>{
 const p=await s.parent(),tablet=await s.device(p),end=(password,on=tablet)=>s.api("child",{action:"parent_end_session",password},on);
 assert.equal((await end("1234")).status,409);
 for(const pin of ["123","12345","abcd","",null,"12 4","１２３４"])assert.equal((await s.api("family",{action:"set_pin",pin},p.key)).status,400,String(pin));
 assert.equal((await s.api("family",{action:"set_pin",pin:"0427"},p.key)).status,200);assert.equal((await s.api("family",{action:"me"},p.key)).data.pin_set,true);assert.equal(await s.count("parents","pin_hash like '%0427%'"),0);
 for(let i=0;i<8;i++)assert.equal((await end("000"+i)).status,403);assert.equal((await end("0427")).status,429);
 const q=await s.parent(),other=await s.device(q);await s.api("family",{action:"set_pin",pin:"0427"},q.key);assert.equal((await end("0427",other)).status,200);assert.equal((await s.api("child",{action:"validate"},other)).status,401);
});
test("progress: saved once per activity, with a history and badges for Plus",async()=>{
 const free=await s.parent(),r=await s.api("child",{...progress("k1"),child_id:free.child.id},free.key);assert.deepEqual([r.status,r.data.premium,r.data.new_badges.length],[200,false,0]);
 const p=await s.parent({plus:true}),go=(key,subject,more)=>s.api("child",{...progress(key,subject,more),child_id:p.child.id},p.key),codes=r=>r.data.new_badges.map(b=>b.badge_code);
 assert.deepEqual(codes(await go("k1")),["first_steps"]);assert.deepEqual(codes(await go("k2","english")),[]);assert.deepEqual(codes(await go("k3","reading")),["all_round_learner"]);await go("k4");assert.deepEqual(codes(await go("k5")),["practice_star"]);
 for(let i=6;i<10;i++)await go("k"+i);assert.deepEqual(codes(await go("k10")),["curious_learner"]);assert.deepEqual(codes(await go("k11")),[]);
 assert.equal(await s.count("progress","child_id=?",p.child.id),11);const seen=(await s.api("family",{action:"learning",child_id:p.child.id},p.key)).data;assert.equal(seen.badges.length,4);assert.equal(seen.records.length,11);assert.equal(seen.records[0].first_try_correct,true);
});
test("a repeated send after a lost reply isn't counted twice",async()=>{
 const p=await s.parent({plus:true}),send=()=>s.api("child",{...progress("same"),child_id:p.child.id},p.key);await send();await send();await Promise.all([send(),send()]);
 assert.equal(await s.count("learning_records","child_id=?",p.child.id),1);
 await s.db.prepare("update learning_records set created_at=? where child_id=?").bind(soon(-300),p.child.id).run();await send();assert.equal(await s.count("learning_records","child_id=?",p.child.id),2);
});
test("odd progress details are refused, never a server error",async()=>{
 const p=await s.parent(),go=more=>s.api("child",{...progress("k"),child_id:p.child.id,...more},p.key);
 for(const more of [{department:"bonus"},{department:null},{activity_key:""},{activity_key:"x".repeat(181)}])assert.equal((await go(more)).status,400,JSON.stringify(more));
 for(const more of [{skill:null},{skill:"x".repeat(500)},{activity_title:"x".repeat(500)},{attempt_count:-5},{attempt_count:1e99},{attempt_count:"abc"},{attempt_count:{}},{first_try_correct:"yes"},{skill:"😀".repeat(200)}])assert.equal((await go({...more,activity_key:"k"+Math.random()})).status,200,JSON.stringify(more).slice(0,60));
});
test("saving a learning profile and a check, including broken input",async()=>{
 const p=await s.parent(),save=results=>s.api("family",{action:"save_profile",child_id:p.child.id,results},p.key),row={department:"maths",skill:"Shapes",starting_level:"confident",evidence:"ok"};
 assert.equal((await save([row,{...row,skill:"Counting"}])).status,200);assert.equal((await save([{...row,starting_level:"developing"}])).status,200);
 const seen=(await s.api("family",{action:"learning",child_id:p.child.id},p.key)).data.profiles;assert.equal(seen.length,2);assert.equal(seen.find(x=>x.skill==="Shapes").starting_level,"developing");
 for(const bad of [[],null,"x",{},[null],[5],[{...row,skill:""}],[{...row,department:"art"}],[{...row,starting_level:"great"}]])assert.equal((await save(bad)).status,400,JSON.stringify(bad));
 const check=more=>s.api("family",{action:"save_check",child_id:p.child.id,department:"maths",skill:"Shapes",outcome:"independent",evidence:"ok",...more},p.key);
 assert.equal((await check({})).status,200);for(const more of [{skill:""},{outcome:"yes"},{department:"x"}])assert.equal((await check(more)).status,400,JSON.stringify(more));
});
test("paid lessons open only for the right child in a family that has paid",async()=>{
 const p=await s.parent({ages:["4-5"]}),open=(code,key=p.key,child_id=p.child.id)=>s.api("child",pack(code,{child_id}),key);
 assert.equal((await open("maths_4_5")).data.access,"locked");assert.ok(!(await open("maths_4_5")).data.content);
 assert.deepEqual((({access,child_age})=>[access,child_age])((await open("maths_6_7")).data),["age_mismatch","4-5"]);
 assert.equal((await open("english_4_5")).data.access,"unavailable");assert.equal((await open("reading_4_5")).data.access,"unavailable");
 const pay=crypto.randomUUID();await s.db.batch([s.db.prepare("insert into payments(id,parent_id,purchase_type,item_code,amount_kobo,reference,status,created_at) values(?,?,'pack','maths_4_5',1000000,?,'approved',?)").bind(pay,p.user.id,pay,soon(0)),s.db.prepare("insert into pack_purchases values(?,'maths_4_5',?,?)").bind(p.user.id,pay,soon(0))]);
 const got=await open("maths_4_5");assert.equal(got.data.allowed,true);assert.equal(got.data.content.items[0].title,"“Ship” & <b>");assert.equal(got.headers.get("access-control-allow-origin"),"https://onissmartstart.github.io");assert.equal(got.headers.get("cache-control"),"no-store");
 assert.equal((await s.api("child",pack("maths_4_5"),await s.device(p))).data.allowed,true);
 const plus=await s.parent({plus:true});assert.equal((await open("maths_4_5",plus.key,plus.child.id)).data.allowed,true);
 await s.db.prepare("update memberships set ends_at=? where parent_id=?").bind(soon(-1),plus.user.id).run();assert.equal((await open("maths_4_5",plus.key,plus.child.id)).data.access,"locked");
 const later=await s.parent({ages:["4-5"]});await s.givePlus(later.user.id,3600,7200);assert.equal((await open("maths_4_5",later.key,later.child.id)).data.access,"locked","a plan that hasn't started");
 assert.equal((await s.api("child",pack("maths_6_7"),boss)).data.allowed,true);assert.equal((await s.api("child",pack("english_4_5"),boss)).data.allowed,true);assert.equal((await s.api("child",pack("reading_4_5"),boss)).data.access,"content_missing");
 assert.equal((await s.api("child",pack("maths_4_5"))).status,401);assert.equal((await s.api("child",pack("maths_4_5"),p.key)).status,400);
 for(const code of ["","x","maths_2_9","maths_3_5","maths_4_5' or 1=1 --","maths_4_5\n",null])assert.notEqual((await open(code)).status,500,String(code));
});
test("lessons open in one request, and only new ones are sent again",async()=>{
 const p=await s.parent({plus:true,ages:["4-5","6-7"]}),open=(packs,as=p.key,extra={child_id:p.child.id})=>s.api("child",{action:"open_packs",packs,...extra},as);
 const first=(await open([{code:"maths_4_5"},{code:"english_4_5"},{code:"maths_6_7"},{code:"bonus_4_5"}])).data,{version,content}=first.packs.maths_4_5;
 assert.equal(first.child_age,"4-5");assert.ok(content&&version);assert.deepEqual([first.packs.english_4_5.access,first.packs.maths_6_7.access,first.packs.bonus_4_5.access],["unavailable","age_mismatch","unavailable"]);
 assert.deepEqual((await open([{code:"maths_4_5",have:version}])).data.packs.maths_4_5,{allowed:true,version,same:true});
 assert.deepEqual((await open([{code:"maths_4_5",have:"2020-01-01"}])).data.packs.maths_4_5.content,content);
 // Keeping a copy never replaces paying: access is checked with or without one.
 const free=await s.parent();assert.deepEqual((await open([{code:"maths_4_5",have:version}],free.key,{child_id:free.child.id})).data.packs.maths_4_5,{allowed:false,access:"locked"});
 await s.db.prepare("update memberships set ends_at='2020-01-01' where parent_id=?").bind(p.user.id).run();assert.deepEqual((await open([{code:"maths_4_5",have:version}])).data.packs.maths_4_5,{allowed:false,access:"locked"});
});
test("opening lessons is refused for the wrong person, and odd requests are never a server error",async()=>{
 const a=await s.parent({plus:true}),b=await s.parent({plus:true}),packs=[{code:"maths_4_5"}],open=(body,as)=>s.api("child",{action:"open_packs",packs,...body},as);
 assert.equal((await open({child_id:a.child.id},b.key)).status,403);assert.equal((await open({},a.key)).status,400);assert.equal((await open({child_id:a.child.id})).status,401);assert.equal((await open({child_id:a.child.id},token())).status,401);assert.equal((await open({child_id:a.child.id},{child:token()})).status,401);
 // A connected device always opens its own child's lessons, whatever child it asks for.
 const tablet=await s.device(a);assert.ok((await open({child_id:b.child.id},tablet)).data.packs.maths_4_5.allowed);
 for(const odd of [undefined,null,"maths_4_5",[],[null],[{}],[{code:["maths_4_5"]}],[{code:"maths_4_6"}],[{code:"maths_4_5' or 1=1"}],[{code:"maths_4_5~0"}]])assert.equal((await open({child_id:a.child.id,packs:odd},a.key)).status,400,JSON.stringify(odd));
 const owner=(await s.api("child",{action:"open_packs",packs:[{code:"english_4_5"},{code:"bonus_4_5"}]},boss)).data.packs;assert.ok(owner.english_4_5.content);assert.equal(owner.bonus_4_5.access,"content_missing");
});
test("the login works inside the message, and a made-up one doesn't",async()=>{
 const p=await s.parent({plus:true}),tablet=await s.device(p);
 assert.equal((await s.api("family",{action:"me",brief:true,parent_token:p.key})).data.children[0].finished,undefined);
 assert.equal((await s.api("child",{action:"validate",child_token:tablet.child})).status,200);
 for(const parent_token of [token(),"x",["a"],null,"Bearer "+p.key])assert.equal((await s.api("family",{action:"me",parent_token})).status,401);
 assert.equal((await s.api("family",{action:"me",parent_token:p.key},null,{origin:"https://evil.example"})).status,403);
});
