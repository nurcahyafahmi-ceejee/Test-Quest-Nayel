import { Lock, Star } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import type { LevelSummary, TrainingModule } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { cn } from "@/lib/utils";

export function starsFor(correct: number) {
  return correct >= 90 ? 3 : correct >= 70 ? 2 : correct >= 50 ? 1 : 0;
}

export function LevelTile({ summary, module, isCurrent }: { summary: LevelSummary; module: TrainingModule; isCurrent: boolean }) {
  const navigate = useNavigate();
  const { level, locked, completed, answered, correct } = summary;
  const open = () => {
    if (locked) {
      toast.warning(`Level ${level} masih terkunci`, {
        description: `Isi semua ${APP_CONFIG.questionsPerLevel} soal di level ${level - 1} dulu.`,
      });
      return;
    }
    navigate(`/modules/${module.id}/levels/${level}`);
  };
  const stars = starsFor(correct);
  return (
    <button
      onClick={open}
      aria-label={`Level ${level}${locked ? " (terkunci)" : ""}`}
      className={cn(
        "relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 bg-card p-1 text-center shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        locked ? "cursor-not-allowed bg-muted/60 opacity-60" : "hover:-translate-y-0.5 hover:shadow-md",
        completed && "border-emerald-200 bg-emerald-50/70",
        isCurrent && !completed && "border-primary",
      )}
    >
      {locked ? (
        <Lock className="h-5 w-5 text-muted-foreground" />
      ) : (
        <span className="text-xl font-black sm:text-2xl" style={{ color: module.colorHsl }}>
          {level}
        </span>
      )}
      {completed ? (
        <span className="mt-0.5 flex">
          {[0, 1, 2].map((i) => (
            <Star key={i} className={cn("h-3 w-3", i < stars ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
          ))}
        </span>
      ) : (
        !locked && answered > 0 && <span className="mt-0.5 text-[10px] font-extrabold text-muted-foreground">{answered}/100</span>
      )}
      {locked && <span className="mt-0.5 text-[10px] font-bold text-muted-foreground">{level}</span>}
    </button>
  );
}
