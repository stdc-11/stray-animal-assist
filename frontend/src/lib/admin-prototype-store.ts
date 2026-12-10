import {
  seedAdoptionApplications,
  seedRescues,
  seedStrayReports,
  type AdoptionApplication,
  type AdoptionApplicationStatus,
  type StrayReport,
  type StrayReportStatus,
} from '@/data/admin';
import type { Rescue } from '@/data/rescues';

const STORAGE_KEY = 'strayassist.admin.prototype.v1';

export type RescuePrototypeOverrides = {
  created: Rescue[];
  updated: Record<string, Rescue>;
  deleted: string[];
};

export type AdminPrototypeState = {
  rescues: RescuePrototypeOverrides;
  adoptionApplications: AdoptionApplication[];
  strayReports: StrayReport[];
};

const emptyState = (): AdminPrototypeState => ({
  rescues: {
    created: [],
    updated: {},
    deleted: [],
  },
  adoptionApplications: structuredClone(seedAdoptionApplications),
  strayReports: structuredClone(seedStrayReports),
});

let memoryState: AdminPrototypeState = emptyState();

function hasStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function readPrototypeState(): AdminPrototypeState {
  if (!hasStorage()) return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = emptyState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AdminPrototypeState>;
    return {
      rescues: {
        created: Array.isArray(parsed.rescues?.created) ? parsed.rescues.created : [],
        updated: parsed.rescues?.updated ?? {},
        deleted: Array.isArray(parsed.rescues?.deleted) ? parsed.rescues.deleted : [],
      },
      adoptionApplications: Array.isArray(parsed.adoptionApplications)
        ? parsed.adoptionApplications
        : structuredClone(seedAdoptionApplications),
      strayReports: Array.isArray(parsed.strayReports)
        ? parsed.strayReports
        : structuredClone(seedStrayReports),
    };
  } catch {
    return memoryState;
  }
}

function writePrototypeState(next: AdminPrototypeState) {
  memoryState = next;
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues; memoryState still preserves the session changes.
  }
}

export function resetPrototypeState(): AdminPrototypeState {
  const fresh = emptyState();
  writePrototypeState(fresh);
  return fresh;
}

/** Merges base rescues (from backend or seed) with prototype create/edit/delete operations. */
export function applyRescueOverrides(baseRescues: Rescue[]): Rescue[] {
  const { rescues } = readPrototypeState();
  const deleted = new Set(rescues.deleted);

  const mergedBase = baseRescues
    .filter((item) => !deleted.has(item.slug))
    .map((item) => rescues.updated[item.slug] ?? item);

  const existingSlugs = new Set(mergedBase.map((item) => item.slug));
  const created = rescues.created
    .filter((item) => !deleted.has(item.slug) && !existingSlugs.has(item.slug))
    .map((item) => rescues.updated[item.slug] ?? item);

  // Newly created rescues appear first so staff see them immediately on /rescues and in /admin.
  return [...created, ...mergedBase];
}

export function slugifyRescueName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'rescue';
}

export function generateUniqueRescueSlug(name: string, existing: Rescue[]): string {
  const base = slugifyRescueName(name);
  const used = new Set(existing.map((r) => r.slug));
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function createPrototypeRescue(rescue: Rescue): Rescue {
  const state = readPrototypeState();
  const deleted = state.rescues.deleted.filter((slug) => slug !== rescue.slug);
  const created = [rescue, ...state.rescues.created.filter((item) => item.slug !== rescue.slug)];
  const { [rescue.slug]: _removed, ...restUpdated } = state.rescues.updated;
  writePrototypeState({
    ...state,
    rescues: {
      created,
      updated: restUpdated,
      deleted,
    },
  });
  return rescue;
}

export function updatePrototypeRescue(slug: string, updatedRescue: Rescue): Rescue {
  const state = readPrototypeState();
  const isCreated = state.rescues.created.some((item) => item.slug === slug);
  if (isCreated) {
    writePrototypeState({
      ...state,
      rescues: {
        ...state.rescues,
        created: state.rescues.created.map((item) =>
          item.slug === slug ? { ...updatedRescue, slug } : item,
        ),
      },
    });
  } else {
    writePrototypeState({
      ...state,
      rescues: {
        ...state.rescues,
        updated: {
          ...state.rescues.updated,
          [slug]: { ...updatedRescue, slug },
        },
      },
    });
  }
  return { ...updatedRescue, slug };
}

export function deletePrototypeRescue(slug: string): void {
  const state = readPrototypeState();
  const wasCreated = state.rescues.created.some((item) => item.slug === slug);
  const created = state.rescues.created.filter((item) => item.slug !== slug);
  const { [slug]: _removed, ...restUpdated } = state.rescues.updated;
  const deleted = wasCreated
    ? state.rescues.deleted
    : Array.from(new Set([...state.rescues.deleted, slug]));

  writePrototypeState({
    ...state,
    rescues: {
      created,
      updated: restUpdated,
      deleted,
    },
  });
}

export function listPrototypeAdoptionApplications(): AdoptionApplication[] {
  return readPrototypeState().adoptionApplications;
}

export function updatePrototypeAdoptionStatus(
  id: string,
  status: AdoptionApplicationStatus,
): AdoptionApplication | undefined {
  const state = readPrototypeState();
  let updatedItem: AdoptionApplication | undefined;
  const nextList = state.adoptionApplications.map((item) => {
    if (item.id !== id) return item;
    updatedItem = { ...item, status };
    return updatedItem;
  });
  if (updatedItem) {
    writePrototypeState({ ...state, adoptionApplications: nextList });
  }
  return updatedItem;
}

export function listPrototypeStrayReports(): StrayReport[] {
  return readPrototypeState().strayReports;
}

export function updatePrototypeStrayReportStatus(
  id: string,
  status: StrayReportStatus,
): StrayReport | undefined {
  const state = readPrototypeState();
  let updatedItem: StrayReport | undefined;
  const nextList = state.strayReports.map((item) => {
    if (item.id !== id) return item;
    updatedItem = { ...item, status };
    return updatedItem;
  });
  if (updatedItem) {
    writePrototypeState({ ...state, strayReports: nextList });
  }
  return updatedItem;
}

export function appendPrototypeAdoptionApplication(app: AdoptionApplication): void {
  const state = readPrototypeState();
  writePrototypeState({
    ...state,
    adoptionApplications: [app, ...state.adoptionApplications],
  });
}

export function appendPrototypeStrayReport(report: StrayReport): void {
  const state = readPrototypeState();
  writePrototypeState({
    ...state,
    strayReports: [report, ...state.strayReports],
  });
}

export function getSeedRescuesSnapshot(): Rescue[] {
  return structuredClone(seedRescues);
}
