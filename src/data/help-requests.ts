import type { HelpRequest } from "@/types";

/** Permintaan bantuan MOCK (sebagian menunggu persetujuan superadmin). */
export const MOCK_HELP_REQUESTS: HelpRequest[] = [
  {
    id: "hr-0001",
    userId: "u-aira-01",
    moduleId: "osn",
    level: 3,
    questionIndex: 45,
    questionText:
      "Dua lampu hias berkedip setiap 12 detik dan 18 detik. Jika berkedip bersamaan pukul 19.00, setelah berapa detik berkedip bersamaan lagi?",
    questionGrade: 4,
    note: "Aku bingung cara cari KPK-nya",
    status: "pending",
    createdAt: "2026-12-24T14:10:00.000Z",
    decidedAt: null,
    decidedBy: null,
  },
  {
    id: "hr-0002",
    userId: "u-aira-01",
    moduleId: "osn",
    level: 2,
    questionIndex: 71,
    questionText: "Angka satuan dari 7^43 adalah ...",
    questionGrade: 5,
    note: null,
    status: "approved",
    createdAt: "2026-12-15T11:00:00.000Z",
    decidedAt: "2026-12-15T11:12:00.000Z",
    decidedBy: "u-admin-01",
  },
  {
    id: "hr-0003",
    userId: "u-bima-01",
    moduleId: "cpa",
    level: 1,
    questionIndex: 95,
    questionText: "What number is the red arrow pointing to?",
    questionGrade: 2,
    note: null,
    status: "rejected",
    createdAt: "2026-12-18T16:00:00.000Z",
    decidedAt: "2026-12-18T17:30:00.000Z",
    decidedBy: "u-admin-01",
  },
];
