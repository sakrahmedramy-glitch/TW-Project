import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [verificare, setVerificare] = useState(() => Boolean(api.getToken()));

  const logout = useCallback(() => {
    api.setToken(null);
    setUser(null);
    setVerificare(false);
  }, []);

  useEffect(() => {
    let active = true;

    function verificaSesiunea(token) {
      api
        .fetchMe()
        .then((currentUser) => {
          if (active && token === api.getToken()) setUser(currentUser);
        })
        .catch(() => {
          if (active && token === api.getToken()) logout();
        })
        .finally(() => {
          if (active && token === api.getToken()) setVerificare(false);
        });
    }

    function actualizeazaDinAltaFila(event) {
      if (event.storageArea !== localStorage ||
          (event.key !== api.TOKEN_KEY && event.key !== null)) return;

      const token = api.getToken();
      setUser(null);
      setVerificare(Boolean(token));
      if (token) verificaSesiunea(token);
    }

    api.setUnauthorizedHandler(logout);
    window.addEventListener("storage", actualizeazaDinAltaFila);
    const token = api.getToken();
    if (token) verificaSesiunea(token);

    return () => {
      active = false;
      window.removeEventListener("storage", actualizeazaDinAltaFila);
      api.setUnauthorizedHandler(undefined);
    };
  }, [logout]);

  function deschideSesiunea(session) {
    api.setToken(session.token);
    setUser(session.user);
    setVerificare(false);
  }

  async function login(email, parola) {
    deschideSesiunea(await api.login(email, parola));
  }

  async function register(nume, email, parola) {
    deschideSesiunea(await api.register(nume, email, parola));
  }

  return (
    <AuthContext.Provider value={{ user, verificare, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth trebuie folosit în interiorul AuthProvider");
  return context;
}
