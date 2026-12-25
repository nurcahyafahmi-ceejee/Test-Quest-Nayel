import { Check, MessageSquareText, X } from "lucide-react";
import type { AppUser, HelpRequest } from "@/types";
import { getModule } from "@/data/modules";
import { formatDateTime, timeAgo } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/common/UserAvatar";
import { GradeBadge } from "@/components/common/GradeBadge";

interface Props {
  request: HelpRequest;
  requester?: AppUser;
  decider?: AppUser;
  onApprove?: () => void;
  onReject?: () => void;
}

const STATUS = {
  pending: { label: "Menunggu", variant: "warning" as const },
  approved: { label: "Disetujui", variant: "success" as const },
  rejected: { label: "Ditolak", variant: "destructive" as const },
};

export function HelpRequestCard({ request: r, requester, decider, onApprove, onReject }: Props) {
  const mod = getModule(r.moduleId);
  const s = STATUS[r.status];
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 gap-3">
          {requester && <UserAvatar user={requester} className="h-10 w-10" />}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold">{requester?.fullName ?? "User"}</span>
              <Badge variant={s.variant}>{s.label}</Badge>
              <span className="text-xs text-muted-foreground" title={formatDateTime(r.createdAt)}>
                {timeAgo(r.createdAt)}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Badge variant="secondary">
                {mod?.flag} {mod?.name}
              </Badge>
              <Badge variant="secondary">Level {r.level}</Badge>
              <Badge variant="secondary">Soal {r.questionIndex + 1}</Badge>
              <GradeBadge grade={r.questionGrade} />
            </div>
            <p className="mt-2 line-clamp-3 rounded-lg bg-muted px-3 py-2 text-sm">{r.questionText}</p>
            {r.note && (
              <p className="mt-2 flex items-start gap-1.5 text-sm italic text-muted-foreground">
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" />“{r.note}”
              </p>
            )}
            {r.status !== "pending" && r.decidedAt && (
              <p className="mt-2 text-xs text-muted-foreground">
                Diputuskan {decider ? `oleh ${decider.fullName}` : ""} · {formatDateTime(r.decidedAt)}
              </p>
            )}
          </div>
        </div>
        {r.status === "pending" && (onApprove || onReject) && (
          <div className="flex gap-2 sm:flex-col">
            <Button variant="success" className="flex-1" onClick={onApprove}>
              <Check /> Setujui
            </Button>
            <Button variant="outline" className="flex-1" onClick={onReject}>
              <X /> Tolak
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
