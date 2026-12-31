/* Reasoning-led challenge activities: one per subject and age band, shown first in the list.
   Each entry is [title, question, choices, answerIndex, feedback for the child, optional passage].
   Ages 6-7 challenges live in library-band-additions.js: adding them at the front here would
   renumber activities that children have already completed. */
(function(){
 const banks={
 "2-3":{
  english:["Listening, memory and action","Listen to two instructions: touch your nose, then put the block in the cup. What should happen first?",["Put the block in the cup","Touch your nose","Clap"],1,"Yes! You remembered the order. Now try doing both actions."],
  maths:["Counting and adding one","There are 2 blocks. Put 1 more block with them. How many blocks are there now?",["2","3","4"],1,"Two blocks and one more make three. Count them: one, two, three!"],
  reading:["Story understanding","Why is the floor wet?",["The puppy shook water off","Someone painted it","The puppy is sleeping"],0,"The puppy shook, and the water splashed onto the floor.","A puppy is wet. It shakes its body and water splashes on the floor."]
 },
 "3-4":{
  english:["Sound awareness and explanation","Moon, map, sun. Which two words begin with the same sound?",["moon and map","moon and sun","map and sun"],0,"Moon and map both begin with /m/. Say them and feel your lips close."],
  maths:["Pattern reasoning","Red, blue, blue, red, blue, blue, __. Which colour comes next?",["Red","Blue","Green"],0,"The part that repeats is red, blue, blue. Then it starts again with red."],
  reading:["Inference from a clue","What does Tola think is going to happen?",["It will rain","It will be hot and sunny","It is time for bed"],0,"The boots, the umbrella and the dark sky are all clues.","Tola looks at the dark sky. She puts on her rain boots and takes an umbrella."]
 },
 "4-5":{
  english:["Phoneme manipulation","Say 'smile'. Now say it again without the /s/ sound. Which word is left?",["mile","smell","lime"],0,"Take /s/ away from smile and you hear mile."],
  maths:["Missing-part reasoning","There are 8 counters. 5 are red and the rest are blue. How many are blue?",["2","3","4"],1,"5 and 3 make 8, so 3 counters are blue."],
  reading:["Inference and evidence","Why is the lunchbox still full?",["Mina did not eat her lunch","Mina forgot her lunchbox at home","Someone gave Mina more food"],0,"Mina says she was too busy playing to eat. That is the clue.","Mina's lunchbox is still full. She says, 'I was too busy playing to eat.'"]
 },
 "5-6":{
  english:["Sentence editing","Which sentence is written correctly?",["yesterday, we visited aunt ada.","Yesterday, we visited Aunt Ada.","Yesterday, we visited aunt ada"],1,"It starts with a capital letter, the name Aunt Ada has capital letters, and it ends with a full stop."],
  maths:["Two-step number problem","Ayo has 16 beads. He gives 5 to his sister and then finds 3 more. How many beads does he have now?",["12","14","18"],1,"16 take away 5 is 11. Then 11 and 3 more is 14."],
  reading:["Inference with evidence","What probably happened before the class arrived?",["It rained","The class had a swimming lesson","Someone washed the windows"],0,"The wet floor and the umbrellas are two clues that it rained.","When the class entered, the floor was wet and several pupils were carrying umbrellas."]
 },
 "7-8":{
  english:["Grammar and sentence reasoning","Read: 'Although the rain stopped, the match was delayed.' Which part is the main clause, and what does 'although' show?",["'The match was delayed'; although shows a contrast","'The rain stopped'; although asks a question","'Although the rain'; although starts a list"],0,"'The match was delayed' makes sense on its own. 'Although' shows a surprise or contrast between the two parts."],
  maths:["Multi-step reasoning","A class has 28 pupils. They form teams of 4. Two teams leave for another activity. How many teams remain?",["5","6","7"],0,"28 ÷ 4 = 7 teams. Then 7 − 2 = 5 teams remain."],
  reading:["Inference, evidence and alternative","What does the passage show about Bisi, and which detail proves it?",["She is careful; she checked each measurement","She is in a hurry; she cut straight away","She is confused; she ignored the instructions"],0,"Reading twice and checking each measurement are things a careful person does.","Bisi read the instructions twice, gathered a ruler and checked each measurement before cutting."]
 }
 };
 Object.keys(banks).forEach(age=>Object.keys(banks[age]).forEach(dept=>window.LIBRARY_DATA[dept][age].unshift(banks[age][dept])));
})();
