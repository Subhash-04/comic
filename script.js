// Game State Management
let currentLevel = 0;
let gameScore = 0;
let selectedSituation = null;
let foundWords = [];
let isDrawing = false;
let currentTool = "pen";
let currentColor = "#000000";

// Word Search Grid - 6x6 with words in multiple directions
const wordSearchGrid = [
  ["L", "A", "S", "E", "R", "X"],
  ["C", "S", "B", "W", "M", "T"],
  ["L", "W", "U", "I", "N", "R"],
  ["A", "E", "T", "I", "E", "A"],
  ["W", "R", "S", "U", "T", "I"],
  ["M", "E", "T", "A", "L", "N"],
];

const wordsToFind = ["LASER", "CLAW", "TRAIN", "SUIT", "METAL"];
const wordPositions = {
  LASER: [
    { row: 0, col: 0 }, // L
    { row: 0, col: 1 }, // A
    { row: 0, col: 2 }, // S
    { row: 0, col: 3 }, // E
    { row: 0, col: 4 }, // R
  ], // Horizontal
  CLAW: [
    { row: 1, col: 0 }, // C
    { row: 2, col: 0 }, // L
    { row: 3, col: 0 }, // A
    { row: 4, col: 0 }, // W
  ], // Vertical
  TRAIN: [
    { row: 1, col: 5 }, // T
    { row: 2, col: 5 }, // R
    { row: 3, col: 5 }, // A
    { row: 4, col: 5 }, // I
    { row: 5, col: 5 }, // N
  ], // Vertical
  SUIT: [
    { row: 4, col: 2 }, // S
    { row: 4, col: 3 }, // U
    { row: 4, col: 4 }, // I
    { row: 3, col: 3 }, // T (diagonal up)
  ], // Mixed
  METAL: [
    { row: 5, col: 0 }, // M
    { row: 5, col: 1 }, // E
    { row: 5, col: 2 }, // T
    { row: 5, col: 3 }, // A
    { row: 5, col: 4 }, // L
  ], // Horizontal
};

// Screen Management
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.remove("active");
  });
  document.getElementById(screenId).classList.add("active");
}

function startGame() {
  currentLevel = 1;
  gameScore = 0;
  showScreen("level1");
  initializeLevel1();
}

function showInstructions() {
  showScreen("instructions");
}

function backToMenu() {
  showScreen("main-menu");
}

function nextLevel(level) {
  currentLevel = level;
  showScreen(`level${level}`);

  switch (level) {
    case 2:
      initializeLevel2();
      break;
    case 3:
      initializeLevel3();
      break;
    case 4:
      initializeLevel4();
      break;
  }
}

function previousLevel(level) {
  currentLevel = level;
  showScreen(`level${level}`);
}

// Level 1: Situation Detection - 3 Sub-levels (no input required)
function initializeLevel1() {
  showSlide('level-intro-slide');
  gameScore++; // Award point for completing Level 1
}

function showSubLevel(subLevel) {
  showSlide(subLevel);
}

// Level 2: Hero Identification (no input required)
function initializeLevel2() {
  showSlide('level-intro-slide');
  gameScore++; // Award point for completing Level 2
}

function showHeroSlide(slideType) {
  const slideMap = {
    'mystery': 'hero-mystery-slide',
    'reveal': 'hero-reveal-slide', 
    'choice': 'hero-choice-slide'
  };
  
  const slideId = slideMap[slideType];
  if (slideId) {
    showSlide(slideId);
  }
}

// Level 3: Word Search (no answer required to proceed)
function initializeLevel3() {
  foundWords = [];
  createWordSearchGrid();
  updateFoundWordsDisplay();
  gameScore++; // Award point for reaching Level 3
}

function createWordSearchGrid() {
  const gridContainer = document.getElementById("letter-grid");
  gridContainer.innerHTML = "";

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      const cell = document.createElement("div");
      cell.className = "letter-cell";
      cell.textContent = wordSearchGrid[row][col];
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.addEventListener("click", () => selectLetter(row, col));
      gridContainer.appendChild(cell);
    }
  }
}

let selectedLetters = [];

function selectLetter(row, col) {
  const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  const position = { row, col };

  // Check if already selected
  const existingIndex = selectedLetters.findIndex(
    (pos) => pos.row === row && pos.col === col
  );

  if (existingIndex > -1) {
    // Deselect
    selectedLetters.splice(existingIndex, 1);
    cell.classList.remove("selected");
  } else {
    // Select
    selectedLetters.push(position);
    cell.classList.add("selected");
  }

  checkForWord();
}

function checkForWord() {
  // Check for words of different lengths
  for (const word of wordsToFind) {
    if (!foundWords.includes(word)) {
      const wordPos = wordPositions[word];
      if (selectedLetters.length === wordPos.length) {
        if (
          arraysEqual(
            selectedLetters.sort(comparePositions),
            wordPos.sort(comparePositions)
          )
        ) {
          foundWords.push(word);
          markWordAsFound(word);
          showFeedback(`Found "${word}"!`, "success");
          updateFoundWordsDisplay();
          
          // Clear selection
          selectedLetters = [];
          document.querySelectorAll(".letter-cell").forEach((cell) => {
            cell.classList.remove("selected");
          });
          
          // Show completion message if all words found (but don't require it)
          if (foundWords.length === wordsToFind.length) {
            showFeedback("Amazing! You found all the words!", "success");
          }
          return;
        }
      }
    }
  }
}

function markWordAsFound(word) {
  // Mark grid cells as found
  wordPositions[word].forEach((pos) => {
    const cell = document.querySelector(
      `[data-row="${pos.row}"][data-col="${pos.col}"]`
    );
    cell.classList.add("found");
  });
}

function updateFoundWordsDisplay() {
  const display = document.getElementById('found-words-display');
  display.innerHTML = '';
  
  foundWords.forEach(word => {
    const wordElement = document.createElement('div');
    wordElement.className = 'found-word-item';
    wordElement.textContent = word;
    display.appendChild(wordElement);
  });
}

function arraysEqual(a, b) {
  return (
    a.length === b.length &&
    a.every((val, i) => val.row === b[i].row && val.col === b[i].col)
  );
}

function comparePositions(a, b) {
  if (a.row !== b.row) return a.row - b.row;
  return a.col - b.col;
}

// Level 4: Drawing
function initializeLevel4() {
  const canvas = document.getElementById("drawing-canvas");
  const ctx = canvas.getContext("2d");

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Set up drawing
  canvas.addEventListener("mousedown", startDrawing);
  canvas.addEventListener("mousemove", draw);
  canvas.addEventListener("mouseup", stopDrawing);
  canvas.addEventListener("mouseout", stopDrawing);

  // Touch events for mobile
  canvas.addEventListener("touchstart", handleTouch);
  canvas.addEventListener("touchmove", handleTouch);
  canvas.addEventListener("touchend", stopDrawing);
}

function startDrawing(e) {
  isDrawing = true;
  const rect = e.target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const ctx = e.target.getContext("2d");
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function draw(e) {
  if (!isDrawing) return;

  const rect = e.target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const ctx = e.target.getContext("2d");
  ctx.lineWidth = currentTool === "eraser" ? 20 : 3;
  ctx.lineCap = "round";
  ctx.strokeStyle = currentTool === "eraser" ? "#FFFFFF" : currentColor;

  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function stopDrawing() {
  isDrawing = false;
}

function handleTouch(e) {
  e.preventDefault();
  const touch = e.touches[0];
  const mouseEvent = new MouseEvent(
    e.type === "touchstart"
      ? "mousedown"
      : e.type === "touchmove"
      ? "mousemove"
      : "mouseup",
    {
      clientX: touch.clientX,
      clientY: touch.clientY,
    }
  );
  e.target.dispatchEvent(mouseEvent);
}

function setTool(tool) {
  currentTool = tool;
  document
    .querySelectorAll(".tool-btn")
    .forEach((btn) => btn.classList.remove("active"));
  // Fix deprecated event usage
  document.querySelector(`[onclick="setTool('${tool}')"]`).classList.add("active");
}

function setColor(color) {
  currentColor = color;
}

function clearCanvas() {
  const canvas = document.getElementById("drawing-canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function finishGame() {
  gameScore++; // Award point for completing drawing level
  showGameComplete();
}

// Game Complete
function showGameComplete() {
  showScreen("game-complete");
}

function restartGame() {
  gameScore = 0;
  currentLevel = 0;
  foundWords = [];
  selectedSituation = null;
  startGame();
}

// Utility Functions
function showFeedback(message, type) {
  // Create feedback element
  const feedback = document.createElement("div");
  feedback.className = `feedback ${type}`;
  feedback.textContent = message;
  feedback.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === "success" ? "#4ecdc4" : "#ff6b6b"};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        border: 3px solid #333;
        font-weight: bold;
        z-index: 1000;
        animation: slideDown 0.5s ease-out;
    `;

  document.body.appendChild(feedback);

  // Remove after 3 seconds
  setTimeout(() => {
    feedback.remove();
  }, 3000);
}

// Add CSS animation for feedback
const style = document.createElement("style");
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
`;
document.head.appendChild(style);

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", function () {
  showScreen("main-menu");
});
// Slide Navigation System
function showSlide(slideId) {
  // Hide all slides in the current screen
  const currentScreen = document.querySelector('.screen.active');
  if (currentScreen) {
    const slides = currentScreen.querySelectorAll('.slide');
    slides.forEach(slide => {
      slide.classList.remove('active');
    });
    
    // Show the requested slide
    const targetSlide = currentScreen.querySelector(`#${slideId}`) || 
                       currentScreen.querySelector(`.${slideId}`);
    if (targetSlide) {
      targetSlide.classList.add('active');
    }
  }
}

// Enhanced showSubLevel function for slide system
function showSubLevel(subLevel) {
  showSlide(subLevel);
}

// Enhanced showHeroSlide function for slide system  
function showHeroSlide(slideType) {
  const slideMap = {
    'mystery': 'hero-mystery-slide',
    'reveal': 'hero-reveal-slide',
    'hero2': 'hero2-reveal-slide',
    'choice': 'hero-choice-slide'
  };
  
  const slideId = slideMap[slideType];
  if (slideId) {
    showSlide(slideId);
  }
}

// Initialize slides when level starts
function initializeLevel1() {
  showSlide('level-intro-slide');
  gameScore++; // Award point for completing Level 1
}

function initializeLevel2() {
  showSlide('level-intro-slide');
  gameScore++; // Award point for completing Level 2
}