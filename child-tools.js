/* Shared by the Learning Profile, Progress Record and Understanding Check pages. */
const SS=window.SmartStart,{el}=SS;
export const ages=band=>"Ages "+band.replace("-","–");
/** Works out which child a page is about. Shows a login link, a list to choose from, or what went wrong, and then returns null. */
export async function openChild(status,{onlyChild=false}={}){
 const say=(text,href,label)=>{status.hidden=false;status.replaceChildren(text,...(href?[" ",el("a",{class:"topic-start",href,text:label})]:[]));return null;};
 if(!SS.login())return say("Please log in to open your child's private learning record.",SS.loginUrl(),"Parent login");
 let children;
 try{({children}=await SS.me(true));}
 catch(error){return error.status===401?say("Please log in to open your child's private learning record.",SS.loginUrl(),"Parent login"):say(error.message);}
 if(!children.length)return say("Add a child profile before using this tool.","dashboard.html","Open family dashboard");
 const id=new URLSearchParams(location.search).get("child"),child=children.find(c=>c.id===id)||(onlyChild&&children.length===1&&!id?children[0]:null);
 if(child){status.hidden=true;return child;}
 if(id)return say("This child profile could not be found in your account.");
 say("Which child is this for?");
 status.append(...children.map(c=>el("a",{class:"topic-start",href:location.pathname.split("/").pop()+"?child="+encodeURIComponent(c.id),text:c.nickname+" · "+ages(c.age_band)})));
 return null;
}
