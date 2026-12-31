/* Shared connection helpers for every ONI'S Smart Start page.
   Everything private is checked by the server in the cloudflare folder, never by these pages. */
(function(){
"use strict";
if(window.SmartStart)return;
// To change this address, run: node tools/set-server.mjs https://new-address  (it updates every page too)
const server="https://smart-start.oni-smart-start-preview.workers.dev";
const tokenKey="onis_child_session",profileKey="onis_child_profile",loginKey="smartstart-login";
const OFFLINE="We couldn't reach ONI'S Smart Start. Check your internet connection and try again.";
/* These pages hold family accounts, so they never run inside another site's frame. */
if(window.top!==window.self){document.documentElement.hidden=true;try{window.top.location=window.location.href;}catch{}}
const attempt=fn=>{try{return fn();}catch{return null;}};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

/* A child's connection may sit in local storage, an older tab's session storage, or the cookie.
   Always read it through here, so every page agrees on whether a child is connected. */
function saved(name){
 let value=attempt(()=>localStorage.getItem(name))||attempt(()=>sessionStorage.getItem(name))||"";
 if(!value&&name===tokenKey){const match=document.cookie.match(/(?:^|; )onis_child_session=([^;]+)/);value=match?attempt(()=>decodeURIComponent(match[1]))||"":"";}
 return value;
}
function store(name,value){
 attempt(()=>localStorage.setItem(name,value));attempt(()=>sessionStorage.removeItem(name));
 if(name===tokenKey)document.cookie=tokenKey+"="+encodeURIComponent(value)+"; Max-Age=2592000; Path=/; SameSite=Lax; Secure";
}
/* Which child this tab is about. A child's long code stays on the device, so links stay short and never carry it.
   A link may still bring ?child=…: it is remembered here and taken out of the address. */
const AGES=["2-3","3-4","4-5","5-6","6-7","7-8"],placeKey="smartstart-child",page=location.pathname.split("/").pop().replace(/\.html$/,"")||"index";
const PLUS=["collection","activities","play","print","learn","learning-profile","progress-record","understanding-check"],CARRY=[...PLUS,"english","maths","reading","activity","topic-help","plus-progress"];
const here=(()=>{
 const url=new URL(location.href),child=url.searchParams.get("child"),age=url.searchParams.get("age"),read=box=>attempt(()=>JSON.parse(box().getItem(placeKey)));
 if(child!==null){url.searchParams.delete("child");attempt(()=>history.replaceState(history.state,"",url));}
 if(/^[0-9a-f-]{36}$/i.test(child||"")){const kept=JSON.stringify({child,age:AGES.includes(age)?age:"",family:login()?.user.id||""});attempt(()=>sessionStorage.setItem(placeKey,kept));attempt(()=>localStorage.setItem(placeKey,kept));}
 // Pages that aren't about one child end that child's turn in this tab.
 else if(!CARRY.includes(page))attempt(()=>sessionStorage.removeItem(placeKey));
 const fits=kept=>kept?.child&&(!age||!kept.age||kept.age===age)&&(!kept.family||!login()||login().user.id===kept.family)?kept:null,profile=childToken()?childProfile():null;
 const now=CARRY.includes(page)&&fits(read(()=>sessionStorage)),later=PLUS.includes(page)&&(fits(read(()=>localStorage))||(!login()&&profile&&fits({child:profile.id,age:profile.age_band})));
 return {...(now||later||{child:"",age:""}),inTab:!!now||(!login()&&!!later)};
})();
/* {child, age} for this page. inTab is true when this tab came here from that child's own space. */
function place(){const asked=new URLSearchParams(location.search).get("age");return {child:here.child||"",age:AGES.includes(asked)?asked:here.age||"2-3",inTab:here.inTab};}
function forgetPlace(){attempt(()=>sessionStorage.removeItem(placeKey));attempt(()=>localStorage.removeItem(placeKey));}
function childToken(){const value=saved(tokenKey);if(!/^[a-f0-9]{64}$/.test(value))return "";store(tokenKey,value);return value;}
function childProfile(){return attempt(()=>JSON.parse(saved(profileKey)||"null"));}
function saveChild(token,child){if(token)store(tokenKey,token);if(child)store(profileKey,JSON.stringify(child));}
function clearChild(){
 for(const name of [tokenKey,profileKey]){attempt(()=>localStorage.removeItem(name));attempt(()=>sessionStorage.removeItem(name));}
 document.cookie=tokenKey+"=; Max-Age=0; Path=/; SameSite=Lax; Secure";
 forgetPacks();forgetPlace();
}
/* True only when this device is connected to the child whose page is open. */
function isChildDevice(childId){return !!(childId&&childToken()&&childProfile()?.id===childId);}

/* The parent's login: a random token from the server and the name to show. It ends by itself after 30 days. */
function login(){
 const value=attempt(()=>JSON.parse(localStorage.getItem(loginKey)));
 if(value?.token&&new Date(value.expires_at)>new Date())return value;
 clearLogin();return null;
}
function saveLogin(value){attempt(()=>localStorage.setItem(loginKey,JSON.stringify(value)));}
function clearLogin(){attempt(()=>localStorage.removeItem(loginKey));}
async function logout(){try{await call("login",{action:"logout"},{as:"parent"});}catch{}clearLogin();forgetPacks();forgetPlace();}

function problem(message,status,data){const error=new Error(message);error.status=status||0;error.data=data||null;return error;}
/* Calls the server and returns its data, or throws an Error with a message people can act on.
   error.status is 0 when the server could not be reached.
   as: "child", "parent" or "none". Set retry only for requests that are safe to repeat. */
async function call(service,body,{as="none",retry=false}={}){
 // The login travels inside the message. As a header, the browser would first make a second trip to ask permission.
 const message={...body};
 if(as==="child"){message.child_token=childToken();if(!message.child_token)throw problem("This device isn't connected. Ask your parent to connect it again.",401);}
 if(as==="parent"){message.parent_token=login()?.token;if(!message.parent_token)throw problem("Please log in to your parent account.",401);}
 const tries=retry?3:1;let last;
 for(let n=0;n<tries;n++){
  if(n)await wait(n*900);
  let response;
  try{response=await fetch(server+"/api/"+service,{method:"POST",body:JSON.stringify(message)});}
  catch{last=problem(OFFLINE,0);continue;}
  const data=await response.json().catch(()=>null);
  if(response.ok&&data)return data;
  last=problem(data?.error||(response.status>=500||response.ok?"Our service is having trouble right now. Please try again in a moment.":"We couldn't complete that request. Please try again."),response.status,data);
  if(response.status<500)break;
 }
 if(last.status===401&&as==="parent")clearLogin();
 throw last;
}
/* Same as call(), but returns {data,error} instead of throwing. */
async function invoke(name,body,options){try{return {data:await call(name,body,options),error:null};}catch(error){return {data:null,error};}}

/* Everything about the logged-in family: user, children, plus (their running plan or null), packs and pin_set.
   brief leaves out how many activities each child has finished, which only the dashboard shows. */
const me=(brief=false)=>call("family",{action:"me",brief},{as:"parent",retry:true});
/* Only decides what the page shows. The server checks owner access itself. */
const isOwner=()=>login()?.user.owner===true;

/* Where to log in, and which page to come back to afterwards. account.js only accepts pages on its own list. */
function loginUrl(){return "account?next="+encodeURIComponent(page+location.search);}

/* Builds an element from plain text. Pages never turn text into HTML, so typed names can't run as code. */
function el(tag,props={},...children){
 const node=document.createElement(tag);
 for(const [name,value] of Object.entries(props)){
  if(value===undefined||value===null||value===false)continue;
  if(name==="class")node.className=value;else if(name==="text")node.textContent=value;else node.setAttribute(name,value===true?"":value);
 }
 node.append(...children);return node;
}

/* Sends a learning request as the connected child when this device belongs to that child,
   otherwise as the logged-in parent. This keeps progress with the right child. */
async function learn(body,{childId="",owner=false,retry=false}={}){
 const token=childToken(),connected=!!token&&!owner&&(!childId||childProfile()?.id===childId),parent=connected?null:login();
 if(!connected&&!parent&&!token)throw problem("Please log in to your parent account, or connect this device to your child.",401);
 const send=as=>call("child",as==="parent"&&childId?{...body,child_id:childId}:body,{as,retry});
 try{return await send(connected||!parent?"child":"parent");}
 catch(error){
  // An expired child connection shouldn't lock out a parent who is logged in on the same device.
  if(error.status===401&&connected&&childId&&login())return send("parent");
  throw error;
 }
}

/* Records a finished activity and returns any new badges. Throws if it couldn't be saved. */
const saveActivity=(childId,record)=>learn({action:"progress",...record},{childId,retry:true});

/* Lessons that have opened before are kept on this device, so they don't travel again until they change.
   The server still checks the family's access every time, and logging out or disconnecting removes them. */
const SHELF="smart-start-lessons",slot=code=>new URL("lessons-on-this-device/"+code,location.href).href;
const shelf=async use=>{try{return "caches" in window?await use(await caches.open(SHELF)):undefined;}catch{return undefined;}};
function forgetPacks(){try{window.caches?.delete(SHELF).catch(()=>{});}catch{/* This browser keeps nothing. */}}

/* Loads Plus collections in one request. Always resolves with one result for each subject: the content, or the real reason it didn't open. */
async function packs(subjects,age,{childId="",owner=false}={}){
 const no=(reason,message)=>({ok:false,reason,message,content:null}),codes=subjects.map(subject=>subject+"_"+age.replace("-","_"));
 const kept=await Promise.all(codes.map(code=>shelf(box=>box.match(slot(code))))),ask=have=>learn({action:"open_packs",packs:codes.map((code,i)=>({code,have:have&&kept[i]?.headers.get("x-version")||""}))},{childId,owner,retry:true});
 const read=(result,i)=>result.packs[codes[i]]?.same?kept[i].json().catch(()=>null):result.packs[codes[i]]?.content;
 let result,lessons;
 try{
  result=await ask(true);lessons=await Promise.all(codes.map((_,i)=>read(result,i)));
  // If a kept copy turns out to be damaged, fetch everything fresh.
  if(codes.some((code,i)=>result.packs[code]?.allowed&&!lessons[i])){result=await ask(false);lessons=codes.map(code=>result.packs[code]?.content);}
 }catch(error){const why=no(error.status===401?"signin":error.status===400?"choose_child":error.status===403?"wrong_family":"offline",error.message);return codes.map(()=>why);}
 return codes.map((code,i)=>{
  const {allowed,access,version,same}=result.packs[code]||{};
  if(allowed&&lessons[i]){
   if(!same)shelf(box=>box.put(slot(code),new Response(JSON.stringify(lessons[i]),{headers:{"Content-Type":"application/json","x-version":version}})));
   return {ok:true,reason:"",message:"",content:lessons[i]};
  }
  if(kept[i])shelf(box=>box.delete(slot(code)));
  if(access==="age_mismatch")return no("age_mismatch","This collection is for ages "+age.replace("-","–")+", but this child's profile is set to ages "+String(result.child_age||"").replace("-","–")+".");
  if(access==="unavailable"||access==="content_missing")return no("unavailable","This collection is still being prepared. Please check again soon.");
  return no("locked","This collection isn't unlocked for this family yet. If you have already paid, it opens as soon as your payment is confirmed.");
 });
}
const pack=async(subject,age,options)=>(await packs([subject],age,options))[0];
window.SmartStart={server,page,place,login,saveLogin,logout,me,isOwner,loginUrl,el,call,invoke,saveActivity,pack,packs,childToken,childProfile,saveChild,clearChild,isChildDevice};
})();
