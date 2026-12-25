import type { AppUser } from "@/types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({ user, className }: { user: Pick<AppUser, "fullName" | "avatarColor">; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black text-white",
        className,
      )}
      style={{ backgroundColor: user.avatarColor }}
      aria-hidden
    >
      {initials(user.fullName)}
    </span>
  );
}
