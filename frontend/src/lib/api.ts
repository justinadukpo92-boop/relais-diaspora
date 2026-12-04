/**
 * Client API Relais Diaspora — J5 front.
 * Base : /api/v1 via proxy Vite -> nginx Docker (:8080).
 * Auth : token Sanctum stocke en localStorage, envoye en Bearer.
 */

const TOKEN_KEY = 'rd_token';
const USER_KEY = 'rd_user';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'client' | 'intervenant' | 'responsable' | 'admin';
  status?: string;
  rating_avg?: number | null;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as User) : null;
}

export function setSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function homeForRole(role: User['role']): string {
  switch (role) {
    case 'intervenant':
      return '/intervenant';
    case 'responsable':
    case 'admin':
      return '/responsable';
    default:
      return '/home';
  }
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean; // false = endpoint public
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  const token = getToken();
  if (auth && token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`/api/v1${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && auth) {
      clearSession();
      if (!window.location.pathname.startsWith('/')) {
        window.location.href = '/';
      }
    }
    const message =
      (data as { message?: string }).message ??
      `Erreur ${res.status}`;
    throw new ApiError(res.status, message, (data as { errors?: Record<string, string[]> }).errors);
  }

  return data as T;
}
