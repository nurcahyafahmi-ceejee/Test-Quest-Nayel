import { GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function GradeBadge({ grade, className }: { grade: number; className?: string }) {
  return (
    <Badge variant="warning" className={className}>
      <GraduationCap className="h-3 w-3" /> Kelas {grade}
    </Badge>
  );
}
