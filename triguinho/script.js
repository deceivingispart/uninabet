import { getValor, addValor, removeValor, estaLogado } from "../fichas.js";

// ---------------------------------------------------------------
// CONFIGURAÇÃO  (é aqui que você muda as regras do jogo)
// ---------------------------------------------------------------
const SALDO_INICIAL = 100; // saldo com que o jogo começa, em reais
const APOSTAS = [1, 2, 5, 10, 20, 50, 100]; // valores de aposta disponíveis (botões − e +)
const APOSTA_INICIAL = 10; // precisa ser um dos valores acima
const MULT_PERSONAGEM = 3; // linha de 3 personagens iguais paga aposta x 1,5
const MULT_TRIGUINHO = 15; // linha de 3 triguinhos paga aposta x 7,5

// ---------------------------------------------------------------
// SÍMBOLOS (imagens da pasta "imagens/")
// ---------------------------------------------------------------
const imagens = [
  "imagens/personagem1.png",
  "imagens/personagem2.png",
  "imagens/personagem3.png",
  "imagens/personagem4.png",
];
const IMAGEM_TRIGUINHO = "imagens/triguinho.png"; // símbolo especial (jackpot)

// Cria a tag <img>; se o arquivo não existir, mostra um emoji no lugar.
function comImagem(src, emoji) {
  return `<img src="${src}" alt="" onerror="this.outerHTML='${emoji}'">`;
}

const symbols = [
  ...imagens.map((src) => comImagem(src, "❓")),
  comImagem(IMAGEM_TRIGUINHO, "🌾"),
];
const TRIGUINHO = symbols.length - 1;

// Posições da grade 3x3:  0 1 2 / 3 4 5 / 6 7 8
const LINHAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // horizontais
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // verticais
  [0, 4, 8], [2, 4, 6],            // diagonais
];

// ---------------------------------------------------------------
// JOGO
// ---------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const grade = $("reels"), msg = $("msg"), btn = $("btn"),
  saldoEl = $("saldo"), apostaEl = $("aposta"),
  menos = $("menos"), mais = $("mais"), info = $("info");

for (let i = 0; i < 9; i++) grade.innerHTML += '<div class="reel"></div>';
const reels = [...grade.children];

const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const arredonda = (v) => Math.round(v * 100) / 100;

let saldo = SALDO_INICIAL;
let idx = Math.max(0, APOSTAS.indexOf(APOSTA_INICIAL));
let girando = false;

const aposta = () => APOSTAS[idx];

function atualiza() {
  // se o saldo não cobre a aposta atual, baixa para a maior aposta possível
  while (idx > 0 && APOSTAS[idx] > saldo) idx--;
  saldoEl.textContent = reais(saldo);
  apostaEl.textContent = reais(aposta());
  menos.disabled = girando || idx === 0;
  mais.disabled = girando || idx === APOSTAS.length - 1 || APOSTAS[idx + 1] > saldo;
  btn.disabled = girando;
  info.innerHTML =
    `Linha na horizontal, vertical ou diagonal:<br>` +
    `3 personagens iguais = <b>${reais(arredonda(aposta() * MULT_PERSONAGEM))}</b> · ` +
    `3 triguinhos = <b>${reais(arredonda(aposta() * MULT_TRIGUINHO))}</b>`;
}

menos.onclick = () => { if (idx > 0) idx--; atualiza(); };
mais.onclick = () => { if (idx < APOSTAS.length - 1 && APOSTAS[idx + 1] <= saldo) idx++; atualiza(); };

const rnd = () => Math.floor(Math.random() * symbols.length);
const show = (i, s) => { reels[i].innerHTML = symbols[s]; };
reels.forEach((_, i) => show(i, i % symbols.length));
atualiza();

btn.onclick = () => {
  if (saldo < APOSTAS[0]) {
    msg.textContent = "Sem saldo! Recarregue a página 😅";
    return;
  }
  const valor = aposta();
  saldo = arredonda(saldo - valor);
  girando = true;
  atualiza();
  msg.textContent = "Girando...";
  reels.forEach((r) => r.classList.remove("win"));

  const result = Array.from({ length: 9 }, rnd);
  let parados = 0;
  reels.forEach((r, i) => {
    r.classList.add("spin");
    const t = setInterval(() => show(i, rnd()), 70);
    const coluna = i % 3, linha = Math.floor(i / 3);
    setTimeout(() => {
      clearInterval(t);
      show(i, result[i]);
      r.classList.remove("spin");
      if (++parados === 9) fim(result, valor);
    }, 800 + coluna * 450 + linha * 100);
  });
};

function fim(res, valor) {
  let ganho = 0, bingos = 0, jackpot = false;
  LINHAS.forEach((l) => {
    const [a, b, c] = l.map((i) => res[i]);
    if (a === b && b === c) {
      bingos++;
      ganho += valor * (a === TRIGUINHO ? MULT_TRIGUINHO : MULT_PERSONAGEM);
      if (a === TRIGUINHO) jackpot = true;
      l.forEach((i) => reels[i].classList.add("win"));
    }
  });
  ganho = arredonda(ganho);
  saldo = arredonda(saldo + ganho);
  girando = false;
  atualiza();
  msg.textContent = jackpot
    ? `🌾 JACKPOT DO TRIGUINHO! +${reais(ganho)} 🌾`
    : bingos > 1
      ? `BINGO x${bingos}! +${reais(ganho)}`
      : bingos === 1
        ? `BINGO! +${reais(ganho)}`
        : "Não foi dessa vez...";
}
