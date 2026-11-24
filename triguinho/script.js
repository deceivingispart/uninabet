import { getValor, addValor, removeValor, estaLogado } from "../fichas.js";

// ---------------------------------------------------------------
// CONFIGURAÇÃO  (é aqui que você muda as regras do jogo)
// ---------------------------------------------------------------
const APOSTAS = [1, 2, 5, 10, 20, 50, 100]; // valores de aposta disponíveis (botões − e +)
const APOSTA_INICIAL = 10; // precisa ser um dos valores acima
const MULT_PERSONAGEM = 3; // linha de 3 personagens iguais paga aposta x 3
const MULT_TRIGUINHO = 15; // linha de 3 triguinhos paga aposta x 15

// Página de login do site
const URL_LOGIN = "../login/login.html";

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
// ELEMENTOS
// ---------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const grade = $("reels"), msg = $("msg"), btn = $("btn"),
  saldoEl = $("saldo"), apostaEl = $("aposta"),
  menos = $("menos"), mais = $("mais"), info = $("info"),
  telaLogin = $("tela-login"), telaJogo = $("tela-jogo"),
  botaoEntrar = $("botao-entrar"), msgLogin = $("mensagem-login");

for (let i = 0; i < 9; i++) grade.innerHTML += '<div class="reel"></div>';
const reels = [...grade.children];

const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ---------------------------------------------------------------
// ESTADO
// ---------------------------------------------------------------
let saldo = 0;
let idx = Math.max(0, APOSTAS.indexOf(APOSTA_INICIAL));
let girando = false;
let pronto = false; // vira true quando o saldo do banco foi carregado

const aposta = () => APOSTAS[idx];

function atualiza() {
  // se o saldo não cobre a aposta atual, baixa para a maior aposta possível
  while (idx > 0 && APOSTAS[idx] > saldo) idx--;
  saldoEl.textContent = reais(saldo);
  apostaEl.textContent = reais(aposta());
  menos.disabled = girando || !pronto || idx === 0;
  mais.disabled = girando || !pronto || idx === APOSTAS.length - 1 || APOSTAS[idx + 1] > saldo;
  btn.disabled = girando || !pronto || saldo < APOSTAS[0];
  info.innerHTML =
    `Linha na horizontal, vertical ou diagonal:<br>` +
    `3 personagens iguais = <b>${reais(aposta() * MULT_PERSONAGEM)}</b> · ` +
    `3 triguinhos = <b>${reais(aposta() * MULT_TRIGUINHO)}</b>`;
}

// ---------------------------------------------------------------
// LOGIN E CARREGAMENTO DO SALDO
// ---------------------------------------------------------------
botaoEntrar.addEventListener("click", () => {
  window.location.href = URL_LOGIN;
});

function mostrarLogin(texto) {
  telaJogo.classList.add("oculto");
  telaLogin.classList.remove("oculto");
  if (texto) msgLogin.textContent = texto;
}

async function iniciarJogo() {
  if (!estaLogado()) {
    mostrarLogin();
    return;
  }

  telaLogin.classList.add("oculto");
  telaJogo.classList.remove("oculto");
  msg.textContent = "Carregando seu saldo...";

  try {
    const valor = await getValor();
    if (valor === null) {
      mostrarLogin("Não foi possível carregar sua conta. Entre novamente para continuar.");
      return;
    }
    saldo = valor;
    pronto = true;
    msg.textContent = saldo < APOSTAS[0] ? "Sem saldo! 😅" : "Boa sorte!";
    atualiza();
  } catch (erro) {
    console.error("Erro ao carregar saldo:", erro);
    mostrarLogin("Ocorreu um erro ao carregar sua conta. Tente novamente.");
  }
}

// Mantém o saldo sincronizado quando a biblioteca avisa que mudou.
window.addEventListener("fichas:mudou", (evento) => {
  saldo = evento.detail;
  atualiza();
});

// ---------------------------------------------------------------
// JOGO
// ---------------------------------------------------------------
menos.onclick = () => { if (idx > 0) idx--; atualiza(); };
mais.onclick = () => { if (idx < APOSTAS.length - 1 && APOSTAS[idx + 1] <= saldo) idx++; atualiza(); };

const rnd = () => Math.floor(Math.random() * symbols.length);
const show = (i, s) => { reels[i].innerHTML = symbols[s]; };
reels.forEach((_, i) => show(i, i % symbols.length));
atualiza();

btn.onclick = async () => {
  if (!estaLogado() || !pronto || girando) return;

  const valor = aposta();
  if (saldo < valor) {
    msg.textContent = "Sem saldo! 😅";
    return;
  }

  girando = true;
  atualiza();

  try {
    // A cobrança acontece ANTES do giro. Se falhar, a rodada não começa.
    const novoSaldo = await removeValor(valor);
    if (novoSaldo === null) {
      msg.textContent = "Não foi possível cobrar a aposta. Tente novamente.";
      girando = false;
      atualiza();
      return;
    }
    saldo = novoSaldo;
  } catch (erro) {
    console.error("Erro ao cobrar a aposta:", erro);
    msg.textContent = "Erro ao processar a aposta. Atualize a página.";
    girando = false;
    atualiza();
    return;
  }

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

async function fim(res, valor) {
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

  let erroPremio = false;
  if (ganho > 0) {
    try {
      const saldoComPremio = await addValor(ganho);
      if (saldoComPremio === null) erroPremio = true;
      else saldo = saldoComPremio;
    } catch (erro) {
      console.error("Erro ao creditar o prêmio:", erro);
      erroPremio = true;
    }
  }

  girando = false;
  atualiza();

  if (erroPremio) {
    msg.textContent = "Você ganhou, mas não foi possível creditar o prêmio. Fale com o suporte.";
    return;
  }

  msg.textContent = jackpot
    ? `🌾 JACKPOT DO TRIGUINHO! +${reais(ganho)} 🌾`
    : bingos > 1
      ? `BINGO x${bingos}! +${reais(ganho)}`
      : bingos === 1
        ? `BINGO! +${reais(ganho)}`
        : saldo < APOSTAS[0]
          ? "Não foi dessa vez... e o saldo acabou! 😅"
          : "Não foi dessa vez...";
}

iniciarJogo();
