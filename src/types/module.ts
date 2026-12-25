export type ModuleId = "osn" | "sakamoto" | "shanghai" | "cpa";
export type ModuleLanguage = "id" | "en";

export interface TrainingModule {
  id: ModuleId;
  name: string;
  subtitle: string;
  description: string;
  language: ModuleLanguage;
  flag: string;
  /** Nama token warna Tailwind, mis. "module-osn". */
  colorToken: string;
  /** Nilai HSL untuk style inline (progress bar, aksen). */
  colorHsl: string;
  isActive: boolean;
  sortOrder: number;
}
