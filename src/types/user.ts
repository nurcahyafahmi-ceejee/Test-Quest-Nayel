export type UserRole = "superadmin" | "user";

/** Tingkat kelas SD yang didukung engine soal. */
export type Grade = 1 | 2 | 3 | 4 | 5 | 6;

export interface AppUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  grade: Grade;
  /** Seed acak per user agar setiap anak mendapat variasi soal berbeda. */
  questionSeed: number;
  isActive: boolean;
  createdAt: string;
  createdBy: string | null;
  avatarColor: string;
}

/**
 * Kredensial MOCK untuk demo lokal saja.
 * Saat migrasi ke Supabase, tabel ini dihapus dan diganti Supabase Auth.
 */
export interface MockCredential {
  userId: string;
  username: string;
  demoPassword: string;
}

export interface CreateUserInput {
  username: string;
  fullName: string;
  role: UserRole;
  grade: Grade;
  password: string;
}

export interface UpdateUserInput {
  fullName?: string;
  role?: UserRole;
  grade?: Grade;
  isActive?: boolean;
}
