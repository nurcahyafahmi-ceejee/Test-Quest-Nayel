import type { LevelProgress, Question } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  questions: Question[];
  progress: LevelProgress;
  current: number;
  onSelect: (index: number) => void;
}

export function QuestionNavigator({ questions, progress, current, onSelect }: Props) {
  return (
    <div>
      <div className="grid grid-cols-10 gap-1">
        {questions.map((q, i) => {
          const a = progress.answers[i];
          const hinted = progress.hintsUnlocked.includes(i);
          return (
            <button
              key={i}
              onClick={() => onSelect(i)}
              title={`Soal ${i + 1} · Kelas ${q.grade}`}
              className={cn(
                "relative aspect-square rounded-md text-[10px] font-extrabold transition-colors sm:text-[11px]",
                !a && "bg-muted text-muted-foreground hover:bg-slate-200",
                a?.isCorrect && "bg-emerald-200 text-emerald-900",
                a && !a.isCorrect && "bg-red-200 text-red-900",
                i === current && "ring-2 ring-primary ring-offset-1",
              )}
            >
              {i + 1}
              {hinted && <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-amber-500" />}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-bold text-muted-foreground">
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm bg-emerald-200" />
          Benar
        </span>
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm bg-red-200" />
          Salah
        </span>
        <span className="flex items-center gap-1">
          <i className="h-2.5 w-2.5 rounded-sm bg-muted" />
          Belum
        </span>
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Bantuan
        </span>
      </div>
    </div>
  );
}
