// Checks the free question bank. Run from the project folder: node tools/check-questions.mjs
// It proves the data is consistent (every question answerable as shown). It can't judge whether
// an answer is factually right, so a person should still read new questions.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
const DATA=["library-data.js","library-extra-data.js","reading-passages.js","challenge-quality-data.js","library-band-additions.js"];
const ages=["2-3","3-4","4-5","5-6","6-7","7-8"],departments=["english","maths","reading"];
const problems=[],fail=message=>problems.push(message);

const context={};context.window=context;vm.createContext(context);
for(const file of [...DATA,"activity-interactions.js"])vm.runInContext(read(file),context,{filename:file});
const bank=context.LIBRARY_DATA,formats=context.ACTIVITY_INTERACTIONS;

const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
const unique=list=>new Set(list.map(x=>String(x).trim())).size===list.length;
let total=0;const counts={};
for(const department of departments)for(const age of ages){
 const list=bank[department]?.[age]||[],where=`${department} ${age}`,seen=new Set();
 total+=list.length;(counts[department]??={})[age]=list.length;
 if(list.length<10)fail(`${where}: only ${list.length} activities`);
 list.forEach((item,index)=>{
  const [title,question,choices,answer,feedback,passage]=item,at=`${where} #${index+1} "${question}"`;
  if(!title||!question)fail(`${at}: missing title or question`);
  if(!Array.isArray(choices)||choices.length<2)fail(`${at}: needs at least two choices`);
  else{
   if(!Number.isInteger(answer)||!choices[answer])fail(`${at}: the answer number doesn't match a choice`);
   if(!unique(choices))fail(`${at}: repeated choices`);
  }
  const key=question+"|"+(passage||"");
  if(seen.has(key))fail(`${at}: the same question appears twice`);seen.add(key);
  if(!passage&&/\bpassage\b|\bparagraph above\b/i.test(question))fail(`${at}: mentions a passage but none is shown`);
  if(/look at (the|a) picture/i.test(question))fail(`${at}: asks about a picture but none is shown`);
  if(title.startsWith("Reading comprehension")&&!passage)fail(`${at}: comprehension question without its passage`);
 });
}
for(const [key,format] of Object.entries(formats)){
 const [department,age,...rest]=key.split("|"),question=rest.join("|");
 const matches=(bank[department]?.[age]||[]).filter(item=>item[1]===question);
 if(matches.length!==1){fail(`Format "${key}": matches ${matches.length} questions, should be exactly 1`);continue;}
 const item=matches[0],correct=String(item[2][item[3]]).toLowerCase();
 if(format.type==="fill"){
  if(!format.answers?.length)fail(`Format "${key}": no accepted answers`);
  if(!format.prompt&&!format.answers.map(x=>String(x).toLowerCase()).includes(correct))fail(`Format "${key}": accepts ${format.answers} but the question's answer is ${correct}`);
 }else if(format.type==="blend"){
  if(format.sounds.join("").toLowerCase()!==correct)fail(`Format "${key}": sounds spell ${format.sounds.join("")} but the answer is ${correct}`);
 }else if(format.type==="matching"){
  if(!format.pairs.every(pair=>format.choices.includes(pair.right)))fail(`Format "${key}": a match isn't in the choices`);
 }else if(format.type==="multi"){
  if(!format.answers.every(x=>format.choices.includes(x))||format.answers.length>=format.choices.length)fail(`Format "${key}": check the answers against the choices`);
 }else if(format.type==="order"){
  if(!same(format.items,format.answer)||!unique(format.items))fail(`Format "${key}": the items and the order don't match`);
 }else if(format.type==="sort"){
  if(!format.items.every(x=>format.categories.includes(x.answer)))fail(`Format "${key}": an item has no matching group`);
 }else if(format.type==="truefalse"){
  if(typeof format.answer!=="boolean")fail(`Format "${key}": needs true or false`);
 }else fail(`Format "${key}": unknown type ${format.type}`);
 if(format.type!=="fill"&&format.type!=="blend"&&!format.prompt)fail(`Format "${key}": needs its own prompt`);
}
// Activity links are numbered, so each subject page must build its list exactly like activity.html.
const scripts=page=>[...read(page).matchAll(/<script[^>]*src="([^"?]+)/g)].map(m=>m[1]).filter(name=>DATA.includes(name));
if(JSON.stringify(scripts("activity.html"))!==JSON.stringify(DATA))fail(`activity.html loads ${scripts("activity.html")}, expected ${DATA}`);
for(const page of ["english.html","maths.html","reading.html"])if(JSON.stringify(scripts(page))!==JSON.stringify(DATA))fail(`${page} loads its question files differently from activity.html, so its links would open the wrong activity`);

for(const department of departments)console.log(department.padEnd(8),ages.map(age=>`${age}: ${counts[department][age]}`).join("   "));
console.log(`Total ${total} activities, ${Object.keys(formats).length} special formats`);
if(problems.length){console.error(`\n${problems.length} problem(s):\n- `+problems.join("\n- "));process.exit(1);}
console.log("All checks passed.");
