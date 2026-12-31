// Plus plans and subject packs, paid by bank transfer. Nothing opens until the owner confirms the money arrived.
import {Problem,isId,needOwner,needParent,note,now,text} from "./lib.js";

// To change a price, change it here and in the matching text on pricing.html and smart-start-plus.html.
const PLANS={plus_monthly:{amount:600000,months:1},plus_six_months:{amount:3000000,months:6},plus_yearly:{amount:5000000,months:12}};
const PACK_PRICE=1000000;
const SHOWN="id,purchase_type,item_code,amount_kobo,reference,status,review_note,created_at";
const BANK="select bank_name,account_name,account_number from bank_account where id=1";

/** The same day some months later, or the last day of that month when it is shorter. */
export function addMonths(date,months){
 const result=new Date(date),day=result.getUTCDate();
 result.setUTCDate(1);result.setUTCMonth(result.getUTCMonth()+months);
 result.setUTCDate(Math.min(day,new Date(Date.UTC(result.getUTCFullYear(),result.getUTCMonth()+1,0)).getUTCDate()));
 return result;
}

export async function payments(body,request,env){
 const db=env.DB;
 if(body.action==="create_request"){
  const parent=await needParent(request,env),code=text(body.item_code,40),plan=body.purchase_type==="membership"&&Object.hasOwn(PLANS,code)?PLANS[code]:null;
  if(!plan&&body.purchase_type!=="pack")throw new Problem("Choose a Smart Start Plus plan or a learning pack.");
  const [bank,pack,owned,open]=(await db.batch([db.prepare(BANK),
   db.prepare("select 1 from packs where pack_code=? and is_published=1").bind(code),
   db.prepare("select 1 from pack_purchases where parent_id=? and pack_code=?").bind(parent.id,code),
   db.prepare("select "+SHOWN+" from payments where parent_id=? and item_code=? and status='pending'").bind(parent.id,code)])).map(r=>r.results[0]);
  if(!plan&&!pack)throw new Problem("This learning pack isn't ready to buy yet.",404);
  if(!plan&&owned)throw new Problem("Your family already has this learning pack.",409);
  if(!bank)throw new Problem("Our account details aren't ready yet. Please email onissmartstart@gmail.com.",503);
  if(open)return {request:open,bank,reused:true};
  // If two requests arrive together, both end up with the same single payment.
  await db.prepare("insert into payments(id,parent_id,purchase_type,item_code,amount_kobo,reference,created_at) values(?,?,?,?,?,?,?) on conflict do nothing")
   .bind(crypto.randomUUID(),parent.id,body.purchase_type,code,plan?plan.amount:PACK_PRICE,"SSP-"+crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase(),now()).run();
  return {request:await db.prepare("select "+SHOWN+" from payments where parent_id=? and item_code=? and status='pending'").bind(parent.id,code).first(),bank};
 }
 if(body.action==="my_requests"){
  const parent=await needParent(request,env);
  return {requests:(await db.prepare("select "+SHOWN+" from payments where parent_id=? order by created_at desc limit 30").bind(parent.id).all()).results};
 }

 await needOwner(request,env);
 if(body.action==="list_premium_requests"){
  const {results}=await db.prepare("select x.id,purchase_type,item_code,amount_kobo,reference,status,review_note,x.created_at,p.name,p.email from payments x join parents p on p.id=x.parent_id order by status='pending' desc,x.created_at desc limit 100").all();
  return {requests:results.map(({name,email,...r})=>({...r,parent_profiles:{parent_name:name?name+" ("+email+")":email}}))};
 }
 if(!isId(body.request_id))throw new Problem("Payment request not found.",404);
 const checked=new Problem("This payment has already been checked. Refresh the list.",409),time=now();
 if(body.action==="approve_premium_request"){
  // A new plan starts when the family's last one ends. If another payment is approved at the same moment, this one looks again.
  for(let tries=0;tries<5;tries++){
   const item=await db.prepare("select *,(select max(ends_at) from memberships where parent_id=payments.parent_id) paid_until from payments where id=? and status='pending'").bind(body.request_id).first();
   if(!item)throw checked;
   const plan=item.purchase_type==="membership"?PLANS[item.item_code]:null,starts=item.paid_until>time?item.paid_until:time;
   // Both lines are saved together or not at all. The payment's own id can only open something once.
   const [opened]=await db.batch([
    plan?db.prepare("insert into memberships(payment_id,parent_id,plan_code,starts_at,ends_at) select ?1,?2,?3,?4,?5 where exists(select 1 from payments where id=?1 and status='pending') and (select max(ends_at) from memberships where parent_id=?2) is ?6").bind(item.id,item.parent_id,item.item_code,starts,addMonths(starts,plan.months).toISOString(),item.paid_until)
     :db.prepare("insert into pack_purchases(parent_id,pack_code,payment_id,purchased_at) select ?2,?3,?1,?4 where exists(select 1 from payments where id=?1 and status='pending') on conflict do nothing").bind(item.id,item.parent_id,item.item_code,time),
    db.prepare("update payments set status='approved',reviewed_at=?2 where id=?1 and status='pending' and (exists(select 1 from memberships where payment_id=?1) or exists(select 1 from pack_purchases where parent_id=?3 and payment_id=?1))").bind(item.id,time,item.parent_id)]);
   if(opened.meta.changes)return {success:true};
   if(!plan&&await db.prepare("select 1 from pack_purchases where parent_id=? and pack_code=? and payment_id<>?").bind(item.parent_id,item.item_code,item.id).first())throw new Problem("This family already has this learning pack, so this payment can't open it again.",409);
  }
  throw checked;
 }
 if(body.action==="reject_premium_request"){
  const {meta}=await db.prepare("update payments set status='rejected',reviewed_at=?,review_note=? where id=? and status='pending'").bind(time,note(body.review_note,500)||"We couldn't find your payment.",body.request_id).run();
  if(!meta.changes)throw checked;
  return {success:true};
 }
 throw new Problem("Unknown action.");
}

/** The account parents pay into. Only the owner can see or change it here. */
export async function ownerBank(body,env){
 if(body.action==="get_bank")return {bank:await env.DB.prepare(BANK).first()};
 if(body.action==="save_bank"){
  const [bank,name,number]=[text(body.bank_name,80),text(body.account_name,120),text(body.account_number,20).replace(/\s/g,"")];
  if(!bank||!name||!/^\d{10}$/.test(number))throw new Problem("Enter the bank, the account name and a 10-digit account number.");
  await env.DB.prepare("insert into bank_account(id,bank_name,account_name,account_number) values(1,?,?,?) on conflict do update set bank_name=excluded.bank_name,account_name=excluded.account_name,account_number=excluded.account_number").bind(bank,name,number).run();
  return {success:true};
 }
 return null;
}
