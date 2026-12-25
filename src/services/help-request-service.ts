import type { AppUser, HelpRequest, ModuleId } from "@/types";
import { nowIso, readDb, uid, writeDb } from "./db";

export interface CreateHelpRequestInput {
  moduleId: ModuleId;
  level: number;
  questionIndex: number;
  questionText: string;
  questionGrade: number;
  note?: string;
}

function unlockHintFor(d: ReturnType<typeof readDb>, req: HelpRequest) {
  const p = d.levelProgress.find((x) => x.userId === req.userId && x.moduleId === req.moduleId && x.level === req.level);
  if (p && !p.hintsUnlocked.includes(req.questionIndex)) p.hintsUnlocked.push(req.questionIndex);
}

/**
 * Permintaan bantuan tambahan → dikirim ke superadmin (in-app).
 * Supabase: tabel help_requests + Realtime channel untuk notifikasi.
 */
export const helpRequestService = {
  async create(actor: AppUser, input: CreateHelpRequestInput): Promise<HelpRequest> {
    const db = readDb();
    const dup = db.helpRequests.find(
      (r) =>
        r.userId === actor.id &&
        r.moduleId === input.moduleId &&
        r.level === input.level &&
        r.questionIndex === input.questionIndex &&
        r.status === "pending",
    );
    if (dup) return dup;
    const isSelfApprove = actor.role === "superadmin";
    const req: HelpRequest = {
      id: uid("hr"),
      userId: actor.id,
      moduleId: input.moduleId,
      level: input.level,
      questionIndex: input.questionIndex,
      questionText: input.questionText.slice(0, 400),
      questionGrade: input.questionGrade,
      note: input.note?.trim() || null,
      status: isSelfApprove ? "approved" : "pending",
      createdAt: nowIso(),
      decidedAt: isSelfApprove ? nowIso() : null,
      decidedBy: isSelfApprove ? actor.id : null,
    };
    writeDb((d) => {
      d.helpRequests.push(req);
      if (isSelfApprove) unlockHintFor(d, req);
    });
    return req;
  },

  async listAll(): Promise<HelpRequest[]> {
    return [...readDb().helpRequests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async listPending(): Promise<HelpRequest[]> {
    return (await this.listAll()).filter((r) => r.status === "pending");
  },

  async listForUser(userId: string): Promise<HelpRequest[]> {
    return (await this.listAll()).filter((r) => r.userId === userId);
  },

  async findForQuestion(userId: string, moduleId: ModuleId, level: number, index: number): Promise<HelpRequest | undefined> {
    return (await this.listForUser(userId)).find(
      (r) => r.moduleId === moduleId && r.level === level && r.questionIndex === index,
    );
  },

  async decide(actor: AppUser, id: string, status: "approved" | "rejected"): Promise<HelpRequest> {
    if (actor.role !== "superadmin") throw new Error("Hanya superadmin yang dapat menyetujui.");
    let out: HelpRequest;
    writeDb((d) => {
      const r = d.helpRequests.find((x) => x.id === id);
      if (!r) throw new Error("Permintaan tidak ditemukan.");
      if (r.status !== "pending") throw new Error("Permintaan ini sudah diputuskan.");
      r.status = status;
      r.decidedAt = nowIso();
      r.decidedBy = actor.id;
      if (status === "approved") unlockHintFor(d, r);
      out = r;
    });
    return out!;
  },
};
