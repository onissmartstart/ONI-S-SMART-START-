// ONI'S Smart Start server. The website on GitHub Pages calls this, and only this talks to the database.
import {Problem,isToken} from "./lib.js";
import {login} from "./login.js";
import {child,family} from "./children.js";
import {payments} from "./payments.js";
import {owner,tutoring} from "./tutoring.js";

const services={login,family,child,payments,tutoring,owner};
const MOST=20_000;
const safe={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'","Strict-Transport-Security":"max-age=31536000"};

export default {
 async fetch(request,env){
  const {pathname}=new URL(request.url);
  const headers={...safe,"Content-Type":"application/json","Access-Control-Allow-Origin":env.SITE_ORIGIN,Vary:"Origin"};
  const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
  const service=pathname.startsWith("/api/")?pathname.slice(5):"";
  if(!Object.hasOwn(services,service))return reply({error:"Not found."},404);
  // Only this website's own pages may use the server from a browser.
  if(request.headers.get("Origin")!==env.SITE_ORIGIN)return reply({error:"Not allowed."},403);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{...headers,"Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"authorization, content-type, x-child-session","Access-Control-Max-Age":"86400"}});
  if(request.method!=="POST")return reply({error:"Not allowed."},405);
  try{
   const body=await readBody(request);
   const result=await services[service](body,signedIn(request,body),env);
   return result instanceof Response?new Response(result.body,{headers}):reply(result);
  }catch(error){
   if(error instanceof Problem)return reply({...error.extra,error:error.message},error.status);
   console.error(JSON.stringify({message:"Request failed",service,error:error.message}));
   return reply({error:"Our service is having trouble right now. Please try again in a moment."},500);
  }
 },
 /** Nightly tidy-up of everything that has expired. */
 async scheduled(event,env){
  const time=new Date().toISOString();
  await env.DB.batch([...["sessions","login_codes","device_codes","devices"].map(table=>env.DB.prepare("delete from "+table+" where expires_at<?").bind(time)),
   env.DB.prepare("delete from attempts where started<?").bind(Math.floor(Date.now()/1000)-86400)]);
 }
};

/** Pages send the login inside the message, not as a header. A header would make the browser ask permission first,
 *  which is a second trip for every request and counts towards the day's free requests. */
function signedIn(request,body){
 const headers=new Headers(request.headers);
 if(isToken(body.parent_token))headers.set("Authorization","Bearer "+body.parent_token);
 if(isToken(body.child_token))headers.set("x-child-session",body.child_token);
 return {headers};
}

async function readBody(request){
 const tooBig=new Problem("That's too much to send at once.",413);
 if(Number(request.headers.get("Content-Length"))>MOST)throw tooBig;
 const parts=[];let size=0;
 for await(const chunk of request.body||[]){size+=chunk.byteLength;if(size>MOST)throw tooBig;parts.push(chunk);}
 try{const body=JSON.parse(await new Blob(parts).text());if(body&&typeof body==="object"&&!Array.isArray(body))return body;}catch{}
 throw new Problem("Invalid request.");
}
