import {after,test} from "node:test";import assert from "node:assert/strict";
import {SITE,progress,server,soon,token} from "./helpers.mjs";
const s=await server();after(s.stop);

test("only this website's pages may call the server",async()=>{
 for(const origin of [null,"https://evil.example","null",SITE+".evil.example","http://onissmartstart.github.io",SITE+"/"]){const r=await s.api("family",{action:"me"},null,{origin});assert.equal(r.status,403,String(origin));}
 const r=await s.raw("/api/family",{method:"OPTIONS",headers:{Origin:SITE,"Access-Control-Request-Method":"POST"}});assert.equal(r.status,204);assert.equal(r.headers.get("access-control-allow-origin"),SITE);assert.match(r.headers.get("access-control-allow-headers"),/x-child-session/);assert.equal(r.headers.get("access-control-allow-credentials"),null);
 assert.equal((await s.raw("/api/family",{method:"OPTIONS",headers:{Origin:"https://evil.example"}})).status,403);
});
test("wrong addresses, methods and shapes get a clean refusal",async()=>{
 for(const path of ["/","/api","/api/","/api/constructor","/api/__proto__","/api/toString","/api/family/x","/login/","/login/google/x","/API/family","/api//family"])assert.equal((await s.raw(path,{method:"POST",headers:{Origin:SITE},body:"{}"})).status,404,path);
 for(const method of ["GET","PUT","DELETE","PATCH","HEAD"])assert.equal((await s.raw("/api/family",{method,headers:{Origin:SITE}})).status,405,method);
 assert.equal((await s.raw("/login",{method:"POST",body:"x"})).status,404);
 for(const text of ["","{","[]","null","5",'"x"',"[{}]"])assert.equal((await s.api("child",null,null,{text})).status,400,text);
 const p=await s.parent();
 for(const service of ["login","family","child","payments","tutoring","owner"])for(const action of [undefined,null,"","nonsense","constructor","__proto__","toString",{},["me"],5]){const r=await s.api(service,{action},p.key);assert.ok([400,403,404].includes(r.status),service+" "+JSON.stringify(action)+" gave "+r.status);}
 assert.equal((await s.api("family",null,p.key,{text:'{"__proto__":{"action":"me"}}'})).status,400);
});
test("every reply carries the safety headers",async()=>{
 for(const r of [await s.api("family",{action:"me"}),await s.raw("/x"),await s.raw("/api/login",{method:"OPTIONS",headers:{Origin:SITE}})])for(const [h,v] of [["cache-control",/no-store/],["referrer-policy",/no-referrer/],["x-content-type-options",/nosniff/],["strict-transport-security",/max-age/]])assert.match(r.headers.get(h)||"",v,h);
});
test("large requests are refused before they are read in full",async()=>{
 assert.equal((await s.api("child",{action:"redeem",code:"x".repeat(30000)})).status,413);
 const p=await s.parent();assert.equal((await s.api("owner",{action:"list",x:"x".repeat(30000)},p.key)).status,413);
 let pulled=0;const body=new ReadableStream({pull(c){pulled++;if(pulled>2000)return c.close();c.enqueue(new TextEncoder().encode("x".repeat(1000)));}});
 const r=await s.raw("/api/child",{method:"POST",headers:{Origin:SITE,"Content-Type":"application/json"},body,duplex:"half"}).catch(()=>({status:413}));assert.equal(r.status,413);
});
test("objects sent where text belongs are refused, never a server fault",async()=>{
 const p=await s.parent({plus:true}),tablet=await s.device(p),odd={toString:1,valueOf:1};
 const calls=[["family",{action:"add_child",nickname:odd,age_band:"4-5"}],["family",{action:"set_pin",pin:odd}],["family",{action:"set_pin",pin:["1234"]}],["family",{action:"end_device",session_id:odd}],["family",{action:"learning",child_id:odd}],["child",{action:"redeem",code:odd}],["child",{action:"get_pack_content",pack_code:odd}],["child",{...progress("k"),activity_key:odd,child_id:p.child.id}],["payments",{action:"create_request",purchase_type:"pack",item_code:odd}],["tutoring",{action:"request_slot",slot_id:odd}],["login",{action:"login",email:odd,proof:odd}],["login",{action:"login",email:"a@example.com",proof:token(),old_proof:odd}],["login",{action:"send_code",email:odd}],["login",{action:"set_password",ticket:odd,code:odd,proof:odd}]];
 for(const [service,body] of calls){const r=await s.api(service,body,p.key);assert.ok(r.status>=400&&r.status<500,service+" "+body.action+" gave "+r.status);}
 assert.equal((await s.api("child",{action:"parent_end_session",password:odd},tablet)).status,409);assert.equal((await s.api("child",{...progress("k"),attempt_count:odd,skill:odd,child_id:p.child.id},p.key)).status,200);
});
test("bad login tokens are simply not logged in",async()=>{
 for(const key of ["x",token(),"' or 1=1 --",token()+"0",token().toUpperCase()])assert.equal((await s.api("family",{action:"me"},key)).status,401);
 for(const child of ["x",token()])assert.equal((await s.api("child",{action:"validate"},{child})).status,401);
});
test("guessing connection codes is cut off for one address, one home network, and everyone together",async()=>{
 const guess=(ip,n)=>s.api("child",{action:"redeem",code:String(10000000+n)},null,{ip});
 const one=[];for(let i=0;i<45;i++)one.push((await guess("198.51.100.7",i)).status);assert.equal(one.filter(x=>x===404).length,40);assert.equal(one.at(-1),429);assert.equal((await guess("198.51.100.8",99)).status,404);
 const v6=[];for(let i=0;i<45;i++)v6.push((await guess("2001:db8:1:2:"+i.toString(16)+"::1",i)).status);assert.equal(v6.at(-1),429,"changing the end of an IPv6 address doesn't help");assert.equal((await guess("2001:db8:1:3::1",1)).status,404);
 assert.equal((await guess("2001:0db8:0001:0002::5",1)).status,429,"the same network written another way");assert.equal((await guess("::ffff:198.51.100.7",1)).status,429);
 const writes=()=>s.db.prepare("select sum(tries) n from attempts").first("n"),before=await writes();for(let i=0;i<5;i++)await guess("198.51.100.7",i);assert.equal(await writes(),before,"a blocked address can't use up the day's free writes");
 await s.db.prepare("update attempts set tries=5000 where tries>=80").run();assert.equal((await guess("198.51.100.99",1)).status,429);
 assert.equal(await s.count("attempts","bucket like '%198%'"),0,"addresses aren't stored");await s.db.prepare("delete from attempts").run();
});
test("too many of anything is slowed down",async()=>{
 const p=await s.parent({plus:true}),codes=[];for(let i=0;i<12;i++)codes.push((await s.api("family",{action:"connect_device",child_id:p.child.id},p.key)).status);assert.deepEqual(codes.slice(9),[200,429,429]);
 const all=[];for(let i=0;i<7;i++)all.push(...await Promise.all(Array.from({length:30},(_,n)=>s.api("child",{...progress("a"+i+"-"+n),child_id:p.child.id},p.key))));assert.equal(all.filter(r=>r.status===200).length,200);assert.equal(all.at(-1).status,429);
 const rows=[{department:"maths",skill:"Shapes",starting_level:"confident"}],saves=[];for(let i=0;i<32;i++)saves.push((await s.api("family",{action:"save_profile",child_id:p.child.id,results:rows},p.key)).status);assert.deepEqual(saves.slice(29),[200,429,429]);
});
test("a server fault says nothing about what went wrong",async()=>{
 const p=await s.parent();await s.db.exec("alter table bookings rename to hidden");const r=await s.api("tutoring",{action:"my_bookings"},p.key);await s.db.exec("alter table hidden rename to bookings");
 assert.equal(r.status,500);assert.ok(!/sql|table|bookings/i.test(JSON.stringify(r.data)),JSON.stringify(r.data));
});
test("the nightly tidy-up removes only what has expired",async()=>{
 const live=await s.parent({plus:true}),tablet=await s.device(live),old=soon(-10);
 await s.db.batch([s.db.prepare("insert into sessions values('old',?,?)").bind(live.user.id,old),s.db.prepare("insert into login_codes values('old','x@example.com','x',0,?)").bind(old),s.db.prepare("insert into device_codes values('old',?,?,?)").bind(live.user.id,live.child.id,old),s.db.prepare("insert into devices values('old','old',?,?,?,?,?)").bind(live.user.id,live.child.id,old,old,old),s.db.prepare("insert into attempts values('old',1,1)"),s.db.prepare("insert into attempts values('new',?,1)").bind(Math.floor(Date.now()/1000))]);
 const worker=await s.mf.getWorker(),done=await worker.scheduled({cron:"23 3 * * *"});assert.equal(done.outcome,"ok");
 for(const [table,column] of [["sessions","token_hash"],["login_codes","ticket_hash"],["device_codes","code_hash"],["devices","id"],["attempts","bucket"]])assert.equal(await s.count(table,column+"='old'"),0,table);
 assert.equal(await s.count("attempts","bucket='new'"),1);assert.equal((await s.api("family",{action:"me"},live.key)).status,200);assert.equal((await s.api("child",{action:"validate"},tablet)).status,200);
});
test("removing a parent removes everything about the family",async()=>{
 const p=await s.parent({plus:true});await s.device(p);await s.api("child",{...progress("z"),child_id:p.child.id},p.key);await s.db.prepare("delete from memberships where parent_id=?").bind(p.user.id).run();await s.db.prepare("delete from parents where id=?").bind(p.user.id).run();
 for(const [t,c] of [["children","parent_id"],["devices","parent_id"],["sessions","parent_id"],["payments","parent_id"]])assert.equal(await s.count(t,c+"=?",p.user.id),0,t);assert.equal(await s.count("learning_records","child_id=?",p.child.id),0);
});
