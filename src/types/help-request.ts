import type { ModuleId } from "./module";

export type HelpRequestStatus = "pending" | "approved" | "rejected";

/**
 * Permintaan bantuan tambahan (setelah kuota 10 per level habis).
 * Dikirim ke superadmin di dalam aplikasi (bukan email).
 */
export interface HelpRequest {
  id: string;
  userId: string;
  moduleId: ModuleId;
  level: number;
  questionIndex: number;
  questionText: string;
  questionGrade: number;
  note: string | null;
  status: HelpRequestStatus;
  createdAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
}
