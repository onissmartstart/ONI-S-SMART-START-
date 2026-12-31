/* Every way a child can answer, shared by the free activities and Smart Start Plus:
   matching, sorting, putting in order, choosing more than one, true or false, typing, and theory (explaining in your own words).
   AnswerFormats.render(format,host,on) draws one question. "on" has right(message,{again}), wrong(node) and say(message). */
(function(){
const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const mix=list=>{const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const button=(text,run,cls="")=>{const b=make("button",("option-button "+cls).trim(),text);b.type="button";b.addEventListener("click",()=>run(b));return b;};
/* Small typing differences should never make a right answer wrong. */
const tidy=value=>{const text=String(value).trim().toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g," ").replace(/[.!?]+$/,"");return /^₦?[\d\s,]+$/.test(text)?text.replace(/[₦\s,]/g,""):text;};
let count=0;
/* One row to answer: the item, then every choice as a button, so nothing is hidden in a drop-down list. */
function pickRow(kind,item,choices){
 const row=make("fieldset",kind),name="row-"+(count++),shown=make("span",/^[^\p{L}\p{N}]{1,3}$/u.test(item)?"row-item symbol":"row-item",item),list=make("div","pick-list");
 shown.setAttribute("aria-hidden","true");
 const inputs=choices.map(([value,text])=>{const label=make("label","pick"),input=make("input");input.type="radio";input.name=name;input.value=value;label.append(input,make("span","",text));list.append(label);return input;});
 row.append(make("legend","sr-only",item),shown,list);
 return {row,inputs,get value(){return inputs.find(x=>x.checked)?.value??"";}};
}
function rowsTask(cls,rows,label,missing,isRight,praise,host,on){
 const wrap=make("div",cls);wrap.append(...rows.map(r=>r.row),button(label,()=>{if(rows.some(r=>r.value===""))return on.say(missing);isRight()?on.right(praise):on.wrong();},"check-answer"));host.append(wrap);
}
const draw={
 matching(f,host,on){
  const choices=mix(f.choices||f.pairs.map(p=>p.right)).map(c=>[c,c]),rows=f.pairs.map(p=>pickRow("matching-row",p.left,choices));
  rowsTask("matching-task",rows,"Check matches","Choose a match for every item first.",()=>rows.every((r,i)=>r.value===f.pairs[i].right),"All the matches are correct. Great work!",host,on);
 },
 sort(f,host,on){
  const items=mix(f.items),groups=f.categories.map(c=>[c,c]),rows=items.map(x=>pickRow("sort-row",x.label,groups));
  rowsTask("sort-task",rows,"Check groups","Choose a group for every item first.",()=>rows.every((r,i)=>r.value===items[i].answer),"Everything is in the right group!",host,on);
 },
 order(f,host,on){
  let items=mix(f.items);if(items.every((x,i)=>x===f.answer[i]))items=[...items.slice(1),items[0]];
  const places=items.map((_,n)=>[String(n),String(n+1)]),rows=items.map(text=>pickRow("order-row",text,places));
  // Each place holds one item, so choosing a taken number moves it here.
  rows.forEach(r=>r.inputs.forEach((input,n)=>input.addEventListener("change",()=>rows.forEach(other=>{if(other!==r)other.inputs[n].checked=false;}))));
  rowsTask("order-task",rows,"Check order","Choose a place for every item first.",()=>rows.every((r,i)=>f.answer[Number(r.value)]===items[i]),"That's the right order. Great thinking!",host,on);
 },
 truefalse(f,host,on){
  const wrap=make("div","task-choice-row"),labels=f.labels||["True","False"];
  labels.forEach((text,i)=>wrap.append(button(text,b=>{if(f.answer!==(i===0))return on.wrong(b);b.classList.add("right");on.right();})));host.append(wrap);
 },
 multi(f,host,on){
  const wrap=make("div","multi-task"),inputs=mix(f.choices).map(choice=>{const label=make("label","multi-option"),input=make("input");input.type="checkbox";input.value=choice;label.append(input,make("span","",choice));wrap.append(label);return input;});
  wrap.append(button("Check selected answers",()=>{
   const chosen=inputs.filter(x=>x.checked);if(!chosen.length)return on.say("Tap every answer you think is right first.");
   if(chosen.length!==f.answers.length||!chosen.every(x=>f.answers.includes(x.value)))return on.wrong();
   chosen.forEach(x=>x.parentElement.classList.add("right"));on.right("You selected all the correct answers. Well done!");
  },"check-answer"));host.append(wrap);
 },
 fill(f,host,on){
  const wrap=make("div","typed-answer"),id="answer-"+(count++),label=make("label","",f.label||"Type your answer"),input=make("input"),accepted=(f.answers||[]).map(tidy);
  label.htmlFor=id;input.id=id;input.type="text";input.inputMode=f.inputMode||"text";input.autocomplete="off";input.autocapitalize="off";input.spellcheck=false;input.placeholder=f.placeholder||"Your answer";
  const submit=()=>{const value=tidy(input.value);if(!value){on.say("Type an answer first, then check it.");input.focus();return;}accepted.includes(value)?on.right():on.wrong();};
  input.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});wrap.append(label,input,button("Check answer",submit,"check-answer"));host.append(wrap);
 },
 /* Theory: explain first, then compare with a good answer and add what is missing. Little ones say it to a grown-up instead of writing. */
 theory(f,host,on){
  const wrap=make("div","theory-task"),id="theory-"+(count++),talk=!!f.talk,points=f.points||[];let box=null;
  if(talk)wrap.append(make("p","task-guidance","Say your answer aloud to a grown-up. Then look at a good answer together."));
  else{const label=make("label","","Write your answer in your own words");label.htmlFor=id;box=make("textarea");box.id=id;box.rows=4;box.maxLength=600;box.placeholder="I think… because…";wrap.append(label,box);}
  const open=button(talk?"I said my answer":"Compare with a good answer",()=>{
   if(box&&(box.value.trim().match(/\S+/g)||[]).length<3){on.say("Write a little more first, so you have something to compare.");box.focus();return;}
   open.remove();on.say("");
   const model=make("section","model-answer"),ticks=points.map(point=>{const label=make("label","multi-option"),input=make("input");input.type="checkbox";label.append(input,make("span","",point));return {label,input};});
   model.append(make("strong","","A good answer"),make("p","",f.answer));
   if(ticks.length)model.append(make("strong","",talk?"Did you say…":"Tick what your answer says"),...ticks.map(t=>t.label));
   let asked=false;
   model.append(button(talk?"Finish":"I've checked my answer",()=>{
    const missing=ticks.some(t=>!t.input.checked);
    if(missing&&!asked){asked=true;on.say(talk?"Good start. Say the missing part together, then tick it.":"Good start. Add the missing part to your answer, then tick it.");return;}
    if(box)box.readOnly=true;on.right("You explained it in your own words. That's how we really understand!",{again:asked});
   },"check-answer"));
   wrap.append(model);model.scrollIntoView({behavior:"smooth",block:"nearest"});
  },"check-answer");
  wrap.append(open);host.append(wrap);
 }
};
/* What to read aloud for a child who can't read the choices yet. */
function spoken(f){
 const list={matching:()=>[...f.pairs.map(p=>p.left),"Choose from:",...(f.choices||f.pairs.map(p=>p.right))],sort:()=>["The groups are:",...f.categories,"Sort these:",...f.items.map(x=>x.label)],order:()=>[...f.items].sort(),truefalse:()=>f.labels||["True","or false?"],multi:()=>f.choices}[f.type];
 return list?list().join(". "):"";
}
window.AnswerFormats={mix,spoken,types:Object.keys(draw),render(format,host,on){draw[format.type](format,host,on);}};
})();
