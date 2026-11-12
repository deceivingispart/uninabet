// ---------------------------------------------------------------
// SÍMBOLOS
// Imagens da pasta "imagens/". Para trocar ou adicionar personagens,
// basta editar esta lista.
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

// ---------------------------------------------------------------
// JOGO
// ---------------------------------------------------------------
const reels = [...document.querySelectorAll(".reel")],
  msg = document.getElementById("msg"),
  credits = document.getElementById("credits"),
  btn = document.getElementById("btn");
let saldo = 1000;
const rnd = () => Math.floor(Math.random() * symbols.length);
const show = (i, s) => {
  reels[i].innerHTML = symbols[s];
};
reels.forEach((_, i) => show(i, i));

btn.onclick = () => {
  if (saldo < 10) {
    msg.textContent = "Sem créditos! Recarregue a página 😅";
    return;
  }
  saldo -= 10;
  credits.textContent = saldo;
  btn.disabled = true;
  msg.textContent = "Girando...";
  const result = [rnd(), rnd(), rnd()];
  reels.forEach((r, i) => {
    r.classList.add("spin");
    const t = setInterval(() => show(i, rnd()), 70);
    setTimeout(
      () => {
        clearInterval(t);
        show(i, result[i]);
        r.classList.remove("spin");
        if (i === 2) fim(result);
      },
      900 + i * 500,
    );
  });
};

function fim([a, b, c]) {
  let ganho = 0;
  if (a === b && b === c) ganho = a === TRIGUINHO ? 200 : 50;
  else if ([a, b, c].filter((s) => s === TRIGUINHO).length === 2) ganho = 20;
  saldo += ganho;
  credits.textContent = saldo;
  btn.disabled = false;
  msg.textContent =
    ganho === 200
      ? "🌾 JACKPOT DO TRIGUINHO! +200 🌾"
      : ganho
        ? `Ganhou +${ganho}!`
        : "Não foi dessa vez...";
}
