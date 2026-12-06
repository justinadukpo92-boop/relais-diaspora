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

// ---------- Types metier (contrat openapi.yaml) ----------

export type RequestType = 'course' | 'service' | 'maison' | 'construction';

export interface ServiceRequest {
  id: number;
  client_id: number;
  type: RequestType;
  title: string;
  description: string;
  budget_xof: number;
  location?: string | null;
  deadline?: string | null;
  status: string;
  created_at: string;
}

export interface Offer {
  id: number;
  request_id: number;
  intervenant_id: number;
  price_xof: number;
  delay_hours: number;
  message?: string | null;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface MissionStep {
  id: number;
  mission_id: number;
  status: string;
  note?: string | null;
  photo_path?: string | null;
  recorded_at: string;
}

export interface Mission {
  id: number;
  request_id: number;
  offer_id: number;
  status: string;
  created_at: string;
  request?: { id: number; client_id: number; title: string; type: RequestType };
  offer?: { id: number; intervenant?: { id: number; name: string }; price_xof?: number };
}

export type PaymentStatus =
  | 'initiated'
  | 'awaiting_funds'
  | 'escrowed'
  | 'payout_sent'
  | 'awaiting_confirmation'
  | 'closed'
  | 'disputed'
  | 'refunded';

export interface Payment {
  id: number;
  mission_id: number;
  amount_xof: number;
  status: PaymentStatus | string;
  created_at?: string;
}

export interface Review {
  id: number;
  mission_id: number;
  author_id: number;
  rating: number;
  comment?: string | null;
  created_at: string;
}

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  initiated: 'Paiement initié',
  awaiting_funds: 'En attente de fonds',
  escrowed: 'Fonds séquestrés',
  payout_sent: 'Versement envoyé',
  awaiting_confirmation: 'En attente de confirmation',
  closed: 'Clôturé',
  disputed: 'Litige en cours',
  refunded: 'Remboursé',
};

export interface MissionDetail extends Mission {
  steps: MissionStep[];
  payment?: Payment | null;
  reviews?: Review[];
  counterparty?: { name: string; rating_avg: number | null; missions_completed: number } | null;
}

// Libelles FR des statuts
export const REQUEST_TYPE_LABELS: Record<RequestType, string> = {
  course: 'Course',
  service: 'Service',
  maison: 'Maison',
  construction: 'Construction',
};

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  published: 'Publiée',
  in_progress: 'En cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

export const MISSION_STATUS_LABELS: Record<string, string> = {
  assigned: 'Assignée',
  in_progress: 'En cours',
  proof_deposited: 'Preuve déposée',
  in_route: 'En route',
  delivered: 'Livrée',
  confirmed: 'Confirmée',
  payout_sent: 'Paiement envoyé',
  closed: 'Clôturée',
  cancelled: 'Annulée',
};

export const MISSION_STAGES = [
  'assigned',
  'in_progress',
  'proof_deposited',
  'in_route',
  'delivered',
] as const;

export function formatXof(amount?: number | null): string {
  if (amount === undefined || amount === null) return '—';
  return `${amount.toLocaleString('fr-FR')} FCFA`;
}

// ---------- Types back-office (admin) ----------

export interface Alert {
  id: number;
  user_id: number;
  mission_id: number | null;
  reason: string;
  snippet?: string | null;
  status: 'open' | 'handled';
  created_at: string;
}

export interface Dispute {
  id: number;
  payment_id: number;
  opened_by: number;
  reason: string;
  decision?: string | null;
  decided_by?: number | null;
  decided_at?: string | null;
}

export interface AdminIntervenant {
  id: number;
  user_id: number;
  name: string;
  doc_ref?: string | null;
  validated_at?: string | null;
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
