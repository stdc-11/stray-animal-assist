import { notFound } from '@tanstack/react-router';
import type { Rescue, Shelter } from '@/data/rescues';

/**
 * An error answer from the backend: its HTTP status (for example 404) and, for a rejected form,
 * one message per field name.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

// In the browser, "/api" goes through the Vite proxy. While the server renders a page there is
// no proxy in between, so it calls the backend directly (the address Docker sets in compose).
const baseUrl = import.meta.env.SSR
  ? ((import.meta.env['VITE_PROXY_TARGET'] as string | undefined) ?? 'http://localhost:8080')
  : '';

async function toApiError(response: Response) {
  const problem = (await response.json().catch(() => null)) as {
    detail?: string;
    fields?: Record<string, string>;
  } | null;
  return new ApiError(response.status, problem?.detail ?? response.statusText, problem?.fields);
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) throw await toApiError(response);
  return (await response.json()) as T;
}

// Forms are sent as-is (multipart); the browser sets the content type and boundary itself.
async function send(path: string, body: FormData) {
  const response = await fetch(`${baseUrl}${path}`, { method: 'POST', body });
  if (!response.ok) throw await toApiError(response);
  return (await response.json()) as { id: string };
}

/** Turns a 404 from the backend into the router's "not found" page. Other errors pass through. */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) throw notFound();
    throw error;
  }
}

/** Optional filters: shelter, type, gender, status, name. */
export function getRescues(filters: Record<string, string> = {}) {
  const query = new URLSearchParams(filters).toString();
  return get<Rescue[]>(`/api/rescues${query ? `?${query}` : ''}`);
}

export function getRescue(slug: string) {
  return get<Rescue>(`/api/rescues/${encodeURIComponent(slug)}`);
}

export function getShelters() {
  return get<Shelter[]>('/api/shelters');
}

export function getShelter(slug: string) {
  return get<Shelter>(`/api/shelters/${encodeURIComponent(slug)}`);
}

/** Sends the adoption form (fields and photos). Rejects with an ApiError carrying field messages. */
export function submitAdoptionApplication(body: FormData) {
  return send('/api/adoption-applications', body);
}

/** Sends the stray report form (fields and optional photos). */
export function submitStrayReport(body: FormData) {
  return send('/api/stray-reports', body);
}
