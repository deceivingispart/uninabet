let board = []; // board[row][col]
let score = 0;
let selectedTile = null;
let isBusy = false;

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

function swapTiles(first, second) {
  const temp = board[first.row][first.col];
  board[first.row][first.col] = board[second.row][second.col];
  board[second.row][second.col] = temp;
}
