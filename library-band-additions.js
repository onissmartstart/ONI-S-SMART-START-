/* Extra activities that bring ages 3-4 and 6-7 up to the same range as the other bands.
   Always add new questions to the END of a list. Saved progress is stored by activity number,
   so inserting or reordering would move children's completed ticks to different questions. */
(function(){
const add=(department,age,items)=>window.LIBRARY_DATA[department][age].push(...items);
const story=(age,title,text,questions)=>add("reading",age,questions.map(q=>["Reading comprehension: "+title,q[0],q[1],q[2],q[3],text]));

add("english","3-4",[
["Beginning sounds","Which word starts with /s/?",["Sock","Milk","Dog"],0,"Sssock! Sock starts with /s/."],
["Blending sounds","Say the sounds slowly: b, u, s. Which word do they make?",["Bus","Bat","Sun"],0,"Slide the sounds together and you hear bus."],
["Rhyming words","Which word rhymes with bee?",["Tree","Cup","Sock"],0,"Bee and tree end with the same sound."],
["Vocabulary","What is the opposite of big?",["Small","Round","Red"],0,"An elephant is big. An ant is small."],
["Listening comprehension","Listen: 'The cat ran under the bed.' Where did the cat go?",["Under the bed","On the roof","Into the car"],0,"The sentence says the cat ran under the bed."],
["Listening and speaking","Sade asks for some water and Mum gives it to her. What can Sade say?",["Thank you","Good night","Go away"],0,"We say thank you when someone helps us."]
]);
add("maths","3-4",[
["Counting real objects","Count the balls: ⚽ ⚽ ⚽ ⚽ ⚽. How many are there?",["3","4","5"],2,"Touch each ball once as you count. The last number is 5."],
["One less","There are 3 bananas. You eat 1. How many are left?",["1","2","3"],1,"Three bananas take away one leaves two."],
["Number order","Which number is missing? 1, 2, __, 4",["3","5","6"],0,"Count on: one, two, three, four."],
["Shape recognition","Which shape does a coin look like?",["Circle","Square","Triangle"],0,"A coin is round, just like a circle."],
["Everyday measurement","Which animal is the tallest?",["Giraffe","Cat","Chicken"],0,"A giraffe has long legs and a very long neck."],
["Sorting","Which one does not belong with the others?",["Spoon","Shoe","Plate"],1,"We use a spoon and a plate for eating. A shoe goes on a foot."]
]);
add("reading","3-4",[
["Story order","You get dressed. Then you go to school. What happens last?",["You go to school","You get dressed","You go to bed"],0,"First you get dressed, then you go to school."]
]);
story("3-4","Zara's Kite","Zara has a red kite. The wind lifts it up, up, up. The kite gets stuck in a tree. Uncle Ben brings it down with a long stick. Zara gives him a big hug.",[
["What does Zara have?",["A kite","A ball","A drum"],0,"The first sentence tells us she has a red kite."],
["Where does the kite get stuck?",["In a tree","On a bus","Under a bed"],0,"The kite gets stuck in a tree."],
["Who helps Zara?",["Uncle Ben","Grandma","A bird"],0,"Uncle Ben brings the kite down."],
["Why does Zara hug Uncle Ben?",["He got her kite back","He gave her some cake","She is cold"],0,"She is happy because he helped her."]
]);

add("english","6-7",[
["Vowel teams","Which word has the same 'oa' sound as boat?",["coat","boot","bat"],0,"Boat and coat both have the long o sound spelled oa."],
["Spelling","Choose the correct spelling: 'My friend ___ hello.'",["sed","said","sayed"],1,"Said is a tricky word. The letters 'ai' make an /e/ sound here."],
["Spelling plurals","There is one box. Now there are two ___.",["boxs","boxes","boxies"],1,"Words that end in x add -es: box, boxes."],
["Adjectives","Which word describes the parrot: 'The noisy parrot woke me.'",["noisy","woke","me"],0,"Noisy tells us what the parrot is like, so it is an adjective."],
["Verbs","Choose the correct word: 'She ___ to school every day.'",["walk","walks","walking"],1,"We say I walk, but she walks."],
["Conjunctions","Choose the best joining word: 'Would you like rice ___ yam?'",["or","because","but"],0,"Or gives a choice between two things."],
["Commas in a list","Which sentence uses the comma correctly?",["We saw a lion, a zebra and a giraffe.","We saw, a lion a zebra and a giraffe.","We saw a lion a zebra and, a giraffe."],0,"The comma separates the things in the list."],
["Vocabulary: word endings","Which word means 'without fear'?",["fearless","fearful","fearing"],0,"The ending -less means without."],
["Sentence building","Which one is a complete sentence?",["Under the old bridge.","The frog jumped into the pond.","Green and very slippery."],1,"It tells us who (the frog) and what happened (jumped into the pond)."],
["Sentence reasoning","Read: 'Femi wore his jacket because the morning was cold.' Which part tells us why?",["because the morning was cold","Femi wore","his jacket"],0,"The word because introduces the reason."]
]);
add("maths","6-7",[
["Skip counting","Count in fives: 5, 10, 15, __.",["18","20","25"],1,"Add 5 each time. 15 and 5 more is 20."],
["Comparing numbers","Which number is the greatest?",["67","76","70"],1,"Look at the tens, then the ones. 76 has 7 tens and 6 ones."],
["Number bonds","Complete: 12 + __ = 20.",["7","8","9"],1,"Count on from 12 to 20. That is 8 more."],
["Addition","36 + 27 = ?",["53","63","64"],1,"6 + 7 = 13, and 30 + 20 = 50. Altogether that is 63."],
["Division","Share 15 oranges equally among 3 children. How many does each child get?",["4","5","6"],1,"3 groups of 5 make 15."],
["Money","A pencil costs ₦30 and a rubber costs ₦20. How much do they cost together?",["₦40","₦50","₦60"],1,"₦30 and ₦20 make ₦50."],
["Odd and even","Which number is even?",["13","18","21"],1,"18 can be split into two equal groups of 9."],
["Fractions","What is half of 12?",["4","6","8"],1,"6 and 6 make 12, so half of 12 is 6."],
["Time","What time is half past seven?",["7:15","7:30","8:30"],1,"Half past means 30 minutes after the hour."],
["3D shapes","Which solid shape is round all over, like a ball?",["Sphere","Cube","Cone"],0,"A sphere is round all over and has no flat faces."],
["Data handling","A chart shows 9 white cars and 4 blue cars. How many more white cars are there?",["4","5","13"],1,"9 − 4 = 5, so there are 5 more white cars."],
["Two-step word problem","There are 24 pupils on a bus. 9 get off, then 6 get on. How many are on the bus now?",["9","21","27"],1,"24 − 9 = 15. Then 15 + 6 = 21."]
]);
add("reading","6-7",[
["Fact and opinion","Which sentence is a fact?",["Mangoes are the best fruit.","A spider has eight legs.","Rainy days are boring."],1,"We can check how many legs a spider has. The others are what somebody thinks."],
["Vocabulary in context","How did Tolu speak?",["Very quietly","Very loudly","Angrily"],0,"To whisper is to speak very quietly. Tolu did not want to wake the baby.","The baby was asleep at last. 'Come and see,' Tolu whispered."]
]);
story("6-7","Grandpa's Radio","Grandpa's old radio had stopped working. Ife wanted to throw it away, but Grandpa shook his head. He opened the back and found that one wire had come loose. Ife held the torch while he fixed it. Suddenly, music filled the room and Grandpa began to dance.",[
["What was wrong with the radio?",["One wire had come loose","It had fallen into water","It had no buttons"],0,"Grandpa opened the back and found the loose wire."],
["How did Ife help?",["Ife held the torch","Ife bought a new radio","Ife found some music"],0,"Ife held the torch so Grandpa could see."],
["How did Grandpa feel at the end?",["Happy","Worried","Bored"],0,"He began to dance, so we can tell he was happy."],
["What could we learn from this story?",["Try to mend things before throwing them away","Old things are never useful","Only grown-ups can help"],0,"The radio worked again because Grandpa tried to mend it."]
]);
story("6-7","The Rain Jar","Class 2 wanted to know how much rain fell each day. They put a clear jar in the field and drew numbered lines on its side. On Monday the water reached line 2. On Tuesday it did not rain, so the water stayed the same. On Wednesday there was a storm and the water rose to line 7.",[
["Why did the class put a jar in the field?",["To measure the rain","To water the grass","To catch insects"],0,"They wanted to know how much rain fell."],
["On which day did it not rain?",["Monday","Tuesday","Wednesday"],1,"The passage says it did not rain on Tuesday."],
["What made the water rise so much on Wednesday?",["A storm","A teacher","A leaking tap"],0,"There was a storm on Wednesday."],
["How many lines did the water rise on Wednesday?",["2","5","7"],1,"It went from line 2 to line 7, and 7 − 2 = 5."]
]);
add("reading","6-7",[
["Inference with evidence","What is Dayo most likely planning?",["A surprise birthday party","A trip to the market","A reading lesson"],0,"The candle, the cake and the hiding are all clues.","Dayo put the last candle on the cake, switched off the lights and told everyone to hide."]
]);
})();
