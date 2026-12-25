import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { helpRequestService } from "@/services";
import type { HelpRequestStatus } from "@/types";

/** User mendapat notifikasi saat permintaan bantuannya diputuskan superadmin. */
export function useRequestNotifications() {
  const { user } = useAuth();
  const { data } = useLiveQuery(async () => (user ? helpRequestService.listForUser(user.id) : []), [user?.id]);
  const prev = useRef<Map<string, HelpRequestStatus> | null>(null);

  useEffect(() => {
    if (!data || !user || user.role === "superadmin") return;
    if (prev.current) {
      data.forEach((r) => {
        const before = prev.current!.get(r.id);
        if (before === "pending" && r.status === "approved")
          toast.success(`Bantuan soal ${r.questionIndex + 1} (Level ${r.level}) disetujui!`, {
            description: "Buka soalnya lalu klik tombol Bantuan.",
          });
        if (before === "pending" && r.status === "rejected")
          toast.error(`Permintaan bantuan soal ${r.questionIndex + 1} ditolak.`, {
            description: "Coba kerjakan dengan petunjuk di soal ya.",
          });
      });
    }
    prev.current = new Map(data.map((r) => [r.id, r.status] as [string, HelpRequestStatus]));
  }, [data, user]);
}
