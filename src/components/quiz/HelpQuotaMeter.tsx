import { APP_CONFIG } from "@/config/app";
import { cn } from "@/lib/utils";

export function HelpQuotaMeter({ used }: { used: number }) {
  const limit = APP_CONFIG.helpLimitPerLevel;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm font-extrabold">
        <span>💡 Bantuan level ini</span>
        <span>
          {Math.min(used, limit)}/{limit} terpakai
        </span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: limit }, (_, i) => (
          <span key={i} className={cn("h-2 flex-1 rounded-full", i < used ? "bg-slate-200" : "bg-amber-300")} />
        ))}
      </div>
    </div>
  );
}
