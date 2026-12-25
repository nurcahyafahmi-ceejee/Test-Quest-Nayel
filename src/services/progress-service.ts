import type { AppUser, LevelProgress, LevelSummary, ModuleId } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { nowIso, readDb, uid, writeDb } from "./db";

const { levelsPerModule, questionsPerLevel, helpLimitPerLevel } = APP_CONFIG;

export const progressService = {
  async getUnlockedLevel(userId: string, moduleId: ModuleId): Promise<number> {
    return readDb().moduleProgress.find((m) => m.userId === userId && m.moduleId === moduleId)?.unlockedLevel ?? 1;
  },

  async findLevel(userId: string, moduleId: ModuleId, level: number): Promise<LevelProgress | undefined> {
    return readDb().levelProgress.find((p) => p.userId === userId && p.moduleId === moduleId && p.level === level);
  },

  /** Ambil progres level; buat baru (dengan snapshot kelas) jika belum ada. */
  async getOrStartLevel(user: AppUser, moduleId: ModuleId, level: number): Promise<LevelProgress> {
    const unlocked = await this.getUnlockedLevel(user.id, moduleId);
    if (level > unlocked) throw new Error(`Level ${level} masih terkunci.`);
    const existing = await this.findLevel(user.id, moduleId, level);
    if (existing) return existing;
    const lp: LevelProgress = {
      id: uid("lp"),
      userId: user.id,
      moduleId,
      level,
      gradeSnapshot: user.grade,
      answers: {},
      helpsUsed: 0,
      hintsUnlocked: [],
      startedAt: nowIso(),
      completedAt: null,
    };
    writeDb((d) => d.levelProgress.push(lp));
    return lp;
  },

  async saveAnswer(progressId: string, index: number, value: string, isCorrect: boolean): Promise<LevelProgress> {
    let out: LevelProgress;
    writeDb((d) => {
      const p = d.levelProgress.find((x) => x.id === progressId);
      if (!p) throw new Error("Progres tidak ditemukan.");
      if (p.answers[index]) throw new Error("Soal ini sudah dijawab.");
      p.answers[index] = { value, isCorrect, answeredAt: nowIso() };
      const answered = Object.keys(p.answers).length;
      if (answered >= questionsPerLevel && !p.completedAt) {
        p.completedAt = nowIso();
        const mp = d.moduleProgress.find((m) => m.userId === p.userId && m.moduleId === p.moduleId);
        const next = Math.min(levelsPerModule, p.level + 1);
        if (mp) mp.unlockedLevel = Math.max(mp.unlockedLevel, next);
        else d.moduleProgress.push({ userId: p.userId, moduleId: p.moduleId, unlockedLevel: Math.max(1, next) });
      }
      out = p;
    });
    return out!;
  },

  /** Pakai 1 kuota bantuan dan buka hint soal tersebut. */
  async useHelp(progressId: string, index: number): Promise<LevelProgress> {
    let out: LevelProgress;
    writeDb((d) => {
      const p = d.levelProgress.find((x) => x.id === progressId);
      if (!p) throw new Error("Progres tidak ditemukan.");
      if (p.hintsUnlocked.includes(index)) {
        out = p;
        return;
      }
      if (p.helpsUsed >= helpLimitPerLevel) throw new Error("Kuota bantuan level ini sudah habis.");
      p.helpsUsed += 1;
      p.hintsUnlocked.push(index);
      out = p;
    });
    return out!;
  },

  async listLevelSummaries(userId: string, moduleId: ModuleId): Promise<LevelSummary[]> {
    const db = readDb();
    const unlocked = db.moduleProgress.find((m) => m.userId === userId && m.moduleId === moduleId)?.unlockedLevel ?? 1;
    return Array.from({ length: levelsPerModule }, (_, i) => {
      const level = i + 1;
      const p = db.levelProgress.find((x) => x.userId === userId && x.moduleId === moduleId && x.level === level);
      const answers = p ? Object.values(p.answers) : [];
      return {
        level,
        answered: answers.length,
        correct: answers.filter((a) => a.isCorrect).length,
        completed: !!p?.completedAt,
        locked: level > unlocked,
      };
    });
  },

  async listByUser(userId: string): Promise<LevelProgress[]> {
    return readDb().levelProgress.filter((p) => p.userId === userId);
  },

  /** Superadmin: reset satu level (hapus jawaban & bantuan). */
  async resetLevel(actor: AppUser, userId: string, moduleId: ModuleId, level: number): Promise<void> {
    if (actor.role !== "superadmin") throw new Error("Hanya superadmin.");
    writeDb((d) => {
      d.levelProgress = d.levelProgress.filter((p) => !(p.userId === userId && p.moduleId === moduleId && p.level === level));
    });
  },
};
