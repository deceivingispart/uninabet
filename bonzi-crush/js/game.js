// ---------- Pontuação e cascata ----------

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

// ---------- Troca ----------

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

function startGame() {
  do {
    fillBoard();
  } while (findMatches().length > 0);

  render();
}

preloadImages(startGame);
