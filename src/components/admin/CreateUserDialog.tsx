import { useState } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { Grade, UserRole } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { userService } from "@/services";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, GradeSelect, RoleSelect } from "./UserFormFields";

export function CreateUserDialog() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState<Grade>(3);
  const [role, setRole] = useState<UserRole>("user");
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setFullName("");
    setUsername("");
    setPassword("");
    setGrade(3);
    setRole("user");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return toast.error("Nama lengkap wajib diisi.");
    setSaving(true);
    try {
      const u = await userService.create(user!, { fullName, username, password, grade, role });
      toast.success(`User ${u.fullName} berhasil dibuat`, { description: `Login: ${u.username}` });
      reset();
      setOpen(false);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus /> Buat user
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Buat user baru</DialogTitle>
          <DialogDescription>Akun baru langsung aktif dan bisa login.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nama lengkap" htmlFor="cu-name">
            <Input id="cu-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="contoh: Aira Putri" />
          </Field>
          <Field label="Username" htmlFor="cu-username" hint="3–20 karakter: huruf kecil, angka, titik, garis bawah.">
            <Input
              id="cu-username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="aira"
              autoCapitalize="off"
            />
          </Field>
          <Field label="Password awal" htmlFor="cu-pass" hint="Minimal 6 karakter. Minta user menggantinya nanti.">
            <Input id="cu-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kelas" htmlFor="cu-grade">
              <GradeSelect id="cu-grade" value={grade} onChange={setGrade} />
            </Field>
            <Field label="Peran" htmlFor="cu-role">
              <RoleSelect id="cu-role" value={role} onChange={setRole} />
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
