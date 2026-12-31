// Starts the real server with an empty local database and a stand-in mail server.
import {createHash,createHmac,pbkdf2Sync,randomBytes,randomUUID} from "node:crypto";
import {readFileSync,readdirSync} from "node:fs";
import {createRequire} from "node:module";
import path from "node:path";
const {Miniflare,Response:Reply,convertV4MiniflareOptions}=createRequire(path.join(process.env.TEST_TOOLS,"index.js"))("miniflare");
const root=path.join(import.meta.dirname,".."),src=path.join(root,"src");
export const SITE="https://onissmartstart.github.io",SERVER="https://smart-start.example.workers.dev",OWNER="onissmartstart@gmail.com";
export const sha=text=>createHash("sha256").update(text).digest("hex"),token=()=>randomBytes(32).toString("hex"),soon=seconds=>new Date(Date.now()+seconds*1000).toISOString();
export const LOGIN_KEY="5e".repeat(32),seal=(kind,value)=>createHmac("sha256",Buffer.from(LOGIN_KEY,"hex")).update(kind+":"+value).digest("hex");
/** What a parent's device sends instead of the password. The real page uses 600,000 rounds; the server can't tell the difference. */
export const proof=(email,password,rounds=1000)=>pbkdf2Sync(password.normalize("NFKC"),"onis-smart-start:"+email.trim().toLowerCase(),rounds,32,"sha256").toString("hex");

/* Stands in for cloudflare:sockets. It speaks just enough of the mail protocol, and hands finished emails to the test. */
const MAIL=`export function connect(address,options){
 const out=new TransformStream(),inn=new TransformStream(),w=out.writable.getWriter(),r=inn.readable.getReader(),d=new TextDecoder(),e=new TextEncoder();
 const say=line=>w.write(e.encode(line+"\\r\\n"));let closed=false;
 (async()=>{
  const mode=await (await fetch("http://mail.test/mode")).text();
  if(mode==="silent")return;if(mode==="refuse"){await say("421 4.7.0 Try again later");return;}
  await say("220 ready");let text="",data=false;
  for(;;){const {value,done}=await r.read();if(done)return;text+=d.decode(value);
   if(data){if(text.endsWith("\\r\\n.\\r\\n")){await fetch("http://mail.test/sent",{method:"POST",body:text});data=false;text="";await say("250 queued");}continue;}
   while(text.includes("\\r\\n")){const line=text.slice(0,text.indexOf("\\r\\n"));text=text.slice(line.length+2);
    if(line.startsWith("EHLO")){await say("250-hello");await say("250 AUTH PLAIN");}else if(line.startsWith("AUTH"))await say(mode==="badpassword"?"535 5.7.8 not accepted":"235 ok");
    else if(line==="DATA"){data=true;await say("354 go");}else if(line==="QUIT"){await say("221 bye");return;}else await say("250 ok");}}
 })().catch(()=>{});
 return {readable:out.readable,writable:inn.writable,opened:Promise.resolve(),closed:Promise.resolve(),async close(){closed=true;}};
}`;

export async function server({mail="",vars={}}={}){
 const world={mails:[],mail:mail||"off",logs:[]};
 const read=name=>readFileSync(path.join(src,name),"utf8").replace('"cloudflare:sockets"','"./test-sockets.js"');
 const names=readdirSync(src).filter(f=>f.endsWith(".js"));names.sort((a,b)=>(b==="index.js")-(a==="index.js"));
 const mf=new Miniflare(convertV4MiniflareOptions({
  modules:[...names.map(n=>({type:"ESModule",path:n,contents:read(n)})),{type:"ESModule",path:"test-sockets.js",contents:MAIL}],
  compatibilityDate:"2026-12-01",d1Databases:["DB"],handleRuntimeStdio(out,err){for(const s of [out,err])s.on("data",x=>world.logs.push(String(x)));},
  bindings:{SITE_ORIGIN:SITE,OWNER_EMAIL:OWNER,LOGIN_KEY,...(mail?{GMAIL_APP_PASSWORD:"abcd efgh ijkl mnop"}:{}),...vars},
  async outboundService(request){
   const url=new URL(request.url);
   if(url.host==="mail.test"){if(url.pathname==="/mode")return new Reply(world.mail);world.mails.push(await request.text());return new Reply("ok");}
   throw new Error("The server tried to reach "+url.host);
  }
 }));
 const db=await mf.getD1Database("DB");
 const statements=readFileSync(path.join(root,"schema.sql"),"utf8").replace(/--.*$/gm,"").split(";").map(s=>s.trim()).filter(Boolean);
 for(let twice=0;twice<2;twice++)await db.batch(statements.map(s=>db.prepare(s)));
 const raw=(url,options={})=>mf.dispatchFetch(url.startsWith("http")?url:SERVER+url,{redirect:"manual",...options});
 /** One request from a page. as: a parent's token, {child: token}, or nothing. */
 const api=async(service,body,as,{origin=SITE,ip="203.0.113.5",method="POST",text}={})=>{
  const headers={"Content-Type":"application/json","CF-Connecting-IP":ip};if(origin)headers.Origin=origin;
  if(typeof as==="string")headers.Authorization="Bearer "+as;else if(as?.child)headers["x-child-session"]=as.child;
  const reply=await raw("/api/"+service,{method,headers,body:method==="POST"?text??JSON.stringify(body):undefined}),said=await reply.text();
  let data=null;try{data=JSON.parse(said);}catch{}return {status:reply.status,data,headers:reply.headers};
 };
 /** The newest email sent to an address, with its text. */
 const mailTo=email=>{const found=world.mails.filter(m=>m.includes("To: <"+email+">")).at(-1);if(!found)return null;const [head,...body]=found.split("\r\n\r\n");return {head,html:Buffer.from(body.join(""),"base64").toString()};};
 const codeIn=mail=>mail.html.match(/>(\d{4}) (\d{4})</).slice(1).join("");
 /** The whole new-account (or forgotten-password) journey through a real email. Needs mail switched on. */
 const join=async(email,password,name="",options)=>{const sent=await api("login",{action:"send_code",email},null,options);if(sent.status!==200)return sent;return api("login",{action:"set_password",ticket:sent.data.ticket,code:codeIn(mailTo(email.toLowerCase())),proof:proof(email,password),name},null,options);};
 const enter=(email,password,options)=>api("login",{action:"login",email,proof:proof(email,password)},null,options);
 /** A quick login for tests about other things. */
 const login=async(email,{name=""}={})=>{const key=token(),expires_at=soon(30*86400);await db.batch([db.prepare("insert into parents(id,email,name,created_at) values(?,?,?,?) on conflict(email) do nothing").bind(randomUUID(),email,name,soon(0)),db.prepare("insert into sessions select ?,id,? from parents where email=?").bind(sha(key),expires_at,email)]);
  return {token:key,expires_at,user:(await api("family",{action:"me"},key)).data.user};};
 let n=0;
 /** A logged-in parent with children, ready to use. */
 const parent=async({name="Parent",ages=["4-5"],plus=false,email="parent"+(++n)+"@example.com"}={})=>{
  const {token:key,user}=await login(email,{name});if(plus)await givePlus(user.id);
  const children=[];for(const age_band of ages){const r=await api("family",{action:"add_child",nickname:"Child"+children.length,age_band},key);if(r.status!==200)throw new Error(JSON.stringify(r.data));children.push(r.data.child);}
  return {key,user,children,child:children[0],email};
 };
 const givePlus=async(id,from=-60,to=86400*30)=>{const pay=randomUUID();await db.batch([
  db.prepare("insert into payments(id,parent_id,purchase_type,item_code,amount_kobo,reference,status,created_at) values(?,?,'membership','plus_monthly',600000,?,'approved',?)").bind(pay,id,"T-"+pay,soon(from)),
  db.prepare("insert into memberships values(?,?,'plus_monthly',?,?)").bind(pay,id,soon(from),soon(to))]);};
 const device=async(p,child=p.child)=>{const made=await api("family",{action:"connect_device",child_id:child.id},p.key);if(!made.data?.code)return made;const got=await api("child",{action:"redeem",code:made.data.code});return got.data?.token?{child:got.data.token,reply:got.data}:got;};
 const owner=async()=>(await login(OWNER,{name:"Oni"})).token;
 const pack=(code,age,published=1)=>db.prepare("insert into packs values(?,?,?,?,?)").bind(code,age,JSON.stringify({items:[{id:"x",title:"“Ship” & <b>"}]}),published,soon(0)).run();
 const bank=()=>db.prepare("insert or replace into bank_account values(1,'Test Bank','Test Name','0123456789')").run();
 const count=async(table,where="1=1",...values)=>(await db.prepare("select count(*) n from "+table+" where "+where).bind(...values).first()).n;
 return {mf,db,world,raw,api,mailTo,codeIn,join,enter,login,parent,givePlus,device,owner,pack,bank,count,stop:()=>mf.dispose()};
}
export const progress=(key,department="maths",more={})=>({action:"progress",department,activity_key:key,skill:"Counting",activity_title:"Count",attempt_count:1,first_try_correct:true,...more});
