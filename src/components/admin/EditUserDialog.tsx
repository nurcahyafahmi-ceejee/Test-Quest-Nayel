import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { AppUser, Grade, UserRole } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { userService } from "@/services";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Field, GradeSelect, RoleSelect } from "./UserFormFields";

interface Props {
  target: AppUser | null;
  onOpenChange: (v: boolean) => void;
}

export function EditUserDialog({ target, onOpenChange }: Props) {
  const { user } = useAuth();
  const [fullName, setFullName] = useState("");
  const [grade, setGrade] = useState<Grade>(1);
  const [role, setRole] = useState<UserRole>("user");
  const [newPass, setNewPass] = useState("");
  const isSelf = target?.id === user?.id;

  useEffect(() => {
    if (target) {
      setFullName(target.fullName);
      setGrade(target.grade);
      setRole(target.role);
      setNewPass("");
    }
  }, [target]);

  const save = async () => {
    try {
      await userService.update(user!, target!.id, { fullName: fullName.trim(), grade, role });
      if (newPass) await userService.resetPassword(user!, target!.id, newPass);
      toast.success("Perubahan disimpan", {
        description: grade !== target!.grade ? "Kelas baru berlaku untuk level yang belum dimulai." : undefined,
      });
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const toggleActive = async () => {
    try {
      await userService.update(user!, target!.id, { isActive: !target!.isActive });
      toast.success(target!.isActive ? "User dinonaktifkan" : "User diaktifkan kembali");
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <Dialog open={!!target} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit user</DialogTitle>
          <DialogDescription>@{target?.username}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Nama lengkap" htmlFor="eu-name">
            <Input id="eu-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kelas" htmlFor="eu-grade">
              <GradeSelect id="eu-grade" value={grade} onChange={setGrade} />
            </Field>
            <Field label="Peran" htmlFor="eu-role">
              <RoleSelect id="eu-role" value={role} onChange={setRole} disabled={isSelf} />
            </Field>
          </div>
          <Field label="Reset password (opsional)" htmlFor="eu-pass" hint="Kosongkan jika tidak diganti.">
            <Input id="eu-pass" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
          </Field>
          <Separator />
          {!isSelf && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-3">
              <div>
                <p className="text-sm font-extrabold">{target?.isActive ? "Nonaktifkan akun" : "Aktifkan akun"}</p>
                <p className="text-xs text-muted-foreground">
                  {target?.isActive ? "User tidak bisa login, progres tetap tersimpan." : "User bisa login kembali."}
                </p>
              </div>
              <Button variant={target?.isActive ? "destructive" : "success"} size="sm" onClick={toggleActive}>
                {target?.isActive ? "Nonaktifkan" : "Aktifkan"}
              </Button>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={save}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
