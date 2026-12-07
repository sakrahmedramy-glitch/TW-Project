// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export const TOKEN_KEY = "smart_invoice_token";
let onUnauthorized;

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// Trimite JSON și aruncă eroare dacă răspunsul nu este 2xx.
async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    // O cerere dintr-o sesiune anterioară nu poate închide sesiunea curentă.
    if (response.status === 401 && token && token === getToken() &&
        path.startsWith("/facturi")) {
      onUnauthorized?.();
    }

    const body = await response.json().catch(() => null);
    const message = typeof body?.error === "string" && body.error;
    throw new Error(message || `Eroare server: ${response.status}`);
  }

  // 204 No Content nu are corp.
  return response.status === 204 ? null : response.json();
}

export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

export function fetchFacturi() {
  return request("/facturi");
}

export function fetchFactura(id) {
  return request(`/facturi/${id}`);
}

export function createFactura(factura) {
  return request("/facturi", {
    method: "POST",
    body: JSON.stringify(factura)
  });
}

export function updateFactura(id, changes) {
  return request(`/facturi/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes)
  });
}

export function deleteFactura(id) {
  return request(`/facturi/${id}`, { method: "DELETE" });
}

export function fetchCategorii() {
  return request("/categorii");
}
