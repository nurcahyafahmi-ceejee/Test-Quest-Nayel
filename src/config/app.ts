/** Konfigurasi bisnis utama — ubah di sini, bukan di komponen. */
export const APP_CONFIG = {
  appName: "MathQuest",
  levelsPerModule: 50,
  questionsPerLevel: 100,
  helpLimitPerLevel: 10,
  grades: [1, 2, 3, 4, 5, 6] as const,
  /** Interval polling (ms) untuk mensimulasikan realtime sebelum Supabase Realtime. */
  pollIntervalMs: 4000,
  storageKey: "mathquest.db.v2",
  sessionKey: "mathquest.session.v2",
} as const;
