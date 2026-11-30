# WiraXP (Wira One) - Educational Desktop Environment

**Crack The Egg Edition — Horizon Competition**
_"Every shell holds a secret. Every clue leads to the truth."_

WiraXP is a comprehensive, client-side interactive desktop simulation built directly into the browser. Inspired by the classic Windows XP Luna interface, it serves as a highly gamified, modular educational platform designed to introduce foundational Computer Science and Software Engineering concepts.

Developed by **Wldnz** and **Pefiye**, this platform transforms abstract technical subjects into engaging, visual, and hands-on arcade challenges.

---

## 1. Latar Belakang Pembuatan (Project Background)

Perkembangan pesat di bidang teknologi informasi sering kali menciptakan hambatan masuk (_barrier to entry_) yang tinggi bagi para pemula, siswa, maupun mahasiswa baru. Mempelajari fondasi ilmu komputer—seperti gerbang logika biner, pencarian pola ekspresi reguler (_Regular Expressions_), kecepatan mengetik sintaks pemrograman, hingga pemahaman pemrosesan dataset kecerdasan buatan—sering kali terasa kaku, teoretis, dan membosankan jika hanya bergantung pada buku teks atau antarmuka _command-line_ standar.

WiraXP dibangun untuk menjembatani kesenjangan tersebut melalui pendekatan _immersive gamification_. Kami memilih antarmuka simulasi sistem operasi retro (Windows XP) karena antarmuka ini memberikan ruang kerja (_workspace_) yang terisolasi dan fokus, sekaligus membangkitkan rasa nostalgia. Di dalam ekosistem ini, kesalahan saat bereksperimen dengan sirkuit atau kode tidak menghasilkan _error_ sistem yang menakutkan, melainkan menjadi bagian dari proses pembelajaran interaktif (_trial and error_) yang dikemas dalam bentuk permainan _arcade_.

## 2. Tujuan Dibuatnya Website (Objectives)

Proyek ini dikembangkan dengan beberapa tujuan strategis yang sejalan dengan semangat edukasi teknologi:

- **Visualisasi Konsep Abstrak:** Mengubah teori ilmu komputer murni menjadi alat peraga visual yang dapat dimanipulasi secara langsung (seperti menyambungkan kabel pada papan sirkuit virtual atau melihat sorotan teks secara _real-time_ saat mengetik pola Regex).
- **Menyediakan Platform Edukasi Berbasis Praktik Tanpa Friksi:** Memberikan lingkungan pengembangan dan simulasi komprehensif yang berjalan sepenuhnya di sisi klien (_client-side_). Pengguna tidak perlu menginstal aplikasi pihak ketiga, mengonfigurasi _environment_, atau menyiapkan _server_ lokal untuk mulai belajar.
- **Memperkenalkan Simulasi Lingkungan Kerja (Multitasking):** Melalui _window manager_ yang memungkinkan pengguna membuka beberapa aplikasi secara bersamaan, WiraXP melatih kebiasaan _multitasking_ yang esensial bagi pengembang perangkat lunak, dibantu dengan utilitas pendukung seperti editor teks dan pemutar audio bawaan.

---

## 3. Penjelasan Fitur Website (Features & Ecosystem)

WiraXP dirancang dengan arsitektur modular yang memisahkan antara sistem operasi inti (_Core OS Shell_) dan program aplikasi di dalamnya (_The Arcade_).

### Core Desktop Shell & OS Simulation

- **Advanced Window Management:** Memiliki sistem _windowing_ terintegrasi yang mendukung interaksi _drag-and-drop_ pada _titlebar_, klik ganda untuk _maximize/restore_, manajemen _z-index_ dinamis yang dinormalisasi secara otomatis, serta pembatasan _viewport_ (_clamping_) untuk memastikan jendela tidak keluar dari jangkauan layar.
- **Taskbar & Start Menu Pagination:** Dilengkapi dengan _Start Menu_ dua kolom klasik dan _Taskbar_ dinamis. Ketika jendela yang terbuka melebihi kapasitas layar, _Taskbar_ akan secara otomatis mengaktifkan fitur paginasi (dapat digulir menggunakan tetikus atau tombol panah).
- **State Persistence (wiraSave):** Mesin penyimpanan lokal kustom yang menggunakan mekanisme _debounced autosave_ ke dalam `localStorage`. Sistem ini secara otomatis mengingat tata letak ikon _desktop_, preferensi ukuran, posisi jendela terakhir, metrik permainan, dan status _high score_ pengguna tanpa memerlukan registrasi akun.

### The Educational Arcade (Feature Applications)

1. **LogicLab.exe (Sirkuit & Arsitektur Komputer)**

- Merupakan simulator gerbang logika biner visual. Pengguna dapat merangkai komponen elektronik virtual (AND, OR, NOT, XOR, NAND, NOR, XNOR, CLOCK, 4-Bit Display) menggunakan sistem kabel interaktif berformat SVG.
- Terdiri dari 20 tingkat eksperimen (_Puzzle Mode_) mulai dari pengenalan gerbang dasar hingga memecahkan _Master Egg Cipher_ melalui validasi _Truth Table_ secara _real-time_. Dilengkapi juga dengan _Sandbox Mode_ untuk eksperimen bebas.

2. **RegexDetective.exe (Keamanan & Pencocokan Pola Data)**

- Permainan investigasi forensik siber (_cyber-forensics_) yang menantang pengguna untuk mengekstrak informasi spesifik dari tumpukan log _server_ palsu menggunakan sintaks _Regular Expression_.
- Menyediakan 20 kasus investigasi (mulai dari pemula hingga _Boss Stage_). Evaluator mesin akan menyoroti teks yang cocok secara langsung (_live highlighting_) dan mendeteksi tangkapan data yang salah (_false leads_). Sistem penilaian dihitung berdasarkan kecepatan penyelesaian dan efisiensi penggunaan petunjuk.

3. **CodeTyper.exe (Sintaks & Kecepatan Mengetik)**

- Modul pelatihan memori otot (_muscle memory_) untuk penulisan kode. Menguji metrik _Words Per Minute_ (WPM) dan akurasi pengguna pada berbagai bahasa pemrograman (JavaScript, Python, C++, SQL, HTML/CSS).
- Menampilkan mode uji _Sprint_ (30 detik / 60 detik) dan mode _Survival_ yang mensimulasikan "nyawa" pemrograman (berkurang jika terjadi _typo_, bertambah jika mengetik sintaks secara akurat), lengkap dengan dukungan indentasi otomatis.

4. **ConveyorAI.exe (Pemrosesan Dataset Machine Learning)**

- Simulasi interaktif pemilahan dataset pada ban berjalan (_conveyor belt_) dengan 3 lajur kecepatan tinggi.
- Pemain harus memisahkan data bersih (_clean tokens_) dari _malware/spam_ sebelum menghadapi fase uji inferensi melawan AI _Boss_ dalam tiga tingkat keamanan: _Spam Detector_, _Cyber Guard_, dan _Medical AI_.

5. **RoadmapQuest.exe (Eksplorasi Karier Pengembang)**

- Peta _skill-tree_ interaktif berbasis grafis kereta bawah tanah (_subway-style_). Menggabungkan panduan karier (Frontend, Backend, DevOps) dengan teka-teki mikro di setiap _node_ pembelajaran (misalnya merangkai perintah Git atau menyusun struktur HTTP dasar).

6. **WiraTunes.exe (Produktivitas & Audio Deck)**

- Pemutar musik latar dan utilitas audio (_audio-only background deck_) bergaya retro.
- Mengintegrasikan _YouTube Iframe Player API_ agar pengguna dapat memutar _lofi hip hop_, _ambience_, atau materi _podcast_ sebagai teman belajar. Fitur ini dirancang anti-pelanggaran hak cipta karena memutar langsung dari sumber resmi. Termasuk dukungan kontrol kecepatan (1x–2x) dan pelompatan durasi (-15s/+15s).

7. **Scoreboard.exe & Utilities**

- Integrasi papan peringkat (_leaderboard_) global untuk kompetisi _arcade_, utilitas teks editor multi-jendela (**Notepad.exe**) yang mendukung ekspor dokumen `.txt` dengan stempel waktu, serta pengelola pengaturan suara global.

---

## 4. Cara Penggunaan (Installation & Usage)

WiraXP dikembangkan untuk berjalan optimal di lingkungan peramban modern. Ikuti langkah di bawah untuk menjalankan proyek di mesin lokal Anda.

### Prasyarat Sistem

- **Node.js**: Versi 20.0 atau yang lebih baru (direkomendasikan).
- **NPM / Yarn / pnpm**: Sebagai manajer paket (_package manager_).
- Peramban modern berbasis Chromium atau Firefox.

### Instalasi Repositori

Kloning repositori GitHub resmi WiraXP dan masuk ke dalam direktori proyek:

```bash
git clone https://github.com/Pefiye/WiraXP.git
cd WiraXP

```

Instal seluruh dependensi proyek:

```bash
npm install

```

### Lingkungan Pengembangan (Development)

Jalankan peladen (_server_) pengembangan lokal yang dikonfigurasi melalui Vite:

```bash
npm run dev

```

Aplikasi dapat diakses melalui `http://localhost:5173`.

### Type-Checking & Pengujian

Proyek ini memisahkan logika mesin (_game engine_) murni dari komponen UI Svelte, memungkinkan pengujian yang ketat.

```bash
npm run check              # Menjalankan sinkronisasi svelte-kit dan validasi TypeScript
npm run test:unit          # Menjalankan Vitest untuk pengujian unit pada logic engine
npm run test:e2e           # Menjalankan Playwright untuk pengujian end-to-end pada interaksi UI

```

### Persiapan Produksi (Production Build)

SvelteKit dikonfigurasi menggunakan `@sveltejs/adapter-auto` dan penonaktifan SSR (`ssr = false`) untuk optimasi aplikasi sisi klien murni.

```bash
npm run build
npm run preview

```

---

## 5. Tech Stack & Arsitektur Perangkat Lunak

WiraXP dibangun dengan tumpukan teknologi modern berkinerja tinggi, direkayasa sedemikian rupa untuk menghasilkan pengalaman retro yang halus dan responsif.

- **Kerangka Kerja UI (Framework):** [SvelteKit](https://kit.svelte.dev/) (`^3.2.0`) berpadu dengan [Svelte 5](https://svelte.dev/) (`^5.57.3`). Proyek ini secara ketat menerapkan paradigma **Runes Mode** (`$state`, `$derived`, `$effect`, `$props`, dan _Snippets_), sepenuhnya meninggalkan pola _store_ `writable` Svelte versi sebelumnya demi reaktivitas yang lebih granular.
- **Bahasa Pemrograman:** [TypeScript](https://www.typescriptlang.org/) (`^6.0.3`) dikonfigurasi dengan mode `strict: true` yang diaplikasikan di seluruh lapisan aplikasi (dari _engine_ murni hingga tipe antarmuka jendela OS).
- **Desain dan Penataan Gaya (Styling):** [Tailwind CSS v4](https://tailwindcss.com/) terintegrasi secara langsung menggunakan bundler Vite (`@tailwindcss/vite`). Penataan gaya memanfaatkan kelas utilitas kustom untuk mereplikasi tema estetika 3D "Luna Blue" khas dekade 2000-an.
- **Manajemen Penyimpanan & State:**
- _Client Storage:_ `wiraSave.svelte.ts` - abstraksi modul _localStorage_ yang mengelola persistensi aplikasi secara asinkron.
- _Backend (Leaderboard):_ Integrasi dengan Supabase (PostgreSQL & REST API) dan/atau titik akhir SvelteKit Server Routes untuk perekaman skor tinggi yang aman (mencegah modifikasi _payload_ manipulatif dari klien).

- **Mesin Multimedia:**
- _Audio Synthesizer:_ Web Audio API digunakan untuk membangkitkan efek suara peringatan dan interaksi secara prosedural (tanpa membebani ukuran _bundle_ dengan berkas audio statis).
- _Media Stream:_ YouTube Iframe API.

- **Manajemen Kualitas (Testing):** [Vitest](https://vitest.dev/) untuk validasi mesin permainan dan logika sirkuit di dalam modul Node, serta [Playwright](https://playwright.dev/) untuk otomasi pengujian peramban (_End-to-End_).
- **Sistem Ikon:** Koleksi SVG lokal dari Bootstrap Icons yang dirender secara mangkus menggunakan teknik CSS `mask-image`.

---

## 6. Author, Atribusi, & Kepatuhan Kompetisi

Proyek WiraXP didesain dan dikembangkan secara kolaboratif oleh:

- **Wldnz** (Wildan Izhar Al Haqq) — Merancang antarmuka permainan, arsitektur modul _LogicLab_, _RegexDetective_, _RoadmapQuest_, _WiraTunes_, serta infrastruktur _Scoreboard_. ([GitHub](https://github.com/wldnz) | [Website](https://wldnz.xyz))
- **Pefiye** (Radit) — Mengembangkan arsitektur _Desktop Shell_, _Window Manager_, persistensi sistem (_wiraSave_), serta mesin permainan _ConveyorAI_ dan _CodeTyper_. ([GitHub](https://www.google.com/search?q=https://github.com/pefiye) | [Website](https://pefiye.net))

**Kepatuhan Ketentuan Kompetisi (Horizon - Crack The Egg):**

1. **Karya Siap Pakai & Orisinalitas:** Repositori ini tidak menggunakan templat pembuat situs web instan (seperti WordPress, Wix, dsb.). Semua komponen mulai dari tata letak OS hingga mesin simulasi direkayasa dari awal secara internal. Aplikasi telah di-_deploy_ dalam kondisi _ready to use_.
2. **Penggunaan AI Beretika:** Selaras dengan ketentuan kompetisi, kecerdasan buatan hanya difungsikan sebagai mitra diskusi (_brainstorming_), asisten penyusunan struktur (_scaffolding_), dan pendukung dokumentasi teknis. **WiraXP tidak mengandalkan integrasi _Pre-trained LLM API_ (seperti OpenAI/Gemini API) sebagai fitur utama aplikasi.** Seluruh logika evaluasi kode, sirkuit logika, dan pencocokan pola dilakukan oleh mesin pemrosesan internal berbasis TypeScript.
3. **Kepatuhan Hak Cipta Eksternal:** Seluruh materi audio musik (_WiraTunes_) disalurkan secara patuh (_compliant_) menggunakan API semat (_embed_) resmi. WiraXP tidak menyimpan, mendistribusikan ulang, atau mengeklaim kepemilikan atas aset media pihak ketiga mana pun; seluruh royalti dan hak tayang tetap berada pada kreator aslinya.
