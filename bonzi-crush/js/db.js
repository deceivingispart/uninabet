// Tudo que fala com o banco passa por aqui (via fichas.js, na raiz do projeto).
import { getValor, removeValor, addValor, estaLogado } from "../../fichas.js";

// true se tem usuário logado
export const logado = estaLogado;

// saldo atual de fichas (null se não estiver logado)
export const buscarSaldo = getValor;

// cobra a aposta: devolve o novo saldo, ou null se não tiver saldo suficiente
export const cobrar = removeValor;

// paga o prêmio (não faz nada se for 0)
export const pagar = (qtd) => (qtd > 0 ? addValor(qtd) : null);