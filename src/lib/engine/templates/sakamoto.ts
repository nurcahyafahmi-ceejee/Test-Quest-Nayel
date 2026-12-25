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

export const sakamotoTemplates: QuestionTemplate[] = [
  {
    id: "backward",
    grades: [1, 4],
    topic: "Working backwards",
    gen(r, d, g) {
      const t = tt(d);
      const [n, n2] = two(r, NAME_EN);
      const obj = r.pick(["stickers", "marbles", "cards", "sweets", "stamps"]);
      const k = 2 + (t > 0.3 ? 1 : 0) + (g >= 3 && t > 0.6 ? 1 : 0);
      let start = r.int(15 + g * 5, 30 + g * 20 + t * 50);
      if (g >= 3) start = start * 2;
      let cur = start;
      const parts = [],
        chips = ["?"];
      for (let i = 0; i < k; i++) {
        let op = r.pick(g >= 3 ? ["+", "-", "x2", "half"] : ["+", "-"]);
        if (op === "half" && cur % 2) op = "+";
        if (op === "-" && cur < 15) op = "+";
        if (op === "+") {
          const v = r.int(4, 10 + g * 5 + t * 20);
          cur += v;
          parts.push(r.pick([`received ${v} more from ${n2}`, `bought ${v} more`]));
          chips.push("+" + v);
        } else if (op === "-") {
          const v = r.int(3, Math.min(cur - 2, 8 + g * 5 + t * 20));
          cur -= v;
          parts.push(r.pick([`gave ${v} to ${n2}`, `lost ${v}`]));
          chips.push("−" + v);
        } else if (op === "x2") {
          cur *= 2;
          parts.push("got as many " + obj + " again from Grandma");
          chips.push("×2");
        } else {
          cur /= 2;
          parts.push(`gave half of them to a friend`);
          chips.push("÷2");
        }
      }
      chips.push(String(cur));
      return {
        q: `${n} had some ${obj}. ${n} ${parts.join(", then ")}. In the end, ${n} had ${cur} ${obj}. How many ${obj} did ${n} have at first?`,
        a: start,
        unit: obj,
        hint: H(
          [
            "Start from the END (what he has now).",
            "Undo each step in REVERSE order.",
            "Adding becomes subtracting, subtracting becomes adding; doubling becomes halving, halving becomes doubling.",
          ],
          "Working backwards (Sakamoto “reverse thinking”).",
          "Imagine rewinding a video: the last thing that happened is the first thing you undo.",
          "Reverse operations:  + ↔ −   ×2 ↔ ÷2",
          flowChips(chips),
        ),
      };
    },
  },

  {
    id: "compare",
    grades: [1, 2],
    topic: "Comparison",
    gen(r, d, g) {
      const t = tt(d);
      const [a, b, c] = two(r, NAME_EN);
      const obj = r.pick(["apples", "books", "shells", "balloons", "pencils"]);
      const B = r.int(15 + g * 5, 30 + g * 20 + t * 40),
        x = r.int(3, Math.min(B - 3, 8 + g * 5 + t * 10)),
        y = r.int(4, 9 + g * 5 + t * 15);
      const A = B - x,
        C = A + y;
      const all = t > 0.5 && r.chance(0.5);
      return {
        q: `${b} has ${B} ${obj}. ${a} has ${x} fewer ${obj} than ${b}. ${c} has ${y} more ${obj} than ${a}. ${all ? "How many " + obj + " do the three children have altogether?" : "How many " + obj + " does " + c + " have?"}`,
        a: all ? A + B + C : C,
        unit: obj,
        hint: H(
          [
            `Find ${a}'s amount first (compare with ${b}).`,
            `Then use ${a}'s amount to find ${c}'s.`,
            all ? "Finally add the three amounts." : "Check: does your answer make sense (more or fewer)?",
          ],
          "Comparison: “more than” and “fewer than”.",
          "“Fewer than” means take away from the other person’s amount. “More than” means add to it. Always ask: compared with WHO?",
          "fewer → subtract,  more → add",
          barModel([
            { name: b, parts: [{ u: 6, label: B }] },
            {
              name: a,
              parts: [
                { u: 4, label: "?" },
                { u: 2, label: "−" + x, c: "#fff", dash: true },
              ],
            },
            {
              name: c,
              parts: [
                { u: 4, label: "?" },
                { u: 2, label: "+" + y, c: COL.b },
              ],
            },
          ]),
        ),
      };
    },
  },

  {
    id: "sumdiff",
    grades: [2, 4],
    topic: "Sum and difference",
    gen(r, d, g) {
      const t = tt(d);
      const [a, b] = two(r, NAME_EN);
      const obj = r.pick(["marbles", "stickers", "coins", "cards"]);
      const s = r.int(10 + g * 5, 20 + g * 20 + t * 80),
        D = r.int(4, 10 + g * 4 + t * 20),
        S = 2 * s + D;
      const big = r.chance(0.5);
      return {
        q: `${a} and ${b} have ${S} ${obj} altogether. ${a} has ${D} more ${obj} than ${b}. How many ${obj} does ${big ? a : b} have?`,
        a: big ? s + D : s,
        unit: obj,
        hint: H(
          [
            `Draw two bars. ${a}'s bar is longer by ${D}.`,
            `Remove the extra ${D} from the total — now both bars are equal.`,
            "Split what is left into 2 equal parts, then answer the question.",
          ],
          "Sum and difference problem.",
          "If you take away the difference, you are left with two equal parts. Each part is the smaller amount.",
          "Smaller = (Sum − Difference) ÷ 2<br>Larger = Smaller + Difference",
          barModel(
            [
              {
                name: a,
                parts: [
                  { u: 4, label: "?" },
                  { u: 2, label: D, c: COL.b },
                ],
              },
              { name: b, parts: [{ u: 4, label: "?" }] },
            ],
            { side: S },
          ),
        ),
      };
    },
  },

  {
    id: "trees",
    grades: [2, 4],
    topic: "Tree planting (gaps)",
    gen(r, d, g) {
      const t = tt(d);
      const k = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]),
        gaps = r.int(6, 10 + g * 3 + t * 25),
        L = k * gaps;
      const kind = r.pick(g >= 3 ? ["line", "circle", "both"] : ["line", "line", "circle"]);
      let a, q;
      if (kind === "line") {
        a = gaps + 1;
        q = `Trees are planted along one side of a straight road ${L} m long. There is a tree every ${k} m, including one at the start and one at the end. How many trees are there?`;
      } else if (kind === "circle") {
        a = gaps;
        q = `Flowers are planted around a circular pond. The distance around the pond is ${L} m. A flower is planted every ${k} m. How many flowers are planted?`;
      } else {
        a = 2 * (gaps + 1);
        q = `Lamp posts are put up on BOTH sides of a straight road ${L} m long. On each side there is a post every ${k} m, including both ends. How many lamp posts are there altogether?`;
      }
      return {
        q,
        a,
        hint: H(
          [
            "First count the GAPS: length ÷ distance.",
            "Straight line with objects at both ends: objects = gaps + 1.",
            "Closed loop (circle): objects = gaps, because the end meets the start.",
          ],
          "Tree-planting problem (植木算 ueki-zan).",
          "Look at the picture: 3 gaps on a line need 4 trees. On a circle, the last gap ends at the first tree, so trees = gaps.",
          "gaps = length ÷ distance<br>line: trees = gaps + 1   circle: trees = gaps",
          treesSvg(3, true),
        ),
      };
    },
  },

  {
    id: "chick",
    grades: [3, 6],
    topic: "Assumption method",
    gen(r, d, g) {
      const t = tt(d);
      const v: any[] = r.pick<any[]>(
        g <= 3
          ? [["chickens", "rabbits", "legs", 2, 4]]
          : [
              ["chickens", "rabbits", "legs", 2, 4],
              ["bicycles", "tricycles", "wheels", 2, 3],
              ["beetles", "spiders", "legs", 6, 8],
              ["cars", "motorcycles", "wheels", 4, 2],
            ],
      );
      const x = r.int(4, 8 + g * 3 + t * 25),
        y = r.int(4, 8 + g * 3 + t * 25),
        heads = x + y,
        total = x * v[3] + y * v[4];
      const askB = r.chance(0.5);
      const unitWord = v[0] === "bicycles" || v[0] === "cars" ? "vehicles" : "animals";
      return {
        q: `There are ${heads} ${unitWord} — some are ${v[0]} and some are ${v[1]}. Altogether they have ${total} ${v[2]}. How many ${askB ? v[1] : v[0]} are there?`,
        a: askB ? y : x,
        unit: askB ? v[1] : v[0],
        hint: H(
          [
            `ASSUME all ${heads} are ${v[0]}. How many ${v[2]} would that be?`,
            `Compare with the real total. How many ${v[2]} are missing (or extra)?`,
            `Each time you change one ${v[0].slice(0, -1)} into one ${v[1].slice(0, -1)}, the ${v[2]} change by ${Math.abs(v[4] - v[3])}. How many changes are needed?`,
          ],
          "Assumption method (鶴亀算 “crane and turtle”).",
          "Pretend everything is the same kind, then fix the mistake step by step. The difference in total tells you how many must be the other kind.",
          `Number of swaps = (real total − assumed total) ÷ (${v[4]} − ${v[3]})`,
        ),
      };
    },
  },

  {
    id: "unit",
    grades: [3, 4],
    topic: "Unitary method",
    gen(r, d, g) {
      const t = tt(d);
      const it = r.pick([
        ["pens", "pen"],
        ["notebooks", "notebook"],
        ["cupcakes", "cupcake"],
        ["toy cars", "toy car"],
      ]);
      const n = r.int(3, 6 + t * 6),
        p = r.int(2, 8 + g * 3 + t * 12),
        m = r.int(n + 2, n + 6 + t * 10);
      return {
        q: `${n} ${it[0]} cost $${n * p}. Each ${it[1]} costs the same. How much do ${m} ${it[0]} cost?`,
        a: m * p,
        pre: "$",
        hint: H(
          [
            `Find the cost of ONE ${it[1]} first.`,
            `Then multiply by ${m}.`,
            "Check: more items should cost more money.",
          ],
          "Unitary method: find 1 unit first.",
          "Every problem like “some items cost … how much do other items cost” becomes easy once you know the value of 1 unit.",
          "Cost of 1 = Total ÷ Number<br>Cost of m = Cost of 1 × m",
          barModel(
            [
              { name: n + " " + it[0], parts: [{ u: n * 1.2, split: n, label: "" }], total: "$" + n * p },
              { name: "1 " + it[1], parts: [{ u: 1.2, label: "?", c: COL.b }] },
            ],
            { uw: 26 },
          ),
        ),
      };
    },
  },

  {
    id: "ratio",
    grades: [4, 6],
    topic: "Ratio (units)",
    gen(r, d, g) {
      let p, q;
      do {
        p = r.int(2, 7);
        q = r.int(1, 6);
      } while (p <= q || gcd(p, q) !== 1);
      const t = tt(d);
      const u = r.int(3, 8 + g * 2 + t * 20);
      const [a, b] = two(r, NAME_EN);
      const ask = r.pick(["diff", "a", "b"]);
      const obj = r.pick(["stamps", "marbles", "beads", "cards"]);
      return {
        q: `The ratio of the number of ${obj} ${a} has to the number ${b} has is ${p} : ${q}. They have ${(p + q) * u} ${obj} altogether. ${ask === "diff" ? `How many more ${obj} does ${a} have than ${b}?` : `How many ${obj} does ${ask === "a" ? a : b} have?`}`,
        a: ask === "diff" ? (p - q) * u : ask === "a" ? p * u : q * u,
        unit: obj,
        hint: H(
          [
            `Draw ${p} equal units for ${a} and ${q} equal units for ${b}.`,
            `Total units = ${p} + ${q}. Find the value of 1 unit.`,
            "Count the units you need for the question and multiply.",
          ],
          "Ratio with the unit (box) method.",
          "A ratio tells us how many equal boxes each person has. Once you know what one box is worth, every question becomes multiplication.",
          "1 unit = Total ÷ (total number of units)",
          barModel(
            [
              { name: a, parts: [{ u: p, split: p, label: "" }] },
              { name: b, parts: [{ u: q, split: q, label: "" }] },
            ],
            { side: (p + q) * u, uw: 28 },
          ),
        ),
      };
    },
  },

  {
    id: "age",
    grades: [4, 6],
    topic: "Age problems",
    gen(r, d, g) {
      let x, n, m, D;
      do {
        x = r.int(3, 12);
        n = r.int(1, 9);
        m = r.int(2, 4);
        D = (m - 1) * (x + n);
      } while (D < 20 || D > 40);
      const nm = r.pick(NAME_EN);
      return {
        q: `${nm}'s mother is ${D} years older than ${nm}. In ${n} years' time, the mother will be ${m} times as old as ${nm}. How old is ${nm} now?`,
        a: x,
        unit: "years old",
        hint: H(
          [
            "The age DIFFERENCE never changes — it is always " + D + " years.",
            `In ${n} years: ${nm} = 1 unit, mother = ${m} units. The difference is ${m - 1} units.`,
            `Find 1 unit (${nm}'s age in ${n} years), then go back ${n} years.`,
          ],
          "Age problem: the difference stays the same.",
          "Everyone gets older at the same speed, so the gap between two people’s ages is always the same.",
          `(${m} − 1) units = ${D}`,
          barModel(
            [
              { name: nm + " (later)", parts: [{ u: 3, label: "1 unit" }] },
              {
                name: "Mother (later)",
                parts: [
                  { u: 3, label: "1 unit" },
                  { u: 3 * (m - 1), split: m - 1, c: COL.b, label: "" },
                ],
              },
            ],
            { lw: 120, uw: 26, top: null },
          ),
        ),
      };
    },
  },

  {
    id: "excess",
    grades: [4, 6],
    topic: "Excess and shortage",
    gen(r, d, g) {
      const t = tt(d);
      const n = r.int(5, 9 + t * 20),
        a = r.int(3, 6),
        c = a + r.int(1, 3);
      const maxB = (c - a) * n - 1;
      const b = r.int(1, Math.max(1, Math.min(maxB, 10)));
      const sweets = a * n + b,
        dd = c * n - sweets;
      const askN = r.chance(0.6);
      return {
        q: `A teacher shares some sweets among her pupils. If each pupil gets ${a} sweets, there will be ${b} sweets left over. If each pupil gets ${c} sweets, she will be ${dd} sweets short. ${askN ? "How many pupils are there?" : "How many sweets does she have?"}`,
        a: askN ? n : sweets,
        unit: askN ? "pupils" : "sweets",
        hint: H(
          [
            `Compare the two plans: in plan 2 each pupil gets ${c - a} more sweet(s).`,
            `The total difference between the two plans = leftover + shortage.`,
            askN
              ? "Divide the total difference by the extra each pupil gets."
              : "Find the number of pupils first, then use plan 1 to count the sweets.",
          ],
          "Excess and shortage (過不足算 kabusoku-zan).",
          "Going from plan 1 to plan 2 uses up all the leftover AND still needs more. All that extra is caused by giving each pupil a little more.",
          "Pupils = (leftover + shortage) ÷ (difference per pupil)",
        ),
      };
    },
  },

  {
    id: "remain",
    grades: [5, 6],
    topic: "Fraction of remainder",
    gen(r, d, g) {
      const t = tt(d);
      const a = r.pick([2, 3, 4, 5]),
        b = r.pick([2, 3, 4]),
        u = r.int(2, 6 + t * 20);
      const L = (a - 1) * (b - 1) * u;
      const nm = r.pick(NAME_EN);
      return {
        q: `${nm} spent ${fr(1, a)} of the money in a wallet on a book. Then ${nm} spent ${fr(1, b)} of the <b>remaining</b> money on a pen. There was $${L} left. How much money was in the wallet at first?`,
        a: a * b * u,
        pre: "$",
        hint: H(
          [
            `Draw a bar for all her money and cut it into ${a} equal parts. One part is the book.`,
            `Take the remaining ${a - 1} part(s) and cut it into ${b} equal pieces. One piece is the pen.`,
            `What is left ($${L}) is ${b - 1} of those pieces. Find one piece, then work back to the whole.`,
          ],
          "Remainder concept with bar models.",
          "“Of the remaining” means the second fraction is taken from what is left, NOT from the whole amount. Working backwards with the bar keeps this clear.",
          `Left = (1 − 1/${a}) × (1 − 1/${b}) × whole`,
          barModel(
            [
              {
                name: "Money",
                parts: [
                  { u: b, label: "book", c: COL.d },
                  { u: (a - 1) * b, split: (a - 1) * b, label: "" },
                ],
              },
            ],
            { uw: 22 },
          ),
        ),
      };
    },
  },

  {
    id: "percent",
    grades: [5, 6],
    topic: "Percentage",
    gen(r, d, g) {
      const t = tt(d);
      const p = r.pick([10, 15, 20, 25, 30, 40]);
      const O = 20 * r.int(3, 15 + t * 40);
      const inc = g === 6 && r.chance(0.4);
      const it = r.pick(["bicycle", "watch", "bag", "pair of shoes", "toy robot"]);
      if (inc)
        return {
          q: `The price of a ${it} was increased by ${p}%. The new price is $${E((O * (100 + p)) / 100)}. What was the price before the increase?`,
          a: O,
          pre: "$",
          hint: H(
            [
              "The old price is 100%.",
              `The new price is (100 + ${p})% of the old price.`,
              "Find 1% (or 10%) first, then 100%.",
            ],
            "Percentage increase.",
            "Think of the old price as 100 small equal parts. The new price is that plus some extra parts.",
            `New price = (100 + ${p})% × old price`,
          ),
        };
      return {
        q: `A shop gives a ${p}% discount on a ${it}. After the discount, the ${it} costs $${E((O * (100 - p)) / 100)}. What was the price before the discount?`,
        a: O,
        pre: "$",
        hint: H(
          [
            "The original price is 100%.",
            `After a ${p}% discount, you pay (100 − ${p})%.`,
            "Find the value of 1% or 10%, then find 100%.",
          ],
          "Percentage discount (reverse).",
          "The price you pay is only PART of the original price. Work out what 1% is worth, then build up to 100%.",
          `Sale price = (100 − ${p})% × original price`,
          fracBar(10, (100 - p) / 10 >= 1 ? Math.round((100 - p) / 10) : 1, "100% = ?", null),
        ),
      };
    },
  },
];
