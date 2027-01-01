import { backendUsers } from "./fixtures/user.js";
export { backendUsers };

export const getBackendUserById = (id) => {
  return backendUsers.find((user) => user._id === id) ?? null;
};

export const getBackendUserByEmail = (email) => {
  const normalizedEmail = email.trim().toLowerCase();
  return (
    backendUsers.find(
      (user) => user.email.trim().toLowerCase() === normalizedEmail
    ) ?? null
  );
};

export const getCurrentUserId = () => {
  return localStorage.getItem("insper_user_logged_id");
};

export const setCurrentUserId = (id) => {
  localStorage.setItem("insper_user_logged_id", id);
};

export const clearCurrentUserId = () => {
  localStorage.removeItem("insper_user_logged_id");
};

export const getCurrentBackendUser = () => {
  const currentUserId = getCurrentUserId();
  if (!currentUserId) return null;
  return getBackendUserById(currentUserId);
};

export const getCurrentUser = () => {
  const user = getCurrentBackendUser();
  if (!user) return null;

  return {
    id: user._id,
    nome: user.nome,
    email: user.email,
    notificacoes_push: user.notificacoes_push,
    promocoes_email: user.promocoes_email,
    isAdmin: user.isAdmin,
  };
};

export const currentUser = getCurrentUser;

export const isCurrentUserAdmin = () => {
  return Boolean(getCurrentBackendUser()?.isAdmin);
};
