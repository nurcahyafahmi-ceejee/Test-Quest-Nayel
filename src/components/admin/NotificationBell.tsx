import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { helpRequestService, userService } from "@/services";
import { getModule } from "@/data/modules";
import { timeAgo } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Lonceng notifikasi superadmin: permintaan bantuan tambahan yang menunggu. */
export function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data } = useLiveQuery(async () => {
    const [pending, users] = await Promise.all([helpRequestService.listPending(), userService.list()]);
    return { pending, users };
  }, []);
  const pending = data?.pending ?? [];
  const prevIds = useRef<Set<string> | null>(null);

  // "Push" in-app: toast saat ada permintaan baru
  useEffect(() => {
    if (!data) return;
    const ids = new Set(pending.map((p) => p.id));
    if (prevIds.current) {
      const fresh = pending.filter((p) => !prevIds.current!.has(p.id));
      fresh.forEach((p) => {
        const u = data.users.find((x) => x.id === p.userId);
        toast.info(`Permintaan bantuan baru dari ${u?.fullName ?? "user"}`, {
          description: `${getModule(p.moduleId)?.name} · Level ${p.level} · Soal ${p.questionIndex + 1}`,
          action: { label: "Lihat", onClick: () => navigate("/admin/approvals") },
        });
      });
    }
    prevIds.current = ids;
  }, [data, pending, navigate]);

  const decide = async (id: string, status: "approved" | "rejected") => {
    try {
      await helpRequestService.decide(user!, id, status);
      toast.success(status === "approved" ? "Permintaan disetujui" : "Permintaan ditolak");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifikasi">
          <Bell className="!h-5 !w-5" />
          {pending.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-black text-white">
              {pending.length}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[340px] max-w-[92vw]">
        <DropdownMenuLabel>Permintaan bantuan ({pending.length})</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {pending.length === 0 && (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">Tidak ada permintaan baru 🎉</p>
        )}
        {pending.slice(0, 5).map((p) => {
          const u = data?.users.find((x) => x.id === p.userId);
          return (
            <div key={p.id} className="rounded-lg px-2 py-2 hover:bg-muted/60">
              <p className="text-sm font-bold">{u?.fullName}</p>
              <p className="text-xs text-muted-foreground">
                {getModule(p.moduleId)?.name} · L{p.level} · Soal {p.questionIndex + 1} · {timeAgo(p.createdAt)}
              </p>
              <div className="mt-1.5 flex gap-1.5">
                <Button size="sm" variant="success" className="h-7 px-2 text-xs" onClick={() => decide(p.id, "approved")}>
                  <Check /> Setujui
                </Button>
                <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => decide(p.id, "rejected")}>
                  <X /> Tolak
                </Button>
              </div>
            </div>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/admin/approvals" className="justify-center font-bold text-primary">
            Buka halaman approval
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
