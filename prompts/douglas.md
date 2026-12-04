# 🎮 Projeto Triguinho 

## 1. Desenvolvimento do jogo Triguinho

### Objetivo
Desenvolver um jogo de caça-níqueis (*Slot Machine*) inspirado na temática de Minecraft, utilizando o trigo como personagem principal, representado pelo nome **Triguinho**.

### Requisitos técnicos
- Utilizar HTML5, CSS3 e JavaScript.
- Separar a estrutura do projeto em três arquivos principais:
  - `index.html`
  - `style.css`
  - `script.js`
- Criar um diretório específico para armazenar as imagens dos personagens.
- Organizar corretamente os caminhos relativos dos recursos visuais.
- Manter a estrutura do código simples, modular e de fácil manutenção.

### Requisitos funcionais
- Substituir os símbolos tradicionais de caça-níqueis por imagens de monstros do Minecraft.
- Utilizar o trigo do Minecraft como elemento visual principal, representando o Triguinho.
- Desenvolver uma interface intuitiva e funcional.
- Garantir a correta exibição dos elementos gráficos.

---

## 2. Implementação da mecânica de jogo 3x3

### Objetivo
Evoluir a mecânica inicial do Triguinho para um sistema de rolagem composto por nove posições, organizadas em uma matriz de três linhas por três colunas.

### Requisitos funcionais
- Implementar uma matriz de símbolos no formato 3x3.
- Desenvolver a lógica de identificação de combinações vencedoras.
- Reconhecer combinações nas seguintes direções:
  - Horizontal.
  - Vertical.
  - Diagonal.
- Implementar um sistema de validação das combinações identificadas.
- Calcular e disponibilizar premiações de acordo com as combinações vencedoras.
- Corrigir possíveis inconsistências na lógica de execução e validação do jogo.

### Interface e gerenciamento de saldo
- Substituir a nomenclatura de créditos por valores monetários em reais (R$).
- Definir o saldo inicial em **R$ 100,00**.
- Implementar controles para aumentar e diminuir o valor das apostas.
- Centralizar as configurações de saldo inicial, limites e valores de aposta.
- Garantir que as operações de aposta e premiação respeitem as regras de saldo disponíveis.

---

## 3. Integração com a plataforma principal

### Objetivo
Preparar o Triguinho para funcionar como um dos jogos disponíveis na plataforma principal, preservando a identidade visual e a arquitetura existente.

### Requisitos funcionais
- Implementar um botão de retorno à página principal.
- Preservar a identidade visual da plataforma.
- Manter a consistência da navegação entre as páginas.
- Preparar a estrutura do jogo para integração com o banco de dados já utilizado pelo projeto principal.

### Requisitos técnicos
- Analisar a estrutura atual de persistência de dados da plataforma.
- Identificar os mecanismos existentes de comunicação com o banco de dados.
- Avaliar a reutilização de serviços, funções e componentes já implementados.
- Evitar a duplicação de estruturas e regras de negócio.
- Identificar os scripts, bibliotecas e dependências necessários para a integração.

### Diretrizes de integração
A integração deverá respeitar a arquitetura existente da plataforma, considerando:

- Autenticação e autorização de usuários.
- Persistência de dados.
- Gerenciamento de saldo.
- Comunicação entre o jogo e os serviços da aplicação.
- Validação e consistência das operações financeiras.

**Observação:** O gerenciamento de saldo deverá ser realizado por mecanismos confiáveis no backend, evitando que alterações realizadas exclusivamente no JavaScript do cliente sejam consideradas operações válidas.

---

## 4. Implementação das telas de autenticação

### Objetivo
Desenvolver as interfaces de login e cadastro da plataforma, mantendo a identidade visual do projeto de referência.

### Referência visual
[Uninabet — Projeto de referência](https://deceivingispart.github.io/uninabet/)

### Requisitos funcionais

#### Tela de login
- Implementar um campo para nome de usuário.
- Implementar um campo para senha.
- Disponibilizar navegação para a tela de cadastro.
- Manter o favicon original do projeto.

#### Tela de cadastro
- Implementar um campo para nome de usuário.
- Implementar um campo para senha.
- Implementar um campo para data de nascimento.
- Disponibilizar uma opção de confirmação dos termos de uso.
- Garantir navegação para a tela de login.

### Requisitos técnicos
- Utilizar a identidade visual do site de referência.
- Reproduzir cores, componentes, estilos e elementos visuais de maneira consistente.
- Preservar o favicon original.
- Organizar os arquivos e componentes por responsabilidade.
- Evitar duplicação de código entre as interfaces.
- Implementar validações adequadas para os campos de entrada.

---



## 🎯 Considerações finais

O projeto tem como finalidade desenvolver uma experiência integrada, combinando mecânicas de jogos, interfaces de autenticação e integração com uma plataforma web existente.

A prioridade é manter uma base de código organizada, reutilizável e de fácil manutenção, seguindo princípios de **Clean Code** e boas práticas de Engenharia de Software.

O desenvolvimento deverá preservar a compatibilidade com a arquitetura existente, permitindo a evolução contínua do projeto.
