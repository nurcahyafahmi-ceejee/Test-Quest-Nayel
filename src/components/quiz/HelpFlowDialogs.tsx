import { useState } from "react";
import { Clock, Lightbulb, Lock, ShieldCheck, XCircle } from "lucide-react";
import type { HelpRequest } from "@/types";
import { APP_CONFIG } from "@/config/app";
import { timeAgo } from "@/lib/format";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export type HelpDialogState =
  | { kind: "none" }
  | { kind: "confirm"; remaining: number }
  | { kind: "request"; isSuperadmin: boolean; rejected?: HelpRequest }
  | { kind: "pending"; request: HelpRequest };

interface Props {
  state: HelpDialogState;
  onClose: () => void;
  onConfirmUse: () => void;
  onSendRequest: (note: string) => void;
  onGoNext: () => void;
}

export function HelpFlowDialogs({ state, onClose, onConfirmUse, onSendRequest, onGoNext }: Props) {
  const [note, setNote] = useState("");
  const limit = APP_CONFIG.helpLimitPerLevel;
  const open = state.kind !== "none";

  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        {state.kind === "confirm" && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" /> Gunakan bantuan untuk soal ini?
              </AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3 text-sm text-foreground">
                  <p>
                    Bantuan berisi <b>langkah, kisi-kisi, logika berpikir, rumus,</b> dan <b>visualisasi</b> — tetapi <b>tidak</b>{" "}
                    memberi tahu jawabannya.
                  </p>
                  <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
                    Sisa bantuan di level ini:{" "}
                    <b>
                      {state.remaining} dari {limit}
                    </b>
                    . Setelah dipakai menjadi <b>{state.remaining - 1}</b>.
                    {state.remaining - 1 === 0 && " Bantuan berikutnya perlu persetujuan superadmin."}
                  </div>
                  <p className="text-muted-foreground">Bantuan yang sudah dibuka bisa dilihat lagi tanpa mengurangi kuota.</p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Nanti dulu</AlertDialogCancel>
              <AlertDialogAction className="bg-warning text-warning-foreground hover:bg-warning/90" onClick={onConfirmUse}>
                Ya, buka bantuan
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}

        {state.kind === "request" && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                {state.isSuperadmin ? (
                  <ShieldCheck className="h-5 w-5 text-violet-600" />
                ) : (
                  <Lock className="h-5 w-5 text-primary" />
                )}
                Kuota bantuan level ini habis
              </AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3 text-sm text-foreground">
                  <p>
                    Kamu sudah memakai <b>{limit} bantuan</b> di level ini.
                  </p>
                  {state.rejected && (
                    <div className="flex gap-2 rounded-xl bg-red-50 p-3 text-red-800">
                      <XCircle className="h-4 w-4 shrink-0" /> Permintaan sebelumnya untuk soal ini ditolak (
                      {timeAgo(state.rejected.decidedAt ?? state.rejected.createdAt)}). Kamu boleh mengirim ulang.
                    </div>
                  )}
                  {state.isSuperadmin ? (
                    <div className="rounded-xl bg-violet-50 p-3 text-violet-900">
                      Sebagai <b>superadmin</b>, kamu bisa membuka bantuan ini langsung. Tindakan ini tetap tercatat di riwayat
                      approval.
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-900">
                        Permintaan akan dikirim ke <b>superadmin</b>. Setelah disetujui, bantuan langsung terbuka dan kamu akan
                        mendapat notifikasi.
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="note">Pesan untuk superadmin (opsional)</Label>
                        <Textarea
                          id="note"
                          maxLength={200}
                          placeholder="contoh: Aku bingung cara mulainya"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  onSendRequest(note);
                  setNote("");
                }}
              >
                {state.isSuperadmin ? "Buka bantuan" : "Kirim ke superadmin"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}

        {state.kind === "pending" && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" /> Menunggu persetujuan superadmin
              </AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3 text-sm text-foreground">
                  <p>
                    Permintaan bantuan untuk soal nomor <b>{state.request.questionIndex + 1}</b> sudah dikirim{" "}
                    {timeAgo(state.request.createdAt)}.
                  </p>
                  <p className="text-muted-foreground">
                    Begitu disetujui, kamu akan mendapat notifikasi dan bantuan bisa langsung dibuka. Sambil menunggu, kerjakan
                    soal lain dulu ya.
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Tutup</AlertDialogCancel>
              <Button onClick={onGoNext}>Kerjakan soal lain</Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
