/* ============================================================
   PLANET MATCH — Full Quiz Engine + API Integration
   ============================================================
   Handles:
     - 5 personality questions with 4 options each
     - Point / tally scoring across 8 planets
     - Smooth slide / fade transitions between questions
     - Animated progress bar
     - Result calculation, rendering & planet theme swap
     - Solar System OpenData API fetch (with fallback)
     - Loading spinner & error handling
     - Dynamic moon carousel from API data
   ============================================================ */

(function () {
  "use strict";

  // ===================================================================
  //  API CONFIGURATION
  // ===================================================================

  const API_BASE = "https://api.le-systeme-solaire.net/rest/bodies/";

  // ⬇️ Paste your free API key here (get one at https://api.le-systeme-solaire.net/generatekey.html)
  const API_KEY = "";

  const API_HEADERS = API_KEY
    ? { "Authorization": "Bearer " + API_KEY }
    : {};

  // Map our planet keys to API IDs (French-based IDs used by the API)
  const API_IDS = {
    Mercury: "mercure",
    Venus: "venus",
    Earth: "terre",
    Mars: "mars",
    Jupiter: "jupiter",
    Saturn: "saturne",
    Uranus: "uranus",
    Neptune: "neptune",
  };

  // SVG icons for API stats (inline SVG strings)
  const STAT_ICONS = {
    mass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>',
    gravity: '<svg viewBox="0 0 24 24"><path d="M12 2v16m0 0l-4-4m4 4l4-4"/><line x1="5" y1="22" x2="19" y2="22"/></svg>',
    radius: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="12" y1="12" x2="19" y2="8"/></svg>',
    orbit: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="3"/></svg>',
    moons: '<svg viewBox="0 0 24 24"><circle cx="10" cy="12" r="7"/><path d="M17 5a7 7 0 010 14"/></svg>',
  };

  // ===================================================================
  //  QUESTION DATA
  // ===================================================================

  const QUESTIONS = [
    {
      title: "What best describes your natural energy?",
      options: [
        {
          text: "I\u2019m a spark plug \u2014 always buzzing and on the move",
          scores: { Mercury: 3, Mars: 2 },
        },
        {
          text: "I burn bright and fierce \u2014 passionate in everything I do",
          scores: { Venus: 3, Jupiter: 2 },
        },
        {
          text: "I\u2019m steady and grounded \u2014 balanced and reliable",
          scores: { Earth: 3, Saturn: 1 },
        },
        {
          text: "I\u2019m a slow deep current \u2014 calm on the surface, powerful underneath",
          scores: { Neptune: 3, Uranus: 2, Saturn: 1 },
        },
      ],
    },
    {
      title:
        "You\u2019re at a gathering with people you barely know. What\u2019s your move?",
      options: [
        {
          text: "Work the room \u2014 I thrive on meeting new people",
          scores: { Jupiter: 3, Venus: 2 },
        },
        {
          text: "Find one person and have a real, deep conversation",
          scores: { Saturn: 3, Neptune: 2 },
        },
        {
          text: "Observe from the edges \u2014 people-watching is underrated",
          scores: { Uranus: 3, Mercury: 2 },
        },
        {
          text: "I probably wouldn\u2019t go \u2014 solitude is where I shine",
          scores: { Mars: 3, Mercury: 2, Uranus: 1 },
        },
      ],
    },
    {
      title: "Which climate makes you feel most alive?",
      options: [
        {
          text: "Scorching heat \u2014 sunbaked deserts and volcanic landscapes",
          scores: { Mercury: 3, Venus: 2 },
        },
        {
          text: "Warm and lush \u2014 tropical forests and golden beaches",
          scores: { Earth: 3, Jupiter: 2 },
        },
        {
          text: "Cool and crisp \u2014 misty mountains and autumn winds",
          scores: { Mars: 3, Saturn: 2 },
        },
        {
          text: "Freezing and alien \u2014 ice fields and frozen oceans",
          scores: { Uranus: 3, Neptune: 2 },
        },
      ],
    },
    {
      title: "How do you chase your ambitions?",
      options: [
        {
          text: "Full sprint \u2014 act fast, adapt faster, no time to waste",
          scores: { Mercury: 3, Mars: 2 },
        },
        {
          text: "Steady hustle \u2014 always moving but I\u2019ve got a plan",
          scores: { Jupiter: 3, Earth: 2 },
        },
        {
          text: "Slow and strategic \u2014 patience is my greatest weapon",
          scores: { Saturn: 3, Venus: 2 },
        },
        {
          text: "I drift with purpose \u2014 intuition leads, I follow",
          scores: { Neptune: 3, Uranus: 2 },
        },
      ],
    },
    {
      title: "Pick a world to explore for a day:",
      options: [
        {
          text: "A giant planet with swirling storms and endless skies",
          scores: { Jupiter: 3, Neptune: 2 },
        },
        {
          text: "A ringed world drifting in peaceful, silent orbit",
          scores: { Saturn: 3, Uranus: 2 },
        },
        {
          text: "A rocky red frontier with vast canyons and dust storms",
          scores: { Mars: 3, Mercury: 2 },
        },
        {
          text: "A lush blue-green world full of oceans and life",
          scores: { Earth: 3, Venus: 2 },
        },
      ],
    },
  ];

  // ===================================================================
  //  PLANET PROFILES (theme + fallback data)
  // ===================================================================

  const PLANETS = {
    Mercury: {
      name: "Mercury",
      accentStart: "#b8c6db",
      accentEnd: "#e2e8f0",
      accentGlow: "rgba(184, 198, 219, 0.4)",
      accentGlowAlt: "rgba(226, 232, 240, 0.35)",
      description:
        "You\u2019re the quicksilver mind \u2014 fast, adaptable, and always three steps ahead. Like Mercury\u2019s rapid orbit around the Sun, you process the world at light speed and thrive on constant movement and change.",
      stats: [
        { label: "Speed", value: 97 },
        { label: "Adaptability", value: 91 },
        { label: "Focus", value: 78 },
        { label: "Curiosity", value: 85 },
      ],
      // Fallback API-like data
      fallbackApi: {
        mass: "3.30 \u00D7 10\u00B2\u00B3 kg",
        gravity: "3.7 m/s\u00B2",
        meanRadius: "2,439.7 km",
        orbitalPeriod: "88 days",
        moonCount: 0,
      },
      fallbackFacts: [
        { icon: "\uD83E\uDEA8", name: "Tiny Dynamo", fact: "Mercury is the smallest planet \u2014 only slightly larger than Earth\u2019s Moon." },
        { icon: "\uD83C\uDF21\uFE0F", name: "Temperature Extremes", fact: "Temperatures swing from \u2212180\u00B0C at night to 430\u00B0C during the day." },
        { icon: "\uD83D\uDCA8", name: "Speed Demon", fact: "Mercury orbits the Sun in just 88 Earth days \u2014 the fastest planet." },
        { icon: "\u2600\uFE0F", name: "Sun-Kissed", fact: "Standing on Mercury, the Sun would appear over 3\u00D7 larger than on Earth." },
        { icon: "\uD83C\uDF11", name: "No Atmosphere", fact: "Mercury has virtually no atmosphere \u2014 no wind, no weather, no blue sky." },
      ],
    },

    Venus: {
      name: "Venus",
      accentStart: "#ff6b9d",
      accentEnd: "#ffa751",
      accentGlow: "rgba(255, 107, 157, 0.4)",
      accentGlowAlt: "rgba(255, 167, 81, 0.35)",
      description:
        "You\u2019re the passionate soul \u2014 intense, magnetic, and deeply creative. Like Venus\u2019s thick atmosphere and blazing surface, you feel everything profoundly and transform ordinary moments into art.",
      stats: [
        { label: "Passion", value: 96 },
        { label: "Creativity", value: 89 },
        { label: "Intensity", value: 92 },
        { label: "Charm", value: 84 },
      ],
      fallbackApi: {
        mass: "4.87 \u00D7 10\u00B2\u2074 kg",
        gravity: "8.87 m/s\u00B2",
        meanRadius: "6,051.8 km",
        orbitalPeriod: "225 days",
        moonCount: 0,
      },
      fallbackFacts: [
        { icon: "\uD83D\uDD25", name: "Hottest Planet", fact: "Venus is the hottest planet at 465\u00B0C \u2014 even hotter than Mercury." },
        { icon: "\uD83D\uDD04", name: "Backward Spinner", fact: "Venus rotates backward \u2014 the Sun rises in the west and sets in the east." },
        { icon: "\u2B50", name: "Morning Star", fact: "Venus is the brightest object after the Sun and Moon \u2014 the Morning Star." },
        { icon: "\u2601\uFE0F", name: "Acid Clouds", fact: "Venus\u2019s clouds are made of sulfuric acid, creating a runaway greenhouse effect." },
        { icon: "\u23F3", name: "Long Day", fact: "A single day on Venus (243 Earth days) is longer than its year (225 days)." },
      ],
    },

    Earth: {
      name: "Earth",
      accentStart: "#00b894",
      accentEnd: "#55efc4",
      accentGlow: "rgba(0, 184, 148, 0.4)",
      accentGlowAlt: "rgba(85, 239, 196, 0.35)",
      description:
        "You\u2019re the balanced one \u2014 nurturing, resilient, and endlessly adaptable. Like Earth\u2019s diverse ecosystems, you create harmony wherever you go and have a rare gift for making everyone feel at home.",
      stats: [
        { label: "Balance", value: 94 },
        { label: "Empathy", value: 91 },
        { label: "Resilience", value: 88 },
        { label: "Harmony", value: 90 },
      ],
      fallbackApi: {
        mass: "5.97 \u00D7 10\u00B2\u2074 kg",
        gravity: "9.8 m/s\u00B2",
        meanRadius: "6,371 km",
        orbitalPeriod: "365.25 days",
        moonCount: 1,
      },
      fallbackFacts: [
        { icon: "\uD83C\uDF0A", name: "Blue Marble", fact: "71% of Earth\u2019s surface is covered in water \u2014 the only planet with liquid oceans." },
        { icon: "\uD83C\uDF19", name: "Luna", fact: "Earth\u2019s Moon stabilizes our planet\u2019s axial tilt, making seasons possible." },
        { icon: "\uD83C\uDF31", name: "Life Oasis", fact: "Earth is the only known place in the universe that harbors life." },
        { icon: "\uD83C\uDF0B", name: "Active Core", fact: "Earth has the strongest magnetic field of any rocky planet, powered by its molten iron core." },
        { icon: "\uD83D\uDCA7", name: "Water Cycle", fact: "The water on Earth today is the same water that existed 4 billion years ago." },
      ],
    },

    Mars: {
      name: "Mars",
      accentStart: "#e74c3c",
      accentEnd: "#fd9644",
      accentGlow: "rgba(231, 76, 60, 0.4)",
      accentGlowAlt: "rgba(253, 150, 68, 0.35)",
      description:
        "You\u2019re the bold pioneer \u2014 fearless, determined, and fiercely independent. Like Mars\u2019s rugged canyons and dust storms, you forge your own path through uncharted territory and never back down from a challenge.",
      stats: [
        { label: "Courage", value: 96 },
        { label: "Grit", value: 93 },
        { label: "Independence", value: 90 },
        { label: "Drive", value: 87 },
      ],
      fallbackApi: {
        mass: "6.42 \u00D7 10\u00B2\u00B3 kg",
        gravity: "3.71 m/s\u00B2",
        meanRadius: "3,389.5 km",
        orbitalPeriod: "687 days",
        moonCount: 2,
      },
      fallbackFacts: [
        { icon: "\uD83C\uDFD4\uFE0F", name: "Olympus Mons", fact: "Mars has the tallest volcano \u2014 Olympus Mons stands nearly 22 km high." },
        { icon: "\uD83D\uDEF0\uFE0F", name: "Phobos", fact: "Mars\u2019s larger moon Phobos orbits so close it will eventually be torn apart by gravity." },
        { icon: "\uD83D\uDD34", name: "The Red Planet", fact: "Mars gets its red color from iron oxide \u2014 the entire planet is rusting." },
        { icon: "\uD83C\uDF2A\uFE0F", name: "Dust Storms", fact: "Mars has planet-wide dust storms that can last for months and cover the entire surface." },
        { icon: "\uD83D\uDCA7", name: "Deimos", fact: "Deimos is one of the smallest moons in the solar system at just 6 km across." },
      ],
    },

    Jupiter: {
      name: "Jupiter",
      accentStart: "#f9ca24",
      accentEnd: "#f0932b",
      accentGlow: "rgba(249, 202, 36, 0.4)",
      accentGlowAlt: "rgba(240, 147, 43, 0.35)",
      description:
        "You\u2019re the natural leader \u2014 generous, optimistic, and larger than life. Like Jupiter\u2019s massive gravitational pull, people orbit around your warmth and your big-picture thinking inspires everyone around you.",
      stats: [
        { label: "Leadership", value: 95 },
        { label: "Generosity", value: 92 },
        { label: "Optimism", value: 88 },
        { label: "Influence", value: 91 },
      ],
      fallbackApi: {
        mass: "1.90 \u00D7 10\u00B2\u2077 kg",
        gravity: "24.79 m/s\u00B2",
        meanRadius: "69,911 km",
        orbitalPeriod: "4,333 days",
        moonCount: 95,
      },
      fallbackFacts: [
        { icon: "\uD83C\uDF00", name: "Great Red Spot", fact: "Jupiter\u2019s Great Red Spot is a storm larger than Earth, raging for 350+ years." },
        { icon: "\uD83D\uDEE1\uFE0F", name: "Cosmic Shield", fact: "Jupiter\u2019s gravity deflects asteroids and comets away from the inner planets." },
        { icon: "\uD83C\uDF15", name: "Io", fact: "Io is the most volcanically active body in the solar system with 400+ active volcanoes." },
        { icon: "\uD83C\uDF0A", name: "Europa", fact: "Europa has a subsurface ocean that may contain more water than all of Earth\u2019s oceans." },
        { icon: "\uD83D\uDD2D", name: "Ganymede", fact: "Ganymede is the largest moon in the solar system \u2014 bigger than Mercury." },
      ],
    },

    Saturn: {
      name: "Saturn",
      accentStart: "#7b2ff7",
      accentEnd: "#00d4ff",
      accentGlow: "rgba(123, 47, 247, 0.4)",
      accentGlowAlt: "rgba(0, 212, 255, 0.35)",
      description:
        "You\u2019re the wise guardian \u2014 patient, disciplined, and deeply committed. Like Saturn\u2019s majestic rings, you carry layers of experience and beauty that reveal themselves over time.",
      stats: [
        { label: "Patience", value: 95 },
        { label: "Wisdom", value: 88 },
        { label: "Mystery", value: 76 },
        { label: "Loyalty", value: 82 },
      ],
      fallbackApi: {
        mass: "5.68 \u00D7 10\u00B2\u2076 kg",
        gravity: "10.44 m/s\u00B2",
        meanRadius: "58,232 km",
        orbitalPeriod: "10,759 days",
        moonCount: 146,
      },
      fallbackFacts: [
        { icon: "\uD83D\uDC8D", name: "The Rings", fact: "Saturn\u2019s rings span up to 282,000 km wide but are only about 10 meters thick." },
        { icon: "\uD83C\uDF19", name: "Titan", fact: "Titan is the only moon with a dense atmosphere and has lakes of liquid methane." },
        { icon: "\uD83E\uDEE7", name: "Light as a Feather", fact: "Saturn is the least dense planet \u2014 it would float in a big enough bathtub." },
        { icon: "\u2744\uFE0F", name: "Enceladus", fact: "Enceladus shoots geysers of ice into space and may harbor a subsurface ocean." },
        { icon: "\uD83C\uDF00", name: "Hexagon Storm", fact: "Saturn has a mysterious hexagonal storm at its north pole, 30,000 km across." },
      ],
    },

    Uranus: {
      name: "Uranus",
      accentStart: "#00cec9",
      accentEnd: "#81ecec",
      accentGlow: "rgba(0, 206, 201, 0.4)",
      accentGlowAlt: "rgba(129, 236, 236, 0.35)",
      description:
        "You\u2019re the unconventional thinker \u2014 inventive, independent, and wonderfully unique. Like Uranus spinning on its side, you see the world from angles nobody else considers and quietly rewrite the rules.",
      stats: [
        { label: "Originality", value: 97 },
        { label: "Independence", value: 90 },
        { label: "Vision", value: 86 },
        { label: "Rebellion", value: 83 },
      ],
      fallbackApi: {
        mass: "8.68 \u00D7 10\u00B2\u2075 kg",
        gravity: "8.87 m/s\u00B2",
        meanRadius: "25,362 km",
        orbitalPeriod: "30,687 days",
        moonCount: 28,
      },
      fallbackFacts: [
        { icon: "\uD83D\uDD04", name: "Sideways Spinner", fact: "Uranus rotates on its side with a tilt of 98\u00B0 \u2014 from an ancient collision." },
        { icon: "\u2744\uFE0F", name: "Ice Giant", fact: "Uranus is an ice giant \u2014 methane gives it its blue-green color." },
        { icon: "\uD83C\uDF19", name: "Miranda", fact: "Miranda has the tallest cliff in the solar system \u2014 Verona Rupes, 20 km high." },
        { icon: "\uD83D\uDDA4", name: "Dark Rings", fact: "Uranus has 13 faint rings, only discovered in 1977." },
        { icon: "\uD83C\uDF2C\uFE0F", name: "Coldest Planet", fact: "Uranus holds the record for the coldest temperature: \u2212224\u00B0C." },
      ],
    },

    Neptune: {
      name: "Neptune",
      accentStart: "#6c5ce7",
      accentEnd: "#a29bfe",
      accentGlow: "rgba(108, 92, 231, 0.4)",
      accentGlowAlt: "rgba(162, 155, 254, 0.35)",
      description:
        "You\u2019re the deep dreamer \u2014 intuitive, mysterious, and profoundly creative. Like Neptune\u2019s swirling blue depths and supersonic winds, there\u2019s far more to you than meets the eye.",
      stats: [
        { label: "Intuition", value: 96 },
        { label: "Depth", value: 93 },
        { label: "Creativity", value: 89 },
        { label: "Mystery", value: 94 },
      ],
      fallbackApi: {
        mass: "1.02 \u00D7 10\u00B2\u2076 kg",
        gravity: "11.15 m/s\u00B2",
        meanRadius: "24,622 km",
        orbitalPeriod: "60,190 days",
        moonCount: 16,
      },
      fallbackFacts: [
        { icon: "\uD83D\uDCA8", name: "Supersonic Winds", fact: "Neptune has the strongest winds in the solar system \u2014 over 2,000 km/h." },
        { icon: "\uD83D\uDD35", name: "Deep Blue", fact: "Neptune\u2019s vivid blue comes from methane absorbing red light." },
        { icon: "\uD83C\uDF19", name: "Triton", fact: "Triton orbits backward and is slowly spiraling inward \u2014 it may one day be torn apart." },
        { icon: "\u2744\uFE0F", name: "Ice Geysers", fact: "Triton has geysers that shoot nitrogen gas 8 km into the sky." },
        { icon: "\uD83C\uDF0A", name: "Diamond Rain", fact: "Scientists believe it rains diamonds deep inside Neptune\u2019s atmosphere." },
      ],
    },
  };

  // Default accent colors (Saturn)
  const DEFAULT_THEME = {
    accentStart: "#7b2ff7",
    accentEnd: "#00d4ff",
    accentGlow: "rgba(123, 47, 247, 0.4)",
    accentGlowAlt: "rgba(0, 212, 255, 0.35)",
  };

  // ===================================================================
  //  STATE
  // ===================================================================

  let currentQuestion = 0;
  const answers = new Array(QUESTIONS.length).fill(null);
  let matchedPlanet = null;
  let isTransitioning = false;
  let carouselIndex = 0;

  // ===================================================================
  //  DOM REFERENCES
  // ===================================================================

  const sections = {
    hero: document.getElementById("hero"),
    quiz: document.getElementById("quiz"),
    result: document.getElementById("result"),
  };

  const btnStart = document.getElementById("btn-start");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnRestart = document.getElementById("btn-restart");
  const btnRetry = document.getElementById("btn-retry");

  const progressFill = document.getElementById("progress-fill");
  const progressLabel = document.getElementById("progress-label");
  const questionCard = document.getElementById("question-card");
  const questionTitle = document.getElementById("question-title");
  const questionOptions = document.getElementById("question-options");

  const resultCard = document.getElementById("result-card");
  const resultPlanetName = document.getElementById("result-planet-name");
  const resultDescription = document.getElementById("result-description");
  const resultStatsApi = document.getElementById("result-stats-api");
  const resultStats = document.getElementById("result-stats");
  const loadingOverlay = document.getElementById("loading-overlay");
  const errorCard = document.getElementById("error-card");
  const carouselCard = document.getElementById("carousel-card");

  const carouselTrack = document.getElementById("carousel-track");
  const carouselDotsContainer = document.getElementById("carousel-dots");
  const carouselPrevBtn = document.getElementById("carousel-prev");
  const carouselNextBtn = document.getElementById("carousel-next");

  // ===================================================================
  //  SECTION TRANSITIONS
  // ===================================================================

  function showSection(name) {
    Object.keys(sections).forEach((key) => {
      if (key === name) {
        sections[key].classList.add("section--visible");
      } else {
        sections[key].classList.remove("section--visible");
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ===================================================================
  //  PROGRESS BAR
  // ===================================================================

  function updateProgress() {
    const pct = ((currentQuestion + 1) / QUESTIONS.length) * 100;
    progressFill.style.width = pct + "%";
    progressLabel.textContent =
      "Question " + (currentQuestion + 1) + " of " + QUESTIONS.length;

    const progressEl = progressFill.closest(".progress");
    if (progressEl) {
      progressEl.setAttribute("aria-valuenow", Math.round(pct));
    }
  }

  // ===================================================================
  //  RENDER QUESTION
  // ===================================================================

  function renderQuestion() {
    const q = QUESTIONS[currentQuestion];
    const markers = ["A", "B", "C", "D"];

    questionTitle.textContent = q.title;

    questionOptions.innerHTML = "";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className =
        "option" + (answers[currentQuestion] === i ? " option--selected" : "");
      btn.dataset.index = i;

      const marker = document.createElement("span");
      marker.className = "option__marker";
      marker.textContent = markers[i];

      const text = document.createElement("span");
      text.className = "option__text";
      text.textContent = opt.text;

      btn.appendChild(marker);
      btn.appendChild(text);
      btn.addEventListener("click", () => selectOption(i));
      questionOptions.appendChild(btn);
    });

    btnPrev.style.visibility = currentQuestion === 0 ? "hidden" : "visible";

    if (currentQuestion === QUESTIONS.length - 1) {
      btnNext.innerHTML =
        '<span class="btn__text">See My Planet</span>' +
        '<span class="btn__icon">\u2726</span>';
      btnNext.classList.add("btn--finish");
    } else {
      btnNext.innerHTML = 'Next <span class="btn__icon">\u2192</span>';
      btnNext.classList.remove("btn--finish");
    }

    btnNext.disabled = answers[currentQuestion] === null;
    updateProgress();
  }

  // ===================================================================
  //  QUESTION SLIDE TRANSITION
  // ===================================================================

  function transitionQuestion(direction) {
    if (isTransitioning) return;
    isTransitioning = true;

    const exitClass =
      direction === "next" ? "question--exit" : "question--exit-reverse";
    const enterClass =
      direction === "next" ? "question--enter" : "question--enter-reverse";

    questionCard.classList.add(exitClass);

    function onExitDone() {
      questionCard.removeEventListener("animationend", onExitDone);
      questionCard.classList.remove(exitClass);
      renderQuestion();
      questionCard.classList.add(enterClass);

      function onEnterDone() {
        questionCard.removeEventListener("animationend", onEnterDone);
        questionCard.classList.remove(enterClass);
        isTransitioning = false;
      }

      questionCard.addEventListener("animationend", onEnterDone);
    }

    questionCard.addEventListener("animationend", onExitDone);
  }

  // ===================================================================
  //  OPTION SELECTION
  // ===================================================================

  function selectOption(index) {
    answers[currentQuestion] = index;

    const opts = questionOptions.querySelectorAll(".option");
    opts.forEach((opt, i) => {
      opt.classList.toggle("option--selected", i === index);
    });

    btnNext.disabled = false;
  }

  // ===================================================================
  //  SCORING / PLANET MATCHING
  // ===================================================================

  function calculateResult() {
    const scores = {
      Mercury: 0, Venus: 0, Earth: 0, Mars: 0,
      Jupiter: 0, Saturn: 0, Uranus: 0, Neptune: 0,
    };

    answers.forEach((answerIndex, qIndex) => {
      if (answerIndex === null) return;
      const chosen = QUESTIONS[qIndex].options[answerIndex];
      Object.entries(chosen.scores).forEach(([planet, pts]) => {
        scores[planet] += pts;
      });
    });

    let maxScore = -1;
    let winner = "Saturn";

    Object.entries(scores).forEach(([planet, score]) => {
      if (score > maxScore) {
        maxScore = score;
        winner = planet;
      }
    });

    matchedPlanet = winner;

    console.log(
      "%c\uD83E\uDE90 Planet Match Result: " + matchedPlanet,
      "color: #00d4ff; font-size: 16px; font-weight: bold;"
    );
    console.table(scores);

    return winner;
  }

  // ===================================================================
  //  UI STATE HELPERS
  // ===================================================================

  function setLoadingState(isLoading) {
    loadingOverlay.hidden = !isLoading;
    resultCard.hidden = isLoading;
    carouselCard.hidden = isLoading;
    errorCard.hidden = true;
  }

  function setErrorState(show) {
    errorCard.hidden = !show;
    loadingOverlay.hidden = true;
  }

  // ===================================================================
  //  API FETCH — Planet Data
  // ===================================================================

  function formatMass(massObj) {
    if (!massObj || massObj.massValue === undefined) return "N/A";
    return massObj.massValue.toFixed(2) + " \u00D7 10" + toSuperscript(massObj.massExponent) + " kg";
  }

  function toSuperscript(num) {
    const supers = {
      "0": "\u2070", "1": "\u00B9", "2": "\u00B2", "3": "\u00B3",
      "4": "\u2074", "5": "\u2075", "6": "\u2076", "7": "\u2077",
      "8": "\u2078", "9": "\u2079", "-": "\u207B",
    };
    return String(num).split("").map(c => supers[c] || c).join("");
  }

  function formatNumber(num) {
    if (num === null || num === undefined) return "N/A";
    return Number(num).toLocaleString("en-US");
  }

  async function fetchPlanetData(planetKey) {
    const apiId = API_IDS[planetKey];
    const url = API_BASE + apiId;

    const response = await fetch(url, { headers: API_HEADERS });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  }

  function renderApiStats(data) {
    resultStatsApi.innerHTML = "";

    const apiStats = [
      {
        icon: STAT_ICONS.mass,
        label: "Mass",
        value: data ? formatMass(data.mass) : "N/A",
      },
      {
        icon: STAT_ICONS.gravity,
        label: "Gravity",
        value: data ? (data.gravity ? data.gravity.toFixed(2) + " m/s\u00B2" : "N/A") : "N/A",
      },
      {
        icon: STAT_ICONS.radius,
        label: "Radius",
        value: data ? (data.meanRadius ? formatNumber(data.meanRadius) + " km" : "N/A") : "N/A",
      },
      {
        icon: STAT_ICONS.orbit,
        label: "Orbital Period",
        value: data ? (data.sideralOrbit ? formatNumber(Math.round(data.sideralOrbit)) + " days" : "N/A") : "N/A",
      },
      {
        icon: STAT_ICONS.moons,
        label: "Known Moons",
        value: data ? (data.moons ? String(data.moons.length) : "0") : "N/A",
      },
    ];

    apiStats.forEach((s) => {
      const div = document.createElement("div");
      div.className = "stat stat--api";

      const iconDiv = document.createElement("div");
      iconDiv.className = "stat__icon";
      iconDiv.innerHTML = s.icon;

      const val = document.createElement("span");
      val.className = "stat__value";
      val.textContent = s.value;

      const lbl = document.createElement("span");
      lbl.className = "stat__label";
      lbl.textContent = s.label;

      div.appendChild(iconDiv);
      div.appendChild(val);
      div.appendChild(lbl);
      resultStatsApi.appendChild(div);
    });
  }

  function renderFallbackApiStats(planetKey) {
    const fb = PLANETS[planetKey].fallbackApi;
    resultStatsApi.innerHTML = "";

    const apiStats = [
      { icon: STAT_ICONS.mass, label: "Mass", value: fb.mass },
      { icon: STAT_ICONS.gravity, label: "Gravity", value: fb.gravity },
      { icon: STAT_ICONS.radius, label: "Radius", value: fb.meanRadius },
      { icon: STAT_ICONS.orbit, label: "Orbital Period", value: fb.orbitalPeriod },
      { icon: STAT_ICONS.moons, label: "Known Moons", value: String(fb.moonCount) },
    ];

    apiStats.forEach((s) => {
      const div = document.createElement("div");
      div.className = "stat stat--api";

      const iconDiv = document.createElement("div");
      iconDiv.className = "stat__icon";
      iconDiv.innerHTML = s.icon;

      const val = document.createElement("span");
      val.className = "stat__value";
      val.textContent = s.value;

      const lbl = document.createElement("span");
      lbl.className = "stat__label";
      lbl.textContent = s.label;

      div.appendChild(iconDiv);
      div.appendChild(val);
      div.appendChild(lbl);
      resultStatsApi.appendChild(div);
    });
  }

  // ===================================================================
  //  API FETCH — Moon Data
  // ===================================================================

  async function fetchMoonData(moonRefs) {
    // moonRefs is an array of { moon, rel } from the API
    // Fetch up to 5 moons
    const toFetch = moonRefs.slice(0, 5);

    const moonPromises = toFetch.map(async (ref) => {
      try {
        const res = await fetch(ref.rel, { headers: API_HEADERS });
        if (!res.ok) throw new Error("Moon fetch failed");
        const data = await res.json();
        return {
          icon: "\uD83C\uDF19",
          name: data.englishName || data.name || ref.moon,
          fact: buildMoonFact(data),
        };
      } catch {
        return {
          icon: "\uD83C\uDF19",
          name: ref.moon,
          fact: "A mysterious moon orbiting in the cosmic void.",
        };
      }
    });

    return Promise.all(moonPromises);
  }

  function buildMoonFact(moonData) {
    const parts = [];
    if (moonData.meanRadius) {
      parts.push("Radius: " + formatNumber(moonData.meanRadius) + " km");
    }
    if (moonData.sideralOrbit) {
      parts.push("Orbital period: " + formatNumber(Math.round(moonData.sideralOrbit)) + " days");
    }
    if (moonData.discoveredBy) {
      parts.push("Discovered by " + moonData.discoveredBy);
    }
    if (moonData.discoveryDate) {
      parts.push("in " + moonData.discoveryDate);
    }
    return parts.length > 0
      ? parts.join(". ") + "."
      : "A fascinating natural satellite waiting to be explored.";
  }

  // ===================================================================
  //  RENDER RESULT (orchestrator)
  // ===================================================================

  async function renderResult(planetKey) {
    const planet = PLANETS[planetKey];

    // Apply planet accent theme
    const root = document.documentElement;
    root.style.setProperty("--accent-start", planet.accentStart);
    root.style.setProperty("--accent-end", planet.accentEnd);
    root.style.setProperty("--accent-glow", planet.accentGlow);
    root.style.setProperty("--accent-glow-cyan", planet.accentGlowAlt);

    // Populate static parts
    resultPlanetName.textContent = planet.name;
    resultDescription.textContent = planet.description;

    // Personality stats
    resultStats.innerHTML = "";
    planet.stats.forEach((s) => {
      const div = document.createElement("div");
      div.className = "stat";

      const val = document.createElement("span");
      val.className = "stat__value";
      val.textContent = s.value + "%";

      const lbl = document.createElement("span");
      lbl.className = "stat__label";
      lbl.textContent = s.label;

      div.appendChild(val);
      div.appendChild(lbl);
      resultStats.appendChild(div);
    });

    // Show loading state
    setLoadingState(true);
    showSection("result");

    // Try fetching real API data
    try {
      const data = await fetchPlanetData(planetKey);
      console.log("%c\uD83D\uDE80 API Data loaded for " + planetKey, "color: #55efc4;", data);

      // Render real API stats
      renderApiStats(data);

      // Fetch moons or use fun facts
      let carouselItems;
      if (data.moons && data.moons.length > 0) {
        carouselItems = await fetchMoonData(data.moons);
        updateCarouselTitle(planet.name + "\u2019s Moons");
      } else {
        carouselItems = planet.fallbackFacts;
        updateCarouselTitle("Fun Facts");
      }

      buildCarousel(carouselItems);
      setLoadingState(false);
    } catch (err) {
      console.warn("\u26A0\uFE0F API fetch failed, using fallback data:", err.message);

      // Show error briefly, then fall back
      setErrorState(true);

      // After a short pause, show fallback data
      setTimeout(() => {
        renderFallbackApiStats(planetKey);
        buildCarousel(planet.fallbackFacts);
        updateCarouselTitle(planet.fallbackApi.moonCount > 0 ? "Moons & Facts" : "Fun Facts");
        setErrorState(false);
        setLoadingState(false);
      }, 2000);
    }
  }

  // ===================================================================
  //  CAROUSEL
  // ===================================================================

  function updateCarouselTitle(title) {
    const titleEl = carouselCard.querySelector(".carousel__title");
    if (titleEl) {
      titleEl.innerHTML = title;
    }
  }

  function buildCarousel(facts) {
    carouselIndex = 0;

    carouselTrack.innerHTML = "";
    facts.forEach((fact, i) => {
      const slide = document.createElement("div");
      slide.className =
        "carousel__slide" + (i === 0 ? " carousel__slide--active" : "");

      const card = document.createElement("div");
      card.className = "moon-card";

      const icon = document.createElement("div");
      icon.className = "moon-card__icon";
      icon.textContent = fact.icon;

      const name = document.createElement("h4");
      name.className = "moon-card__name";
      name.textContent = fact.name;

      const factP = document.createElement("p");
      factP.className = "moon-card__fact";
      factP.textContent = fact.fact;

      card.appendChild(icon);
      card.appendChild(name);
      card.appendChild(factP);
      slide.appendChild(card);
      carouselTrack.appendChild(slide);
    });

    carouselDotsContainer.innerHTML = "";
    facts.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.className =
        "carousel__dot" + (i === 0 ? " carousel__dot--active" : "");
      dot.dataset.slide = i;
      dot.setAttribute("tabindex", "0");
      dot.setAttribute("role", "button");
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.addEventListener("click", () => {
        carouselIndex = i;
        updateCarousel();
      });
      dot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          carouselIndex = i;
          updateCarousel();
        }
      });
      carouselDotsContainer.appendChild(dot);
    });

    updateCarousel();
  }

  function updateCarousel() {
    const slides = carouselTrack.querySelectorAll(".carousel__slide");
    const dots = carouselDotsContainer.querySelectorAll(".carousel__dot");

    carouselTrack.style.transform =
      "translateX(-" + carouselIndex * 100 + "%)";

    slides.forEach((slide, i) => {
      slide.classList.toggle("carousel__slide--active", i === carouselIndex);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("carousel__dot--active", i === carouselIndex);
    });
  }

  // ===================================================================
  //  RESET
  // ===================================================================

  function resetQuiz() {
    currentQuestion = 0;
    answers.fill(null);
    matchedPlanet = null;
    carouselIndex = 0;
    isTransitioning = false;

    const root = document.documentElement;
    root.style.setProperty("--accent-start", DEFAULT_THEME.accentStart);
    root.style.setProperty("--accent-end", DEFAULT_THEME.accentEnd);
    root.style.setProperty("--accent-glow", DEFAULT_THEME.accentGlow);
    root.style.setProperty("--accent-glow-cyan", DEFAULT_THEME.accentGlowAlt);

    // Reset visibility
    resultCard.hidden = false;
    carouselCard.hidden = false;
    loadingOverlay.hidden = true;
    errorCard.hidden = true;

    showSection("hero");
  }

  // ===================================================================
  //  EVENT LISTENERS
  // ===================================================================

  btnStart.addEventListener("click", () => {
    renderQuestion();
    showSection("quiz");
  });

  btnNext.addEventListener("click", () => {
    if (isTransitioning) return;
    if (answers[currentQuestion] === null) return;

    if (currentQuestion < QUESTIONS.length - 1) {
      currentQuestion++;
      transitionQuestion("next");
    } else {
      const winner = calculateResult();
      renderResult(winner);
    }
  });

  btnPrev.addEventListener("click", () => {
    if (isTransitioning) return;
    if (currentQuestion > 0) {
      currentQuestion--;
      transitionQuestion("prev");
    }
  });

  btnRestart.addEventListener("click", () => {
    resetQuiz();
  });

  // Retry button — re-fetch API data
  btnRetry.addEventListener("click", () => {
    if (matchedPlanet) {
      renderResult(matchedPlanet);
    }
  });

  // Carousel navigation
  carouselNextBtn.addEventListener("click", () => {
    const slides = carouselTrack.querySelectorAll(".carousel__slide");
    if (slides.length === 0) return;
    carouselIndex = (carouselIndex + 1) % slides.length;
    updateCarousel();
  });

  carouselPrevBtn.addEventListener("click", () => {
    const slides = carouselTrack.querySelectorAll(".carousel__slide");
    if (slides.length === 0) return;
    carouselIndex =
      (carouselIndex - 1 + slides.length) % slides.length;
    updateCarousel();
  });
})();
