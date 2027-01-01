import { getCurrentUser, isCurrentUserAdmin } from "./user.js";

const KEY = "insper_suggestions_v1";
export const MAX_LENGTH = 1000;

function readSuggestions() {
  const items = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  if (
    !Array.isArray(items) ||
    !items.every(
      (item) =>
        typeof item?.id === "string" &&
        typeof item.message === "string" &&
        typeof item.author === "string" &&
        Number.isFinite(Date.parse(item.createdAt)),
    )
  )
    throw new Error("Sugestões inválidas");
  return items;
}

export function submitSuggestion(text) {
  const user = getCurrentUser();
  const message = text.trim();
  if (!user || user.isAdmin || !message || message.length > MAX_LENGTH) {
    throw new Error("Não foi possível enviar a sugestão");
  }
  const author =
    user.isLocal && !user.firstName ? "Nome não informado" : user.nome;
  const item = {
    id: crypto.randomUUID(),
    author,
    message,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify([item, ...readSuggestions()]));
}

export function getAdminSuggestions() {
  if (!isCurrentUserAdmin()) throw new Error("Acesso restrito");
  return readSuggestions();
}
