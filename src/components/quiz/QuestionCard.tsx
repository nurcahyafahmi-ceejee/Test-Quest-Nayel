import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Languages, Lightbulb, XCircle } from "lucide-react";
import type { AnswerRecord, HelpRequest, Question } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { E, F } from "@/lib/engine/helpers";
import { isValidAnswerInput } from "@/lib/engine";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GradeBadge } from "@/components/common/GradeBadge";
import { HtmlContent } from "@/components/common/HtmlContent";

interface Props {
  question: Question;
  index: number;
  total: number;
  answer?: AnswerRecord;
  isEnglish: boolean;
  hintUnlocked: boolean;
  helpsRemaining: number;
  request?: HelpRequest;
  onSubmit: (value: string) => void;
  onHelp: () => void;
  onTranslate: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function QuestionCard(p: Props) {
  const { question: q, answer } = p;
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fmt = p.isEnglish ? E : F;

  useEffect(() => {
    setValue("");
    setError(null);
    if (!answer) inputRef.current?.focus();
  }, [p.index, answer]);

  const submit = () => {
    if (!value.trim()) return setError(p.isEnglish ? "Tulis jawabanmu dulu ✏️" : "Tulis jawabanmu dulu ✏️");
    if (!isValidAnswerInput(value)) return setError("Jawaban harus berupa angka (boleh pecahan seperti 3/4).");
    p.onSubmit(value.trim());
  };

  const pending = p.request?.status === "pending";
  const helpLabel = p.hintUnlocked ? "Lihat bantuan lagi" : pending ? "Menunggu superadmin" : "Bantuan";

  return (
    <Card className="p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="secondary">
          Soal {p.index + 1} / {p.total}
        </Badge>
        <GradeBadge grade={q.grade} />
        <Badge variant="info">{q.topic}</Badge>
      </div>

      <HtmlContent html={q.q} className="question-html min-h-[60px]" />
      {q.pic && (
        <HtmlContent
          html={q.pic}
          className="viz-box mt-4 overflow-x-auto rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 p-3"
        />
      )}

      <form
        className="mt-6 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {q.pre && <span className="text-xl font-extrabold text-muted-foreground">{q.pre}</span>}
        <Input
          ref={inputRef}
          inputMode="decimal"
          autoComplete="off"
          aria-label="Jawaban"
          placeholder={p.isEnglish ? "Answer…" : "Jawaban…"}
          className="h-12 max-w-[220px] text-lg font-extrabold"
          value={answer ? answer.value : value}
          disabled={!!answer}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
        />
        {q.unit && <span className="font-extrabold text-muted-foreground">{q.unit}</span>}
        {!answer && (
          <Button type="submit" size="lg">
            Periksa
          </Button>
        )}
      </form>
      {error && <p className="mt-2 text-sm font-bold text-destructive">{error}</p>}

      {answer && (
        <div
          className={cn(
            "mt-4 flex items-start gap-2 rounded-xl p-3 font-bold",
            answer.isCorrect ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800",
          )}
        >
          {answer.isCorrect ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
          {answer.isCorrect ? (
            <span>Benar! Hebat.</span>
          ) : (
            <span>
              Belum tepat. Jawaban yang benar:{" "}
              <b>
                {q.pre ?? ""}
                {q.ad ?? fmt(q.a)}
                {q.unit ? ` ${q.unit}` : ""}
              </b>
            </span>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t pt-5">
        <Button
          onClick={p.onHelp}
          disabled={!!answer}
          title={answer ? "Soal sudah dijawab" : undefined}
          className="bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 hover:opacity-90"
        >
          {pending ? <Clock /> : <Lightbulb />} {helpLabel}
          {!answer && !p.hintUnlocked && !pending && (
            <span className="rounded-full bg-white/60 px-2 text-xs">
              sisa {p.helpsRemaining}/{APP_CONFIG.helpLimitPerLevel}
            </span>
          )}
        </Button>
        {p.isEnglish && (
          <Button variant="secondary" className="bg-sky-100 text-sky-900 hover:bg-sky-200" onClick={p.onTranslate}>
            <Languages /> Translate
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={p.onPrev} disabled={p.index === 0} aria-label="Sebelumnya">
            <ArrowLeft /> <span className="hidden sm:inline">Sebelumnya</span>
          </Button>
          <Button variant="outline" onClick={p.onNext} disabled={p.index === p.total - 1} aria-label="Berikutnya">
            <span className="hidden sm:inline">Berikutnya</span> <ArrowRight />
          </Button>
        </div>
      </div>
    </Card>
  );
}
