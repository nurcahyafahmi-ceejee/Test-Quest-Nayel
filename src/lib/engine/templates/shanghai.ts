import type { QuestionTemplate } from "@/types";
import { tt, F, E, fr, H, NAMA_ID, NAME_EN, two, gcd, lcm, isPrime } from "../helpers";
import {
  COL,
  barModel,
  numberLine,
  rectSvg,
  lShapeSvg,
  gridShape,
  trapGrid,
  fracBar,
  dotsSquare,
  polySvg,
  partWhole,
  placeChart,
  flowChips,
  travelSvg,
  treesSvg,
  emojiGroups,
} from "../visuals";

export const shanghaiTemplates: QuestionTemplate[] = [
  {
    id: "bonds",
    grades: [1, 2],
    topic: "Number bonds & missing numbers",
    gen(r, d, g) {
      const t = tt(d);
      const W = g === 1 ? r.int(11, 20 + t * 20) : r.int(30, 60 + t * 40),
        p = r.int(3, W - 3),
        q = W - p;
      const f = r.int(0, 3);
      let s, a;
      if (f === 0) {
        s = `___ + ${p} = ${W}`;
        a = q;
      } else if (f === 1) {
        s = `${p} + ___ = ${W}`;
        a = q;
      } else if (f === 2) {
        s = `${W} − ___ = ${p}`;
        a = q;
      } else {
        s = `___ − ${p} = ${q}`;
        a = W;
      }
      return {
        q: `Find the missing number:<br><div class="eqs">${s}</div>`,
        a,
        hint: H(
          [
            "Find which number is the WHOLE and which numbers are the PARTS.",
            "Whole = part + part.",
            "If you know the whole and one part, the other part = whole − part.",
          ],
          "Part–whole relationship (number bonds).",
          "Addition and subtraction are a family: 3 + 5 = 8, 5 + 3 = 8, 8 − 3 = 5, 8 − 5 = 3. Use the family to find the missing number.",
          "whole = part + part<br>part = whole − part",
          partWhole(f === 3 ? "?" : W, f === 3 ? p : "?", f === 3 ? q : f === 2 ? p : p),
        ),
      };
    },
  },

  {
    id: "place",
    grades: [1, 4],
    topic: "Place value (regrouping)",
    gen(r, d, g) {
      const t = tt(d);
      let q, a, heads, vals;
      if (g === 1) {
        const te = r.int(2, 7),
          on = r.int(10, 19);
        q = `${te} tens and ${on} ones make ___`;
        a = te * 10 + on;
        heads = ["Tens", "Ones"];
        vals = [te, on];
      } else if (g === 2) {
        const h = r.int(1, 6),
          te = r.int(10, 19),
          on = r.int(0, 15);
        q = `${h} hundreds, ${te} tens and ${on} ones make ___`;
        a = h * 100 + te * 10 + on;
        heads = ["Hundreds", "Tens", "Ones"];
        vals = [h, te, on];
      } else if (g === 3) {
        const th = r.int(1, 8),
          h = r.int(10, 19),
          te = r.int(0, 25),
          on = r.int(0, 9);
        q = `${th} thousands, ${h} hundreds, ${te} tens and ${on} ones make ___`;
        a = th * 1000 + h * 100 + te * 10 + on;
        heads = ["Thousands", "Hundreds", "Tens", "Ones"];
        vals = [th, h, te, on];
      } else {
        const tth = r.int(1, 9),
          th = r.int(10, 25),
          h = r.int(0, 30),
          on = r.int(0, 9);
        q = `${tth} ten thousands, ${th} thousands, ${h} hundreds and ${on} ones make ___`;
        a = tth * 10000 + th * 1000 + h * 100 + on;
        heads = ["Ten thousands", "Thousands", "Hundreds", "Tens", "Ones"];
        vals = [tth, th, h, 0, on];
      }
      return {
        q: `Complete:<br><div class="eqs" style="font-size:19px">${q}</div><br><span class="mute">Write the answer as a number.</span>`,
        a,
        hint: H(
          [
            "Put each amount into the place value chart.",
            "Any column with 10 or more must be REGROUPED: 10 in one column = 1 in the column to its left.",
            "Regroup from right to left, then read the number.",
          ],
          "Place value with regrouping (exchange).",
          "10 ones = 1 ten, 10 tens = 1 hundred, 10 hundreds = 1 thousand. Exchanging does not change the value — just like swapping ten 1-coins for one 10-coin.",
          "e.g. 14 tens = 1 hundred + 4 tens",
          placeChart(heads, vals),
        ),
      };
    },
  },

  {
    id: "same",
    grades: [1, 3],
    topic: "Same difference / same sum",
    gen(r, d, g) {
      const t = tt(d);
      const a = r.int(20 + g * 10, 50 + g * 40 + t * 200),
        b = r.int(9, Math.min(a - 5, 30 + g * 20 + t * 100)),
        k = r.int(1, 9 + t * 20);
      const sub = r.chance(0.6);
      if (sub)
        return {
          q: `Fill in the blank so the two sides are equal:<br><div class="eqs">${a} − ${b} = ${a + k} − ___</div>`,
          a: b + k,
          hint: H(
            [
              "Compare the first numbers on both sides. How much bigger is the right one?",
              "To keep the DIFFERENCE the same, the second number must change by the same amount, in the same direction.",
              "You do not need to calculate the subtraction!",
            ],
            "Same difference (constant difference).",
            "On a number line, the distance between two numbers stays the same if you slide BOTH numbers the same amount.",
            "a − b = (a + k) − (b + k)",
            numberLine({ n: 9, labels: { 1: "b", 5: "a" }, jumps: [[1, 5, "difference"]] }),
          ),
        };
      const k2 = Math.min(k, b - 1);
      return {
        q: `Fill in the blank so the two sides are equal:<br><div class="eqs">${a} + ${b} = ${a + k2} + ___</div>`,
        a: b - k2,
        hint: H(
          [
            "Compare the first numbers on both sides. How much bigger is the right one?",
            "To keep the SUM the same, if one part gets bigger, the other part must get smaller by the same amount.",
            "You do not need to calculate the addition!",
          ],
          "Same sum (compensation).",
          "Moving some from one pile to another does not change the total.",
          "a + b = (a + k) + (b − k)",
        ),
      };
    },
  },

  {
    id: "comp",
    grades: [2, 4],
    topic: "Mental strategies",
    gen(r, d, g) {
      const t = tt(d);
      let q, a, f, l;
      if (g === 2) {
        const n = r.int(20, 80 + t * 100),
          c = r.pick([9, 19, 29, 39, 99]);
        q = `${n} + ${c}`;
        a = n + c;
        f = `${c} = ${c + 1} − 1`;
        l = `Add ${c + 1} (easy!), then take away 1.`;
      } else if (g === 3) {
        if (r.chance(0.5)) {
          const n = r.int(12, 40 + t * 60);
          q = `${n} × 9`;
          a = n * 9;
          f = "× 9 = × 10 − × 1";
          l = "Multiply by 10, then subtract one group.";
        } else {
          const n = r.int(3, 20 + t * 30);
          q = `25 × ${n} × 4`;
          a = 100 * n;
          f = "25 × 4 = 100";
          l = "Change the order: multiply the friendly pair first.";
        }
      } else {
        const o = r.int(0, 2);
        if (o === 0) {
          const n = r.int(12, 60 + t * 80);
          q = `${n} × 99`;
          a = n * 99;
          f = "× 99 = × 100 − × 1";
          l = "Multiply by 100, then subtract one group.";
        } else if (o === 1) {
          const n = r.int(3, 30 + t * 40);
          q = `125 × ${n} × 8`;
          a = 1000 * n;
          f = "125 × 8 = 1000";
          l = "Change the order: multiply the friendly pair first.";
        } else {
          const n = r.int(11, 60 + t * 50);
          q = `${n} × 101`;
          a = n * 101;
          f = "× 101 = × 100 + × 1";
          l = "Multiply by 100, then add one more group.";
        }
      }
      return {
        q: `Calculate mentally (use a clever strategy):<br><div class="eqs">${q} = ___</div>`,
        a,
        hint: H(
          [
            "Look for a number close to a “friendly” number (10, 100, 1000).",
            "Use the friendly number first — it is easier.",
            "Then adjust (add or subtract) to correct the result.",
          ],
          "Mental calculation: compensation & friendly numbers.",
          l,
          f,
        ),
      };
    },
  },

  {
    id: "divrem",
    grades: [3, 4],
    topic: "Division with remainder",
    gen(r, d, g) {
      const t = tt(d);
      const k = r.int(3, 9 + (g - 3) * 4),
        qq = r.int(6, 15 + t * 60 + (g - 3) * 40),
        rr = r.int(1, k - 1);
      const v = r.int(0, 2);
      if (v === 0)
        return {
          q: `A number divided by ${k} gives ${qq} remainder ${rr}. What is the number?`,
          a: k * qq + rr,
          hint: H(
            [
              "Division with remainder: the number = equal groups + what is left over.",
              `There are ${qq} groups of ${k}, plus ${rr} left over.`,
              "Multiply, then add the remainder.",
            ],
            "Dividend, divisor, quotient and remainder.",
            "Think of sharing sweets into bags of " +
              k +
              ". You filled " +
              qq +
              " bags and had " +
              rr +
              " sweets left.",
            "Dividend = Divisor × Quotient + Remainder",
          ),
        };
      if (v === 1)
        return {
          q: `${k * qq + rr} children line up in rows of ${k}. How many children are in the last row that is NOT full?`,
          a: rr,
          unit: "children",
          hint: H(
            [
              "Find how many FULL rows can be made.",
              "Multiply to see how many children are in the full rows.",
              "The children left are in the last row.",
            ],
            "Interpreting the remainder.",
            "The remainder is what is left after making as many equal groups as possible.",
            "Remainder = Total − Divisor × Quotient",
          ),
        };
      const tot = k * qq + rr;
      return {
        q: `${tot} eggs are packed into boxes. Each box holds ${k} eggs. What is the smallest number of boxes needed to pack ALL the eggs?`,
        a: qq + 1,
        unit: "boxes",
        hint: H(
          [
            "Divide to find how many boxes can be filled completely.",
            "Are there eggs left over?",
            "Left-over eggs still need a box!",
          ],
          "Interpreting the remainder (rounding up).",
          "In real life, a remainder sometimes means we need ONE MORE group.",
          "Boxes = Quotient (+1 if there is a remainder)",
        ),
      };
    },
  },

  {
    id: "fracof",
    grades: [3, 5],
    topic: "Fraction of an amount",
    gen(r, d, g) {
      const t = tt(d);
      const n = r.pick(g === 3 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 10]),
        k = r.int(1, n - 1),
        u = r.int(2, 6 + g * 2 + t * 15);
      const rev = g >= 4 && r.chance(0.5);
      if (rev)
        return {
          q: `${fr(k, n)} of a number is ${k * u}. What is the number?`,
          a: n * u,
          hint: H(
            [
              `The whole is cut into ${n} equal parts. ${k} part(s) = ${k * u}.`,
              "Find the value of ONE part.",
              `The whole has ${n} parts.`,
            ],
            "Finding the whole from a fraction.",
            "Draw a bar, cut it into equal parts, shade the known parts. One part is the key.",
            "1 part = known amount ÷ number of shaded parts<br>whole = 1 part × number of parts",
            fracBar(n, k, "whole = ?", "" + k * u),
          ),
        };
      return {
        q: `Find ${fr(k, n)} of ${n * u}.`,
        a: k * u,
        hint: H(
          [
            `Divide ${n * u} into ${n} equal parts.`,
            `Take ${k} of those parts.`,
            "Check: the answer must be smaller than the whole.",
          ],
          "Fraction of a quantity.",
          "The denominator tells you how many equal parts; the numerator tells you how many parts to take.",
          "k/n of A = (A ÷ n) × k",
          fracBar(n, k, "" + n * u, "?"),
        ),
      };
    },
  },

  {
    id: "fact",
    grades: [3, 5],
    topic: "Using known facts",
    gen(r, d, g) {
      const t = tt(d);
      const a = r.int(12, 40 + t * 40),
        b = r.int(11, 30 + t * 30),
        P = a * b;
      const v = r.int(0, 3);
      let q, ans, l;
      if (v === 0) {
        q = `${a * 10} × ${b}`;
        ans = P * 10;
        l = "One factor is 10 times bigger, so the product is 10 times bigger.";
      } else if (v === 1) {
        q = `${a * 2} × ${b}`;
        ans = P * 2;
        l = "One factor is doubled, so the product is doubled.";
      } else if (v === 2) {
        q = `${P} ÷ ${b}`;
        ans = a;
        l = "Multiplication and division are inverse operations.";
      } else {
        q = `${a} × ${b + 1}`;
        ans = P + a;
        l = "One more group of the first number.";
      }
      return {
        q: `Given that <b>${a} × ${b} = ${E(P)}</b>, find:<br><div class="eqs">${q} = ___</div><br><span class="mute">Try not to multiply from scratch!</span>`,
        a: ans,
        hint: H(
          [
            "Compare the new question with the fact you are given.",
            "What changed? (×10, ×2, one more group, or the inverse?)",
            "Apply the same change to the known answer.",
          ],
          "Deriving new facts from known facts (variation).",
          l,
          "If a × b = P then (10a) × b = 10P,  (2a) × b = 2P,<br>P ÷ b = a,  a × (b + 1) = P + a",
        ),
      };
    },
  },

  {
    id: "order",
    grades: [4, 6],
    topic: "Order of operations",
    gen(r, d, g) {
      const t = tt(d);
      const v = r.int(0, 3);
      let s, a;
      if (v === 0) {
        const x = r.int(10, 60),
          b = r.int(2, 9),
          c = r.int(5, 20),
          dd = r.int(1, c - 1);
        s = `${x} + ${b} × (${c} − ${dd})`;
        a = x + b * (c - dd);
      } else if (v === 1) {
        const x = r.int(2, 12),
          b = r.int(2, 12),
          c = r.int(2, 9),
          e = r.int(2, 9),
          q = r.int(2, 12);
        s = `(${x} + ${b}) × ${c} − ${e * q} ÷ ${e}`;
        a = (x + b) * c - q;
        if (a < 0) {
          s = `(${x} + ${b}) × ${c} + ${e * q} ÷ ${e}`;
          a = (x + b) * c + q;
        }
      } else if (v === 2) {
        const x = r.int(50, 200 + t * 300),
          b = r.int(2, 9),
          c = r.int(2, 9),
          e = r.int(2, 6);
        s = `${x} − ${b * c * e} ÷ ${b} ÷ ${e} + ${c}`;
        a = x - c + c;
      } else {
        const b = r.int(3, 9),
          c = r.int(2, 8),
          e = r.int(2, 5);
        const inner = b * c;
        s = `${b * e} × ${c} ÷ ${e} − ${(inner % 10) + 1} × 2`;
        a = b * c - ((inner % 10) + 1) * 2;
        if (a < 0) {
          s = `${b * e} × ${c} ÷ ${e} + ${(inner % 10) + 1} × 2`;
          a = b * c + ((inner % 10) + 1) * 2;
        }
      }
      return {
        q: `Calculate:<br><div class="eqs">${s} = ___</div>`,
        a,
        hint: H(
          [
            "Work out anything inside BRACKETS first.",
            "Next do × and ÷, from LEFT to RIGHT.",
            "Finally do + and −, from LEFT to RIGHT.",
          ],
          "Order of operations.",
          "Rules for order are like traffic rules — everyone must follow the same order so that everyone gets the same answer.",
          "( ) → × ÷ (left to right) → + − (left to right)",
        ),
      };
    },
  },

  {
    id: "lshape",
    grades: [4, 6],
    topic: "Composite shapes",
    gen(r, d, g) {
      const t = tt(d);
      const W = r.int(8, 12 + t * 20),
        Hh = r.int(7, 11 + t * 16),
        w = r.int(2, W - 3),
        h = r.int(2, Hh - 3);
      const per = g >= 5 && r.chance(0.4);
      return {
        q: `Look at the L-shaped figure (all corners are right angles). Find its ${per ? "<b>perimeter</b>" : "<b>area</b>"}.`,
        a: per ? 2 * (W + Hh) : W * Hh - w * h,
        unit: per ? "cm" : "cm²",
        pic: lShapeSvg(W, Hh, w, h, "cm"),
        hint: H(
          per
            ? [
                "Walk around the shape and add every side.",
                "Notice: the short steps on the inside can be “pushed out” to make a full rectangle.",
                "So the perimeter is the same as the perimeter of the big rectangle!",
              ]
            : [
                "Imagine the full big rectangle.",
                "Calculate the area of the big rectangle and of the missing corner.",
                "Area of the L-shape = big rectangle − missing corner. (You could also split it into 2 rectangles.)",
              ],
          per ? "Perimeter of a rectilinear shape." : "Area of a composite shape.",
          per
            ? "Pushing the inner sides out does not change their total length."
            : "There are always several ways to split a shape — choose the one with the easiest numbers.",
          per ? "P = 2 × (length + width)" : "Area of rectangle = length × width",
        ),
      };
    },
  },

  {
    id: "fracadd",
    grades: [5, 6],
    topic: "Adding & subtracting fractions",
    gen(r, d, g) {
      const t = tt(d);
      let b, dd;
      do {
        b = r.int(2, 6 + t * 6);
        dd = r.int(2, 6 + t * 6);
      } while (b === dd);
      const a = r.int(1, b - 1),
        c = r.int(1, dd - 1);
      let sub = r.chance(0.4);
      if (sub && a / b <= c / dd) sub = false;
      const num = sub ? a * dd - c * b : a * dd + c * b,
        den = b * dd,
        G = gcd(num, den);
      return {
        q: `Calculate and give the answer as a fraction in its <b>simplest form</b> (e.g. 7/4):<br><div class="eqs">${fr(a, b)} ${sub ? "−" : "+"} ${fr(c, dd)} = ___</div>`,
        a: num / den,
        ad: `${num / G}/${den / G}`,
        hint: H(
          [
            "You can only add or subtract fractions with the SAME denominator.",
            `Find a common denominator of ${b} and ${dd} (a common multiple).`,
            "Rename both fractions, add/subtract the numerators, then simplify.",
          ],
          "Adding and subtracting unlike fractions.",
          "You can’t add thirds and quarters directly — like adding apples and oranges. Cut them into the same size pieces first.",
          "a/b ± c/d = (a×d ± c×b) / (b×d)<br>Simplify: divide top and bottom by their HCF",
        ),
      };
    },
  },

  {
    id: "decimal",
    grades: [5, 6],
    topic: "Decimals",
    gen(r, d, g) {
      const t = tt(d);
      const v = r.int(0, 3);
      let s, a;
      const rnd = (x) => Math.round(x * 1000) / 1000;
      if (v === 0) {
        const x = r.int(11, 999) / 100,
          m = r.pick([10, 100, 1000]);
        s = `${x} × ${E(m)}`;
        a = rnd(x * m);
      } else if (v === 1) {
        const x = r.int(12, 999) / 10,
          m = r.pick([10, 100]);
        s = `${x} ÷ ${m}`;
        a = rnd(x / m);
      } else if (v === 2) {
        const x = r.int(11, 99) / 10,
          m = r.int(2, 9);
        s = `${x} × ${m}`;
        a = rnd(x * m);
      } else {
        const x = r.int(101, 999) / 100,
          y = r.int(11, 99) / 10;
        s = `${x} + ${y}`;
        a = rnd(x + y);
      }
      return {
        q: `Calculate:<br><div class="eqs">${s} = ___</div><br><span class="mute">Use a dot for decimals, e.g. 3.25</span>`,
        a,
        ad: String(a),
        hint: H(
          v < 2
            ? [
                "Multiplying by 10, 100, 1000 moves every digit 1, 2, 3 places to the LEFT (the number gets bigger).",
                "Dividing by 10, 100 moves every digit to the RIGHT (the number gets smaller).",
                "Use 0 as a place holder if needed.",
              ]
            : [
                "Line up the decimal points (for + and −).",
                "For ×, multiply as whole numbers first, then put the decimal point back.",
                "Estimate first to check your answer is sensible.",
              ],
          "Decimals and place value.",
          "The decimal point never moves — the digits move. Each place is 10 times the place on its right.",
          "× 10ⁿ → digits move n places left<br>÷ 10ⁿ → digits move n places right",
        ),
      };
    },
  },
];
