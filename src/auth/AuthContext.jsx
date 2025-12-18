import React, { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

function roleKey(u) {
  return `void_role:${u}`;
}
function nameKey(u) {
  return `void_displayName:${u}`;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("void_token"));
  const [username, setUsername] = useState(() => localStorage.getItem("void_username"));
  const [role, setRole] = useState(() => {
    const u = localStorage.getItem("void_username");
    if (!u) return "user";
    return localStorage.getItem(roleKey(u)) || "user";
  });

  const isAuthed = Boolean(token);

  function setSession({ token: t, username: u, role: r }) {
    localStorage.setItem("void_token", t);
    localStorage.setItem("void_username", u);

    // роль берём либо из параметра, либо из сохранённой для этого username
    const resolvedRole = r || localStorage.getItem(roleKey(u)) || "user";
    localStorage.setItem(roleKey(u), resolvedRole);

    setToken(t);
    setUsername(u);
    setRole(resolvedRole);
  }

  function setFrontendRole(newRole) {
    if (!username) return;
    localStorage.setItem(roleKey(username), newRole);
    setRole(newRole);
  }

  async function login({ username: u, password }) {
    const data = await api.login({ username: u, password });

    // Важно: роль берём из per-user ключа, а не из глобального
    const savedRole = localStorage.getItem(roleKey(data.username)) || "user";
    setSession({ token: data.token, username: data.username, role: savedRole });
  }

  async function logout() {
    try {
      if (token) await api.logout(token);
    } catch {}

    // удаляем только текущую сессию, а не “личность” всех пользователей
    localStorage.removeItem("void_token");
    localStorage.removeItem("void_username");

    setToken(null);
    setUsername(null);
    setRole("user");
  }

  const value = useMemo(
    () => ({
      token,
      username,
      role,
      isAuthed,
      login,
      logout,
      setFrontendRole,
      setSession,
      // вспомогательно: ключи для профиля
      __keys: { roleKey, nameKey },
    }),
    [token, username, role, isAuthed]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}