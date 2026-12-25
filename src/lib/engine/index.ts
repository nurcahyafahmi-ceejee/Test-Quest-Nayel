import type { Grade, ModuleId, Question, QuestionTemplate } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { createRng, cyrb53 } from "./random";
import { osnTemplates } from "./templates/osn";
import { sakamotoTemplates } from "./templates/sakamoto";
import { shanghaiTemplates } from "./templates/shanghai";
import { cpaTemplates } from "./templates/cpa";

export * from "./answer";
export { cyrb53 } from "./random";

/**
 * Registry template per modul.
 * Untuk menambah modul baru: buat file di ./templates, daftarkan di sini,
 * lalu tambahkan metadata modulnya di src/data/modules.ts.
 */
export const TEMPLATE_REGISTRY: Record<ModuleId, QuestionTemplate[]> = {
  osn: osnTemplates,
  sakamoto: sakamotoTemplates,
  shanghai: shanghaiTemplates,
  cpa: cpaTemplates,
};

/**
 * Bobot kelas. Kelas 1..G (kelas user) selalu berbobot jauh lebih besar
 * daripada kelas di atas G. Semakin tinggi level, porsi kelas G semakin besar.
 */
export function gradeWeights(userGrade: number, level: number): number[] {
  const s = (level - 1) / (APP_CONFIG.levelsPerModule - 1);
  const w: number[] = [];
  for (let g = 1; g <= 6; g++) {
    if (g <= userGrade) w.push(3 + 3 * s * (g / userGrade) + (g === userGrade ? 1 : 0));
    else {
      const k = g - userGrade;
      w.push(Math.max(0.25, 1.3 - 0.45 * (k - 1)) * (0.5 + 0.6 * s));
    }
  }
  return w;
}

/** Jumlah soal per kelas (index 0 = kelas 1) dengan pembulatan largest-remainder. */
export function gradeCounts(userGrade: number, level: number, total: number = APP_CONFIG.questionsPerLevel): number[] {
  const w = gradeWeights(userGrade, level);
  const sum = w.reduce((a, b) => a + b, 0);
  const raw = w.map((x) => (x / sum) * total);
  const c = raw.map(Math.floor);
  const rem = total - c.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < rem; k++) c[order[k][1]]++;
  return c;
}

/** Bangkitkan 100 soal satu level secara deterministik. */
export function buildLevel(moduleId: ModuleId, level: number, userGrade: Grade, seed: number): Question[] {
  const r = createRng(cyrb53(`${moduleId}|${level}|${userGrade}|${seed}`));
  const counts = gradeCounts(userGrade, level);
  const templates = TEMPLATE_REGISTRY[moduleId];
  const list: Question[] = [];
  const seen = new Set<string>();

  for (let g = 1; g <= 6; g++) {
    const pool = templates.filter((t) => g >= t.grades[0] && g <= t.grades[1]);
    for (let i = 0; i < counts[g - 1]; i++) {
      let tpl: QuestionTemplate;
      let q;
      let tries = 0;
      do {
        tpl = r.pick(pool);
        q = tpl.gen(r, level, g);
        tries++;
      } while (seen.has(q.q) && tries < 40);
      seen.add(q.q);
      list.push({ ...q, no: 0, grade: g as Grade, topic: tpl.topic, templateId: tpl.id, moduleId });
    }
  }
  return r.shuffle(list).map((q, i) => ({ ...q, no: i + 1 }));
}

const cache = new Map<string, Question[]>();
export function getLevelQuestions(moduleId: ModuleId, level: number, grade: Grade, seed: number): Question[] {
  const key = `${moduleId}|${level}|${grade}|${seed}`;
  if (!cache.has(key)) cache.set(key, buildLevel(moduleId, level, grade, seed));
  return cache.get(key)!;
}

/** Teks polos soal (untuk notifikasi / approval). */
export const questionPlainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
