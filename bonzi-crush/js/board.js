// Montar e alterar o tabuleiro (matriz tabuleiro[linha][coluna]).
import { TAMANHO, CAVEIRA, CAVEIRAS } from "./config.js";
import { acharMatches } from "./matches.js";
import { sortearSimbolo, posicao } from "./utils.js";

// devolve um tabuleiro novo que já não começa com matches
export function preencher() {
  let tabuleiro;
  do {
    tabuleiro = Array.from({ length: TAMANHO }, () =>
      Array.from({ length: TAMANHO }, sortearSimbolo),
    );
  } while (acharMatches(tabuleiro).size > 0);
  return tabuleiro;
}

export function trocarPecas(tabuleiro, a, b) {
  [tabuleiro[a.linha][a.coluna], tabuleiro[b.linha][b.coluna]] = [
    tabuleiro[b.linha][b.coluna],
    tabuleiro[a.linha][a.coluna],
  ];
}

// tira as peças e faz o resto cair (completa o topo com peças novas, nunca caveira)
export function removerECair(tabuleiro, remover) {
  for (const k of remover) {
    const [linha, coluna] = posicao(k);
    tabuleiro[linha][coluna] = null;
  }
  for (let coluna = 0; coluna < TAMANHO; coluna++) {
    const resto = tabuleiro.map((linha) => linha[coluna]).filter(Boolean);
    while (resto.length < TAMANHO) resto.unshift(sortearSimbolo());
    resto.forEach((simbolo, linha) => (tabuleiro[linha][coluna] = simbolo));
  }
}

// depois de uma jogada válida, pode surgir uma caveira num lugar aleatório
export function sortearCaveira(tabuleiro) {
  const atuais = tabuleiro.flat().filter((s) => s === CAVEIRA).length;
  if (atuais >= CAVEIRAS.max || Math.random() > CAVEIRAS.chance) return;
  tabuleiro[Math.floor(Math.random() * TAMANHO)][
    Math.floor(Math.random() * TAMANHO)
  ] = CAVEIRA;
}
