/**
 * Prakruti Evaluation App
 * Handles quiz logic, scoring, and UI transitions.
 */

// Questions Database
// Questions designed to differentiate between Vata, Pitta, and Kapha
const questions = [
    {
        id: 1,
        text: "How would you describe your body frame?",
        options: [
            { text: "Thin, lean, prominent joints", dosha: "vata" },
            { text: "Medium build, muscular", dosha: "pitta" },
            { text: "Large, sturdy, heavy build", dosha: "kapha" }
        ]
    },
    {
        id: 2,
        text: "How is your skin texture usually?",
        options: [
            { text: "Dry, rough, cold to touch", dosha: "vata" },
            { text: "Oily, sensitive, warm, reddish", dosha: "pitta" },
            { text: "Smooth, soft, cool, moist", dosha: "kapha" }
        ]
    },
    {
        id: 3,
        text: "What is your hair type?",
        options: [
            { text: "Dry, brittle, frizzy", dosha: "vata" },
            { text: "Fine, straight, early graying/balding", dosha: "pitta" },
            { text: "Thick, lustrous, wavy/curly", dosha: "kapha" }
        ]
    },
    {
        id: 4,
        text: "How is your appetite?",
        options: [
            { text: "Irregular, variable", dosha: "vata" },
            { text: "Strong, must eat on time", dosha: "pitta" },
            { text: "Low but steady, easy to skip meals", dosha: "kapha" }
        ]
    },
    {
        id: 5,
        text: "How do you react to weather?",
        options: [
            { text: "Dislike cold and wind", dosha: "vata" },
            { text: "Dislike heat and humidity", dosha: "pitta" },
            { text: "Dislike cold and dampness", dosha: "kapha" }
        ]
    },
    {
        id: 6,
        text: "How is your sleep pattern?",
        options: [
            { text: "Light, interrupted, often insomnia", dosha: "vata" },
            { text: "Moderate, sound, refreshing", dosha: "pitta" },
            { text: "Deep, long, hard to wake up", dosha: "kapha" }
        ]
    },
    {
        id: 7,
        text: "How is your mental activity?",
        options: [
            { text: "Quick, active, restless, many thoughts", dosha: "vata" },
            { text: "Sharp, focused, aggressive at times", dosha: "pitta" },
            { text: "Calm, slow, steady, peaceful", dosha: "kapha" }
        ]
    },
    {
        id: 8,
        text: "How is your memory?",
        options: [
            { text: "Quick to learn, quick to forget", dosha: "vata" },
            { text: "Good detail, sharp memory", dosha: "pitta" },
            { text: "Slow to learn, never forgets", dosha: "kapha" }
        ]
    },
    {
        id: 9,
        text: "How do you typically walk?",
        options: [
            { text: "Fast, light steps", dosha: "vata" },
            { text: "Medium, determined pace", dosha: "pitta" },
            { text: "Slow, steady, heavy steps", dosha: "kapha" }
        ]
    },
    {
        id: 10,
        text: "What is your typical emotional temperament?",
        options: [
            { text: "Anxious, fearful, changing moods", dosha: "vata" },
            { text: "Irritable, angry, intense", dosha: "pitta" },
            { text: "Calm, affectionate, attached", dosha: "kapha" }
        ]
    }
];

// State
let currentQuestionIndex = 0;
let scores = {
    vata: 0,
    pitta: 0,
    kapha: 0
};
// Store answers to allow changing mind if we add back button functionality fully
let answers = new Array(questions.length).fill(null);

// DOM Elements
const landingView = document.getElementById('landing');
const quizView = document.getElementById('quiz');
const resultView = document.getElementById('result');

const startBtn = document.getElementById('start-btn');
const prevBtn = document.getElementById('prev-btn');
const questionCard = document.getElementById('question-card');
const progressBar = document.getElementById('progress-bar');
const restartBtn = document.getElementById('restart-btn');

// Event Listeners
startBtn.addEventListener('click', startQuiz);
prevBtn.addEventListener('click', goBack);
restartBtn.addEventListener('click', resetQuiz);

function startQuiz() {
    landingView.classList.add('hidden');
    quizView.classList.remove('hidden');
    renderQuestion();
}

function renderQuestion() {
    const question = questions[currentQuestionIndex];

    // Update Progress
    const progress = ((currentQuestionIndex) / questions.length) * 100;
    progressBar.style.width = `${progress}%`;

    // Render Card
    // Using a fade effect manually if desired, but CSS animation 'fadeIn' handles enter.
    questionCard.innerHTML = `
        <h2 class="question-text">${question.text}</h2>
        <div class="options-grid">
            ${question.options.map((opt, idx) => `
                <button class="option-btn" onclick="handleAnswer('${opt.dosha}')">
                    <span>${opt.text}</span>
                    <span class="indicator"></span>
                </button>
            `).join('')}
        </div>
    `;

    // Update controls
    prevBtn.disabled = currentQuestionIndex === 0;
}

// Global scope for onclick in template literal
window.handleAnswer = function (dosha) {
    // Save answer
    answers[currentQuestionIndex] = dosha;

    // Move to next
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        // Small delay for visual feedback could be added here
        renderQuestion();
    } else {
        finishQuiz();
    }
};

function goBack() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
}

function finishQuiz() {
    calculateScores();
    showResults();
}

function calculateScores() {
    // Reset scores
    scores = { vata: 0, pitta: 0, kapha: 0 };
    answers.forEach(dosha => {
        if (dosha && scores[dosha] !== undefined) {
            scores[dosha]++;
        }
    });
}

function showResults() {
    quizView.classList.add('hidden');
    resultView.classList.remove('hidden');

    // Find dominant
    const sortedDoshas = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const dominant = sortedDoshas[0][0]; // 'vata', 'pitta', or 'kapha'
    const maxScore = sortedDoshas[0][1];

    // Check for ties
    const ties = sortedDoshas.filter(d => d[1] === maxScore);
    let resultTitle = "";

    if (ties.length > 1) {
        const names = ties.map(t => capitalize(t[0])).join('-');
        resultTitle = names;
    } else {
        resultTitle = capitalize(dominant);
    }

    document.getElementById('dosha-title').textContent = resultTitle;
    document.getElementById('dosha-desc').textContent = getDoshaDescription(dominant); // Just primary for now

    // Render breakdown chart
    renderChart(scores);

    // Render tips
    renderTips(dominant);
}

function renderChart(scores) {
    const container = document.getElementById('chart-container');
    const total = questions.length;

    container.innerHTML = Object.entries(scores).map(([k, v]) => `
        <div style="margin-bottom: 0.5rem">
            <div style="display:flex; justify-content:space-between; font-size: 0.9rem; margin-bottom: 0.2rem">
                <span>${capitalize(k)}</span>
                <span>${Math.round((v / total) * 100)}%</span>
            </div>
            <div style="width:100%; height:8px; background:rgba(0,0,0,0.1); border-radius:4px; overflow:hidden">
                <div style="width:${(v / total) * 100}%; height:100%; background:var(--${k}-color)"></div>
            </div>
        </div>
    `).join('');
}

function renderTips(dosha) {
    const tips = {
        vata: ["Keep warm and calm", "Eat warm, oily, cooked foods", "Maintain a regular routine", "Avoid cold and raw foods"],
        pitta: ["Stay cool", "Eat sweet, bitter, and astringent foods", "Enjoy nature and water", "Avoid spicy and fried foods"],
        kapha: ["Stay active and stimulated", "Eat warm, light, spicy foods", "Wake up early", "Avoid heavy, oily, and sweet foods"]
    };

    const list = document.getElementById('recommendation-list');
    list.innerHTML = tips[dosha].map(t => `<li>${t}</li>`).join('');
}

function getDoshaDescription(dosha) {
    const desc = {
        vata: "Vata is governed by air and ether. You are creative, energetic, and quick, but may tend towards anxiety and dryness when out of balance.",
        pitta: "Pitta is governed by fire and water. You are clear-minded, determined, and organized, but may prone to anger and overheating.",
        kapha: "Kapha is governed by earth and water. You are calm, loving, and strong, but may tend towards lethargy and attachment."
    };
    return desc[dosha];
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function resetQuiz() {
    currentQuestionIndex = 0;
    answers.fill(null);
    resultView.classList.add('hidden');
    landingView.classList.remove('hidden');
}
