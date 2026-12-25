import type { QuestionHint, Rng } from "@/types";
import { APP_CONFIG } from "@/config/app";

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
export const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

/** Tingkat kesulitan level dinormalisasi 0..1 (level 1 → 0, level terakhir → 1). */
export const tt = (level: number): number => (level - 1) / (APP_CONFIG.levelsPerModule - 1);

/** Format angka Indonesia (1.000) dan English (1,000). */
export const F = (n: number): string => Number(n).toLocaleString("id-ID");
export const E = (n: number): string => Number(n).toLocaleString("en-US");

/** Pecahan bertumpuk dalam HTML. */
export const fr = (a: number | string, b: number | string): string =>
  `<span class="frac"><span>${a}</span><span>${b}</span></span>`;

/** Pembuat objek bantuan. */
export const H = (steps: string[], key?: string, logic?: string, formula?: string, visual?: string): QuestionHint => ({
  steps,
  key,
  logic,
  formula,
  visual,
});

export const NAMA_ID = [
  "Andi",
  "Budi",
  "Sinta",
  "Rina",
  "Dodi",
  "Maya",
  "Fajar",
  "Putri",
  "Raka",
  "Nadia",
  "Dewi",
  "Bayu",
];
export const NAME_EN = [
  "Tom",
  "Amy",
  "Ken",
  "Lily",
  "Sam",
  "Mia",
  "Ben",
  "Zoe",
  "Hana",
  "Yuki",
  "Wei",
  "Mei",
  "Ali",
  "Siti",
  "Leo",
  "Ella",
];

/** Ambil tiga item berbeda secara acak. */
export function two<T>(r: Rng, arr: readonly T[]): [T, T, T] {
  const a = r.shuffle(arr);
  return [a[0], a[1], a[2]];
}
