const activities = {
  english: {
    title: "English & Phonics",
    questions: {
      "2-3": { question: "Which picture begins with the /b/ sound?", options: ["Ball", "Sun", "Fish"], answer: "Ball", success: "Yes! Ball begins with /b/. Well done!" },
      "4-5": { question: "Which word begins with the /sh/ sound?", options: ["Ship", "Sun", "Cat"], answer: "Ship", success: "Correct! Ship begins with the /sh/ sound." },
      "5-6": { question: "Choose the word that rhymes with 'cake'.", options: ["Make", "Book", "Fish"], answer: "Make", success: "That's right! Cake and make rhyme." },
      "7-8": { question: "Which word is an adjective in this sentence: 'The bright star shines.'?", options: ["bright", "star", "shines"], answer: "bright", success: "Correct! 'Bright' describes the star." }
    }
  },
  maths: {
    title: "Maths",
    questions: {
      "2-3": { question: "How many stars are here? ★ ★ ★", options: ["2", "3", "4"], answer: "3", success: "You counted three stars!" },
      "4-5": { question: "What number comes after 6?", options: ["5", "7", "9"], answer: "7", success: "Yes! 7 comes after 6." },
      "5-6": { question: "What is 4 + 3?", options: ["6", "7", "8"], answer: "7", success: "Great adding! 4 + 3 = 7." },
      "7-8": { question: "What is 6 × 4?", options: ["20", "24", "28"], answer: "24", success: "Correct! 6 groups of 4 make 24." }
    }
  },
  reading: {
    title: "Reading",
    questions: {
      "2-3": { question: "A cat says…", options: ["Meow", "Moo", "Quack"], answer: "Meow", success: "That's right! A cat says meow." },
      "4-5": { question: "Read: 'The dog is big.' Which animal is big?", options: ["Dog", "Bird", "Ant"], answer: "Dog", success: "Well done! The dog is big." },
      "5-6": { question: "Read: 'Ada has a red bag.' What colour is Ada's bag?", options: ["Blue", "Red", "Green"], answer: "Red", success: "Correct! Ada's bag is red." },
      "7-8": { question: "Read: 'Tomi watered the plant every morning. Soon, a new green leaf appeared.' What helped the plant grow?", options: ["Watering it", "Hiding it", "Painting it"], answer: "Watering it", success: "Good thinking! The plant grew because Tomi watered it." }
    }
  }
};

let selectedAge = "2-3";

const ageButtons = document.querySelectorAll(".age-button");
const activityPanel = document.getElementById("activityPanel");
const activityTitle = document.getElementById("activityTitle");
const activityQuestion = document.getElementById("activityQuestion");
const activityOptions = document.getElementById("activityOptions");
const activityFeedback = document.getElementById("activityFeedback");

function showActivity(subject) {
  const activity = activities[subject];
  if (!activity) return;
  const question = activity.questions[selectedAge];

  activityTitle.textContent = activity.title;
  activityQuestion.textContent = question.question;
  activityFeedback.textContent = "";
  activityOptions.replaceChildren();

  question.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.textContent = option;
    button.addEventListener("click", () => {
      if (option === question.answer) {
        activityFeedback.textContent = question.success;
        activityFeedback.style.color = "#287b52";
      } else {
        activityFeedback.textContent = "Good try! Have another go.";
        activityFeedback.style.color = "#b76532";
      }
    });
    activityOptions.appendChild(button);
  });

  activityPanel.classList.add("show");
  activityPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

ageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedAge = button.dataset.age;
    ageButtons.forEach((item) => item.classList.toggle("active", item === button));
    if (activityPanel.classList.contains("show")) {
      const currentTitle = activityTitle.textContent;
      const subject = Object.keys(activities).find((key) => activities[key].title === currentTitle);
      if (subject) showActivity(subject);
    }
  });
});

document.querySelectorAll("[data-activity]").forEach((button) => {
  button.addEventListener("click", () => showActivity(button.dataset.activity));
});

document.getElementById("closeActivity")?.addEventListener("click", () => {
  activityPanel.classList.remove("show");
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
