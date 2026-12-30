import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const client=createClient("https://osowkxxfntwpauajaarc.supabase.co","sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9");
const status=document.getElementById("plusLearningStatus"),list=document.getElementById("plusChildList");
const ageLabels={"2-3":"2–3 years","3-4":"3–4 years","4-5":"4–5 years","5-6":"5–6 years","6-7":"6–7 years","7-8":"7–8 years"};
async function load(){
 const childToken=sessionStorage.getItem("onis_child_session");
 if(childToken){
  try{
   const response=await fetch("https://osowkxxfntwpauajaarc.supabase.co/functions/v1/child-access",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9","x-child-session":childToken},body:JSON.stringify({action:"validate"})});
   const result=await response.json();
   if(response.ok&&result.child){
    if(result.child.age_band==="2-3"){location.replace("premium-pack-2-3.html");return;}
    status.textContent="The dedicated Plus collection for "+(ageLabels[result.child.age_band]||result.child.age_band)+" has not been released yet. Please ask your parent to check the family dashboard for updates.";return;
   }
  }catch(e){}
 }
 const {data:{session}}=await client.auth.getSession();
 if(!session){status.textContent="Please sign in to your parent account to view your children's Plus learning.";const a=document.createElement("a");a.href="account.html";a.className="topic-start";a.textContent="Sign in to parent account";status.append(" ",a);return;}
 const [{data:children,error:childError},{data:membership,error:membershipError}]=await Promise.all([
  client.from("child_profiles").select("id,nickname,age_band").eq("parent_id",session.user.id).order("created_at"),
  client.from("memberships").select("id,ends_at").eq("parent_id",session.user.id).eq("status","active").gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle()
 ]);
 if(childError||membershipError){status.textContent="We couldn't load your family learning details. Please refresh and try again.";return;}
 if(!children?.length){status.textContent="Add a child profile first so we can show the right age-group collection.";const a=document.createElement("a");a.href="dashboard.html";a.className="topic-start";a.textContent="Open family dashboard";status.append(" ",a);return;}
 status.textContent=membership?"Your Smart Start Plus membership is active. Choose a child below.":"Your family does not currently have an active Smart Start Plus membership. Any individually purchased pack will still unlock on its matching child profile.";
 list.replaceChildren();
 for(const child of children){
  const card=document.createElement("article");card.className="child-card";
  const title=document.createElement("strong");title.textContent=child.nickname;
  const age=document.createElement("p");age.textContent=ageLabels[child.age_band]||child.age_band+" years";
  const note=document.createElement("p");note.className="child-progress";
  const action=document.createElement("a");action.className="topic-start dashboard-action-link";
  if(child.age_band==="2-3"){action.href="premium-pack-2-3.html?child="+encodeURIComponent(child.id);action.textContent="Open ages 2–3 collection →";note.textContent=membership?"Your Plus membership unlocks the age-appropriate collection.":"The collection will check any approved individual pack purchases for this child.";}
  else{const q="?age="+child.age_band+"&child="+encodeURIComponent(child.id);action.href="printables.html"+q;action.textContent="Open cards and worksheets →";note.textContent=membership?"Your Plus membership includes this age group's collection.":"This collection needs an active Smart Start Plus membership.";}
  card.append(title,age,note,action);
  if(child.age_band!=="2-3"){const g=document.createElement("a");g.className="topic-start dashboard-action-link";g.href="play-studio.html?age="+child.age_band+"&child="+encodeURIComponent(child.id);g.textContent="Play the games →";card.append(g);}list.append(card);
 }
}
load();