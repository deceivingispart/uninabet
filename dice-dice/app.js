import { getValor, addValor, removeValor, estaLogado } from "../fichas.js";

// ===== CONFIGURAÇÕES DO JOGO =====
const SALDO_AO_REINICIAR = 5;
const LADOS_DO_DADO = 6;
const MULTIPLICADOR_PREMIO = 2;

// Altere este caminho para a página de login do seu projeto.
const URL_LOGIN = "../login/login.html";

// ===== ELEMENTOS DA TELA =====
const telaLogin = document.getElementById("tela-login");
const telaJogo = document.getElementById("tela-jogo");
const botaoEntrar = document.getElementById("botao-entrar");

const textoSaldo = document.getElementById("saldo-jogador");
const campoValorAposta = document.getElementById("campo-valor-aposta");
const exibicaoDado = document.getElementById("exibicao-dado");
const mensagemResultado = document.getElementById("mensagem-resultado");
const botaoPar = document.getElementById("botao-par");
const botaoImpar = document.getElementById("botao-impar");
const botaoJogar = document.getElementById("botao-jogar");
const botaoReiniciar = document.getElementById("botao-reiniciar");

// ===== ESTADO =====
let saldoJogador = null;
let escolhaDoJogador = "";
let jogoInicializado = false;
let processando = false;

// ===== INICIALIZAÇÃO E LOGIN =====
botaoEntrar.addEventListener("click", function () {
    window.location.href = URL_LOGIN;
});

async function iniciarJogo() {
    if (!estaLogado()) {
        telaLogin.classList.remove("oculto");
        telaJogo.classList.add("oculto");
        return;
    }

    telaLogin.classList.add("oculto");
    telaJogo.classList.remove("oculto");
    mensagemResultado.innerText = "Carregando suas fichas...";

    try {
        const saldo = await getValor();

        if (saldo === null) {
            telaJogo.classList.add("oculto");
            telaLogin.classList.remove("oculto");
            document.getElementById("mensagem-login").innerText =
                "Não foi possível carregar sua conta. Entre novamente para continuar.";
            return;
        }

        saldoJogador = saldo;
        textoSaldo.innerText = saldoJogador;
        jogoInicializado = true;
        mensagemResultado.innerText = "Faça sua aposta!";

        if (saldoJogador <= 0) {
            encerrarJogo();
        }
    } catch (erro) {
        console.error("Erro ao carregar saldo:", erro);
        telaJogo.classList.add("oculto");
        telaLogin.classList.remove("oculto");
        document.getElementById("mensagem-login").innerText =
            "Ocorreu um erro ao carregar sua conta. Tente novamente.";
    }
}

// Atualiza o contador quando a biblioteca informar mudança no saldo.
window.addEventListener("fichas:mudou", function (evento) {
    saldoJogador = evento.detail;
    textoSaldo.innerText = saldoJogador;
});

// ===== EVENTOS DO JOGO =====
botaoPar.addEventListener("click", function () {
    escolherParOuImpar("par");
});

botaoImpar.addEventListener("click", function () {
    escolherParOuImpar("impar");
});

botaoJogar.addEventListener("click", jogarRodada);
botaoReiniciar.addEventListener("click", reiniciarJogo);

// ===== FUNÇÕES =====
function usuarioPodeJogar() {
    return estaLogado() && jogoInicializado && !processando;
}

function escolherParOuImpar(lado) {
    if (!usuarioPodeJogar()) return;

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

async function jogarRodada() {
    if (!usuarioPodeJogar()) return;

    const valorDaAposta = Number(campoValorAposta.value);

    if (escolhaDoJogador === "") {
        alert("Escolha par ou ímpar!");
        return;
    }

    if (!Number.isInteger(valorDaAposta) || valorDaAposta < 1 || valorDaAposta > saldoJogador) {
        alert("Valor de aposta inválido! Digite um número inteiro dentro do seu saldo.");
        return;
    }

    processando = true;
    botaoJogar.disabled = true;

    try {
        // A cobrança acontece ANTES do sorteio. Se retornar null, não inicia a rodada.
        const novoSaldo = await removeValor(valorDaAposta);

        if (novoSaldo === null) {
            mensagemResultado.className = "mensagem-resultado mensagem-derrota";
            mensagemResultado.innerText =
                "Não foi possível cobrar a aposta. Verifique seu saldo e tente novamente.";
            return;
        }

        saldoJogador = novoSaldo;
        textoSaldo.innerText = saldoJogador;

        const numeroSorteado = Math.floor(Math.random() * LADOS_DO_DADO) + 1;
        const tipoDoNumeroSorteado = numeroSorteado % 2 === 0 ? "par" : "impar";

        exibicaoDado.innerText = "🎲 " + numeroSorteado;

        if (escolhaDoJogador === tipoDoNumeroSorteado) {
            // O prêmio total é 2x a aposta; a aposta já foi debitada acima.
            const premio = valorDaAposta * MULTIPLICADOR_PREMIO;
            const saldoComPremio = await addValor(premio);

            exibicaoDado.className = "exibicao-dado dado-vitoria";

            if (saldoComPremio === null) {
                mensagemResultado.className = "mensagem-resultado mensagem-derrota";
                mensagemResultado.innerText =
                    "Você acertou, mas não foi possível creditar o prêmio. Entre em contato com o suporte.";
                return;
            }

            saldoJogador = saldoComPremio;
            textoSaldo.innerText = saldoJogador;

            mensagemResultado.className = "mensagem-resultado mensagem-vitoria";
            mensagemResultado.innerText =
                "Deu " + numeroSorteado + " (" + tipoDoNumeroSorteado.toUpperCase() +
                "). Você ganhou " + premio + "fichas";
        } else {
            exibicaoDado.className = "exibicao-dado dado-derrota";
            mensagemResultado.className = "mensagem-resultado mensagem-derrota";
            mensagemResultado.innerText =
                "Deu " + numeroSorteado + " (" + tipoDoNumeroSorteado.toUpperCase() +
                "). Você perdeu " + valorDaAposta + " fichas";
        }

        if (saldoJogador === 0) {
            encerrarJogo();
        }
    } catch (erro) {
        console.error("Erro ao processar rodada:", erro);
        mensagemResultado.className = "mensagem-resultado mensagem-derrota";
        mensagemResultado.innerText =
            "Ocorreu um erro ao processar a aposta. Atualize a página antes de jogar novamente.";
    } finally {
        processando = false;
        if (saldoJogador > 0 && jogoInicializado) {
            botaoJogar.disabled = false;
        }
    }
}

function encerrarJogo() {
    mensagemResultado.innerText = "Acabou as fichas! Fim de jogo.";
    botaoJogar.disabled = true;
    botaoReiniciar.classList.remove("oculto");
}

async function reiniciarJogo() {
    if (!estaLogado() || !jogoInicializado || processando) return;

    processando = true;
    botaoReiniciar.disabled = true;

    try {
        // Mantém o comportamento do jogo original: concede 5 fichas ao reiniciar.
        const novoSaldo = await addValor(SALDO_AO_REINICIAR);

        if (novoSaldo === null) {
            mensagemResultado.innerText = "Não foi possível adicionar fichas. Tente novamente.";
            return;
        }

        saldoJogador = novoSaldo;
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
    } catch (erro) {
        console.error("Erro ao reiniciar jogo:", erro);
        mensagemResultado.innerText = "Ocorreu um erro ao reiniciar. Tente novamente.";
    } finally {
        processando = false;
        botaoReiniciar.disabled = false;
    }
}

iniciarJogo();
