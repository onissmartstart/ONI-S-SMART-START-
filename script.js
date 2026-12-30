const activities = {
  english: {
    title: "English & Phonics",
    questions: {
      "2-3": [
        { topic: "Letter sounds", question: "Which word begins with the /b/ sound?", options: ["Ball", "Sun", "Fish"], answer: "Ball", success: "Yes! Ball begins with /b/." },
        { topic: "First sounds", question: "Which word begins with the /m/ sound?", options: ["Moon", "Dog", "Cup"], answer: "Moon", success: "Correct! Moon begins with /m/." },
        { topic: "Letters", question: "Which one is the letter A?", options: ["A", "M", "S"], answer: "A", success: "Well done! You found A." }
      ],
      
      "3-4": [
        { topic: "Rhyming", question: "Which word rhymes with cat?", options: ["hat", "sun", "dog"], answer: "hat", success: "Cat and hat rhyme. Listen to the ending sound." },
        { topic: "First sounds", question: "Which word begins with /s/?", options: ["sock", "moon", "ball"], answer: "sock", success: "Sock begins with /s/." },
        { topic: "Syllables", question: "How many beats can you hear in rabbit?", options: ["1", "2", "3"], answer: "2", success: "Rab-bit has two syllables." }
      ],
"4-5": [
        { topic: "Digraphs", question: "Which word begins with the /sh/ sound?", options: ["Ship", "Sun", "Cat"], answer: "Ship", success: "Correct! Ship begins with /sh/." },
        { topic: "Rhyming", question: "Which word rhymes with 'hen'?", options: ["Pen", "Dog", "Cup"], answer: "Pen", success: "Yes! Hen and pen rhyme." },
        { topic: "Word building", question: "Which word can you make with c-a-t?", options: ["Cat", "Cot", "Cut"], answer: "Cat", success: "Great blending! c-a-t makes cat." }
      ],
      "5-6": [
        { topic: "Rhyming", question: "Choose the word that rhymes with 'cake'.", options: ["Make", "Book", "Fish"], answer: "Make", success: "That's right! Cake and make rhyme." },
        { topic: "Sentence building", question: "Which sentence starts with a capital letter?", options: ["the boy ran.", "The boy ran.", "the Boy ran."], answer: "The boy ran.", success: "Correct. A sentence begins with a capital letter." },
        { topic: "Word classes", question: "Which word is a naming word?", options: ["Jump", "Teacher", "Quickly"], answer: "Teacher", success: "Yes! Teacher names a person." }
      ],
      
      "6-7": [
        { topic: "Long vowels", question: "Which word has the long a sound?", options: ["cake", "cat", "cap"], answer: "cake", success: "The silent e helps the a say its name in cake." },
        { topic: "Prefixes", question: "What does un- mean in the word unhappy?", options: ["Not", "Again", "Before"], answer: "Not", success: "Un- changes happy to not happy." },
        { topic: "Punctuation", question: "Which sentence is punctuated correctly?", options: ["Where is my bag?", "where is my bag.", "Where is my bag."], answer: "Where is my bag?", success: "A question begins with a capital and ends with a question mark." }
      ],
"7-8": [
        { topic: "Adjectives", question: "Which word is an adjective: 'The bright star shines.'?", options: ["bright", "star", "shines"], answer: "bright", success: "Correct! Bright describes the star." },
        { topic: "Punctuation", question: "Which sentence uses the question mark correctly?", options: ["Where are you?", "Where are you.", "Where are you!"], answer: "Where are you?", success: "Exactly. A question ends with a question mark." },
        { topic: "Verbs", question: "Find the verb: 'Mina carefully opened the box.'", options: ["carefully", "opened", "box"], answer: "opened", success: "Well done! Opened tells us the action." }
      ]
    }
  },
  maths: {
    title: "Maths",
    questions: {
      "2-3": [
        { topic: "Counting", question: "How many stars are here? ★ ★ ★", options: ["2", "3", "4"], answer: "3", success: "You counted three stars!" },
        { topic: "Number recognition", question: "Tap the number 2.", options: ["5", "2", "4"], answer: "2", success: "That's number 2!" },
        { topic: "More or fewer", question: "Which group has more?  ★ ★  or  ★ ★ ★ ★", options: ["Two stars", "Four stars"], answer: "Four stars", success: "Correct! Four is more than two." },
        { topic: "Shapes", question: "Which shape is round?", options: ["Circle", "Square", "Triangle"], answer: "Circle", success: "Yes! A circle is round." },
        { topic: "Sorting", question: "Which one is different from the others?", options: ["Apple", "Banana", "Shoe"], answer: "Shoe", success: "Good sorting! A shoe is not a fruit." }
      ],
      
      "3-4": [
        { topic: "Counting", question: "How many apples are here? 🍎 🍎 🍎 🍎", options: ["3", "4", "5"], answer: "4", success: "You counted four apples." },
        { topic: "Comparing", question: "Which group has more: 3 stars or 5 stars?", options: ["3 stars", "5 stars"], answer: "5 stars", success: "Five is more than three." },
        { topic: "Patterns", question: "Complete: red, blue, red, blue, __.", options: ["Red", "Green", "Yellow"], answer: "Red", success: "The red-blue pattern repeats." }
      ],
"4-5": [
        { topic: "Number sequence", question: "What number comes after 6?", options: ["5", "7", "9"], answer: "7", success: "Yes! 7 comes after 6." },
        { topic: "Counting on", question: "Count on: 8, 9, __.", options: ["7", "10", "11"], answer: "10", success: "Correct! 10 comes after 9." },
        { topic: "Addition", question: "You have 2 oranges and get 3 more. How many now?", options: ["4", "5", "6"], answer: "5", success: "Great! 2 + 3 = 5." },
        { topic: "Shapes", question: "How many sides does a triangle have?", options: ["3", "4", "5"], answer: "3", success: "A triangle has three sides." },
        { topic: "Patterns", question: "Complete the pattern: red, blue, red, blue, __.", options: ["Red", "Green", "Yellow"], answer: "Red", success: "You spotted the repeating pattern!" }
      ],
      "5-6": [
        { topic: "Addition", question: "What is 4 + 3?", options: ["6", "7", "8"], answer: "7", success: "Great adding! 4 + 3 = 7." },
        { topic: "Subtraction", question: "What is 9 − 4?", options: ["4", "5", "6"], answer: "5", success: "Correct! 9 take away 4 leaves 5." },
        { topic: "Number bonds", question: "3 + __ = 10. What is the missing number?", options: ["6", "7", "8"], answer: "7", success: "Yes! 3 and 7 make 10." },
        { topic: "Place value", question: "In 24, how many tens are there?", options: ["2", "4", "24"], answer: "2", success: "Correct! 24 has 2 tens and 4 ones." },
        { topic: "Time", question: "How many days are in one week?", options: ["5", "7", "10"], answer: "7", success: "A week has seven days." },
        { topic: "Money", question: "You have ₦10 and spend ₦5. How much is left?", options: ["₦2", "₦5", "₦10"], answer: "₦5", success: "Well done! ₦10 − ₦5 = ₦5." }
      ],
      
      "6-7": [
        { topic: "Place value", question: "What is the value of 6 in 46?", options: ["6", "60", "40"], answer: "6", success: "The 6 is in the ones place." },
        { topic: "Addition", question: "What is 24 + 13?", options: ["27", "37", "47"], answer: "37", success: "24 + 10 = 34, then add 3 more." },
        { topic: "Fractions", question: "One of four equal parts is called…", options: ["A half", "A quarter", "A third"], answer: "A quarter", success: "One of four equal parts is one quarter." }
      ],
"7-8": [
        { topic: "Multiplication", question: "What is 6 × 4?", options: ["20", "24", "28"], answer: "24", success: "Correct! 6 groups of 4 make 24." },
        { topic: "Division", question: "Share 20 sweets equally among 4 children. How many each?", options: ["4", "5", "6"], answer: "5", success: "Exactly! 20 ÷ 4 = 5." },
        { topic: "Fractions", question: "What is half of 18?", options: ["8", "9", "10"], answer: "9", success: "Correct! Half of 18 is 9." },
        { topic: "Place value", question: "What is the value of 6 in 364?", options: ["6", "60", "600"], answer: "60", success: "Yes! The 6 is in the tens column, so its value is 60." },
        { topic: "Word problems", question: "A box holds 8 pencils. How many pencils are in 3 boxes?", options: ["16", "24", "32"], answer: "24", success: "Great reasoning! 8 × 3 = 24." },
        { topic: "Perimeter", question: "A square has sides of 5 cm. What is its perimeter?", options: ["10 cm", "20 cm", "25 cm"], answer: "20 cm", success: "Correct! 5 + 5 + 5 + 5 = 20 cm." },
        { topic: "Time", question: "A lesson starts at 2:00 and lasts 1 hour. When does it end?", options: ["2:30", "3:00", "4:00"], answer: "3:00", success: "That's right! One hour after 2:00 is 3:00." }
      ]
    }
  },
  reading: {
    title: "Reading",
    questions: {
      "2-3": [
        { topic: "Animal sounds", question: "A cat says…", options: ["Meow", "Moo", "Quack"], answer: "Meow", success: "That's right! A cat says meow." },
        { topic: "Listening", question: "Which one can fly?", options: ["Bird", "Fish", "Cow"], answer: "Bird", success: "Yes! A bird can fly." }
      ],
      
      "3-4": [
        { topic: "Story details", question: "Read: The duck is by the pond. Where is the duck?", options: ["By the pond", "In a tree", "In a shop"], answer: "By the pond", success: "The sentence tells us the duck is by the pond." },
        { topic: "Sequence", question: "First wash your hands. Next eat your snack. What happens first?", options: ["Eat the snack", "Wash your hands"], answer: "Wash your hands", success: "Washing hands happens first." },
        { topic: "Inference", question: "The ground is wet and Tola has an umbrella. What may have happened?", options: ["It rained", "It was very dusty", "It snowed indoors"], answer: "It rained", success: "The wet ground and umbrella are clues." }
      ],
"4-5": [
        { topic: "Understanding", question: "Read: 'The dog is big.' Which animal is big?", options: ["Dog", "Bird", "Ant"], answer: "Dog", success: "Well done! The dog is big." },
        { topic: "Details", question: "Read: 'Tola has a blue cup.' What colour is the cup?", options: ["Red", "Blue", "Yellow"], answer: "Blue", success: "Correct! The cup is blue." }
      ],
      "5-6": [
        { topic: "Retrieval", question: "Read: 'Ada has a red bag.' What colour is Ada's bag?", options: ["Blue", "Red", "Green"], answer: "Red", success: "Correct! Ada's bag is red." },
        { topic: "Inference", question: "Read: 'Kemi put on her coat and carried an umbrella.' What might the weather be like?", options: ["Rainy or cold", "Very hot", "Snowing indoors"], answer: "Rainy or cold", success: "Good inference! Her coat and umbrella give us clues." }
      ],
      
      "6-7": [
        { topic: "Inference", question: "Read: Wet footprints led from the door to the kitchen. What may have happened?", options: ["Someone came in with wet shoes", "Someone painted the wall", "A book fell"], answer: "Someone came in with wet shoes", success: "The wet footprints are evidence." },
        { topic: "Cause and effect", question: "The plant drooped because its soil was dry. Why did it droop?", options: ["The soil was dry", "It had a new pot", "It was made of paper"], answer: "The soil was dry", success: "The word because tells us the cause." },
        { topic: "Vocabulary", question: "The sturdy box did not bend. What does sturdy mean?", options: ["Strong", "Tiny", "Wet"], answer: "Strong", success: "The clue is that the box did not bend." }
      ],
"7-8": [
        { topic: "Inference", question: "Read: 'Tomi watered the plant every morning. Soon, a new green leaf appeared.' What helped the plant grow?", options: ["Watering it", "Hiding it", "Painting it"], answer: "Watering it", success: "Good thinking! The plant grew because Tomi watered it." },
        { topic: "Vocabulary", question: "Read: 'The tiny kitten slept in a basket.' What does 'tiny' mean?", options: ["Very small", "Very noisy", "Very old"], answer: "Very small", success: "Correct! Tiny means very small." },
        { topic: "Sequencing", question: "Read: 'First, Sade washed the apples. Then she cut them.' What did she do first?", options: ["Cut the apples", "Wash the apples", "Eat the apples"], answer: "Wash the apples", success: "Exactly! She washed the apples first." }
      ]
    }
  }
};

let selectedAge = "2-3";
let currentSubject = null;
let questionIndex = 0;
let practiceStars = 0;
const completedQuestions = new Set();

const ageButtons = document.querySelectorAll(".age-button");
const activityPanel = document.getElementById("activityPanel");
const activityTitle = document.getElementById("activityTitle");
const activityQuestion = document.getElementById("activityQuestion");
const activityOptions = document.getElementById("activityOptions");
const activityFeedback = document.getElementById("activityFeedback");
const practiceProgress = document.getElementById("practiceProgress");
const nextChallenge = document.getElementById("nextChallenge");

function getCurrentQuestion() {
  const questions = activities[currentSubject].questions[selectedAge];
  return questions[questionIndex % questions.length];
}

function renderQuestion() {
  if (!currentSubject || !activities[currentSubject]) return;
  const activity = activities[currentSubject];
  const question = getCurrentQuestion();
  activityTitle.textContent = activity.title + " · " + question.topic;
  activityQuestion.textContent = question.question;
  activityFeedback.textContent = "";
  nextChallenge.hidden = true;
  activityOptions.replaceChildren();

  question.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.textContent = option;
    button.addEventListener("click", () => {
      const answerKey = selectedAge + "|" + currentSubject + "|" + questionIndex;
      if (option === question.answer) {
        activityFeedback.textContent = question.success;
        activityFeedback.style.color = "#287b52";
        if (!completedQuestions.has(answerKey)) {
          completedQuestions.add(answerKey);
          practiceStars += 1;
          practiceProgress.textContent = "Practice stars: " + practiceStars;
        }
        nextChallenge.hidden = false;
        activityOptions.querySelectorAll("button").forEach((item) => item.disabled = true);
      } else {
        activityFeedback.textContent = "Good try! Think about it and have another go.";
        activityFeedback.style.color = "#b76532";
      }
    });
    activityOptions.appendChild(button);
  });
}

function showActivity(subject) {
  if (!activities[subject]) return;
  currentSubject = subject;
  questionIndex = 0;
  renderQuestion();
  activityPanel.classList.add("show");
  activityPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function syncDepartmentLinks() {
  document.querySelectorAll(".learning-card").forEach((card) => {
    const link = card.querySelector(".card-link");
    if (link) {
      const subject = link.getAttribute("href").split(".")[0];
      link.href = subject + ".html?age=" + encodeURIComponent(selectedAge);
      link.setAttribute("aria-label", "Explore " + subject + " activities for ages " + selectedAge);
    }
  });
}
ageButtons.forEach((button) => {
  button.setAttribute("aria-pressed", String(button.dataset.age === selectedAge));
  button.addEventListener("click", () => {
    selectedAge = button.dataset.age;
    ageButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    syncDepartmentLinks();
    if (activityPanel.classList.contains("show") && currentSubject) {
      questionIndex = 0;
      renderQuestion();
    }
  });
});
syncDepartmentLinks();

document.querySelectorAll("[data-activity]").forEach((button) => {
  button.addEventListener("click", () => showActivity(button.dataset.activity));
});

document.getElementById("closeActivity")?.addEventListener("click", () => {
  activityPanel.classList.remove("show");
});

nextChallenge?.addEventListener("click", () => {
  if (!currentSubject) return;
  const questions = activities[currentSubject].questions[selectedAge];
  questionIndex = (questionIndex + 1) % questions.length;
  renderQuestion();
});

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
  });
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
