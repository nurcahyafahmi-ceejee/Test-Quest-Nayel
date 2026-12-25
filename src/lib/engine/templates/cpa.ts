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

export const cpaTemplates: QuestionTemplate[] = [
  {
    id: "groups",
    grades: [1, 2],
    topic: "Equal groups (concrete)",
    gen(r, d, g) {
      const t = tt(d);
      const emo = r.pick(["🍓", "🍎", "⭐", "🐟", "🧁", "🌸", "⚽", "🍪"]);
      const n = r.int(2, g === 1 ? 4 : 5 + t * 2),
        per = r.int(2, g === 1 ? 5 : 6 + t * 2);
      const eat = g === 2 && t > 0.4 && r.chance(0.5) ? r.int(1, n * per - 2) : 0;
      const ctn = r.pick(["plates", "boxes", "bags", "baskets"]);
      return {
        q: `Look at the picture. There are ${n} ${ctn}. Each has the same number of ${emo}. ${eat ? `${r.pick(NAME_EN)} takes away ${eat} of them. How many are left?` : `How many ${emo} are there altogether?`}`,
        a: n * per - eat,
        pic: emojiGroups(n, per, emo),
        hint: H(
          [
            "Count how many are in ONE group.",
            "Count how many groups there are.",
            "Skip-count: add the same number again and again (or multiply)." + (eat ? " Then take away." : ""),
          ],
          "Equal groups → multiplication.",
          "Instead of counting one by one, count in groups: 3, 6, 9, 12… This is faster and less likely to go wrong.",
          "groups × number in each group" + (eat ? " − taken away" : ""),
        ),
      };
    },
  },

  {
    id: "numline",
    grades: [1, 3],
    topic: "Number line (pictorial)",
    gen(r, d, g) {
      const t = tt(d);
      const step = r.pick(g === 1 ? [1, 2, 5] : g === 2 ? [2, 5, 10] : [5, 10, 25, 50, 100]);
      const start = step * r.int(0, g === 1 ? 5 : 20 + t * 40);
      const n = 11,
        i = r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const labels = { 0: E(start), 5: E(start + 5 * step), 10: E(start + 10 * step) };
      return {
        q: `What number is the red arrow pointing to?`,
        a: start + i * step,
        pic: numberLine({ n, labels, arrow: i }),
        hint: H(
          [
            "Look at two labelled numbers. How far apart are they?",
            "Count the number of equal jumps between them.",
            "Find the size of one jump, then count jumps from a labelled number to the arrow.",
          ],
          "Reading scales on a number line.",
          "The marks are evenly spaced, so every jump is worth the same amount.",
          "one jump = (difference between labels) ÷ (number of jumps)",
        ),
      };
    },
  },

  {
    id: "partwhole",
    grades: [1, 3],
    topic: "Part–whole bar model",
    gen(r, d, g) {
      const t = tt(d);
      const W = r.int(20 + g * 15, 40 + g * 40 + t * 100),
        p = r.int(8, W - 8);
      const v = r.pick([
        [
          "ribbon",
          "cm",
          `A ribbon is ${W} cm long. ${r.pick(NAME_EN)} cuts off ${p} cm. How long is the remaining piece?`,
        ],
        ["children", "", `There are ${W} children in a hall. ${p} of them are boys. How many girls are there?`],
        ["money", "$", `${r.pick(NAME_EN)} had $${W}. She spent $${p} on a game. How much money does she have left?`],
        [
          "stickers",
          "",
          `A shop had some stickers. It sold ${p} stickers and had ${W - p} left. How many stickers did it have at first?`,
        ],
      ]);
      const askWhole = v[0] === "stickers";
      return {
        q: v[2],
        a: askWhole ? W : W - p,
        unit: v[1] === "cm" ? "cm" : "",
        pre: v[1] === "$" ? "$" : "",
        hint: H(
          [
            "Draw ONE bar for the whole amount.",
            "Split it into the two parts you know about.",
            "Label the known values and put “?” on the unknown. Decide: are you finding a part or the whole?",
          ],
          "Part–whole bar model.",
          "Whole = part + part. If you need a part, subtract. If you need the whole, add.",
          "part = whole − other part<br>whole = part + part",
          askWhole
            ? barModel(
                [
                  {
                    name: "",
                    parts: [
                      { u: 5, label: p },
                      { u: 4, label: W - p, c: COL.c },
                    ],
                    total: "?",
                  },
                ],
                { lw: 20 },
              )
            : barModel(
                [
                  {
                    name: "",
                    parts: [
                      { u: 5, label: p },
                      { u: 4, label: "?", c: COL.c },
                    ],
                    total: W,
                  },
                ],
                { lw: 20 },
              ),
        ),
      };
    },
  },

  {
    id: "times",
    grades: [3, 4],
    topic: "Comparison bar model (times as many)",
    gen(r, d, g) {
      const t = tt(d);
      const k = r.int(2, g === 3 ? 4 : 6),
        u = r.int(5, 12 + t * 40);
      const [a, b] = two(r, NAME_EN);
      const ask = r.pick(["a", "b", "diff"]);
      const obj = r.pick(["stamps", "beads", "stickers", "shells"]);
      return {
        q: `${a} has ${k} times as many ${obj} as ${b}. They have ${(k + 1) * u} ${obj} altogether. ${ask === "diff" ? `How many more ${obj} does ${a} have than ${b}?` : `How many ${obj} does ${ask === "a" ? a : b} have?`}`,
        a: ask === "a" ? k * u : ask === "b" ? u : (k - 1) * u,
        unit: obj,
        hint: H(
          [
            `Draw 1 unit for ${b} and ${k} equal units for ${a}.`,
            `How many units altogether? Find 1 unit.`,
            "Use the units to answer exactly what is asked.",
          ],
          "Comparison model: “times as many”.",
          "“k times as many” means one person’s bar is made of k copies of the other person’s bar.",
          "1 unit = total ÷ (k + 1)",
          barModel(
            [
              { name: a, parts: [{ u: k, split: k, label: "" }] },
              { name: b, parts: [{ u: 1, label: "" }] },
            ],
            { side: (k + 1) * u, uw: 34 },
          ),
        ),
      };
    },
  },

  {
    id: "fracbar",
    grades: [3, 5],
    topic: "Fraction bar (pictorial)",
    gen(r, d, g) {
      const t = tt(d);
      const n = r.int(3, g === 3 ? 6 : 10),
        k = r.int(1, n - 1),
        u = r.int(2, 6 + t * 15);
      const rev = g >= 4 && r.chance(0.5);
      const m = r.pick([
        ["kg", "The whole bar stands for"],
        ["m", "The whole bar stands for"],
        ["ℓ", "The whole bar stands for"],
      ]);
      if (rev)
        return {
          q: `The bar is divided into equal parts. The <b>shaded</b> part stands for ${k * u} ${m[0]}. What does the whole bar stand for?`,
          a: n * u,
          unit: m[0],
          pic: fracBar(n, k, null, null),
          hint: H(
            [
              `How many equal parts are shaded? How many parts altogether?`,
              `Shaded parts = ${k * u} ${m[0]}. Find ONE part.`,
              "Multiply one part by the total number of parts.",
            ],
            "From part to whole with a fraction bar.",
            "Each little box is the same size, so they all stand for the same amount.",
            "1 part = shaded amount ÷ shaded parts",
          ),
        };
      return {
        q: `The bar is divided into equal parts. ${m[1]} ${n * u} ${m[0]}. What amount does the <b>shaded</b> part stand for?`,
        a: k * u,
        unit: m[0],
        pic: fracBar(n, k, null, null),
        hint: H(
          [
            "Count the equal parts and the shaded parts.",
            "Find what ONE part stands for.",
            "Multiply by the number of shaded parts.",
          ],
          "Fraction of a quantity with a fraction bar.",
          "The shaded part is a fraction of the whole bar: shaded parts over total parts.",
          "shaded amount = (whole ÷ parts) × shaded parts",
        ),
      };
    },
  },

  {
    id: "before",
    grades: [4, 6],
    topic: "Before–after model",
    gen(r, d, g) {
      const t = tt(d);
      let k, x, tr;
      do {
        k = r.int(2, 5);
        x = r.int(4, 10 + t * 40);
        tr = (x * (k - 1)) / 2;
      } while (tr !== Math.floor(tr) || tr < 2);
      const [a, b] = two(r, NAME_EN);
      const askA = r.chance(0.5);
      return {
        q: `At first, ${a} had ${k} times as many cards as ${b}. After ${a} gave ${tr} cards to ${b}, they had the <b>same</b> number of cards. How many cards did ${askA ? a : b} have at first?`,
        a: askA ? k * x : x,
        unit: "cards",
        hint: H(
          [
            `Before: draw 1 unit for ${b} and ${k} units for ${a}.`,
            `The difference is ${k - 1} units. To become equal, ${a} gives away HALF of the difference.`,
            `So ${tr} cards = half of ${k - 1} units. Find 1 unit.`,
          ],
          "Before–after with a bar model (internal transfer).",
          "When one person gives to another, the TOTAL stays the same. To be equal, each must have half of the total.",
          "Transfer = difference ÷ 2",
          barModel(
            [
              {
                name: a + " before",
                parts: [
                  { u: 1, label: "" },
                  { u: k - 1, split: k - 1, c: COL.b, label: "" },
                ],
              },
              { name: b + " before", parts: [{ u: 1, label: "" }] },
            ],
            { lw: 110, uw: 40 },
          ),
        ),
      };
    },
  },

  {
    id: "pctbar",
    grades: [5, 6],
    topic: "Percentage bar model",
    gen(r, d, g) {
      const t = tt(d);
      let p;
      const pr = [10, 20, 25, 30, 40, 45];
      p = r.pick(pr);
      const step = 100 / gcd(p, 100);
      let T = step * r.int(2, 6 + t * 8);
      while (((T * (100 - 2 * p)) / 100) % 1 !== 0) T += step;
      const D = (T * (100 - 2 * p)) / 100;
      const ask = r.pick(["T", "boys", "girls"]);
      return {
        q: `In a school club, ${p}% of the members are boys and the rest are girls. There are ${D} more girls than boys. ${ask === "T" ? "How many members are there in the club?" : `How many ${ask} are there?`}`,
        a: ask === "T" ? T : ask === "boys" ? (T * p) / 100 : (T * (100 - p)) / 100,
        unit: ask === "T" ? "members" : ask,
        hint: H(
          [
            `Boys = ${p}%, so girls = (100 − ${p})%.`,
            "The difference between girls and boys in % is what percent?",
            `That percent stands for ${D} members. Find 1% (or 10%), then the amount you need.`,
          ],
          "Percentage with a bar model.",
          "A whole bar = 100%. Cut it into 10 equal parts — each part is 10%. Comparing parts of the bar is easier than comparing numbers.",
          "% difference = (girls %) − (boys %)",
          fracBar(20, p / 5, "100%", p + "%"),
        ),
      };
    },
  },

  {
    id: "grid",
    grades: [4, 6],
    topic: "Area on a grid",
    gen(r, d, g) {
      const t = tt(d);
      const type =
        g === 4 ? r.pick(["rect", "tri"]) : g === 5 ? r.pick(["tri", "para"]) : r.pick(["tri", "para", "trap"]);
      let b = r.int(3, 8 + t * 4),
        h = r.int(2, 6 + t * 2);
      let a, pic, f, l;
      if (type === "tri") {
        if ((b * h) % 2) b++;
        const ox = r.int(0, b);
        a = (b * h) / 2;
        pic = gridShape("tri", b, h, ox, b + 3, h + 2);
        f = "Area of triangle = ½ × base × height";
        l = "A triangle is half of a rectangle (or parallelogram) with the same base and height.";
      } else if (type === "para") {
        const ox = r.int(1, 3);
        a = b * h;
        pic = gridShape("para", b, h, ox, b + ox + 2, h + 2);
        f = "Area of parallelogram = base × height";
        l = "Cut off the triangle on one side and move it to the other side — it becomes a rectangle!";
      } else if (type === "trap") {
        const top = r.int(2, b - 1),
          ox = r.int(0, b - top);
        if (((b + top) * h) % 2) h++;
        a = ((b + top) * h) / 2;
        pic = trapGrid(top, b, h, ox, b + 2, h + 2);
        f = "Area of trapezium = ½ × (sum of parallel sides) × height";
        l = "Two copies of the trapezium fit together to make a parallelogram.";
      } else {
        a = b * h;
        pic = gridShape("rect", b, h, 0, b + 2, h + 2);
        f = "Area of rectangle = length × width";
        l = "Count the squares in one row, then multiply by the number of rows.";
      }
      return {
        q: `Each small square on the grid is 1 cm by 1 cm. Find the area of the shaded ${type === "tri" ? "triangle" : type === "para" ? "parallelogram" : type === "trap" ? "trapezium" : "rectangle"}.`,
        a,
        unit: "cm²",
        pic,
        hint: H(
          [
            "Count the length of the base along the grid lines.",
            "Count the HEIGHT: the straight up-and-down distance from the base to the top (not the slanted side!).",
            "Use the area formula for this shape.",
          ],
          "Area of plane figures (pictorial → abstract).",
          l,
          f,
        ),
      };
    },
  },
];
