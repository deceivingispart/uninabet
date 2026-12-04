import { SIMBOLOS, MARCOS, FAIXAS, PONTOS_POR_PECA } from "./config.js";

export const $ = (id) => document.getElementById(id);
export const esperar = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));
export const fmt = (n) => Number(n).toLocaleString("pt-BR");
export const fmtMult = (m) => "x" + String(m).replace(".", ",");
export const ehImagem = (simbolo) =>
  /\.(png|gif|jpe?g|webp|svg)$/.test(simbolo);
export const sortearSimbolo = () =>
  SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];

// posições viram texto "linha,coluna" pra caber num Set
export const chave = (linha, coluna) => linha + "," + coluna;
export const posicao = (k) => k.split(",").map(Number);

// a e b são { linha, coluna }
export const saoVizinhas = (a, b) =>
  Math.abs(a.linha - b.linha) + Math.abs(a.coluna - b.coluna) === 1;
export const mesmaPeca = (a, b) =>
  a !== null && a.linha === b.linha && a.coluna === b.coluna;

// ===== REGRAS DE PONTUAÇÃO E PAGAMENTO =====
export const ULTIMO_MARCO = MARCOS[MARCOS.length - 1][0];

// multiplicador e nº de marcos atingidos, calculados a partir do progresso
export function bonusDoProgresso(progresso) {
  let mult = 1;
  let marcos = 0;
  for (const [em, multDoMarco] of MARCOS) {
    if (progresso >= em) {
      mult = multDoMarco;
      marcos++;
    }
  }
  return { mult, marcos };
}

export const pontosDaJogada = (pecas, combo, mult) =>
  Math.round(pecas * PONTOS_POR_PECA * combo * mult);

export const faixaDe = (pontos) =>
  FAIXAS.find(([limite]) => pontos < limite)[1];

export const calcularGanho = (aposta, pontos) =>
  Math.floor(aposta * faixaDe(pontos));
