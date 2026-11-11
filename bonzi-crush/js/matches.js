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
