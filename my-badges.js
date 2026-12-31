(function(){
const SS=window.SmartStart,status=document.getElementById("badgeStatus"),grid=document.getElementById("badgeGrid");
const {el}=SS;
/* The whole shelf, so a child can see what they've won and what comes next. */
const shelf={first_steps:["🚀","First Steps","Finish 1 activity"],practice_star:["⭐","Practice Star","Finish 5 activities"],curious_learner:["🔎","Curious Learner","Finish 10 activities"],all_round_learner:["🌈","All-Round Learner","Try all 3 subjects"]};
const medal=(icon,title,earned,line)=>el("article",{class:"achievement"+(earned?"":" to-come")},el("span",{class:"achievement-icon","aria-hidden":"true"},el("span",{text:icon})),el("strong",{text:title}),line);
async function load(){
 if(!SS.childToken()){status.textContent="This device isn't connected yet. Go back to your learning space and ask a parent to connect it.";return;}
 try{
  const [session,data]=await Promise.all(["validate","badges"].map(action=>SS.call("child",{action},{as:"child",retry:true})));
  document.getElementById("badgeHeading").textContent=session.child?.nickname?session.child.nickname+"'s badges":"My badges";
  const badges=data.badges||[],earned=new Set(badges.map(b=>b.badge_code)),date=b=>new Date(b.awarded_at).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  status.textContent=badges.length?"You've won "+badges.length+(badges.length===1?" badge":" badges")+". Well done!":"Finish an activity to win your first one!";
  grid.replaceChildren(
   ...badges.map(b=>medal(shelf[b.badge_code]?.[0]||"🏅",b.title,true,b.awarded_at?el("time",{text:date(b)}):"")),
   ...Object.entries(shelf).filter(([code])=>!earned.has(code)).map(([,[icon,title,how]])=>medal(icon,title,false,el("p",{text:how}))));
 }catch(error){status.textContent=error.message||"We couldn't load your badges. Please refresh and try again.";}
}
load();
})();
