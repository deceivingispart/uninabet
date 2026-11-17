document.addEventListener('DOMContentLoaded', () => {
  // Elementos de navegação entre abas
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');
  const linkToRegister = document.getElementById('link-to-register');
  const linkToLogin = document.getElementById('link-to-login');
  const feedback = document.getElementById('feedback');

  // Elementos do Modal de Termos
  const termsModal = document.getElementById('terms-modal');
  const openTermsBtn = document.getElementById('open-terms');
  const closeTermsBtn = document.getElementById('close-terms');
  const acceptTermsBtn = document.getElementById('accept-terms-btn');
  const termsCheckbox = document.getElementById('reg-terms');

  // Função para alternar entre Login e Cadastro
  function switchScreen(screen) {
    hideFeedback();
    if (screen === 'login') {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      formLogin.classList.add('active');
      formRegister.classList.remove('active');
    } else {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      formRegister.classList.add('active');
      formLogin.classList.remove('active');
    }
  }

  tabLogin.addEventListener('click', () => switchScreen('login'));
  tabRegister.addEventListener('click', () => switchScreen('register'));
  linkToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    switchScreen('register');
  });
  linkToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    switchScreen('login');
  });

  // Exibir/Ocultar senha
  document.querySelectorAll('.toggle-pass').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.input);
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.textContent = isPassword ? '🙈' : '👁️';
    });
  });

  // Modal de Termos de Uso
  openTermsBtn.addEventListener('click', () => {
    termsModal.classList.remove('hidden');
  });

  closeTermsBtn.addEventListener('click', () => {
    termsModal.classList.add('hidden');
  });

  acceptTermsBtn.addEventListener('click', () => {
    termsCheckbox.checked = true;
    termsModal.classList.add('hidden');
  });

  termsModal.addEventListener('click', (e) => {
    if (e.target === termsModal) {
      termsModal.classList.add('hidden');
    }
  });

  // Funções de Feedback
  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
  }

  function hideFeedback() {
    feedback.className = 'feedback hidden';
    feedback.textContent = '';
  }

  // Validação de idade mínima (18 anos)
  function isAdult(birthDateString) {
    const today = new Date();
    const birthDate = new Date(birthDateString + 'T00:00:00');
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 18;
  }

  // Envio do Formulário de Cadastro
  formRegister.addEventListener('submit', (e) => {
    e.preventDefault();

    const login = document.getElementById('reg-user').value.trim();
    const senha = document.getElementById('reg-pass').value;
    const nascimento = document.getElementById('reg-birth').value;
    const aceitouTermos = termsCheckbox.checked;

    if (!login || login.length < 3) {
      showFeedback('O login deve ter pelo menos 3 caracteres.', 'error');
      return;
    }

    if (!senha || senha.length < 6) {
      showFeedback('A senha deve ter no mínimo 6 caracteres.', 'error');
      return;
    }

    if (!nascimento) {
      showFeedback('Informe sua data de nascimento.', 'error');
      return;
    }

    if (!isAdult(nascimento)) {
      showFeedback('Você precisa ter 18 anos ou mais para se cadastrar.', 'error');
      return;
    }

    if (!aceitouTermos) {
      showFeedback('Você precisa aceitar os termos de uso da plataforma.', 'error');
      return;
    }

    // Salva usuário no localStorage (simulação funcional)
    const users = JSON.parse(localStorage.getItem('uninabet_users') || '{}');
    if (users[login.toLowerCase()]) {
      showFeedback('Este login já está em uso. Escolha outro.', 'error');
      return;
    }

    users[login.toLowerCase()] = {
      login,
      senha,
      nascimento,
      fichas: 1000
    };
    localStorage.setItem('uninabet_users', JSON.stringify(users));

    formRegister.reset();
    switchScreen('login');
    showFeedback('Cadastro realizado com sucesso! Faça seu login para receber suas 1.000 fichas.', 'success');
  });

  // Envio do Formulário de Login
  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();

    const login = document.getElementById('login-user').value.trim();
    const senha = document.getElementById('login-pass').value;

    if (!login || !senha) {
      showFeedback('Preencha seu login e sua senha.', 'error');
      return;
    }

    const users = JSON.parse(localStorage.getItem('uninabet_users') || '{}');
    const user = users[login.toLowerCase()];

    if (!user || user.senha !== senha) {
      showFeedback('Login ou senha incorretos.', 'error');
      return;
    }

    showFeedback(`Bem-vindo de volta, ${user.login}! Redirecionando...`, 'success');
    // Aqui você pode redirecionar para a página principal dos jogos:
    // window.location.href = 'jogos.html';
  });
});