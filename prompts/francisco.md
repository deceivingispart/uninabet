```
    make a "Flappy Bird betting" crash game with a canvas loop, gravity, procedural pipes and a live multiplier
    split it in index.html, style.css and app.js, use Tailwind via CDN for the layout
    start with a fake balance of R$ 1.000,00, deduct the bet when the flight starts
    multiplier goes 0.00x -> 0.99x in the first 4 seconds (red), then grows exponentially from 1.00x (green/gold)
    the action button turns into CASH OUT during the flight: payout = bet * current multiplier
    if the bird hits a pipe, the ceiling or the ground, the bet is lost
    <div class="game">
          <aside class="panel">
            <div class="balance">R$ 1.000,00</div>
            <div class="bet">
              <input id="betInput" type="number" value="10.00" />
              <button>½</button>
              <button>2×</button>
              <button>Máx</button>
            </div>
            <button id="actionBtn">Iniciar Voo</button>
            <ul class="history">
              <li>0.45x · -R$ 10,00</li>
              <li>2.31x · +R$ 13,10</li>
            </ul>
          </aside>
          <main class="stage">
            <canvas id="gameCanvas"></canvas>
          </main>
        </div>

```

```
    add a configurable keyboard key for CASH OUT, because clicking the button while flying is too hard
    default key is C, pressing it during the flight cashes out instantly
    an "Alterar" button listens for the next key (Esc cancels, Space is blocked because it flaps)
    save the chosen key in localStorage and show it on the button: CASH OUT [C]
    <div class="cash-key">
          <span>Tecla de Cash Out</span>
          <kbd id="cashKeyLabel">C</kbd>
          <button id="cashKeyBtn">Alterar</button>
        </div>

```