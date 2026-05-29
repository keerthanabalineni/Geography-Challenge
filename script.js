const flag = document.getElementById("flag");
const capital = document.getElementById("capital");
const continent = document.getElementById("continent");
const currency = document.getElementById("currency");
const population = document.getElementById("population");

const answerInput = document.getElementById("answerInput");

const checkBtn = document.getElementById("checkBtn");
const nextBtn = document.getElementById("nextBtn");

const feedback = document.getElementById("feedback");

const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("timer");

const leaderboardList = document.getElementById("leaderboardList");
const resetBtn = document.getElementById("resetBtn");

let countries = [];
let currentCountry = {};
let score = 0;

let timer;
let timeLeft = 30;

// FETCH COUNTRIES
async function fetchCountries() {
  try {
    const response = await fetch(
  "https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,population,region"
);

    const data = await response.json();

    // Filter valid countries only
    countries = data.filter(country =>
      country.name &&
      country.flags &&
      country.flags.png
    );

    getNewCountry();

  } catch (error) {
    console.log("Error:", error);

    feedback.textContent =
      "Failed to load country data!";
  }
}

// GET RANDOM COUNTRY
function getNewCountry() {

  if (countries.length === 0) return;

  clearInterval(timer);

  timeLeft = 30;
  timerElement.textContent = timeLeft;

  startTimer();

  feedback.textContent = "";

  answerInput.value = "";

  const randomIndex = Math.floor(
    Math.random() * countries.length
  );

  currentCountry = countries[randomIndex];

  // FLAG
  flag.src = currentCountry.flags.png;
  flag.alt = currentCountry.name.common;

  // CAPITAL
  capital.textContent =
    currentCountry.capital
      ? currentCountry.capital[0]
      : "N/A";

  // CONTINENT
  continent.textContent =
    currentCountry.region || "N/A";

  // CURRENCY
  currency.textContent =
    currentCountry.currencies
      ? Object.values(currentCountry.currencies)[0].name
      : "N/A";

  // POPULATION
  population.textContent =
    currentCountry.population
      ? currentCountry.population.toLocaleString()
      : "N/A";
}

// CHECK ANSWER
function checkAnswer() {

  const userAnswer =
    answerInput.value.trim().toLowerCase();

  const correctAnswer =
    currentCountry.name.common.toLowerCase();

  if (userAnswer === "") {

    feedback.textContent =
      "Please enter country name";

    feedback.style.color = "orange";

    return;
  }

  if (userAnswer === correctAnswer) {

    feedback.textContent = "✅ Correct!";

    feedback.style.color = "green";

    score++;

  } else {

    feedback.textContent =
      `❌ Wrong! Correct answer: ${currentCountry.name.common}`;

    feedback.style.color = "red";
  }

  scoreElement.textContent = score;

  updateLeaderboard();

  clearInterval(timer);
}

// TIMER
function startTimer() {

  timer = setInterval(() => {

    timeLeft--;

    timerElement.textContent = timeLeft;

    if (timeLeft <= 0) {

      clearInterval(timer);

      feedback.textContent =
        `⏰ Time's Up! Correct Answer: ${currentCountry.name.common}`;

      feedback.style.color = "red";
    }

  }, 1000);
}

// LEADERBOARD
function updateLeaderboard() {

  let leaderboard =
    JSON.parse(localStorage.getItem("leaderboard")) || [];

  leaderboard.push(score);

  leaderboard.sort((a, b) => b - a);

  leaderboard = leaderboard.slice(0, 5);

  localStorage.setItem(
    "leaderboard",
    JSON.stringify(leaderboard)
  );

  displayLeaderboard();
}

// DISPLAY LEADERBOARD
function displayLeaderboard() {

  let leaderboard =
    JSON.parse(localStorage.getItem("leaderboard")) || [];

  leaderboardList.innerHTML = "";

  leaderboard.forEach((item, index) => {

    const li = document.createElement("li");

    li.textContent =
      `#${index + 1} - Score: ${item}`;

    leaderboardList.appendChild(li);
  });
}

// RESET LEADERBOARD
resetBtn.addEventListener("click", () => {

  localStorage.removeItem("leaderboard");

  displayLeaderboard();
});

// BUTTON EVENTS
checkBtn.addEventListener("click", checkAnswer);

nextBtn.addEventListener("click", getNewCountry);

// ENTER KEY
answerInput.addEventListener("keypress", (e) => {

  if (e.key === "Enter") {
    checkAnswer();
  }
});

// INITIAL LOAD
fetchCountries();

displayLeaderboard();