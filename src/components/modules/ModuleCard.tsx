import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { TrainingModule } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Props {
  module: TrainingModule;
  completedLevels: number;
  unlockedLevel: number;
}

export function ModuleCard({ module, completedLevels, unlockedLevel }: Props) {
  const pct = (completedLevels / APP_CONFIG.levelsPerModule) * 100;
  return (
    <Link to={`/modules/${module.id}`} className="group block focus:outline-none">
      <Card className="relative h-full overflow-hidden p-5 transition-all group-hover:-translate-y-1 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-ring">
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: module.colorHsl }} />
        <div className="flex items-start justify-between">
          <span className="text-4xl leading-none">{module.flag}</span>
          <Badge variant="secondary">{module.language === "id" ? "Bahasa Indonesia" : "English"}</Badge>
        </div>
        <h3 className="mt-3 text-lg font-black leading-tight">{module.name}</h3>
        <p className="text-sm font-bold text-muted-foreground">{module.subtitle}</p>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{module.description}</p>
        <Progress value={pct} className="mt-4" indicatorStyle={{ background: module.colorHsl }} />
        <div className="mt-2 flex items-center justify-between text-xs font-extrabold">
          <span>
            {completedLevels}/{APP_CONFIG.levelsPerModule} level selesai
          </span>
          <span className="flex items-center gap-1" style={{ color: module.colorHsl }}>
            Level {Math.min(unlockedLevel, APP_CONFIG.levelsPerModule)}{" "}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Card>
    </Link>
  );
}
