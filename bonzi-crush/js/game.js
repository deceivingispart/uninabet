// Bonzi Crush — só a orquestração: estado da rodada, relógio e fluxo da jogada.
import { TEMPO, CAVEIRAS, ANIMACAO } from "./config.js";
import { buscarSaldo, pagar } from "./db.js";
import {
  preencher,
  removerECair,
  sortearCaveira,
  trocarPecas,
} from "./board.js";
import { acharMatches, caveirasPerto } from "./matches.js";
import { desenharTabuleiro, aoClicarPeca, carregarImagens } from "./render.js";
import {
  desenharPlacar,
  criarMarcos,
  desenharProgresso,
  desenharTempo,
  desenharPagamento,
  restaurarStatus,
  menuAposta,
  mostrarResultado,
} from "./hud.js";
import {
  esperar,
  saoVizinhas,
  mesmaPeca,
  bonusDoProgresso,
  pontosDaJogada,
  calcularGanho,
} from "./utils.js";

// fase: "menu" | "jogando" | "resolvendo" | "fim"
let fase = "menu";
let tabuleiro = [],
  pontos = 0,
  selecionada = null;
let tempo = 0,
  progresso = 0,
  aposta = 0,
  timer = null;

// ===== ESTADO =====
function setProgresso(valor) {
  progresso = Math.max(0, valor);
  desenharProgresso(progresso);
}

function mudarTempo(segundos) {
  if (tempo <= 0) return;
  tempo = Math.min(TEMPO.max, tempo + segundos);
  if (tempo <= 0) {
    tempo = 0;
    clearInterval(timer);
  }
  desenharTempo(tempo);
}

// se o tempo acabou e não está no meio de uma jogada, encerra a rodada
// (se ainda está explodindo peças, o trocar() chama de novo no fim)
function checarFim() {
  if (tempo > 0 || fase !== "jogando") return;
  finalizar();
}

// ===== JOGADA =====
async function resolver() {
  let combo = 0;
  let matches = acharMatches(tabuleiro);

  while (matches.size > 0) {
    combo++;
    // só o SEU match (combo 1) estoura caveira; a cascata não mexe nelas
    const caveiras =
      combo === 1 ? caveirasPerto(tabuleiro, matches) : new Set();

    const { mult } = bonusDoProgresso(progresso);
    pontos += pontosDaJogada(matches.size, combo, mult);
    desenharPlacar(pontos, combo);
    desenharPagamento(aposta, pontos);

    setProgresso(progresso + matches.size);
    mudarTempo(TEMPO.match + (combo - 1) * TEMPO.combo);

    if (caveiras.size > 0) {
      setProgresso(progresso - CAVEIRAS.perdaProgresso * caveiras.size);
      mudarTempo(-TEMPO.caveira * caveiras.size);
    }

    const tudo = new Set([...matches, ...caveiras]);
    desenharTabuleiro(tabuleiro, { estourando: tudo }); // animação de explodir
    await esperar(ANIMACAO.explodir);
    removerECair(tabuleiro, tudo);
    desenharTabuleiro(tabuleiro);
    await esperar(ANIMACAO.queda);

    matches = acharMatches(tabuleiro); // a queda pode ter criado novos matches
  }

  desenharPlacar(pontos, 1);
}

async function trocar(origem, destino) {
  fase = "resolvendo";
  trocarPecas(tabuleiro, origem, destino);
  desenharTabuleiro(tabuleiro);
  await esperar(ANIMACAO.troca);

  if (acharMatches(tabuleiro).size > 0) {
    await resolver();
    sortearCaveira(tabuleiro);
  } else {
    trocarPecas(tabuleiro, origem, destino); // não deu match, desfaz...
    mudarTempo(-TEMPO.erro); // ...e custa tempo
  }
  desenharTabuleiro(tabuleiro);

  fase = "jogando";
  checarFim();
}

function clique(linha, coluna) {
  if (fase !== "jogando") return;
  const clicada = { linha, coluna };

  if (selecionada && saoVizinhas(selecionada, clicada)) {
    const primeira = selecionada; // vizinha: tenta trocar
    selecionada = null;
    trocar(primeira, clicada);
    return;
  }

  // mesma peça desmarca; qualquer outra vira a selecionada
  selecionada = mesmaPeca(selecionada, clicada) ? null : clicada;
  desenharTabuleiro(tabuleiro, { selecionada });
}

// ===== RODADA =====
function preparar() {
  pontos = 0;
  selecionada = null;
  tempo = TEMPO.inicial;
  progresso = 0;
  criarMarcos();
  desenharPlacar(0, 1);
  desenharProgresso(0);
  desenharTempo(tempo);
  tabuleiro = preencher();
  desenharTabuleiro(tabuleiro);
}

function tick() {
  const { marcos } = bonusDoProgresso(progresso);
  mudarTempo(-TEMPO.tick * (1 + marcos * TEMPO.dreno));
  checarFim();
}

function iniciarRodada(valor) {
  clearInterval(timer);
  aposta = valor;
  preparar();
  desenharPagamento(aposta, 0);
  fase = "jogando";
  timer = setInterval(tick, TEMPO.tick * 1000);
}

async function finalizar() {
  if (fase === "fim") return;
  fase = "fim";
  clearInterval(timer);
  selecionada = null;
  desenharTabuleiro(tabuleiro);

  const ganho = calcularGanho(aposta, pontos);
  let saldo = null;
  let erroPagamento = false;

  try {
    await pagar(ganho);
    saldo = await buscarSaldo();
  } catch (erro) {
    console.error("Falha ao pagar o prêmio:", erro);
    erroPagamento = true;
  }

  restaurarStatus();
  mostrarResultado(
    {
      pontos,
      mult: bonusDoProgresso(progresso).mult,
      aposta,
      ganho,
      saldo,
      erroPagamento,
    },
    abrirMenu,
  );
}

function abrirMenu() {
  fase = "menu";
  menuAposta(iniciarRodada);
}

// ===== INÍCIO: carrega as imagens, mostra o tabuleiro de fundo e abre o menu =====
aoClicarPeca(clique);
carregarImagens().then(() => {
  if (fase === "menu") preparar();
});
abrirMenu();
