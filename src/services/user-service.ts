import type { AppUser, CreateUserInput, UpdateUserInput } from "@/types";
import { nowIso, readDb, uid, writeDb } from "./db";

const COLORS = ["#ec4899", "#0ea5e9", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#14b8a6", "#6366f1"];

function assertSuperadmin(actor: AppUser) {
  if (actor.role !== "superadmin") throw new Error("Hanya superadmin yang boleh melakukan aksi ini.");
}

export const userService = {
  async list(): Promise<AppUser[]> {
    return [...readDb().users].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async getById(id: string): Promise<AppUser | undefined> {
    return readDb().users.find((u) => u.id === id);
  },

  async create(actor: AppUser, input: CreateUserInput): Promise<AppUser> {
    assertSuperadmin(actor);
    const username = input.username.trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,20}$/.test(username)) throw new Error("Username 3–20 karakter (huruf kecil, angka, titik, garis bawah).");
    if (input.password.length < 6) throw new Error("Password minimal 6 karakter.");
    const db = readDb();
    if (db.users.some((u) => u.username === username)) throw new Error("Username sudah dipakai.");
    const user: AppUser = {
      id: uid("u"),
      username,
      fullName: input.fullName.trim(),
      role: input.role,
      grade: input.grade,
      questionSeed: Math.floor(Math.random() * 1e9),
      isActive: true,
      createdAt: nowIso(),
      createdBy: actor.id,
      avatarColor: COLORS[db.users.length % COLORS.length],
    };
    writeDb((d) => {
      d.users.push(user);
      d.credentials.push({ userId: user.id, username, demoPassword: input.password });
    });
    return user;
  },

  async update(actor: AppUser, id: string, input: UpdateUserInput): Promise<AppUser> {
    assertSuperadmin(actor);
    if (id === actor.id && (input.isActive === false || input.role === "user")) {
      throw new Error("Superadmin tidak bisa menonaktifkan atau menurunkan perannya sendiri.");
    }
    let updated: AppUser | undefined;
    writeDb((d) => {
      const u = d.users.find((x) => x.id === id);
      if (!u) throw new Error("User tidak ditemukan.");
      Object.assign(u, input);
      updated = u;
    });
    return updated!;
  },

  async resetPassword(actor: AppUser, id: string, password: string): Promise<void> {
    assertSuperadmin(actor);
    if (password.length < 6) throw new Error("Password minimal 6 karakter.");
    writeDb((d) => {
      const c = d.credentials.find((x) => x.userId === id);
      if (c) c.demoPassword = password;
    });
  },
};
