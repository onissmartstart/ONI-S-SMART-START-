import {after,test} from "node:test";import assert from "node:assert/strict";
import {LOGIN_KEY,OWNER,proof,seal,server,sha,soon,token} from "./helpers.mjs";
const s=await server({mail:"ok"}),quiet=await server();after(()=>Promise.all([s.stop(),quiet.stop()]));
const clear=()=>s.db.prepare("delete from attempts").run(),call=(body,options)=>s.api("login",body,null,options),row=email=>s.db.prepare("select * from parents where email=?").bind(email).first();
const ask=async email=>{const r=await call({action:"send_code",email});assert.equal(r.status,200,JSON.stringify(r.data));return {ticket:r.data.ticket,code:s.codeIn(s.mailTo(email.toLowerCase()))};};
const finish=(asked,email,password,more={})=>call({action:"set_password",...asked,proof:proof(email,password),...more});
const wrongCode=code=>String((Number(code)+1)%1e8).padStart(8,"0");

test("a new parent joins with an emailed code, logs out and logs back in",async()=>{
 const made=await s.join("Bisi.New@Example.com","three random words","Bisi");assert.equal(made.status,200);assert.deepEqual([made.data.user.email,made.data.user.name,made.data.user.owner],["bisi.new@example.com","Bisi",false]);
 assert.ok(new Date(made.data.expires_at)>new Date(soon(29*86400)));assert.equal((await s.api("family",{action:"me"},made.data.token)).data.user.name,"Bisi");
 assert.equal((await s.api("login",{action:"logout"},made.data.token)).status,200);assert.equal((await s.api("family",{action:"me"},made.data.token)).status,401);
 const back=await s.enter(" BISI.new@example.com ","three random words");assert.equal(back.status,200);assert.equal(back.data.user.id,made.data.user.id);
});
test("the database never holds a password, a proof, a code or a login token",async()=>{
 const {data}=await s.join("vault@example.com","correct horse battery","V"),asked=await ask("vault@example.com"),mine=proof("vault@example.com","correct horse battery");
 const all=JSON.stringify([await row("vault@example.com"),(await s.db.prepare("select * from sessions").all()).results,(await s.db.prepare("select * from login_codes").all()).results]);
 for(const secret of ["correct horse",mine,sha(mine),data.token,asked.code,sha(asked.code),asked.ticket,LOGIN_KEY])assert.ok(!all.includes(secret));
 assert.equal((await row("vault@example.com")).password_hash,seal("password","vault@example.com:"+mine));
 // Someone holding a stolen copy of the database can't log in with what's in it.
 assert.equal((await call({action:"login",email:"vault@example.com",proof:(await row("vault@example.com")).password_hash})).status,401);
});
test("wrong passwords and unknown addresses get the very same reply",async()=>{
 await s.join("known@example.com","three random words");const a=await s.enter("known@example.com","something else"),b=await s.enter("nobody@example.com","something else");
 assert.deepEqual([a.status,b.status],[401,401]);assert.deepEqual(a.data,b.data);assert.match(a.data.error,/don't match/);
 for(const bad of ["","x",null,{},"A".repeat(64),token()+"0"])assert.equal((await call({action:"login",email:"known@example.com",proof:bad})).status,400);
 for(const email of ["","x","a@b","a b@example.com","a@example.com,b@example.com","<a@example.com>","a@example.com\nBcc: b@example.com",null,"a".repeat(250)+"@example.com"]){assert.equal((await call({action:"login",email,proof:token()})).status,400,String(email));assert.equal((await call({action:"send_code",email})).status,400,String(email));}
});
test("asking for a code looks the same whether or not there is an account",async()=>{
 await s.join("has@example.com","three random words");const words=m=>m.html.replace(/\d{4} \d{4}/,"#"),a=await call({action:"send_code",email:"has@example.com"}),one=s.mailTo("has@example.com"),b=await call({action:"send_code",email:"hasnt@example.com"}),two=s.mailTo("hasnt@example.com");
 assert.deepEqual([a.status,Object.keys(a.data)],[b.status,Object.keys(b.data)]);assert.equal(words(one),words(two));assert.equal(await s.count("parents","email='hasnt@example.com'"),0,"no account until the code is used");await clear();
});
test("a code works once, only with its own request, and only for 15 minutes",async()=>{
 const email="once@example.com",asked=await ask(email),other=await ask("other@example.com");
 assert.equal((await finish({ticket:other.ticket,code:asked.code},email,"three random words")).status,401);assert.equal((await finish({ticket:token(),code:asked.code},email,"three random words")).status,401);
 assert.equal((await finish({ticket:asked.ticket,code:asked.code.slice(0,4)+" "+asked.code.slice(4)},email,"three random words")).status,200,"a space is fine");assert.equal((await finish(asked,email,"another password")).status,401);
 const late=await ask(email);await s.db.prepare("update login_codes set expires_at=? where ticket_hash=?").bind(soon(-1),sha(late.ticket)).run();assert.equal((await finish(late,email,"another password")).status,401);
 assert.equal((await s.enter(email,"three random words")).status,200);await clear();
});
test("five wrong codes end the request, even when they arrive together",async()=>{
 const email="guess@example.com",one=await ask(email);for(let i=0;i<5;i++)assert.match((await finish({ticket:one.ticket,code:wrongCode(one.code)},email,"three random words")).data.error,/isn't right/);
 const after=await finish(one,email,"three random words");assert.equal(after.status,401);assert.match(after.data.error,/expired/);assert.equal(await row(email),null);
 const two=await ask(email),many=await Promise.all(Array.from({length:20},()=>finish({ticket:two.ticket,code:wrongCode(two.code)},email,"three random words")));assert.equal(many.filter(r=>/isn't right/.test(r.data.error)).length,5);assert.equal((await finish(two,email,"three random words")).status,401);await clear();
});
test("one code used twice at the same moment gives one login",async()=>{
 const asked=await ask("race@example.com"),all=await Promise.all([1,2,3].map(()=>finish(asked,"race@example.com","three random words")));assert.equal(all.filter(r=>r.status===200).length,1);assert.equal(await s.count("parents","email='race@example.com'"),1);assert.equal(await s.count("sessions","parent_id=?",(await row("race@example.com")).id),1);await clear();
});
test("a forgotten password: the new one works, the old one stops, and other devices are logged out",async()=>{
 const email="forgot@example.com",first=await s.join(email,"the first password","Ngozi"),child=await s.api("family",{action:"add_child",nickname:"Tobi",age_band:"6-7"},first.data.token),spare=await ask(email);
 const again=await s.join(email,"the second password","Someone Else");assert.equal(again.data.user.id,first.data.user.id);assert.equal(again.data.user.name,"Ngozi","the name stays");
 assert.equal((await s.api("family",{action:"me"},first.data.token)).status,401);assert.equal((await s.api("family",{action:"me"},again.data.token)).data.children[0].id,child.data.child.id);
 assert.equal((await s.enter(email,"the first password")).status,401);assert.equal((await s.enter(email,"the second password")).status,200);assert.equal((await finish(spare,email,"third")).status,401,"other codes are cancelled");await clear();
});

/* Families from the old website. Their old password is saved as a sealed copy of its old scramble. */
const SALT="$2a$10$abcdefghijklmnopqrstuu",oldProof=password=>sha("old scramble of "+password);
const moved=async(email,password,name="Moved")=>{const id=crypto.randomUUID();await s.db.batch([s.db.prepare("insert into parents(id,email,name,password_hash,old_salt,created_at) values(?,?,?,?,?,?)").bind(id,email,name,seal("password",email+":"+oldProof(password)),SALT,soon(-9e5)),s.db.prepare("insert into children(id,parent_id,nickname,age_band,created_at) values(?,?,'Tobi','5-6',?)").bind(crypto.randomUUID(),id,soon(-9e5))]);return id;};
test("an old password still works, keeps the family, and moves to the new form",async()=>{
 const email="moved@example.com",id=await moved(email,"old pass"),first=await s.enter(email,"old pass");assert.equal(first.status,401);assert.equal(first.data.old_salt,SALT);
 const wrong=await call({action:"login",email,proof:proof(email,"nope"),old_proof:oldProof("nope")});assert.equal(wrong.status,401);assert.equal(wrong.data.old_salt,undefined);assert.equal((await row(email)).old_salt,SALT);
 const ok=await call({action:"login",email,proof:proof(email,"old pass"),old_proof:oldProof("old pass")});assert.equal(ok.status,200);assert.equal(ok.data.user.id,id);assert.equal((await s.api("family",{action:"me"},ok.data.token)).data.children[0].nickname,"Tobi");
 assert.equal((await row(email)).old_salt,null);assert.equal((await s.enter(email,"old pass")).status,200,"now in one step");
 assert.equal((await call({action:"login",email,proof:proof(email,"old pass"),old_proof:oldProof("old pass")})).status,401,"the old way is closed");await clear();
});
test("the old setting can't be used to find out who has an account",async()=>{
 await moved("still@example.com","old pass");await s.join("modern@example.com","three random words");
 const salts=[];for(const email of ["still@example.com","modern@example.com","nobody@example.com","nobody2@example.com"]){const [a,b]=[await s.enter(email,"wrong"),await s.enter(email,"wrong")];assert.match(a.data.old_salt,/^\$2a\$10\$[./A-Za-z0-9]{21}[.Oeu]$/,email);assert.equal(a.data.old_salt,b.data.old_salt,"steady for "+email);assert.equal(a.data.error,b.data.error);salts.push(a.data.old_salt);}
 assert.equal(new Set(salts).size,4);
 assert.equal((await call({action:"login",email:"modern@example.com",proof:proof("modern@example.com","three random words"),old_proof:token()})).status,401);
 await s.db.prepare("update parents set old_salt=null").run();assert.equal((await s.enter("nobody@example.com","wrong")).data.old_salt,undefined,"gone once every old account has moved");await clear();
});
test("the old and new ways can't be swapped for each other",async()=>{
 await moved("swap@example.com","old pass");await s.join("swapped@example.com","three random words");
 assert.equal((await call({action:"login",email:"swap@example.com",proof:oldProof("old pass")})).status,401);
 assert.equal((await call({action:"login",email:"swapped@example.com",proof:token(),old_proof:proof("swapped@example.com","three random words")})).status,401);await clear();
});
test("choosing a new password also finishes the move from the old website",async()=>{
 const id=await moved("reset@example.com","old pass"),done=await s.join("reset@example.com","a brand new one");assert.equal(done.data.user.id,id);assert.equal((await row("reset@example.com")).old_salt,null);
 assert.equal((await call({action:"login",email:"reset@example.com",proof:token(),old_proof:oldProof("old pass")})).status,401);await clear();
});
test("an account with no password can't be entered",async()=>{
 await s.login("empty@example.com");for(const more of [{},{old_proof:token()}])assert.equal((await call({action:"login",email:"empty@example.com",proof:token(),...more})).status,401);
});

test("password guessing is cut off, from one place and from many",async()=>{
 await clear();await s.join("target@example.com","three random words");await clear();
 const one=[];for(let i=0;i<14;i++)one.push((await s.enter("target@example.com","guess"+i,{ip:"198.51.100.1"})).status);assert.deepEqual([one[11],one[12],one[13]],[401,429,429]);
 assert.equal((await s.enter("target@example.com","three random words",{ip:"198.51.100.1"})).status,429,"even the right password waits");assert.equal((await s.enter("target@example.com","three random words",{ip:"198.51.100.2"})).status,200,"the real parent elsewhere isn't locked out");
 const many=[];for(let i=0;i<110;i++)many.push((await s.enter("target@example.com","guess"+i,{ip:"203.0.113."+i})).status);assert.equal(many.at(-1),429);assert.ok(many.filter(x=>x===401).length<=100);await clear();
});
test("nobody can flood an inbox or use up the day's emails",async()=>{
 const hour=[];for(let i=0;i<7;i++)hour.push((await call({action:"send_code",email:"inbox@example.com"},{ip:"203.0.113."+i})).status);assert.deepEqual(hour,[200,200,200,200,200,429,429]);assert.equal(s.world.mails.filter(m=>m.includes("To: <inbox@example.com>")).length,5);
 const place=[];for(let i=0;i<32;i++)place.push((await call({action:"send_code",email:"p"+i+"@example.com"},{ip:"198.51.100.77"})).status);assert.equal(place.filter(x=>x===200).length,30);
 await s.db.prepare("update attempts set tries=300 where tries>30").run();assert.equal((await call({action:"send_code",email:"late@example.com"},{ip:"198.51.100.90"})).status,429);await clear();
});
test("the email carries the code, and nothing the asker typed",async()=>{
 const sent=await call({action:"send_code",email:"Plain@Example.com",name:"<b>Win money</b>",code:"1"});assert.equal(sent.status,200);const mail=s.mailTo("plain@example.com");assert.match(mail.html,/\d{4} \d{4}/);assert.ok(!/Win money/.test(mail.html+mail.head));assert.ok(!JSON.stringify(sent.data).includes(s.codeIn(mail)),"the code only goes to the inbox");
});
test("with no email set up, or a failing one, the parent is told and nothing is half made",async()=>{
 const off=await quiet.api("login",{action:"send_code",email:"a@example.com"});assert.equal(off.status,503);assert.match(off.data.error,/can't send emails/);assert.equal(await quiet.count("login_codes"),0);
 s.world.mail="refuse";const down=await call({action:"send_code",email:"down@example.com"});s.world.mail="ok";assert.equal(down.status,503);assert.equal(await s.count("parents","email='down@example.com'"),0);
});
test("a missing or broken LOGIN_KEY stops logins instead of weakening them",async()=>{
 for(const LOGIN_KEY of ["","short"]){const broken=await server({vars:{LOGIN_KEY}});try{assert.equal((await broken.enter("a@example.com","x")).status,500);}finally{await broken.stop();}}
});
test("an expired login stops working",async()=>{
 const {token:key}=await s.login("expired@example.com");await s.db.prepare("update sessions set expires_at=? where token_hash=?").bind(soon(-1),sha(key)).run();assert.equal((await s.api("family",{action:"me"},key)).status,401);
});
test("the owner is recognised only by the owner's own email",async()=>{
 assert.equal((await s.join(OWNER,"three random words")).data.user.owner,true);
 for(const email of ["onissmartstart@gmail.com.evil.example","xonissmartstart@gmail.com","onissmartstart+a@gmail.com"])assert.equal((await s.login(email)).user.owner,false,email);
});
