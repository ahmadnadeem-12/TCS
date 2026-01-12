
import { v4 as uuid } from "uuid";
import { LS_KEYS } from "../utils/constants";
import { getLS, setLS } from "../utils/helpers";

export function registerUser({ name, email, password }) {
  const users = getLS(LS_KEYS.USERS, []);
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) throw new Error("Email already registered.");

  const user = { id: uuid(), name, email, password, role: "student" };
  setLS(LS_KEYS.USERS, [...users, user]);
  return user;
}

export function loginUser({ email, password }) {
  const users = getLS(LS_KEYS.USERS, []);
  const user = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) throw new Error("Invalid email or password.");

  // 15 min session (auto logout)
  const session = {
    userId: user.id,
    role: user.role,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  setLS(LS_KEYS.SESSION, session);
  return { user, session };
}

export function logoutUser() {
  localStorage.removeItem(LS_KEYS.SESSION);
}

export function getSessionUser() {
  const session = getLS(LS_KEYS.SESSION, null);
  if (!session) return null;

  // Auto-expire session
  if (session.expiresAt && Date.now() > session.expiresAt) {
    logoutUser();
    return null;
  }

  const users = getLS(LS_KEYS.USERS, []);
  const user = users.find(u => u.id === session.userId) || null;
  return user;
}

export function refreshSession(minutes = 15) {
  const session = getLS(LS_KEYS.SESSION, null);
  if (!session) return;
  setLS(LS_KEYS.SESSION, { ...session, expiresAt: Date.now() + minutes * 60 * 1000 });
}
