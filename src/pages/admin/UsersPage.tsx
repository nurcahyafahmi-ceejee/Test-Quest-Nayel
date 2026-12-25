import { useState } from "react";
import { Pencil, Search } from "lucide-react";
import type { AppUser } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveQuery } from "@/hooks/use-live-query";
import { progressService, userService } from "@/services";
import { formatDateTime } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { UserAvatar } from "@/components/common/UserAvatar";
import { RoleBadge } from "@/components/common/RoleBadge";
import { CreateUserDialog } from "@/components/admin/CreateUserDialog";
import { EditUserDialog } from "@/components/admin/EditUserDialog";

export default function UsersPage() {
  const { user: me } = useAuth();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AppUser | null>(null);
  const { data } = useLiveQuery(async () => {
    const users = await userService.list();
    const stats = await Promise.all(
      users.map(async (u) => {
        const lv = await progressService.listByUser(u.id);
        return {
          id: u.id,
          completed: lv.filter((l) => l.completedAt).length,
          answered: lv.reduce((s, l) => s + Object.keys(l.answers).length, 0),
        };
      }),
    );
    return { users, stats };
  }, []);
  if (!data) return <FullPageLoader />;

  const q = query.trim().toLowerCase();
  const rows = data.users.filter((u) => !q || u.fullName.toLowerCase().includes(q) || u.username.includes(q));
  const stat = (id: string) => data.stats.find((s) => s.id === id)!;
  const status = (u: AppUser) =>
    u.isActive ? <Badge variant="success">Aktif</Badge> : <Badge variant="secondary">Nonaktif</Badge>;

  return (
    <>
      <PageHeader
        title="Kelola user"
        description="Buat akun, atur kelas dan peran, atau nonaktifkan akses."
        actions={<CreateUserDialog />}
      />
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Cari nama atau username" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {/* Desktop */}
      <Card className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Peran</TableHead>
              <TableHead>Kelas</TableHead>
              <TableHead>Progres</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Dibuat</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <UserAvatar user={u} />
                    <div>
                      <p className="font-extrabold">
                        {u.fullName} {u.id === me?.id && <span className="text-xs text-muted-foreground">(kamu)</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">@{u.username}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <RoleBadge role={u.role} />
                </TableCell>
                <TableCell className="font-bold">Kelas {u.grade}</TableCell>
                <TableCell className="text-sm">
                  {stat(u.id).completed} level · {stat(u.id).answered.toLocaleString("id-ID")} soal
                </TableCell>
                <TableCell>{status(u)}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{formatDateTime(u.createdAt)}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => setEditing(u)} aria-label={`Edit ${u.fullName}`}>
                    <Pencil />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Mobile */}
      <div className="space-y-3 md:hidden">
        {rows.map((u) => (
          <Card key={u.id} className="flex items-center gap-3 p-4">
            <UserAvatar user={u} className="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-extrabold">{u.fullName}</p>
              <p className="text-xs text-muted-foreground">
                @{u.username} · Kelas {u.grade} · {stat(u.id).completed} level
              </p>
              <div className="mt-1.5 flex gap-1.5">
                <RoleBadge role={u.role} />
                {status(u)}
              </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => setEditing(u)} aria-label={`Edit ${u.fullName}`}>
              <Pencil />
            </Button>
          </Card>
        ))}
      </div>

      <EditUserDialog target={editing} onOpenChange={(v) => !v && setEditing(null)} />
    </>
  );
}
