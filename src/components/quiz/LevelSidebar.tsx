import type { LevelProgress, Question, TrainingModule } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HelpQuotaMeter } from "./HelpQuotaMeter";
import { QuestionNavigator } from "./QuestionNavigator";

interface Props {
  module: TrainingModule;
  questions: Question[];
  progress: LevelProgress;
  current: number;
  onSelect: (i: number) => void;
  onNextEmpty: () => void;
}

export function LevelSidebar({ module, questions, progress, current, onSelect, onNextEmpty }: Props) {
  const answered = Object.keys(progress.answers).length;
  const correct = Object.values(progress.answers).filter((a) => a.isCorrect).length;
  const counts = [0, 0, 0, 0, 0, 0];
  questions.forEach((q) => counts[q.grade - 1]++);

  return (
    <Card className="space-y-5 p-5 lg:sticky lg:top-20">
      <div>
        <div className="mb-1.5 flex justify-between text-sm font-extrabold">
          <span>Terjawab</span>
          <span>
            {answered}/{APP_CONFIG.questionsPerLevel}
          </span>
        </div>
        <Progress value={answered} indicatorStyle={{ background: module.colorHsl }} />
        <div className="mt-2 flex justify-between text-sm font-extrabold">
          <span>Benar</span>
          <span className="text-success">{correct}</span>
        </div>
      </div>
      <HelpQuotaMeter used={progress.helpsUsed} />
      <div>
        <p className="mb-2 text-sm font-extrabold">Navigasi soal</p>
        <QuestionNavigator questions={questions} progress={progress} current={current} onSelect={onSelect} />
        {answered < APP_CONFIG.questionsPerLevel && (
          <Button variant="secondary" size="sm" className="mt-3 w-full bg-accent text-accent-foreground" onClick={onNextEmpty}>
            Lompat ke soal yang belum diisi
          </Button>
        )}
      </div>
      <div>
        <p className="mb-2 text-sm font-extrabold">Komposisi soal level ini</p>
        <div className="flex flex-wrap gap-1.5">
          {counts.map((c, i) => (
            <span
              key={i}
              className={cn(
                "rounded-md px-2 py-0.5 text-xs font-extrabold",
                i + 1 <= progress.gradeSnapshot ? "bg-indigo-50 text-indigo-700" : "bg-muted text-muted-foreground",
              )}
            >
              Kls {i + 1}: {c}
            </span>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Disusun untuk kelas {progress.gradeSnapshot} (kelas saat level dimulai).
        </p>
      </div>
    </Card>
  );
}
