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
  clearCurrentUserId();
  logoutAdmin();
};

export const isAuthenticated = () => {
  return Boolean(getCurrentBackendUser());
};

export const getAuthUser = () => {
  return getCurrentBackendUser();
};
