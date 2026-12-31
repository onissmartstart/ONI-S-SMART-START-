// Small helpers shared by every part of the server.

/** An error whose message is safe and useful to show to the person using the site. */
export class Problem extends Error{
 constructor(message,status=400,extra={}){super(message);this.status=status;this.extra=extra;}
}
export const now=()=>new Date().toISOString();
export const later=seconds=>new Date(Date.now()+seconds*1000).toISOString();
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
export const hash=async text=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)));
/** Locks a value with the server's own secret, so a stolen copy of the database is useless for guessing passwords, PINs or codes. */
export async function seal(env,kind,value){
 if(!isToken(env.LOGIN_KEY))throw new Error("The LOGIN_KEY secret is missing.");
 const key=await crypto.subtle.importKey("raw",Uint8Array.from(env.LOGIN_KEY.match(/../g),pair=>parseInt(pair,16)),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return hex(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(kind+":"+value)));
}
/** Compares two sealed values in the same time whether or not they match. */
export function same(a,b){
 if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;
 let different=0;for(let i=0;i<a.length;i++)different|=a.charCodeAt(i)^b.charCodeAt(i);return !different;
}
export const randomHex=(size=32)=>hex(crypto.getRandomValues(new Uint8Array(size)));
export const isToken=value=>typeof value==="string"&&/^[a-f0-9]{64}$/.test(value);
export const isId=value=>typeof value==="string"&&/^[0-9a-f-]{36}$/.test(value);
const typed=value=>typeof value==="string"||typeof value==="number"?String(value):"";
/** One line of typed text. Line breaks, control characters and hidden text-direction marks become spaces. */
export const text=(value,max)=>typed(value).replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]+/g," ").trim().slice(0,max);
/** A longer note, which may have line breaks. */
export const note=(value,max)=>typed(value).replace(/\r\n?/g,"\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]+/g," ").trim().slice(0,max);
export const oneOf=(value,list,message)=>{if(!list.includes(value))throw new Problem(message);return value;};

export const AGES=["2-3","3-4","4-5","5-6","6-7","7-8"],SUBJECTS=["english","maths","reading"];
/** SQL that is true while a parent has a running Smart Start Plus plan. Always bind the parent as ?1 and the time as ?2. */
export const HAS_PLUS="exists(select 1 from memberships where parent_id=?1 and starts_at<=?2 and ends_at>?2)";

/** Counts one try and stops the request once there have been too many. Keys are hashed, so no address is stored.
 *  Once the limit is passed nothing more is written, so someone hammering the site can't use up the day's free writes. */
export async function limit(env,key,most,seconds,message){
 const row=await env.DB.prepare("insert into attempts(bucket,started,tries) values(?,?,1) on conflict(bucket,started) do update set tries=tries+1 where tries<=? returning tries")
  .bind(await hash(key),Math.floor(Date.now()/1000/seconds)*seconds,most).first();
 if(!row||row.tries>most)throw new Problem(message,429);
}

/** Where a request comes from. One home can use any address in its IPv6 network, so only the network's half counts. */
export function network(request){
 const address=request.headers.get("CF-Connecting-IP")||"unknown";
 if(!address.includes(":")||address.includes("."))return address.slice(address.lastIndexOf(":")+1);
 const [start,end]=address.split("::").map(side=>side?side.split(":"):[]);
 return [...start,...Array(end?Math.max(0,8-start.length-end.length):0).fill("0"),...(end||[])].slice(0,4).map(group=>group.replace(/^0+(?=.)/,"")).join(":");
}

/** The logged-in parent, or null. */
export async function parentFrom(request,env){
 const token=(request.headers.get("Authorization")||"").replace(/^Bearer /,"");
 if(!isToken(token))return null;
 const row=await env.DB.prepare("select p.id,p.email,p.name,p.pin_hash from sessions s join parents p on p.id=s.parent_id where s.token_hash=? and s.expires_at>?")
  .bind(await hash(token),now()).first();
 return row&&{...row,owner:row.email===env.OWNER_EMAIL};
}
export async function needParent(request,env){
 const parent=await parentFrom(request,env);
 if(!parent)throw new Problem("Please log in to your parent account.",401);
 return parent;
}
export async function needOwner(request,env){
 const parent=await needParent(request,env);
 if(!parent.owner)throw new Problem("This account can't open the owner dashboard.",403);
 return parent;
}
