// Barras de progresso e de tempo + multiplicador

const progressFill = document.getElementById("progress-fill");
const marcosElement = document.getElementById("marcos");
const timeFill = document.getElementById("time-fill");
const timeText = document.getElementById("time-text");
const multElement = document.getElementById("mult");

const TICK = 100; // ms entre cada atualização do tempo

let tempo = TEMPO_INICIAL;
let progresso = 0; // peças destruídas na rodada
let multiplicador = 1;
let marcosAtingidos = 0;
let rodando = false; // true = rodada em andamento
let encerrada = false; // evita finalizar duas vezes
let timer = null;

function formatarMult(valor) {
  return "x" + String(valor).replace(".", ",");
}

// ---------- Progresso ----------

function criarMarcos() {
  const ultimo = MARCOS[MARCOS.length - 1].em;
  marcosElement.innerHTML = "";

  MARCOS.forEach(function (marco, i) {
    const el = document.createElement("div");
    el.className = "marco";
    el.id = "marco-" + i;
    el.dataset.label = formatarMult(marco.mult);
    el.style.left = (marco.em / ultimo) * 100 + "%";
    marcosElement.appendChild(el);
  });
}

function renderProgresso() {
  const ultimo = MARCOS[MARCOS.length - 1].em;
  progressFill.style.width = Math.min(progresso / ultimo, 1) * 100 + "%";
  multElement.textContent = formatarMult(multiplicador);

  MARCOS.forEach(function (marco, i) {
    document
      .getElementById("marco-" + i)
      .classList.toggle("ativo", progresso >= marco.em);
  });
}

function adicionarProgresso(qtd) {
  progresso = progresso + qtd;
  multiplicador = 1;
  marcosAtingidos = 0;

  for (const marco of MARCOS) {
    if (progresso >= marco.em) {
      multiplicador = marco.mult;
      marcosAtingidos = marcosAtingidos + 1;
    }
  }

  renderProgresso();
}

// ---------- Tempo ----------

function renderTempo() {
  timeFill.style.width = (tempo / TEMPO_MAX) * 100 + "%";
  timeFill.classList.toggle("baixo", tempo <= 8);
  timeText.textContent = Math.ceil(tempo) + "s";
}

function adicionarTempo(segundos) {
  if (!rodando) {
    return;
  }
  tempo = Math.min(TEMPO_MAX, tempo + segundos);
  renderTempo();
}

function tickTempo() {
  const dreno = 1 + marcosAtingidos * DRENO_POR_MARCO;
  tempo = tempo - (TICK / 1000) * dreno;

  if (tempo <= 0) {
    tempo = 0;
    rodando = false;
    clearInterval(timer);

    // se ainda está explodindo peças, espera terminar (o trySwap finaliza)
    if (!isBusy) {
      finalizarRodada();
    }
  }

  renderTempo();
}

// ---------- Controle ----------

function resetHud() {
  tempo = TEMPO_INICIAL;
  progresso = 0;
  multiplicador = 1;
  marcosAtingidos = 0;
  criarMarcos();
  renderProgresso();
  renderTempo();
}

function iniciarTempo() {
  clearInterval(timer);
  encerrada = false;
  rodando = true;
  timer = setInterval(tickTempo, TICK);
}
