// Sends mail to a pretend mail server on this computer, over a real connection.
import {test} from "node:test";import assert from "node:assert/strict";import net from "node:net";import {Readable,Writable} from "node:stream";
import {talk} from "../src/smtp.js";import {approved,declined,newRequest,paid} from "../src/messages.js";

async function mailServer(replies={}){
 const seen={commands:[],messages:[]};
 const server=net.createServer(socket=>{let text="",data=false;const say=(name,usual)=>socket.write((replies[name]??usual)+"\r\n");socket.on("error",()=>{});
  if(replies.greeting==="nothing")return;say("greeting","220 ready");
  socket.on("data",chunk=>{text+=chunk.toString("latin1");for(let at;(at=data?text.indexOf("\r\n.\r\n"):text.indexOf("\r\n"))>=0;){const part=text.slice(0,at);text=text.slice(at+(data?5:2));
   if(data){data=false;seen.messages.push(part);say("sent","250 2.0.0 OK");continue;}
   seen.commands.push(part);const word=part.split(/[ :]/)[0];if(word==="DATA"){data=!replies.DATA;say("DATA","354 go");}else if(word==="AUTH")say("AUTH","235 ok");else if(word==="EHLO")say("EHLO","250-smtp.example at your service\r\n250-SIZE 35882577\r\n250 SMTPUTF8");else if(word==="QUIT"){say("QUIT","221 bye");socket.end();}else say(part.startsWith("RCPT")?"RCPT":"MAIL","250 ok");}});
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 return {seen,async send(mail){const socket=net.connect(server.address().port,"127.0.0.1");socket.on("error",()=>{});try{await talk({readable:Readable.toWeb(socket),writable:Writable.toWeb(socket)},{user:"site@example.com",password:"pässword",to:"parent@example.com",subject:"Hi",html:"<p>Hi</p>",...mail});}finally{socket.destroy();}return seen;},stop:()=>server.close()};
}
const read=message=>{const at=message.indexOf("\r\n\r\n"),head=message.slice(0,at),names=head.replace(/\r\n[ \t]/g," ").split("\r\n").map(l=>l.split(":")[0]);return {head,names,subject:[...head.matchAll(/=\?utf-8\?B\?([^?]*)\?=/g)].map(m=>Buffer.from(m[1],"base64").toString()).join(""),html:Buffer.from(message.slice(at+4).replace(/\r\n/g,""),"base64").toString()};};
const HEADERS=["From","To","Subject","Date","Message-ID","MIME-Version","Content-Type","Content-Transfer-Encoding"];

test("an email arrives whole, with the login and addresses in the right places",async()=>{
 const s=await mailServer(),seen=await s.send({subject:"Your lesson is confirmed ✅",html:"<p>₦10,000</p>"});s.stop();
 assert.equal(Buffer.from(seen.commands[1].split(" ")[2],"base64").toString(),"\0site@example.com\0pässword");assert.deepEqual(seen.commands.slice(2,5),["MAIL FROM:<site@example.com>","RCPT TO:<parent@example.com>","DATA"]);
 const m=read(seen.messages[0]);assert.deepEqual(m.names,HEADERS);assert.equal(m.subject,"Your lesson is confirmed ✅");assert.equal(m.html,"<p>₦10,000</p>");
});
test("nobody can add their own headers or a second message",async()=>{
 const s=await mailServer(),nasty="Hi\r\nBcc: victim@example.com\r\n\r\nHello\r\n.\r\nMAIL FROM:<x@example.com>";
 await s.send({subject:nasty,html:"line\r\n.\r\nRCPT TO:<victim@example.com>\r\n..x"});s.stop();
 assert.equal(s.seen.messages.length,1);const m=read(s.seen.messages[0]);assert.deepEqual(m.names,HEADERS);assert.ok(!/[\r\n]/.test(m.subject));assert.equal(s.seen.commands.filter(c=>/^(RCPT|MAIL)/.test(c)).length,2);assert.equal(m.html,"line\r\n.\r\nRCPT TO:<victim@example.com>\r\n..x");
});
test("odd addresses are refused before anything is sent",async()=>{
 for(const to of ["a@b.com\r\nRCPT TO:<v@x.com>","a@b.com>","a b@c.com","a@b.com,v@x.com","","nobody",'"a b"@c.com',"a@b.com;v@x.com","<a@b.com>"]){const s=await mailServer();await assert.rejects(s.send({to}));assert.equal(s.seen.messages.length,0,to);s.stop();}
});
test("lines stay short enough for every mail server, and no line starts with a dot",async()=>{
 const s=await mailServer(),name="Oluwaseyifunmi Adébáyọ̀-Ọlátúnjí ".repeat(3),subject="New lesson request from "+name+"👩🏾‍🏫 ".repeat(6);
 for(const n of [0,1,57,56,58,5000])await s.send({subject,html:"."+"x".repeat(n)});s.stop();
 for(const [i,raw] of s.seen.messages.entries()){assert.ok(raw.split("\r\n").every(l=>l.length<=76&&!l.startsWith(".")),"message "+i+" longest "+Math.max(...raw.split("\r\n").map(l=>l.length)));const m=read(raw);assert.equal(m.subject,subject.trim());assert.ok([...m.head.matchAll(/=\?[^ ]*\?=/g)].every(x=>x[0].length<=75));assert.equal(m.html[0],".");}
});
test("every refusal along the way is an error, never a false success",async()=>{
 for(const [step,reply] of [["greeting","554 no"],["EHLO","502 no"],["AUTH","535 5.7.8 Username and Password not accepted"],["MAIL","451 no"],["RCPT","550 no such user"],["DATA","451 no"],["sent","552 blocked"]]){const s=await mailServer({[step]:reply});await assert.rejects(s.send({}),new RegExp(reply.slice(0,3)),step);s.stop();}
 const s=await mailServer({AUTH:"235-first line\r\n235 done"});await s.send({});assert.equal(s.seen.messages.length,1);s.stop();
 const short=await mailServer({MAIL:"250"});await short.send({});assert.equal(short.seen.messages.length,1);short.stop();
});
test("a mail server that hangs up is an error",async()=>{
 const server=net.createServer(c=>c.end("220 ready\r\n"));await new Promise(r=>server.listen(0,"127.0.0.1",r));const socket=net.connect(server.address().port,"127.0.0.1");socket.on("error",()=>{});
 await assert.rejects(talk({readable:Readable.toWeb(socket),writable:Writable.toWeb(socket)},{user:"a@b.com",password:"x",to:"a@b.com",subject:"x",html:"x"}));socket.destroy();server.close();
});
test("what people type can't change an email's layout",()=>{
 const x='"><img src=x onerror=1>\' &',b={id:"0123456789ab",parent_name:x,parent_email:x,nickname:x,age_band:x,subject:x,preferred_date:"2027-01-05",preferred_time:x,lesson_mode:"Online",frequency:x,lesson_duration_minutes:60,notes:x,tutor_response:x,tutoring_fee_kobo:1000000,zoom_url:'https://zoom.us/j/1?"onmouseover="x'};
 for(const mail of [newRequest(b),approved(b,{account_number:x,bank_name:x,account_name:x}),approved(b,null),declined(b),paid(b),paid({...b,zoom_url:null})]){assert.ok(!mail.html.includes("<img")&&!mail.html.includes('"onmouseover'),mail.subject);assert.ok(mail.subject.length>5&&!mail.html.includes("undefined")&&!mail.html.includes("null"));}
});
