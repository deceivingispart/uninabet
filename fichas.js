/**
 * ============================================================
 *  fichas.js — lib de fichas da Uninabet
 * ============================================================
 *  Cuida do banco (Supabase) e do login pra você. É só importar
 *  e chamar as funções, sem mexer em banco nenhum.
 *
 *  COMO USAR
 *  tem que colocar NO FIM DO <body> essas linhas abaixo:
 *
 *    <script type="module">
 *      import { getValor, addValor, removeValor, estaLogado } from "../fichas.js";
 *    </script>
 *
 * ------------------------------------------------------------
 *  FUNÇÕES (todas async, use await, exceto estaLogado)
 * ------------------------------------------------------------
 *
 *  estaLogado()
 *    -> true se tem usuário logado, false se não.
 *       (é bom verificar isso no começo, se o usuário não tiver logado e mesmo assim jogar, ele não vai existir na database, vai bugar)
 *
 *  await getValor()
 *    -> saldo atual (número), ou null se não estiver logado.
 *
 *  await addValor(qtd)
 *    -> soma qtd fichas. Retorna o NOVO saldo, ou null se falhar.
 *       qtd precisa ser inteiro maior que 0.
 *
 *  await removeValor(qtd)
 *    -> tira qtd fichas. Retorna o NOVO saldo, ou null se falhar,
 *       não estiver logado OU não tiver saldo suficiente.
 *       qtd precisa ser inteiro maior que 0.
 *
 *  ATENÇÃO: sempre cheque se removeValor retornou null ANTES de
 *  rodar o jogo, senão dá pra jogar sem ficha!
 *
 * ------------------------------------------------------------
 *  EVENTO "fichas:mudou"
 * ------------------------------------------------------------
 *  Toda vez que o saldo muda, a página dispara esse evento com o
 *  novo saldo em e.detail. Use pra atualizar o contador da tela:
 *
 *    window.addEventListener("fichas:mudou", (e) => {
 *      document.getElementById("saldo").textContent = e.detail;
 *    });
 *
 * ------------------------------------------------------------
 *  EXEMPLO DE JOGO
 * ------------------------------------------------------------
 *
 *    async function girar() {
 *      const saldo = await removeValor(10);   // cobra a aposta
 *      if (saldo === null) {
 *        return alert("Sem fichas ou não logado!");
 *      }
 *
 *      const ganhou = Math.random() < 0.3;
 *      if (ganhou) await addValor(50);        // paga o prêmio
 *    }
 * ============================================================
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(
  "https://tffghbchyvofvnljwczv.supabase.co",
  "sb_publishable_sltKoo-w1DTFSbq78vEM5g_AaOqV8G5",
);

const CHAVE = "uninabet_login";

function getUsuario() {
  return JSON.parse(localStorage.getItem(CHAVE));
}

// atualiza o cache do navegador e avisa a página que o saldo mudou
function salvarCache(fichas) {
  const u = getUsuario();
  if (!u) return;
  u.fichas = fichas;
  localStorage.setItem(CHAVE, JSON.stringify(u));
  window.dispatchEvent(new CustomEvent("fichas:mudou", { detail: fichas }));
}

export function estaLogado() {
  return !!getUsuario();
}

// retorna o saldo atual (número) ou null se não estiver logado
export async function getValor() {
  const u = getUsuario();
  if (!u) return null;

  const { data, error } = await db
    .from("user")
    .select("fichas")
    .eq("id", u.id)
    .maybeSingle();

  if (error || !data) return u.fichas ?? 0; // fallback: valor do cache
  salvarCache(data.fichas);
  return data.fichas;
}

async function setValor(novo) {
  const u = getUsuario();
  const { error } = await db
    .from("user")
    .update({ fichas: novo })
    .eq("id", u.id);
  if (error) return false;
  salvarCache(novo);
  return true;
}

// soma fichas. retorna o novo saldo, ou null se falhar
export async function addValor(qtd) {
  if (!Number.isInteger(qtd) || qtd <= 0) return null;
  const atual = await getValor();
  if (atual === null) return null;
  return (await setValor(atual + qtd)) ? atual + qtd : null;
}

// tira fichas. retorna o novo saldo, ou null se falhar OU não tiver saldo
export async function removeValor(qtd) {
  if (!Number.isInteger(qtd) || qtd <= 0) return null;
  const atual = await getValor();
  if (atual === null || atual < qtd) return null;
  return (await setValor(atual - qtd)) ? atual - qtd : null;
}
