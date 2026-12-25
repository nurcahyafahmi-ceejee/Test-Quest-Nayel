# MathQuest — PROJECT_SPEC

Aplikasi latihan soal matematika SD untuk anak, dengan 4 modul metode dunia, 50 level per modul, dan 100 soal per level. Soal dibangkitkan otomatis dan bobotnya menyesuaikan kelas anak.

> Status: **fondasi frontend dengan mock data** (localStorage). Siap diimpor ke Lovable lewat GitHub dan disiapkan untuk migrasi ke Supabase.

---

## 1. Arsitektur

```
Claude (generate kode)  ──►  GitHub (repo sumber kebenaran)  ──►  Lovable (edit visual, preview, deploy)
                                                                     │
                                                                     ▼ (tahap berikutnya)
                                                                  Supabase (Auth, Postgres, RLS, Realtime)
```

- **100% Client-Side Rendering (SPA).** Tidak ada SSR, Next.js, atau API routes Node.js.
- **Data layer terisolasi** di `src/services/`. Komponen dan halaman hanya memanggil service, jadi migrasi ke Supabase cukup dengan mengganti isi service.
- **Engine soal** (`src/lib/engine/`) murni TypeScript dan deterministik: soal yang sama selalu muncul untuk kombinasi `modul + level + kelas + seed user` yang sama. Karena itu soal **tidak perlu disimpan di database**; cukup simpan seed dan jawabannya.

### Tech stack

| Area | Pilihan |
|---|---|
| Framework | React 18 + Vite 5 + TypeScript 5 |
| Styling | Tailwind CSS v3, `tailwindcss-animate`, `clsx`, `tailwind-merge` |
| UI | Pola shadcn/ui (`@radix-ui/*`, `class-variance-authority`) |
| Ikon | `lucide-react` |
| Routing | `react-router-dom` v6 |
| Notifikasi | `sonner` (Toaster shadcn) |
| Data (sekarang) | Mock di `src/data/` + persistensi localStorage di `src/services/db.ts` |
| Data (nanti) | Supabase (`@supabase/supabase-js`) |

Path alias `@/` → `./src` diatur di `vite.config.ts`, `tsconfig.json`, dan `tsconfig.app.json`.

---

## 2. Aturan bisnis

| # | Aturan | Implementasi |
|---|---|---|
| 1 | 4 modul (bisa bertambah): OSN (Bahasa Indonesia), Sakamoto, Shanghai, CPA (English) | `src/data/modules.ts` + `TEMPLATE_REGISTRY` di `src/lib/engine/index.ts` |
| 2 | **50 level** per modul; level 1 paling mudah (tetapi tidak terlalu mudah) | `APP_CONFIG.levelsPerModule = 50`; kesulitan `tt(level) = (level-1)/49` |
| 3 | 100 soal per level; tidak bisa lanjut sebelum semua soal terisi | `progressService.saveAnswer` membuka level berikutnya saat jawaban ke-100 tersimpan |
| 4 | Kelas user memengaruhi bobot soal (kelas 1..G lebih banyak dari kelas > G) | `gradeWeights()` / `gradeCounts()`; contoh kelas 4 level 1 → `21,21,21,29,5,3` |
| 5 | Setiap soal menampilkan label kelas | `Question.grade` → `GradeBadge` |
| 6 | Tombol bantuan (cara, kisi-kisi, logika, visual, rumus) tanpa jawaban, dengan konfirmasi | `HelpFlowDialogs` (konfirmasi) + `HintDialog` (tab) |
| 7 | Maks **10 bantuan per level**; lebih dari itu perlu **approval superadmin (in-app, bukan email)** | `helpRequestService` + `NotificationBell` + `/admin/approvals` |
| 8 | Modul English punya tombol translate EN→ID, **maks 1 kata** | `TranslateDialog` + `validateSingleWord()` + kamus offline (fallback online MyMemory) |

Catatan:
- Kelas yang dipakai sebuah level **dikunci saat level dimulai** (`gradeSnapshot`). Jika superadmin mengubah kelas user, perubahan hanya berlaku untuk level yang belum dimulai.
- Bantuan yang sudah dibuka bisa dilihat ulang tanpa mengurangi kuota.
- Setelah soal dijawab, jawaban terkunci dan jawaban yang benar ditampilkan bila salah. Tombol bantuan menjadi nonaktif.

---

## 3. Peran & hak akses

| Kemampuan | User | Superadmin |
|---|:---:|:---:|
| Login, mengerjakan semua modul & level | ✅ | ✅ |
| Memakai 10 bantuan/level | ✅ | ✅ |
| Mengirim permintaan bantuan tambahan | ✅ | — (membuka langsung, tetap tercatat) |
| Melihat riwayat permintaan sendiri | ✅ | ✅ |
| Menerima notifikasi permintaan baru | — | ✅ (lonceng + toast) |
| Menyetujui / menolak permintaan | — | ✅ |
| Membuat user, mengubah nama/kelas/peran, reset password, aktif/nonaktif | — | ✅ |

Pengaman tambahan: superadmin tidak bisa menonaktifkan atau menurunkan perannya sendiri.

---

## 4. Alur pengguna

### 4.1 Login
1. User membuka `/login` dan memasukkan username + password (akun dibuat superadmin).
2. Akun nonaktif ditolak.
3. Redirect ke halaman yang diminta sebelumnya, atau ke `/`.

### 4.2 Latihan
1. **Dashboard** (`/`): statistik pribadi + 4 kartu modul dengan progres.
2. **Daftar level** (`/modules/:moduleId`): grid 50 level (terkunci / sedang dikerjakan / selesai + bintang).
3. **Kuis** (`/modules/:moduleId/levels/:level?q=N`):
   - kartu soal (nomor, kelas, topik, gambar bila ada), input jawaban, Periksa;
   - sidebar: progres, kuota bantuan, navigasi 100 soal, komposisi kelas;
   - tombol "Lanjut ke Level N+1" terkunci sampai 100 soal terisi; dialog selamat saat selesai.

### 4.3 Bantuan
```
Klik "Bantuan"
 ├─ hint soal ini sudah terbuka? ──► tampilkan HintDialog (gratis)
 ├─ permintaan soal ini masih pending? ──► dialog "Menunggu superadmin"
 ├─ kuota < 10 ──► Konfirmasi "Gunakan 1 bantuan? sisa X" ──► kuota+1 ──► HintDialog
 └─ kuota habis
      ├─ user ──► dialog + pesan opsional ──► HelpRequest(pending) ──► notifikasi ke superadmin
      │            superadmin Setujui ──► hint otomatis terbuka + toast ke user
      │            superadmin Tolak ──► toast ke user, boleh kirim ulang
      └─ superadmin ──► buka langsung (HelpRequest approved oleh dirinya sendiri, tercatat)
```

### 4.4 Superadmin
- **Lonceng notifikasi** di header: jumlah pending, approve/tolak cepat, toast saat ada permintaan baru.
- **`/admin/approvals`**: tab Menunggu & Riwayat; menolak meminta konfirmasi.
- **`/admin/users`**: tabel (desktop) / kartu (mobile), cari, buat user, edit (nama, kelas, peran, reset password, aktif/nonaktif).

### 4.5 Rute

| Path | Halaman | Akses |
|---|---|---|
| `/login` | LoginPage | publik |
| `/` | DashboardPage | login |
| `/modules/:moduleId` | ModuleLevelsPage | login |
| `/modules/:moduleId/levels/:level` | QuizPage | login (level harus terbuka) |
| `/history` | HistoryPage | login |
| `/admin/approvals` | ApprovalsPage | superadmin |
| `/admin/users` | UsersPage | superadmin |
| `*` | NotFoundPage | — |

---

## 5. Struktur folder

```
mathquest/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── CreateUserDialog.tsx
│   │   │   ├── EditUserDialog.tsx
│   │   │   ├── HelpRequestCard.tsx
│   │   │   ├── NotificationBell.tsx
│   │   │   └── UserFormFields.tsx
│   │   ├── common/
│   │   │   ├── EmptyState.tsx
│   │   │   ├── FullPageLoader.tsx
│   │   │   ├── GradeBadge.tsx
│   │   │   ├── HtmlContent.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── RoleBadge.tsx
│   │   │   └── UserAvatar.tsx
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppLayout.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── modules/
│   │   │   ├── LevelTile.tsx
│   │   │   └── ModuleCard.tsx
│   │   ├── quiz/
│   │   │   ├── HelpFlowDialogs.tsx
│   │   │   ├── HelpQuotaMeter.tsx
│   │   │   ├── HintDialog.tsx
│   │   │   ├── LevelCompleteDialog.tsx
│   │   │   ├── LevelSidebar.tsx
│   │   │   ├── QuestionCard.tsx
│   │   │   ├── QuestionNavigator.tsx
│   │   │   └── TranslateDialog.tsx
│   │   └── ui/
│   │       ├── alert-dialog.tsx
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── progress.tsx
│   │       ├── select.tsx
│   │       ├── separator.tsx
│   │       ├── sheet.tsx
│   │       ├── sonner.tsx
│   │       ├── table.tsx
│   │       ├── tabs.tsx
│   │       ├── textarea.tsx
│   │       └── tooltip.tsx
│   ├── config/
│   │   └── app.ts
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── data/
│   │   ├── dictionary.ts
│   │   ├── help-requests.ts
│   │   ├── index.ts
│   │   ├── modules.ts
│   │   ├── progress.ts
│   │   └── users.ts
│   ├── hooks/
│   │   ├── use-live-query.ts
│   │   └── use-request-notifications.ts
│   ├── lib/
│   │   ├── engine/
│   │   │   ├── templates/
│   │   │   │   ├── cpa.ts
│   │   │   │   ├── osn.ts
│   │   │   │   ├── sakamoto.ts
│   │   │   │   └── shanghai.ts
│   │   │   ├── answer.ts
│   │   │   ├── helpers.ts
│   │   │   ├── index.ts
│   │   │   ├── random.ts
│   │   │   └── visuals.ts
│   │   ├── format.ts
│   │   ├── translate.ts
│   │   └── utils.ts
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── ApprovalsPage.tsx
│   │   │   └── UsersPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── HistoryPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── ModuleLevelsPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── QuizPage.tsx
│   ├── services/
│   │   ├── auth-service.ts
│   │   ├── db.ts
│   │   ├── help-request-service.ts
│   │   ├── index.ts
│   │   ├── progress-service.ts
│   │   └── user-service.ts
│   ├── types/
│   │   ├── help-request.ts
│   │   ├── index.ts
│   │   ├── module.ts
│   │   ├── progress.ts
│   │   ├── question.ts
│   │   └── user.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .gitignore
├── components.json
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

| Folder | Isi |
|---|---|
| `src/types/` | Interface domain: `AppUser`, `TrainingModule`, `Question`, `LevelProgress`, `HelpRequest`, dll. |
| `src/data/` | Mock data (user, progres, permintaan bantuan, modul, kamus). |
| `src/services/` | **Satu-satunya** lapisan akses data. Mock DB localStorage + service per domain. |
| `src/lib/engine/` | Pembangkit soal deterministik, bobot kelas, pemeriksa jawaban, visual SVG. |
| `src/components/ui/` | Komponen shadcn/ui yang benar-benar dipakai. |
| `src/components/*` | Komponen aplikasi (layout, quiz, admin, modules, common). |
| `src/pages/` | Halaman (lazy-load untuk halaman berat). |
| `src/config/app.ts` | Konstanta bisnis (50 level, 100 soal, 10 bantuan, interval polling). |

---

## 6. Engine soal

- `buildLevel(moduleId, level, grade, seed)` menghasilkan 100 `Question`:
  1. `gradeCounts(grade, level)` menentukan jumlah soal per kelas 1–6;
  2. untuk tiap kelas, template yang mencakup kelas itu dipilih acak (seeded);
  3. duplikat dicegah, lalu urutan diacak.
- Setiap template: `{ id, grades:[min,max], topic, gen(rng, level, grade) }` → `{ q, a, ad?, unit?, pre?, pic?, hint }`.
- 45 template: OSN 15, Sakamoto 11, Shanghai 11, CPA 8.
- `hint` berisi `steps`, `key`, `logic`, `formula`, `visual`, dan **tidak pernah memuat jawaban**.
- Pemeriksa jawaban menerima bilangan bulat, desimal (titik/koma), pemisah ribuan, dan pecahan `a/b`.
- **Menambah modul baru:** buat `src/lib/engine/templates/<modul>.ts`, daftarkan di `TEMPLATE_REGISTRY`, tambahkan metadata di `src/data/modules.ts`, lalu tambah nilai ke tipe `ModuleId`.

Sudah diuji: 4 modul × 6 kelas × 50 level = 120.000 soal, tanpa jawaban tidak valid/negatif, tanpa duplikat dalam satu level, semua kunci jawaban lolos pemeriksa.

---

## 7. Rencana skema database (Supabase)

### 7.1 Tabel

```sql
-- Peran
create type public.user_role as enum ('superadmin', 'user');
create type public.help_request_status as enum ('pending', 'approved', 'rejected');

-- Profil (1:1 dengan auth.users)
create table public.profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  username       text unique not null check (username ~ '^[a-z0-9_.]{3,20}$'),
  full_name      text not null,
  role           public.user_role not null default 'user',
  grade          smallint not null check (grade between 1 and 6),
  question_seed  bigint not null default floor(random() * 1e9),
  is_active      boolean not null default true,
  avatar_color   text not null default '#6366f1',
  created_by     uuid references public.profiles(id),
  created_at     timestamptz not null default now()
);

-- Metadata modul (opsional; bisa tetap di kode)
create table public.modules (
  id          text primary key,              -- 'osn' | 'sakamoto' | ...
  name        text not null,
  subtitle    text,
  description text,
  language    text not null check (language in ('id','en')),
  flag        text,
  color_hsl   text,
  is_active   boolean not null default true,
  sort_order  int not null default 0
);

-- Level tertinggi yang terbuka per user per modul
create table public.module_progress (
  user_id        uuid references public.profiles(id) on delete cascade,
  module_id      text references public.modules(id),
  unlocked_level smallint not null default 1 check (unlocked_level between 1 and 50),
  primary key (user_id, module_id)
);

-- Progres per level
create table public.level_progress (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  module_id      text not null references public.modules(id),
  level          smallint not null check (level between 1 and 50),
  grade_snapshot smallint not null check (grade_snapshot between 1 and 6),
  helps_used     smallint not null default 0 check (helps_used between 0 and 10),
  started_at     timestamptz not null default now(),
  completed_at   timestamptz,
  unique (user_id, module_id, level)
);

-- Jawaban (maks 100 per level_progress)
create table public.answers (
  progress_id    uuid references public.level_progress(id) on delete cascade,
  question_index smallint check (question_index between 0 and 99),
  value          text not null,
  is_correct     boolean not null,
  answered_at    timestamptz not null default now(),
  primary key (progress_id, question_index)
);

-- Hint yang sudah terbuka (dari kuota atau approval)
create table public.hint_unlocks (
  progress_id     uuid references public.level_progress(id) on delete cascade,
  question_index  smallint check (question_index between 0 and 99),
  source          text not null check (source in ('quota','approval')),
  help_request_id uuid,
  unlocked_at     timestamptz not null default now(),
  primary key (progress_id, question_index)
);

-- Permintaan bantuan tambahan → superadmin
create table public.help_requests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  module_id      text not null references public.modules(id),
  level          smallint not null,
  question_index smallint not null,
  question_text  text not null,
  question_grade smallint not null,
  note           text check (char_length(note) <= 200),
  status         public.help_request_status not null default 'pending',
  created_at     timestamptz not null default now(),
  decided_at     timestamptz,
  decided_by     uuid references public.profiles(id)
);
create unique index help_requests_one_pending
  on public.help_requests (user_id, module_id, level, question_index)
  where status = 'pending';
```

### 7.2 Fungsi & trigger penting

```sql
create or replace function public.is_superadmin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'superadmin' and is_active);
$$;

-- Saat jawaban ke-100 tersimpan: tandai selesai & buka level berikutnya
create or replace function public.on_answer_inserted() returns trigger
language plpgsql security definer set search_path = public as $$
declare lp level_progress; cnt int;
begin
  select * into lp from level_progress where id = new.progress_id;
  select count(*) into cnt from answers where progress_id = new.progress_id;
  if cnt >= 100 and lp.completed_at is null then
    update level_progress set completed_at = now() where id = lp.id;
    insert into module_progress (user_id, module_id, unlocked_level)
    values (lp.user_id, lp.module_id, least(50, lp.level + 1))
    on conflict (user_id, module_id)
    do update set unlocked_level = greatest(module_progress.unlocked_level, excluded.unlocked_level);
  end if;
  return new;
end $$;
create trigger trg_answer_inserted after insert on public.answers
for each row execute function public.on_answer_inserted();

-- RPC: pakai 1 kuota bantuan (atomik, maks 10)
create or replace function public.use_help(p_progress uuid, p_index smallint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from hint_unlocks where progress_id = p_progress and question_index = p_index) then return; end if;
  update level_progress set helps_used = helps_used + 1
   where id = p_progress and user_id = auth.uid() and helps_used < 10;
  if not found then raise exception 'Kuota bantuan habis'; end if;
  insert into hint_unlocks (progress_id, question_index, source) values (p_progress, p_index, 'quota');
end $$;

-- RPC: superadmin memutuskan permintaan
create or replace function public.decide_help_request(p_id uuid, p_status help_request_status) returns void
language plpgsql security definer set search_path = public as $$
declare r help_requests; pid uuid;
begin
  if not is_superadmin() then raise exception 'Forbidden'; end if;
  update help_requests set status = p_status, decided_at = now(), decided_by = auth.uid()
   where id = p_id and status = 'pending' returning * into r;
  if r.id is null then raise exception 'Sudah diputuskan'; end if;
  if p_status = 'approved' then
    select id into pid from level_progress where user_id = r.user_id and module_id = r.module_id and level = r.level;
    insert into hint_unlocks (progress_id, question_index, source, help_request_id)
    values (pid, r.question_index, 'approval', r.id) on conflict do nothing;
  end if;
end $$;
```

### 7.3 Row Level Security (ringkas)

```sql
alter table profiles        enable row level security;
alter table module_progress enable row level security;
alter table level_progress  enable row level security;
alter table answers         enable row level security;
alter table hint_unlocks    enable row level security;
alter table help_requests   enable row level security;

-- profiles: baca diri sendiri; superadmin baca/ubah semua
create policy "profiles self read"  on profiles for select using (id = auth.uid() or is_superadmin());
create policy "profiles admin write" on profiles for update using (is_superadmin());

-- progres & jawaban: pemilik atau superadmin
create policy "lp owner" on level_progress for all
  using (user_id = auth.uid() or is_superadmin()) with check (user_id = auth.uid());
create policy "answers owner" on answers for all
  using (exists (select 1 from level_progress lp where lp.id = progress_id and (lp.user_id = auth.uid() or is_superadmin())))
  with check (exists (select 1 from level_progress lp where lp.id = progress_id and lp.user_id = auth.uid()));
-- hint_unlocks hanya ditulis lewat RPC (security definer); user hanya baca miliknya
create policy "hints read" on hint_unlocks for select
  using (exists (select 1 from level_progress lp where lp.id = progress_id and (lp.user_id = auth.uid() or is_superadmin())));

-- help_requests: user insert & baca miliknya; superadmin baca semua; update hanya via RPC
create policy "hr insert own" on help_requests for insert with check (user_id = auth.uid() and status = 'pending');
create policy "hr read"       on help_requests for select using (user_id = auth.uid() or is_superadmin());
```

### 7.4 Realtime & pembuatan user
- **Realtime:** aktifkan publikasi `help_requests`. Superadmin berlangganan `INSERT` (notifikasi), user berlangganan `UPDATE` miliknya (status disetujui/ditolak). Hook `useLiveQuery` saat ini mensimulasikan perilaku ini dengan subscribe + polling.
- **Membuat user oleh superadmin** butuh `service_role`. Karena tidak boleh ada API route Node.js atau secret di frontend, gunakan **Supabase Edge Function** `admin-create-user` (memanggil `auth.admin.createUser` lalu insert `profiles`), dipanggil dari `userService.create` dengan JWT superadmin. Login memakai `username@mathquest.local` sebagai email sintetis, atau email asli bila tersedia.

---

## 8. Rencana migrasi mock → Supabase

1. Tambah `@supabase/supabase-js`, buat `src/lib/supabase.ts` yang membaca `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (lihat `.env.example`; di Lovable melalui integrasi Supabase).
2. Jalankan SQL di bagian 7.
3. Ganti implementasi tiap file di `src/services/` (signature tetap sama):
   - `auth-service.ts` → `supabase.auth.*` + `profiles`;
   - `progress-service.ts` → tabel `level_progress`, `answers`, RPC `use_help`;
   - `help-request-service.ts` → tabel `help_requests`, RPC `decide_help_request`;
   - `user-service.ts` → `profiles` + Edge Function `admin-create-user`.
4. Ganti `useLiveQuery` dengan Supabase Realtime (opsional: React Query).
5. Hapus `MOCK_CREDENTIALS`, `src/services/db.ts`, dan tombol akun demo di LoginPage.

---

## 9. Keamanan & batasan
- Tidak ada API key atau secret di kode. Kredensial di `src/data/users.ts` adalah **akun demo mock** yang hanya tampil di mode development.
- `dangerouslySetInnerHTML` hanya dipakai di `HtmlContent` untuk HTML/SVG **yang dibangkitkan engine sendiri**; teks yang diketik user selalu dirender sebagai teks oleh React.
- Mode mock: data tersimpan di localStorage **per browser**. Notifikasi realtime antar-tab di browser yang sama berjalan (storage event), tetapi superadmin dan anak di **perangkat berbeda baru tersinkron setelah Supabase terpasang**.
- Pemeriksaan jawaban saat ini di sisi klien. Jika perlu anti-curang, pindahkan validasi ke Edge Function yang menjalankan engine yang sama.

---

## 10. Menjalankan lokal

```bash
npm install
npm run dev        # http://localhost:8080
npm run typecheck
npm run build
```

Akun demo (mode mock): `admin / admin123` (superadmin), `aira / aira123`, `bima / bima123`, `citra / citra123` (nonaktif).
