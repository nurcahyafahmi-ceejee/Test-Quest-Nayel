import { useState } from "react";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import type { HelpRequest } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { helpRequestService, userService } from "@/services";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { HelpRequestCard } from "@/components/admin/HelpRequestCard";

export default function ApprovalsPage() {
  const { user } = useAuth();
  const [rejecting, setRejecting] = useState<HelpRequest | null>(null);
  const { data } = useLiveQuery(async () => {
    const [requests, users] = await Promise.all([helpRequestService.listAll(), userService.list()]);
    return { requests, users };
  }, []);
  if (!data) return <FullPageLoader />;

  const pending = data.requests.filter((r) => r.status === "pending");
  const history = data.requests.filter((r) => r.status !== "pending");
  const findUser = (id: string | null) => data.users.find((u) => u.id === id);

  const decide = async (r: HelpRequest, status: "approved" | "rejected") => {
    try {
      await helpRequestService.decide(user!, r.id, status);
      toast.success(status === "approved" ? `Bantuan untuk ${findUser(r.userId)?.fullName} dibuka` : "Permintaan ditolak");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <>
      <PageHeader
        title="Approval bantuan tambahan"
        description="User yang sudah memakai 10 bantuan dalam satu level perlu persetujuanmu untuk membuka bantuan berikutnya."
      />
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Menunggu ({pending.length})</TabsTrigger>
          <TabsTrigger value="history">Riwayat ({history.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="space-y-3">
          {pending.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-8 w-8" />}
              title="Semua beres!"
              description="Tidak ada permintaan yang menunggu persetujuan."
            />
          ) : (
            pending.map((r) => (
              <HelpRequestCard
                key={r.id}
                request={r}
                requester={findUser(r.userId)}
                onApprove={() => decide(r, "approved")}
                onReject={() => setRejecting(r)}
              />
            ))
          )}
        </TabsContent>
        <TabsContent value="history" className="space-y-3">
          {history.length === 0 ? (
            <EmptyState icon={<Inbox className="h-8 w-8" />} title="Belum ada riwayat" />
          ) : (
            history.map((r) => (
              <HelpRequestCard key={r.id} request={r} requester={findUser(r.userId)} decider={findUser(r.decidedBy)} />
            ))
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!rejecting} onOpenChange={(v) => !v && setRejecting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tolak permintaan ini?</AlertDialogTitle>
            <AlertDialogDescription>
              {findUser(rejecting?.userId ?? null)?.fullName} tidak akan bisa membuka bantuan soal{" "}
              {rejecting ? rejecting.questionIndex + 1 : ""}. User masih bisa mengirim permintaan ulang.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (rejecting) void decide(rejecting, "rejected");
                setRejecting(null);
              }}
            >
              Tolak
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
