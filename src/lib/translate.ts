import { DICTIONARY, IRREGULAR_FORMS } from "@/data/dictionary";

export type TranslateSource = "offline" | "online";
export interface TranslateResult {
  word: string;
  baseForm: string;
  translation: string;
  source: TranslateSource;
}

/** Validasi: hanya 1 kata, huruf Latin. Mengembalikan pesan error atau null. */
export function validateSingleWord(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Ketik satu kata dulu.";
  if (/\s/.test(v)) return "Hanya boleh 1 kata, bukan kalimat.";
  const w = v.replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, "");
  if (!w || !/^[A-Za-z][A-Za-z'-]*$/.test(w)) return "Masukkan kata dalam huruf bahasa Inggris.";
  if (w.length > 30) return "Kata terlalu panjang.";
  return null;
}

export function lookupOffline(word: string): { base: string; translation: string } | null {
  const w = word.toLowerCase();
  if (DICTIONARY[w]) return { base: w, translation: DICTIONARY[w] };
  const irr = IRREGULAR_FORMS[w];
  if (irr && DICTIONARY[irr]) return { base: irr, translation: DICTIONARY[irr] };
  const tries: string[] = [];
  if (w.endsWith("ies")) tries.push(w.slice(0, -3) + "y");
  if (w.endsWith("es")) tries.push(w.slice(0, -2));
  if (w.endsWith("s")) tries.push(w.slice(0, -1));
  if (w.endsWith("ed")) tries.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith("ing")) tries.push(w.slice(0, -3), w.slice(0, -3) + "e");
  if (w.endsWith("er")) tries.push(w.slice(0, -2));
  if (w.endsWith("est")) tries.push(w.slice(0, -3));
  for (const t of tries) if (DICTIONARY[t]) return { base: t, translation: DICTIONARY[t] };
  return null;
}

export async function translateWord(raw: string): Promise<TranslateResult | null> {
  const word = raw.trim().replace(/^[^A-Za-z]+|[^A-Za-z'-]+$/g, "");
  const local = lookupOffline(word);
  if (local) return { word, baseForm: local.base, translation: local.translation, source: "offline" };
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|id`);
    const json = await res.json();
    const t: string | undefined = json?.responseData?.translatedText;
    if (t && t.toLowerCase() !== word.toLowerCase()) {
      return { word, baseForm: word.toLowerCase(), translation: t, source: "online" };
    }
  } catch {
    /* offline */
  }
  return null;
}
