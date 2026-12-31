// Parent login with an email address and a password.
//  - The password never reaches this server. The parent's own device turns it into a "proof" with a deliberately slow scramble
//    (see account.js). That keeps guessing expensive for a thief, and keeps the work here tiny.
//  - Only a sealed copy of the proof is saved, so what's in the database can't be used to log in.
//  - Creating an account and choosing a new password are the same step: prove you own the email address, then set the password.
//    Nothing here ever says whether an address already has an account.
import {Problem,hash,isToken,later,limit,needParent,network,now,randomHex,same,seal,text} from "./lib.js";
import {loginCode,sendMail} from "./mail.js";

const SESSION_DAYS=30,CODE_MINUTES=15,CODE_TRIES=5;
const SLOW="Too many tries. Please wait 15 minutes and try again.",MANY_CODES="We've sent several codes already. Please check your inbox and spam folder, or try again later.";
const EXPIRED="That code has expired. Please ask for a new one.";

function address(value){
 const email=text(value,255).toLowerCase();
 if(email.length>254||!/^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email))throw new Problem("Enter your email address, like name@example.com.");
 return email;
}
const sealed=(env,email,proof)=>seal(env,"password",email+":"+proof);

/* Families from the old website still have their old password. Their device needs one public setting, the "salt", to check it.
   Every address gets one back, real or made up, so asking tells nobody who has an account. */
const ALPHABET="./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
async function madeUpSalt(env,email){
 const bytes=(await seal(env,"salt",email)).match(/../g).map(pair=>parseInt(pair,16));
 return "$2a$10$"+bytes.slice(0,21).map(byte=>ALPHABET[byte%64]).join("")+".Oeu"[bytes[21]%4];
}

/** Starts a 30-day login. The browser gets the token and the database only its hash. */
async function openSession(env,email,before=[]){
 const token=randomHex(),expires_at=later(SESSION_DAYS*86400);
 const results=await env.DB.batch([...before,
  env.DB.prepare("insert into sessions(token_hash,parent_id,expires_at) select ?,id,? from parents where email=?").bind(await hash(token),expires_at,email),
  env.DB.prepare("select id,email,name from parents where email=?").bind(email)]);
 const user=results.at(-1).results[0];
 return {token,expires_at,user:{...user,owner:user.email===env.OWNER_EMAIL}};
}

export async function login(body,request,env){
 const db=env.DB;
 if(body.action==="login"){
  const email=address(body.email),from=network(request),first=body.old_proof===undefined;
  if(!isToken(body.proof)||(!first&&!isToken(body.old_proof)))throw new Problem("Please refresh this page and try again.");
  await limit(env,"login:"+from,120,900,SLOW);
  await limit(env,"login:"+email+":"+from,12,900,SLOW);
  await limit(env,"login:"+email,100,3600,SLOW);
  const [found,left]=await db.batch([db.prepare("select id,password_hash,old_salt from parents where email=?").bind(email),
   db.prepare("select exists(select 1 from parents where old_salt is not null) any_old")]);
  const parent=found.results[0],good=same(await sealed(env,email,first?body.proof:body.old_proof),parent?.password_hash)&&first===!parent.old_salt;
  if(!good){
   const salt=await madeUpSalt(env,email);
   throw new Problem("That email and password don't match. Check both and try again, or choose Forgot password.",401,first&&left.results[0].any_old?{old_salt:parent?.old_salt||salt}:{});
  }
  // An old password that has just been proved right moves to the new, stronger form.
  return openSession(env,email,first?[]:[db.prepare("update parents set password_hash=?,old_salt=null where id=?").bind(await sealed(env,email,body.proof),parent.id)]);
 }
 if(body.action==="send_code"){
  const email=address(body.email);
  if(!env.GMAIL_APP_PASSWORD)throw new Problem("We can't send emails just now. Please email onissmartstart@gmail.com and we'll help.",503);
  await limit(env,"code:"+network(request),30,3600,MANY_CODES);
  await limit(env,"code:"+email,5,3600,MANY_CODES);
  await limit(env,"code-day:"+email,10,86400,MANY_CODES);
  // Gmail allows about 500 emails a day. This keeps some back for lesson emails.
  await limit(env,"code:everyone",300,86400,"We've had a lot of requests today. Please try again tomorrow, or email onissmartstart@gmail.com.");
  const ticket=randomHex(),code=String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,"0");
  await db.prepare("insert into login_codes(ticket_hash,email,code_hash,expires_at) values(?,?,?,?)").bind(await hash(ticket),email,await seal(env,"code",ticket+":"+code),later(CODE_MINUTES*60)).run();
  if(!(await sendMail(env,{to:email,...loginCode(code,CODE_MINUTES)})).sent)throw new Problem("We couldn't send that email. Check the address, or try again in a few minutes.",503);
  return {ticket};
 }
 if(body.action==="set_password"){
  const code=text(body.code,20).replace(/\D/g,"");
  if(!isToken(body.ticket))throw new Problem(EXPIRED,401);
  if(!isToken(body.proof))throw new Problem("Please refresh this page and try again.");
  if(code.length!==8)throw new Problem("Enter the 8 numbers from the email.");
  const ticket_hash=await hash(body.ticket);
  // The try is counted before the code is checked, so sending many guesses at once doesn't help.
  const asked=await db.prepare("update login_codes set tries=tries+1 where ticket_hash=? and expires_at>? and tries<? returning email,code_hash").bind(ticket_hash,now(),CODE_TRIES).first();
  if(!asked)throw new Problem(EXPIRED,401);
  if(!same(await seal(env,"code",body.ticket+":"+code),asked.code_hash))throw new Problem("That code isn't right. Check the newest email from us and try again.",401);
  if(!await db.prepare("delete from login_codes where ticket_hash=? returning 1 used").bind(ticket_hash).first())throw new Problem(EXPIRED,401);
  const email=asked.email,password_hash=await sealed(env,email,body.proof);
  return openSession(env,email,[
   db.prepare("insert into parents(id,email,name,password_hash,created_at) values(?,?,?,?,?) on conflict(email) do update set password_hash=excluded.password_hash,old_salt=null,name=case parents.name when '' then excluded.name else parents.name end").bind(crypto.randomUUID(),email,text(body.name,60),password_hash,now()),
   // A new password logs out everywhere else, and cancels any other codes for this address.
   db.prepare("delete from sessions where parent_id=(select id from parents where email=?)").bind(email),
   db.prepare("delete from login_codes where email=?").bind(email)]);
 }
 if(body.action==="logout"){
  await needParent(request,env);
  await db.prepare("delete from sessions where token_hash=?").bind(await hash(request.headers.get("Authorization").slice(7))).run();
  return {success:true};
 }
 throw new Problem("Unknown action.");
}
