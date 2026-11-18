import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const db = createClient(
  "https://tffghbchyvofvnljwczv.supabase.co",
  "sb_publishable_sltKoo-w1DTFSbq78vEM5g_AaOqV8G5",
);

// login
// console.log(data ? "logou" : "errado");

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("uninabet_login")) {
    window.location.replace("index.html");
    return;
  }

  // Elementos de navegação entre abas
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const formLogin = document.getElementById("form-login");
  const formRegister = document.getElementById("form-register");
  const linkToRegister = document.getElementById("link-to-register");
  const linkToLogin = document.getElementById("link-to-login");
  const feedback = document.getElementById("feedback");

  // Função para alternar entre Login e Cadastro
  function switchScreen(screen) {
    if (screen === "login") {
      tabLogin.classList.add("active");
      tabRegister.classList.remove("active");
      formLogin.classList.add("active");
      formRegister.classList.remove("active");
    } else {
      tabRegister.classList.add("active");
      tabLogin.classList.remove("active");
      formRegister.classList.add("active");
      formLogin.classList.remove("active");
    }
  }

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
  }

  function hideFeedback() {
    feedback.className = "feedback hidden";
    feedback.textContent = "";
  }

  tabLogin.addEventListener("click", () => switchScreen("login"));
  tabRegister.addEventListener("click", () => switchScreen("register"));
  linkToRegister.addEventListener("click", (e) => {
    e.preventDefault();
    switchScreen("register");
  });
  linkToLogin.addEventListener("click", (e) => {
    e.preventDefault();
    switchScreen("login");
  });

  // Exibir/Ocultar senha
  document.querySelectorAll(".toggle-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.input);
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.textContent = isPassword ? "🙈" : "👁️";
    });
  });

  // AQUI COMEÇA A PARTE DE LOGIN
  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    // pega os valores digitados no campo login/senha
    const login = document.getElementById("login-user").value.trim();
    const senha = document.getElementById("login-pass").value;

    const { data, error } = await db // esse código puxa do banco de dados
      .from("user") // da tabela user
      .select("*") // seleciona todos
      .eq("name", login) // pega o nome do usuario
      .eq("senha", senha) // pega a senha do usuario
      .maybeSingle();

    if (error || !data) {
      showFeedback("Nome ou senha incorretos.", "error");
      return;
    }

    localStorage.setItem("uninabet_login", JSON.stringify(data)); // salva em um "mini" banco de dados no navegador pra o login ficar persistente
    window.location.href = "../index.html"; // redireciona pra pagina principal
  });

  // AQUI COMEÇA A PARTE DE REGISTROS
  formRegister.addEventListener("submit", async (e) => {
    e.preventDefault();

    // pega os valores digitados no campo login/senha
    const login = document.getElementById("reg-user").value.trim();
    const senha = document.getElementById("reg-pass").value;

    if (!login || login.length < 3) {
      showFeedback("O login deve ter pelo menos 3 caracteres.", "error");
      return;
    }

    if (!senha || senha.length < 6) {
      showFeedback("A senha deve ter no mínimo 6 caracteres.", "error");
      return;
    }

    const { data, error } = await db // esse código manda pro banco de dados
      .from("user") // na tabela user
      .insert({ name: login, senha }) // cria um novo usuario com nome e senha
      .select() // pede o registro criado de volta
      .single();

    if (error) {
      if (error.code === "23505") {
        // 23505 = erro de duplicado, o nome já existe no banco (coluna unique)
        showFeedback("Este login já está em uso. Escolha outro.", "error");
      } else {
        showFeedback("Erro ao cadastrar: " + error.message, "error");
      }
      return;
    }

    localStorage.setItem("uninabet_login", JSON.stringify(data)); // salva no navegador pra o login ficar persistente (já loga o usuario)
    window.location.href = "../index.html"; // redireciona pra pagina principal
  });
});
