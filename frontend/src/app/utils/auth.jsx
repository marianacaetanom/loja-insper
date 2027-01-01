import { logoutAdmin } from "../../data/adminSession";
import {
  clearCurrentUserId,
  getCurrentBackendUser,
  setCurrentUserId,
} from "../../data/user";

export const signIn = (userId) => {
  setCurrentUserId(userId);
};

export const signOut = () => {
  const isAdmin = getCurrentBackendUser()?.isAdmin;
  clearCurrentUserId();
  if (isAdmin) logoutAdmin();
};

export const isAuthenticated = () => {
  return Boolean(getCurrentBackendUser());
};

export const getAuthUser = () => {
  return getCurrentBackendUser();
};
