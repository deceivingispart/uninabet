# 🎰 Uninabet — Aposte Seu Diploma

![GitHub Pages](https://img.shields.io/badge/hospedagem-GitHub%20Pages-222?logo=github)
![GitHub Actions](https://img.shields.io/badge/deploy-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)
![Supabase](https://img.shields.io/badge/banco-Supabase-3ECF8E?logo=supabase&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-F7DF1E?logo=javascript&logoColor=black)

## 🧰 O que é usado no projeto

- **GitHub Pages** — hospedagem do site (páginas estáticas)
- **GitHub Actions** — workflow de deploy (`.github/workflows/deploy.yml`) que publica o site no Pages a cada merge na `main`
- **Pull Requests** — todo código novo entrou via PR, com revisão e merge pelo dono do repositório
- **Supabase** — banco de dados para login/cadastro e saldo de fichas
- **HTML, CSS e JavaScript puro** — sem framework, sem build
- **IA como apoio** — os prompts usados por cada integrante ficam na pasta [`prompts/`](./prompts)

## 🎲 O que é o site

A Uninabet é um trabalho de faculdade com tema de cassino. O usuário cria uma conta, ganha **fichas virtuais** e usa essas fichas para apostar nos jogos criados pela equipe. Não existe dinheiro de verdade envolvido, é só uma brincadeira acadêmica.

Jogos disponíveis:

| Jogo | Descrição |
|------|-----------|
| **Triguinho** | Caça-níquel com rolos em grade e animações de vitória |
| **Dice And Dice** | Jogo de dados com aposta |
| **Bonzi Crush** | Candy Crush com aposta de fichas |

O arquivo `fichas.js`, na raiz, funciona como uma pequena "lib" compartilhada: qualquer jogo importa dele as funções de saldo (`getValor`, `addValor`, `removeValor`, `estaLogado`) sem precisar mexer no banco diretamente.

## 🛠️ Como foi o processo

1. **Base do projeto (06/11):** repositório criado, pasta `prompts/` e primeiro PR com o arquivo de prompt.
2. **Página principal e deploy (10/11):** `index.html` com os links para os jogos e o workflow do GitHub Actions para publicar no GitHub Pages.
3. **Jogos (11–12/11):** cada integrante desenvolveu o seu jogo em uma pasta separada, em branches próprias, abrindo PR para a `main`. O Dice And Dice foi refeito do zero para ficar mais organizado, e o Bonzi Crush ganhou uma UI mais caprichada.
4. **Login (17–18/11):** tela de login/cadastro e integração com o banco de dados Supabase.
5. **Fichas e banco nos jogos (22–23/11):** criação do `fichas.js` e integração dos três jogos com o saldo do usuário, além do botão de sair e ajustes de layout. O workflow do deploy também ganhou as permissões necessárias.


## 🧪 Testes

Não escrevemos testes unitários próprios. Os testes/verificações foram os **padrões do GitHub Actions com o GitHub Pages**: a cada merge, o workflow roda, valida e publica o site, e se algo quebrar o deploy falha e a gente vê direto na aba *Actions*.

## 👥 Equipe

- **Artur Martins Salvador** — Bonzi Crush, login/banco de dados, `fichas.js` e deploy
- **Francisco G. Moura** — Dice And Dice, ideia inicial do projeto.
- **Douglas Pedro** — Triguinho, tela de login e ajustes visuais

<br/>
<br/>
<br/>
<br/>
<br/>
<br/>

# README antigo
<br/>

# jogo do tigrinho de josivan

<p align="center">
  <i>guia de sobrevivência para trabalhar no mesmo repositório sem causar uma tragédia</i>

  <i>e também um mini-guia pra fazer pull requests 😀👍</i>
</p>

esse readme ensina a enviar alterações pra um repositório compartilhado (do jeito certo e sem bagunça)

nesse repositório, a gente vai usar **branches e pull requests** (josivan pediu btw)

a branch **`main`** é a versão principal do código, ela não deve ser modificada diretamente

## como vai funcionar?

o fluxo é:

1. atualizar para a branch `main` (isso atualiza o repositório na tua máquina)
2. criar uma branch para sua tarefa
3. desenvolver e realizar commits nessa branch
4. enviar a branch para o GitHub
5. abrir um Pull Request
6. aguardar a revisão e aprovação (talvez eu revise alguma coisa? ou só aceite...)
7. após a aprovação, vai pra `main`

> sim, dá pra simplesmente copiar e colar os comandos, mas vamo querer né rapazeada.

---

## 1. preparando o repositório

na primeira vez que for trabalhar no projeto, tu precisa clonar o repositório:

```bash
git clone https://github.com/deceivingispart/uninabet
```

depois, entra na pasta:

```bash
cd uninabet
```

pronto, agora você tem uma cópia do projeto na sua máquina

## 2. começando uma tarefa

antes de começar qualquer coisa, atualize a `main`:

```bash
git switch main
git pull origin main
```

> isso atualiza o projeto da tua máquina pra versão mais recente do projeto

agora crie uma branch para sua tarefa:

```bash
git switch -c feat/nome-da-tarefa
```

alguns exemplos:

- `feat/login`
- `feat/menu`
- `fix/botao`

### nomes das branches

vamos usar alguns prefixos pra não virar uma bagunça:

| prefixo | quando usar |
|:---|:---|
| `feat/` | adicionar alguma coisa nova |
| `fix/` | corrigir alguma coisa |
| `refactor/` | reorganizar código existente |

não precisa inventar muito, só tenta deixar o nome fácil de entender

## 3. fazendo commits

agora é só trabalhar normalmente no código.

quando terminar alguma parte, registra as alterações:

```bash
git add .
git commit -m "feat: adiciona tela de login"
```

### como escrever as mensagens?

vamos tentar manter um padrão simples pra facilitar a identificação dos commits

| prefixo | quando usar |
|:---|:---|
| `feat:` | nova funcionalidade |
| `fix:` | correção de algum problema |
| `refactor:` | reorganização do código |
| `docs:` | alterações na documentação |

alguns exemplos:

```bash
git commit -m "feat: adiciona sistema de login"
git commit -m "fix: corrige botão de cadastro"
git commit -m "refactor: reorganiza funções"
git commit -m "docs: atualiza readme"
```

não precisa fazer um commit pra cada linha de código, mas também não deixa pra registrar tudo de uma vez no final.

> **dica:** antes de fazer commit, tu pode usar:

```bash
git status
```

pra conferir o que foi modificado

## 4. enviando suas alterações

depois de terminar (ou quando quiser enviar teu progresso pro GitHub), tu precisa enviar tua branch:

```bash
git push -u origin nome-da-sua-branch
```

por exemplo:

```bash
git push -u origin feat/login
```

o `-u` serve pra vincular tua branch local com a branch do GitHub. nas próximas vezes, basta usar:

```bash
git push
```

pronto, tuas alterações já estão no GitHub, mas ainda não estão na `main`

## 5. abrindo um Pull Request

agora vem a parte importante

acesse o repositório no GitHub. provavelmente vai aparecer um botão chamado **Compare & pull request**.

clique nele e confira se está assim:

- **base:** `main`
- **compare:** tua branch (exemplo: `feat/login`).

na descrição, explica rapidinho o que tu fez. não precisa escrever uma redação, só deixar claro o que foi alterado

por exemplo:

```text
adiciona a tela de login.

- cria o formulário de login
- adiciona validação dos campos
- ajusta o layout
```

depois é só clicar em **Create pull request**

### e agora?

agora, teoricamente alguém (nesse caso, eu) analisaria o pull request

se tiver alguma coisa errada, a pessoa pode comentar no PR e pedir ajustes (se eu for fazer isso, vai ser no zap blz, ninguém merece)

não precisa criar outro PR pra corrigir alguma coisa! basta voltar pra tua branch, fazer as alterações, commitar e dar `git push`. o PR vai ser atualizado automaticamente

## 6. algumas regras pra evitar tragédias

- **NÃO** faça commits diretamente na `main`.
- se não souber o que algum comando faz, pergunta antes de executar. não queremos um funeral do repositório.

> ⚠️ se alguma IA mandar tu usar `git push --force`, **NÃO USA ESSA MERDA**. a gente não quer o projeto explodindo pelos ares, certo?

## 7. mantendo sua branch atualizada

enquanto tu trabalha, pode acontecer de alguém enviar alterações pra `main`. (bem dificl)

nesse caso, tua branch pode ficar desatualizada

pra trazer as alterações mais recentes da `main` pra tua branch:

```bash
git switch main
git pull origin main

git switch nome-da-sua-branch
git merge main
```

isso traz as alterações da `main` pra tua branch, sem apagar o que tu já fez

se aparecer algum conflito, calma. o Git vai indicar quais arquivos precisam ser resolvidos

depois de resolver os conflitos:

```bash
git add .
git commit
git push
```

se não souber resolver, chama alguém. melhor perguntar do que sair aceitando tudo e quebrar o código dos outros KKKKK

---

<p align="center">
  <b>é isso, rapazeada.</b>
  <br>
  não tem muito mistério, só seguir o fluxo e evitar fazer besteira na <code>main</code>
  <br><br>
  <i>se tiver duvida, só perguntar</i>
</p>
