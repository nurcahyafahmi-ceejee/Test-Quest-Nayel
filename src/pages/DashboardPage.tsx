import { Link } from "react-router-dom";
import { CheckCircle2, ClipboardCheck, Lightbulb, Target, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { helpRequestService, progressService, userService } from "@/services";
import { MODULES } from "@/data/modules";
import { APP_CONFIG } from "@/config/app";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { ModuleCard } from "@/components/modules/ModuleCard";
import { FullPageLoader } from "@/components/common/FullPageLoader";

function Stat({ icon: Icon, label, value, tone }: { icon: typeof Target; label: string; value: string | number; tone: string }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xl font-black leading-tight">{value}</p>
        <p className="text-xs font-bold text-muted-foreground">{label}</p>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { user, isSuperadmin } = useAuth();
  const { data } = useLiveQuery(async () => {
    const levels = await progressService.listByUser(user!.id);
    const perModule = await Promise.all(
      MODULES.map(async (m) => ({
        id: m.id,
        unlocked: await progressService.getUnlockedLevel(user!.id, m.id),
        completed: levels.filter((l) => l.moduleId === m.id && l.completedAt).length,
      })),
    );
    const admin = isSuperadmin
      ? { pending: (await helpRequestService.listPending()).length, users: (await userService.list()).length }
      : null;
    return { levels, perModule, admin };
  }, [user?.id, isSuperadmin]);

  if (!data) return <FullPageLoader />;
  const answers = data.levels.flatMap((l) => Object.values(l.answers));
  const accuracy = answers.length ? Math.round((answers.filter((a) => a.isCorrect).length / answers.length) * 100) : 0;
  const completed = data.levels.filter((l) => l.completedAt).length;
  const helps = data.levels.reduce((s, l) => s + l.hintsUnlocked.length, 0);

  return (
    <>
      <PageHeader
        title={`Halo, ${user!.fullName.split(" ")[0]}! 👋`}
        description={`Pilih modul latihan. Setiap modul punya ${APP_CONFIG.levelsPerModule} level × ${APP_CONFIG.questionsPerLevel} soal. Soal kelas 1–${user!.grade} muncul lebih banyak.`}
      />

      {isSuperadmin && data.admin && (
        <Card className="mb-6 flex flex-col gap-3 border-violet-200 bg-violet-50/60 p-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="font-extrabold text-violet-900">Panel Superadmin</p>
            <p className="text-sm text-violet-800">
              {data.admin.pending} permintaan bantuan menunggu · {data.admin.users} user terdaftar
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant={data.admin.pending ? "default" : "outline"}>
              <Link to="/admin/approvals">
                <ClipboardCheck /> Approval {data.admin.pending > 0 && `(${data.admin.pending})`}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/users">
                <Users /> Kelola user
              </Link>
            </Button>
          </div>
        </Card>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={CheckCircle2} label="Level selesai" value={completed} tone="bg-emerald-100 text-emerald-700" />
        <Stat
          icon={Target}
          label="Soal dijawab"
          value={answers.length.toLocaleString("id-ID")}
          tone="bg-indigo-100 text-indigo-700"
        />
        <Stat icon={Target} label="Ketepatan" value={`${accuracy}%`} tone="bg-sky-100 text-sky-700" />
        <Stat icon={Lightbulb} label="Bantuan dibuka" value={helps} tone="bg-amber-100 text-amber-700" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {MODULES.filter((m) => m.isActive).map((m) => {
          const pm = data.perModule.find((x) => x.id === m.id)!;
          return <ModuleCard key={m.id} module={m} completedLevels={pm.completed} unlockedLevel={pm.unlocked} />;
        })}
      </div>
    </>
  );
}
