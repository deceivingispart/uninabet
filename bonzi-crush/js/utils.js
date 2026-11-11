function wait(milliseconds) {
  return new Promise(function (resolve) {
    setTimeout(resolve, milliseconds);
  });
}

function randomSymbol() {
  const index = Math.floor(Math.random() * SYMBOLS.length);
  return SYMBOLS[index];
}

function isImage(symbol) {
  const extensions = [".png", ".gif", ".jpg", ".jpeg", ".webp", ".svg"];

  for (const extension of extensions) {
    if (symbol.endsWith(extension)) {
      return true;
    }
  }

  return false;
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
