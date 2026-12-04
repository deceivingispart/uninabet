
export const TAMANHO = 8; // tabuleiro 8x8
export const SIMBOLOS = [
  "🍎",
  "🍋",
  "🍇",
  "sprites/trigo.webp",
  "sprites/bonzi.gif",
];
export const CAVEIRA = "💀"; // não forma match; some quando o SEU match encosta nela
export const PONTOS_POR_PECA = 10;

export const CAVEIRAS = {
  chance: 0.35, // chance de aparecer uma caveira depois de cada jogada válida
  max: 3, // máximo de caveiras no tabuleiro
  perdaProgresso: 25, // peças de progresso perdidas por caveira estourada
};

export const TEMPO = {
  inicial: 30, // segundos
  max: 45,
  match: 1, // ganho por match
  combo: 0.75, // extra por nível de combo acima de 1
  erro: 3, // perde ao trocar sem formar match
  caveira: 5, // perde por caveira estourada
  dreno: 0.3, // o tempo cai mais rápido a cada marco atingido
  alerta: 8, // abaixo disso a barra de tempo fica vermelha
  tick: 0.1, // segundos entre cada atualização do relógio
};

// duração das animações (ms)
export const ANIMACAO = { troca: 200, explodir: 300, queda: 200 };

export const APOSTA = { inicial: 10, atalhos: [10, 50, 100] };

// [peças destruídas, multiplicador da pontuação]
export const MARCOS = [
  [30, 1.25],
  [80, 1.5],
  [150, 2],
  [250, 2.5],
];

// Pagamento: vale a primeira faixa em que os pontos são MENORES que o limite
// [limite de pontos, x da aposta]
export const FAIXAS = [
  [800, 0],
  [1300, 0.5],
  [1800, 1],
  [2600, 1.5],
  [3500, 3],
  [Infinity, 5],
];
