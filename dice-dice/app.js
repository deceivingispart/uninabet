// ===== CONFIGURAÇÕES DO JOGO (mude aqui para ajustar o jogo) =====
const SALDO_INICIAL = 1000;
const SALDO_AO_REINICIAR = 5;
const LADOS_DO_DADO = 6;
const MULTIPLICADOR_PREMIO = 2;

// ===== ESTADO DO JOGO =====
let saldoJogador = SALDO_INICIAL;
let escolhaDoJogador = "";

// ===== ELEMENTOS DA TELA =====
const textoSaldo = document.getElementById("saldo-jogador");
const campoValorAposta = document.getElementById("campo-valor-aposta");
const exibicaoDado = document.getElementById("exibicao-dado");
const mensagemResultado = document.getElementById("mensagem-resultado");
const botaoPar = document.getElementById("botao-par");
const botaoImpar = document.getElementById("botao-impar");
const botaoJogar = document.getElementById("botao-jogar");
const botaoReiniciar = document.getElementById("botao-reiniciar");

// ===== FUNÇÕES =====
function escolherParOuImpar(lado) {
    escolhaDoJogador = lado;

    botaoPar.classList.remove("botao-selecionado");
    botaoImpar.classList.remove("botao-selecionado");

    if (lado === "par") {
        botaoPar.classList.add("botao-selecionado");
    } else {
        botaoImpar.classList.add("botao-selecionado");
    }

    mensagemResultado.className = "mensagem-resultado";
    mensagemResultado.innerText = "Você escolheu " + lado.toUpperCase();
}

function jogarRodada() {
    let valorDaAposta = Number(campoValorAposta.value);

    if (escolhaDoJogador === "") {
        alert("Escolha par ou ímpar!");
        return;
    }

    if (valorDaAposta < 1 || valorDaAposta > saldoJogador) {
        alert("Valor de aposta inválido!");
        return;
    }

    let numeroSorteado = Math.floor(Math.random() * LADOS_DO_DADO) + 1;
    let tipoDoNumeroSorteado = numeroSorteado % 2 === 0 ? "par" : "impar";

    exibicaoDado.innerText = "🎲 " + numeroSorteado;

    if (escolhaDoJogador === tipoDoNumeroSorteado) {
        let lucro = valorDaAposta * (MULTIPLICADOR_PREMIO - 1);
        saldoJogador += lucro;

        exibicaoDado.className = "exibicao-dado dado-vitoria";

        mensagemResultado.className = "mensagem-resultado mensagem-vitoria";
        mensagemResultado.innerText =
            "Deu " + numeroSorteado + " (" + tipoDoNumeroSorteado.toUpperCase() + "). Você ganhou R$ " + lucro + "!";
    } else {
        saldoJogador -= valorDaAposta;

        exibicaoDado.className = "exibicao-dado dado-derrota";

        mensagemResultado.className = "mensagem-resultado mensagem-derrota";
        mensagemResultado.innerText =
            "Deu " + numeroSorteado + " (" + tipoDoNumeroSorteado.toUpperCase() + "). Você perdeu R$ " + valorDaAposta + "!";
    }

    textoSaldo.innerText = saldoJogador;

    if (saldoJogador === 0) {
        encerrarJogo();
    }
}

function encerrarJogo() {
    mensagemResultado.innerText = "Acabou o saldo! Fim de jogo.";
    botaoJogar.disabled = true;
    botaoReiniciar.classList.remove("oculto");
}

function reiniciarJogo() {
    saldoJogador = SALDO_AO_REINICIAR;
    escolhaDoJogador = "";

    textoSaldo.innerText = saldoJogador;
    exibicaoDado.innerText = "🎲";
    exibicaoDado.className = "exibicao-dado";
    mensagemResultado.className = "mensagem-resultado";
    mensagemResultado.innerText = "Faça sua aposta!";
    campoValorAposta.value = "";
    botaoPar.classList.remove("botao-selecionado");
    botaoImpar.classList.remove("botao-selecionado");
    botaoJogar.disabled = false;
    botaoReiniciar.classList.add("oculto");
}