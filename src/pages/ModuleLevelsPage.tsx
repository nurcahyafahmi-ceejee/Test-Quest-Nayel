import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Play } from "lucide-react";
import type { ModuleId } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { progressService } from "@/services";
import { getModule } from "@/data/modules";
import { APP_CONFIG } from "@/config/app";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/common/PageHeader";
import { LevelTile } from "@/components/modules/LevelTile";
import { FullPageLoader } from "@/components/common/FullPageLoader";

export default function ModuleLevelsPage() {
  const { moduleId } = useParams<{ moduleId: ModuleId }>();
  const module = getModule(moduleId ?? "");
  const { user } = useAuth();
  const { data } = useLiveQuery(
    async () => (module ? progressService.listLevelSummaries(user!.id, module.id) : []),
    [module?.id, user?.id],
  );

  if (!module) return <Navigate to="/404" replace />;
  if (!data) return <FullPageLoader />;

  const completed = data.filter((l) => l.completed).length;
  const current = data.find((l) => !l.locked && !l.completed)?.level ?? APP_CONFIG.levelsPerModule;

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
        <Link to="/">
          <ArrowLeft /> Semua modul
        </Link>
      </Button>
      <PageHeader
        icon={module.flag}
        title={module.name}
        description={module.description}
        actions={
          <Button asChild size="lg" style={{ background: module.colorHsl }}>
            <Link to={`/modules/${module.id}/levels/${current}`}>
              <Play /> Lanjut Level {current}
            </Link>
          </Button>
        }
      />
      <Card className="mb-6 p-4">
        <div className="mb-2 flex justify-between text-sm font-extrabold">
          <span>Progres modul</span>
          <span>
            {completed}/{APP_CONFIG.levelsPerModule} level
          </span>
        </div>
        <Progress value={(completed / APP_CONFIG.levelsPerModule) * 100} indicatorStyle={{ background: module.colorHsl }} />
        <p className="mt-2 text-xs text-muted-foreground">
          Level berikutnya terbuka setelah semua {APP_CONFIG.questionsPerLevel} soal di level sebelumnya diisi.
        </p>
      </Card>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-3 lg:grid-cols-10">
        {data.map((s) => (
          <LevelTile key={s.level} summary={s} module={module} isCurrent={s.level === current} />
        ))}
      </div>
    </>
  );
}
