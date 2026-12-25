import { Loader2 } from "lucide-react";

export function FullPageLoader({ label = "Memuat…" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" /> <span className="font-semibold">{label}</span>
    </div>
  );
}
