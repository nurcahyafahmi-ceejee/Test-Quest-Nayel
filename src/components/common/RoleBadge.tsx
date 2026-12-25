import { ShieldCheck, User } from "lucide-react";
import type { UserRole } from "@/types";
import { Badge } from "@/components/ui/badge";

export function RoleBadge({ role }: { role: UserRole }) {
  return role === "superadmin" ? (
    <Badge className="bg-violet-100 text-violet-800 hover:bg-violet-100" variant="secondary">
      <ShieldCheck className="h-3 w-3" /> Superadmin
    </Badge>
  ) : (
    <Badge variant="secondary">
      <User className="h-3 w-3" /> User
    </Badge>
  );
}
