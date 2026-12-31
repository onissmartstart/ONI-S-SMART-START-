const SS=window.SmartStart,{el}=SS,status=document.getElementById("plusLearningStatus"),list=document.getElementById("plusChildList");
const open=child=>"premium-pack-2-3.html?age="+encodeURIComponent(child.age_band)+"&child="+encodeURIComponent(child.id);
const say=(text,href,label)=>{status.replaceChildren(text,...(href?[" ",el("a",{class:"topic-start",href,text:label})]:[]));};
async function load(){
 if(!SS.login()&&SS.childToken()){
  const {data}=await SS.invoke("child",{action:"validate"},{as:"child",retry:true});
  if(data?.child){location.replace(open(data.child));return;}
 }
 const login=()=>say("Please log in to see your children's Plus learning.",SS.loginUrl(),"Parent login");
 if(!SS.login())return login();
 const {data,error}=await SS.invoke("family",{action:"me"},{as:"parent",retry:true});
 if(error)return error.status===401?login():say(error.message);
 if(!data.children.length)return say("Add a child profile first, so we can show the right age group.","dashboard.html","Open family dashboard");
 say(data.plus?"Your membership is active. Choose a child.":"You don't have an active Plus membership. Any subject pack you bought still opens for the matching child.");
 list.replaceChildren(...data.children.map(child=>el("article",{class:"child-card"},el("strong",{text:child.nickname}),el("p",{text:child.age_band.replace("-","–")+" years"}),el("a",{class:"button primary",href:open(child),text:"Open collection"}))));
}
load();
