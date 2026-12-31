/* Interaction formats for ONI'S Smart Start activities.
   Each format is attached to its question by "subject|age|exact question text", never by position,
   so adding or moving questions can't put a format on the wrong question.
   A prompt replaces the question on screen, so it must make sense on its own.
   Run "node tools/check-questions.mjs" after any change to the questions or these formats. */
window.ACTIVITY_INTERACTIONS={
 /* Ages 2-3 */
 "english|2-3|What is the first sound in the word 'mango'?":{type:"matching",prompt:"Match each first sound to a word that begins with it.",choices:["Mango","Sun","Tap"],pairs:[{left:"/m/",right:"Mango"},{left:"/s/",right:"Sun"},{left:"/t/",right:"Tap"}]},
 "maths|2-3|Which shape has three sides?":{type:"matching",prompt:"Match each shape to its name.",choices:["Circle","Triangle","Square"],pairs:[{left:"○",right:"Circle"},{left:"△",right:"Triangle"},{left:"□",right:"Square"}]},
 "reading|2-3|Which animal says 'moo'?":{type:"truefalse",prompt:"A cow says moo. True or false?",answer:true},

 /* Ages 3-4 */
 "english|3-4|Say the sounds slowly: b, u, s. Which word do they make?":{type:"blend",sounds:["b","u","s"]},
 "reading|3-4|What does Tola think is going to happen?":{type:"multi",prompt:"Tola thinks it will rain. Select the two clues in the story that tell us.",choices:["She puts on her rain boots","She takes an umbrella","She is holding a toy"],answers:["She puts on her rain boots","She takes an umbrella"]},

 /* Ages 4-5 */
 "english|4-5|Blend c-a-t.":{type:"blend",sounds:["c","a","t"]},
 "english|4-5|Blend s-u-n.":{type:"blend",sounds:["s","u","n"]},
 "english|4-5|Which word rhymes with hen?":{type:"matching",prompt:"Match each word to a word that rhymes.",choices:["pen","hat","fun"],pairs:[{left:"hen",right:"pen"},{left:"cat",right:"hat"},{left:"sun",right:"fun"}]},
 "english|4-5|Choose the complete sentence.":{type:"truefalse",prompt:"'The little dog.' is a complete sentence. True or false?",answer:false,feedback:"It names the dog but does not tell us what the dog does."},
 "maths|4-5|There are 8 counters. 5 are red and the rest are blue. How many are blue?":{type:"fill",label:"Number of blue counters",placeholder:"Number",inputMode:"numeric",answers:["3"]},
 "maths|4-5|What comes after 9?":{type:"fill",label:"Type the next number",placeholder:"Next number",inputMode:"numeric",answers:["10"]},
 "maths|4-5|Count in twos: 2, 4, 6, __.":{type:"fill",label:"Type the next number",placeholder:"Next number",inputMode:"numeric",answers:["8"]},
 "maths|4-5|2 oranges and 3 more make…":{type:"multi",prompt:"Select both groups that make 5 altogether.",choices:["2 + 3","1 + 2","4 + 1"],answers:["2 + 3","4 + 1"]},
 "maths|4-5|Which is the smallest number?":{type:"multi",prompt:"Select both numbers that are greater than 5.",choices:["8","3","6"],answers:["8","6"]},
 "reading|4-5|Tola has a blue cup. What colour is it?":{type:"fill",label:"Type the colour from the sentence",placeholder:"Colour",answers:["blue"]},
 "reading|4-5|What comes after the beginning?":{type:"matching",prompt:"Match each part of a story to where it comes.",choices:["The first part","The middle part","The last part"],pairs:[{left:"Beginning",right:"The first part"},{left:"Middle",right:"The middle part"},{left:"Ending",right:"The last part"}]},
 "reading|4-5|What does enormous mean?":{type:"truefalse",prompt:"'Enormous' means very tiny. True or false?",answer:false,feedback:"Enormous means very big, like an elephant."},

 /* Ages 5-6 */
 "english|5-6|Which sentence is written correctly?":{type:"multi",prompt:"Look at this sentence: 'Yesterday, we visited Aunt Ada.' Select the two things it gets right.",choices:["Capital letter at the beginning","Capital letters in the name","Question mark at the end"],answers:["Capital letter at the beginning","Capital letters in the name"]},
 "english|5-6|Blend sh-i-p.":{type:"blend",sounds:["sh","i","p"]},
 "english|5-6|Which mark ends a question?":{type:"truefalse",prompt:"We put a comma at the end of a question. True or false?",answer:false,feedback:"A question ends with a question mark, like this one: Are you ready?"},
 "english|5-6|Which sentence starts correctly?":{type:"order",prompt:"Put the words in order to make a sentence.",items:["is","kind.","My mum"],answer:["My mum","is","kind."]},
 "english|5-6|Which word begins with the /th/ sound?":{type:"matching",prompt:"Match each beginning sound to a word.",choices:["Thumb","Ship","Chip"],pairs:[{left:"/th/",right:"Thumb"},{left:"/sh/",right:"Ship"},{left:"/ch/",right:"Chip"}]},
 "maths|5-6|Ayo has 16 beads. He gives 5 to his sister and then finds 3 more. How many beads does he have now?":{type:"fill",label:"Number of beads",placeholder:"Number",inputMode:"numeric",answers:["14"]},
 "maths|5-6|7 + __ = 10.":{type:"fill",label:"Type the missing number",placeholder:"Missing number",inputMode:"numeric",answers:["3"]},
 "maths|5-6|How many days are in a week?":{type:"order",prompt:"Put these units of time in order, from shortest to longest.",items:["day","hour","minute"],answer:["minute","hour","day"]},
 "maths|5-6|Which unit is best for measuring the length of a pencil?":{type:"sort",prompt:"Sort each unit into what it measures.",categories:["Length","Capacity","Weight"],items:[{label:"Centimetre",answer:"Length"},{label:"Litre",answer:"Capacity"},{label:"Kilogram",answer:"Weight"}]},
 "reading|5-6|What probably happened before the class arrived?":{type:"multi",prompt:"It probably rained before the class arrived. Select the two clues that tell us.",choices:["The floor was wet","Pupils were carrying umbrellas","The teacher smiled"],answers:["The floor was wet","Pupils were carrying umbrellas"]},
 "reading|5-6|First Sade washed the apples. Then she cut them. What did she do first?":{type:"matching",prompt:"First Sade washed the apples. Then she cut them. Match each time word to what she did.",choices:["washed the apples","cut the apples"],pairs:[{left:"First",right:"washed the apples"},{left:"Then",right:"cut the apples"}]},
 "reading|5-6|Ngozi rubbed her hands and wore a thick sweater. How might she feel?":{type:"multi",prompt:"Ngozi rubbed her hands together, wore a thick sweater and carried her lunch box. Select the two clues that suggest she felt cold.",choices:["She rubbed her hands together","She wore a thick sweater","She carried her lunch box"],answers:["She rubbed her hands together","She wore a thick sweater"]},

 /* Ages 6-7 */
 "english|6-7|Choose the past tense of run.":{type:"matching",prompt:"Match each action word to its past tense.",choices:["ran","went","saw"],pairs:[{left:"run",right:"ran"},{left:"go",right:"went"},{left:"see",right:"saw"}]},
 "english|6-7|Which one is a complete sentence?":{type:"order",prompt:"Put the words in order to make a sentence.",items:["into the pond.","jumped","The frog"],answer:["The frog","jumped","into the pond."]},
 "maths|6-7|24 + 13 = ?":{type:"fill",label:"Type the answer",placeholder:"Answer",inputMode:"numeric",answers:["37"]},
 "maths|6-7|Complete the pattern: 3, 6, 9, 12, __.":{type:"fill",label:"Type the next number",placeholder:"Next number",inputMode:"numeric",answers:["15"]},
 "maths|6-7|What time is quarter past four?":{type:"matching",prompt:"Match each time to the digital clock.",choices:["4:15","4:30","3:45"],pairs:[{left:"Quarter past four",right:"4:15"},{left:"Half past four",right:"4:30"},{left:"Quarter to four",right:"3:45"}]},
 "maths|6-7|Which number is even?":{type:"sort",prompt:"Sort each number into the correct group.",categories:["Odd","Even"],items:[{label:"13",answer:"Odd"},{label:"18",answer:"Even"},{label:"21",answer:"Odd"},{label:"30",answer:"Even"}]},
 "reading|6-7|The sturdy box did not bend. What does sturdy mean?":{type:"truefalse",prompt:"The sturdy box did not bend, even when Musa sat on it. 'Sturdy' means weak. True or false?",answer:false,feedback:"The box did not bend, so sturdy means strong."},
 "reading|6-7|First, Nneka washed the fruit. Next, she cut it. What did she do first?":{type:"order",prompt:"First, Nneka washed the fruit. Next, she cut it. Last, she shared it. Put the events in order.",items:["She cut the fruit","She shared the fruit","She washed the fruit"],answer:["She washed the fruit","She cut the fruit","She shared the fruit"]},
 "reading|6-7|What is Dayo most likely planning?":{type:"multi",prompt:"Dayo is planning a surprise birthday party. Select the two clues that tell us.",choices:["Dayo put a candle on a cake","Dayo told everyone to hide","Dayo opened a window"],answers:["Dayo put a candle on a cake","Dayo told everyone to hide"]},

 /* Ages 7-8 */
 "english|7-8|Read: 'Although the rain stopped, the match was delayed.' Which part is the main clause, and what does 'although' show?":{type:"matching",prompt:"Read: 'Although the rain stopped, the match was delayed.' Match each part to its job.",choices:["Main clause","Joining word that shows contrast"],pairs:[{left:"the match was delayed",right:"Main clause"},{left:"although",right:"Joining word that shows contrast"}]},
 "english|7-8|Which pronoun can replace 'Ada and I' in this sentence: 'Ada and I are friends.'":{type:"matching",prompt:"Match each noun phrase to the pronoun that can replace it.",choices:["We","They","It"],pairs:[{left:"Ada and I",right:"We"},{left:"The girls",right:"They"},{left:"The table",right:"It"}]},
 "english|7-8|Choose the best joining word: 'I was tired, ___ I still finished my work.'":{type:"fill",label:"Type the joining word",placeholder:"Joining word",answers:["but","yet"]},
 "english|7-8|Which sentence is punctuated correctly?":{type:"multi",prompt:"Select the two punctuation marks used in this sentence: “I bought rice, beans and yam.”",choices:["Comma","Question mark","Full stop"],answers:["Comma","Full stop"]},
 "english|7-8|Choose the adverb: 'Musa spoke politely.'":{type:"sort",prompt:"Sort each word into the correct word group.",categories:["Adverb","Adjective","Noun"],items:[{label:"politely",answer:"Adverb"},{label:"cheerful",answer:"Adjective"},{label:"village",answer:"Noun"}]},
 "english|7-8|Which is a compound sentence?":{type:"order",prompt:"Put the parts in order to make a compound sentence.",items:["my sister drew.","I read","and"],answer:["I read","and","my sister drew."]},
 "maths|7-8|A class has 28 pupils. They form teams of 4. Two teams leave for another activity. How many teams remain?":{type:"fill",label:"Number of teams",placeholder:"Number",inputMode:"numeric",answers:["5"]},
 "maths|7-8|What is 7 × 4?":{type:"fill",label:"Type the answer",placeholder:"Answer",inputMode:"numeric",answers:["28"]},
 "maths|7-8|Share 24 sweets among 6 children. Each gets…":{type:"fill",label:"Sweets for each child",placeholder:"Answer",inputMode:"numeric",answers:["4"]},
 "maths|7-8|Which number is odd?":{type:"sort",prompt:"Sort each number into the correct group.",categories:["Odd","Even"],items:[{label:"15",answer:"Odd"},{label:"12",answer:"Even"},{label:"18",answer:"Even"},{label:"21",answer:"Odd"}]},
 "reading|7-8|What does the passage show about Bisi, and which detail proves it?":{type:"multi",prompt:"Bisi is careful. Select the two details that best prove it.",choices:["She read the instructions twice","She checked each measurement","She did some cutting"],answers:["She read the instructions twice","She checked each measurement"]},
 "reading|7-8|Tomi watered the plant daily. Soon a new leaf appeared. Which action may have helped it grow?":{type:"truefalse",prompt:"Tomi watered the plant daily. Soon a new leaf appeared. The water may have helped the plant to grow. True or false?",answer:true},
 "reading|7-8|First, Bisi packed her bag. Next, she put on her shoes. What happened second?":{type:"matching",prompt:"First, Bisi packed her bag. Next, she put on her shoes. Match each time word to what happened.",choices:["packed her bag","put on her shoes"],pairs:[{left:"First",right:"packed her bag"},{left:"Next",right:"put on her shoes"}]},
 "reading|7-8|Which is an opinion?":{type:"multi",prompt:"Select the two statements that are facts.",choices:["A week has seven days.","Blue is the prettiest colour.","Water can be frozen."],answers:["A week has seven days.","Water can be frozen."]},

 /* Fresh question formats for the expanded free practice bank */
 "english|2-3|Which two words begin with the same sound: fish, fan, sun?":{type:"multi",prompt:"Select the two words that begin with the same sound.",choices:["fish","fan","sun"],answers:["fish","fan"]},
 "english|3-4|Which word has a different first sound: moon, milk, leaf?":{type:"truefalse",prompt:"Moon and milk begin with the same sound. True or false?",answer:true},
 "english|4-5|Which word is left when you take /s/ away from 'stop'?":{type:"fill",label:"Type the word",placeholder:"Word",answers:["top"]},
 "english|5-6|Which word is the verb in this sentence: 'The puppy chased the ball.'":{type:"matching",prompt:"Match each word to its job in the sentence.",choices:["Naming word","Action word"],pairs:[{left:"puppy",right:"Naming word"},{left:"chased",right:"Action word"}]},
 "english|6-7|Choose the correct word: 'The children ___ playing outside.'":{type:"fill",label:"Type the missing word",placeholder:"Missing word",answers:["are"]},
 "english|7-8|In 'The remarkably bright star shone', which word is the adverb?":{type:"sort",prompt:"Sort each word into its word class.",categories:["Adverb","Adjective","Noun"],items:[{label:"remarkably",answer:"Adverb"},{label:"bright",answer:"Adjective"},{label:"star",answer:"Noun"}]},
 "maths|2-3|There are 5 toy cars. One rolls away. How many can you still see?":{type:"fill",label:"How many cars remain?",placeholder:"Number",inputMode:"numeric",answers:["4"]},
 "maths|3-4|Complete the repeating pattern: red, yellow, red, yellow, __.":{type:"fill",label:"Which colour comes next?",placeholder:"Colour",answers:["red"]},
 "maths|4-5|Count in twos: 4, 6, 8, __.":{type:"fill",label:"Type the next number",placeholder:"Number",inputMode:"numeric",answers:["10"]},
 "maths|5-6|In the number 46, what is the value of the 4?":{type:"truefalse",prompt:"In 46, the digit 4 has a value of 40. True or false?",answer:true},
 "maths|6-7|A pizza is cut into 4 equal pieces. What fraction is one piece?":{type:"matching",prompt:"Match each fraction name to its number.",choices:["1/2","1/3","1/4"],pairs:[{left:"One half",right:"1/2"},{left:"One third",right:"1/3"},{left:"One quarter",right:"1/4"}]},
 "maths|7-8|Thirty-six pencils are shared equally among 4 tables. How many go on each table?":{type:"fill",label:"Pencils on each table",placeholder:"Number",inputMode:"numeric",answers:["9"]},
 "reading|2-3|Which word describes a loud sound?":{type:"truefalse",prompt:"'Bang' can describe a loud, sudden sound. True or false?",answer:true},
 "reading|3-4|Listen: 'First wash your hands. Then eat your food.' What should happen first?":{type:"order",prompt:"Put the two actions in the order you should do them.",items:["Eat your food","Wash your hands"],answer:["Wash your hands","Eat your food"]},
 "reading|4-5|'The tiny ant carried a crumb.' What does tiny mean?":{type:"multi",prompt:"Select the two words that mean something similar to tiny.",choices:["Small","Little","Huge"],answers:["Small","Little"]},
 "reading|5-6|Put these events in the correct order: plant seed, water it, see a sprout.":{type:"order",prompt:"Put the events in the order they happen.",items:["See a sprout","Water the seed","Plant the seed"],answer:["Plant the seed","Water the seed","See a sprout"]},
 "reading|6-7|'Kunle checked the door twice before leaving.' What does this suggest?":{type:"multi",prompt:"Select the two clues that suggest Kunle was being careful.",choices:["He checked the door twice","He checked before leaving","He ran down the road"],answers:["He checked the door twice","He checked before leaving"]},
 "reading|7-8|Which sentence is an opinion?":{type:"truefalse",prompt:"'Rainy days are the best' is an opinion. True or false?",answer:true}

};