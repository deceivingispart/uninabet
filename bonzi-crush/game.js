const ROWS = 8;
const COLS = 8;
const SYMBOLS = ["🍎", "🍋", "sprites/trigo.webp", "sprites/bonzi.gif"];

const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const comboElement = document.getElementById("combo");

let board = []; // board[row][col] guarda um emoji
let score = 0;
let selectedTile = null;
let isBusy = false; // trava o jogo enquanto os itens "estouram"

function isImage(symbol) {
  const extensions = [".png", ".gif", ".jpg", ".jpeg", ".webp", ".svg"];

  for (const extension of extensions) {
    if (symbol.endsWith(extension)) {
      return true;
    }
  }

  return false;
}

function wait(milliseconds) {
  return new Promise(function (resolve) {
    setTimeout(resolve, milliseconds);
  });
}

function randomSymbol() {
  const index = Math.floor(Math.random() * SYMBOLS.length);
  return SYMBOLS[index];
}

function isSelected(row, col) {
  if (selectedTile === null) {
    return false;
  }
  return selectedTile.row === row && selectedTile.col === col;
}

function isInList(list, row, col) {
  for (const position of list) {
    if (position.row === row && position.col === col) {
      return true;
    }
  }
  return false;
}

function addToList(list, row, col) {
  if (!isInList(list, row, col)) {
    list.push({ row: row, col: col });
  }
}

function areNeighbors(first, second) {
  const rowDistance = Math.abs(first.row - second.row);
  const colDistance = Math.abs(first.col - second.col);
  return rowDistance + colDistance === 1;
}

function createSymbolContent(symbol) {
  if (isImage(symbol)) {
    const image = document.createElement("img");
    image.src = symbol;
    return image;
  }

  const text = document.createElement("span");
  text.textContent = symbol;
  return text;
}

function createTileElement(row, col, matches) {
  const element = document.createElement("div");
  element.className = "tile";

  const content = createSymbolContent(board[row][col]);
  element.appendChild(content);

  if (isSelected(row, col)) {
    element.classList.add("selected");
  }

  if (isInList(matches, row, col)) {
    element.classList.add("pop");
  }

  element.onclick = function () {
    onTileClick(row, col);
  };

  return element;
}

function render(matches = []) {
  boardElement.innerHTML = "";

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const tileElement = createTileElement(row, col, matches);
      boardElement.appendChild(tileElement);
    }
  }
}

function preloadImages(callback) {
  const imagePaths = [];

  for (const symbol of SYMBOLS) {
    if (isImage(symbol)) {
      imagePaths.push(symbol);
    }
  }

  // Se não tem nenhuma imagem, já pode começar
  if (imagePaths.length === 0) {
    callback();
    return;
  }

  let loaded = 0;

  for (const path of imagePaths) {
    const image = new Image();

    image.onload = function () {
      loaded = loaded + 1;

      if (loaded === imagePaths.length) {
        callback();
      }
    };

    image.src = path;
  }
}

// ---------- Achar matches ----------

function findHorizontalMatches(matches) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS - 2; col++) {
      const first = board[row][col];
      const second = board[row][col + 1];
      const third = board[row][col + 2];

      if (first === null) {
        continue;
      }

      if (first === second && first === third) {
        addToList(matches, row, col);
        addToList(matches, row, col + 1);
        addToList(matches, row, col + 2);
      }
    }
  }
}

function findVerticalMatches(matches) {
  for (let row = 0; row < ROWS - 2; row++) {
    for (let col = 0; col < COLS; col++) {
      const first = board[row][col];
      const second = board[row + 1][col];
      const third = board[row + 2][col];

      if (first === null) {
        continue;
      }

      if (first === second && first === third) {
        addToList(matches, row, col);
        addToList(matches, row + 1, col);
        addToList(matches, row + 2, col);
      }
    }
  }
}

function findMatches() {
  const matches = [];
  findHorizontalMatches(matches);
  findVerticalMatches(matches);
  return matches;
}

// ---------- Remover e fazer cair ----------

function removeMatches(matches) {
  for (const position of matches) {
    board[position.row][position.col] = null;
  }
}

// Pega as peças que sobraram na coluna, empilha embaixo
// e completa o topo com peças novas
function dropColumn(col) {
  const remaining = [];

  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] !== null) {
      remaining.push(board[row][col]);
    }
  }

  while (remaining.length < ROWS) {
    remaining.push(randomSymbol());
  }

  for (let i = 0; i < ROWS; i++) {
    const row = ROWS - 1 - i;
    board[row][col] = remaining[i];
  }
}

function applyGravity() {
  for (let col = 0; col < COLS; col++) {
    dropColumn(col);
  }
}

// ---------- Cascata ----------

function updateScore(matches, combo) {
  score = score + matches.length * 10 * combo;
  scoreElement.textContent = score;
  comboElement.textContent = "x" + combo;
}

async function resolveMatches() {
  let combo = 0;
  let matches = findMatches();

  while (matches.length > 0) {
    combo = combo + 1;
    updateScore(matches, combo);

    render(matches); // mostra a animação de explodir
    await wait(300);

    removeMatches(matches);
    applyGravity();
    render();
    await wait(200);

    matches = findMatches(); // a queda pode ter criado novos matches
  }

  comboElement.textContent = "x1";
}

// ---------- Troca de peças ----------

function swapTiles(first, second) {
  const temp = board[first.row][first.col];
  board[first.row][first.col] = board[second.row][second.col];
  board[second.row][second.col] = temp;
}

async function trySwap(first, second) {
  isBusy = true;

  swapTiles(first, second);
  render();
  await wait(200);

  const matches = findMatches();

  if (matches.length > 0) {
    await resolveMatches();
  } else {
    swapTiles(first, second); // não deu match, desfaz a troca
    render();
  }

  isBusy = false;
}

// ---------- Cliques ----------

function onTileClick(row, col) {
  if (isBusy) {
    return;
  }

  const clicked = { row: row, col: col };

  // Primeiro clique: só marca a peça
  if (selectedTile === null) {
    selectedTile = clicked;
    render();
    return;
  }

  // Clicou na mesma peça de novo: desmarca
  if (isSelected(row, col)) {
    selectedTile = null;
    render();
    return;
  }

  // Clicou numa vizinha: tenta trocar
  if (areNeighbors(selectedTile, clicked)) {
    const first = selectedTile;
    selectedTile = null;
    trySwap(first, clicked);
    return;
  }

  // Clicou numa peça longe: ela vira a nova selecionada
  selectedTile = clicked;
  render();
}

// ---------- Início do jogo ----------

function fillBoard() {
  board = [];

  for (let row = 0; row < ROWS; row++) {
    const line = [];

    for (let col = 0; col < COLS; col++) {
      line.push(randomSymbol());
    }

    board.push(line);
  }
}

function startGame() {
  do {
    fillBoard();
  } while (findMatches().length > 0);

  render();
}

startGame();
