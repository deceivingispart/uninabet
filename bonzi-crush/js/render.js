// Desenha o tabuleiro no DOM e captura os cliques nas peças.
import { SIMBOLOS } from "./config.js";
import { $, chave, ehImagem } from "./utils.js";

const tabuleiroEl = $("board");

export function desenharTabuleiro(
  tabuleiro,
  { selecionada = null, estourando = new Set() } = {},
) {
  tabuleiroEl.replaceChildren(
    ...tabuleiro.flatMap((fileira, linha) =>
      fileira.map((simbolo, coluna) => {
        const peca = document.createElement("div");
        peca.className = "tile";
        peca.dataset.linha = linha;
        peca.dataset.coluna = coluna;
        if (
          selecionada &&
          selecionada.linha === linha &&
          selecionada.coluna === coluna
        )
          peca.classList.add("selected");
        if (estourando.has(chave(linha, coluna))) peca.classList.add("pop");

        if (ehImagem(simbolo)) {
          const img = document.createElement("img");
          img.src = simbolo;
          img.alt = "";
          peca.append(img);
        } else {
          const span = document.createElement("span");
          span.textContent = simbolo;
          peca.append(span);
        }
        return peca;
      }),
    ),
  );
}

// um único listener no tabuleiro inteiro (event delegation)
export function aoClicarPeca(tratar) {
  tabuleiroEl.addEventListener("click", (evento) => {
    const peca = evento.target.closest(".tile");
    if (peca) tratar(Number(peca.dataset.linha), Number(peca.dataset.coluna));
  });
}

export function carregarImagens() {
  return Promise.all(
    SIMBOLOS.filter(ehImagem).map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = resolve;
          img.src = src;
        }),
    ),
  );
}
