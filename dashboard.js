import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL="https://osowkxxfntwpauajaarc.supabase.co",SUPABASE_ANON_KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&!SUPABASE_ANON_KEY.includes("YOUR_");
const status=document.getElementById("dashboardStatus"),content=document.getElementById("dashboardContent");
if(!configured){status.textContent="The dashboard is ready, but parent accounts are not live until the Supabase project URL and public anon key are connected.";throw new Error("Supabase is not configured.");}
const supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const focusOptions=[["english","English & phonics"],["maths","Maths"],["reading","Reading"],["balanced","A little of everything"]];
async function loadDashboard(){
 status.textContent="Checking your parent account…";
 const {data:{user},error}=await supabase.auth.getUser();
 if(error){
  status.replaceChildren();
  status.textContent="We couldn't verify your login session just now. Your account has not been signed out. Please try again.";
  const retry=document.createElement("button");retry.type="button";retry.className="topic-start";retry.textContent="Try again";retry.addEventListener("click",loadDashboard);
  status.append(" ",retry);return;
 }
 if(!user){status.replaceChildren();status.textContent="You are not currently logged in. Please log in to view your family dashboard.";const a=document.createElement("a");a.href="account.html";a.className="topic-start";a.textContent="Go to parent login";status.append(" ",a);return;}
 status.hidden=true;content.hidden=false;
 const {data:profile}=await supabase.from("parent_profiles").select("parent_name").eq("id",user.id).maybeSingle();
 document.getElementById("parentGreeting").textContent="Welcome, "+(profile?.parent_name||user.email);
 await loadChildren(user.id);
 await loadBookings(user.id);
 const {data:membership}=await supabase.from("memberships").select("plan_code,status,ends_at").eq("parent_id",user.id).eq("status","active").gt("ends_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(1).maybeSingle();
 document.getElementById("membershipStatus").textContent=membership?"Active premium access: "+membership.plan_code.replaceAll("_"," ")+" until "+new Date(membership.ends_at).toLocaleDateString():"You are using Smart Start Explorer. Free learning activities remain available.";
 const {data:packs}=await supabase.from("learning_pack_purchases").select("pack_code,purchased_at").eq("parent_id",user.id).eq("status","active").order("purchased_at",{ascending:false});
 const packNames={english_pack:"English & Phonics",maths_pack:"Maths",reading_pack:"Reading"};
 document.getElementById("learningPacksStatus").textContent=packs?.length?"Purchased learning packs: "+packs.map(p=>packNames[p.pack_code]||p.pack_code).join(", "):"No individual learning packs purchased yet.";
}
async function loadChildren(parentId){
 const list=document.getElementById("childrenList");list.replaceChildren();
 const [{data:wayEntitlement},{data:wayMembership}]=await Promise.all([
  supabase.from("early_access_entitlements").select("user_id").eq("user_id",parentId).maybeSingle(),
  supabase.from("memberships").select("id").eq("parent_id",parentId).eq("status","active").gt("ends_at",new Date().toISOString()).limit(1).maybeSingle()
 ]);
 const hasWayAccess=!!wayEntitlement||!!wayMembership;
 const {data,error}=await supabase.from("child_profiles").select("id,nickname,age_band,focus_department,weekly_target").eq("parent_id",parentId).order("created_at");
 if(error){list.textContent="Could not load child profiles. "+error.message;return;}
 if(!data.length){list.textContent="No child profiles yet. Add your first learner above.";return;}
 for(const child of data){
  const card=document.createElement("article");card.className="child-card personalised-child";
  const heading=document.createElement("div");heading.className="child-card-heading";
  const title=document.createElement("strong");title.textContent=child.nickname;
  const age=document.createElement("span");age.textContent=child.age_band+" years";heading.append(title,age);
  const focusLabel=document.createElement("label");focusLabel.textContent="Learning focus";
  const focus=document.createElement("select");focus.className="child-setting";
  focusOptions.forEach(([value,label])=>{const opt=document.createElement("option");opt.value=value;opt.textContent=label;focus.append(opt);});focus.value=child.focus_department||"balanced";focusLabel.append(focus);
  const goalLabel=document.createElement("label");goalLabel.textContent="Weekly activity goal";
  const goal=document.createElement("select");goal.className="child-setting";[3,5,7,10].forEach(n=>{const opt=document.createElement("option");opt.value=n;opt.textContent=n+" activities";goal.append(opt);});goal.value=String(child.weekly_target||5);goalLabel.append(goal);
  const save=document.createElement("button");save.type="button";save.className="topic-start";save.textContent="Save learning plan";
  const note=document.createElement("small");note.textContent="Choose a focus and a realistic weekly target. You can change these at any time.";
  const links=document.createElement("div");links.className="child-learning-links";
  const departments=[["english","Practise English →"],["maths","Practise Maths →"],["reading","Practise Reading →"]];
  departments.forEach(([dep,label])=>{const a=document.createElement("a");a.href=dep+".html?age="+encodeURIComponent(child.age_band)+"&child="+encodeURIComponent(child.id);a.textContent=label;links.append(a);});
  const connect=document.createElement("button");connect.type="button";connect.className="topic-start";connect.textContent="Connect another device";
  const connectNote=document.createElement("small");connectNote.className="child-progress";connectNote.textContent="Create a one-time code for your child’s device. It expires in five minutes.";
  connect.addEventListener("click",async()=>{connect.disabled=true;connect.textContent="Creating code…";const {data,error}=await supabase.functions.invoke("child-access",{body:{action:"create_pairing",child_id:child.id}});connect.disabled=false;connect.textContent="Create a new connection code";if(error||!data?.success){connectNote.textContent=data?.error||error?.message||"Could not create a code.";return;}connectNote.replaceChildren();const codeText=document.createElement("span");codeText.textContent="Connection code: "+data.code+" · Expires at "+new Date(data.expires_at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+". ";const childModeLink=document.createElement("a");childModeLink.href="child-mode.html";childModeLink.textContent="Open Child Learning Space on the other device";childModeLink.target="_blank";childModeLink.rel="noopener noreferrer";connectNote.append(codeText,childModeLink);});
  const revoke=document.createElement("button");revoke.type="button";revoke.className="topic-start";revoke.textContent="End connected devices";revoke.addEventListener("click",async()=>{revoke.disabled=true;const {data,error}=await supabase.functions.invoke("child-access",{body:{action:"revoke_sessions",child_id:child.id}});revoke.disabled=false;connectNote.textContent=error?(data?.error||error.message):"All connected sessions for this child have been ended.";});
  const progress=document.createElement("small");progress.className="child-progress";const {count}=await supabase.from("activity_progress").select("id",{count:"exact",head:true}).eq("child_id",child.id);progress.textContent=(count||0)+" activities completed and saved for this learner.";
  save.addEventListener("click",async()=>{save.disabled=true;save.textContent="Saving…";const {error}=await supabase.from("child_profiles").update({focus_department:focus.value,weekly_target:Number(goal.value)}).eq("id",child.id);save.disabled=false;save.textContent=error?"Try again":"Learning plan saved";if(error)note.textContent=error.message;});
  const wayPanel=document.createElement("section");wayPanel.className="onis-way-tools";wayPanel.id="onis-way-tools-"+child.id;
  const wayHeading=document.createElement("div");wayHeading.className="way-tools-heading";
  const wayTitle=document.createElement("strong");wayTitle.textContent="THE ONI'S WAY™";
  const wayBadge=document.createElement("span");wayBadge.textContent="FREE EARLY ACCESS · PREMIUM FEATURES COMING SOON";
  const wayIntro=document.createElement("p");wayIntro.textContent="Build a useful picture of what your child can do, what is changing and whether they can apply a skill to a fresh example.";
  wayHeading.append(wayTitle,wayBadge);wayPanel.append(wayHeading,wayIntro);
  const profileDetails=document.createElement("details");profileDetails.className="way-tool-details";profileDetails.dataset.wayTool="learning-profile";profileDetails.open=true;
  const profileSummary=document.createElement("summary");profileSummary.textContent="1. The ONI'S Learning Profile";
  const profileHint=document.createElement("p");profileHint.className="way-tool-hint";profileHint.textContent="Record an initial observation for a specific skill. Choose 'Not yet observed' if you haven't checked it.";
  const profileForm=document.createElement("form");profileForm.className="way-record-form";
  const profileDept=document.createElement("select");profileDept.setAttribute("aria-label","Learning area");
  const profileSkill=document.createElement("input");profileSkill.required=true;profileSkill.maxLength=120;profileSkill.placeholder="Skill (e.g. blending CVC words)";
  const profileLevel=document.createElement("select");profileLevel.setAttribute("aria-label","Starting point");
  [["confident","Can do independently"],["developing","Can do with some support"],["needs_support","Needs more teaching"],["not_yet_observed","Not yet observed"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;profileLevel.append(o);});
  const profileEvidence=document.createElement("input");profileEvidence.maxLength=600;profileEvidence.placeholder="Brief evidence (optional)";
  [["english","English & phonics"],["maths","Maths"],["reading","Reading"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;profileDept.append(o);});
  const profileSave=document.createElement("button");profileSave.type="submit";profileSave.className="topic-start";profileSave.textContent="Save learning profile";
  const profileStatus=document.createElement("small");profileStatus.className="way-tool-status";
  profileForm.append(profileDept,profileSkill,profileLevel,profileEvidence,profileSave);
  const profileList=document.createElement("div");profileList.className="way-record-list";
  profileForm.addEventListener("submit",async ev=>{ev.preventDefault();profileSave.disabled=true;profileSave.textContent="Saving…";const {error}=await supabase.from("child_learning_profiles").upsert({child_id:child.id,department:profileDept.value,skill:profileSkill.value.trim(),starting_level:profileLevel.value,evidence:profileEvidence.value.trim(),assessed_at:new Date().toISOString()},{onConflict:"child_id,department,skill"});profileSave.disabled=false;profileSave.textContent="Save learning profile";profileStatus.textContent=error?"Couldn't save this profile. Please try again.": "Initial learning profile saved.";if(!error){profileSkill.value="";profileEvidence.value="";await loadWayTools();}});
  profileDetails.append(profileSummary,profileHint,profileForm,profileStatus,profileList);
  const recordsDetails=document.createElement("details");recordsDetails.className="way-tool-details";recordsDetails.dataset.wayTool="progress-record";
  const recordsSummary=document.createElement("summary");recordsSummary.textContent="2. The ONI'S Progress Record";
  const recordsHint=document.createElement("p");recordsHint.className="way-tool-hint";recordsHint.textContent="Completed activities are recorded automatically here, including whether the child got it right first time or needed another attempt.";
  const activityRecords=document.createElement("div");activityRecords.className="way-record-list";
  const checkSummary=document.createElement("h4");checkSummary.dataset.wayTool="understanding-check";checkSummary.textContent="3. The ONI'S Understanding Check";
  const checkHint=document.createElement("p");checkHint.className="way-tool-hint";checkHint.textContent="After an activity, try a different example of the same skill. Record what you actually observe.";
  const checkForm=document.createElement("form");checkForm.className="way-record-form";
  const checkDept=document.createElement("select");checkDept.setAttribute("aria-label","Learning area");
  [["english","English & phonics"],["maths","Maths"],["reading","Reading"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;checkDept.append(o);});
  const checkSkill=document.createElement("input");checkSkill.required=true;checkSkill.maxLength=120;checkSkill.placeholder="Skill being checked (e.g. blending sounds)";
  const checkEvidence=document.createElement("input");checkEvidence.required=true;checkEvidence.maxLength=600;checkEvidence.placeholder="What new example did your child try?";
  const checkOutcome=document.createElement("select");checkOutcome.setAttribute("aria-label","What happened?");
  [["independent","Applied it independently"],["with_support","Applied it with support"],["not_yet","Not yet able to apply it"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;checkOutcome.append(o);});
  const checkSave=document.createElement("button");checkSave.type="submit";checkSave.className="topic-start";checkSave.textContent="Save understanding check";
  const checkStatus=document.createElement("small");checkStatus.className="way-tool-status";
  const checkRecords=document.createElement("div");checkRecords.className="way-record-list";
  checkForm.append(checkDept,checkSkill,checkEvidence,checkOutcome,checkSave);
  checkForm.addEventListener("submit",async ev=>{ev.preventDefault();checkSave.disabled=true;checkSave.textContent="Saving…";const {error}=await supabase.from("child_learning_records").insert({child_id:child.id,record_type:"understanding_check",department:checkDept.value,skill:checkSkill.value.trim(),activity_title:"Fresh example",outcome:checkOutcome.value,evidence:checkEvidence.value.trim()});checkSave.disabled=false;checkSave.textContent="Save understanding check";checkStatus.textContent=error?"Couldn't save this check. Please try again.":"Understanding check saved.";if(!error){checkSkill.value="";checkEvidence.value="";await loadWayTools();}});
  recordsDetails.append(recordsSummary,recordsHint,activityRecords,checkSummary,checkHint,checkForm,checkStatus,checkRecords);
  async function loadWayTools(){
   const [profiles,records]=await Promise.all([
    supabase.from("child_learning_profiles").select("department,skill,starting_level,evidence,assessed_at").eq("child_id",child.id).order("assessed_at",{ascending:false}),
    supabase.from("child_learning_records").select("record_type,department,skill,activity_title,outcome,attempt_count,first_try_correct,evidence,created_at").eq("child_id",child.id).order("created_at",{ascending:false}).limit(30)
   ]);
   profileList.replaceChildren();if(profiles.error){profileList.textContent="Learning profile unavailable right now."; }else if(!profiles.data?.length){profileList.textContent="No starting observations recorded yet.";}else{profiles.data.forEach(p=>{const row=document.createElement("p");row.className="way-record-row";const level={confident:"Independent",developing:"With support",needs_support:"Needs teaching",not_yet_observed:"Not yet observed"}[p.starting_level]||p.starting_level;row.textContent=p.department+" · "+p.skill+" — "+level+(p.evidence?" · "+p.evidence:"");profileList.append(row);});}
   activityRecords.replaceChildren();checkRecords.replaceChildren();if(records.error){activityRecords.textContent="Progress records are unavailable right now.";return;}
   const activities=(records.data||[]).filter(r=>r.record_type==="activity");const checks=(records.data||[]).filter(r=>r.record_type==="understanding_check");
   if(!activities.length)activityRecords.textContent="No completed learning activities recorded yet. Finish a linked activity and it will appear here.";
   activities.slice(0,12).forEach(r=>{const row=document.createElement("p");row.className="way-record-row";row.textContent=r.activity_title+" · "+r.skill+" — "+(r.first_try_correct?"Correct first try":"Completed after "+r.attempt_count+" attempts")+" · "+new Date(r.created_at).toLocaleDateString();activityRecords.append(row);});
   if(!checks.length)checkRecords.textContent="No fresh-example checks recorded yet.";
   checks.slice(0,10).forEach(r=>{const row=document.createElement("p");row.className="way-record-row";row.textContent=r.skill+" — "+({independent:"Independent",with_support:"With support",not_yet:"Not yet"}[r.outcome]||r.outcome)+" · "+r.evidence+" · "+new Date(r.created_at).toLocaleDateString();checkRecords.append(row);});
  }
  wayPanel.append(profileDetails,recordsDetails);
  if(hasWayAccess){loadWayTools();}
  else{wayPanel.hidden=true;const accessNote=document.createElement("small");accessNote.className="child-progress";accessNote.textContent="THE ONI'S WAY learning tools are available to early-access families and premium members.";const accessLink=document.createElement("a");accessLink.href="pricing.html";accessLink.className="dashboard-action-link";accessLink.textContent="Explore premium access";card.append(accessNote,accessLink);}
  card.append(heading,focusLabel,goalLabel,save,note,links,connect,connectNote,revoke,progress,wayPanel);list.append(card);
 }
}
 const requestedTool=new URLSearchParams(location.search).get("tool");
 if(requestedTool){const target=document.querySelector(`[data-way-tool="${requestedTool}"]`);if(target){if(target.tagName==="DETAILS")target.open=true;else target.closest("details")?.setAttribute("open","");target.scrollIntoView({behavior:"smooth",block:"center"});}}
document.getElementById("childForm").addEventListener("submit",async e=>{e.preventDefault();const {data:{user}}=await supabase.auth.getUser();if(!user)return;const nickname=document.getElementById("childNickname").value.trim(),age_band=document.getElementById("childAge").value;if(!nickname)return;const [{count},{data:membership}] = await Promise.all([supabase.from("child_profiles").select("id",{count:"exact",head:true}).eq("parent_id",user.id),supabase.from("memberships").select("plan_code").eq("parent_id",user.id).eq("status","active").gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_yearly"]).order("created_at",{ascending:false}).limit(1).maybeSingle()]);if((count||0)>=1&&!membership){status.hidden=false;status.textContent="Smart Start Explorer includes one child profile. Upgrade to Smart Start Plus to add more children.";return;}const {error}=await supabase.from("child_profiles").insert({parent_id:user.id,nickname,age_band});if(error){status.hidden=false;status.textContent=error.message.includes("one child profile")?"Smart Start Explorer includes one child profile. Upgrade to Smart Start Plus to add more children.":error.message;return;}document.getElementById("childNickname").value="";status.hidden=true;await loadChildren(user.id);});
document.getElementById("signOut").addEventListener("click",async()=>{await supabase.auth.signOut();location.href="account.html";});
loadDashboard();
document.getElementById("refreshBookings")?.addEventListener("click",async()=>{const {data:{user}}=await supabase.auth.getUser();if(user)await loadBookings(user.id);});
async function loadBookings(parentId){
 const list=document.getElementById("parentBookings");if(!list)return;list.replaceChildren();
 const refresh=document.getElementById("refreshBookings");if(refresh){refresh.disabled=true;refresh.textContent="Refreshing…";}
 const {data,error}=await supabase.from("tutoring_bookings").select("id,subject,lesson_mode,preferred_date,preferred_time,frequency,status,tutor_response,zoom_url,created_at,tutoring_fee_kobo,payment_status,zoom_creation_status,child_profiles(nickname)").eq("parent_id",parentId).order("created_at",{ascending:false}).limit(20);
 if(error){list.textContent="Your booking status could not be loaded right now. Please try refreshing your requests.";if(refresh){refresh.disabled=false;refresh.textContent="Refresh booking status";}return;}
 if(!data?.length){list.textContent="You have no tutoring requests yet.";if(refresh){refresh.disabled=false;refresh.textContent="Refresh booking status";}return;}
 data.forEach(b=>{
  const card=document.createElement("article");card.className="child-card";
  const heading=document.createElement("strong");heading.textContent=(b.child_profiles?.nickname||"Child")+" · "+b.subject;
  const labels={pending:"Awaiting Ms. Oni's approval",awaiting_payment:"Approved · Payment required",confirmed:"Paid and confirmed",declined:"Declined",cancelled:"Cancelled"};
  const status=document.createElement("p");status.className="privacy-note";status.textContent="Status: "+(labels[b.status]||b.status);
  const details=document.createElement("p");details.textContent=b.lesson_mode+" · "+new Date(b.preferred_date+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})+" · "+b.preferred_time+" · "+b.frequency;
  card.append(heading,status,details);
  if(b.status==="awaiting_payment"&&b.tutoring_fee_kobo){
   const fee=document.createElement("p");fee.textContent="Approved lesson fee: ₦"+(Number(b.tutoring_fee_kobo)/100).toLocaleString("en-NG");card.append(fee);
   const pay=document.createElement("button");pay.type="button";pay.className="button primary";pay.textContent="Pay securely with Paystack";
   pay.addEventListener("click",async()=>{pay.disabled=true;pay.textContent="Connecting to Paystack…";const {data:checkout,error:checkoutError}=await supabase.functions.invoke("create-checkout",{body:{booking_id:b.id}});if(checkoutError||!checkout?.authorization_url){pay.disabled=false;pay.textContent="Try payment again";alert(checkout?.error||checkoutError?.message||"We could not start payment. Please try again.");return;}location.assign(checkout.authorization_url);});
   card.append(pay);
  }
  if(b.status==="confirmed"&&b.payment_status==="paid"){const paid=document.createElement("p");paid.className="privacy-note";paid.textContent="Payment received and verified.";card.append(paid);}
  if(b.tutor_response){const response=document.createElement("p");response.textContent="Ms. Oni's response: "+b.tutor_response;card.append(response);}
  if(b.status==="confirmed"&&b.lesson_mode==="Online"&&b.zoom_url){const join=document.createElement("a");join.href=b.zoom_url;join.target="_blank";join.rel="noopener noreferrer";join.className="button primary";join.textContent="Join Zoom lesson";card.append(join);}
  else if(b.status==="confirmed"&&b.lesson_mode==="Online"&&!b.zoom_url){const zoomNote=document.createElement("p");zoomNote.className="privacy-note";zoomNote.textContent="Your payment is confirmed. The Zoom meeting link is being prepared. Please refresh this page shortly.";card.append(zoomNote);}
  list.append(card);
 });
 if(refresh){refresh.disabled=false;refresh.textContent="Refresh booking status";}
}
