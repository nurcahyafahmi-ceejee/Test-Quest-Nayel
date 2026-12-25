/**
 * MOCK DATABASE (localStorage).
 * Lapisan ini satu-satunya yang tahu cara menyimpan data. Saat migrasi ke Supabase,
 * cukup ganti implementasi di folder services/ — komponen & halaman tidak perlu diubah.
 */
import type { AppUser, HelpRequest, LevelProgress, MockCredential, ModuleProgress } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { MOCK_CREDENTIALS, MOCK_HELP_REQUESTS, MOCK_LEVEL_PROGRESS, MOCK_MODULE_PROGRESS, MOCK_USERS } from "@/data";

export interface MockDatabase {
  users: AppUser[];
  credentials: MockCredential[];
  moduleProgress: ModuleProgress[];
  levelProgress: LevelProgress[];
  helpRequests: HelpRequest[];
}

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

function seed(): MockDatabase {
  return clone({
    users: MOCK_USERS,
    credentials: MOCK_CREDENTIALS,
    moduleProgress: MOCK_MODULE_PROGRESS,
    levelProgress: MOCK_LEVEL_PROGRESS,
    helpRequests: MOCK_HELP_REQUESTS,
  });
}

let memory: MockDatabase | null = null;
const listeners = new Set<() => void>();

export function readDb(): MockDatabase {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKey);
    memory = raw ? (JSON.parse(raw) as MockDatabase) : seed();
  } catch {
    memory = seed();
  }
  return memory;
}

export function writeDb(mutator: (db: MockDatabase) => void): void {
  const db = readDb();
  mutator(db);
  try {
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(db));
  } catch {
    /* storage penuh / diblokir: tetap jalan di memori */
  }
  listeners.forEach((l) => l());
}

export function resetDb(): void {
  memory = seed();
  writeDb(() => undefined);
}

/** Berlangganan perubahan data (mensimulasikan Supabase Realtime, termasuk antar-tab). */
export function subscribeDb(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === APP_CONFIG.storageKey) {
      memory = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const nowIso = () => new Date().toISOString();
