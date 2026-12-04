1. Desenvolvimento do jogo Triguinho

Objetivo: Desenvolver um jogo de caça-níqueis (slot machine) inspirado na temática do Minecraft, utilizando o nome Triguinho como referência ao personagem do projeto.

Requisitos técnicos:

Utilizar HTML5, CSS3 e JavaScript.

Separar a implementação em três arquivos:

index.html

style.css

script.js

Criar uma pasta específica para armazenar as imagens dos personagens.

Garantir que os caminhos dos recursos visuais estejam corretamente configurados.

Requisitos funcionais:

Substituir os símbolos tradicionais de caça-níqueis por imagens de monstros do Minecraft.

Utilizar o trigo do Minecraft como personagem principal, representando o Triguinho.

Desenvolver uma interface simples, funcional e de fácil manutenção.


2. Implementação da mecânica de jogo 3x3

Objetivo: Evoluir a mecânica inicial do Triguinho para um sistema de rolagem com nove posições, organizadas em uma matriz 3x3.

Requisitos funcionais:

Organizar os símbolos em três linhas e três colunas.

Implementar combinações vencedoras nos seguintes sentidos:

Horizontal.

Vertical.

Diagonal.

Permitir que o jogador obtenha premiações conforme as combinações identificadas.

Implementar validação das combinações vencedoras.

Corrigir possíveis inconsistências na lógica de funcionamento.

Interface e economia do jogo:

Substituir a nomenclatura de créditos por valores monetários em reais (R$).

Definir um saldo inicial de R$ 100,00.

Disponibilizar controles para aumentar e diminuir o valor da aposta.

Permitir a configuração centralizada do saldo inicial e dos valores de aposta.


3. Integração com a plataforma principal

Objetivo: Preparar o Triguinho para funcionar como um dos jogos disponíveis dentro da plataforma principal.

Requisitos funcionais:

Implementar um botão para retornar à página principal.

Preservar a identidade visual e a navegação da plataforma.

Preparar a estrutura para integração com o sistema de banco de dados já utilizado pelo site principal.

Requisitos técnicos:

Avaliar a estrutura atual de persistência de dados da plataforma.

Identificar os mecanismos de integração entre o jogo e o banco de dados.

Planejar a reutilização dos serviços existentes, evitando duplicação de estruturas.

Identificar quais scripts, bibliotecas e dependências são necessários para a integração.

Observação: A integração com o banco de dados deverá respeitar a arquitetura existente da plataforma, incluindo as regras de autenticação, persistência e gerenciamento de saldo.


4. Implementação das telas de autenticação

Objetivo: Desenvolver as interfaces de login e cadastro da plataforma, mantendo a identidade visual do projeto de referência.

Requisitos funcionais:

Criar uma tela de login contendo os campos de usuário e senha.

Criar uma tela de cadastro contendo:

Nome de usuário.

Senha.

Data de nascimento.

Confirmação dos termos de uso da plataforma.

Manter o favicon original do projeto.

Garantir navegação entre as telas de login e cadastro.

Requisitos técnicos:

Utilizar a identidade visual do site de referência: https://deceivingispart.github.io/uninabet/

Reproduzir cores, componentes, estilos e elementos visuais de maneira consistente.

Manter o código organizado e separado por responsabilidades.
