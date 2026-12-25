import { useState } from "react";
import { Globe, Languages, Loader2, BookMarked } from "lucide-react";
import { translateWord, validateSingleWord, type TranslateResult } from "@/lib/translate";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/** Translate English → Indonesia, MAKSIMAL 1 KATA. */
export function TranslateDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslateResult | null | "notfound">(null);

  const submit = async () => {
    const err = validateSingleWord(value);
    setError(err);
    if (err) return;
    setLoading(true);
    const r = await translateWord(value);
    setResult(r ?? "notfound");
    setLoading(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) {
          setValue("");
          setResult(null);
          setError(null);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Languages className="h-5 w-5 text-sky-600" /> Terjemahkan kata
          </DialogTitle>
          <DialogDescription>English → Indonesia. Ketik satu kata saja dari soal yang belum kamu pahami.</DialogDescription>
        </DialogHeader>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Input
            autoFocus
            value={value}
            maxLength={30}
            autoCapitalize="off"
            autoComplete="off"
            placeholder="contoh: remainder"
            onChange={(e) => {
              setValue(e.target.value);
              setError(/\s/.test(e.target.value.trim()) ? "Hanya boleh 1 kata (tanpa spasi)." : null);
            }}
          />
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : "Terjemahkan"}
          </Button>
        </form>
        {error && <p className="-mt-2 text-sm font-bold text-destructive">⚠️ {error}</p>}
        {result === "notfound" && (
          <div className="rounded-xl border-2 border-sky-200 bg-sky-50 p-4">
            <p className="font-extrabold">Kata tidak ditemukan.</p>
            <p className="text-sm text-muted-foreground">Periksa ejaannya atau sambungkan internet untuk terjemahan online.</p>
          </div>
        )}
        {result && result !== "notfound" && (
          <div className="rounded-xl border-2 border-sky-200 bg-sky-50 p-4">
            <p className="text-sm font-bold text-muted-foreground">
              {result.word}
              {result.baseForm !== result.word.toLowerCase() && ` (bentuk dasar: ${result.baseForm})`}
            </p>
            <p className="text-2xl font-black text-sky-900">{result.translation}</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-bold text-muted-foreground">
              {result.source === "offline" ? <BookMarked className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
              {result.source === "offline" ? "Kamus offline" : "Terjemahan online (MyMemory)"}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
