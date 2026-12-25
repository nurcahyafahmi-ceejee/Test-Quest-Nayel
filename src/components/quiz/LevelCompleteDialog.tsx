import { PartyPopper, Trophy } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  level: number;
  score: number;
  onNext: () => void;
}

export function LevelCompleteDialog({ open, onOpenChange, level, score, onNext }: Props) {
  const last = level >= APP_CONFIG.levelsPerModule;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-center">
        <DialogHeader className="items-center pr-0 text-center">
          <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            {last ? <Trophy className="h-8 w-8 text-amber-600" /> : <PartyPopper className="h-8 w-8 text-amber-600" />}
          </div>
          <DialogTitle className="text-2xl">Level {level} selesai!</DialogTitle>
          <DialogDescription>Semua {APP_CONFIG.questionsPerLevel} soal sudah diisi.</DialogDescription>
        </DialogHeader>
        <p className="text-4xl font-black">
          {score}
          <span className="text-xl text-muted-foreground">/{APP_CONFIG.questionsPerLevel}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {last ? "Kamu menyelesaikan seluruh level modul ini. Luar biasa!" : `Level ${level + 1} sekarang terbuka.`}
        </p>
        <DialogFooter className="sm:justify-center">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tinjau jawaban
          </Button>
          {!last && (
            <Button variant="success" onClick={onNext}>
              Lanjut ke Level {level + 1} →
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
