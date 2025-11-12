const BOARD_SIZE = 10;
const SHIPS = [
  { name: "Carrier", size: 5 },
  { name: "Battleship", size: 4 },
  { name: "Cruiser", size: 3 },
  { name: "Submarine", size: 3 },
  { name: "Destroyer", size: 2 },
];

let playerBoard = [];
let computerBoard = [];
let playerShips = [];
let computerShips = [];
let gameOver = false;
let playerHits = 0;
let computerHits = 0;

function initGame() {
  playerBoard = createEmptyBoard();
  computerBoard = createEmptyBoard();
  playerShips = [];
  computerShips = [];
  gameOver = false;
  playerHits = 0;
  computerHits = 0;

  placeShipsRandomly(playerBoard, playerShips);
  placeShipsRandomly(computerBoard, computerShips);

  renderBoard("computerBoard", computerBoard, false);
  renderBoard("playerBoard", playerBoard, true);

  document.getElementById("message").textContent = "";
  updateStats();
}

function createEmptyBoard() {
  return Array(BOARD_SIZE)
    .fill(null)
    .map(() => Array(BOARD_SIZE).fill(0));
}

function placeShipsRandomly(board, ships) {
  SHIPS.forEach((ship) => {
    let placed = false;
    while (!placed) {
      const horizontal = Math.random() < 0.5;
      const row = Math.floor(Math.random() * BOARD_SIZE);
      const col = Math.floor(Math.random() * BOARD_SIZE);

      if (canPlaceShip(board, row, col, ship.size, horizontal)) {
        placeShip(board, ships, row, col, ship.size, horizontal, ship.name);
        placed = true;
      }
    }
  });
}

function canPlaceShip(board, row, col, size, horizontal) {
  if (horizontal) {
    if (col + size > BOARD_SIZE) return false;
    for (let i = 0; i < size; i++) {
      if (board[row][col + i] !== 0) return false;
    }
  } else {
    if (row + size > BOARD_SIZE) return false;
    for (let i = 0; i < size; i++) {
      if (board[row + i][col] !== 0) return false;
    }
  }
  return true;
}

function placeShip(board, ships, row, col, size, horizontal, name) {
  const positions = [];
  for (let i = 0; i < size; i++) {
    if (horizontal) {
      board[row][col + i] = 1;
      positions.push([row, col + i]);
    } else {
      board[row + i][col] = 1;
      positions.push([row + i, col]);
    }
  }
  ships.push({ name, positions, hits: 0 });
}

function renderBoard(elementId, board, showShips) {
  const boardElement = document.getElementById(elementId);
  boardElement.innerHTML = "";

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = row;
      cell.dataset.col = col;

      if (board[row][col] === 1 && showShips) {
        cell.classList.add("ship");
      } else if (board[row][col] === 2) {
        cell.classList.add("hit");
      } else if (board[row][col] === 3) {
        cell.classList.add("miss");
      }

      if (
        elementId === "computerBoard" &&
        board[row][col] !== 2 &&
        board[row][col] !== 3
      ) {
        cell.addEventListener("click", () => handlePlayerAttack(row, col));
      }

      boardElement.appendChild(cell);
    }
  }
}

function handlePlayerAttack(row, col) {
  if (
    gameOver ||
    computerBoard[row][col] === 2 ||
    computerBoard[row][col] === 3
  )
    return;

  if (computerBoard[row][col] === 1) {
    computerBoard[row][col] = 2;
    playerHits++;
    checkShipSunk(computerShips, row, col, "computer");
    document.getElementById("message").textContent = "Hit! 🎯";
  } else {
    computerBoard[row][col] = 3;
    document.getElementById("message").textContent = "Miss! 💨";
  }

  renderBoard("computerBoard", computerBoard, false);
  updateStats();

  if (checkWin(computerShips)) {
    endGame("🎉 You Win! All enemy ships destroyed! 🎉");
    return;
  }

  setTimeout(computerAttack, 1000);
}

function computerAttack() {
  if (gameOver) return;

  let row, col;
  do {
    row = Math.floor(Math.random() * BOARD_SIZE);
    col = Math.floor(Math.random() * BOARD_SIZE);
  } while (playerBoard[row][col] === 2 || playerBoard[row][col] === 3);

  if (playerBoard[row][col] === 1) {
    playerBoard[row][col] = 2;
    computerHits++;
    checkShipSunk(playerShips, row, col, "player");
    document.getElementById("message").textContent = "Enemy hit your ship! 💥";
  } else {
    playerBoard[row][col] = 3;
    document.getElementById("message").textContent = "Enemy missed!";
  }

  renderBoard("playerBoard", playerBoard, true);
  updateStats();

  if (checkWin(playerShips)) {
    endGame("💀 Game Over! All your ships were destroyed! 💀");
  }
}

function checkShipSunk(ships, row, col, player) {
  for (let ship of ships) {
    for (let pos of ship.positions) {
      if (pos[0] === row && pos[1] === col) {
        ship.hits++;
        if (ship.hits === ship.positions.length) {
          document.getElementById(
            "message"
          ).textContent += ` ${ship.name} sunk! 🚢`;
        }
        return;
      }
    }
  }
}

function checkWin(ships) {
  return ships.every((ship) => ship.hits === ship.positions.length);
}

function endGame(msg) {
  gameOver = true;
  document.getElementById("message").textContent = msg;
}

function updateStats() {
  document.getElementById("playerHits").textContent = playerHits;
  document.getElementById("computerHits").textContent = computerHits;
  const shipsLeft = computerShips.filter(
    (ship) => ship.hits < ship.positions.length
  ).length;
  document.getElementById("shipsLeft").textContent = shipsLeft;
}

function resetGame() {
  initGame();
}

initGame();
