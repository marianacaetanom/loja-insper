import { getCurrentUser, isCurrentUserAdmin } from "./user.js";

const endpoint = "/api/sugestoes";
export const MAX_LENGTH = 1000;

export async function submitSuggestion(text) {
  const user = getCurrentUser();
  const message = text.trim();
  if (!user || user.isAdmin || !message || message.length > MAX_LENGTH) {
    throw new Error("Não foi possível enviar a sugestão");
  }
  const author =
    user.isLocal && !user.firstName ? "Nome não informado" : user.nome;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ author, message }),
  });
  if (!response.ok || !(await response.json()).id)
    throw new Error("Falha no envio");
}

export async function getAdminSuggestions(signal) {
  if (!isCurrentUserAdmin()) throw new Error("Acesso restrito");
  const response = await fetch(endpoint, { signal, cache: "no-store" });
  if (response.status === 401)
    throw new Error("Sessão expirada. Entre novamente como administrador.");
  if (!response.ok) throw new Error("Serviço indisponível");
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error("Resposta inválida");
  return items;
}
