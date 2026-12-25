import { History } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { helpRequestService, userService } from "@/services";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { HelpRequestCard } from "@/components/admin/HelpRequestCard";

/** Riwayat permintaan bantuan tambahan milik user yang login. */
export default function HistoryPage() {
  const { user } = useAuth();
  const { data } = useLiveQuery(async () => {
    const [requests, users] = await Promise.all([helpRequestService.listForUser(user!.id), userService.list()]);
    return { requests, users };
  }, [user?.id]);
  if (!data) return <FullPageLoader />;

  return (
    <>
      <PageHeader
        title="Riwayat bantuan tambahan"
        description="Permintaan bantuan yang dikirim ke superadmin setelah kuota 10 per level habis."
      />
      {data.requests.length === 0 ? (
        <EmptyState
          icon={<History className="h-8 w-8" />}
          title="Belum ada permintaan"
          description="Kuota 10 bantuan per level masih cukup. Semangat!"
        />
      ) : (
        <div className="space-y-3">
          {data.requests.map((r) => (
            <HelpRequestCard key={r.id} request={r} requester={user!} decider={data.users.find((u) => u.id === r.decidedBy)} />
          ))}
        </div>
      )}
    </>
  );
}
