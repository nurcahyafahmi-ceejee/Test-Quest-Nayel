import type { LevelProgress, ModuleProgress } from "@/types";

/** Progres awal MOCK agar dashboard tidak kosong saat demo. */
export const MOCK_MODULE_PROGRESS: ModuleProgress[] = [
  { userId: "u-aira-01", moduleId: "osn", unlockedLevel: 3 },
  { userId: "u-aira-01", moduleId: "sakamoto", unlockedLevel: 1 },
  { userId: "u-bima-01", moduleId: "cpa", unlockedLevel: 2 },
];

const done = (n: number, correctEvery = 5) =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [
      i,
      { value: "0", isCorrect: i % correctEvery !== 0, answeredAt: "2026-12-10T10:00:00.000Z" },
    ]),
  );

export const MOCK_LEVEL_PROGRESS: LevelProgress[] = [
  {
    id: "lp-aira-osn-1",
    userId: "u-aira-01",
    moduleId: "osn",
    level: 1,
    gradeSnapshot: 4,
    answers: done(100, 6),
    helpsUsed: 7,
    hintsUnlocked: [3, 8, 15, 22, 40, 61, 77],
    startedAt: "2026-12-09T09:00:00.000Z",
    completedAt: "2026-12-11T19:20:00.000Z",
  },
  {
    id: "lp-aira-osn-2",
    userId: "u-aira-01",
    moduleId: "osn",
    level: 2,
    gradeSnapshot: 4,
    answers: done(100, 4),
    helpsUsed: 10,
    hintsUnlocked: [1, 5, 9, 14, 20, 33, 47, 58, 66, 90],
    startedAt: "2026-12-12T09:00:00.000Z",
    completedAt: "2026-12-16T18:05:00.000Z",
  },
  {
    id: "lp-aira-osn-3",
    userId: "u-aira-01",
    moduleId: "osn",
    level: 3,
    gradeSnapshot: 4,
    answers: done(42, 5),
    helpsUsed: 10,
    hintsUnlocked: [0, 2, 6, 11, 13, 19, 25, 30, 36, 41],
    startedAt: "2026-12-20T09:00:00.000Z",
    completedAt: null,
  },
  {
    id: "lp-bima-cpa-1",
    userId: "u-bima-01",
    moduleId: "cpa",
    level: 1,
    gradeSnapshot: 2,
    answers: done(100, 3),
    helpsUsed: 9,
    hintsUnlocked: [2, 4, 7, 12, 18, 29, 44, 63, 88],
    startedAt: "2026-12-14T15:00:00.000Z",
    completedAt: "2026-12-19T16:40:00.000Z",
  },
];
