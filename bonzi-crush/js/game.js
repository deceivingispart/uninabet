// Bonzi Crush — jogo + menu de aposta. Configs em config.js, banco em db.js.
import { N, SIMBOLOS, CAVEIRA, CAVEIRAS, TEMPO, MARCOS, FAIXAS } from "./config.js";
import { logado, buscarSaldo, cobrar, pagar } from "./db.js";

// ===== ELEMENTOS E ESTADO =====
const $ = (id) => document.getElementById(id);
const scoreEl = $("score"), comboEl = $("combo"), boardEl = $("board");
const overlay = $("overlay");
const statusEl = document.querySelector(".statusbar");
const TEXTO_PADRAO = statusEl.textContent;
const ULTIMO = MARCOS[MARCOS.length - 1][0];

let board = [], score = 0, selected = null, busy = false;
let tempo = 0, progresso = 0, mult = 1, marcos = 0;
let rodando = false, encerrada = false, timer = null, aposta = 0;

// ===== UTILS =====
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fmt = (n) => Number(n).toLocaleString("pt-BR");
const fmtMult = (m) => "x" + String(m).replace(".", ",");
const ehImagem = (s) => /\.(png|gif|jpe?g|webp|svg)$/.test(s);
const sorteia = () => SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
const key = (r, c) => r + "," + c;
const pos = (k) => k.split(",").map(Number);
const faixaDe = (pontos) => FAIXAS.find(([limite]) => pontos < limite)[1];

// ===== TABULEIRO =====
function render(pop = new Set()) {
  boardEl.innerHTML = "";
  board.forEach((linha, r) =>
    linha.forEach((simbolo, c) => {
      const el = document.createElement("div");
      el.className = "tile";
      if (selected && selected.r === r && selected.c === c) el.classList.add("selected");
      if (pop.has(key(r, c))) el.classList.add("pop");

      if (ehImagem(simbolo)) {
        const img = document.createElement("img");
        img.src = simbolo;
        el.append(img);
      } else {
        const span = document.createElement("span");
        span.textContent = simbolo;
        el.append(span);
      }

      el.onclick = () => clique(r, c);
      boardEl.append(el);
    }),
  );
}

function acharMatches() {
  const m = new Set();
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const s = board[r][c];
      if (s === CAVEIRA) continue;
      if (c < N - 2 && board[r][c + 1] === s && board[r][c + 2] === s) {
        [0, 1, 2].forEach((i) => m.add(key(r, c + i)));
      }
      if (r < N - 2 && board[r + 1][c] === s && board[r + 2][c] === s) {
        [0, 1, 2].forEach((i) => m.add(key(r + i, c)));
      }
    }
  }
  return m;
}

// caveiras encostadas em alguma peça do match
function caveirasPerto(m) {
  const achadas = new Set();
  for (const k of m) {
    const [r, c] = pos(k);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (board[r + dr]?.[c + dc] === CAVEIRA) achadas.add(key(r + dr, c + dc));
    }
  }
  return achadas;
}

// tira as peças e faz o resto cair (completa o topo com peças novas, nunca caveira)
function removerECair(remover) {
  for (const k of remover) {
    const [r, c] = pos(k);
    board[r][c] = null;
  }
  for (let c = 0; c < N; c++) {
    const resto = board.map((linha) => linha[c]).filter(Boolean);
    while (resto.length < N) resto.unshift(sorteia());
    resto.forEach((s, r) => (board[r][c] = s));
  }
}

// depois de uma jogada válida, pode surgir uma caveira num lugar aleatório
function sortearCaveira() {
  const atuais = board.flat().filter((s) => s === CAVEIRA).length;
  if (atuais >= CAVEIRAS.max || Math.random() > CAVEIRAS.chance) return;
  board[Math.floor(Math.random() * N)][Math.floor(Math.random() * N)] = CAVEIRA;
}

function preencher() {
  do {
    board = Array.from({ length: N }, () => Array.from({ length: N }, sorteia));
  } while (acharMatches().size > 0);
}

// ===== BARRAS E STATUS =====
function criarMarcos() {
  $("marcos").innerHTML = "";
  MARCOS.forEach(([em, m], i) => {
    const el = document.createElement("div");
    el.className = "marco";
    el.id = "marco-" + i;
    el.dataset.label = fmtMult(m);
    el.style.left = (em / ULTIMO) * 100 + "%";
    $("marcos").append(el);
  });
}

function setProgresso(p) {
  progresso = Math.max(0, p);
  mult = 1;
  marcos = 0;
  MARCOS.forEach(([em, m], i) => {
    const atingido = progresso >= em;
    if (atingido) {
      mult = m;
      marcos++;
    }
    $("marco-" + i).classList.toggle("ativo", atingido);
  });
  $("progress-fill").style.width = Math.min(progresso / ULTIMO, 1) * 100 + "%";
  $("mult").textContent = fmtMult(mult);
}

function desenharTempo() {
  $("time-fill").style.width = (tempo / TEMPO.max) * 100 + "%";
  $("time-fill").classList.toggle("baixo", tempo <= 8);
  $("time-text").textContent = Math.ceil(tempo) + "s";
}

// adrenalina: mostra na barra de status quanto você levaria se acabasse agora
function desenharPagamento() {
  const x = faixaDe(score);
  const ganho = Math.floor(aposta * x);
  statusEl.textContent = x
    ? `Se acabar agora: 🪙 ${fmt(ganho)} (${fmtMult(x)} da aposta)`
    : `Se acabar agora: você perde 🪙 ${fmt(aposta)}`;
}

function mudarTempo(seg) {
  if (!rodando) return;
  tempo = Math.min(TEMPO.max, tempo + seg);
  checarFim();
  desenharTempo();
}

// se o tempo acabou, para a rodada (se ainda está explodindo peças, o trocar() finaliza)
function checarFim() {
  if (tempo > 0) return;
  tempo = 0;
  rodando = false;
  clearInterval(timer);
  if (!busy) finalizar();
}

// ===== JOGADA =====
async function resolver() {
  let combo = 0;
  let m = acharMatches();

  while (m.size > 0) {
    combo++;
    // só o SEU match (combo 1) estoura caveira; a cascata não mexe nelas
    const caveiras = combo === 1 ? caveirasPerto(m) : new Set();

    score += Math.round(m.size * 10 * combo * mult);
    scoreEl.textContent = score;
    comboEl.textContent = "x" + combo;
    desenharPagamento();

    setProgresso(progresso + m.size);
    mudarTempo(TEMPO.match + (combo - 1) * TEMPO.combo);

    if (caveiras.size > 0) {
      setProgresso(progresso - CAVEIRAS.perdaProgresso * caveiras.size);
      mudarTempo(-TEMPO.caveira * caveiras.size);
    }

    const tudo = new Set([...m, ...caveiras]);
    render(tudo); // animação de explodir
    await wait(300);
    removerECair(tudo);
    render();
    await wait(200);

    m = acharMatches(); // a queda pode ter criado novos matches
  }

  comboEl.textContent = "x1";
}

function trocarPecas(a, b) {
  [board[a.r][a.c], board[b.r][b.c]] = [board[b.r][b.c], board[a.r][a.c]];
}

async function trocar(a, b) {
  busy = true;
  trocarPecas(a, b);
  render();
  await wait(200);

  if (acharMatches().size > 0) {
    await resolver();
    sortearCaveira();
    render();
  } else {
    trocarPecas(a, b); // não deu match, desfaz...
    render();
    mudarTempo(-TEMPO.erro); // ...e custa tempo
  }

  busy = false;
  if (!rodando) finalizar();
}

function clique(r, c) {
  if (busy || !rodando) return;
  const clicado = { r, c };

  if (selected && selected.r === r && selected.c === c) {
    selected = null; // clicou na mesma: desmarca
  } else if (selected && Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) {
    const primeira = selected; // vizinha: tenta trocar
    selected = null;
    trocar(primeira, clicado);
    return;
  } else {
    selected = clicado; // primeira peça ou peça longe: marca
  }
  render();
}

// ===== RODADA =====
function preparar() {
  score = 0;
  scoreEl.textContent = 0;
  comboEl.textContent = "x1";
  selected = null;
  tempo = TEMPO.inicial;
  criarMarcos();
  setProgresso(0);
  desenharTempo();
  preencher();
  render();
}

function iniciarRodada() {
  preparar();
  desenharPagamento();
  encerrada = false;
  rodando = true;
  clearInterval(timer);
  timer = setInterval(() => {
    tempo -= 0.1 * (1 + marcos * TEMPO.dreno);
    checarFim();
    desenharTempo();
  }, 100);
}

async function finalizar() {
  if (encerrada) return;
  encerrada = true;
  selected = null;
  render();

  const ganho = Math.floor(aposta * faixaDe(score));
  await pagar(ganho);
  const saldo = await buscarSaldo();
  const lucro = ganho - aposta;
  statusEl.textContent = TEXTO_PADRAO;

  overlay.classList.remove("hidden");
  overlay.innerHTML = `
    <div class="painel">
      <h2>${lucro > 0 ? "Você ganhou!" : lucro === 0 ? "Empatou" : "Você perdeu!"}</h2>
      <p>Pontos: <strong>${fmt(score)}</strong> (mult. final ${fmtMult(mult)})</p>
      <p>Aposta: 🪙 ${fmt(aposta)} → Ganho: <strong>🪙 ${fmt(ganho)}</strong></p>
      <p>Saldo: 🪙 ${fmt(saldo)}</p>
      <button type="button" id="btn-again" class="btn">Jogar de novo</button>
    </div>`;
  $("btn-again").onclick = menuAposta;
}

// ===== MENU DE APOSTA =====
async function menuAposta() {
  overlay.classList.remove("hidden");

  if (!logado()) {
    overlay.innerHTML = `
      <div class="painel">
        <h2>Entre para apostar</h2>
        <p>Você precisa estar logado para usar suas fichas.</p>
        <a class="btn" href="../login.html">Entrar</a>
      </div>`;
    return;
  }

  const saldo = await buscarSaldo();
  const faixas = FAIXAS.map(([limite, x], i) => {
    const de = i ? FAIXAS[i - 1][0] : 0;
    const intervalo = limite === Infinity ? `${fmt(de)}+` : `${fmt(de)}–${fmt(limite - 1)}`;
    return `${intervalo} pts: ${x ? fmtMult(x) : "perde tudo"}`;
  }).join("<br>");

  overlay.innerHTML = `
    <div class="painel">
      <h2>Faça sua aposta</h2>
      <p>Saldo: <strong>🪙 ${fmt(saldo)}</strong></p>
      <input id="aposta-input" type="number" min="1" max="${saldo}" value="${Math.min(10, saldo)}" />
      <div class="atalhos">
        <button type="button" data-v="10">10</button>
        <button type="button" data-v="50">50</button>
        <button type="button" data-v="100">100</button>
        <button type="button" data-v="${saldo}">Tudo</button>
      </div>
      <p id="aposta-erro" class="erro"></p>
      <button type="button" id="btn-jogar" class="btn">Jogar</button>
      <p class="dica">${faixas}</p>
    </div>`;

  overlay.querySelectorAll(".atalhos button").forEach((b) => {
    b.onclick = () => ($("aposta-input").value = b.dataset.v);
  });

  $("btn-jogar").onclick = async () => {
    const valor = Number($("aposta-input").value);
    if (!Number.isInteger(valor) || valor < 1) {
      $("aposta-erro").textContent = "Digite uma aposta inteira, de 1 ficha ou mais.";
      return;
    }

    $("btn-jogar").disabled = true;
    const novoSaldo = await cobrar(valor); // cobra a aposta
    $("btn-jogar").disabled = false;

    if (novoSaldo === null) {
      $("aposta-erro").textContent = "Saldo insuficiente.";
      return;
    }

    aposta = valor;
    overlay.classList.add("hidden");
    iniciarRodada();
  };
}

// ===== INÍCIO: carrega as imagens, mostra o tabuleiro de fundo e abre o menu =====
const imagens = SIMBOLOS.filter(ehImagem);
let carregadas = 0;
imagens.forEach((src) => {
  const img = new Image();
  img.onload = img.onerror = () => {
    if (++carregadas === imagens.length) preparar();
  };
  img.src = src;
});
menuAposta();