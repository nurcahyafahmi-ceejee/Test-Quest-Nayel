/**
 * Mengubah input user menjadi kandidat nilai numerik.
 * Mendukung: bilangan bulat, desimal (titik/koma), pemisah ribuan, pecahan "a/b", awalan "$".
 */
export function parseCandidates(input: string): number[] {
  const s = String(input).trim().replace(/\s+/g, "").replace(/^\$/, "").replace(/−/g, "-");
  if (!s) return [];

  const one = (x: string): number[] => {
    const out: number[] = [];
    if (/^-?\d+$/.test(x)) out.push(+x);
    else if (x.includes(",") && x.includes(".")) {
      const last = Math.max(x.lastIndexOf(","), x.lastIndexOf("."));
      const dec = x[last];
      const th = dec === "," ? "." : ",";
      const y = x.split(th).join("").replace(dec, ".");
      if (!isNaN(+y)) out.push(+y);
    } else if (x.includes(",")) {
      if (/^-?\d+,\d+$/.test(x)) out.push(+x.replace(",", "."));
      const y2 = x.split(",").join("");
      if (!isNaN(+y2)) out.push(+y2);
    } else if (x.includes(".")) {
      if (!isNaN(+x)) out.push(+x);
      if (/^-?\d{1,3}(\.\d{3})+$/.test(x)) out.push(+x.split(".").join(""));
    }
    return out;
  };

  if (s.includes("/")) {
    const [a, b] = s.split("/");
    const out: number[] = [];
    one(a).forEach((x) => one(b).forEach((y) => y && out.push(x / y)));
    return out;
  }
  return one(s);
}

export const isValidAnswerInput = (input: string) => parseCandidates(input).length > 0;

export function isCorrectAnswer(input: string, answer: number): boolean {
  return parseCandidates(input).some((v) => Math.abs(v - answer) < 1e-9);
}
