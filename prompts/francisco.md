```
    Refatore o codigo seguindo esses principios de escrita

    <div class="CaixaExterna">

            <h1>Dice and Dice</h1>
            <h2>Saldo: R$ <span id="credito">100</span></h2>

            <h3>Escolha sua aposta</h3>

            <button onclick="escolher('par')">Par</button>
            <button onclick="escolher('impar')">Ímpar</button>

            <p>Valor da aposta:</p>
            <input type="number" id="aposta" min="1" placeholder="R$ 0">

            <button onclick="jogar()">JOGAR</button>

            <h2 id="dado">🎲</h2>
            <h3 id="resultado">Faça sua aposta!</h3>

        </div>

```

```

    troque o nome das classes, variáveis e afins para nomes que sejam condizentes a suas funções, tornando eles de fácil compreensão e fácil modificação de suas características.

```

```
    Botão de reiniciar: quando o jogo acabar em saldo zerado e o jogador clicar em "Tentar novamente (R$ 5.00)", o saldo deve voltar para R$ 5 e não para o saldo inicial de R$ 1000.

    <!-- HTML relevante -->
    <button id="botao-reiniciar" class="botao oculto" onclick="reiniciarJogo()">Tentar novamente (R$ 5.00)</button>
    <h2 class="texto-saldo">Saldo: R$ <span id="saldo-jogador">1000</span></h2>

```

```

    Faça a decoração da aplicação, deixe o visual do jogo mais bonito, com tema de cassino: fundo escuro com brilho vermelho, caixa com borda dourada, saldo em formato de pílula dourada, botão Par/Ímpar selecionado em dourado, campo de aposta com foco dourado e o número do dado dentro de uma caixa grande, com borda verde ao ganhar e vermelha ao perder (sem animação). Usar as fontes Bungee (título) e Poppins (texto), manter responsivo e manter as cores e tamanhos em variáveis no topo do CSS.
    
    <!-- HTML relevante -->
    <main class="caixa-do-jogo">
        <h1 class="titulo-do-jogo">Dice and Dice</h1>
     <h2 class="texto-saldo">Saldo: R$ <span id="saldo-jogador">1000</span></h2>
     <section class="secao-aposta">
           <div class="grupo-botoes-escolha">
             <button id="botao-par" class="botao botao-escolha">Par</button>
             <button id="botao-impar" class="botao botao-escolha">Ímpar</button>
          </div>
           <input type="number" id="campo-valor-aposta" class="campo-valor-aposta">
          <button id="botao-jogar" class="botao botao-principal">Jogar</button>
     </section>
     <section class="secao-resultado">
          <h2 id="exibicao-dado" class="exibicao-dado">🎲</h2>
          <h3 id="mensagem-resultado" class="mensagem-resultado">Teste Sua Sorte!</h3>
     </section>
    </main>

```

```

    Remova os links externos do index.html (Google Fonts). O head deve ficar apenas com o link do style.css. Troque as fontes por fontes do sistema, definidas nas variáveis do CSS: Impact para o título e Segoe UI para o texto, com Arial como reserva.

    <!-- HTML relevante -->
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Dice and Dice</title>
        <link rel="stylesheet" href="style.css">
    </head>

```

```

    Refatore o jogo "Dice and Dice" para funcionar com <script type="module" src="app.js"></script>, sem quebrar nada, para poder conectar um banco de dados depois. A IA removeu os onclick do HTML e passou os eventos dos botões (Par, Ímpar, Jogar e Tentar novamente) para addEventListener no app.js, mantendo a estrutura e a lógica do jogo.

```

```

    Adicione um botão de voltar no canto superior direito para ../index.html, sua mensagem deve ser uma (seta para esquerda) Voltar

```

```

    Reorganize a integração do dice-dice com o fichas.js, organizando de forma sistematica, reorganize a tela de quando o jogador entrar no jogo sem estar logado, impedindo ele de jogar ate que faça o login.

```