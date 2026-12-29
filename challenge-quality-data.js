/* Higher-quality, reasoning-led activities. These are deliberately fewer and richer. */
(function(){
 const banks={
 "2-3":{
  english:["Listening, memory and action","Listen to two instructions: touch your nose, then put the block in the cup. What should happen first?",["Put the block in the cup","Touch your nose","Clap"],1,"The child must remember the order, not just recognise a familiar action."],
  maths:["Counting and comparison","There are 4 blocks. Move 1 away, then add 2. How many blocks are there now?",["4","5","6"],1,"The child tracks a change to a small quantity."],
  reading:["Story understanding","A puppy is wet. It shakes its body and water splashes on the floor. Why is the floor wet?",["The puppy shook water off","Someone painted it","The puppy is sleeping"],0,"The child connects an action with its result."]
 },
 "3-4":{
  english:["Sound awareness and explanation","Which two words begin with the same sound: moon, map, sun? Choose the pair and say the first sound.",["moon and map","moon and sun","map and sun"],0,"Listen for the shared initial phoneme and invite the child to articulate it."],
  maths:["Pattern reasoning","The pattern is red, blue, blue, red, blue, blue. What comes next, and what part repeats?",["Red","Blue","Green"],0,"The child identifies a repeating unit rather than copying the last colour."],
  reading:["Inference from a clue","Tola puts on her rain boots, takes an umbrella and looks at the dark sky. What is she probably expecting? Which clues helped?",["Rain","A birthday party","Hot sunshine"],0,"Ask the child to point to or name the evidence."]
 },
 "4-5":{
  english:["Phoneme manipulation","Say 'smile' without the /s/ sound. Which word remains?",["mile","smell","lime"],0,"This checks sound manipulation, not only first-sound recognition."],
  maths:["Missing-part reasoning","There are 8 counters. 5 are red and the rest are blue. How many are blue? Show or explain how you know.",["2","3","4"],1,"The child finds a missing part of a whole."],
  reading:["Inference and evidence","Mina's lunchbox is still full. She says, 'I was too busy playing to eat.' Why is the lunchbox still full?",["She did not eat her lunch","She forgot her lunchbox at home","Someone took it"],0,"The child links two pieces of information."]
 },
 "5-6":{
  english:["Sentence editing","Which sentence is correct? Explain one change that makes the other sentence incorrect.",["yesterday, we visited aunt ada.","Yesterday, we visited Aunt Ada.","Yesterday we visited aunt ada"],1,"Check capitals at the start, in a name and punctuation at the end."],
  maths:["Two-step number problem","Ayo has 16 beads. He gives 5 to his sister and then finds 3 more. How many beads does he have now? Explain the steps.",["12","14","18"],1,"The child must select and sequence two operations."],
  reading:["Inference with evidence","When the class entered, the floor was wet and several pupils were carrying umbrellas. What probably happened before they arrived? Give two clues.",["It rained","The class had a swimming lesson","Someone washed the windows"],0,"A good response uses both clues, not a guess alone."]
 },
 "7-8":{
  english:["Grammar and sentence reasoning","In 'Although the rain stopped, the match was delayed', identify the main clause and explain what 'although' tells the reader.",["The match was delayed; it signals contrast","The rain stopped; it signals a question","Although the rain; it signals a list"],0,"Tests clause awareness and the meaning created by a conjunction."],
  maths:["Multi-step reasoning","A class has 28 pupils. They form teams of 4. Two teams leave for another activity. How many teams remain? Show the calculation.",["5","6","7"],0,"The child must divide, then subtract."],
  reading:["Inference, evidence and alternative","Bisi read the instructions twice, gathered a ruler and checked each measurement before cutting. What does this suggest about her approach? Which detail best supports your answer?",["She is careful; she checked each measurement","She is in a hurry; she cut immediately","She is confused; she ignored the instructions"],0,"Requires an inference supported by a precise textual clue."]
 }
 };
 const formats={
 "2-3":{english:{type:"order",prompt:"Put the actions in the order you heard them.",items:["Touch your nose","Put the block in the cup"],answer:["Touch your nose","Put the block in the cup"]},maths:{type:"fill",label:"How many blocks now?",inputMode:"numeric",answers:["5"]},reading:{type:"truefalse",prompt:"The puppy shook water off its body. True or false?",answer:true}},
 "3-4":{english:{type:"fill",label:"Type the first sound (letter)",answers:["m","M"]},maths:{type:"fill",label:"What comes next?",answers:["red","Red"]},reading:{type:"multi",prompt:"Select both clues that helped you work out the answer.",choices:["She puts on rain boots","She takes an umbrella","She is holding a toy"],answers:["She puts on rain boots","She takes an umbrella"]}},
 "4-5":{english:{type:"fill",label:"Type the word that remains",answers:["mile"]},maths:{type:"fill",label:"How many blue counters?",inputMode:"numeric",answers:["3"]},reading:{type:"fill",label:"Why is the lunchbox still full?",answers:["she did not eat her lunch","she did not eat","she was too busy playing to eat"]}},
 "5-6":{english:{type:"multi",prompt:"Select the two features that make the sentence correct.",choices:["Capital letter at the beginning","Capital letters in the name","Question mark at the end"],answers:["Capital letter at the beginning","Capital letters in the name"]},maths:{type:"fill",label:"How many beads does Ayo have?",inputMode:"numeric",answers:["14"]},reading:{type:"multi",prompt:"Select the two clues that support your inference.",choices:["The floor was wet","Pupils carried umbrellas","The class entered","The teacher smiled"],answers:["The floor was wet","Pupils carried umbrellas"]}},
 "7-8":{english:{type:"matching",prompt:"Match each clause or word to its role.",choices:["Main clause","Conjunction showing contrast"],pairs:[{left:"the match was delayed",right:"Main clause"},{left:"although",right:"Conjunction showing contrast"}]},maths:{type:"fill",label:"How many teams remain?",inputMode:"numeric",answers:["5"]},reading:{type:"multi",prompt:"Select the two details that best support the inference that Bisi is careful.",choices:["She read the instructions twice","She checked each measurement","She gathered a ruler","She cut the material"],answers:["She read the instructions twice","She checked each measurement"]}}
 };
 Object.keys(banks).forEach(age=>Object.keys(banks[age]).forEach(dept=>{
  const index=window.LIBRARY_DATA[dept][age].length;
  const [title,prompt,choices,answer,feedback]=banks[age][dept];
  window.LIBRARY_DATA[dept][age].push([title,prompt,choices,answer,feedback]);
  window.ACTIVITY_INTERACTIONS=window.ACTIVITY_INTERACTIONS||{};
  window.ACTIVITY_INTERACTIONS[dept+"|"+age+"|"+index]=formats[age][dept];
 }));
})();