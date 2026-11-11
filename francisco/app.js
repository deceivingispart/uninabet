/* =====================================================================
   FLAPPY CRASH - LÓGICA DO JOGO
   Organização do arquivo:
     1. Configurações (números e cores fáceis de ajustar)
     2. Elementos da página e estado do jogo
     3. Funções auxiliares
     4. Atualização da interface (painel lateral)
     5. Aposta
     6. Controle da rodada (iniciar, sacar, crashar)
     7. Simulação (física, canos, colisão)
     8. Desenho no canvas
     9. Tecla de Cash Out configurável
    10. Eventos e inicialização
   ===================================================================== */

(() => {
  'use strict';

  /* ===================================================================
     1. CONFIGURAÇÕES
     =================================================================== */

  // Tamanho lógico do canvas (o CSS ajusta o tamanho real na tela)
  const TELA = {
    largura: 480,
    altura: 640,
    alturaChao: 72,
  };

  // Regras e física do jogo
  const JOGO = {
    // Dinheiro
    saldoInicial: 1000,
    apostaMinima: 1,

    // Pássaro
    gravidade: 0.42,
    forcaImpulso: -7.2,          // quanto mais negativo, mais alto ele sobe
    velocidadeMaximaQueda: 10,
    passaroX: 110,               // posição horizontal fixa do pássaro
    passaroRaio: 14,

    // Canos
    velocidadeCanos: 2.9,
    larguraCano: 68,
    abertura: 172,               // espaço livre entre o cano de cima e o de baixo
    distanciaEntreCanos: 240,
    variacaoMaximaAbertura: 150, // quanto a abertura pode subir/descer entre canos seguidos
    margemAbertura: 60,          // distância mínima da abertura até o teto/chão
    distanciaPrimeiroCano: 140,  // folga antes do primeiro cano aparecer
    alturaTampaCano: 24,
    salienciaTampaCano: 5,
  };

  // Multiplicador
  const MULTIPLICADOR = {
    duracaoFasePrejuizo: 4,      // segundos para ir de 0.00x até 0.99x
    taxaCrescimento: 0.14,       // crescimento exponencial por segundo depois de 1.00x
    limiteDourado: 10,           // a partir daqui o número fica dourado
  };

  // Cores desenhadas dentro do canvas (as cores da página ficam no style.css)
  const CORES = {
    ceu: ['#0b1d3a', '#1d4e89', '#4fa3d1'],   // topo, meio (60%) e base
    nuvem: 'rgba(255, 255, 255, 0.14)',

    cano: { sombra: '#15803d', brilho: '#4ade80', lateral: '#166534', borda: '#14532d' },
    chao: { terra: '#854d0e', grama: '#65a30d', detalheGrama: '#4d7c0f' },

    passaro: {
      corpo: '#facc15',
      contorno: '#a16207',
      barriga: '#fde68a',
      asa: '#f59e0b',
      olho: '#ffffff',
      pupila: '#111111',
      bico: '#ea580c',
    },

    multiplicador: { prejuizo: '#ef4444', lucro: '#22c55e', alto: '#fbbf24' },
    nomeDaFase: { prejuizo: '#fca5a5', lucro: '#bbf7d0' },

    contornoTexto: 'rgba(0, 0, 0, 0.55)',
    textoPrincipal: '#ffffff',
    textoSecundario: '#e2e8f0',

    crash: { titulo: '#ef4444', valor: '#fecaca' },
    saque: { titulo: '#22c55e', valor: '#bbf7d0' },
  };

  const PASSO_SIMULACAO = 1000 / 60;   // a simulação roda a 60 passos por segundo (em ms)
  const CHAVE_TECLA_SALVA = 'flappyCrash.teclaCashOut';

  // Fases possíveis de uma rodada
  const FASES = {
    ESPERA: 'espera',    // aguardando o jogador apostar
    VOANDO: 'voando',    // rodada em andamento
    CRASH: 'crash',      // o pássaro bateu
    SAQUE: 'saque',      // o jogador sacou a tempo
  };


  /* ===================================================================
     2. ELEMENTOS DA PÁGINA E ESTADO
     =================================================================== */

  const pegar = (id) => document.getElementById(id);

  const canvas = pegar('canvasJogo');
  const ctx = canvas.getContext('2d');

  const elementos = {
    saldo: pegar('saldo'),
    campoAposta: pegar('campoAposta'),
    botaoAcao: pegar('botaoAcao'),
    mensagem: pegar('mensagemStatus'),
    historico: pegar('historico'),
    retornoAtual: pegar('retornoAtual'),
    botaoResetarSaldo: pegar('botaoResetarSaldo'),
    quadroJogo: pegar('quadroJogo'),
    botoesAtalho: document.querySelectorAll('[data-atalho]'),
    botaoTeclaCashOut: pegar('botaoTeclaCashOut'),
    rotuloTeclaCashOut: pegar('rotuloTeclaCashOut'),
  };

  // Deixa o canvas nítido em telas de alta densidade
  const densidadePixels = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = TELA.largura * densidadePixels;
  canvas.height = TELA.altura * densidadePixels;
  ctx.setTransform(densidadePixels, 0, 0, densidadePixels, 0, 0);

  // Tecla de atalho do Cash Out (padrão: C)
  const teclaCashOut = { codigo: 'KeyC', rotulo: 'C', aguardando: false };

  const estado = {
    fase: FASES.ESPERA,
    saldo: JOGO.saldoInicial,
    aposta: 0,
    tempoDeVoo: 0,               // segundos desde o início da rodada
    multiplicador: 0,            // valor mostrado (truncado em 2 casas)
    canosPassados: 0,
    passaro: { y: 0, velocidade: 0 },
    canos: [],                   // cada cano: { x, centroAbertura, passado }
    deslocamentoChao: 0,
    resultado: null,             // { tipo: 'crash' | 'saque', valor, lucro }
    ultimoCentroAbertura: 0,
  };

  // Nuvens decorativas
  const nuvens = Array.from({ length: 5 }, () => ({
    x: Math.random() * TELA.largura,
    y: 40 + Math.random() * 260,
    escala: 0.6 + Math.random() * 0.8,
    velocidade: 0.15 + Math.random() * 0.25,
  }));


  /* ===================================================================
     3. FUNÇÕES AUXILIARES
     =================================================================== */

  const formatadorReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatarReais = (valor) => formatadorReais.format(valor);
  const arredondar = (valor) => Math.round(valor * 100) / 100;
  const estaVoando = () => estado.fase === FASES.VOANDO;

  /** Multiplicador após `tempo` segundos de voo (truncado em 2 casas). */
  function calcularMultiplicador(tempo) {
    const duracao = MULTIPLICADOR.duracaoFasePrejuizo;
    const valor = tempo < duracao
      ? 0.99 * (tempo / duracao)                                   // fase de prejuízo: 0.00x -> 0.99x
      : Math.exp(MULTIPLICADOR.taxaCrescimento * (tempo - duracao)); // fase de lucro: 1.00x em diante
    return Math.floor(valor * 100) / 100;
  }

  /** Indica se um círculo (pássaro) encosta em um retângulo (cano). */
  function circuloColideComRetangulo(cx, cy, raio, rx, ry, largura, altura) {
    const pontoX = Math.max(rx, Math.min(cx, rx + largura));
    const pontoY = Math.max(ry, Math.min(cy, ry + altura));
    const dx = cx - pontoX;
    const dy = cy - pontoY;
    return dx * dx + dy * dy < raio * raio;
  }


  /* ===================================================================
     4. INTERFACE (PAINEL LATERAL)
     =================================================================== */

  /** Mostra uma mensagem abaixo do botão. tom: 'positivo' | 'negativo' | undefined */
  function exibirMensagem(texto, tom) {
    elementos.mensagem.classList.remove('positivo', 'negativo');
    if (tom) elementos.mensagem.classList.add(tom);
    elementos.mensagem.textContent = texto;
  }

  function atualizarSaldo(animacao) {
    elementos.saldo.textContent = formatarReais(estado.saldo);
    if (!animacao) return;

    elementos.saldo.classList.remove('piscar-ganho', 'piscar-perda');
    void elementos.saldo.offsetWidth; // força o navegador a reiniciar a animação
    elementos.saldo.classList.add(animacao);
  }

  function atualizarRetornoAtual() {
    const voando = estaVoando();
    const valor = voando ? arredondar(estado.aposta * estado.multiplicador) : 0;

    elementos.retornoAtual.textContent = formatarReais(valor);
    elementos.retornoAtual.classList.toggle('positivo', voando && estado.multiplicador >= 1);
  }

  function atualizarControles() {
    const voando = estaVoando();

    elementos.campoAposta.disabled = voando;
    elementos.botoesAtalho.forEach((botao) => (botao.disabled = voando));
    elementos.botaoResetarSaldo.disabled = voando;
    elementos.botaoTeclaCashOut.disabled = voando;

    elementos.botaoAcao.dataset.estado = voando ? 'voando' : 'espera';
    elementos.botaoAcao.textContent = voando ? `CASH OUT [${teclaCashOut.rotulo}]` : 'Iniciar Voo';

    canvas.classList.toggle('parado', !voando);
  }

  function adicionarAoHistorico(multiplicador, lucro) {
    const itemVazio = elementos.historico.querySelector('.item-vazio');
    if (itemVazio) itemVazio.remove();

    const item = document.createElement('li');
    item.className = 'item-historico flex items-center justify-between rounded-lg px-3 py-1.5';

    const textoMultiplicador = document.createElement('span');
    textoMultiplicador.className = 'font-semibold tabular-nums ' + (multiplicador >= 1 ? 'positivo' : 'negativo');
    textoMultiplicador.textContent = `${multiplicador.toFixed(2)}x`;

    const textoLucro = document.createElement('span');
    textoLucro.className = 'tabular-nums ' + (lucro >= 0 ? 'positivo' : 'negativo');
    textoLucro.textContent = (lucro >= 0 ? '+' : '') + formatarReais(lucro);

    item.append(textoMultiplicador, textoLucro);
    elementos.historico.prepend(item);

    // Mantém só as 8 últimas rodadas
    while (elementos.historico.children.length > 8) {
      elementos.historico.lastChild.remove();
    }
  }


  /* ===================================================================
     5. APOSTA
     =================================================================== */

  function lerValorAposta() {
    const valor = arredondar(parseFloat(String(elementos.campoAposta.value).replace(',', '.')));
    return Number.isFinite(valor) ? valor : NaN;
  }

  /** Atalhos do campo de aposta: 'minimo' | 'metade' | 'dobro' | 'maximo'. */
  function aplicarAtalhoDeAposta(atalho) {
    const atual = lerValorAposta() || JOGO.apostaMinima;
    let valor = atual;

    if (atalho === 'minimo') valor = JOGO.apostaMinima;
    if (atalho === 'metade') valor = atual / 2;
    if (atalho === 'dobro') valor = atual * 2;
    if (atalho === 'maximo') valor = estado.saldo;

    const limiteSuperior = Math.max(estado.saldo, JOGO.apostaMinima);
    valor = Math.max(JOGO.apostaMinima, Math.min(valor, limiteSuperior));
    elementos.campoAposta.value = arredondar(valor).toFixed(2);
  }


  /* ===================================================================
     6. CONTROLE DA RODADA
     =================================================================== */

  function reiniciarMundo() {
    estado.passaro.y = (TELA.altura - TELA.alturaChao) / 2;
    estado.passaro.velocidade = 0;
    estado.canos = [];
    estado.canosPassados = 0;
    estado.tempoDeVoo = 0;
    estado.multiplicador = 0;
    estado.ultimoCentroAbertura = (TELA.altura - TELA.alturaChao) / 2;
  }

  function iniciarRodada() {
    if (estaVoando()) return;
    cancelarCapturaDeTecla();

    const aposta = lerValorAposta();
    if (!Number.isFinite(aposta) || aposta < JOGO.apostaMinima) {
      return exibirMensagem(`Aposta mínima: ${formatarReais(JOGO.apostaMinima)}.`, 'negativo');
    }
    if (aposta > estado.saldo) {
      return exibirMensagem('Saldo insuficiente para essa aposta.', 'negativo');
    }

    // Desconta a aposta do saldo
    estado.aposta = aposta;
    estado.saldo = arredondar(estado.saldo - aposta);
    atualizarSaldo('piscar-perda');

    reiniciarMundo();
    estado.resultado = null;
    estado.fase = FASES.VOANDO;
    estado.passaro.velocidade = JOGO.forcaImpulso; // impulso inicial

    atualizarControles();
    atualizarRetornoAtual();
    exibirMensagem('Voando! Clique ou use Espaço. Saque quando quiser.');
  }

  function sacar() {
    if (!estaVoando()) return;

    const valorRecebido = arredondar(estado.aposta * estado.multiplicador);
    const lucro = arredondar(valorRecebido - estado.aposta);

    estado.saldo = arredondar(estado.saldo + valorRecebido);
    estado.fase = FASES.SAQUE;
    estado.resultado = { tipo: 'saque', valor: valorRecebido, lucro };

    atualizarSaldo(lucro >= 0 ? 'piscar-ganho' : 'piscar-perda');
    adicionarAoHistorico(estado.multiplicador, lucro);
    atualizarControles();
    atualizarRetornoAtual();

    const multiplicadorTexto = estado.multiplicador.toFixed(2);
    if (lucro >= 0) {
      exibirMensagem(`Cash out em ${multiplicadorTexto}x! Você recebeu ${formatarReais(valorRecebido)}.`, 'positivo');
    } else {
      exibirMensagem(
        `Cash out em ${multiplicadorTexto}x. Recebeu ${formatarReais(valorRecebido)} (prejuízo de ${formatarReais(-lucro)}).`,
        'negativo'
      );
    }
  }

  function crashar() {
    if (!estaVoando()) return;

    estado.fase = FASES.CRASH;
    estado.resultado = { tipo: 'crash', valor: estado.aposta, lucro: -estado.aposta };
    estado.passaro.velocidade = Math.min(estado.passaro.velocidade, 0) - 2; // pequeno "tranco" na batida

    adicionarAoHistorico(estado.multiplicador, -estado.aposta);
    atualizarControles();
    atualizarRetornoAtual();
    exibirMensagem(
      `CRASH em ${estado.multiplicador.toFixed(2)}x! Você perdeu ${formatarReais(estado.aposta)}.`,
      'negativo'
    );

    // Faz o quadro do jogo tremer
    elementos.quadroJogo.classList.remove('tremer');
    void elementos.quadroJogo.offsetWidth;
    elementos.quadroJogo.classList.add('tremer');
  }

  function impulsionarPassaro() {
    if (estaVoando()) estado.passaro.velocidade = JOGO.forcaImpulso;
  }


  /* ===================================================================
     7. SIMULAÇÃO
     =================================================================== */

  function criarCano(x) {
    const metadeAbertura = JOGO.abertura / 2;
    const centroMinimo = metadeAbertura + JOGO.margemAbertura;
    const centroMaximo = TELA.altura - TELA.alturaChao - metadeAbertura - JOGO.margemAbertura;

    // A nova abertura não pode ficar longe demais da anterior (senão fica impossível passar)
    const limiteInferior = Math.max(centroMinimo, estado.ultimoCentroAbertura - JOGO.variacaoMaximaAbertura);
    const limiteSuperior = Math.min(centroMaximo, estado.ultimoCentroAbertura + JOGO.variacaoMaximaAbertura);
    const centroAbertura = limiteInferior + Math.random() * (limiteSuperior - limiteInferior);

    estado.ultimoCentroAbertura = centroAbertura;
    estado.canos.push({ x, centroAbertura, passado: false });
  }

  function atualizarPassaro() {
    const passaro = estado.passaro;
    passaro.velocidade = Math.min(passaro.velocidade + JOGO.gravidade, JOGO.velocidadeMaximaQueda);
    passaro.y += passaro.velocidade;
  }

  function atualizarCanos() {
    // Gera novos canos quando necessário
    if (estado.canos.length === 0) criarCano(TELA.largura + JOGO.distanciaPrimeiroCano);

    const ultimoCano = estado.canos[estado.canos.length - 1];
    if (ultimoCano.x < TELA.largura - JOGO.distanciaEntreCanos + JOGO.larguraCano) {
      criarCano(TELA.largura + JOGO.larguraCano);
    }

    // Move os canos e conta os que o pássaro já passou
    for (const cano of estado.canos) {
      cano.x -= JOGO.velocidadeCanos;

      const passouDoPassaro = cano.x + JOGO.larguraCano < JOGO.passaroX - JOGO.passaroRaio;
      if (!cano.passado && passouDoPassaro) {
        cano.passado = true;
        estado.canosPassados++;
      }
    }

    // Remove os canos que saíram da tela
    estado.canos = estado.canos.filter((cano) => cano.x + JOGO.larguraCano > -10);
    estado.deslocamentoChao = (estado.deslocamentoChao + JOGO.velocidadeCanos) % 24;
  }

  /** Retorna true se o pássaro bateu no teto, no chão ou em algum cano. */
  function passaroColidiu() {
    const { y } = estado.passaro;
    const raio = JOGO.passaroRaio;

    if (y - raio <= 0 || y + raio >= TELA.altura - TELA.alturaChao) return true;

    const metadeAbertura = JOGO.abertura / 2;
    return estado.canos.some((cano) => {
      const alturaCanoSuperior = cano.centroAbertura - metadeAbertura;
      const topoCanoInferior = cano.centroAbertura + metadeAbertura;

      const bateuEmCima = circuloColideComRetangulo(
        JOGO.passaroX, y, raio, cano.x, 0, JOGO.larguraCano, alturaCanoSuperior
      );
      const bateuEmBaixo = circuloColideComRetangulo(
        JOGO.passaroX, y, raio, cano.x, topoCanoInferior, JOGO.larguraCano, TELA.altura - topoCanoInferior
      );
      return bateuEmCima || bateuEmBaixo;
    });
  }

  function atualizarVoo() {
    estado.tempoDeVoo += PASSO_SIMULACAO / 1000;

    atualizarPassaro();
    atualizarCanos();

    estado.multiplicador = calcularMultiplicador(estado.tempoDeVoo);
    atualizarRetornoAtual();

    if (passaroColidiu()) crashar();
  }

  /** Depois do crash, o pássaro cai até o chão. */
  function atualizarQueda() {
    const passaro = estado.passaro;
    const alturaDoChao = TELA.altura - TELA.alturaChao - JOGO.passaroRaio;
    if (passaro.y >= alturaDoChao) return;

    passaro.velocidade = Math.min(passaro.velocidade + JOGO.gravidade * 1.4, JOGO.velocidadeMaximaQueda + 4);
    passaro.y = Math.min(passaro.y + passaro.velocidade, alturaDoChao);
  }

  function atualizarSimulacao() {
    if (estado.fase === FASES.VOANDO) atualizarVoo();
    else if (estado.fase === FASES.CRASH) atualizarQueda();
  }


  /* ===================================================================
     8. DESENHO NO CANVAS
     =================================================================== */

  function desenharFundo() {
    const degrade = ctx.createLinearGradient(0, 0, 0, TELA.altura);
    degrade.addColorStop(0, CORES.ceu[0]);
    degrade.addColorStop(0.6, CORES.ceu[1]);
    degrade.addColorStop(1, CORES.ceu[2]);
    ctx.fillStyle = degrade;
    ctx.fillRect(0, 0, TELA.largura, TELA.altura);

    ctx.fillStyle = CORES.nuvem;
    for (const nuvem of nuvens) {
      if (estaVoando()) nuvem.x -= nuvem.velocidade;
      if (nuvem.x < -120) nuvem.x = TELA.largura + 60;

      const largura = 90 * nuvem.escala;
      ctx.beginPath();
      ctx.ellipse(nuvem.x, nuvem.y, largura * 0.5, 18 * nuvem.escala, 0, 0, Math.PI * 2);
      ctx.ellipse(nuvem.x + largura * 0.3, nuvem.y - 10 * nuvem.escala, largura * 0.35, 18 * nuvem.escala, 0, 0, Math.PI * 2);
      ctx.ellipse(nuvem.x - largura * 0.3, nuvem.y - 6 * nuvem.escala, largura * 0.3, 14 * nuvem.escala, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function desenharCanos() {
    const metadeAbertura = JOGO.abertura / 2;
    const alturaTampa = JOGO.alturaTampaCano;
    const saliencia = JOGO.salienciaTampaCano;
    const topoChao = TELA.altura - TELA.alturaChao;

    for (const cano of estado.canos) {
      const alturaCanoSuperior = cano.centroAbertura - metadeAbertura;
      const topoCanoInferior = cano.centroAbertura + metadeAbertura;

      const degrade = ctx.createLinearGradient(cano.x, 0, cano.x + JOGO.larguraCano, 0);
      degrade.addColorStop(0, CORES.cano.sombra);
      degrade.addColorStop(0.45, CORES.cano.brilho);
      degrade.addColorStop(1, CORES.cano.lateral);

      // Corpo e tampa dos dois canos
      ctx.fillStyle = degrade;
      ctx.fillRect(cano.x, 0, JOGO.larguraCano, alturaCanoSuperior);
      ctx.fillRect(cano.x, topoCanoInferior, JOGO.larguraCano, topoChao - topoCanoInferior);
      ctx.fillRect(cano.x - saliencia, alturaCanoSuperior - alturaTampa, JOGO.larguraCano + saliencia * 2, alturaTampa);
      ctx.fillRect(cano.x - saliencia, topoCanoInferior, JOGO.larguraCano + saliencia * 2, alturaTampa);

      // Bordas
      ctx.strokeStyle = CORES.cano.borda;
      ctx.lineWidth = 2;
      ctx.strokeRect(cano.x, -2, JOGO.larguraCano, alturaCanoSuperior + 2);
      ctx.strokeRect(cano.x, topoCanoInferior, JOGO.larguraCano, topoChao - topoCanoInferior);
      ctx.strokeRect(cano.x - saliencia, alturaCanoSuperior - alturaTampa, JOGO.larguraCano + saliencia * 2, alturaTampa);
      ctx.strokeRect(cano.x - saliencia, topoCanoInferior, JOGO.larguraCano + saliencia * 2, alturaTampa);
    }
  }

  function desenharChao() {
    const topo = TELA.altura - TELA.alturaChao;

    ctx.fillStyle = CORES.chao.terra;
    ctx.fillRect(0, topo, TELA.largura, TELA.alturaChao);

    ctx.fillStyle = CORES.chao.grama;
    ctx.fillRect(0, topo, TELA.largura, 14);

    // Triângulos de grama que se movem junto com os canos
    ctx.fillStyle = CORES.chao.detalheGrama;
    for (let x = -24 + (24 - estado.deslocamentoChao); x < TELA.largura; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, topo + 14);
      ctx.lineTo(x + 12, topo);
      ctx.lineTo(x + 24, topo + 14);
      ctx.fill();
    }
  }

  function desenharPassaro(tempo) {
    const cor = CORES.passaro;
    let y = estado.passaro.y;
    let inclinacao = Math.max(-0.5, Math.min(estado.passaro.velocidade * 0.07, 1.2));

    // Na espera, o pássaro apenas flutua
    if (estado.fase === FASES.ESPERA) {
      y = (TELA.altura - TELA.alturaChao) / 2 + Math.sin(tempo / 280) * 8;
      inclinacao = 0;
    }

    ctx.save();
    ctx.translate(JOGO.passaroX, y);
    ctx.rotate(inclinacao);

    // Corpo
    ctx.fillStyle = cor.corpo;
    ctx.beginPath();
    ctx.arc(0, 0, JOGO.passaroRaio + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = cor.contorno;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Barriga
    ctx.fillStyle = cor.barriga;
    ctx.beginPath();
    ctx.ellipse(2, 6, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Asa (sobe quando o pássaro está subindo)
    const asaPraCima = estaVoando() && estado.passaro.velocidade < 0;
    ctx.fillStyle = cor.asa;
    ctx.beginPath();
    ctx.ellipse(-6, asaPraCima ? -2 : 3, 8, 5, asaPraCima ? -0.6 : 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Olho
    ctx.fillStyle = cor.olho;
    ctx.beginPath();
    ctx.arc(7, -5, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cor.pupila;
    ctx.beginPath();
    ctx.arc(9, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Bico
    ctx.fillStyle = cor.bico;
    ctx.beginPath();
    ctx.moveTo(14, -1);
    ctx.lineTo(24, 3);
    ctx.lineTo(14, 7);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function corDoMultiplicador(multiplicador) {
    if (multiplicador < 1) return CORES.multiplicador.prejuizo;
    if (multiplicador >= MULTIPLICADOR.limiteDourado) return CORES.multiplicador.alto;
    return CORES.multiplicador.lucro;
  }

  /** Escreve um texto centralizado, com contorno escuro para facilitar a leitura. */
  function desenharTexto(texto, x, y, tamanho, cor, peso = 800) {
    ctx.font = `${peso} ${tamanho}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, tamanho / 8);
    ctx.strokeStyle = CORES.contornoTexto;
    ctx.strokeText(texto, x, y);
    ctx.fillStyle = cor;
    ctx.fillText(texto, x, y);
  }

  function desenharInterface() {
    const multiplicador = estado.multiplicador;
    const centroX = TELA.largura / 2;
    const centroY = TELA.altura / 2;

    // Multiplicador grande no topo (pulsa levemente na fase de lucro)
    const pulso = estaVoando() && multiplicador >= 1 ? 1 + Math.sin(performance.now() / 160) * 0.02 : 1;
    ctx.save();
    ctx.translate(centroX, 96);
    ctx.scale(pulso, pulso);
    desenharTexto(`${multiplicador.toFixed(2)}x`, 0, 0, 72, corDoMultiplicador(multiplicador));
    ctx.restore();

    // Nome da fase atual
    if (estaVoando()) {
      const emPrejuizo = multiplicador < 1;
      desenharTexto(
        emPrejuizo ? 'FASE DE PREJUÍZO' : 'FASE DE LUCRO',
        centroX, 150, 15,
        emPrejuizo ? CORES.nomeDaFase.prejuizo : CORES.nomeDaFase.lucro,
        700
      );
    }

    // Mensagens no meio da tela
    if (estado.fase === FASES.ESPERA) {
      desenharTexto('Faça sua aposta', centroX, centroY - 90, 28, CORES.textoPrincipal, 700);
      desenharTexto('e inicie o voo', centroX, centroY - 56, 18, CORES.textoSecundario, 600);
    } else if (estado.fase === FASES.CRASH) {
      desenharTexto('CRASH!', centroX, centroY - 40, 56, CORES.crash.titulo);
      desenharTexto(`-${formatarReais(estado.resultado.valor)}`, centroX, centroY + 10, 26, CORES.crash.valor, 700);
    } else if (estado.fase === FASES.SAQUE) {
      desenharTexto('CASH OUT!', centroX, centroY - 40, 52, CORES.saque.titulo);
      desenharTexto(`+${formatarReais(estado.resultado.valor)}`, centroX, centroY + 10, 28, CORES.saque.valor, 700);
    }
  }

  function desenharCena(tempo) {
    ctx.clearRect(0, 0, TELA.largura, TELA.altura);
    desenharFundo();
    desenharCanos();
    desenharChao();
    desenharPassaro(tempo);
    desenharInterface();
  }


  /* ===================================================================
     LAÇO PRINCIPAL
     A simulação usa passo fixo (60/s) para o jogo ter a mesma velocidade
     em qualquer computador; o desenho acontece a cada quadro.
     =================================================================== */

  let tempoAnterior = performance.now();
  let tempoAcumulado = 0;

  function lacoPrincipal(tempoAtual) {
    tempoAcumulado += Math.min(tempoAtual - tempoAnterior, 100);
    tempoAnterior = tempoAtual;

    while (tempoAcumulado >= PASSO_SIMULACAO) {
      atualizarSimulacao();
      tempoAcumulado -= PASSO_SIMULACAO;
    }

    desenharCena(tempoAtual);
    requestAnimationFrame(lacoPrincipal);
  }


  /* ===================================================================
     9. TECLA DE CASH OUT CONFIGURÁVEL
     =================================================================== */

  const NOMES_DE_TECLAS = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
  const TECLAS_MODIFICADORAS = [
    'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight',
    'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'Tab',
  ];

  function nomeDaTecla(evento) {
    if (NOMES_DE_TECLAS[evento.key]) return NOMES_DE_TECLAS[evento.key];
    return evento.key.length === 1 ? evento.key.toUpperCase() : evento.key;
  }

  function atualizarTeclaCashOut() {
    elementos.rotuloTeclaCashOut.textContent = teclaCashOut.aguardando ? 'Pressione…' : teclaCashOut.rotulo;
    elementos.rotuloTeclaCashOut.classList.toggle('aguardando', teclaCashOut.aguardando);
    elementos.botaoTeclaCashOut.textContent = teclaCashOut.aguardando ? 'Cancelar' : 'Alterar';
    atualizarControles(); // mantém o texto do botão "CASH OUT [tecla]" em dia
  }

  function iniciarCapturaDeTecla() {
    if (estaVoando()) return;
    teclaCashOut.aguardando = true;
    atualizarTeclaCashOut();
    exibirMensagem('Pressione a nova tecla de Cash Out (Esc cancela).');
  }

  function cancelarCapturaDeTecla() {
    if (!teclaCashOut.aguardando) return;
    teclaCashOut.aguardando = false;
    atualizarTeclaCashOut();
  }

  /** Recebe a próxima tecla pressionada e a define como atalho do Cash Out. */
  function capturarTecla(evento) {
    if (evento.code === 'Escape') {
      cancelarCapturaDeTecla();
      return exibirMensagem('Alteração cancelada.');
    }
    if (evento.code === 'Space') {
      return exibirMensagem('O Espaço já é usado para voar. Escolha outra tecla.', 'negativo');
    }
    if (TECLAS_MODIFICADORAS.includes(evento.code)) return; // ignora Shift, Ctrl, Alt etc. sozinhos

    teclaCashOut.codigo = evento.code;
    teclaCashOut.rotulo = nomeDaTecla(evento);
    teclaCashOut.aguardando = false;

    try {
      localStorage.setItem(
        CHAVE_TECLA_SALVA,
        JSON.stringify({ codigo: teclaCashOut.codigo, rotulo: teclaCashOut.rotulo })
      );
    } catch (_) { /* sem armazenamento disponível: vale só nesta sessão */ }

    atualizarTeclaCashOut();
    exibirMensagem(`Tecla de Cash Out definida: ${teclaCashOut.rotulo}.`, 'positivo');
  }

  function carregarTeclaSalva() {
    try {
      const salva = JSON.parse(localStorage.getItem(CHAVE_TECLA_SALVA));
      if (salva && salva.codigo && salva.rotulo) {
        teclaCashOut.codigo = salva.codigo;
        teclaCashOut.rotulo = salva.rotulo;
      }
    } catch (_) { /* usa a tecla padrão */ }
  }


  /* ===================================================================
     10. EVENTOS E INICIALIZAÇÃO
     =================================================================== */

  function registrarEventos() {
    // Botão principal: inicia a rodada ou saca
    elementos.botaoAcao.addEventListener('click', () => {
      if (estaVoando()) sacar();
      else iniciarRodada();
      elementos.botaoAcao.blur(); // evita que a barra de espaço "aperte" o botão de novo
    });

    // Clique no canvas faz o pássaro subir
    canvas.addEventListener('pointerdown', (evento) => {
      evento.preventDefault();
      impulsionarPassaro();
    });

    // Teclado: Espaço = voar, tecla configurada = sacar
    document.addEventListener('keydown', (evento) => {
      if (teclaCashOut.aguardando) {
        evento.preventDefault();
        capturarTecla(evento);
        return;
      }

      if (!estaVoando()) return;

      if (evento.code === 'Space') {
        evento.preventDefault();
        if (!evento.repeat) impulsionarPassaro();
      } else if (evento.code === teclaCashOut.codigo) {
        evento.preventDefault();
        if (!evento.repeat) sacar();
      }
    });

    document.addEventListener('keyup', (evento) => {
      if (evento.code === 'Space' && estaVoando()) evento.preventDefault();
    });

    // Campo de aposta
    elementos.campoAposta.addEventListener('keydown', (evento) => {
      if (evento.key === 'Enter') iniciarRodada();
    });
    elementos.campoAposta.addEventListener('blur', () => {
      const valor = lerValorAposta();
      if (Number.isFinite(valor)) {
        elementos.campoAposta.value = Math.max(JOGO.apostaMinima, valor).toFixed(2);
      }
    });

    // Atalhos de valor (Mín, ½, 2×, Máx)
    elementos.botoesAtalho.forEach((botao) => {
      botao.addEventListener('click', () => aplicarAtalhoDeAposta(botao.dataset.atalho));
    });

    // Resetar saldo
    elementos.botaoResetarSaldo.addEventListener('click', () => {
      if (estaVoando()) return;
      estado.saldo = JOGO.saldoInicial;
      atualizarSaldo('piscar-ganho');
      exibirMensagem('Saldo resetado para R$ 1.000,00.');
    });

    // Alterar a tecla de Cash Out
    elementos.botaoTeclaCashOut.addEventListener('click', () => {
      if (teclaCashOut.aguardando) cancelarCapturaDeTecla();
      else iniciarCapturaDeTecla();
      elementos.botaoTeclaCashOut.blur();
    });
  }

  function inicializar() {
    carregarTeclaSalva();
    reiniciarMundo();
    atualizarSaldo();
    atualizarTeclaCashOut();
    atualizarRetornoAtual();
    registrarEventos();
    requestAnimationFrame(lacoPrincipal);
  }

  inicializar();
})();