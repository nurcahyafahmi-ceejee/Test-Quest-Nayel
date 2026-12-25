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

export const osnTemplates: QuestionTemplate[] = [
  {
    id: "simbol",
    grades: [1, 3],
    topic: "Teka-teki simbol",
    gen(r, d, g) {
      const t = tt(d);
      const f = r.shuffle(["🍎", "🍌", "🍇", "🍊", "🍓", "🍐", "🥭"]);
      const mx = 5 + g * 4 + t * 10;
      const x = r.int(2, mx),
        y = r.int(2, mx),
        z = r.int(2, mx);
      const hint = H(
        [
          `Cari persamaan yang hanya berisi <b>satu jenis</b> buah.`,
          `Tentukan nilai satu buah itu (bagi dengan banyaknya buah).`,
          `Masukkan nilai yang sudah diketahui ke persamaan berikutnya, satu per satu.`,
        ],
        "Persamaan sederhana dengan simbol (substitusi).",
        "Bayangkan timbangan yang seimbang: sisi kiri dan kanan sama berat. Kalau 2 buah yang sama beratnya 10, satu buah beratnya setengahnya. Setelah tahu satu buah, buah lain bisa ditemukan.",
        `Jika ${f[0]} + ${f[0]} = A, maka ${f[0]} = A ÷ 2<br>Jika ${f[0]} + ${f[1]} = B, maka ${f[1]} = B − ${f[0]}`,
      );
      if (g === 1 || (g === 2 && r.chance(0.5)))
        return {
          q: `Perhatikan persamaan berikut:<br><div class="eqs">${f[0]} + ${f[0]} = ${2 * x}<br>${f[0]} + ${f[1]} = ${x + y}</div><br>Berapakah nilai ${f[1]}?`,
          a: y,
          hint,
        };
      const ask = r.chance(0.5);
      return {
        q: `Perhatikan persamaan berikut:<br><div class="eqs">${f[0]} + ${f[0]} + ${f[0]} = ${3 * x}<br>${f[0]} + ${f[1]} = ${x + y}<br>${f[1]} + ${f[2]} = ${y + z}</div><br>${ask ? `Berapakah nilai ${f[2]}?` : `Berapakah nilai ${f[0]} + ${f[1]} + ${f[2]}?`}`,
        a: ask ? z : x + y + z,
        hint,
      };
    },
  },

  {
    id: "cerita",
    grades: [1, 2],
    topic: "Soal cerita hitung campuran",
    gen(r, d, g) {
      const t = tt(d);
      const [n, n2, n3] = two(r, NAMA_ID);
      const benda = r.pick(["kelereng", "permen", "stiker", "kartu", "buku tulis", "pensil"]);
      let cur = r.int(12 + g * 8, 25 + g * 25 + t * 60);
      const s0 = cur;
      const k = 2 + (t > 0.35 ? 1 : 0) + (t > 0.75 ? 1 : 0);
      const parts = [];
      for (let i = 0; i < k; i++) {
        const v = r.int(3, 8 + g * 6 + t * 25);
        let gain = r.chance(0.5);
        if (!gain && cur - v < 1) gain = true;
        if (gain) {
          cur += v;
          parts.push(
            r.pick([
              `mendapat ${v} ${benda} dari ${r.pick([n2, n3])}`,
              `membeli ${v} ${benda} lagi`,
              `diberi ibu ${v} ${benda}`,
            ]),
          );
        } else {
          cur -= v;
          parts.push(
            r.pick([
              `memberikan ${v} ${benda} kepada ${r.pick([n2, n3])}`,
              `kehilangan ${v} ${benda}`,
              `membagikan ${v} ${benda} kepada teman`,
            ]),
          );
        }
      }
      return {
        q: `${n} mempunyai ${s0} ${benda}. Kemudian ia ${parts.join(", lalu ")}. Berapa banyak ${benda} ${n} sekarang?`,
        a: cur,
        unit: benda,
        hint: H(
          [
            "Tulis dulu banyak benda di awal.",
            "Baca kejadian satu per satu. Tentukan apakah bertambah (+) atau berkurang (−).",
            "Hitung berurutan dari kejadian pertama sampai terakhir.",
          ],
          "Operasi hitung campuran penjumlahan dan pengurangan.",
          "Kata <i>mendapat, membeli, diberi</i> berarti jumlahnya bertambah. Kata <i>memberikan, kehilangan, membagikan</i> berarti berkurang. Kamu juga bisa menjumlahkan semua yang masuk dulu, lalu semua yang keluar.",
          "Sekarang = Awal + (semua yang diterima) − (semua yang keluar)",
        ),
      };
    },
  },

  {
    id: "pola",
    grades: [1, 3],
    topic: "Pola bilangan",
    gen(r, d, g) {
      const t = tt(d);
      const a = r.int(1, 4 + g * 3),
        b = r.int(2, 3 + g + t * 6),
        n = r.int(8 + g * 2, 10 + g * 5 + t * 30);
      const terms = [0, 1, 2, 3].map((i) => a + i * b);
      return {
        q: `Perhatikan pola bilangan berikut:<br><div class="eqs">${terms.join(", ")}, ...</div><br>Bilangan ke-${n} dari pola tersebut adalah ...`,
        a: a + (n - 1) * b,
        hint: H(
          [
            "Hitung selisih dua bilangan yang berdekatan.",
            "Apakah selisihnya selalu sama? Jika ya, ini pola dengan beda tetap.",
            `Dari bilangan ke-1 menuju bilangan ke-${n}, ada (${n} − 1) kali lompatan.`,
          ],
          "Pola bilangan dengan beda tetap (barisan aritmetika).",
          "Seperti menaiki tangga: setiap anak tangga naiknya sama. Untuk sampai di anak tangga ke-n, kamu melompat (n − 1) kali dari anak tangga pertama.",
          "Uₙ = a + (n − 1) × b<br><small>a = bilangan pertama, b = beda (selisih)</small>",
          numberLine({
            n: 4,
            labels: { 0: terms[0], 1: terms[1], 2: terms[2], 3: terms[3] },
            jumps: [
              [0, 1, "+?"],
              [1, 2, "+?"],
              [2, 3, "+?"],
            ],
          }),
        ),
      };
    },
  },

  {
    id: "kelipatan",
    grades: [1, 4],
    topic: "Kelipatan bilangan",
    gen(r, d, g) {
      const t = tt(d);
      let k, A, B;
      if (g === 1) {
        k = r.pick([2, 5, 10]);
        A = r.int(3, 30);
        B = A + r.int(20, 40 + t * 40);
      } else if (g === 2) {
        k = r.int(2, 6);
        A = r.int(5, 60);
        B = A + r.int(40, 100 + t * 100);
      } else if (g === 3) {
        k = r.int(3, 9);
        A = r.int(10, 200);
        B = A + r.int(100, 300 + t * 600);
      } else {
        k = r.int(6, 15);
        A = r.int(50, 800);
        B = A + r.int(400, 1500 + t * 3000);
      }
      const ans = Math.floor(B / k) - Math.floor((A - 1) / k);
      const q =
        k === 2
          ? `Berapa banyak bilangan <b>genap</b> dari ${F(A)} sampai ${F(B)}?`
          : `Berapa banyak bilangan kelipatan ${k} dari ${F(A)} sampai ${F(B)}?`;
      return {
        q,
        a: ans,
        unit: "bilangan",
        hint: H(
          [
            `Cari kelipatan ${k} <b>pertama</b> yang ≥ ${F(A)}.`,
            `Cari kelipatan ${k} <b>terakhir</b> yang ≤ ${F(B)}.`,
            `Hitung ada berapa kelipatan dari yang pertama sampai yang terakhir (bagi dengan ${k}, lalu jangan lupa +1).`,
          ],
          "Membilang kelipatan dalam suatu rentang.",
          "Contoh lain: kelipatan 3 dari 1 sampai 10 adalah 3, 6, 9 → ada 3 bilangan. Cara cepat: banyak kelipatan 3 dari 1 sampai 10 = 10 ÷ 3 = 3 (sisa diabaikan).",
          "Banyak kelipatan k dari A sampai B<br>= ⌊B ÷ k⌋ − ⌊(A − 1) ÷ k⌋<br><small>⌊ ⌋ artinya bulatkan ke bawah (sisa dibuang)</small>",
        ),
      };
    },
  },

  {
    id: "polab",
    grades: [3, 5],
    topic: "Pola bilangan bertingkat",
    gen(r, d, g) {
      const t = tt(d);
      const a = r.int(1, 12),
        b = r.int(1, 4 + g),
        c = r.int(1, 1 + g),
        n = r.int(6, 7 + g * 2 + t * 12);
      const terms = [a];
      let diff = b;
      for (let i = 1; i < Math.max(n, 5); i++) {
        terms.push(terms[i - 1] + diff);
        diff += c;
      }
      return {
        q: `Perhatikan pola: <div class="eqs">${terms.slice(0, 5).join(", ")}, ...</div><br>Bilangan ke-${n} dari pola tersebut adalah ...`,
        a: terms[n - 1],
        hint: H(
          [
            "Tulis selisih setiap dua bilangan berdekatan di bawahnya.",
            "Perhatikan selisih-selisih itu: apakah mereka juga membentuk pola?",
            "Lanjutkan daftar selisih, lalu tambahkan satu per satu sampai bilangan ke-" + n + ".",
          ],
          "Pola bertingkat: selisihnya tidak tetap, tetapi selisihnya membentuk pola.",
          "Kalau tingkat pertama selisihnya berubah-ubah, cek “selisih dari selisih”. Jika selisih tingkat kedua tetap, kamu bisa meneruskan polanya dengan teratur.",
          "Uₙ = U₁ + (selisih ke-1 + selisih ke-2 + … + selisih ke-(n−1))",
        ),
      };
    },
  },

  {
    id: "umur",
    grades: [3, 5],
    topic: "Jumlah dan selisih (umur)",
    gen(r, d, g) {
      const t = tt(d);
      const p = r.pick([
        ["Ayah", "anak"],
        ["Ibu", "anaknya"],
        ["Kakek", "cucunya"],
        ["Paman", "keponakannya"],
      ]);
      const c = r.int(5, 9 + g * 2 + t * 8),
        D = r.int(20, 36),
        S = 2 * c + D;
      const askBig = r.chance(0.5);
      return {
        q: `Jumlah umur ${p[0]} dan ${p[1]} sekarang ${S} tahun. Umur ${p[0]} ${D} tahun lebih tua daripada umur ${p[1]}. Berapa tahun umur ${askBig ? p[0] : p[1]} sekarang?`,
        a: askBig ? c + D : c,
        unit: "tahun",
        hint: H(
          [
            `Gambar dua batang: batang ${p[0]} lebih panjang ${D} tahun.`,
            `Jika kelebihan ${D} itu dibuang dari jumlah, kedua batang menjadi sama panjang.`,
            "Bagi dua hasilnya untuk mendapat umur yang lebih muda, lalu tentukan yang ditanyakan.",
          ],
          "Soal jumlah–selisih.",
          "Jumlah = dua batang + kelebihan. Tanpa kelebihan, sisanya adalah dua bagian yang sama besar.",
          "Yang lebih besar = (Jumlah + Selisih) ÷ 2<br>Yang lebih kecil = (Jumlah − Selisih) ÷ 2",
          barModel(
            [
              {
                name: p[0],
                parts: [
                  { u: 4, label: "?" },
                  { u: 3, label: D, c: COL.b },
                ],
              },
              { name: p[1].replace("nya", ""), parts: [{ u: 4, label: "?" }] },
            ],
            { side: S },
          ),
        ),
      };
    },
  },

  {
    id: "kpk",
    grades: [4, 6],
    topic: "KPK & FPB",
    gen(r, d, g) {
      const t = tt(d);
      if (r.chance(0.55)) {
        const pool = [4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
        let nums, L;
        do {
          nums = r.shuffle(pool).slice(0, g >= 5 && t > 0.3 ? 3 : 2);
          L = nums.reduce(lcm);
        } while (L > 120 + t * 600);
        const k = t > 0.55 ? r.int(2, 3) : 1;
        return {
          q:
            `Tiga lampu hias berkedip dengan selang waktu berbeda. `.replace(
              "Tiga",
              nums.length === 3 ? "Tiga" : "Dua",
            ) +
            `Lampu-lampu tersebut berkedip setiap ${nums.join(" detik, ").replace(/, (?=[^,]*$)/, " dan ")} detik. Jika semua lampu berkedip bersamaan tepat pukul 19.00, setelah berapa detik semuanya berkedip bersamaan untuk ke-${k} kalinya lagi?`,
          a: L * k,
          unit: "detik",
          hint: H(
            [
              "Waktu berkedip bersama harus merupakan kelipatan dari <b>semua</b> selang waktu.",
              "Cari kelipatan persekutuan yang paling kecil (KPK).",
              k > 1
                ? `Ditanya yang ke-${k}, jadi kalikan KPK dengan ${k}.`
                : "Kejadian pertama setelah pukul 19.00 adalah KPK itu sendiri.",
            ],
            "KPK (Kelipatan Persekutuan Terkecil).",
            "Tulis kelipatan tiap angka berderet. Angka pertama yang muncul di semua deret adalah saat mereka berkedip bersama.",
            "KPK: faktorkan tiap bilangan menjadi faktor prima,<br>ambil semua faktor dengan pangkat tertinggi, lalu kalikan.",
          ),
        };
      }
      const G0 = r.int(3, 6 + t * 14);
      let m1, m2;
      do {
        m1 = r.int(2, 9);
        m2 = r.int(2, 9);
      } while (gcd(m1, m2) !== 1 || m1 === m2);
      const askBags = r.chance(0.5);
      const [x, y] = r.pick([
        ["apel", "jeruk"],
        ["pensil", "penghapus"],
        ["donat", "roti"],
      ]);
      return {
        q: `Bu Rina mempunyai ${m1 * G0} ${x} dan ${m2 * G0} ${y}. Ia ingin membagikan semuanya ke dalam beberapa kantong sehingga setiap kantong berisi ${x} sama banyak dan ${y} sama banyak, dengan banyak kantong <b>sebanyak-banyaknya</b>. ${askBags ? "Berapa banyak kantong yang diperlukan?" : `Berapa banyak ${x} di setiap kantong?`}`,
        a: askBags ? G0 : m1,
        unit: askBags ? "kantong" : x,
        hint: H(
          [
            "Banyak kantong harus bisa membagi habis kedua jumlah barang.",
            "“Sebanyak-banyaknya” → cari faktor persekutuan yang paling besar (FPB).",
            askBags
              ? "FPB itulah banyak kantongnya."
              : `Setelah tahu banyak kantong, bagi jumlah ${x} dengan banyak kantong.`,
          ],
          "FPB (Faktor Persekutuan Terbesar).",
          "Jika ada 12 dan 18 barang, kantongnya bisa 1, 2, 3 atau 6 — semua membagi habis keduanya. Yang terbesar dipilih.",
          "FPB: faktorkan tiap bilangan,<br>ambil faktor prima yang sama dengan pangkat terkecil, lalu kalikan.",
        ),
      };
    },
  },

  {
    id: "persegi",
    grades: [4, 6],
    topic: "Keliling & luas",
    gen(r, d, g) {
      const t = tt(d);
      const l = r.int(3, 6 + g * 2 + t * 18),
        k = r.int(1, 4 + g),
        p = l + k,
        K = 2 * (p + l);
      return {
        q: `Sebuah persegi panjang memiliki panjang ${k} cm lebih dari lebarnya. Keliling persegi panjang itu ${K} cm. Berapa luas persegi panjang tersebut?`,
        a: p * l,
        unit: "cm²",
        hint: H(
          [
            "Dari keliling, cari dulu jumlah panjang + lebar (keliling dibagi 2).",
            `Panjang dan lebar selisihnya ${k} cm → gunakan cara jumlah–selisih.`,
            "Setelah panjang dan lebar ketemu, hitung luasnya.",
          ],
          "Keliling & luas persegi panjang, dikombinasikan dengan jumlah–selisih.",
          "Keliling = berjalan mengelilingi bangun: panjang + lebar + panjang + lebar. Jadi setengah keliling = panjang + lebar.",
          "K = 2 × (p + l)<br>L = p × l",
          rectSvg("panjang = lebar + " + k + " cm", "lebar", "K = " + K + " cm"),
        ),
      };
    },
  },

  {
    id: "satuan",
    grades: [5, 6],
    topic: "Angka satuan perpangkatan",
    gen(r, d, g) {
      const t = tt(d);
      const base = r.pick(t < 0.4 ? [2, 3, 4, 7, 8, 9] : [2, 3, 7, 8, 12, 13, 17, 18, 23, 27, 33]),
        n = r.int(10, 40 + t * 2000);
      let u = 1;
      for (let i = 0; i < (n % 4) + 4; i++) u = (u * base) % 10;
      return {
        q: `Angka satuan dari ${base}<sup>${n}</sup> adalah ...`,
        a: u,
        hint: H(
          [
            `Angka satuan hanya ditentukan oleh angka satuan bilangan pokok (${base % 10}).`,
            `Hitung angka satuan dari ${base % 10}¹, ${base % 10}², ${base % 10}³, ${base % 10}⁴, ${base % 10}⁵ … dan perhatikan polanya berulang.`,
            `Cari panjang siklus, lalu hitung sisa ${n} dibagi panjang siklus untuk tahu posisi di siklus.`,
          ],
          "Pola berulang angka satuan perpangkatan.",
          "Ketika mengalikan, angka satuan hasil hanya bergantung pada angka satuan bilangan yang dikali. Karena hanya ada 10 kemungkinan angka satuan, polanya pasti berulang.",
          "Posisi dalam siklus = sisa (n ÷ panjang siklus)<br><small>sisa 0 berarti posisi terakhir dalam siklus</small>",
        ),
      };
    },
  },

  {
    id: "papasan",
    grades: [5, 6],
    topic: "Kecepatan (berpapasan)",
    gen(r, d, g) {
      const t = tt(d);
      const v1 = 5 * r.int(8, 16),
        v2 = 5 * r.int(6, 14);
      let m = 15 * r.int(2, 4 + t * 8);
      while (((v1 + v2) * m) % 60 !== 0) m += 15;
      const J = ((v1 + v2) * m) / 60;
      const [a, b] = two(r, ["Ali", "Budi", "Candra", "Dimas", "Eko", "Fikri"]);
      return {
        q: `Jarak kota A dan kota B adalah ${J} km. Pukul 07.00 Pak ${a} berangkat dari kota A menuju kota B dengan kecepatan rata-rata ${v1} km/jam. Pada saat yang sama Pak ${b} berangkat dari kota B menuju kota A dengan kecepatan rata-rata ${v2} km/jam melalui jalan yang sama. Setelah berapa <b>menit</b> mereka berpapasan?`,
        a: m,
        unit: "menit",
        hint: H(
          [
            "Keduanya bergerak saling mendekat, jadi jarak di antara mereka berkurang lebih cepat.",
            "Setiap 1 jam, jarak berkurang sebesar jumlah kedua kecepatan.",
            "Hitung waktunya dalam jam, lalu ubah ke menit.",
          ],
          "Kecepatan berpapasan (kecepatan gabungan).",
          "Bayangkan jarak antara mereka adalah tali yang dipotong dari dua ujung sekaligus. Tali habis lebih cepat karena dipotong oleh dua orang.",
          "Waktu berpapasan = Jarak ÷ (v₁ + v₂)<br>1 jam = 60 menit",
          travelSvg(v1 + " km/jam", v2 + " km/jam", J + " km"),
        ),
      };
    },
  },

  {
    id: "prima",
    grades: [3, 6],
    topic: "Bilangan prima",
    gen(r, d, g) {
      const t = tt(d);
      const A = r.int(1, 10 + g * 25 + t * 120),
        B = A + r.int(15, 22 + t * 50 + g * 4);
      let c = 0;
      for (let i = A; i <= B; i++) if (isPrime(i)) c++;
      return {
        q: `Berapa banyak bilangan prima di antara ${A} dan ${B}? <span class="mute">(${A} dan ${B} ikut dihitung jika prima)</span>`,
        a: c,
        unit: "bilangan",
        hint: H(
          [
            "Bilangan prima hanya punya 2 faktor: 1 dan dirinya sendiri. Ingat: 1 bukan prima, 2 adalah satu-satunya prima genap.",
            "Coret dulu semua bilangan genap (kecuali 2), kelipatan 3, dan kelipatan 5.",
            "Untuk sisa bilangan, cek apakah habis dibagi 7, 11, atau 13.",
          ],
          "Mengenal bilangan prima (saringan Eratosthenes).",
          "Untuk mengecek apakah n prima, cukup cek pembagian dengan bilangan prima yang kuadratnya ≤ n. Contoh: untuk n < 121 cukup cek 2, 3, 5, 7.",
          "Cek habis dibagi 3: jumlah angka-angkanya habis dibagi 3.<br>Cek habis dibagi 5: angka satuan 0 atau 5.",
        ),
      };
    },
  },

  {
    id: "digit",
    grades: [4, 6],
    topic: "Membilang angka",
    gen(r, d, g) {
      const t = tt(d);
      let q,
        c = 0;
      if (g === 4) {
        const s = r.int(4, 15);
        for (let i = 10; i < 100; i++) {
          if (Math.floor(i / 10) + (i % 10) === s) c++;
        }
        q = `Berapa banyak bilangan dua angka yang jumlah angka-angkanya sama dengan ${s}?`;
      } else {
        const s = r.int(5, 12 + t * 10);
        const even = t > 0.5 && r.chance(0.5);
        for (let i = 100; i < 1000; i++) {
          const ds = Math.floor(i / 100) + (Math.floor(i / 10) % 10) + (i % 10);
          if (ds === s && (!even || i % 2 === 0)) c++;
        }
        q = `Berapa banyak bilangan tiga angka${even ? " <b>genap</b>" : ""} yang jumlah angka-angkanya sama dengan ${s}?`;
      }
      return {
        q,
        a: c,
        unit: "bilangan",
        hint: H(
          [
            "Daftar secara teratur: mulai dari angka paling depan (puluhan/ratusan) yang terkecil.",
            "Untuk setiap angka depan, cari berapa pasangan angka sisanya yang jumlahnya pas.",
            "Ingat: angka pertama tidak boleh 0, dan setiap angka hanya 0–9.",
          ],
          "Membilang secara sistematis (kombinatorik dasar).",
          "Contoh lain: bilangan dua angka dengan jumlah angka 3 → 12, 21, 30 → ada 3. Menulis dengan urutan rapi mencegah ada yang terlewat atau terhitung dua kali.",
          "Jika angka depan = a, maka jumlah angka sisanya = s − a",
        ),
      };
    },
  },

  {
    id: "jabat",
    grades: [5, 6],
    topic: "Kombinatorik (pasangan)",
    gen(r, d, g) {
      const t = tt(d);
      const n = r.int(6, 10 + t * 30);
      const v = r.pick([
        [
          `Dalam sebuah pertemuan terdapat ${n} orang. Setiap orang berjabat tangan tepat satu kali dengan setiap orang lainnya. Berapa banyak jabat tangan yang terjadi?`,
          "jabat tangan",
        ],
        [
          `Dalam turnamen catur terdapat ${n} peserta. Setiap peserta bertanding tepat satu kali melawan setiap peserta lainnya. Berapa banyak pertandingan seluruhnya?`,
          "pertandingan",
        ],
        [
          `Terdapat ${n} titik pada sebuah lingkaran. Setiap dua titik dihubungkan dengan sebuah garis lurus. Berapa banyak garis yang dapat dibuat?`,
          "garis",
        ],
      ]);
      return {
        q: v[0],
        a: (n * (n - 1)) / 2,
        unit: v[1],
        hint: H(
          [
            "Setiap orang/titik berpasangan dengan semua yang lain, yaitu (n − 1) pasangan.",
            "Jika dikalikan n × (n − 1), setiap pasangan terhitung dua kali (A–B dan B–A).",
            "Jadi hasilnya harus dibagi 2.",
          ],
          "Banyak pasangan dari n objek (kombinasi 2 dari n).",
          "Lihat gambar contoh 5 titik: titik A terhubung ke 4 titik lain. Tetapi garis A–B sama dengan B–A, jadi jangan dihitung dua kali.",
          "Banyak pasangan = n × (n − 1) ÷ 2",
          polySvg(5),
        ),
      };
    },
  },

  {
    id: "ganjil",
    grades: [3, 5],
    topic: "Jumlah bilangan ganjil",
    gen(r, d, g) {
      const t = tt(d);
      const n = r.int(6, 8 + g * 4 + t * 40),
        L = 2 * n - 1;
      return {
        q: `Hasil dari 1 + 3 + 5 + 7 + ... + ${L} adalah ...`,
        a: n * n,
        hint: H(
          [
            `Cari dulu ada berapa bilangan ganjil dari 1 sampai ${L}.`,
            "Perhatikan gambar: setiap bilangan ganjil menambah satu “lapisan L” sehingga terbentuk persegi.",
            "Jadi jumlahnya sama dengan luas persegi dengan sisi = banyak bilangan ganjil.",
          ],
          "Jumlah n bilangan ganjil pertama.",
          "1 = 1×1, 1+3 = 2×2, 1+3+5 = 3×3, … Polanya selalu membentuk persegi!",
          "Banyak bilangan ganjil dari 1 sampai L: n = (L + 1) ÷ 2<br>1 + 3 + 5 + … + (2n − 1) = n × n",
          dotsSquare(5),
        ),
      };
    },
  },

  {
    id: "rata",
    grades: [4, 6],
    topic: "Rata-rata",
    gen(r, d, g) {
      const t = tt(d);
      let n, x, dl, s;
      do {
        n = r.int(4, 9 + t * 25);
        x = r.int(60, 85);
        dl = r.int(1, 3);
        s = x + (n + 1) * dl;
      } while (s > 100);
      const nm = r.pick(["Dewi", "Raka", "Nadia", "Bayu"]);
      return {
        q: `Rata-rata nilai ulangan matematika ${n} siswa adalah ${x}. Setelah nilai ${nm} digabungkan, rata-ratanya menjadi ${x + dl}. Berapa nilai ulangan ${nm}?`,
        a: s,
        hint: H(
          [
            `Hitung jumlah nilai ${n} siswa mula-mula.`,
            `Hitung jumlah nilai setelah ${nm} masuk (sekarang ada ${n + 1} siswa).`,
            `Selisih kedua jumlah itu adalah nilai ${nm}.`,
          ],
          "Rata-rata dan jumlah data.",
          "Rata-rata = membagi rata. Jika kita tahu rata-rata dan banyak data, kita bisa mengembalikan jumlah totalnya.",
          "Jumlah nilai = Rata-rata × Banyak data<br>Nilai baru = Jumlah sesudah − Jumlah sebelum",
        ),
      };
    },
  },
];
