// Interface do jogo: placar, barras, barra de status, menu de aposta e resultado.
import { MARCOS, TEMPO, FAIXAS, APOSTA } from "./config.js";
import { logado, buscarSaldo, cobrar } from "./db.js";
import {
  $,
  fmt,
  fmtMult,
  ULTIMO_MARCO,
  bonusDoProgresso,
  faixaDe,
  calcularGanho,
} from "./utils.js";

const statusEl = document.querySelector(".statusbar");
const TEXTO_PADRAO = statusEl.textContent;

export function desenharPlacar(pontos, combo) {
  $("score").textContent = pontos;
  $("combo").textContent = "x" + combo;
}

export function criarMarcos() {
  $("marcos").replaceChildren(
    ...MARCOS.map(([em, mult], i) => {
      const el = document.createElement("div");
      el.className = "marco";
      el.id = "marco-" + i;
      el.dataset.label = fmtMult(mult);
      el.style.left = (em / ULTIMO_MARCO) * 100 + "%";
      return el;
    }),
  );
}

export function desenharProgresso(progresso) {
  MARCOS.forEach(([em], i) => {
    $("marco-" + i).classList.toggle("ativo", progresso >= em);
  });
  $("progress-fill").style.width =
    Math.min(progresso / ULTIMO_MARCO, 1) * 100 + "%";
  $("mult").textContent = fmtMult(bonusDoProgresso(progresso).mult);
}

export function desenharTempo(tempo) {
  $("time-fill").style.width = (tempo / TEMPO.max) * 100 + "%";
  $("time-fill").classList.toggle("baixo", tempo <= TEMPO.alerta);
  $("time-text").textContent = Math.ceil(tempo) + "s";
}

// adrenalina: mostra na barra de status quanto você levaria se acabasse agora
export function desenharPagamento(aposta, pontos) {
  const x = faixaDe(pontos);
  statusEl.textContent = x
    ? `Se acabar agora: 🪙 ${fmt(calcularGanho(aposta, pontos))} (${fmtMult(x)} da aposta)`
    : `Se acabar agora: você perde 🪙 ${fmt(aposta)}`;
}

export function restaurarStatus() {
  statusEl.textContent = TEXTO_PADRAO;
}

// ===== MENU DE APOSTA E RESULTADO (telas por cima do tabuleiro) =====
const overlay = $("overlay");

function mostrar(html) {
  overlay.classList.remove("hidden");
  overlay.innerHTML = html;
}

export const esconderMenu = () => overlay.classList.add("hidden");

function mostrarAviso(titulo, texto, extra = "") {
  mostrar(
    `<div class="painel"><h2>${titulo}</h2><p>${texto}</p>${extra}</div>`,
  );
}

// chama aoApostar(valor) depois de cobrar a aposta com sucesso
export async function menuAposta(aoApostar) {
  if (!logado()) {
    mostrarAviso(
      "Entre para apostar",
      "Você precisa estar logado para usar suas fichas.",
      '<a class="btn" href="../login.html">Entrar</a>',
    );
    return;
  }

  let saldo;
  try {
    saldo = await buscarSaldo();
  } catch (erro) {
    console.error(erro);
    mostrarAviso(
      "Ops",
      "Não foi possível carregar seu saldo. Recarregue a página.",
    );
    return;
  }

  if (saldo < 1) {
    mostrarAviso("Sem fichas", "Você não tem fichas para apostar.");
    return;
  }

  const faixas = FAIXAS.map(([limite, x], i) => {
    const de = i ? FAIXAS[i - 1][0] : 0;
    const intervalo =
      limite === Infinity ? `${fmt(de)}+` : `${fmt(de)}–${fmt(limite - 1)}`;
    return `${intervalo} pts: ${x ? fmtMult(x) : "perde tudo"}`;
  }).join("<br>");

  const atalhos = [...APOSTA.atalhos.filter((v) => v < saldo), saldo];

  mostrar(`
    <div class="painel">
      <h2>Faça sua aposta</h2>
      <p>Saldo: <strong>🪙 ${fmt(saldo)}</strong></p>
      <input id="aposta-input" type="number" min="1" max="${saldo}" value="${Math.min(APOSTA.inicial, saldo)}" />
      <div class="atalhos">
        ${atalhos.map((v) => `<button type="button" data-v="${v}">${v === saldo ? "Tudo" : v}</button>`).join("")}
      </div>
      <p id="aposta-erro" class="erro"></p>
      <button type="button" id="btn-jogar" class="btn">Jogar</button>
      <p class="dica">${faixas}</p>
    </div>`);

  overlay.querySelectorAll(".atalhos button").forEach((b) => {
    b.onclick = () => ($("aposta-input").value = b.dataset.v);
  });

  $("btn-jogar").onclick = async () => {
    const valor = Number($("aposta-input").value);
    if (!Number.isInteger(valor) || valor < 1) {
      $("aposta-erro").textContent =
        "Digite uma aposta inteira, de 1 ficha ou mais.";
      return;
    }

    $("btn-jogar").disabled = true;
    try {
      const novoSaldo = await cobrar(valor); // cobra a aposta
      if (novoSaldo === null) {
        $("aposta-erro").textContent = "Saldo insuficiente.";
        return;
      }
    } catch (erro) {
      console.error(erro);
      $("aposta-erro").textContent =
        "Não foi possível cobrar a aposta. Tente de novo.";
      return;
    } finally {
      $("btn-jogar").disabled = false;
    }

    esconderMenu();
    aoApostar(valor);
  };
}

export function mostrarResultado(
  { pontos, mult, aposta, ganho, saldo, erroPagamento },
  aoJogarDeNovo,
) {
  const lucro = ganho - aposta;
  const rodape = erroPagamento
    ? `<p class="erro">Não foi possível creditar o prêmio de 🪙 ${fmt(ganho)}. Anote este valor e avise o suporte.</p>`
    : `<p>Saldo: 🪙 ${fmt(saldo)}</p>`;

  mostrar(`
    <div class="painel">
      <h2>${lucro > 0 ? "Você ganhou!" : lucro === 0 ? "Empatou" : "Você perdeu!"}</h2>
      <p>Pontos: <strong>${fmt(pontos)}</strong> (mult. final ${fmtMult(mult)})</p>
      <p>Aposta: 🪙 ${fmt(aposta)} → Ganho: <strong>🪙 ${fmt(ganho)}</strong></p>
      ${rodape}
      <button type="button" id="btn-again" class="btn">Jogar de novo</button>
    </div>`);
  $("btn-again").onclick = aoJogarDeNovo;
}
