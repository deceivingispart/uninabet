// Achar matches e caveiras atingidas. Só lê o tabuleiro, nunca altera.
import { TAMANHO, CAVEIRA } from "./config.js";
import { chave, posicao } from "./utils.js";

export function acharMatches(tabuleiro) {
  const matches = new Set();
  for (let linha = 0; linha < TAMANHO; linha++) {
    for (let coluna = 0; coluna < TAMANHO; coluna++) {
      const simbolo = tabuleiro[linha][coluna];
      if (simbolo === CAVEIRA) continue;

      if (
        coluna < TAMANHO - 2 &&
        tabuleiro[linha][coluna + 1] === simbolo &&
        tabuleiro[linha][coluna + 2] === simbolo
      ) {
        [0, 1, 2].forEach((i) => matches.add(chave(linha, coluna + i)));
      }
      if (
        linha < TAMANHO - 2 &&
        tabuleiro[linha + 1][coluna] === simbolo &&
        tabuleiro[linha + 2][coluna] === simbolo
      ) {
        [0, 1, 2].forEach((i) => matches.add(chave(linha + i, coluna)));
      }
    }
  }
  return matches;
}

// caveiras encostadas em alguma peça do match
export function caveirasPerto(tabuleiro, matches) {
  const caveiras = new Set();
  for (const k of matches) {
    const [linha, coluna] = posicao(k);
    for (const [dLinha, dColuna] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      if (tabuleiro[linha + dLinha]?.[coluna + dColuna] === CAVEIRA) {
        caveiras.add(chave(linha + dLinha, coluna + dColuna));
      }
    }
  }
  return caveiras;
}
