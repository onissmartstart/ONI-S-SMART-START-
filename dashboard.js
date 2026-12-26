import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL="YOUR_SUPABASE_PROJECT_URL",SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_PUBLIC_KEY";
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&!SUPABASE_ANON_KEY.includes("YOUR_");
const status=document.getElementById("dashboardStatus"),content=document.getElementById("dashboardContent");
if(!configured){status.textContent="The parent dashboard is prepared, but it is not live yet. Connect the Supabase project URL and public anon key after project setup.";throw new Error("Supabase is not configured.");}
const supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
async function loadDashboard(){
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user){status.textContent="Please log in to your parent account first.";const link=document.createElement("a");link.href="account.html";link.className="button primary";link.textContent="Go to parent login";status.append(" ",link);return;}
 status.hidden=true;content.hidden=false;
 const {data:profile}=await supabase.from("parent_profiles").select("parent_name").eq("id",user.id).maybeSingle();
 document.getElementById("parentGreeting").textContent="Welcome, "+(profile?.parent_name||user.email);
 await loadChildren(user.id);
 const {data:membership}=await supabase.from("memberships").select("plan_code,status,ends_at").eq("parent_id",user.id).eq("status","active").order("created_at",{ascending:false}).limit(1).maybeSingle();
 document.getElementById("membershipStatus").textContent=membership?"Active premium plan: "+membership.plan_code:"Free Explorer plan";
}
async function loadChildren(parentId){
 const list=document.getElementById("childrenList");list.replaceChildren();
 const {data,error}=await supabase.from("child_profiles").select("id,nickname,age_band,created_at").eq("parent_id",parentId).order("created_at");
 if(error){list.textContent="Could not load child profiles. Please refresh.";return;}
 if(!data.length){list.textContent="No child profiles yet. Add your first learner above.";return;}
 data.forEach(child=>{const card=document.createElement("article");card.className="child-card";const title=document.createElement("strong");title.textContent=child.nickname;const age=document.createElement("span");age.textContent=child.age_band+" years";const progress=document.createElement("small");progress.textContent="Learning progress will appear here as activities are connected to saved accounts.";card.append(title,age,progress);list.append(card);});
}
document.getElementById("childForm").addEventListener("submit",async e=>{e.preventDefault();const {data:{user}}=await supabase.auth.getUser();const nickname=document.getElementById("childNickname").value.trim(),age_band=document.getElementById("childAge").value;if(!nickname)return;const {error}=await supabase.from("child_profiles").insert({parent_id:user.id,nickname,age_band});if(error){status.hidden=false;status.textContent=error.message;return;}document.getElementById("childNickname").value="";await loadChildren(user.id);});
document.getElementById("signOut").addEventListener("click",async()=>{await supabase.auth.signOut();location.href="account.html";});
loadDashboard();