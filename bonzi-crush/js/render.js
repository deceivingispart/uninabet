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
