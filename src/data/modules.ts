import type { TrainingModule } from "@/types";

/** Metadata modul latihan. Tambah modul baru di sini + registry template di src/lib/engine. */
export const MODULES: TrainingModule[] = [
  {
    id: "osn",
    name: "OSN Indonesia",
    subtitle: "Olimpiade Sains Nasional",
    description: "Soal bernalar ala olimpiade: pola, FPB/KPK, bilangan prima, geometri, kombinatorik.",
    language: "id",
    flag: "🇮🇩",
    colorToken: "module-osn",
    colorHsl: "hsl(var(--module-osn))",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "sakamoto",
    name: "Sakamoto Japan",
    subtitle: "Sakamoto Method",
    description: "Word problems with Japanese heuristics: work backwards, units, assumption, excess–shortage.",
    language: "en",
    flag: "🇯🇵",
    colorToken: "module-sakamoto",
    colorHsl: "hsl(var(--module-sakamoto))",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "shanghai",
    name: "Shanghai Mathematics Project",
    subtitle: "Mastery & Variation",
    description: "Fluency and deep understanding: place value, mental strategies, variation, fractions.",
    language: "en",
    flag: "🇨🇳",
    colorToken: "module-shanghai",
    colorHsl: "hsl(var(--module-shanghai))",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "cpa",
    name: "CPA Singapore",
    subtitle: "Concrete–Pictorial–Abstract",
    description: "From objects to pictures to symbols: bar models, number lines, fraction bars, grids.",
    language: "en",
    flag: "🇸🇬",
    colorToken: "module-cpa",
    colorHsl: "hsl(var(--module-cpa))",
    isActive: true,
    sortOrder: 4,
  },
];

export const getModule = (id: string) => MODULES.find((m) => m.id === id);
