import { notFound } from '@tanstack/react-router';
import {
  seedRescues,
  seedShelters,
  type AdoptionApplication,
  type AdoptionApplicationStatus,
  type StrayReport,
  type StrayReportStatus,
} from '@/data/admin';
import type { Rescue, Shelter } from '@/data/rescues';
import {
  applyRescueOverrides,
  createPrototypeRescue,
  deletePrototypeRescue,
  generateUniqueRescueSlug,
  listPrototypeAdoptionApplications,
  listPrototypeStrayReports,
  resetPrototypeState,
  updatePrototypeAdoptionStatus,
  updatePrototypeRescue,
  updatePrototypeStrayReportStatus,
} from './admin-prototype-store';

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

async function fetchBaseRescues(): Promise<Rescue[]> {
  try {
    return await get<Rescue[]>('/api/rescues');
  } catch {
    // Prototype fallback when running frontend-only without the Spring Boot backend.
    return seedRescues;
  }
}

function matchesFilters(rescue: Rescue, filters: Record<string, string>) {
  if (filters['shelter'] && rescue.shelter !== filters['shelter']) return false;
  if (filters['type'] && rescue.type !== filters['type']) return false;
  if (filters['gender'] && rescue.gender !== filters['gender']) return false;
  if (filters['status'] && rescue.status !== filters['status']) return false;
  if (
    filters['name'] &&
    !rescue.name.toLowerCase().includes(filters['name'].trim().toLowerCase())
  ) {
    return false;
  }
  return true;
}

/** Optional filters: shelter, type, gender, status, name. */
export async function getRescues(filters: Record<string, string> = {}) {
  const base = await fetchBaseRescues();
  const merged = applyRescueOverrides(base);
  return Object.keys(filters).length > 0
    ? merged.filter((r) => matchesFilters(r, filters))
    : merged;
}

export async function getRescue(slug: string) {
  const all = await getRescues();
  const found = all.find((r) => r.slug === slug);
  if (!found) throw new ApiError(404, 'Rescue not found');
  return found;
}

export async function getShelters() {
  try {
    return await get<Shelter[]>('/api/shelters');
  } catch {
    return seedShelters;
  }
}

export async function getShelter(slug: string) {
  const shelters = await getShelters();
  const found = shelters.find((s) => s.slug === slug);
  if (!found) throw new ApiError(404, 'Shelter not found');
  return found;
}

/** Sends the adoption form (fields and photos). Rejects with an ApiError carrying field messages. */
export function submitAdoptionApplication(body: FormData) {
  return send('/api/adoption-applications', body);
}

/** Sends the stray report form (fields and optional photos). */
export function submitStrayReport(body: FormData) {
  return send('/api/stray-reports', body);
}

/* ---------------- Admin prototype endpoints ---------------- */

export async function getAdoptionApplications(): Promise<AdoptionApplication[]> {
  return listPrototypeAdoptionApplications();
}

export async function updateAdoptionApplicationStatus(
  id: string,
  status: AdoptionApplicationStatus,
): Promise<AdoptionApplication> {
  const updated = updatePrototypeAdoptionStatus(id, status);
  if (!updated) throw new ApiError(404, 'Adoption application not found');
  return updated;
}

export async function getStrayReports(): Promise<StrayReport[]> {
  return listPrototypeStrayReports();
}

export async function updateStrayReportStatus(
  id: string,
  status: StrayReportStatus,
): Promise<StrayReport> {
  const updated = updatePrototypeStrayReportStatus(id, status);
  if (!updated) throw new ApiError(404, 'Stray report not found');
  return updated;
}

export type RescueProfileInput = Omit<Rescue, 'slug'> & { slug?: string };

export async function createRescue(input: RescueProfileInput): Promise<Rescue> {
  const current = await getRescues();
  const slug = input.slug?.trim()
    ? generateUniqueRescueSlug(input.slug, current)
    : generateUniqueRescueSlug(input.name, current);
  const created: Rescue = {
    slug,
    name: input.name.trim(),
    type: input.type,
    age: input.age.trim(),
    gender: input.gender,
    shelter: input.shelter,
    personality: input.personality.trim(),
    goodWith: input.goodWith,
    status: input.status,
    photos: input.photos,
  };
  return createPrototypeRescue(created);
}

export async function updateRescue(slug: string, input: Omit<Rescue, 'slug'>): Promise<Rescue> {
  const existing = await getRescue(slug);
  return updatePrototypeRescue(existing.slug, {
    ...input,
    slug: existing.slug,
    name: input.name.trim(),
    age: input.age.trim(),
    personality: input.personality.trim(),
  });
}

export async function deleteRescue(slug: string): Promise<void> {
  await getRescue(slug);
  deletePrototypeRescue(slug);
}

export async function resetAdminPrototypeData(): Promise<void> {
  resetPrototypeState();
}
