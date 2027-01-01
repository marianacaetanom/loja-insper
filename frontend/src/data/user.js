import { loginAdmin, retryAdminLogout } from "./adminSession.js";
import { backendUsers } from "./fixtures/user.js";

const admin = backendUsers.find((user) => user.isAdmin);
const api = "/api/contas";
export const USER_ID_KEY = "insper_user_logged_id";
let activeUser = null;

export const getBackendUserById = (id) => {
  if (activeUser?._id === id) return activeUser;
  return backendUsers.find((user) => user._id === id) ?? null;
};

export const setCurrentUserId = (id) => {
  if (id !== activeUser?._id) throw new Error("Sessão inválida");
  localStorage.setItem(USER_ID_KEY, id);
};

export const clearCurrentUserId = () => {
  activeUser = null;
  localStorage.removeItem(USER_ID_KEY);
};

export const getCurrentBackendUser = () => activeUser;
export const getCurrentUser = () =>
  activeUser && { ...activeUser, id: activeUser._id };
export const currentUser = getCurrentUser;
export const isCurrentUserAdmin = () => Boolean(activeUser?.isAdmin);

export async function restoreSession() {
  const id = localStorage.getItem(USER_ID_KEY);
  if (!id) return;
  try {
    const response = await fetch(api + "/sessao", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 401) return clearCurrentUserId();
    if (!response.ok) return;
    const profile = await response.json();
    const user =
      profile.isAdmin && profile.email === admin.email ? admin : profile;
    if (user._id === id && localStorage.getItem(USER_ID_KEY) === id)
      activeUser = user;
  } catch {
    // Sem confirmação do servidor, as páginas protegidas permanecem bloqueadas.
  }
}

async function send(path, data, method = "POST") {
  const response = await fetch(api + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if ([400, 403].includes(response.status))
    throw new AccountError((await response.json()).erro);
  if (!response.ok && ![401, 409].includes(response.status))
    throw new Error("Serviço indisponível");
  return response;
}
export class AccountError extends Error {}

export async function registerUser(email, password, name) {
  const response = await send("", {
    ...name,
    email: email.trim().toLowerCase(),
    password,
  });
  if (response.status === 409) return false;
  if (response.status !== 201) throw new Error("Falha no cadastro");
  return true;
}

export async function authenticateUser(email, password) {
  email = email.trim().toLowerCase();
  if (!email || !password) return null;
  if (email === admin.email) {
    activeUser = (await loginAdmin(email, password)) ? admin : null;
  } else {
    if ((await retryAdminLogout()) === false) throw new Error("Saída pendente");
    const response = await send("/sessao", { email, password });
    activeUser = response.status === 200 ? await response.json() : null;
  }
  return activeUser;
}

export async function updateName(name) {
  const response = await send("", name, "PATCH");
  if (!response.ok) throw new AccountError("Entre novamente.");
  activeUser = await response.json();
}

export async function changePassword(currentPassword, password) {
  const response = await send("/senha", { currentPassword, password });
  if (response.status !== 204) throw new AccountError("Entre novamente.");
}
