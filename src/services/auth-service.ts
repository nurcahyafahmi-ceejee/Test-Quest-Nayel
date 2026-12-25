import type { AppUser } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { readDb } from "./db";

/** Auth MOCK. Ganti dengan supabase.auth.signInWithPassword / getSession. */
export const authService = {
  async signIn(username: string, password: string): Promise<AppUser> {
    const db = readDb();
    const cred = db.credentials.find((c) => c.username.toLowerCase() === username.trim().toLowerCase());
    if (!cred || cred.demoPassword !== password) throw new Error("Username atau password salah.");
    const user = db.users.find((u) => u.id === cred.userId);
    if (!user) throw new Error("Akun tidak ditemukan.");
    if (!user.isActive) throw new Error("Akun ini dinonaktifkan. Hubungi superadmin.");
    localStorage.setItem(APP_CONFIG.sessionKey, user.id);
    return user;
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(APP_CONFIG.sessionKey);
  },

  async getCurrentUser(): Promise<AppUser | null> {
    const id = localStorage.getItem(APP_CONFIG.sessionKey);
    if (!id) return null;
    const user = readDb().users.find((u) => u.id === id);
    return user && user.isActive ? user : null;
  },
};
