import type { AppUser, MockCredential } from "@/types";

/** Data user MOCK. Akan digantikan tabel `profiles` + Supabase Auth. */
export const MOCK_USERS: AppUser[] = [
  {
    id: "u-admin-01",
    username: "admin",
    fullName: "Bunda Ratna",
    role: "superadmin",
    grade: 6,
    questionSeed: 918273,
    isActive: true,
    createdAt: "2026-12-01T08:00:00.000Z",
    createdBy: null,
    avatarColor: "#7c3aed",
  },
  {
    id: "u-aira-01",
    username: "aira",
    fullName: "Aira Putri",
    role: "user",
    grade: 4,
    questionSeed: 104422,
    isActive: true,
    createdAt: "2026-12-02T09:15:00.000Z",
    createdBy: "u-admin-01",
    avatarColor: "#ec4899",
  },
  {
    id: "u-bima-01",
    username: "bima",
    fullName: "Bima Pratama",
    role: "user",
    grade: 2,
    questionSeed: 557310,
    isActive: true,
    createdAt: "2026-12-05T10:30:00.000Z",
    createdBy: "u-admin-01",
    avatarColor: "#0ea5e9",
  },
  {
    id: "u-citra-01",
    username: "citra",
    fullName: "Citra Lestari",
    role: "user",
    grade: 6,
    questionSeed: 330981,
    isActive: false,
    createdAt: "2026-12-08T13:45:00.000Z",
    createdBy: "u-admin-01",
    avatarColor: "#f59e0b",
  },
];

/**
 * Kredensial DEMO untuk mode mock lokal. BUKAN secret produksi.
 * Hapus file/konstanta ini saat beralih ke Supabase Auth.
 */
export const MOCK_CREDENTIALS: MockCredential[] = [
  { userId: "u-admin-01", username: "admin", demoPassword: "admin123" },
  { userId: "u-aira-01", username: "aira", demoPassword: "aira123" },
  { userId: "u-bima-01", username: "bima", demoPassword: "bima123" },
  { userId: "u-citra-01", username: "citra", demoPassword: "citra123" },
];
