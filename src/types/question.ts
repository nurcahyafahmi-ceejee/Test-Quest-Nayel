import type { Grade } from "./user";
import type { ModuleId } from "./module";

export interface QuestionHint {
  /** Langkah-langkah pengerjaan (tanpa jawaban). */
  steps: string[];
  /** Kisi-kisi / konsep utama. */
  key?: string;
  /** Logika berpikir / analogi. */
  logic?: string;
  /** Rumus terkait (boleh HTML sederhana). */
  formula?: string;
  /** Visualisasi SVG/HTML yang dibangkitkan engine. */
  visual?: string;
}

/** Keluaran mentah generator template. */
export interface GeneratedQuestion {
  /** Teks soal (HTML internal dari engine). */
  q: string;
  /** Jawaban numerik. */
  a: number;
  /** Tampilan jawaban (mis. pecahan "7/4"). */
  ad?: string;
  unit?: string;
  /** Prefiks jawaban, mis. "$". */
  pre?: string;
  /** Gambar/visual yang menjadi bagian soal. */
  pic?: string;
  hint: QuestionHint;
}

export interface Question extends GeneratedQuestion {
  no: number;
  grade: Grade;
  topic: string;
  templateId: string;
  moduleId: ModuleId;
}

export interface Rng {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(arr: readonly T[]): T;
  chance(p: number): boolean;
  shuffle<T>(arr: readonly T[]): T[];
}

export interface QuestionTemplate {
  id: string;
  /** Rentang kelas [min, max] yang dicakup template. */
  grades: [number, number];
  topic: string;
  gen(r: Rng, level: number, grade: number): GeneratedQuestion;
}
