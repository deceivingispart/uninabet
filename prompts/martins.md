```
    make it roll like a real slot machine with key-frames
    <div class="slot-machine">
          <div class="visor">
            <div class="slot">
              <div class="emojis">
                <span>🍊</span>
                <span>💰</span>
                <span>🧧</span>
                <span>🎓</span>
              </div>
            </div>
            <div class="slot">
              <div class="emojis">
                <span>💰</span>
                <span>🧧</span>
                <span>🍊</span>
                <span>🎓</span>
              </div>
            </div>
            <div class="slot">
              <div class="emojis">
                <span>🧧</span>
                <span>🍊</span>
                <span>💰</span>
                <span>🎓</span>
              </div>
            </div>
          </div>

```
---
```
  claude, separa esse arquivo em modulos pra mim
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
  } ...
```
> o prompt acima tinha aproximadamente 400 linhas de código, removi metade pra não ficar um arquivo gigante, mas, da pra ver o conteúdo gerado simplesmente olhando os arquivos adicionados em `bonzi-crush/js` no commit