const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const SESSION_STORAGE_KEY = 'metadriver_session';

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredSession(session) {
  if (!session) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearStoredSession() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

let unauthorizedHandler = null;
export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

async function performRefresh(refreshToken) {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  if (data?.session) {
    setStoredSession(data.session);
    return data.session;
  }
  return null;
}

export async function apiRequest(path, { method = 'GET', body, params, auth = true } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const makeHeaders = (token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  let session = auth ? getStoredSession() : null;
  let response = await fetch(url.toString(), {
    method,
    headers: makeHeaders(session?.access_token),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Tenta renovar o token uma vez se recebeu 401
  if (response.status === 401 && auth && session?.refresh_token) {
    const refreshed = await performRefresh(session.refresh_token);
    if (refreshed?.access_token) {
      response = await fetch(url.toString(), {
        method,
        headers: makeHeaders(refreshed.access_token),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const err = new Error(data?.error || 'Não foi possível concluir a solicitação.');
    err.status = response.status;
    err.code = data?.code;
    throw err;
  }

  return data;
}
