import { cn } from "@/lib/utils";

/**
 * Merender HTML/SVG yang DIBANGKITKAN ENGINE soal (bukan input pengguna),
 * sehingga aman dipakai dengan dangerouslySetInnerHTML.
 * Jangan gunakan komponen ini untuk teks yang diketik user.
 */
export function HtmlContent({ html, className }: { html: string; className?: string }) {
  return <div className={cn(className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
