import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL="https://osowkxxfntwpauajaarc.supabase.co",SUPABASE_ANON_KEY="sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9";
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("YOUR_")&&!SUPABASE_ANON_KEY.includes("YOUR_");
const status=document.getElementById("dashboardStatus"),content=document.getElementById("dashboardContent");
if(!configured){status.textContent="The dashboard is ready, but parent accounts are not live until the Supabase project URL and public anon key are connected.";throw new Error("Supabase is not configured.");}
const supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
function activateDashboardTab(panelId){const tabs=[...document.querySelectorAll("[data-dashboard-tab]")];tabs.forEach(tab=>{const active=tab.dataset.dashboardTab===panelId;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});document.querySelectorAll(".dashboard-tab-panel").forEach(panel=>{panel.hidden=panel.id!==panelId;});}
document.querySelectorAll("[data-dashboard-tab]").forEach(tab=>tab.addEventListener("click",()=>activateDashboardTab(tab.dataset.dashboardTab)));

const focusOptions=[["english","English & phonics"],["maths","Maths"],["reading","Reading"],["balanced","A little of everything"]];
const baselineAssessments={
 "2-3":[
  {department:"english",skill:"Letter recognition",prompt:"Show the letters A, M and S in mixed order. Ask your child to point to or name each letter."},
  {department:"english",skill:"Beginning sounds",prompt:"Say the words ball, sun and fish. Ask which word begins with the /b/ sound."},
  {department:"maths",skill:"Counting objects",prompt:"Place 5 objects down and ask your child to count them one by one."},
  {department:"maths",skill:"Shapes",prompt:"Show a circle, square and triangle. Ask your child to identify each shape."},
  {department:"reading",skill:"Listening to a story",prompt:"Read a short picture-book page and ask who or what the page is about."},
  {department:"reading",skill:"Book handling",prompt:"Show your child a book. Ask them to find the front cover and show where you begin reading."}
 ],
 "3-4":[
  {department:"english",skill:"Sound discrimination",prompt:"Say moon, map, sun and sock. Ask your child to group the words by their first sound, then think of another word for each group."},
  {department:"english",skill:"Rhyme and sound awareness",prompt:"Say cat, hat and sun. Ask which two rhyme and what part of the words sounds the same."},
  {department:"maths",skill:"Pattern reasoning",prompt:"Make a red-blue-blue pattern. Ask your child to continue it for three turns and explain which part repeats."},
  {department:"maths",skill:"Missing quantity",prompt:"Place 5 counters, hide some under a cup and leave 2 visible. Ask how many are hidden and how they know."},
  {department:"reading",skill:"Inference and evidence",prompt:"Tell a short story: the ground was wet and Tola's umbrella was dripping. Ask what may have happened and which clues support the answer."},
  {department:"reading",skill:"Story sequencing",prompt:"Describe three familiar actions in mixed order. Ask your child to put them in the order they would happen and explain the first step."}
 ],
 "4-5":[
  {department:"english",skill:"Letter sounds",prompt:"Show 5 familiar letters in mixed order. Ask your child to say each sound."},
  {department:"english",skill:"CVC blending",prompt:"Ask your child to blend and read simple words such as sun, map and sit."},
  {department:"maths",skill:"Counting in twos",prompt:"Ask your child to count aloud in twos from 2 to 20."},
  {department:"maths",skill:"Comparing numbers",prompt:"Show the numbers 6 and 9. Ask which is greater and how your child knows."},
  {department:"reading",skill:"Simple sentences",prompt:"Show a short sentence such as 'The dog is under the table.' Ask what is under the table."},
  {department:"reading",skill:"Prediction",prompt:"Say 'Tola put on her raincoat and carried an umbrella.' Ask what the weather might be like and why."}
 ],
 "5-6":[
  {department:"english",skill:"Digraphs",prompt:"Show sh, ch and th in simple words. Ask your child to identify the sounds."},
  {department:"english",skill:"Blending",prompt:"Ask your child to sound out unfamiliar CVC or familiar digraph words without giving the answer."},
  {department:"maths",skill:"Addition",prompt:"Ask your child to solve 8 + 5 and explain or show how they worked it out."},
  {department:"maths",skill:"Number bonds",prompt:"Ask your child to find the missing number in 7 + __ = 10 and explain how they know."},
  {department:"reading",skill:"Retrieval",prompt:"Read a short 3-sentence passage and ask your child to find a stated detail."},
  {department:"reading",skill:"Inference",prompt:"Say 'Ada came inside with wet shoes and an umbrella.' Ask what may have happened outside and which clues helped."}
 ],
 "6-7":[
  {department:"english",skill:"Long vowel patterns",prompt:"Show cake, cat and cap. Ask which word has the long a sound and what the silent e changes."},
  {department:"english",skill:"Sentence punctuation",prompt:"Ask your child to correct a sentence that needs a capital letter and question mark."},
  {department:"maths",skill:"Place value",prompt:"Build 46 with tens and ones. Ask what the 6 represents and why."},
  {department:"maths",skill:"Two-digit addition",prompt:"Ask your child to solve 24 + 13 using tens and ones, then explain the steps."},
  {department:"reading",skill:"Inference with clues",prompt:"Say: Wet footprints led from the door to the kitchen. Ask what may have happened and which clue supports the answer."},
  {department:"reading",skill:"Main idea",prompt:"Read a short paragraph about bees helping flowers. Ask what the whole paragraph is mostly about."}
 ],
 "7-8":[
  {department:"english",skill:"Pronouns",prompt:"Ask your child to replace “Ada and I” with a pronoun, then replace “the girls” with a pronoun."},
  {department:"english",skill:"Commas in a list",prompt:"Ask your child to write the sentence “I bought rice, beans and yam.” with the correct punctuation."},
  {department:"maths",skill:"Place value",prompt:"Ask your child to explain the value of the 6 in 364 and represent the number in hundreds, tens and ones."},
  {department:"maths",skill:"Multiplication",prompt:"Ask your child to solve 4 groups of 6 using a drawing, objects or a number sentence."},
  {department:"reading",skill:"Inference",prompt:"Read a short unfamiliar passage. Ask what a character might be thinking or feeling and which clues support the answer."},
  {department:"reading",skill:"Cause and effect",prompt:"Say “The plants wilted because nobody watered them.” Ask what happened and what caused it."}
 ]};
const freshExamples={
 "2-3":{
  english:[{skill:"Beginning sounds",prompt:"Say the sound /m/. Ask your child which word begins with /m/: moon, sun or cup."},{skill:"Letter recognition",prompt:"Show the letters B, S and T in mixed order. Ask your child to find S."}],
  maths:[{skill:"Counting objects",prompt:"Put 4 blocks down, add 1 more and ask your child how many there are altogether."},{skill:"Shapes",prompt:"Show a triangle and a circle. Ask which one has three sides."}],
  reading:[{skill:"Naming pictures",prompt:"Show a picture of a bus, a spoon and a banana. Ask your child to find the vehicle and say what it is used for."},{skill:"Book handling",prompt:"Give your child a familiar book and ask them to show the front cover and turn to the next page."}]
 },
 "3-4":{
  english:[{skill:"Rhyme and sound awareness",prompt:"Say cat, hat and sun. Ask which two rhyme and what part sounds the same."},{skill:"Following directions",prompt:"Ask your child to touch their head, clap twice, then explain which action came first."}],
  maths:[{skill:"Pattern reasoning",prompt:"Make a red-blue-blue pattern. Ask your child to continue it for three turns and explain the repeating unit."},{skill:"Missing quantity",prompt:"Show 5 counters, hide some under a cup and leave 2 visible. Ask how many are hidden and how they know."}],
  reading:[{skill:"Inference with familiar clues",prompt:"Say: The ground was wet and Tola's umbrella was dripping. Ask what may have happened and which clues support the answer."},{skill:"Story sequencing",prompt:"Describe three familiar actions in mixed order. Ask your child to put them in order and explain the first step."}]
 },
 "4-5":{
  english:[{skill:"CVC blending",prompt:"Ask your child to blend /d/ /o/ /g/ and say the word."},{skill:"Letter sounds",prompt:"Show the letters f, m and t in mixed order. Ask your child to say each sound."}],
  maths:[{skill:"Counting in twos",prompt:"Continue the pattern: 12, 14, 16, __, 20."},{skill:"Comparing numbers",prompt:"Which is greater, 13 or 9? Ask your child to explain how they know."}],
  reading:[{skill:"Prediction",prompt:"The sky became dark and the wind grew stronger. What might happen next? Which clues helped you decide?"},{skill:"Simple sentences",prompt:"Read: 'The little bird sat inside its nest.' Ask where the bird sat."}]
 },
 "5-6":{
  english:[{skill:"Digraphs",prompt:"Which word begins with /ch/: chair, fish or sun? Ask your child to explain the sound."},{skill:"Blending",prompt:"Ask your child to blend /sh/ /o/ /p/ to make a word."}],
  maths:[{skill:"Number bonds",prompt:"Complete 9 + __ = 15. Ask your child to show how they found the missing number."},{skill:"Addition",prompt:"A child has 8 beads and gets 6 more. How many beads do they have now?"}],
  reading:[{skill:"Inference",prompt:"Tunde put on his boots and picked up an umbrella before leaving. What might the weather be like? Which clues helped?"},{skill:"Retrieval",prompt:"Read a short two-sentence story and ask your child to find one detail stated in it."}]
 },
 "6-7":{
  english:[{skill:"Syllables",prompt:"Say butterfly slowly. Ask your child to clap each syllable and count them."},{skill:"Prefixes",prompt:"Ask what un- changes in the word kind, then use unkind in a sentence."}],
  maths:[{skill:"Arrays",prompt:"Arrange 3 rows of 4 counters. Ask how many there are and how the rows help."},{skill:"Fractions",prompt:"Fold a paper circle into four equal parts. Ask what one part is called."}],
  reading:[{skill:"Cause and effect",prompt:"Say: The plant drooped because its soil was dry. Ask what happened and why."},{skill:"Vocabulary in context",prompt:"Use the sentence The sturdy box did not bend. Ask what sturdy means and which clue helps."}]
 },
 "7-8":{
  english:[{skill:"Pronouns",prompt:"Replace 'the players' in this sentence with a pronoun: 'The players are ready.' "},{skill:"Commas in a list",prompt:"Ask your child to write a list sentence naming three fruits, using commas correctly."}],
  maths:[{skill:"Place value",prompt:"What is the value of 7 in 572? Ask your child to explain its position."},{skill:"Multiplication",prompt:"There are 5 bags with 4 oranges in each. How many oranges are there altogether?"}],
  reading:[{skill:"Cause and effect",prompt:"The lights went out, so Kemi lit a candle. Why did she light the candle?"},{skill:"Inference",prompt:"Musa checked the clock, picked up his bag and hurried outside. What can you infer about what he needed to do?"}]
 }};
async function loadDashboard(){
 status.textContent="Checking your parent account…";
 const {data:{user},error}=await supabase.auth.getUser();
 if(error){
  status.replaceChildren();
  status.textContent="We couldn't verify your login session just now. Your account has not been signed out. Please try again.";
  const retry=document.createElement("button");retry.type="button";retry.className="topic-start";retry.textContent="Try again";retry.addEventListener("click",loadDashboard);
  status.append(" ",retry);return;
 }
 if(!user){status.replaceChildren();status.textContent="You are not currently logged in. Please log in to view your family dashboard.";const a=document.createElement("a");const requestedTool=new URLSearchParams(location.search).get("tool");a.href="account.html"+(["learning-profile","progress-record","understanding-check"].includes(requestedTool)?"?tool="+encodeURIComponent(requestedTool):"");a.className="topic-start";a.textContent="Go to parent login";status.append(" ",a);return;}
 status.hidden=true;content.hidden=false;
 const {data:profile}=await supabase.from("parent_profiles").select("parent_name").eq("id",user.id).maybeSingle();
 document.getElementById("parentGreeting").textContent="Welcome, "+(profile?.parent_name||user.email);
 await loadChildren(user.id);
 await loadBookings(user.id);
 const {data:membership}=await supabase.from("memberships").select("plan_code,status,ends_at").eq("parent_id",user.id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(1).maybeSingle();
 document.getElementById("membershipStatus").textContent=membership?"Active premium access: "+membership.plan_code.replaceAll("_"," ")+" until "+new Date(membership.ends_at).toLocaleDateString():"You are using Smart Start Explorer. Free learning activities remain available.";
 const {data:packs}=await supabase.from("learning_pack_purchases").select("pack_code,purchased_at").eq("parent_id",user.id).eq("status","active").order("purchased_at",{ascending:false});
 const packNames={english_pack:"English & Phonics",maths_pack:"Maths",reading_pack:"Reading"};
 document.getElementById("learningPacksStatus").textContent=packs?.length?"Purchased learning packs: "+packs.map(p=>packNames[p.pack_code]||p.pack_code).join(", "):"No individual learning packs purchased yet.";
}
async function loadChildren(parentId){
 const list=document.getElementById("childrenList");list.replaceChildren();
 const {data:plusMembership}=await supabase.from("memberships").select("id").eq("parent_id",parentId).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).limit(1).maybeSingle();
 const {data,error}=await supabase.from("child_profiles").select("id,nickname,age_band,focus_department,weekly_target").eq("parent_id",parentId).order("created_at");
 if(error){list.textContent="Could not load child profiles. "+error.message;return;}
 const createDetails=document.getElementById("childCreateDetails"),planHint=document.getElementById("childPlanHint"),upgradeLink=document.getElementById("childUpgradeLink");
 const canAddMultiple=!!plusMembership;
 if(createDetails){createDetails.hidden=data.length>0&&!canAddMultiple;createDetails.open=data.length===0;}
 if(planHint){planHint.hidden=!(data.length>0&&!canAddMultiple);planHint.textContent="Smart Start Explorer includes one child profile. Your child's profile is ready. Upgrade to Smart Start Plus to add another child.";}
 if(upgradeLink)upgradeLink.hidden=!(data.length>0&&!canAddMultiple);
 if(!data.length){list.textContent="No child profiles yet. Add your first learner above.";return;}
 const profileTabs=document.createElement("div");profileTabs.className="children-profile-tabs";profileTabs.setAttribute("role","tablist");profileTabs.setAttribute("aria-label","Choose a child profile");
 const profilePanels=document.createElement("div");profilePanels.className="children-profile-panels";list.append(profileTabs,profilePanels);
 for(const [childIndex,child] of data.entries()){
  const card=document.createElement("article");card.className="child-card personalised-child child-profile-panel";card.hidden=childIndex!==0;card.id="childProfilePanel"+childIndex;card.setAttribute("role","tabpanel");
  const tab=document.createElement("button");tab.type="button";tab.className="children-profile-tab"+(childIndex===0?" active":"");tab.textContent=child.nickname;tab.setAttribute("role","tab");tab.setAttribute("aria-controls",card.id);tab.setAttribute("aria-selected",String(childIndex===0));
  tab.addEventListener("click",()=>{[...profileTabs.children].forEach((button,index)=>{const active=index===childIndex;button.classList.toggle("active",active);button.setAttribute("aria-selected",String(active));profilePanels.children[index].hidden=!active;});});
  profileTabs.append(tab);
  const heading=document.createElement("div");heading.className="child-card-heading";
  const title=document.createElement("strong");title.textContent=child.nickname;
  const age=document.createElement("span");age.textContent=child.age_band+" years";heading.append(title,age);if(childIndex>0&&!canAddMultiple){const locked=document.createElement("p");locked.className="child-progress";locked.textContent="This profile is safely saved, but access to additional child profiles requires an active Smart Start Plus membership.";const upgrade=document.createElement("a");upgrade.href="pricing.html";upgrade.className="dashboard-action-link";upgrade.textContent="Renew Smart Start Plus";const lockedBody=document.createElement("div");lockedBody.className="child-profile-body";lockedBody.append(locked,upgrade);card.append(heading,lockedBody);profilePanels.append(card);continue;}
  const focusLabel=document.createElement("label");focusLabel.textContent="Learning focus";
  const focus=document.createElement("select");focus.className="child-setting";
  focusOptions.forEach(([value,label])=>{const opt=document.createElement("option");opt.value=value;opt.textContent=label;focus.append(opt);});focus.value=child.focus_department||"balanced";focusLabel.append(focus);
  const goalLabel=document.createElement("label");goalLabel.textContent="Weekly activity goal";
  const goal=document.createElement("select");goal.className="child-setting";[3,5,7,10].forEach(n=>{const opt=document.createElement("option");opt.value=n;opt.textContent=n+" activities";goal.append(opt);});goal.value=String(child.weekly_target||5);goalLabel.append(goal);
  const editPanel=document.createElement("details");editPanel.className="child-profile-edit";
  const editSummary=document.createElement("summary");editSummary.textContent="Edit child profile";
  const editFields=document.createElement("div");editFields.className="child-edit-fields";
  const save=document.createElement("button");save.type="button";save.className="topic-start";save.textContent="Save child profile";
  const note=document.createElement("small");note.textContent="Choose a learning focus and a realistic weekly activity goal.";
  editFields.append(focusLabel,goalLabel,save,note);editPanel.append(editSummary,editFields);
  const links=document.createElement("div");links.className="child-learning-links";
  const departments=[["english","Practise English →"],["maths","Practise Maths →"],["reading","Practise Reading →"]];
  departments.forEach(([dep,label])=>{const a=document.createElement("a");a.href=dep+".html?age="+encodeURIComponent(child.age_band)+"&child="+encodeURIComponent(child.id);a.textContent=label;links.append(a);});
  const connect=document.createElement("button");connect.type="button";connect.className="topic-start";connect.textContent="Connect a learning device";
  const connectNote=document.createElement("small");connectNote.className="child-progress";connectNote.textContent="Create a one-time code to connect a trusted phone, tablet or computer. The connection stays active for up to 30 days and can be ended here at any time.";
  const childSpaceLink=document.createElement("a");childSpaceLink.href="child-mode.html";childSpaceLink.className="topic-start dashboard-action-link";childSpaceLink.textContent="Open Child Learning Space on another device";
  connect.addEventListener("click",async()=>{connect.disabled=true;connect.textContent="Creating code…";const {data,error}=await supabase.functions.invoke("child-access",{body:{action:"create_pairing",child_id:child.id}});connect.disabled=false;connect.textContent="Create connection code";if(error||!data?.success){connectNote.textContent=data?.error||error?.message||"Could not create a code.";return;}connectNote.replaceChildren();const codeText=document.createElement("span");codeText.textContent="Connection code: "+data.code+" · Expires at "+new Date(data.expires_at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+". Use once within five minutes. Device access lasts up to 30 days; reconnect after expiry. ";const childModeLink=document.createElement("a");childModeLink.href="child-mode.html";childModeLink.textContent="Open Child Learning Space on the other device";childModeLink.target="_blank";childModeLink.rel="noopener noreferrer";connectNote.append(codeText,childModeLink);});
  const devicesButton=document.createElement("button");devicesButton.type="button";devicesButton.className="topic-start";devicesButton.textContent="See connected devices";
  const devicesPanel=document.createElement("div");devicesPanel.className="connected-devices-panel";devicesPanel.hidden=true;
  const devicesStatus=document.createElement("p");devicesStatus.className="privacy-note";devicesPanel.append(devicesStatus);
  devicesButton.addEventListener("click",async()=>{devicesPanel.hidden=!devicesPanel.hidden;if(devicesPanel.hidden)return;devicesStatus.textContent="Loading connected devices…";devicesPanel.querySelectorAll(".connected-device").forEach(el=>el.remove());const {data,error}=await supabase.functions.invoke("child-access",{body:{action:"list_sessions"}});if(error||!data?.success){devicesStatus.textContent=data?.error||error?.message||"Could not load connected devices.";return;}const sessions=(data.sessions||[]).filter(s=>s.child_id===child.id);devicesStatus.textContent=sessions.length?"Active connections for "+child.nickname+":":"No active devices are connected to this child.";sessions.forEach(session=>{const item=document.createElement("article");item.className="connected-device child-card";const info=document.createElement("p");info.textContent="Connected device · Last active "+(session.last_seen_at?new Date(session.last_seen_at).toLocaleString():"not yet recorded")+" · Expires "+new Date(session.expires_at).toLocaleDateString();const actions=document.createElement("div");actions.className="child-learning-links";const view=document.createElement("a");view.href="progress-record.html?child="+encodeURIComponent(child.id);view.textContent="View child progress";view.className="topic-start dashboard-action-link";const stop=document.createElement("button");stop.type="button";stop.className="topic-start";stop.textContent="End connection";stop.addEventListener("click",async()=>{stop.disabled=true;stop.textContent="Ending…";const {data:result,error:stopError}=await supabase.functions.invoke("child-access",{body:{action:"revoke_session",session_id:session.id}});if(stopError||!result?.success){stop.disabled=false;stop.textContent="End connection";devicesStatus.textContent=result?.error||stopError?.message||"Could not end connection.";return;}item.remove();devicesStatus.textContent="Connection ended. The device will need a new code to reconnect.";});actions.append(view,stop);item.append(info,actions);item.classList.add("connected-device");devicesPanel.append(item);});});
  const progress=document.createElement("small");progress.className="child-progress";const {count}=await supabase.from("activity_progress").select("id",{count:"exact",head:true}).eq("child_id",child.id);progress.textContent=(count||0)+" activities completed and saved for this learner.";
  save.addEventListener("click",async()=>{save.disabled=true;save.textContent="Saving…";const {error}=await supabase.from("child_profiles").update({focus_department:focus.value,weekly_target:Number(goal.value)}).eq("id",child.id);save.disabled=false;save.textContent="Save child profile";if(error){note.textContent=error.message;return;}note.textContent="Profile saved.";editPanel.open=false;});
  const profileAssessmentLink=document.createElement("a");profileAssessmentLink.href="learning-profile.html?child="+encodeURIComponent(child.id);profileAssessmentLink.className="topic-start dashboard-action-link";profileAssessmentLink.textContent="Open initial Learning Profile assessment";
  const wayPanel=document.createElement("section");wayPanel.className="onis-way-tools";
  const wayHeading=document.createElement("div");wayHeading.className="way-tools-heading";
  const wayTitle=document.createElement("strong");wayTitle.textContent="THE ONI'S WAY™";
  const wayBadge=document.createElement("span");wayBadge.textContent="YOUR CHILD'S LEARNING TOOLS";
  const wayIntro=document.createElement("p");wayIntro.textContent="Each tool has its own dedicated space. Open only the record you want to view.";
  wayHeading.append(wayTitle,wayBadge);wayPanel.append(wayHeading,wayIntro);
  const toolLinks=document.createElement("div");toolLinks.className="oni-tool-links";
  [["learning-profile.html?child=","The ONI'S Learning Profile","Initial assessment and starting strengths."],["progress-record.html?child=","The ONI'S Progress Record","See learning activity and progress over time."],["understanding-check.html?child=","The ONI'S Understanding Check","Try fresh examples and record real understanding."]].forEach(([url,label,description])=>{const a=document.createElement("a");a.className="oni-tool-link";a.href=url+encodeURIComponent(child.id);const strong=document.createElement("strong");strong.textContent=label;const p=document.createElement("span");p.textContent=description;a.append(strong,p);toolLinks.append(a);});
  wayPanel.append(toolLinks);
  const manage=document.createElement("details");manage.className="child-manage-details";const manageSummary=document.createElement("summary");manageSummary.textContent="Manage profile, devices and progress";manage.append(manageSummary,editPanel,childSpaceLink,devicesButton,devicesPanel,progress,wayPanel,profileAssessmentLink);const profileBody=document.createElement("div");profileBody.className="child-profile-body";profileBody.append(links,connect,connectNote,manage);card.append(heading,profileBody);profilePanels.append(card);
 }
}
document.getElementById("childForm").addEventListener("submit",async e=>{e.preventDefault();const {data:{user}}=await supabase.auth.getUser();if(!user)return;const nickname=document.getElementById("childNickname").value.trim(),age_band=document.getElementById("childAge").value;if(!nickname)return;const [{count},{data:membership}] = await Promise.all([supabase.from("child_profiles").select("id",{count:"exact",head:true}).eq("parent_id",user.id),supabase.from("memberships").select("plan_code").eq("parent_id",user.id).eq("status","active").lte("starts_at",new Date().toISOString()).gt("ends_at",new Date().toISOString()).in("plan_code",["plus_monthly","plus_six_months","plus_yearly"]).order("created_at",{ascending:false}).limit(1).maybeSingle()]);if((count||0)>=1&&!membership){status.hidden=false;status.textContent="Smart Start Explorer includes one child profile. Upgrade to Smart Start Plus to add more children.";return;}const {data:created,error}=await supabase.functions.invoke("child-access",{body:{action:"create_child_profile",nickname,age_band}});if(error||!created?.success){status.hidden=false;status.textContent=created?.error||error?.message||"The child profile could not be created. Please try again.";return;}document.getElementById("childNickname").value="";const createDetails=document.getElementById("childCreateDetails");if(createDetails)createDetails.open=false;status.hidden=true;await loadChildren(user.id);});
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
  const labels={pending:"Awaiting Ms. Oni's approval",awaiting_payment:"Approved · Payment required",confirmed:"Payment Confirmed",declined:"Declined",cancelled:"Cancelled"};
  const status=document.createElement("p");status.className="privacy-note";status.textContent="Status: "+(labels[b.status]||b.status);
  const details=document.createElement("p");details.textContent=b.lesson_mode+" · "+new Date(b.preferred_date+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})+" · "+b.preferred_time+" · "+b.frequency;
  card.append(heading,status,details);
  if(b.status==="awaiting_payment"&&b.tutoring_fee_kobo){
   const fee=document.createElement("p");fee.textContent="Approved lesson fee: ₦"+(Number(b.tutoring_fee_kobo)/100).toLocaleString("en-NG");card.append(fee);
   const info=document.createElement("div");info.style.whiteSpace="pre-line";info.textContent="Loading payment instructions…";card.append(info);
   supabase.from("tutor_bank_details").select("*").maybeSingle().then(({data:bank})=>{
    if(!bank){info.textContent="Payment details could not be loaded. Please email onissmartstart@gmail.com.";return;}
    const ref="ONI-"+b.id.slice(0,8).toUpperCase();
    info.textContent="Bank: "+bank.bank_name+"\nAccount name: "+bank.account_name+"\nAccount number: "+bank.account_number+"\nBooking reference: "+ref+"\n\nPlease transfer the money and email your proof of payment.\n\nAfter sending your payment confirmation, please wait for another email from Mrs Oni. She will confirm your payment and let you know when your Zoom meeting link is available on the website.";
    const mail=document.createElement("a");mail.className="button primary";mail.textContent="Email proof of payment";mail.href="mailto:onissmartstart@gmail.com?subject="+encodeURIComponent("Payment proof "+ref);info.after(mail);
   });
  }
  if(b.status==="confirmed"&&b.payment_status==="paid"){const paid=document.createElement("p");paid.className="privacy-note";paid.textContent=b.zoom_url?"Your payment has been confirmed. Your Zoom meeting link is now available in your parent dashboard.":"Your payment has been confirmed.";card.append(paid);}
  if(b.tutor_response){const response=document.createElement("p");response.textContent="Ms. Oni's response: "+b.tutor_response;card.append(response);}
  if(b.status==="confirmed"&&b.lesson_mode==="Online"&&b.zoom_url){const join=document.createElement("a");join.href=b.zoom_url;join.target="_blank";join.rel="noopener noreferrer";join.className="button primary";join.textContent="Join Zoom lesson";card.append(join);}
  else if(b.status==="confirmed"&&b.lesson_mode==="Online"&&!b.zoom_url){const zoomNote=document.createElement("p");zoomNote.className="privacy-note";zoomNote.textContent="Your payment is confirmed. The Zoom meeting link is being prepared. Please refresh this page shortly.";card.append(zoomNote);}
  list.append(card);
 });
 if(refresh){refresh.disabled=false;refresh.textContent="Refresh booking status";}
}
