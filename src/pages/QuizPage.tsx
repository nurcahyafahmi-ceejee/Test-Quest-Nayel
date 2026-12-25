import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Lock, Trophy } from "lucide-react";
import { toast } from "sonner";
import type { ModuleId } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { helpRequestService, progressService } from "@/services";
import { getModule } from "@/data/modules";
import { APP_CONFIG } from "@/config/app";
import { getLevelQuestions, isCorrectAnswer, questionPlainText } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { QuestionCard } from "@/components/quiz/QuestionCard";
import { LevelSidebar } from "@/components/quiz/LevelSidebar";
import { HintDialog } from "@/components/quiz/HintDialog";
import { TranslateDialog } from "@/components/quiz/TranslateDialog";
import { HelpFlowDialogs, type HelpDialogState } from "@/components/quiz/HelpFlowDialogs";
import { LevelCompleteDialog } from "@/components/quiz/LevelCompleteDialog";

const { questionsPerLevel, helpLimitPerLevel, levelsPerModule } = APP_CONFIG;

export default function QuizPage() {
  const params = useParams<{ moduleId: ModuleId; level: string }>();
  const module = getModule(params.moduleId ?? "");
  const level = Number(params.level);
  const { user, isSuperadmin } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();

  const { data, error } = useLiveQuery(async () => {
    if (!module || !user) return null;
    const progress = await progressService.getOrStartLevel(user, module.id, level);
    const requests = (await helpRequestService.listForUser(user.id)).filter((r) => r.moduleId === module.id && r.level === level);
    return { progress, requests };
  }, [module?.id, level, user?.id]);

  const progress = data?.progress;
  const questions = useMemo(
    () =>
      progress && user ? getLevelQuestions(progress.moduleId, progress.level, progress.gradeSnapshot, user.questionSeed) : [],
    [progress?.id, progress?.gradeSnapshot, user?.questionSeed],
  );

  const qParam = Number(search.get("q"));
  const firstEmpty = progress ? questions.findIndex((_, i) => !progress.answers[i]) : 0;
  const idx = Number.isFinite(qParam) && qParam >= 1 && qParam <= questionsPerLevel ? qParam - 1 : Math.max(0, firstEmpty);

  const [hintOpen, setHintOpen] = useState(false);
  const [translateOpen, setTranslateOpen] = useState(false);
  const [helpState, setHelpState] = useState<HelpDialogState>({ kind: "none" });
  const [completeOpen, setCompleteOpen] = useState(false);
  const prevAnswered = useRef<number | null>(null);

  const answered = progress ? Object.keys(progress.answers).length : 0;
  const score = progress ? Object.values(progress.answers).filter((a) => a.isCorrect).length : 0;
  const done = answered >= questionsPerLevel;

  // tampilkan dialog selesai tepat saat soal ke-100 terisi
  useEffect(() => {
    if (!progress) return;
    if (prevAnswered.current !== null && prevAnswered.current < questionsPerLevel && answered >= questionsPerLevel)
      setCompleteOpen(true);
    prevAnswered.current = answered;
  }, [answered, progress]);

  if (!module || !Number.isInteger(level) || level < 1 || level > levelsPerModule) return <Navigate to="/404" replace />;
  if (error)
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <Lock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="font-extrabold">{error.message}</p>
        <Button asChild className="mt-4">
          <Link to={`/modules/${module.id}`}>Kembali ke daftar level</Link>
        </Button>
      </Card>
    );
  if (!progress || !questions.length) return <FullPageLoader label="Menyiapkan 100 soal…" />;

  const q = questions[idx];
  const answer = progress.answers[idx];
  const hintUnlocked = progress.hintsUnlocked.includes(idx);
  const request = data!.requests.filter((r) => r.questionIndex === idx).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const isEnglish = module.language === "en";

  const goto = (i: number) => {
    const n = Math.max(0, Math.min(questionsPerLevel - 1, i));
    setSearch({ q: String(n + 1) }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const nextEmpty = () => {
    for (let k = 1; k <= questionsPerLevel; k++) {
      const j = (idx + k) % questionsPerLevel;
      if (!progress.answers[j]) return goto(j);
    }
  };

  const submit = async (value: string) => {
    const ok = isCorrectAnswer(value, q.a);
    try {
      await progressService.saveAnswer(progress.id, idx, value, ok);
      if (ok && answered + 1 < questionsPerLevel) setTimeout(nextEmpty, 900);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const onHelp = () => {
    if (answer) return;
    if (hintUnlocked) return setHintOpen(true);
    if (request?.status === "pending") return setHelpState({ kind: "pending", request });
    const remaining = helpLimitPerLevel - progress.helpsUsed;
    if (remaining > 0) return setHelpState({ kind: "confirm", remaining });
    setHelpState({ kind: "request", isSuperadmin, rejected: request?.status === "rejected" ? request : undefined });
  };

  const confirmUse = async () => {
    try {
      await progressService.useHelp(progress.id, idx);
      setHelpState({ kind: "none" });
      setHintOpen(true);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const sendRequest = async (note: string) => {
    try {
      const req = await helpRequestService.create(user!, {
        moduleId: module.id,
        level,
        questionIndex: idx,
        questionText: questionPlainText(q.q),
        questionGrade: q.grade,
        note,
      });
      if (req.status === "approved") {
        setHelpState({ kind: "none" });
        setHintOpen(true);
      } else {
        toast.success("Permintaan terkirim ke superadmin", { description: "Kamu akan mendapat notifikasi saat disetujui." });
        setHelpState({ kind: "pending", request: req });
      }
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={`/modules/${module.id}`}>
            <ArrowLeft /> Level
          </Link>
        </Button>
        <h1 className="text-lg font-black sm:text-2xl">
          {module.flag} {module.name} · Level {level}
        </h1>
        <div className="ml-auto">
          {level < levelsPerModule && (
            <Button
              variant={done ? "success" : "secondary"}
              disabled={!done}
              title={done ? undefined : "Isi semua soal dulu"}
              onClick={() => navigate(`/modules/${module.id}/levels/${level + 1}`)}
            >
              {done ? (
                `Lanjut ke Level ${level + 1} →`
              ) : (
                <>
                  <Lock /> Level {level + 1} · sisa {questionsPerLevel - answered} soal
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {done && (
        <Card className="mb-4 flex flex-wrap items-center gap-4 border-emerald-200 bg-gradient-to-r from-emerald-50 to-indigo-50 p-4">
          <Trophy className="h-9 w-9 text-amber-500" />
          <div className="flex-1">
            <p className="font-black">
              Level {level} selesai! Skor {score}/{questionsPerLevel}
            </p>
            <p className="text-sm text-muted-foreground">
              Semua soal sudah diisi. {level < levelsPerModule ? "Level berikutnya sudah terbuka." : "Modul ini tuntas!"}
            </p>
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <QuestionCard
          question={q}
          index={idx}
          total={questionsPerLevel}
          answer={answer}
          isEnglish={isEnglish}
          hintUnlocked={hintUnlocked}
          helpsRemaining={Math.max(0, helpLimitPerLevel - progress.helpsUsed)}
          request={request}
          onSubmit={submit}
          onHelp={onHelp}
          onTranslate={() => setTranslateOpen(true)}
          onPrev={() => goto(idx - 1)}
          onNext={() => goto(idx + 1)}
        />
        <LevelSidebar
          module={module}
          questions={questions}
          progress={progress}
          current={idx}
          onSelect={goto}
          onNextEmpty={nextEmpty}
        />
      </div>

      <HelpFlowDialogs
        state={helpState}
        onClose={() => setHelpState({ kind: "none" })}
        onConfirmUse={confirmUse}
        onSendRequest={sendRequest}
        onGoNext={() => {
          setHelpState({ kind: "none" });
          nextEmpty();
        }}
      />
      <HintDialog
        open={hintOpen}
        onOpenChange={setHintOpen}
        question={q}
        isEnglish={isEnglish}
        onTranslate={() => {
          setHintOpen(false);
          setTranslateOpen(true);
        }}
      />
      {isEnglish && <TranslateDialog open={translateOpen} onOpenChange={setTranslateOpen} />}
      <LevelCompleteDialog
        open={completeOpen}
        onOpenChange={setCompleteOpen}
        level={level}
        score={score}
        onNext={() => {
          setCompleteOpen(false);
          navigate(`/modules/${module.id}/levels/${level + 1}`);
        }}
      />
    </>
  );
}
