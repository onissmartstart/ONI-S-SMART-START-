/* Lists the free activities for one subject and age group. Each activity opens on activity.html. */
const SS=window.SmartStart,{el}=SS,$=id=>document.getElementById(id);
const file=location.pathname.toLowerCase(),params=new URLSearchParams(location.search);
const department=file.includes("maths")?"maths":file.includes("reading")?"reading":"english";
const ages=["2-3","3-4","4-5","5-6","6-7","7-8"],child=params.get("child");
let remembered=null;try{remembered=sessionStorage.getItem("smartstart-age");}catch{}
let age=ages.includes(params.get("age"))?params.get("age"):ages.find(a=>a===remembered)||ages[0];
const families={
 english:[["Early writing skills",/pre-writing/i],["Phonics and sounds",/sound|letter|blending|digraph|vowel|rhym|beginning|phoneme|syllable/i],["Vocabulary and communication",/vocabulary|listening|speaking|prefix|context clue|comprehension/i],["Grammar and sentence building",/noun|verb|adjective|adverb|pronoun|conjunction|sentence|word class|grammar|tense|subject and/i],["Spelling and punctuation",/spelling|punctuation|comma|contraction|writing/i]],
 maths:[["Fractions",/fraction/i],["Adding, taking away and sharing",/addition|subtraction|multiplication|division|problem|addend|array|add tens|missing-part|multi-step/i],["Numbers and place value",/count|number|sequence|comparing|compare|bond|place value|tens and|odd|even|one more|one less|more or fewer/i],["Shapes and position",/shape|geometry|perimeter|position/i],["Measurement and everyday maths",/measurement|money|time|data/i],["Patterns and sorting",/pattern|sorting/i]],
 reading:[["Books and early reading",/book|picture|naming|listening|simple sentences/i],["Understanding what you read",/retrieval|detail|main idea|comprehension|fact and opinion|recall|find a clue|summaris/i],["Thinking beyond the text",/inference|predict|cause and effect|motive|purpose/i],["Vocabulary and story skills",/vocabulary|sequencing|story/i]]
};
/* The order groups are shown in. Rules above are checked top to bottom, so specific ones come first. */
const shown={
 english:["Phonics and sounds","Early writing skills","Vocabulary and communication","Grammar and sentence building","Spelling and punctuation"],
 maths:["Numbers and place value","Adding, taking away and sharing","Fractions","Shapes and position","Patterns and sorting","Measurement and everyday maths"],
 reading:["Books and early reading","Understanding what you read","Vocabulary and story skills","Thinking beyond the text"]
};
const familyFor=topic=>families[department].find(([,pattern])=>pattern.test(topic))?.[0]||"More practice";

function render(){
 const topics=window.LIBRARY_DATA[department][age],groups=new Map();
 $("activityCount").textContent=topics.length+" activities for ages "+age.replace("-","–");
 // The number in the link is the activity's place in the list, so grouping never changes saved progress.
 topics.forEach((item,index)=>{const name=familyFor(item[0]);if(!groups.has(name))groups.set(name,[]);groups.get(name).push({item,index});});
 const order=[...shown[department],"More practice"];
 $("topicGrid").replaceChildren(...order.filter(name=>groups.has(name)).map(name=>{
  const items=groups.get(name);
  const list=el("ul",{class:"topic-list"});
  for(const {item,index} of items){
   const link=new URLSearchParams({department,age,activity:index});if(child)link.set("child",child);
   list.append(el("li",{},el("a",{class:"topic-card",href:"activity.html?"+link},el("strong",{text:item[0]}),el("span",{text:item[1]}))));
  }
  return el("section",{class:"topic-family"},el("h2",{text:name}),list);
 }));
 document.querySelectorAll("[data-age]").forEach(button=>{const active=button.dataset.age===age;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});
}
document.querySelectorAll("[data-age]").forEach(button=>button.addEventListener("click",()=>{
 age=button.dataset.age;try{sessionStorage.setItem("smartstart-age",age);}catch{}render();
 const url=new URL(location.href);url.searchParams.set("age",age);history.replaceState({},"",url);
}));
render();

/* The free plan covers a family's first child. Learning for more children needs Plus. */
async function checkPlan(){
 if(!child||SS.isChildDevice(child))return;
 if(!SS.login())return;
 const {children,plus}=await SS.me(true),mine=children.findIndex(c=>c.id===child);
 if(mine>0&&!plus)location.replace("pricing.html?notice=plus-required");
}
checkPlan().catch(error=>console.warn("Couldn't check the family's plan:",error.message));
