import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const db = createClient(
  "https://tffghbchyvofvnljwczv.supabase.co",
  "sb_publishable_sltKoo-w1DTFSbq78vEM5g_AaOqV8G5",
);

const btn = document.getElementById("fichas-btn");

function mostrarFichas(qtd) {
  btn.textContent = `🪙 ${Number(qtd).toLocaleString("pt-BR")} fichas`;
  btn.removeAttribute("href"); // deixa de ser link pro login
}

async function atualizarFichas() {
  const salvo = JSON.parse(localStorage.getItem("uninabet_login"));
  if (!salvo) return; // não logado: continua o botão "Entrar"

  // mostra o valor guardado no navegador na hora, pra não piscar "Entrar"
  mostrarFichas(salvo.fichas ?? 0);

  // busca o valor atual no banco
  const { data } = await db
    .from("user")
    .select("fichas")
    .eq("id", salvo.id)
    .maybeSingle();

  if (data) {
    mostrarFichas(data.fichas);
    salvo.fichas = data.fichas;
    localStorage.setItem("uninabet_login", JSON.stringify(salvo)); // atualiza o cache
  }
}

atualizarFichas();

// se o usuário voltar pra página pelo botão "voltar", o navegador pode
// reaproveitar a página sem recarregar; isso força a atualização
window.addEventListener("pageshow", (e) => {
  if (e.persisted) atualizarFichas();
});
