const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("statusText");
const resetBtn = document.getElementById("resetBtn");
const pvpBtn = document.getElementById("pvpBtn");
const aiBtn = document.getElementById("aiBtn");
const winLine = document.getElementById("winLine");
const resultModal = document.getElementById("resultModal");
const modalBadge = document.getElementById("modalBadge");
const modalTitle = document.getElementById("modalTitle");
const modalPlayAgain = document.getElementById("modalPlayAgain");

const WIN_COMBOS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Coordinates in 300x300 SVG space for each winning combo
const WIN_COORDS = [
  [22, 50, 278, 50],
  [22, 150, 278, 150],
  [22, 250, 278, 250],
  [50, 22, 50, 278],
  [150, 22, 150, 278],
  [250, 22, 250, 278],
  [25, 25, 275, 275],
  [275, 25, 25, 275],
];

let boardState = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let vsAI = false;

function renderMarker(cell, player) {
  const marker = document.createElement("span");
  marker.className = player === "X" ? "marker-x" : "marker-o";
  cell.appendChild(marker);
  cell.disabled = true;
}

function showResultModal(badge, title) {
  modalBadge.textContent = badge;
  modalTitle.textContent = title;
  setTimeout(() => {
    resultModal.hidden = false;
  }, 420);
}

function drawWinLine(comboIndex) {
  const [x1, y1, x2, y2] = WIN_COORDS[comboIndex];
  winLine.setAttribute("x1", x1);
  winLine.setAttribute("y1", y1);
  winLine.setAttribute("x2", x2);
  winLine.setAttribute("y2", y2);
  requestAnimationFrame(() => winLine.classList.add("show"));
}

function checkResult() {
  for (let i = 0; i < WIN_COMBOS.length; i++) {
    const combo = WIN_COMBOS[i];
    const [a, b, c] = combo;
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      combo.forEach((idx) => cells[idx].classList.add("win"));
      drawWinLine(i);
      const winnerText =
        vsAI && boardState[a] === "O"
          ? "AI Wins!"
          : `Player ${boardState[a]} Wins!`;
      statusText.textContent = winnerText;
      gameActive = false;
      cells.forEach((cell) => (cell.disabled = true));
      showResultModal("Winner", winnerText);
      return true;
    }
  }

  if (!boardState.includes("")) {
    statusText.textContent = "It's a Draw!";
    gameActive = false;
    showResultModal("Tie Game", "It's a Draw!");
    return true;
  }

  return false;
}

function findBestMove() {
  // 1. Win if possible
  for (const [a, b, c] of WIN_COMBOS) {
    const line = [boardState[a], boardState[b], boardState[c]];
    if (line.filter((v) => v === "O").length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }
  // 2. Block player X from winning
  for (const [a, b, c] of WIN_COMBOS) {
    const line = [boardState[a], boardState[b], boardState[c]];
    if (line.filter((v) => v === "X").length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }
  // 3. Take center if free
  if (boardState[4] === "") return 4;

  // 4. Take any available corner or side
  const available = boardState
    .map((val, idx) => (val === "" ? idx : null))
    .filter((idx) => idx !== null);
  return available[Math.floor(Math.random() * available.length)];
}

function makeMove(index, player) {
  boardState[index] = player;
  renderMarker(cells[index], player);

  if (checkResult()) return;

  currentPlayer = player === "X" ? "O" : "X";
  statusText.textContent =
    vsAI && currentPlayer === "O"
      ? "AI is thinking..."
      : `Player ${currentPlayer}'s Turn`;
}

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (!gameActive || boardState[index] !== "") return;
  if (vsAI && currentPlayer === "O") return;

  makeMove(index, currentPlayer);

  if (vsAI && gameActive && currentPlayer === "O") {
    setTimeout(() => {
      if (!gameActive) return;
      const aiIndex = findBestMove();
      if (aiIndex !== undefined) {
        makeMove(aiIndex, "O");
      }
    }, 320);
  }
}

function resetGame() {
  boardState = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  statusText.textContent = "Player X's Turn";
  resultModal.hidden = true;
  winLine.classList.remove("show");
  cells.forEach((cell) => {
    cell.innerHTML = "";
    cell.disabled = false;
    cell.classList.remove("win");
  });
}

pvpBtn.addEventListener("click", () => {
  vsAI = false;
  pvpBtn.classList.add("active");
  aiBtn.classList.remove("active");
  resetGame();
});

aiBtn.addEventListener("click", () => {
  vsAI = true;
  aiBtn.classList.add("active");
  pvpBtn.classList.remove("active");
  resetGame();
});

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
resetBtn.addEventListener("click", resetGame);
modalPlayAgain.addEventListener("click", resetGame);
