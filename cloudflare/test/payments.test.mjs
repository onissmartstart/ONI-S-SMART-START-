import {after,test} from "node:test";import assert from "node:assert/strict";
import {OWNER,server,soon} from "./helpers.mjs";
const s=await server();after(s.stop);
await s.pack("maths_4_5","4-5");await s.pack("reading_4_5","4-5",0);
const boss=await s.owner(),ask=(key,item_code="plus_monthly",purchase_type="membership")=>s.api("payments",{action:"create_request",purchase_type,item_code},key),mine=async key=>(await s.api("payments",{action:"my_requests"},key)).data.requests;
const approve=request_id=>s.api("payments",{action:"approve_premium_request",request_id},boss),me=async key=>(await s.api("family",{action:"me"},key)).data;

test("no payment details are shown until the owner has added an account",async()=>{
 const p=await s.parent();assert.equal((await ask(p.key)).status,503);assert.equal(await s.count("payments"),0);assert.equal((await s.api("owner",{action:"get_bank"},boss)).data.bank,null);
 const save=more=>s.api("owner",{action:"save_bank",bank_name:"Test Bank",account_name:"Test Name",account_number:"0123456789",...more},boss);
 for(const more of [{account_number:"123"},{account_number:"01234567890"},{account_number:"01234abc89"},{bank_name:""},{account_name:" "}])assert.equal((await save(more)).status,400,JSON.stringify(more));
 assert.equal((await save({account_number:"0123 456 789"})).status,200);assert.deepEqual((await s.api("owner",{action:"get_bank"},boss)).data.bank,{bank_name:"Test Bank",account_name:"Test Name",account_number:"0123456789"});
});
test("asking to pay sets the price on the server and gives one reference",async()=>{
 const p=await s.parent();
 for(const [code,amount] of [["plus_monthly",600000],["plus_six_months",3000000],["plus_yearly",5000000]]){const r=await s.api("payments",{action:"create_request",purchase_type:"membership",item_code:code,amount_kobo:1,status:"approved",parent_id:"x"},p.key);assert.equal(r.data.request.amount_kobo,amount);assert.equal(r.data.request.status,"pending");assert.match(r.data.request.reference,/^SSP-[0-9A-F]{10}$/);assert.equal(r.data.bank.account_number,"0123456789");}
 const again=await Promise.all([ask(p.key),ask(p.key),ask(p.key)]);assert.equal(new Set(again.map(r=>r.data.request.reference)).size,1);assert.equal((await mine(p.key)).length,3);
 const both=await s.parent(),race=await Promise.all([1,2,3].map(()=>ask(both.key)));assert.equal(new Set(race.map(r=>r.data.request.reference)).size,1);
});
test("only real plans and published packs can be bought",async()=>{
 const p=await s.parent();
 for(const [code,type,status] of [["free","membership",400],["constructor","membership",400],["__proto__","membership",400],["maths_4_5","membership",400],["plus_monthly","pack",404],["reading_4_5","pack",404],["maths_9_9","pack",404],["","pack",404],["maths_4_5","gift",400],["maths_4_5","pack",200]])assert.equal((await ask(p.key,code,type)).status,status,code+" "+type);
});
test("approving opens a plan once, and paying again adds time on the end",async()=>{
 const p=await s.parent(),first=(await ask(p.key)).data.request;assert.equal((await me(p.key)).plus,null);
 const all=await Promise.all([approve(first.id),approve(first.id),approve(first.id)]);assert.deepEqual(all.map(r=>r.status).sort(),[200,409,409]);assert.equal((await approve(first.id)).status,409);assert.equal(await s.count("memberships","parent_id=?",p.user.id),1);
 const until=(await me(p.key)).plus.ends_at,days=(new Date(until)-Date.now())/864e5;assert.ok(days>27&&days<32,days+" days");
 const more=(await ask(p.key,"plus_yearly")).data.request;await approve(more.id);const longer=(new Date((await me(p.key)).plus.ends_at)-new Date(until))/864e5;assert.ok(longer>364&&longer<367,longer+" days");
});
test("two payments approved at the same moment both count in full",async()=>{
 for(let round=0;round<4;round++){
  const p=await s.parent(),a=(await ask(p.key)).data.request,b=(await ask(p.key,"plus_six_months")).data.request;
  assert.deepEqual((await Promise.all([approve(a.id),approve(b.id)])).map(r=>r.status),[200,200]);
  const days=(new Date((await me(p.key)).plus.ends_at)-Date.now())/864e5;assert.ok(days>207&&days<217,"7 months, not "+Math.round(days)+" days");
 }
});
test("buying a pack opens it, and it can't be bought twice",async()=>{
 const p=await s.parent(),r=(await ask(p.key,"maths_4_5","pack")).data.request;assert.equal(r.amount_kobo,1000000);await approve(r.id);
 assert.deepEqual((await me(p.key)).packs.map(x=>x.pack_code),["maths_4_5"]);assert.equal((await ask(p.key,"maths_4_5","pack")).status,409);
});
test("a second payment for a pack the family already has says so",async()=>{
 const p=await s.parent(),r=(await ask(p.key,"maths_4_5","pack")).data.request;await approve(r.id);
 await s.db.prepare("insert into payments(id,parent_id,purchase_type,item_code,amount_kobo,reference,created_at) values('00000000-0000-4000-8000-000000000001',?,'pack','maths_4_5',1000000,'SSP-X',?)").bind(p.user.id,soon(0)).run();
 const again=await approve("00000000-0000-4000-8000-000000000001");assert.equal(again.status,409);assert.match(again.data.error,/already has this learning pack/);assert.equal(await s.count("payments","reference='SSP-X' and status='pending'"),1);
});
test("many payments approved together all count, or say try again and stay open",async()=>{
 const p=await s.parent(),asks=[];for(const plan of ["plus_monthly","plus_six_months","plus_yearly"])asks.push((await ask(p.key,plan)).data.request);
 const done=await Promise.all(asks.map(r=>approve(r.id)));assert.deepEqual(done.map(r=>r.status),[200,200,200]);const days=(new Date((await me(p.key)).plus.ends_at)-Date.now())/864e5;assert.ok(days>574&&days<583,"19 months, not "+Math.round(days)+" days");
});
test("saying no to a payment opens nothing and tells the parent why",async()=>{
 const p=await s.parent(),r=(await ask(p.key)).data.request,no=(request_id,review_note)=>s.api("payments",{action:"reject_premium_request",request_id,review_note},boss);
 assert.equal((await no(r.id,"Not found")).status,200);assert.equal((await no(r.id,"x")).status,409);assert.equal((await approve(r.id)).status,409);
 const seen=(await mine(p.key))[0];assert.deepEqual([seen.status,seen.review_note],["rejected","Not found"]);assert.equal((await me(p.key)).plus,null);
 const next=(await ask(p.key)).data.request;assert.notEqual(next.reference,r.reference);await no(next.id,"");assert.match((await mine(p.key)).find(x=>x.id===next.id).review_note,/couldn't find/);
});
test("only the owner can use the owner's tools",async()=>{
 const p=await s.parent({plus:true}),tablet=await s.device(p),r=(await ask(p.key)).data.request;await ask(p.key);
 const owners=[["payments",["list_premium_requests","approve_premium_request","reject_premium_request"]],["owner",["list","list_parents","update_booking","confirm_payment","add_zoom_link","retry_email","add_slot","delete_slot","get_bank","save_bank","nonsense"]]];
 for(const [service,actions] of owners)for(const action of actions){const body={action,request_id:r.id,bank_name:"Evil",account_name:"Evil",account_number:"9999999999"};
  assert.equal((await s.api(service,body,p.key)).status,403,action+" as parent");assert.equal((await s.api(service,body,tablet)).status,401,action+" as child");assert.equal((await s.api(service,body)).status,401,action+" as visitor");}
 assert.equal((await mine(p.key))[0].status,"pending");assert.equal((await s.api("owner",{action:"get_bank"},boss)).data.bank.account_number,"0123456789");
 for(const gone of ["list_packs","save_pack"])assert.equal((await s.api("owner",{action:gone,pack_code:"maths_4_5",content:"{}"},boss)).status,400);
});
test("a parent sees only their own payments, and the owner sees who paid",async()=>{
 const a=await s.parent({name:"Ngozi"}),b=await s.parent();await ask(a.key);assert.equal((await mine(b.key)).length,0);
 const seen=(await s.api("payments",{action:"list_premium_requests"},boss)).data.requests.find(r=>r.parent_profiles.parent_name.includes(a.email));assert.equal(seen.parent_profiles.parent_name,"Ngozi ("+a.email+")");assert.ok(!JSON.stringify(seen).includes("google"));
 for(const id of [undefined,"","x",{},"' or 1=1 --"])assert.equal((await approve(id)).status,404);assert.equal((await approve(crypto.randomUUID())).status,409);
});
test("month lengths and leap years",async()=>{
 const {addMonths}=await import("../src/payments.js"),to=(d,n)=>addMonths(new Date(d),n).toISOString().slice(0,10);
 assert.equal(to("2027-01-31T10:00:00Z",1),"2027-02-28");assert.equal(to("2028-01-31T10:00:00Z",1),"2028-02-29");assert.equal(to("2028-02-29T10:00:00Z",12),"2029-02-28");assert.equal(to("2026-08-31T10:00:00Z",6),"2027-02-28");assert.equal(to("2026-12-31T23:59:00Z",1),"2027-01-31");
});
