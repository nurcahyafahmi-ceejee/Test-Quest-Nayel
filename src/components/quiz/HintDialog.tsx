import { useState } from "react";
import { BookOpenCheck, Brain, Compass, Footprints, Image, Languages, Lightbulb, Sigma } from "lucide-react";
import type { Question } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { HtmlContent } from "@/components/common/HtmlContent";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  question: Question;
  isEnglish: boolean;
  onTranslate: () => void;
}

const TAB_DEFS = [
  { key: "steps", label: "Langkah", icon: Footprints },
  { key: "key", label: "Kisi-kisi", icon: Compass },
  { key: "logic", label: "Logika berpikir", icon: Brain },
  { key: "formula", label: "Rumus", icon: Sigma },
  { key: "visual", label: "Visualisasi", icon: Image },
] as const;

/** Bantuan: cara, kisi-kisi, logika, rumus, visual — TANPA jawaban. */
export function HintDialog({ open, onOpenChange, question, isEnglish, onTranslate }: Props) {
  const h = question.hint;
  const tabs = TAB_DEFS.filter((t) => {
    const v = h[t.key];
    return Array.isArray(v) ? v.length > 0 : !!v;
  });
  const [tab, setTab] = useState<string>("steps");
  const active = tabs.some((t) => t.key === tab) ? tab : tabs[0]?.key;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" /> Bantuan · Soal {question.no}
          </DialogTitle>
          <DialogDescription>Bantuan ini menunjukkan cara berpikir, bukan jawabannya.</DialogDescription>
        </DialogHeader>
        <div className="max-h-24 overflow-auto rounded-xl bg-muted px-3 py-2 text-sm">
          <HtmlContent html={question.q.replace(/class="eqs"/g, 'class="inline"')} />
        </div>
        <Tabs value={active} onValueChange={setTab}>
          <TabsList>
            {tabs.map((t) => (
              <TabsTrigger key={t.key} value={t.key}>
                <t.icon className="h-4 w-4" /> {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="min-h-[160px] pt-1">
            <TabsContent value="steps">
              <ol className="list-decimal space-y-2 pl-5 text-base">
                {h.steps.map((s, i) => (
                  <li key={i}>
                    <HtmlContent html={s} className="inline" />
                  </li>
                ))}
              </ol>
            </TabsContent>
            {h.key && (
              <TabsContent value="key">
                <div className="flex gap-3 rounded-xl bg-indigo-50 p-4 text-base">
                  <BookOpenCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <HtmlContent html={h.key} />
                </div>
              </TabsContent>
            )}
            {h.logic && (
              <TabsContent value="logic">
                <HtmlContent html={h.logic} className="text-base leading-relaxed" />
              </TabsContent>
            )}
            {h.formula && (
              <TabsContent value="formula">
                <HtmlContent
                  html={h.formula}
                  className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4 font-serif text-lg leading-loose"
                />
              </TabsContent>
            )}
            {h.visual && (
              <TabsContent value="visual">
                <HtmlContent html={h.visual} className="viz-box overflow-x-auto rounded-xl bg-slate-50 p-3" />
              </TabsContent>
            )}
          </div>
        </Tabs>
        <DialogFooter>
          {isEnglish && (
            <Button variant="outline" onClick={onTranslate}>
              <Languages /> Translate kata
            </Button>
          )}
          <Button onClick={() => onOpenChange(false)}>Saya coba kerjakan ✏️</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
