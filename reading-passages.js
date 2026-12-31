/* Short, age-banded reading passages and comprehension questions. */
(function(){
 const add=(age,passages)=>passages.forEach(p=>p.questions.forEach(q=>window.LIBRARY_DATA.reading[age].push([
  "Reading comprehension: "+p.title,q[0],q[1],q[2],q[3],p.text
 ])));
 add("2-3",[
  {title:"Mimi's Red Ball",text:"Mimi has a red ball. She rolls it to Dad. Dad rolls it back. Mimi laughs.",questions:[
   ["What colour is Mimi's ball?",["Red","Blue","Green"],0,"You found the colour in the story."],
   ["Who does Mimi roll the ball to?",["Dad","Mum","A cat"],0,"Dad is the person in the story."],
   ["What does Dad do?",["Rolls the ball back","Hides the ball","Pops the ball"],0,"Dad rolls it back to Mimi."],
   ["How does Mimi feel?",["Happy","Angry","Sleepy"],0,"She laughs, so she seems happy."]
  ]},
  {title:"The Little Duck",text:"A little duck is by the pond. It sees a fish. The duck swims on the water.",questions:[
   ["Where is the duck?",["By the pond","In a tree","In a shop"],0,"The story says the duck is by the pond."],
   ["What does the duck see?",["A fish","A dog","A bus"],0,"Look for the animal it sees."],
   ["What does the duck do?",["Swims","Flies to the moon","Drives"],0,"The duck swims on the water."],
   ["Which animal is in the story?",["Duck","Lion","Horse"],0,"The duck is the main character."]
  ]},
  {title:"Ben's Snack",text:"Ben is hungry. He washes his hands. Then he eats a banana and drinks water.",questions:[
   ["How does Ben feel at first?",["Hungry","Cold","Sleepy"],0,"The first sentence tells you."],
   ["What does Ben wash?",["His hands","His shoes","A cup"],0,"He washes his hands before eating."],
   ["What fruit does Ben eat?",["Banana","Orange","Pear"],0,"The snack is a banana."],
   ["What does Ben drink?",["Water","Paint","Milkshake"],0,"The story says he drinks water."]
  ]}
 ]);
 add("3-4",[
  {title:"Tomi's Yellow Cup",text:"Tomi has a yellow cup. He fills it with water. He takes a small drink and puts the cup on the table.",questions:[
   ["What colour is Tomi's cup?",["Yellow","Blue","Red"],0,"The story says the cup is yellow."],
   ["What does Tomi put in the cup?",["Water","Sand","Juice"],0,"He fills it with water."],
   ["Where does he put the cup?",["On the table","Under the bed","In a shoe"],0,"The last sentence tells us."]
  ]},
  {title:"The Windy Day",text:"A strong wind blows. Sade holds her hat. A leaf spins across the path. Sade watches it dance.",questions:[
   ["What does Sade hold?",["Her hat","A ball","A book"],0,"She holds her hat in the wind."],
   ["What moves across the path?",["A leaf","A cup","A shoe"],0,"The leaf spins across the path."],
   ["What makes the leaf move?",["The wind","A fish","A train"],0,"The wind is the clue."]
  ]}
 ]);
 add("4-5",[
  {title:"A Rainy Walk",text:"Ada put on her yellow raincoat and boots. She and Mum walked to the gate. They saw a tiny snail on a wet leaf. Ada watched it move slowly.",questions:[
   ["What colour was Ada's raincoat?",["Yellow","Purple","Black"],0,"The passage describes it as yellow."],
   ["Who walked with Ada?",["Mum","Her teacher","Her brother"],0,"Ada walked with Mum."],
   ["Where was the snail?",["On a wet leaf","In a shoe","Under a table"],0,"It was on a wet leaf."],
   ["How did the snail move?",["Slowly","Very fast","By jumping"],0,"The passage says it moved slowly."]
  ]},
  {title:"The Missing Crayon",text:"Tunde wanted to draw a big house. He could not find his blue crayon. He looked under his book and found it beside his pencil. He finished his picture and showed it to Grandma.",questions:[
   ["What did Tunde want to draw?",["A house","A boat","A tree"],0,"He wanted to draw a big house."],
   ["Which crayon was missing?",["Blue","Red","Green"],0,"The missing crayon was blue."],
   ["Where did he find it?",["Beside his pencil","In the garden","Inside his shoe"],0,"He found it beside his pencil."],
   ["Who did he show the picture to?",["Grandma","The postman","His coach"],0,"He showed Grandma his picture."]
  ]},
  {title:"The Helpful Girl",text:"Zara saw books on the classroom floor. She picked them up and placed them neatly on the shelf. Her teacher thanked her. Zara smiled and returned to her seat.",questions:[
   ["Where were the books?",["On the classroom floor","On the roof","In the kitchen"],0,"The books were on the classroom floor."],
   ["What did Zara do with them?",["Put them on a shelf","Tore them","Took them home"],0,"She placed them neatly on the shelf."],
   ["Who thanked Zara?",["Her teacher","A shopkeeper","Her baby"],0,"Her teacher thanked her."],
   ["What does Zara's action show?",["Helpfulness","Carelessness","Rudeness"],0,"She noticed a problem and helped."]
  ]}
 ]);
 add("5-6",[
  {title:"The School Garden",text:"Class 1 planted beans in a small garden. Each child took turns watering the soil. After some days, green shoots appeared. Their teacher explained that plants need water, air and sunlight to grow.",questions:[
   ["What did the class plant?",["Beans","Mango trees","Grass only"],0,"The children planted beans."],
   ["What appeared after some days?",["Green shoots","Blue stones","New toys"],0,"The shoots were the first signs of growth."],
   ["What did the children take turns doing?",["Watering the soil","Painting the wall","Picking the flowers"],0,"They shared the job of watering."],
   ["Which thing do plants need to grow?",["Sunlight","Plastic","Chocolate"],0,"The teacher mentions sunlight."]
  ]},
  {title:"Kola's New Neighbour",text:"A new family moved into the house next door. Kola noticed a boy carrying a box of books. He introduced himself and offered to help. The boy's name was Femi, and they soon discovered that they both enjoyed football.",questions:[
   ["Who moved into the house next door?",["A new family","Kola's teacher","A football team"],0,"The passage begins with a new family."],
   ["What was the boy carrying?",["A box of books","A basket of fish","A drum"],0,"Kola saw him carrying books."],
   ["What did Kola do when he saw the boy?",["Introduced himself and offered to help","Hid the box","Walked away"],0,"Kola said who he was and offered to help."],
   ["What did both boys enjoy?",["Football","Swimming","Baking"],0,"They discovered a shared interest in football."]
  ]},
  {title:"Why the Bus Stopped",text:"On the way to school, the bus slowed down near the market. A goat had wandered into the road. The driver waited patiently while its owner guided it back to the side. Soon, the journey continued safely.",questions:[
   ["Where did the bus slow down?",["Near the market","At the beach","Inside the school"],0,"The bus slowed near the market."],
   ["Why did the bus stop?",["A goat was in the road","It ran out of music","The driver saw a kite"],0,"The goat had wandered into the road."],
   ["Who guided the goat away?",["Its owner","A passenger's baby","The bus conductor"],0,"The owner guided it to the side."],
   ["Why did the driver wait?",["To keep everyone safe","To buy a toy","To wash the bus"],0,"Waiting allowed the road to become safe."]
  ]}
 ]);
 add("6-7",[
  {title:"The Garden Helper",text:"After the rain, Kemi noticed that the small garden path was muddy. She placed three flat stones across the wet patch so her younger brother could cross without slipping. When the sun came out, the path began to dry. Kemi moved the stones back beside the flower bed.",questions:[
   ["What was wrong with the path?",["It was muddy","It was covered in snow","It was full of toys"],0,"The passage says the path was muddy after the rain."],
   ["Why did Kemi place stones across the wet patch?",["To help her brother cross safely","To hide the flowers","To make the rain fall"],0,"She wanted to stop him from slipping."],
   ["What helped the path begin to dry?",["The sun","More rain","A bucket"],0,"The sun came out and the path began to dry."],
   ["Which word best describes Kemi's action?",["Helpful","Careless","Unkind"],0,"She noticed a problem and made a safe path."]
  ]},
  {title:"The Missing Seed Packet",text:"Mr Ade asked the children to plant beans in small pots. When it was time to begin, Lami could not find the seed packet. She remembered placing it beside the watering can. The packet was not there, but a trail of soil led to the shelf. Lami looked behind the flower pots and found it tucked safely away.",questions:[
   ["What were the children going to plant?",["Beans","Mango trees","Grass"],0,"Mr Ade asked them to plant beans."],
   ["Where did Lami first remember leaving the packet?",["Beside the watering can","Under her chair","Inside her bag"],0,"She remembered putting it beside the watering can."],
   ["Which clue helped Lami decide where to look?",["A trail of soil","A loud bell","A wet book"],0,"The soil trail led towards the shelf."],
   ["Where did she find the packet?",["Behind the flower pots","In the garden gate","Inside a shoe"],0,"She found it tucked behind the pots."]
  ]}
 ]);
 add("7-8",[
  {title:"The Library Challenge",text:"Mrs Bello gave the class a challenge: choose a book, read it carefully and tell a partner three interesting facts. Nneka chose a book about ocean animals. She learnt that an octopus has eight arms and can squeeze through very small spaces. When it was her turn, she explained her facts clearly and listened to her partner too.",questions:[
   ["What challenge did Mrs Bello set?",["Read a book and share three facts","Draw the biggest classroom","Memorise a song"],0,"The task was to read and share three facts."],
   ["What was Nneka's book about?",["Ocean animals","Space travel","Farm tools"],0,"She chose a book about ocean animals."],
   ["How many arms does an octopus have?",["Eight","Six","Ten"],0,"The passage gives this fact directly."],
   ["What good learning habit did Nneka show?",["She listened to her partner","She interrupted everyone","She refused to share"],0,"She shared her ideas and listened too."]
  ]},
  {title:"A Clever Way to Save Water",text:"Chidi noticed that the tap in the garden was dripping. Instead of ignoring it, he told his aunt. She fixed the tap and placed a bucket underneath while testing it. Chidi suggested using the collected water on the flowers. His aunt agreed, and they talked about other ways to avoid wasting water.",questions:[
   ["What problem did Chidi notice?",["A dripping tap","A broken window","A dry book"],0,"He noticed water dripping from the tap."],
   ["What did Chidi do first?",["Told his aunt","Bought a new bucket","Watered the road"],0,"He reported the problem to his aunt."],
   ["Why did they put a bucket under the tap?",["To collect water while testing it","To catch leaves","To store toys"],0,"The bucket collected the water."],
   ["What is the main lesson of the passage?",["Avoid wasting water","Never grow flowers","Leave taps running"],0,"The characters find a way to save water."]
  ]},
  {title:"The Team That Kept Trying",text:"The school relay team dropped the baton during practice. Some runners felt disappointed, but their coach reminded them that practice was for learning. They slowed down, worked on passing the baton carefully and tried again. By the end of the week, their teamwork had improved.",questions:[
   ["What went wrong during practice?",["The baton was dropped","The track disappeared","The team lost its shoes"],0,"The team dropped the baton."],
   ["What did the coach remind them?",["Practice is for learning","They should stop trying","Winning is the only thing that matters"],0,"The coach encouraged learning through practice."],
   ["What did the team work on?",["Passing the baton","Painting the track","Changing the weather"],0,"They practised passing the baton carefully."],
   ["Which word best describes the team at the end?",["Improving","Giving up","Uninterested"],0,"Their teamwork had improved."]
  ]}
 ]);
})();