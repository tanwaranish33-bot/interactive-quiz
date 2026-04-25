/**
 * script.js — Interactive Quiz Logic
 * Project  : Brain Spark Quiz
 * Author   : [Your Name]
 * Date     : April 25, 2026
 *
 * Responsibilities:
 *  - Store quiz questions and answers in an array of objects
 *  - Render questions and options dynamically
 *  - Handle answer selection and highlight correct/wrong options
 *  - Track score and navigate between questions
 *  - Display result screen with dynamic message
 *  - Support full quiz restart (Bonus Task 6)
 */

"use strict";

/* ====================================================
   1. QUIZ DATA
   Each object has:
     question  — the question string
     options   — array of 4 answer strings
     answer    — the correct option string (must match one in options[])
   ==================================================== */
const quizData = [
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: "Mars"
  },
  {
    question: "What is the chemical symbol for water?",
    options: ["O2", "CO2", "H2O", "NaCl"],
    answer: "H2O"
  },
  {
    question: "Who painted the Mona Lisa?",
    options: ["Michelangelo", "Raphael", "Leonardo da Vinci", "Caravaggio"],
    answer: "Leonardo da Vinci"
  },
  {
    question: "What is the capital city of Japan?",
    options: ["Seoul", "Beijing", "Bangkok", "Tokyo"],
    answer: "Tokyo"
  },
  {
    question: "How many sides does a hexagon have?",
    options: ["5", "6", "7", "8"],
    answer: "6"
  },
  {
    question: "Which gas do plants absorb during photosynthesis?",
    options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    answer: "Carbon Dioxide"
  },
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    answer: "Pacific Ocean"
  },
  {
    question: "Who wrote the play 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Homer"],
    answer: "William Shakespeare"
  },
  {
    question: "What is the speed of light (approximately)?",
    options: ["3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s", "3 × 10⁴ m/s"],
    answer: "3 × 10⁸ m/s"
  },
  {
    question: "Which country is the largest by land area?",
    options: ["China", "USA", "Canada", "Russia"],
    answer: "Russia"
  }
];

/* ====================================================
   2. STATE VARIABLES
   ==================================================== */
let currentIndex = 0;   // Index of the currently displayed question
let score        = 0;   // Number of correct answers
let answered     = false; // Has the user answered the current question?

/* ====================================================
   3. DOM REFERENCES
   ==================================================== */
const introScreen    = document.getElementById("intro-screen");
const quizScreen     = document.getElementById("quiz-screen");
const resultScreen   = document.getElementById("result-screen");

const startBtn       = document.getElementById("start-btn");
const nextBtn        = document.getElementById("next-btn");
const restartBtn     = document.getElementById("restart-btn");

const progressBar    = document.getElementById("progress-bar");
const progressLabel  = document.getElementById("progress-label");

const questionNumber = document.getElementById("question-number");
const questionText   = document.getElementById("question-text");
const optionsFieldset = document.getElementById("options-fieldset");

const resultEmoji    = document.getElementById("result-emoji");
const resultTitle    = document.getElementById("result-title");
const resultMessage  = document.getElementById("result-message");
const scoreValue     = document.getElementById("score-value");
const scoreTotal     = document.getElementById("score-total");

/* ====================================================
   4. SCREEN MANAGEMENT
   Helper: show one screen, hide the others.
   ==================================================== */
function showScreen(screenEl) {
  [introScreen, quizScreen, resultScreen].forEach(s => s.classList.remove("active"));
  screenEl.classList.add("active");
}

/* ====================================================
   5. RENDER QUESTION
   Builds the question card for the current index.
   ==================================================== */
function renderQuestion() {
  const total    = quizData.length;
  const qObj     = quizData[currentIndex];
  const progress = Math.round(((currentIndex) / total) * 100);

  // Reset state for new question
  answered = false;
  nextBtn.disabled = true;

  // Update progress UI
  progressBar.style.width  = `${progress}%`;
  progressBar.setAttribute("aria-valuenow", progress);
  progressLabel.textContent = `Question ${currentIndex + 1} of ${total}`;

  // Update question text
  questionNumber.textContent = `Q${currentIndex + 1}`;
  questionText.textContent   = qObj.question;

  // Clear previous options
  optionsFieldset.innerHTML = "";

  // Build option labels dynamically
  qObj.options.forEach((optionText, idx) => {
    // Radio input (hidden visually, accessible to screen readers)
    const radio = document.createElement("input");
    radio.type      = "radio";
    radio.name      = "quiz-option";
    radio.id        = `option-${idx}`;
    radio.value     = optionText;
    radio.setAttribute("aria-label", optionText);

    // Custom marker circle
    const marker = document.createElement("span");
    marker.classList.add("option-marker");
    marker.setAttribute("aria-hidden", "true");

    // Option text span
    const textSpan = document.createElement("span");
    textSpan.textContent = optionText;

    // Wrapper label
    const label = document.createElement("label");
    label.classList.add("option-label");
    label.setAttribute("for", `option-${idx}`);
    label.appendChild(radio);
    label.appendChild(marker);
    label.appendChild(textSpan);

    // Click handler: select this option
    label.addEventListener("click", () => handleOptionClick(label, optionText));

    optionsFieldset.appendChild(label);
  });
}

/* ====================================================
   6. HANDLE OPTION CLICK
   Called when user selects an answer.
   ==================================================== */
function handleOptionClick(selectedLabel, selectedValue) {
  // Ignore if already answered
  if (answered) return;

  answered = true;
  const correctAnswer = quizData[currentIndex].answer;

  // Get all option labels for this question
  const allLabels = optionsFieldset.querySelectorAll(".option-label");

  allLabels.forEach(lbl => {
    const value = lbl.querySelector("input").value;
    lbl.classList.add("disabled"); // Prevent further selection

    if (value === correctAnswer) {
      lbl.classList.add("correct");  // Highlight correct answer
    }
    if (lbl === selectedLabel && value !== correctAnswer) {
      lbl.classList.add("wrong");    // Highlight wrong selection
    }
    if (lbl === selectedLabel && value === correctAnswer) {
      lbl.classList.add("selected"); // User got it right
      score++;                        // Increment score
    }
  });

  // Enable Next / Submit button
  const isLastQuestion = currentIndex === quizData.length - 1;
  nextBtn.textContent  = isLastQuestion ? "Submit ✓" : "Next →";
  nextBtn.disabled     = false;
}

/* ====================================================
   7. NEXT BUTTON HANDLER
   Advances to next question or shows results.
   ==================================================== */
function handleNext() {
  // Safety: do nothing if user hasn't answered yet
  if (!answered) return;

  currentIndex++;

  if (currentIndex < quizData.length) {
    renderQuestion();
  } else {
    showResults();
  }
}

/* ====================================================
   8. SHOW RESULTS
   Calculates performance and displays the result screen.
   ==================================================== */
function showResults() {
  const total      = quizData.length;
  const percentage = (score / total) * 100;

  // Determine performance tier
  let emoji, title, message;

  if (percentage >= 80) {
    emoji   = "🏆";
    title   = "Excellent!";
    message = `Outstanding performance! You answered ${score} out of ${total} questions correctly. You truly have a sharp mind!`;
  } else if (percentage >= 50) {
    emoji   = "👍";
    title   = "Good Job!";
    message = `Nice effort! You got ${score} out of ${total} questions right. A bit more practice and you'll ace it!`;
  } else {
    emoji   = "📚";
    title   = "Try Again!";
    message = `You scored ${score} out of ${total}. Don't give up — review the topics and try once more. You've got this!`;
  }

  // Populate result card
  resultEmoji.textContent   = emoji;
  resultTitle.textContent   = title;
  resultMessage.textContent = message;
  scoreValue.textContent    = score;
  scoreTotal.textContent    = total;

  // Update progress bar to 100%
  progressBar.style.width = "100%";
  progressBar.setAttribute("aria-valuenow", 100);

  showScreen(resultScreen);
}

/* ====================================================
   9. RESTART QUIZ  (Bonus Task 6)
   Resets all state variables and shows the intro.
   ==================================================== */
function restartQuiz() {
  currentIndex = 0;
  score        = 0;
  answered     = false;

  // Reset progress bar
  progressBar.style.width = "10%";
  progressBar.setAttribute("aria-valuenow", 0);

  showScreen(introScreen);
}

/* ====================================================
  10. EVENT LISTENERS
   ==================================================== */

// "Start Quiz" button on intro screen
startBtn.addEventListener("click", () => {
  showScreen(quizScreen);
  renderQuestion();
});

// "Next / Submit" button on quiz screen
nextBtn.addEventListener("click", handleNext);

// "Restart Quiz" button on result screen
restartBtn.addEventListener("click", restartQuiz);

/* ====================================================
  11. KEYBOARD ACCESSIBILITY
   Allow pressing Enter on option labels.
   ==================================================== */
optionsFieldset.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    const label = e.target.closest(".option-label");
    if (label) {
      e.preventDefault();
      label.click();
    }
  }
});
