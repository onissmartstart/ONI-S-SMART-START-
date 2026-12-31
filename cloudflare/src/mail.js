// Emails to parents and the owner, sent from the site's own Gmail account.
import {connect} from "cloudflare:sockets";
import {talk} from "./smtp.js";
export * from "./messages.js";

/** Never throws. A booking or payment is already saved by the time its email is sent. */
export async function sendMail(env,{to,subject,html}){
 if(!env.GMAIL_APP_PASSWORD)return {sent:false,reason:"Email isn't set up yet."};
 let socket,timer;
 try{
  socket=connect({hostname:"smtp.gmail.com",port:465},{secureTransport:"on"});
  await Promise.race([talk(socket,{user:env.OWNER_EMAIL,password:env.GMAIL_APP_PASSWORD.replace(/\s/g,""),to,subject,html}),new Promise((_,stop)=>{timer=setTimeout(()=>stop(new Error("The mail server took too long.")),15000);})]);
  return {sent:true};
 }catch(error){
  console.error(JSON.stringify({message:"Email not sent",error:error.message}));
  return {sent:false,reason:"The email couldn't be sent."};
 }finally{clearTimeout(timer);try{await socket?.close();}catch{}}
}
