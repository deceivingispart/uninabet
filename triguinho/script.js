import { getValor, addValor, removeValor, estaLogado } from "../fichas.js";


// CONFIGURAÇÃO

const APOSTAS = [1, 2, 5, 10, 20, 50, 100];
const APOSTA_INICIAL = 10;
const APOSTA_MINIMA = APOSTAS[0];

const MULTIPLICADOR_PERSONAGEM = 3;
const MULTIPLICADOR_TRIGUINHO = 15;

const INTERVALO_TROCA_SIMBOLO = 70;
const DURACAO_BASE_GIRO = 800;
const ATRASO_POR_COLUNA = 450;
const ATRASO_POR_LINHA = 100;

const URL_INICIO = "../login/login.html";


// SÍMBOLOS E GRADE

const SIMBOLO_TRIGUINHO = { imagem: "imagens/triguinho.png", emoji: "🌾" };

const SIMBOLOS = [
  { imagem: "imagens/personagem1.png", emoji: "❓" },
  { imagem: "imagens/personagem2.png", emoji: "❓" },
  { imagem: "imagens/personagem3.png", emoji: "❓" },
  { imagem: "imagens/personagem4.png", emoji: "❓" },
  SIMBOLO_TRIGUINHO,
];

const TAMANHO_GRADE = 3;
const TOTAL_ROLOS = TAMANHO_GRADE * TAMANHO_GRADE;

const LINHAS_PREMIADAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];


// MENSAGENS

const MENSAGENS = {
  carregando: "Carregando seu saldo...",
  boaSorte: "Boa sorte!",
  girando: "Girando...",
  semSaldo: "Sem saldo! 😅",
  derrota: "Não foi dessa vez...",
  derrotaSemSaldo: "Não foi dessa vez... e o saldo acabou! 😅",
  erroCarregamento: "Erro ao carregar sua conta. Atualize a página.",
  cobrancaRecusada: "Não foi possível cobrar a aposta. Tente novamente.",
  erroCobranca: "Erro ao processar a aposta. Atualize a página.",
  erroPremio: "Você ganhou, mas não foi possível creditar o prêmio. Fale com o suporte.",
};


// ELEMENTOS DA PÁGINA

const buscarElemento = (id) => document.getElementById(id);

const elementos = {
  grade: buscarElemento("reels"),
  mensagem: buscarElemento("msg"),
  botaoGirar: buscarElemento("btn"),
  botaoDiminuir: buscarElemento("menos"),
  botaoAumentar: buscarElemento("mais"),
  saldo: buscarElemento("saldo"),
  aposta: buscarElemento("aposta"),
  premios: buscarElemento("info"),
};

function criarRolo() {
  const rolo = document.createElement("div");
  rolo.className = "reel";
  elementos.grade.appendChild(rolo);
  return rolo;
}

const rolos = Array.from({ length: TOTAL_ROLOS }, criarRolo);


// ESTADO

const estado = {
  saldo: 0,
  indiceAposta: Math.max(0, APOSTAS.indexOf(APOSTA_INICIAL)),
  girando: false,
  saldoCarregado: false,
};

const apostaAtual = () => APOSTAS[estado.indiceAposta];
const temSaldoMinimo = () => estado.saldo >= APOSTA_MINIMA;
const podeInteragir = () => estado.saldoCarregado && !estado.girando;

function podeAumentarAposta() {
  const proximaAposta = APOSTAS[estado.indiceAposta + 1];
  return proximaAposta !== undefined && proximaAposta <= estado.saldo;
}

function ajustarApostaAoSaldo() {
  while (estado.indiceAposta > 0 && apostaAtual() > estado.saldo) {
    estado.indiceAposta--;
  }
}


// INTERFACE

const formatarReais = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function mostrarSimbolo(rolo, indiceSimbolo) {
  const { imagem, emoji } = SIMBOLOS[indiceSimbolo];
  rolo.innerHTML = `<img src="${imagem}" alt="" onerror="this.outerHTML='${emoji}'">`;
}

function mostrarMensagem(texto) {
  elementos.mensagem.textContent = texto;
}

function atualizarBotoes() {
  const bloqueado = !podeInteragir();
  elementos.botaoDiminuir.disabled = bloqueado || estado.indiceAposta === 0;
  elementos.botaoAumentar.disabled = bloqueado || !podeAumentarAposta();
  elementos.botaoGirar.disabled = bloqueado || !temSaldoMinimo();
}

function atualizarTabelaDePremios() {
  const premioPersonagem = formatarReais(apostaAtual() * MULTIPLICADOR_PERSONAGEM);
  const premioTriguinho = formatarReais(apostaAtual() * MULTIPLICADOR_TRIGUINHO);

  elementos.premios.innerHTML =
    `Linha na horizontal, vertical ou diagonal:<br>` +
    `3 personagens iguais = <b>${premioPersonagem}</b> · ` +
    `3 triguinhos = <b>${premioTriguinho}</b>`;
}

function atualizarInterface() {
  if (estado.saldoCarregado) ajustarApostaAoSaldo();

  elementos.saldo.textContent = formatarReais(estado.saldo);
  elementos.aposta.textContent = formatarReais(apostaAtual());
  atualizarBotoes();
  atualizarTabelaDePremios();
}

function destacarLinhas(linhas) {
  linhas.flat().forEach((posicao) => rolos[posicao].classList.add("win"));
}

function limparDestaques() {
  rolos.forEach((rolo) => rolo.classList.remove("win"));
}


// ANIMAÇÃO

const sortearSimbolo = () => Math.floor(Math.random() * SIMBOLOS.length);

function calcularDuracaoGiro(posicao) {
  const coluna = posicao % TAMANHO_GRADE;
  const linha = Math.floor(posicao / TAMANHO_GRADE);
  return DURACAO_BASE_GIRO + coluna * ATRASO_POR_COLUNA + linha * ATRASO_POR_LINHA;
}

function girarRolo(rolo, posicao, simboloFinal) {
  return new Promise((resolver) => {
    rolo.classList.add("spin");
    const animacao = setInterval(
      () => mostrarSimbolo(rolo, sortearSimbolo()),
      INTERVALO_TROCA_SIMBOLO,
    );

    setTimeout(() => {
      clearInterval(animacao);
      mostrarSimbolo(rolo, simboloFinal);
      rolo.classList.remove("spin");
      resolver();
    }, calcularDuracaoGiro(posicao));
  });
}

function girarRolos(resultado) {
  return Promise.all(
    rolos.map((rolo, posicao) => girarRolo(rolo, posicao, resultado[posicao])),
  );
}


// REGRAS DO JOGO

const sortearResultado = () => Array.from({ length: TOTAL_ROLOS }, sortearSimbolo);

const ehTriguinho = (indiceSimbolo) => SIMBOLOS[indiceSimbolo] === SIMBOLO_TRIGUINHO;

function linhaTemSimbolosIguais(resultado, [primeira, ...demais]) {
  return demais.every((posicao) => resultado[posicao] === resultado[primeira]);
}

function avaliarResultado(resultado, valorApostado) {
  const linhasVencedoras = LINHAS_PREMIADAS.filter((linha) =>
    linhaTemSimbolosIguais(resultado, linha),
  );

  const premio = linhasVencedoras.reduce((total, [primeira]) => {
    const multiplicador = ehTriguinho(resultado[primeira])
      ? MULTIPLICADOR_TRIGUINHO
      : MULTIPLICADOR_PERSONAGEM;
    return total + valorApostado * multiplicador;
  }, 0);

  const jackpot = linhasVencedoras.some(([primeira]) => ehTriguinho(resultado[primeira]));

  return { premio, linhasVencedoras, jackpot };
}

function montarMensagemFinal({ premio, linhasVencedoras, jackpot }) {
  const quantidade = linhasVencedoras.length;

  if (jackpot) return `🌾 JACKPOT DO TRIGUINHO! +${formatarReais(premio)} 🌾`;
  if (quantidade > 1) return `BINGO x${quantidade}! +${formatarReais(premio)}`;
  if (quantidade === 1) return `BINGO! +${formatarReais(premio)}`;
  return temSaldoMinimo() ? MENSAGENS.derrota : MENSAGENS.derrotaSemSaldo;
}


// TRANSAÇÕES

async function cobrarAposta(valor) {
  try {
    const novoSaldo = await removeValor(valor);
    if (novoSaldo === null) {
      mostrarMensagem(MENSAGENS.cobrancaRecusada);
      return false;
    }
    estado.saldo = novoSaldo;
    return true;
  } catch (erro) {
    console.error("Erro ao cobrar a aposta:", erro);
    mostrarMensagem(MENSAGENS.erroCobranca);
    return false;
  }
}

async function creditarPremio(premio) {
  if (premio <= 0) return true;

  try {
    const novoSaldo = await addValor(premio);
    if (novoSaldo === null) return false;
    estado.saldo = novoSaldo;
    return true;
  } catch (erro) {
    console.error("Erro ao creditar o prêmio:", erro);
    return false;
  }
}


// AÇÕES DO JOGADOR

function diminuirAposta() {
  if (estado.indiceAposta > 0) estado.indiceAposta--;
  atualizarInterface();
}

function aumentarAposta() {
  if (podeAumentarAposta()) estado.indiceAposta++;
  atualizarInterface();
}

function definirGirando(girando) {
  estado.girando = girando;
  atualizarInterface();
}

async function finalizarRodada(resultado, valorApostado) {
  const avaliacao = avaliarResultado(resultado, valorApostado);
  destacarLinhas(avaliacao.linhasVencedoras);

  const premioCreditado = await creditarPremio(avaliacao.premio);
  definirGirando(false);

  mostrarMensagem(
    premioCreditado ? montarMensagemFinal(avaliacao) : MENSAGENS.erroPremio,
  );
}

async function jogarRodada() {
  if (!estaLogado() || !podeInteragir()) return;

  const valorApostado = apostaAtual();
  if (estado.saldo < valorApostado) {
    mostrarMensagem(MENSAGENS.semSaldo);
    return;
  }

  definirGirando(true);

  const apostaCobrada = await cobrarAposta(valorApostado);
  if (!apostaCobrada) {
    definirGirando(false);
    return;
  }

  atualizarInterface();
  mostrarMensagem(MENSAGENS.girando);
  limparDestaques();

  const resultado = sortearResultado();
  await girarRolos(resultado);
  await finalizarRodada(resultado, valorApostado);
}


// INICIALIZAÇÃO DO JOGO

function irParaInicio() {
  window.location.href = URL_INICIO;
}

async function carregarSaldo() {
  if (!estaLogado()) {
    irParaInicio();
    return;
  }

  mostrarMensagem(MENSAGENS.carregando);

  try {
    const saldo = await getValor();
    if (saldo === null) {
      irParaInicio();
      return;
    }
    estado.saldo = saldo;
    estado.saldoCarregado = true;
    mostrarMensagem(temSaldoMinimo() ? MENSAGENS.boaSorte : MENSAGENS.semSaldo);
    atualizarInterface();
  } catch (erro) {
    console.error("Erro ao carregar saldo:", erro);
    mostrarMensagem(MENSAGENS.erroCarregamento);
  }
}

function registrarEventos() {
  elementos.botaoDiminuir.addEventListener("click", diminuirAposta);
  elementos.botaoAumentar.addEventListener("click", aumentarAposta);
  elementos.botaoGirar.addEventListener("click", jogarRodada);

  window.addEventListener("fichas:mudou", (evento) => {
    estado.saldo = evento.detail;
    atualizarInterface();
  });
}

function iniciarJogo() {
  rolos.forEach((rolo, posicao) => mostrarSimbolo(rolo, posicao % SIMBOLOS.length));
  registrarEventos();
  atualizarInterface();
  carregarSaldo();
}

iniciarJogo();
