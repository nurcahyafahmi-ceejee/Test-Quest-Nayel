import type { Grade } from "./user";
import type { ModuleId } from "./module";

export interface AnswerRecord {
  value: string;
  isCorrect: boolean;
  answeredAt: string;
}

/** Progres satu user pada satu level satu modul. */
export interface LevelProgress {
  id: string;
  userId: string;
  moduleId: ModuleId;
  level: number;
  /** Kelas user saat level dimulai (soal dibangkitkan dari sini). */
  gradeSnapshot: Grade;
  /** key = index soal (0..99). */
  answers: Record<number, AnswerRecord>;
  /** Jumlah kuota bantuan yang sudah dipakai (maks HELP_LIMIT). */
  helpsUsed: number;
  /** Index soal yang bantuannya sudah terbuka. */
  hintsUnlocked: number[];
  startedAt: string;
  completedAt: string | null;
}

export interface ModuleProgress {
  userId: string;
  moduleId: ModuleId;
  /** Level tertinggi yang sudah terbuka. */
  unlockedLevel: number;
}

export interface LevelSummary {
  level: number;
  answered: number;
  correct: number;
  completed: boolean;
  locked: boolean;
}
